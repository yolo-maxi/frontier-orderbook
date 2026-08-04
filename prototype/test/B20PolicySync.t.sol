// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {B20Constants} from "base-std/lib/B20Constants.sol";
import {IB20} from "base-std/interfaces/IB20.sol";
import {IPolicyRegistry} from "base-std/interfaces/IPolicyRegistry.sol";
import {StdPrecompiles} from "base-std/StdPrecompiles.sol";
import {B20Test} from "base-std-test/lib/B20Test.sol";

import {MockERC20} from "../src/MockERC20.sol";
import {RollingFrontierBook} from "../src/RollingFrontierBook.sol";
import {FrontierHookFlags} from "../src/hooks/IFrontierHooks.sol";
import {B20PolicyGuard} from "../src/policy/B20PolicyGuard.sol";
import {newBook} from "./utils/BookFab.sol";

/// @notice Frontier quarantine semantics against the real B20 policy model.
///
/// `B20Test` deploys a Base B20 Asset through the base-std factory harness and
/// etches the canonical policy-registry precompile mock. The guard never asks a
/// local blacklist method; it reads `token.policyId(TRANSFER_SENDER_POLICY)`
/// and asks `POLICY_REGISTRY.isAuthorized(policyId, account)`.
contract B20PolicySyncTest is B20Test {
    MockERC20 internal num; // token1 — non-B20 numeraire/proceeds
    B20PolicyGuard internal guard;
    RollingFrontierBook internal book;

    address internal carol;
    address internal keeper;
    uint64 internal senderBlocklistPolicy;

    uint128 internal constant L = 1e18;
    uint256 internal constant FUND = 1e30;
    int24 internal constant SP = 1;

    function setUp() public override {
        super.setUp();

        carol = makeAddr("carol");
        keeper = makeAddr("keeper");

        num = new MockERC20("USD", "USD");

        uint160 flags = FrontierHookFlags.BEFORE_DEPOSIT_FLAG | FrontierHookFlags.BEFORE_SWEEP_FLAG;
        address guardAddr = address((uint160(0xB20) << 20) | flags);
        deployCodeTo("B20PolicyGuard.sol:B20PolicyGuard", abi.encode(address(token)), guardAddr);
        guard = B20PolicyGuard(guardAddr);

        book = newBook(address(token), address(num), SP, 0, guardAddr, address(0));

        _mint(bob, FUND);
        _mint(carol, FUND);

        vm.prank(bob);
        token.approve(address(book), type(uint256).max);
        vm.prank(carol);
        token.approve(address(book), type(uint256).max);

        num.mint(address(this), FUND);
        num.approve(address(book), type(uint256).max);
    }

    function _depAsk(address maker, int24 lower, int24 upper) internal returns (uint256 id) {
        vm.prank(maker);
        id = book.deposit(lower, upper, L);
    }

    function _installSenderBlocklist() internal returns (uint64 policyId) {
        policyId = StdPrecompiles.POLICY_REGISTRY.createPolicy(admin, IPolicyRegistry.PolicyType.BLOCKLIST);
        vm.prank(admin);
        token.updatePolicy(B20Constants.TRANSFER_SENDER_POLICY, policyId);
    }

    function _blockSender(address account) internal {
        if (senderBlocklistPolicy == 0) senderBlocklistPolicy = _installSenderBlocklist();
        address[] memory accounts = new address[](1);
        accounts[0] = account;
        vm.prank(admin);
        StdPrecompiles.POLICY_REGISTRY.updateBlocklist(senderBlocklistPolicy, true, accounts);
    }

    function _unblockSender(address account) internal {
        address[] memory accounts = new address[](1);
        accounts[0] = account;
        vm.prank(admin);
        StdPrecompiles.POLICY_REGISTRY.updateBlocklist(senderBlocklistPolicy, false, accounts);
    }

    function _unpauseTransfer() internal {
        if (!token.hasRole(B20Constants.UNPAUSE_ROLE, unpauser)) {
            _grantRole(B20Constants.UNPAUSE_ROLE, unpauser);
        }
        vm.prank(unpauser);
        token.unpause(_singleFeature(IB20.PausableFeature.TRANSFER));
    }

    function testSyncAccountMirrorsRealB20TransferSenderPolicy() public {
        vm.prank(keeper);
        guard.syncAccount(bob);
        assertFalse(guard.accountQuarantined(bob), "default B20 sender policy allows bob");
        assertFalse(guard.canQuarantine(bob), "authorized sender is not quarantinable");

        _blockSender(bob);

        vm.prank(keeper);
        guard.syncAccount(bob);
        assertTrue(guard.accountQuarantined(bob), "registry blocklist makes bob quarantined");
        assertTrue(guard.canQuarantine(bob), "blocked sender is quarantinable");
        assertEq(guard.recoveryAuthority(), admin, "blocklist admin is recovery authority");

        _unblockSender(bob);
        vm.prank(keeper);
        guard.syncAccount(bob);
        assertFalse(guard.accountQuarantined(bob), "unblocked sender is live again");
    }

    function testMarketQuarantineMirrorsRealB20TransferPause() public {
        uint256 id = _depAsk(bob, 10, 12);

        _pause(IB20.PausableFeature.TRANSFER);
        vm.prank(keeper);
        guard.syncMarket();
        assertTrue(guard.marketQuarantined(), "B20 transfer pause halts market");

        vm.prank(carol);
        vm.expectRevert(bytes("hook rejected"));
        book.deposit(20, 22, L);

        vm.expectRevert(bytes("hook rejected"));
        book.moveTickTo(12);

        _unpauseTransfer();
        vm.prank(keeper);
        guard.syncMarket();
        assertFalse(guard.marketQuarantined(), "unpaused B20 releases market");

        book.moveTickTo(12);
        vm.prank(bob);
        assertGt(book.claim(id), 0, "owner can claim after policy release");
    }

    function testPermissionlessBlockedPositionQuarantine() public {
        uint256 id = _depAsk(bob, 10, 12);

        vm.prank(keeper);
        vm.expectRevert(bytes("owner not blocked"));
        book.quarantineBlockedPosition(id);

        _blockSender(bob);
        vm.prank(keeper);
        guard.syncAccount(bob);

        uint256 keeperB20Before = token.balanceOf(keeper);
        uint256 keeperNumBefore = num.balanceOf(keeper);

        vm.prank(keeper);
        (uint256 amount0, uint256 amount1) = book.quarantineBlockedPosition(id);

        assertEq(amount0, 2 * uint256(L), "all unfilled B20 principal quarantined");
        assertEq(amount1, 0, "untouched ask has no proceeds");
        assertEq(token.balanceOf(keeper), keeperB20Before, "caller receives no B20");
        assertEq(num.balanceOf(keeper), keeperNumBefore, "caller receives no numeraire");
        assertEq(token.balanceOf(address(guard)), amount0, "quarantine holds B20 principal");
        assertEq(guard.quarantineBalance(bob, address(token)), amount0, "owner credited in quarantine");

        vm.expectRevert(bytes("not live"));
        book.quarantineBlockedPosition(id);

        vm.prank(bob);
        vm.expectRevert(abi.encodeWithSelector(B20PolicyGuard.AccountQuarantined.selector, bob));
        guard.withdrawQuarantine(address(token), amount0);

        _unblockSender(bob);
        vm.prank(keeper);
        guard.syncAccount(bob);

        vm.prank(bob);
        guard.withdrawQuarantine(address(token), amount0);
        assertEq(token.balanceOf(bob), FUND, "owner withdraws after policy release");
        assertEq(guard.quarantineBalance(bob, address(token)), 0, "quarantine cleared");
    }

    function testBlockedPositionQuarantineRemovesPartiallyFilledAskFromBook() public {
        uint256 id = _depAsk(bob, 10, 12);

        book.moveTickTo(11); // one level filled, one level still live
        uint256 bookB20Before = token.balanceOf(address(book));
        uint256 bookNumBefore = num.balanceOf(address(book));
        assertEq(bookB20Before, uint256(L), "one B20 level remains");
        assertGt(bookNumBefore, 0, "filled proceeds sit in book");

        _blockSender(bob);
        vm.prank(keeper);
        guard.syncAccount(bob);

        vm.prank(keeper);
        (uint256 amount0, uint256 amount1) = book.quarantineBlockedPosition(id);

        assertEq(amount0, bookB20Before, "remaining principal quarantined");
        assertEq(amount1, bookNumBefore, "filled proceeds quarantined");
        assertEq(token.balanceOf(keeper), 0, "caller gets no principal");
        assertEq(num.balanceOf(keeper), 0, "caller gets no proceeds");
        assertEq(token.balanceOf(address(book)), 0, "book no longer holds blocked order principal");
        assertEq(num.balanceOf(address(book)), 0, "book no longer holds blocked order proceeds");
        assertEq(guard.quarantineBalance(bob, address(token)), amount0, "B20 keyed to owner");
        assertEq(guard.quarantineBalance(bob, address(num)), amount1, "numeraire keyed to owner");

        uint256 takerB20Before = token.balanceOf(address(this));
        book.moveTickTo(12);
        assertEq(token.balanceOf(address(this)), takerB20Before, "removed order cannot fill later");

        _unblockSender(bob);
        vm.prank(keeper);
        guard.syncAccount(bob);

        vm.startPrank(bob);
        guard.withdrawQuarantine(address(token), amount0);
        guard.withdrawQuarantine(address(num), amount1);
        vm.stopPrank();

        assertEq(token.balanceOf(bob), FUND - uint256(L), "filled level remains sold");
        assertEq(num.balanceOf(bob), amount1, "rightful owner receives proceeds after release");
    }
}
