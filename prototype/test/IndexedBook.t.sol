// SPDX-License-Identifier: BUSL-1.1
pragma solidity ^0.8.26;

import {Test, console2} from "forge-std/Test.sol";
import {MockERC20} from "../src/MockERC20.sol";
import {MockAggregator} from "../src/MockAggregator.sol";
import {GeometricFrontierBook} from "../src/GeometricFrontierBook.sol";
import {GeoTickMath} from "../src/curve/GeoTickMath.sol";
import {IndexPegger} from "../src/periphery/IndexPegger.sol";
import {PermissionRegistry} from "../src/permissions/PermissionRegistry.sol";
import {newGeoBook} from "./utils/BookFab.sol";

contract IndexedBookTest is Test {
    MockERC20 internal t0;
    MockERC20 internal t1;
    PermissionRegistry internal registry;
    GeometricFrontierBook internal book;
    MockAggregator internal aggregator;
    IndexPegger internal pegger;

    address internal makerTight = makeAddr("indexed-maker-tight");
    address internal makerWide = makeAddr("indexed-maker-wide");
    address internal taker = makeAddr("indexed-taker");

    int24 internal constant INITIAL_INDEX = 100;
    uint128 internal constant L = 1e18;
    uint256 internal constant MAX_STALENESS = 1 hours;

    function setUp() public {
        _deploy();
    }

    function testTakerBuyHitsTightestSpreadFirst() public {
        uint256 tightId = _depositAsk(makerTight, 5, 1);
        uint256 wideId = _depositAsk(makerWide, 10, 1);

        vm.prank(taker);
        (, uint256 paid, uint256 received) =
            book.sweepWithLimits(106, type(uint256).max, type(uint256).max, 0, block.timestamp);

        assertGt(paid, 0, "taker paid token1");
        assertEq(received, uint256(L), "only the tight one-level ask filled");
        assertGt(book.claimable(tightId), 0, "tightest spread filled first");
        assertEq(book.claimable(wideId), 0, "wider spread stayed untouched");
        assertEq(book.currentTick(), 106, "sweep stopped immediately after the tight quote");
    }

    function testSyncIndexRequotesRegisteredMakers() public {
        uint256 tightId = _depositAsk(makerTight, 5, 3);
        uint256 wideId = _depositAsk(makerWide, 10, 3);

        aggregator.set(int256(GeoTickMath.powX18(120)), block.timestamp);
        int24 newIndex = pegger.syncIndex();

        assertEq(newIndex, 120, "oracle price converted to tick");
        assertEq(pegger.indexTick(), 120, "stored index moved");

        _assertPosition(tightId, 125, 128, false);
        _assertPosition(wideId, 130, 133, false);
        assertEq(book.activeLiquidity(105), 0, "old tight quote removed");
        assertEq(book.activeLiquidity(110), 0, "old wide quote removed");
        assertEq(book.activeLiquidity(125), L, "new tight quote live");
        assertEq(book.activeLiquidity(130), L, "new wide quote live");

        (, int24 tightAsk) = pegger.effectiveQuote(makerTight);
        (, int24 wideAsk) = pegger.effectiveQuote(makerWide);
        assertEq(tightAsk, 125, "tight maker effective ask re-pegged");
        assertEq(wideAsk, 130, "wide maker effective ask re-pegged");
    }

    function testSyncIndexRejectsStaleOracle() public {
        _depositAsk(makerTight, 5, 3);

        aggregator.set(int256(GeoTickMath.powX18(120)), block.timestamp - MAX_STALENESS - 1);
        vm.expectRevert(IndexPegger.StaleOracle.selector);
        pegger.syncIndex();
    }

    function testSyncIndexGasSnapshot() public {
        uint256 gas1 = _syncGasFor(1);
        uint256 gas5 = _syncGasFor(5);
        uint256 gas20 = _syncGasFor(20);

        console2.log("index pegger syncIndex gas N=1:", gas1);
        console2.log("index pegger syncIndex gas N=5:", gas5);
        console2.log("index pegger syncIndex gas N=20:", gas20);

        assertGt(gas5, gas1, "design A scales with registered makers");
        assertGt(gas20, gas5, "design A remains O(N)");
    }

    function _syncGasFor(uint256 count) internal returns (uint256 gasUsed) {
        _deploy();
        for (uint256 i; i < count; ++i) {
            address maker = makeAddr(string(abi.encodePacked("indexed-gas-maker-", vm.toString(i))));
            _depositAsk(maker, uint24(5 + i * 2), 3);
        }

        aggregator.set(int256(GeoTickMath.powX18(130)), block.timestamp);
        uint256 g = gasleft();
        pegger.syncIndex();
        gasUsed = g - gasleft();
    }

    function _deploy() internal {
        vm.warp(1_000_000);
        t0 = new MockERC20("T0", "T0");
        t1 = new MockERC20("T1", "T1");
        registry = new PermissionRegistry();
        book = newGeoBook(address(t0), address(t1), 1, INITIAL_INDEX, address(0), address(registry));
        aggregator = new MockAggregator(int256(GeoTickMath.powX18(INITIAL_INDEX)), block.timestamp);
        pegger = new IndexPegger(address(book), address(aggregator), MAX_STALENESS);

        t1.mint(taker, 1e30);
        vm.prank(taker);
        t1.approve(address(book), type(uint256).max);
    }

    function _prepareMaker(address maker) internal {
        t0.mint(maker, 1e30);
        t1.mint(maker, 1e30);
        vm.startPrank(maker);
        t0.approve(address(book), type(uint256).max);
        t1.approve(address(book), type(uint256).max);
        registry.grant(address(pegger), address(book), book.requote.selector);
        registry.grant(address(pegger), address(book), book.requoteBid.selector);
        vm.stopPrank();
    }

    function _depositAsk(address maker, uint24 spreadTicks, uint24 widthTicks) internal returns (uint256 positionId) {
        _prepareMaker(maker);
        int24 lower = INITIAL_INDEX + int24(uint24(spreadTicks));
        int24 upper = lower + int24(uint24(widthTicks));

        vm.prank(maker);
        positionId = book.deposit(lower, upper, L);
        vm.prank(maker);
        pegger.register(positionId, IndexPegger.Side.Ask, spreadTicks);
    }

    function _assertPosition(uint256 positionId, int24 expectedLower, int24 expectedUpper, bool expectedBid)
        internal
        view
    {
        (
            address owner,
            int24 lower,
            int24 upper,
            uint128 liquidity,
            uint64 depositClock,
            int24 claimedUpper,
            bool live,
            bool isBid
        ) = book.positions(positionId);

        assertTrue(owner != address(0), "position owner recorded");
        assertEq(lower, expectedLower, "lower");
        assertEq(upper, expectedUpper, "upper");
        assertEq(liquidity, L, "liquidity");
        assertGe(uint256(depositClock), 0, "deposit clock decoded");
        assertEq(claimedUpper, expectedBid ? expectedUpper : expectedLower, "claimed cursor reset");
        assertTrue(live, "position remains live");
        assertEq(isBid, expectedBid, "side");
    }
}
