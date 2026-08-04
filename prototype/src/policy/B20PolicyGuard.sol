// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {B20Constants} from "base-std/lib/B20Constants.sol";
import {IB20} from "base-std/interfaces/IB20.sol";
import {IPolicyRegistry} from "base-std/interfaces/IPolicyRegistry.sol";
import {StdPrecompiles} from "base-std/StdPrecompiles.sol";

import {IFrontierHooks} from "../hooks/IFrontierHooks.sol";

interface IERC20Quarantine {
    function balanceOf(address account) external view returns (uint256);
    function transfer(address to, uint256 amount) external returns (bool);
}

interface IFrontierBookTokens {
    function token0() external view returns (address);
    function token1() external view returns (address);
}

/// @title B20PolicyGuard — reactive policy sync + quarantine for B20 markets
///
/// A v4-style Frontier hook that makes a book POLICY-PRESERVING with respect to
/// a connected Base B20 token. Deploy it at an address carrying the
/// BEFORE_DEPOSIT and BEFORE_SWEEP flags (1<<0 | 1<<2 == 0x5); tests use
/// `deployCodeTo`, production mines a CREATE2 salt — same as Uniswap v4) and
/// bind a book to it via `createBookWithHooks`.
///
/// Design: the hot path reads cached market/account quarantine flags. Anyone may
/// refresh those flags from the real B20 policy surface:
///
/// - market quarantine mirrors `asset.isPaused(IB20.PausableFeature.TRANSFER)`.
/// - account quarantine mirrors whether `POLICY_REGISTRY.isAuthorized` denies
///   the account under the asset's `TRANSFER_SENDER_POLICY`.
///
/// Permissionless trigger, NOT permissionless theft. `sync*` can only COPY the
/// token's authoritative policy — a caller can neither quarantine an authorized
/// account nor release a denied one. A blocked maker's existing position
/// can be pulled out of live liquidity by `quarantineBlockedPosition`; the
/// recovered funds are credited here to the rightful owner, not the caller.
///
contract B20PolicyGuard is IFrontierHooks {
    /// @notice The B20 token whose policy this guard mirrors (the book's
    /// policy-bound side, conventionally token0).
    IB20 public immutable asset;

    /// @notice Canonical Base policy registry precompile.
    IPolicyRegistry public immutable policyRegistry;

    /// @notice Cached: the asset is globally paused — the whole market is halted.
    bool public marketQuarantined;

    /// @notice Cached per-account freeze mirror.
    mapping(address => bool) public accountQuarantined;

    /// @notice Quarantined balances by rightful owner and token. These are
    /// assets removed from live book liquidity by a permissionless caller, but
    /// still owned by the blocked account/recovery path.
    mapping(address => mapping(address => uint256)) public quarantineBalance;

    /// @dev Total recorded quarantine per token, used to prove `record*`
    /// calls are backed by tokens actually transferred into this contract.
    mapping(address => uint256) public totalQuarantined;

    event MarketSynced(bool quarantined, address indexed caller);
    event AccountSynced(address indexed account, bool quarantined, address indexed caller);
    event PositionQuarantineRecorded(
        address indexed book,
        address indexed owner,
        uint256 indexed positionId,
        address token0,
        address token1,
        uint256 amount0,
        uint256 amount1
    );
    event QuarantineWithdrawn(address indexed owner, address indexed token, uint256 amount);
    event QuarantineRecovered(address indexed owner, address indexed token, address indexed to, uint256 amount);

    error MarketQuarantined();
    error AccountQuarantined(address account);
    error AccountNotBlocked(address account);
    error UnauthorizedBook();
    error QuarantineNotBacked(address token);
    error NotRecoveryAuthority();

    constructor(IB20 _asset) {
        asset = _asset;
        policyRegistry = StdPrecompiles.POLICY_REGISTRY;
        // Take an initial snapshot so a book bound at genesis is consistent.
        marketQuarantined = _asset.isPaused(IB20.PausableFeature.TRANSFER);
    }

    // ------------------------------------------------------------------
    // Reactive sync (permissionless; mirrors authoritative B20 policy)
    // ------------------------------------------------------------------

    /// @notice Refresh the market-level transfer-pause mirror from the token.
    /// Anyone may call. Idempotent; reflects exactly the token's current state.
    function syncMarket() external {
        bool q = asset.isPaused(IB20.PausableFeature.TRANSFER);
        marketQuarantined = q;
        emit MarketSynced(q, msg.sender);
    }

    /// @notice Refresh one account's transfer-sender policy mirror. Anyone may
    /// call, but the result is purely whatever the B20 policy registry says.
    function syncAccount(address account) external {
        bool q = _isTransferSenderBlocked(account);
        accountQuarantined[account] = q;
        emit AccountSynced(account, q, msg.sender);
    }

    /// @notice The admin of the current transfer-sender policy, if any.
    function recoveryAuthority() external view returns (address) {
        return _recoveryAuthority();
    }

    /// @notice True iff the current B20 transfer-sender policy denies account.
    /// The book calls this before permissionlessly removing that owner's
    /// position from live liquidity. It deliberately reads the policy registry,
    /// not only the cache, so the action is valid exactly when B20 says it is.
    function canQuarantine(address account) external view returns (bool) {
        return _isTransferSenderBlocked(account);
    }

    /// @notice Record funds transferred here by a Frontier book after it has
    /// permissionlessly removed a blocked owner's position. The caller must be a
    /// book whose token0 is this B20 token, and the new accounting must be
    /// backed by actual token balances already sitting in this contract.
    function recordPositionQuarantine(
        address owner,
        uint256 positionId,
        address token0,
        address token1,
        uint256 amount0,
        uint256 amount1
    ) external {
        if (IFrontierBookTokens(msg.sender).token0() != address(asset)) revert UnauthorizedBook();
        if (IFrontierBookTokens(msg.sender).token1() != token1 || token0 != address(asset)) revert UnauthorizedBook();
        if (!_isTransferSenderBlocked(owner)) revert AccountNotBlocked(owner);

        _record(owner, token0, amount0);
        _record(owner, token1, amount1);

        emit PositionQuarantineRecorded(msg.sender, owner, positionId, token0, token1, amount0, amount1);
    }

    /// @notice Owner recovery once B20 policy has released the account.
    /// Token transfers still have the token's own policy as the final backstop.
    function withdrawQuarantine(address token, uint256 amount) external {
        if (_isTransferSenderBlocked(msg.sender)) revert AccountQuarantined(msg.sender);
        _debit(msg.sender, token, amount);
        if (amount > 0) require(IERC20Quarantine(token).transfer(msg.sender, amount), "quarantine transfer failed");
        emit QuarantineWithdrawn(msg.sender, token, amount);
    }

    /// @notice Policy-admin recovery path for accounts that remain blocked.
    /// Production policy may route this to a regulated recovery contract; the
    /// prototype keeps it explicit and policy-admin gated.
    function recoverQuarantine(address owner, address token, address to, uint256 amount) external {
        if (msg.sender != _recoveryAuthority()) revert NotRecoveryAuthority();
        _debit(owner, token, amount);
        if (amount > 0) require(IERC20Quarantine(token).transfer(to, amount), "quarantine transfer failed");
        emit QuarantineRecovered(owner, token, to, amount);
    }

    function _record(address owner, address token, uint256 amount) internal {
        if (amount == 0) return;
        uint256 nextTotal = totalQuarantined[token] + amount;
        if (IERC20Quarantine(token).balanceOf(address(this)) < nextTotal) revert QuarantineNotBacked(token);
        totalQuarantined[token] = nextTotal;
        quarantineBalance[owner][token] += amount;
    }

    function _debit(address owner, address token, uint256 amount) internal {
        quarantineBalance[owner][token] -= amount;
        totalQuarantined[token] -= amount;
    }

    function _transferSenderPolicyId() internal view returns (uint64) {
        return asset.policyId(B20Constants.TRANSFER_SENDER_POLICY);
    }

    function _isTransferSenderBlocked(address account) internal view returns (bool) {
        return !policyRegistry.isAuthorized(_transferSenderPolicyId(), account);
    }

    function _recoveryAuthority() internal view returns (address) {
        return policyRegistry.policyAdmin(_transferSenderPolicyId());
    }

    // ------------------------------------------------------------------
    // Hook callbacks — read the CACHE only (reactive, never proactive)
    // ------------------------------------------------------------------

    function beforeDeposit(address maker, int24, int24, uint128, int128, bool) external view returns (bytes4) {
        if (marketQuarantined) revert MarketQuarantined();
        if (accountQuarantined[maker]) revert AccountQuarantined(maker);
        return IFrontierHooks.beforeDeposit.selector;
    }

    function beforeSweep(address taker, int24, int24) external view returns (bytes4) {
        if (marketQuarantined) revert MarketQuarantined();
        if (accountQuarantined[taker]) revert AccountQuarantined(taker);
        return IFrontierHooks.beforeSweep.selector;
    }

    function afterDeposit(address, uint256, bool) external pure returns (bytes4) {
        return IFrontierHooks.afterDeposit.selector;
    }

    function afterSweep(address, int24, int24, uint256, uint256) external pure returns (bytes4) {
        return IFrontierHooks.afterSweep.selector;
    }

    function afterClaim(address, uint256, uint256) external pure returns (bytes4) {
        return IFrontierHooks.afterClaim.selector;
    }

    function afterCancel(address, uint256, uint256, uint256) external pure returns (bytes4) {
        return IFrontierHooks.afterCancel.selector;
    }
}
