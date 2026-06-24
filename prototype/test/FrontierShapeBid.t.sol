// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test, console2} from "forge-std/Test.sol";
import {MockERC20} from "../src/MockERC20.sol";
import {UniformFrontierBook} from "../src/UniformFrontierBook.sol";
import {GeometricFrontierBook} from "../src/GeometricFrontierBook.sol";
import {newBook, newGeoBook} from "./utils/BookFab.sol";

/// @notice Shaped (linear-ladder) BID orders — the net-new double-sided half.
/// A bid anchored at `lower` carries size l0 + m*j (j up from lower), so the
/// top-down sweep sees an affine profile that telescopes via the second-order
/// bidSlope accumulator. Verified against brute-force per-level sums.
contract FrontierShapeBidTest is Test {
    MockERC20 internal t0;
    MockERC20 internal t1;
    UniformFrontierBook internal book;

    address internal mm;
    address internal mm2;
    address internal taker;

    uint128 internal constant L = 1e18;
    int24 internal constant START = 60000;

    function setUp() public {
        mm = makeAddr("mm");
        mm2 = makeAddr("mm2");
        taker = makeAddr("taker");
        _fresh();
    }

    function _fresh() internal {
        t0 = new MockERC20("T0", "T0");
        t1 = new MockERC20("T1", "T1");
        book = newBook(address(t0), address(t1), 1, START, address(0), address(0));
        address[2] memory makers = [mm, mm2];
        for (uint256 i = 0; i < 2; i++) {
            t1.mint(makers[i], 1e30); // bids deposit token1
            vm.prank(makers[i]);
            t1.approve(address(book), type(uint256).max);
        }
        // taker sells token0 into bids, receives token1
        t0.mint(taker, 1e30);
        vm.prank(taker);
        t0.approve(address(book), type(uint256).max);
    }

    function sizeAt(uint128 l0, int128 m, uint24 j) internal pure returns (uint256) {
        return uint256(int256(uint256(l0)) + int256(m) * int256(uint256(j)));
    }

    function rate(int24 t) internal pure returns (uint256) {
        return uint256(int256(1e18) + int256(t) * 1e15);
    }

    /// @dev brute token1 value (floor) of levels [a, b) of a shaped bid at lower
    function bruteVal(int24 lower, uint128 l0, int128 m, int24 a, int24 b) internal pure returns (uint256) {
        uint256 acc;
        for (int24 t = a; t < b; t++) {
            acc += sizeAt(l0, m, uint24(t - lower)) * rate(t);
        }
        return acc / 1e18;
    }

    /// @dev brute token1 value (ceil) — book-favorable, used for deposits
    function bruteValCeil(int24 lower, uint128 l0, int128 m, int24 a, int24 b) internal pure returns (uint256) {
        uint256 acc;
        for (int24 t = a; t < b; t++) {
            acc += sizeAt(l0, m, uint24(t - lower)) * rate(t);
        }
        return (acc + 1e18 - 1) / 1e18;
    }

    /// @dev brute token0 principal (size count) of levels [a, b)
    function brutePrincipal(int24 lower, uint128 l0, int128 m, int24 a, int24 b) internal pure returns (uint256) {
        uint256 acc;
        for (int24 t = a; t < b; t++) {
            acc += sizeAt(l0, m, uint24(t - lower));
        }
        return acc;
    }

    // ------------------------------------------------------------------
    // Rising ladder: big at the touch (top), thin at the bottom
    // ------------------------------------------------------------------

    function testRisingBidFillsAndClaims() public {
        // [10,20): sizes 1L..10L, biggest (10L) at the top level 19
        uint128 l0 = L;
        int128 m = int128(L);
        uint256 mmT1 = t1.balanceOf(mm);
        vm.prank(mm);
        uint256 id = book.depositBidShaped(10, 20, l0, m);

        // maker pulled the ceil token1 value of the whole shaped span
        assertEq(mmT1 - t1.balanceOf(mm), bruteValCeil(10, l0, m, 10, 20), "shaped bid deposit");

        // aggregate sizes per level (anchored at lower)
        assertEq(book.bidLiquidity(10), L, "j0 size");
        assertEq(book.bidLiquidity(15), 6 * L, "j5 size");
        assertEq(book.bidLiquidity(19), 10 * L, "top size");

        // taker sweeps DOWN to 17: fills levels 19,18,17 = 10L+9L+8L token0 in
        uint256 takerT0 = t0.balanceOf(taker);
        uint256 takerT1 = t1.balanceOf(taker);
        vm.prank(taker);
        book.moveTickTo(17);
        assertEq(takerT0 - t0.balanceOf(taker), 27 * uint256(L), "taker sold the shaped sizes");
        assertEq(t1.balanceOf(taker) - takerT1, bruteVal(10, l0, m, 17, 20), "taker received token1 floor");

        // maker claims the bought token0 for filled levels [17,20)
        assertEq(book.bidClaimable(id), brutePrincipal(10, l0, m, 17, 20), "claimable principal");
        vm.prank(mm);
        book.claimBid(id);
        assertEq(t0.balanceOf(mm), brutePrincipal(10, l0, m, 17, 20), "claimed token0");

        // unfilled [10,17) still backed by token1 (floor)
        assertEq(book.bidRefundable(id), bruteVal(10, l0, m, 10, 17), "refundable tail");
    }

    function testShapedBidCancelReturnsTailExactly() public {
        uint128 l0 = L;
        int128 m = int128(L);
        vm.prank(mm);
        uint256 id = book.depositBidShaped(10, 20, l0, m);
        vm.prank(taker);
        book.moveTickTo(17); // fills 19,18,17

        uint256 t0Before = t0.balanceOf(mm);
        uint256 t1Before = t1.balanceOf(mm);
        vm.prank(mm);
        (uint256 proceeds0, uint256 refund1) = book.cancelBid(id);
        assertEq(proceeds0, brutePrincipal(10, l0, m, 17, 20), "filled token0 paid");
        assertEq(refund1, bruteVal(10, l0, m, 10, 17), "unfilled token1 refunded");
        assertEq(t0.balanceOf(mm) - t0Before, proceeds0, "real token0 back");
        assertEq(t1.balanceOf(mm) - t1Before, refund1, "real token1 back");

        // bid deltas and slopes fully cleaned
        int256 dSum;
        int256 sSum;
        for (int24 t = 0; t <= 30; t++) {
            dSum += book.bidDelta(t);
            sSum += book.bidSlope(t);
        }
        assertEq(dSum, 0, "bid value deltas conserved");
        assertEq(sSum, 0, "bid slope deltas conserved");
    }

    // ------------------------------------------------------------------
    // Mixed: shaped + uniform + opposing-slope bids aggregate correctly
    // ------------------------------------------------------------------

    function testMixedBidShapesAggregate() public {
        // mm: rising 1..5 over [10,15); mm2: decaying 5..1 over [12,17) + uniform [15,17)
        vm.prank(mm);
        book.depositBidShaped(10, 15, L, int128(L));
        vm.prank(mm2);
        book.depositBidShaped(12, 17, 5 * L, -int128(L));
        vm.prank(mm2);
        book.depositBid(15, 17, L);

        // per level: 10:1, 11:2, 12:3+5, 13:4+4, 14:5+3, 15:2+1, 16:1+1
        assertEq(book.bidLiquidity(10), L);
        assertEq(book.bidLiquidity(12), 8 * L);
        assertEq(book.bidLiquidity(13), 8 * L);
        assertEq(book.bidLiquidity(14), 8 * L);
        assertEq(book.bidLiquidity(15), 3 * L);
        assertEq(book.bidLiquidity(16), 2 * L);
    }

    // ------------------------------------------------------------------
    // O(1) and reshape
    // ------------------------------------------------------------------

    function testShapedBidDepositRequoteWidthIndependent() public {
        uint24[2] memory widths = [uint24(100), 10000];
        uint256[2] memory depGas;
        uint256[2] memory reqGas;
        // bids rest below price; START is far above so the ranges (and the
        // requote target) all stay under the current tick at every width
        // lower aligned to a bitmap-word boundary (10240 = 40*256) so the bid
        // endpoints straddle exactly two words at BOTH widths — isolating the
        // O(1) claim from how many cold bitmap words happen to be initialized
        for (uint256 i = 0; i < 2; i++) {
            _fresh();
            int24 lo = 10240;
            int24 hi = 10240 + int24(widths[i]);
            vm.prank(mm);
            uint256 g = gasleft();
            uint256 id = book.depositBidShaped(lo, hi, uint128(widths[i]) * L, -int128(L));
            depGas[i] = g - gasleft();
            vm.prank(mm);
            g = gasleft();
            book.requoteBidShaped(id, lo + 25000, hi + 25000, uint128(widths[i]) * L, -int128(L));
            reqGas[i] = g - gasleft();
        }
        console2.log("shaped bid deposit gas at widths 100/10000:", depGas[0], depGas[1]);
        console2.log("shaped bid requote gas at widths 100/10000:", reqGas[0], reqGas[1]);
        assertApproxEqAbs(depGas[0], depGas[1], 50, "shaped bid deposit O(1)");
        assertApproxEqAbs(reqGas[0], reqGas[1], 50, "shaped bid requote O(1)");
    }

    function testReshapeBidOnRequote() public {
        vm.prank(mm);
        uint256 id = book.depositBid(10, 20, L); // 10 flat levels
        uint256 mmT1 = t1.balanceOf(mm);
        vm.prank(mm);
        book.requoteBidShaped(id, 10, 20, L, int128(L)); // becomes 1..10
        // new span value minus old: only the difference is pulled
        uint256 oldV = bruteValCeil(10, L, 0, 10, 20);
        uint256 newV = bruteValCeil(10, L, int128(L), 10, 20);
        assertEq(mmT1 - t1.balanceOf(mm), newV - oldV, "pulled span difference");
        assertEq(book.bidLiquidity(19), 10 * L, "top thick now");
        assertEq(book.bidLiquidity(10), L, "bottom thin");
    }

    function testShapedBidFloorEnforced() public {
        vm.prank(mm);
        vm.expectRevert(bytes("level size < 1"));
        book.depositBidShaped(10, 21, 10 * L, -int128(L)); // 11 levels: 10..0
    }

    function testUniformRequoteRejectsShapedBid() public {
        vm.prank(mm);
        uint256 id = book.depositBidShaped(10, 20, L, int128(L));
        vm.prank(mm);
        vm.expectRevert(bytes("shaped: use requoteBidShaped"));
        book.requoteBid(id, 10, 20, L);
    }

    // ------------------------------------------------------------------
    // Geometric curve rejects all shaped surfaces (both sides)
    // ------------------------------------------------------------------

    function testGeometricRejectsShaped() public {
        GeometricFrontierBook geo = newGeoBook(address(t0), address(t1), 1, START, address(0), address(0));
        vm.startPrank(mm);
        vm.expectRevert(bytes("shaped unsupported"));
        geo.depositShaped(10, 20, L, int128(L));
        vm.expectRevert(bytes("shaped unsupported"));
        geo.depositBidShaped(10, 20, L, int128(L));
        vm.expectRevert(bytes("shaped unsupported"));
        geo.requoteShaped(1, 10, 20, L, int128(L));
        vm.expectRevert(bytes("shaped unsupported"));
        geo.requoteBidShaped(1, 10, 20, L, int128(L));
        vm.stopPrank();
    }
}
