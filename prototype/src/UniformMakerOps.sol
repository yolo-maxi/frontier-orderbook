// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FrontierBookBase} from "./FrontierBookBase.sol";
import {FrontierHookFlags, IFrontierHooks} from "./hooks/IFrontierHooks.sol";
import "./FrontierErrors.sol";

/// @title UniformMakerOps — cold maker-management companion
///
/// The cold maker-management companion for the uniform-curve book
/// (UniformFrontierBook and the deployed GeometricFrontierBook). This
/// experiment adds shaped ask/bid requotes for the uniform curve; the
/// geometric deploy path overrides those shaped entrypoints and remains
/// flat-range only.
///
/// Deployed with the same immutables as the book(s) it serves (delegatecalled
/// code reads its OWN immutables). Called directly it hits empty storage and
/// reverts on the `live` check — it holds no funds and has no deposit surface.
contract UniformMakerOps is FrontierBookBase {
    constructor(
        address _token0,
        address _token1,
        int24 _tickSpacing,
        address _hooks,
        address _permissions,
        address _feeRecipient,
        uint16 _makerFeeBps,
        uint16 _takerFeeBps
    )
        FrontierBookBase(
            _token0, _token1, _tickSpacing, 0, _hooks, _permissions, _feeRecipient, _makerFeeBps, _takerFeeBps
        )
    {}

    /// @notice Transfer position ownership (claims/refunds follow the new
    /// owner).
    function transferPosition(uint256 positionId, address to) external {
        Position storage p = _positions[positionId];
        if (!p.live) revert NotLive();
        _authOwner(p.owner);
        if (to == address(0)) revert ZeroOwner();
        p.owner = to;
        emit PositionTransferred(positionId, msg.sender, to);
    }

    /// @notice Add funds to the pooled copy inventory at the pool's
    /// current reserve ratio. The first depositor sets the ratio; later
    /// deposits are pro-rata and oracle-free.
    function depositShadow(uint256 amount0Max, uint256 amount1Max, uint256 minSharesOut)
        external
        returns (uint256 shares, uint256 amount0, uint256 amount1)
    {
        if (amount0Max == 0 && amount1Max == 0) revert ZeroAmounts();
        uint256 total = shadowTotalShares;
        if (total == 0) {
            if (amount0Max == 0 || amount1Max == 0) revert ImbalancedFirstDeposit();
            amount0 = amount0Max;
            amount1 = amount1Max;
            shares = amount0 + amount1;
        } else {
            uint256 r0 = shadowReserve0;
            uint256 r1 = shadowReserve1;
            if (r0 == 0 && r1 == 0) revert EmptyPool();
            uint256 s0 = r0 == 0 ? type(uint256).max : (amount0Max * total) / r0;
            uint256 s1 = r1 == 0 ? type(uint256).max : (amount1Max * total) / r1;
            shares = s0 < s1 ? s0 : s1;
            amount0 = r0 == 0 ? 0 : (shares * r0) / total;
            amount1 = r1 == 0 ? 0 : (shares * r1) / total;
        }
        if (shares < minSharesOut || shares == 0) revert InsufficientShares();

        shadowTotalShares = total + shares;
        shadowShares[msg.sender] += shares;
        shadowReserve0 += amount0;
        shadowReserve1 += amount1;

        _transferInExact(token0, msg.sender, amount0);
        _transferInExact(token1, msg.sender, amount1);
        emit ShadowDeposit(msg.sender, amount0, amount1, shares);
    }

    /// @notice Burn copy shares for a pro-rata slice of both reserves.
    function withdrawShadow(uint256 shares, uint256 minAmount0Out, uint256 minAmount1Out)
        external
        returns (uint256 amount0, uint256 amount1)
    {
        if (shares == 0) revert ZeroShares();
        uint256 total = shadowTotalShares;
        if (total == 0 || shadowShares[msg.sender] < shares) revert InsufficientShares();
        amount0 = (shares * shadowReserve0) / total;
        amount1 = (shares * shadowReserve1) / total;
        if (amount0 < minAmount0Out || amount1 < minAmount1Out) revert InsufficientAmounts();

        shadowShares[msg.sender] -= shares;
        shadowTotalShares = total - shares;
        shadowReserve0 -= amount0;
        shadowReserve1 -= amount1;

        if (amount0 > 0 && !token0.transfer(msg.sender, amount0)) revert TransferOutFailed();
        if (amount1 > 0 && !token1.transfer(msg.sender, amount1)) revert TransferOutFailed();
        emit ShadowWithdraw(msg.sender, amount0, amount1, shares);
    }

    /// @notice O(1) re-price (and optionally re-size) of a completely UNFILLED
    /// order; tokens settle difference-only, clock refreshes. Flat
    /// specialization of `requoteShaped`.
    function requote(uint256 positionId, int24 newLower, int24 newUpper, uint128 newLiquidity) external {
        requoteShaped(positionId, newLower, newUpper, newLiquidity, 0);
    }

    /// @notice O(1) re-price (and optionally re-shape/re-size) of a completely
    /// UNFILLED ask order; tokens settle difference-only, clock refreshes.
    /// Linear curve only (the geometric book reverts its shaped forwarders).
    function requoteShaped(uint256 positionId, int24 newLower, int24 newUpper, uint128 newLiquidity, int128 newSlope)
        public
    {
        Position storage p = _positions[positionId];
        if (!p.live) revert NotLive();
        if (p.isBid) revert UseBidMethods();
        _authOwner(p.owner);
        if (newLiquidity == 0) revert ZeroLiquidity();
        // completely unfilled <=> first interval not filled since deposit
        // (prefix-contiguity: nothing above it can have filled either)
        if (_highSince(p.depositClock) >= p.lower + tickSpacing) revert PartiallyFilled();
        _checkRange(newLower, newUpper);
        _checkShape(newLower, newUpper, newLiquidity, newSlope);
        int128 oldSlope = _positionSlope[positionId];

        // remove old endpoint entries (order unfilled: frontier == lower),
        // place new ones. Flat orders (slope == 0) ride the cheaper ledger.
        if (oldSlope == 0) _removeFlatOrderAt(p.lower, p.upper, p.liquidity);
        else _removeOrderAt(p.lower, p.lower, p.upper, p.liquidity, oldSlope);
        if (newSlope == 0) _addFlatOrder(newLower, newUpper, newLiquidity);
        else _addOrder(newLower, newUpper, newLiquidity, newSlope);

        uint256 oldAmount0 = _principalSpan(p.liquidity, oldSlope, 0, _levels(p.lower, p.upper));
        uint256 newAmount0 = _principalSpan(newLiquidity, newSlope, 0, _levels(newLower, newUpper));

        p.lower = newLower;
        p.upper = newUpper;
        p.liquidity = newLiquidity;
        p.depositClock = fillClock;
        p.claimedUpper = newLower;
        if (newSlope == 0) delete _positionSlope[positionId];
        else _positionSlope[positionId] = newSlope;

        if (newAmount0 > oldAmount0) {
            _pull0(msg.sender, newAmount0 - oldAmount0);
        } else if (oldAmount0 > newAmount0) {
            if (!token0.transfer(msg.sender, oldAmount0 - newAmount0)) revert TransferOutFailed();
        }
        emit Requote(positionId, newLower, newUpper, newLiquidity);
    }

    /// @notice O(1) re-price of a completely unfilled bid; token1 settles
    /// difference-only.
    function requoteBid(uint256 positionId, int24 newLower, int24 newUpper, uint128 newLiquidity) external {
        require(_positionSlope[positionId] == 0, "shaped: use requoteBidShaped");
        Position storage p = _positions[positionId];
        if (!p.live) revert NotLive();
        if (!p.isBid) revert NotABid();
        _authOwner(p.owner);
        if (newLiquidity == 0) revert ZeroLiquidity();
        // completely unfilled <=> topmost level not filled since deposit
        if (_lowSince(p.depositClock) <= p.upper - tickSpacing) revert PartiallyFilled();
        if (newLower >= newUpper) revert EmptyRange();
        if (newLower % tickSpacing != 0 || newUpper % tickSpacing != 0) revert Unaligned();
        if (newUpper > _currentTick) revert RangeNotBelowPrice();

        _writeBidDelta(p.upper - tickSpacing, bidDelta[p.upper - tickSpacing] - int256(uint256(p.liquidity)));
        _writeBidDelta(p.lower - tickSpacing, bidDelta[p.lower - tickSpacing] + int256(uint256(p.liquidity)));
        _addBid(newLower, newUpper, newLiquidity);

        uint256 oldAmount1 = _uniformSpanValue(p.lower, p.upper, p.liquidity, true);
        uint256 newAmount1 = _uniformSpanValue(newLower, newUpper, newLiquidity, true);

        p.lower = newLower;
        p.upper = newUpper;
        p.liquidity = newLiquidity;
        p.depositClock = fillClock;
        p.claimedUpper = newUpper;

        if (newAmount1 > oldAmount1) {
            _pull1(msg.sender, newAmount1 - oldAmount1);
        } else if (oldAmount1 > newAmount1) {
            if (!token1.transfer(msg.sender, oldAmount1 - newAmount1)) revert TransferOutFailed();
        }
        emit Requote(positionId, newLower, newUpper, newLiquidity);
    }

    /// @notice O(1) re-price (and optionally re-shape/re-size) of a completely
    /// unfilled bid; token1 settles difference-only. Linear curve only.
    function requoteBidShaped(uint256 positionId, int24 newLower, int24 newUpper, uint128 newLiquidity, int128 newSlope)
        public
    {
        Position storage p = _positions[positionId];
        if (!p.live) revert NotLive();
        if (!p.isBid) revert NotABid();
        _authOwner(p.owner);
        // completely unfilled <=> topmost level not filled since deposit
        if (_lowSince(p.depositClock) <= p.upper - tickSpacing) revert PartiallyFilled();
        if (newLower >= newUpper) revert EmptyRange();
        if (newLower % tickSpacing != 0 || newUpper % tickSpacing != 0) revert Unaligned();
        if (newUpper > _currentTick) revert RangeNotBelowPrice();
        if (newLiquidity == 0) revert ZeroLiquidity();
        _checkShape(newLower, newUpper, newLiquidity, newSlope);
        int128 oldSlope = _positionSlope[positionId];

        // remove old (fully unfilled => frontier == p.upper), place new
        if (oldSlope == 0) {
            _writeBidDelta(p.upper - tickSpacing, bidDelta[p.upper - tickSpacing] - int256(uint256(p.liquidity)));
            _writeBidDelta(p.lower - tickSpacing, bidDelta[p.lower - tickSpacing] + int256(uint256(p.liquidity)));
        } else {
            _removeBidShaped(p.upper, p.lower, p.upper, p.liquidity, oldSlope);
        }
        if (newSlope == 0) _addBid(newLower, newUpper, newLiquidity);
        else _addBidShaped(newLower, newUpper, newLiquidity, newSlope);

        uint256 oldAmount1 = oldSlope == 0
            ? _uniformSpanValue(p.lower, p.upper, p.liquidity, true)
            : _shapedSpanValue(p.lower, p.lower, p.upper, p.liquidity, oldSlope, true);
        uint256 newAmount1 = newSlope == 0
            ? _uniformSpanValue(newLower, newUpper, newLiquidity, true)
            : _shapedSpanValue(newLower, newLower, newUpper, newLiquidity, newSlope, true);

        p.lower = newLower;
        p.upper = newUpper;
        p.liquidity = newLiquidity;
        p.depositClock = fillClock;
        p.claimedUpper = newUpper;
        if (newSlope == 0) delete _positionSlope[positionId];
        else _positionSlope[positionId] = newSlope;

        if (newAmount1 > oldAmount1) {
            _pull1(msg.sender, newAmount1 - oldAmount1);
        } else if (oldAmount1 > newAmount1) {
            if (!token1.transfer(msg.sender, oldAmount1 - newAmount1)) revert TransferOutFailed();
        }
        emit Requote(positionId, newLower, newUpper, newLiquidity);
    }

    /// @notice O(1) cancel against a maximal-frontier witness: pays unclaimed
    /// filled proceeds, returns the unfilled suffix principal, removes the
    /// order's endpoint deltas, retires the position.
    function cancelWithWitness(uint256 positionId, int24 frontier)
        public
        returns (uint256 proceeds1, uint256 principal0)
    {
        Position storage p = _positions[positionId];
        if (!p.live) revert NotLive();
        if (p.isBid) revert UseBidMethods();
        _authOwner(p.owner);
        if (frontier < p.lower || frontier > p.upper) revert FrontierOutOfRange();
        if ((frontier - p.lower) % tickSpacing != 0) revert UnalignedFrontier();
        // proves frontier is filled-up-to...
        int24 hw = _highSince(p.depositClock);
        if (frontier > p.lower && hw < frontier) revert FrontierNotFilled();
        // ...and maximal (next interval NOT filled since deposit)
        if (frontier < p.upper) {
            if (hw >= frontier + tickSpacing) revert FrontierNotMaximal();
        }

        int128 slope = _positionSlope[positionId];
        if (frontier > p.claimedUpper) {
            uint256 gross =
                slope == 0 ? _askSpan(p, p.claimedUpper, frontier) : _spanAmt1(p, slope, p.claimedUpper, frontier);
            (proceeds1,) = _chargeMakerFee(token1, positionId, gross);
            p.claimedUpper = frontier;
        }
        if (frontier < p.upper) {
            if (slope == 0) {
                _removeFlatOrderAt(frontier, p.upper, p.liquidity);
                principal0 = uint256(p.liquidity) * uint256(_levels(p.lower, p.upper) - _levelOf(p, frontier));
            } else {
                _removeOrderAt(frontier, p.lower, p.upper, p.liquidity, slope);
                principal0 = _principalSpan(p.liquidity, slope, _levelOf(p, frontier), _levels(p.lower, p.upper));
            }
        }
        // if frontier == upper the order fully consumed: its +L already rolled
        // into upper and self-cancelled against its -L; nothing to remove.
        p.live = false;
        if (slope != 0) delete _positionSlope[positionId];

        if (proceeds1 > 0 && !token1.transfer(p.owner, proceeds1)) revert TransferOutFailed();
        if (principal0 > 0 && !token0.transfer(p.owner, principal0)) revert TransferOutFailed();
        emit Cancel(positionId, proceeds1, principal0);
        _callHook(
            FrontierHookFlags.AFTER_CANCEL_FLAG,
            abi.encodeCall(IFrontierHooks.afterCancel, (msg.sender, positionId, proceeds1, principal0)),
            IFrontierHooks.afterCancel.selector
        );
    }

    /// @notice Convenience variant: finds the frontier itself in O(log width).
    function cancel(uint256 positionId) external returns (uint256 proceeds1, uint256 principal0) {
        Position storage p = _positions[positionId];
        if (!p.live) revert NotLive();
        if (p.isBid) revert UseBidMethods();
        _authOwner(p.owner);
        return cancelWithWitness(positionId, _frontier(p));
    }

    /// @notice O(1) bid cancel against a maximal-frontier witness.
    function cancelBidWithWitness(uint256 positionId, int24 frontier)
        public
        returns (uint256 proceeds0, uint256 refund1)
    {
        Position storage p = _positions[positionId];
        if (!p.live) revert NotLive();
        if (!p.isBid) revert NotABid();
        _authOwner(p.owner);
        if (frontier < p.lower || frontier > p.upper) revert FrontierOutOfRange();
        if ((frontier - p.lower) % tickSpacing != 0) revert UnalignedFrontier();
        int24 lw = _lowSince(p.depositClock);
        if (frontier < p.upper && lw > frontier) revert FrontierNotFilled();
        if (frontier > p.lower) {
            if (lw <= frontier - tickSpacing) revert FrontierNotMaximal();
        }

        int128 slope = _positionSlope[positionId];
        if (frontier < p.claimedUpper) {
            uint256 gross0 = slope == 0
                ? uint256(p.liquidity) * (uint256(uint24(p.claimedUpper - frontier)) / uint256(uint24(tickSpacing)))
                : _principalSpan(
                    p.liquidity,
                    slope,
                    uint24(frontier - p.lower) / uint24(tickSpacing),
                    uint24(p.claimedUpper - p.lower) / uint24(tickSpacing)
                );
            (proceeds0,) = _chargeMakerFee(token0, positionId, gross0);
            p.claimedUpper = frontier;
        }
        if (frontier > p.lower) {
            if (slope == 0) {
                _writeBidDelta(frontier - tickSpacing, bidDelta[frontier - tickSpacing] - int256(uint256(p.liquidity)));
                _writeBidDelta(p.lower - tickSpacing, bidDelta[p.lower - tickSpacing] + int256(uint256(p.liquidity)));
                refund1 = _uniformSpanValue(p.lower, frontier, p.liquidity, false);
            } else {
                _removeBidShaped(frontier, p.lower, p.upper, p.liquidity, slope);
                refund1 = _shapedSpanValue(p.lower, p.lower, frontier, p.liquidity, slope, false);
            }
        }
        p.live = false;
        if (slope != 0) delete _positionSlope[positionId];

        if (proceeds0 > 0 && !token0.transfer(p.owner, proceeds0)) revert TransferOutFailed();
        if (refund1 > 0 && !token1.transfer(p.owner, refund1)) revert TransferOutFailed();
        emit Cancel(positionId, proceeds0, refund1);
        _callHook(
            FrontierHookFlags.AFTER_CANCEL_FLAG,
            abi.encodeCall(IFrontierHooks.afterCancel, (msg.sender, positionId, proceeds0, refund1)),
            IFrontierHooks.afterCancel.selector
        );
    }

    /// @notice Convenience variant: finds the bid frontier in O(log width).
    function cancelBid(uint256 positionId) external returns (uint256 proceeds0, uint256 refund1) {
        Position storage p = _positions[positionId];
        if (!p.live) revert NotLive();
        if (!p.isBid) revert NotABid();
        _authOwner(p.owner);
        return cancelBidWithWitness(positionId, _bidFrontier(p));
    }
}
