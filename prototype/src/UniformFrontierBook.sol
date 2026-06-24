// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IRangeOrderBook} from "./IRangeOrderBook.sol";
import {FrontierBookBase} from "./FrontierBookBase.sol";
import {IFrontierHooks, FrontierHookFlags} from "./hooks/IFrontierHooks.sol";

/// @title UniformFrontierBook — the core two-sided width-O(1) book
///
/// A width-O(1) rolling-frontier venue whose ASK side carries NO shaped-ladder
/// (slope) machinery: ask ladders are uniform-only. This is the base the
/// deployed GeometricFrontierBook builds on, so the production book's runtime
/// links no slope arithmetic, no second-order frontierSlope roll, no
/// _positionSlope, and exposes no depositShaped / requoteShaped surface.
///
/// The ask side calls the flat `_addFlatOrder`/`_askRun`/`_askSpan` helpers in
/// FrontierBookBase; the bid side was always uniform (token0-denominated
/// sizes so claims stay closed-form). The earlier shaped/linear book that
/// exercised the slope-bearing helpers is archived on
/// `archive/rolling-frontier-book`.
contract UniformFrontierBook is IRangeOrderBook, FrontierBookBase {
    /// @notice Companion contract executing requotes/cancels/transfers via
    /// delegatecall (same storage layout + immutables; see FrontierBookBase).
    address public immutable makerOps;

    constructor(
        address _token0,
        address _token1,
        int24 _tickSpacing,
        int24 _initialTick,
        address _hooks,
        address _permissions,
        address _makerOps,
        address _feeRecipient,
        uint16 _makerFeeBps,
        uint16 _takerFeeBps
    )
        FrontierBookBase(
            _token0,
            _token1,
            _tickSpacing,
            _initialTick,
            _hooks,
            _permissions,
            _feeRecipient,
            _makerFeeBps,
            _takerFeeBps
        )
    {
        makerOps = _makerOps;
    }

    // ------------------------------------------------------------------
    // Orders (ask side, uniform only)
    // ------------------------------------------------------------------

    /// @notice O(1): two endpoint writes regardless of range width. `liquidity`
    /// rests at every covered level (uniform ladder). Flat specialization of
    /// `depositShaped` — keeps the no-slope hot path on the cheaper flat ledger
    /// writes (no frontierSlope touch) so geometric books pay nothing for the
    /// shaped surface.
    function deposit(int24 lower, int24 upper, uint128 liquidity) external returns (uint256 positionId) {
        require(liquidity > 0, "zero liquidity");
        _checkRange(lower, upper);
        if (address(hooks) != address(0)) _callBeforeDepositHook(msg.sender, lower, upper, liquidity, 0, false);

        _addFlatOrder(lower, upper, liquidity);

        positionId = _nextPositionId++;
        _storePosition(positionId, msg.sender, lower, upper, liquidity, fillClock, lower, false);

        uint256 amount0 = uint256(liquidity) * uint256(_levels(lower, upper));
        _pull0(msg.sender, amount0);
        emit Deposit(positionId, msg.sender, lower, upper, liquidity);
        if (address(hooks) != address(0)) _callAfterDepositHook(msg.sender, positionId, false);
    }

    /// @notice O(1) SHAPED ask ladder: size at level j is `liquidity + slope*j`
    /// (signed slope => increasing OR decreasing ladders; piecewise-linear
    /// profiles compose from multiple positions). Four endpoint writes
    /// regardless of width. Every covered level's size must be >= 1 so it stays
    /// visible to the sweep bitmap. Linear curve only — `GeometricFrontierBook`
    /// overrides this to revert, since arithmetico-geometric value sums do not
    /// telescope cleanly under the geometric curve.
    function depositShaped(int24 lower, int24 upper, uint128 liquidity, int128 slope)
        public
        virtual
        returns (uint256 positionId)
    {
        require(liquidity > 0, "zero liquidity");
        _checkRange(lower, upper);
        _checkShape(lower, upper, liquidity, slope);
        if (address(hooks) != address(0)) _callBeforeDepositHook(msg.sender, lower, upper, liquidity, slope, false);

        _addOrder(lower, upper, liquidity, slope);

        positionId = _nextPositionId++;
        _storePosition(positionId, msg.sender, lower, upper, liquidity, fillClock, lower, false);
        if (slope != 0) _positionSlope[positionId] = slope;

        uint256 amount0 = _principalSpan(liquidity, slope, 0, _levels(lower, upper));
        _pull0(msg.sender, amount0);
        emit Deposit(positionId, msg.sender, lower, upper, liquidity);
        if (address(hooks) != address(0)) _callAfterDepositHook(msg.sender, positionId, false);
    }

    /// @notice O(1) claim against a boundary witness: pays the span
    /// (claimedUpper, target]. Underclaiming is harmless; overclaiming is
    /// impossible because `target`'s interval must have filled after deposit,
    /// and prefix-contiguity covers everything below it.
    function claimTo(uint256 positionId, int24 target) public returns (uint256 proceeds1) {
        Position storage p = _positions[positionId];
        require(p.live, "not live");
        require(!p.isBid, "use bid methods");
        _authOwner(p.owner);
        require(target > p.claimedUpper && target <= p.upper, "bad target");
        require((target - p.lower) % tickSpacing == 0, "unaligned target");
        require(_highSince(p.depositClock) >= target, "not filled");

        int128 slope = _positionSlope[positionId];
        uint256 gross = slope == 0 ? _askSpan(p, p.claimedUpper, target) : _spanAmt1(p, slope, p.claimedUpper, target);
        (proceeds1,) = _chargeMakerFee(token1, positionId, gross);
        p.claimedUpper = target;

        if (proceeds1 > 0) require(token1.transfer(p.owner, proceeds1), "transfer out failed");
        emit Claim(positionId, proceeds1);
        _callHook(
            FrontierHookFlags.AFTER_CLAIM_FLAG,
            abi.encodeCall(IFrontierHooks.afterClaim, (msg.sender, positionId, proceeds1)),
            IFrontierHooks.afterClaim.selector
        );
    }

    /// @notice Convenience variant: finds the frontier itself in O(log width).
    function claim(uint256 positionId) external returns (uint256 proceeds1) {
        Position storage p = _positions[positionId];
        require(p.live, "not live");
        require(!p.isBid, "use bid methods");
        _authOwner(p.owner);
        int24 frontier = _frontier(p);
        if (frontier <= p.claimedUpper) {
            emit Claim(positionId, 0);
            return 0;
        }
        return claimTo(positionId, frontier);
    }

    // ------------------------------------------------------------------
    // BID side: buy token0 with token1, resting below the price
    // (bids are always uniform — token0-denominated sizes)
    // ------------------------------------------------------------------

    /// @notice O(1) bid: `liquidity` token0-units wanted per level over
    /// [lower, upper), which must sit entirely at/below the current price.
    /// Pulls the token1 value of the span (ceil; book-favorable).
    function depositBid(int24 lower, int24 upper, uint128 liquidity) external returns (uint256 positionId) {
        return _depositBid(lower, upper, liquidity);
    }

    function _depositBid(int24 lower, int24 upper, uint128 liquidity) internal returns (uint256 positionId) {
        require(liquidity > 0, "zero liquidity");
        require(lower < upper, "empty range");
        require(lower % tickSpacing == 0 && upper % tickSpacing == 0, "unaligned");
        require(upper <= _currentTick, "range not below price");
        if (address(hooks) != address(0)) _callBeforeDepositHook(msg.sender, lower, upper, liquidity, 0, true);

        _addBid(lower, upper, liquidity);

        positionId = _nextPositionId++;
        _storePosition(positionId, msg.sender, lower, upper, liquidity, fillClock, upper, true);

        uint256 amount1 = _uniformSpanValue(lower, upper, liquidity, true);
        _transferInExact(token1, msg.sender, amount1, "non-exact token1 transfer");
        emit Deposit(positionId, msg.sender, lower, upper, liquidity);
        if (address(hooks) != address(0)) _callAfterDepositHook(msg.sender, positionId, true);
    }

    /// @notice O(1) SHAPED bid ladder: token0-units wanted at level j is
    /// `liquidity + slope*j` (j counted up from `lower`, mirroring the ask
    /// anchor). Pulls the ceil token1 value of the shaped span. Linear curve
    /// only — `GeometricFrontierBook` reverts this.
    function depositBidShaped(int24 lower, int24 upper, uint128 liquidity, int128 slope)
        public
        virtual
        returns (uint256 positionId)
    {
        require(liquidity > 0, "zero liquidity");
        require(lower < upper, "empty range");
        require(lower % tickSpacing == 0 && upper % tickSpacing == 0, "unaligned");
        require(upper <= _currentTick, "range not below price");
        _checkShape(lower, upper, liquidity, slope);
        if (address(hooks) != address(0)) _callBeforeDepositHook(msg.sender, lower, upper, liquidity, slope, true);

        _addBidShaped(lower, upper, liquidity, slope);

        positionId = _nextPositionId++;
        _storePosition(positionId, msg.sender, lower, upper, liquidity, fillClock, upper, true);
        if (slope != 0) _positionSlope[positionId] = slope;

        uint256 amount1 = _shapedSpanValue(lower, lower, upper, liquidity, slope, true);
        _transferInExact(token1, msg.sender, amount1, "non-exact token1 transfer");
        emit Deposit(positionId, msg.sender, lower, upper, liquidity);
        if (address(hooks) != address(0)) _callAfterDepositHook(msg.sender, positionId, true);
    }

    /// @notice O(1) bid claim against a boundary witness: pays the token0 for
    /// filled levels [target, cursor). Mirror of claimTo.
    function claimBidTo(uint256 positionId, int24 target) public returns (uint256 proceeds0) {
        Position storage p = _positions[positionId];
        require(p.live, "not live");
        require(p.isBid, "not a bid");
        _authOwner(p.owner);
        require(target < p.claimedUpper && target >= p.lower, "bad target");
        require((target - p.lower) % tickSpacing == 0, "unaligned target");
        require(_lowSince(p.depositClock) <= target, "not filled");

        int128 slope = _positionSlope[positionId];
        uint256 gross0 = slope == 0
            ? uint256(p.liquidity) * (uint256(uint24(p.claimedUpper - target)) / uint256(uint24(tickSpacing)))
            : _principalSpan(
                p.liquidity,
                slope,
                uint24(target - p.lower) / uint24(tickSpacing),
                uint24(p.claimedUpper - p.lower) / uint24(tickSpacing)
            );
        (proceeds0,) = _chargeMakerFee(token0, positionId, gross0);
        p.claimedUpper = target;

        if (proceeds0 > 0) require(token0.transfer(p.owner, proceeds0), "transfer out failed");
        emit Claim(positionId, proceeds0);
        _callHook(
            FrontierHookFlags.AFTER_CLAIM_FLAG,
            abi.encodeCall(IFrontierHooks.afterClaim, (msg.sender, positionId, proceeds0)),
            IFrontierHooks.afterClaim.selector
        );
    }

    /// @notice Convenience variant: finds the bid frontier in O(log width).
    function claimBid(uint256 positionId) external returns (uint256 proceeds0) {
        Position storage p = _positions[positionId];
        require(p.live, "not live");
        require(p.isBid, "not a bid");
        _authOwner(p.owner);
        int24 frontier = _bidFrontier(p);
        if (frontier >= p.claimedUpper) {
            emit Claim(positionId, 0);
            return 0;
        }
        return claimBidTo(positionId, frontier);
    }

    // ------------------------------------------------------------------
    // Maker management (requotes / cancels / transfers): delegated to the
    // UniformMakerOps companion. No shaped requoteShaped entrypoint (the
    // uniform book has no shapes).
    // ------------------------------------------------------------------

    function transferPosition(uint256, address) external {
        _makerOpsCall();
    }

    function requote(uint256, int24, int24, uint128) external {
        _makerOpsCall();
    }

    function requoteShaped(uint256, int24, int24, uint128, int128) external virtual {
        _makerOpsCall();
    }

    function requoteBid(uint256, int24, int24, uint128) external {
        _makerOpsCall();
    }

    function requoteBidShaped(uint256, int24, int24, uint128, int128) external virtual {
        _makerOpsCall();
    }

    function cancelWithWitness(uint256, int24) external returns (uint256 proceeds1, uint256 principal0) {
        _makerOpsCall();
    }

    function cancel(uint256) external returns (uint256 proceeds1, uint256 principal0) {
        _makerOpsCall();
    }

    function cancelBidWithWitness(uint256, int24) external returns (uint256 proceeds0, uint256 refund1) {
        _makerOpsCall();
    }

    function cancelBid(uint256) external returns (uint256 proceeds0, uint256 refund1) {
        _makerOpsCall();
    }

    function _makerOpsCall() private {
        address m = makerOps;
        assembly {
            calldatacopy(0, 0, calldatasize())
            let ok := delegatecall(gas(), m, 0, calldatasize(), 0, 0)
            returndatacopy(0, 0, returndatasize())
            if iszero(ok) { revert(0, returndatasize()) }
            return(0, returndatasize())
        }
    }

    // ------------------------------------------------------------------
    // Market simulation (stands in for the venue's swap path)
    // ------------------------------------------------------------------

    /// @notice Unbounded sweep (interface compatibility). Downward moves are
    /// free pointer retreats; depositors should BUNDLE a retreat with their
    /// deposit (retreats change no fills, stamps, or deltas).
    function moveTickTo(int24 newTick) external {
        sweep(newTick, type(uint256).max);
    }

    /// @notice Bounded, resumable taker sweep with no price/size protection
    /// (kept for compatibility; takers should prefer sweepWithLimits).
    function sweep(int24 target, uint256 maxFills) public returns (int24 reached) {
        (reached,,) = sweepWithLimits(target, maxFills, type(uint256).max, 0, block.timestamp);
    }

    /// @notice Taker entry, both directions. UP-sweeps buy token0 from asks
    /// (pay token1); DOWN-sweeps sell token0 into bids (pay token0, receive
    /// token1). The up-sweep (_sweepUp) is uniform-only.
    function sweepWithLimits(int24 target, uint256 maxFills, uint256 maxPay, uint256 minOut, uint256 deadline)
        public
        returns (int24 reached, uint256 paid, uint256 received)
    {
        require(block.timestamp <= deadline, "expired");
        int24 oldTick = _currentTick;
        if (target == oldTick) return (oldTick, 0, 0);
        _callHook(
            FrontierHookFlags.BEFORE_SWEEP_FLAG,
            abi.encodeCall(IFrontierHooks.beforeSweep, (msg.sender, oldTick, target)),
            IFrontierHooks.beforeSweep.selector
        );
        if (target > oldTick) {
            (reached, paid, received) = _sweepUp(oldTick, target, maxFills, _maxGrossForTotal(maxPay, takerFeeBps));
            uint256 fee;
            (paid, fee) = _takerTotal(paid);
            _currentTick = reached;
            require(received >= minOut, "insufficient output");
            if (paid > 0) _transferInExact(token1, msg.sender, paid, "non-exact token1 transfer");
            _payTakerFee(token1, msg.sender, paid - fee, fee, paid);
            if (received > 0) require(token0.transfer(msg.sender, received), "fill payout failed");
        } else {
            (reached, paid, received) = _sweepDown(oldTick, target, maxFills, _maxGrossForTotal(maxPay, takerFeeBps));
            uint256 fee;
            (paid, fee) = _takerTotal(paid);
            _currentTick = reached;
            require(received >= minOut, "insufficient output");
            if (paid > 0) _transferInExact(token0, msg.sender, paid, "non-exact token0 transfer");
            _payTakerFee(token0, msg.sender, paid - fee, fee, paid);
            if (received > 0) require(token1.transfer(msg.sender, received), "fill payout failed");
        }
        _callHook(
            FrontierHookFlags.AFTER_SWEEP_FLAG,
            abi.encodeCall(IFrontierHooks.afterSweep, (msg.sender, oldTick, reached, paid, received)),
            IFrontierHooks.afterSweep.selector
        );
    }

    /// @dev ENDPOINT-TELESCOPED up-sweep, uniform-only. Between order endpoints
    /// (set bits) aggregate ask liquidity is CONSTANT (no slope), so a whole
    /// run of thin levels settles with ONE closed form and ONE absorption.
    /// The storage end-state matches the per-level roll (survivors materialize
    /// once at the sweep end / park point). One high-water record per
    /// liquidity-moving sweep. Cost: O(endpoints crossed + bitmap words).
    /// ENDPOINT-TELESCOPED up-sweep. Between order endpoints (set bits) the
    /// aggregate ask profile is affine — a rolled base `B` plus the per-level
    /// slope `S` in effect — so a whole run settles with ONE closed form and
    /// ONE absorption. Flat books keep `S == 0` throughout, in which case the
    /// run dispatches to the virtual `_askRun` (which the geometric curve
    /// overrides); only genuinely sloped runs touch the linear `_runAmounts`.
    /// Mutable state lives in memory, not the stack, to fit via-ir's budget.
    struct UpSweep {
        int256 B; // rolled base: size sold at the previous level
        int256 S; // absolute per-level slope in effect
        uint256 steps;
        uint64 clock;
        bool parked;
        int24 reached;
        uint256 owed0;
        uint256 owed1;
    }

    function _sweepUp(int24 oldTick, int24 target, uint256 maxSteps, uint256 maxPay)
        internal
        returns (int24, uint256, uint256)
    {
        int24 lastLevel = target - tickSpacing;
        UpSweep memory S;
        S.reached = target;

        (int24 e, bool found) = _nextActive(_nextBoundaryAbove(oldTick) - tickSpacing, lastLevel);
        while (found) {
            (int24 e2, bool found2) = _nextActive(e + tickSpacing, lastLevel);
            int24 runEnd = found2 ? e2 : target;

            // absorb endpoint e (locally; storage zeroed only if we proceed)
            int256 S2 = S.S + frontierSlope[e];
            int256 a0 = S.B + frontierDelta[e] + S2; // size sold at level e
            uint256 n = uint256(uint24(runEnd - e)) / uint256(uint24(tickSpacing));
            {
                int256 aLast = a0 + int256(n - 1) * S2;
                // endpoints of an affine run bound every level in it
                require(a0 >= 0 && aLast >= 0, "negative run");
            }

            (uint256 out0, uint256 cost1) = S2 == 0 ? _askRun(e, a0, n) : _runAmounts(e, a0, S2, n);

            if (S.steps == maxSteps || S.owed1 + cost1 > maxPay) {
                _parkUp(S, e, a0, S2, n, maxSteps, maxPay, oldTick);
                break;
            }

            _writeDelta(e, 0);
            if (S2 != 0 || frontierSlope[e] != 0) _writeSlope(e, 0);
            if (out0 > 0) {
                S.owed0 += out0;
                S.owed1 += cost1;
                if (S.clock == 0) S.clock = ++fillClock;
                emit RunFilled(e, runEnd, uint256(a0), S2, S.clock);
            }

            S.B = a0 + int256(n - 1) * S2; // arrival base at runEnd
            S.S = S2;
            unchecked {
                S.steps++;
            }
            e = e2;
            found = found2;
        }

        if (!S.parked) {
            // materialize survivors once at the sweep end
            if (S.B != 0) _writeDelta(target, frontierDelta[target] + S.B);
            if (S.S != 0) _writeSlope(target, frontierSlope[target] + S.S);
        }
        if (S.clock != 0) _pushHighWater(S.clock, S.reached);
        return (S.reached, S.owed1, S.owed0);
    }

    /// @dev Budget/step-limit exhausted at endpoint `e`: fill the affordable
    /// prefix of the affine run and park before the first unfilled level.
    function _parkUp(
        UpSweep memory S,
        int24 e,
        int256 a0,
        int256 S2,
        uint256 n,
        uint256 maxSteps,
        uint256 maxPay,
        int24 oldTick
    ) internal {
        uint256 fit = 0;
        if (S.steps != maxSteps && maxPay > S.owed1) {
            fit = S2 == 0
                ? _maxAffordable(e, a0, n, maxPay - S.owed1)
                : _maxAffordable(e, a0, S2, n, maxPay - S.owed1);
        }
        if (fit > 0) {
            (uint256 fo0, uint256 fc1) = S2 == 0 ? _askRun(e, a0, fit) : _runAmounts(e, a0, S2, fit);
            S.owed0 += fo0;
            S.owed1 += fc1;
            if (S.clock == 0) S.clock = ++fillClock;
            int24 park = e + int24(uint24(fit)) * tickSpacing;
            emit RunFilled(e, park, uint256(a0), S2, S.clock);
            _writeDelta(e, 0);
            if (frontierSlope[e] != 0) _writeSlope(e, 0);
            // survivors materialize at the park point, per-level-equivalent
            _writeDelta(park, frontierDelta[park] + a0 + int256(fit - 1) * S2);
            if (S2 != 0) _writeSlope(park, frontierSlope[park] + S2);
            S.reached = park;
        } else {
            // park before this endpoint; leave the rolled state on it
            if (S.B != 0) _writeDelta(e, frontierDelta[e] + S.B);
            if (S.S != 0) _writeSlope(e, frontierSlope[e] + S.S);
            S.reached = e > oldTick ? e : oldTick;
        }
        S.parked = true;
    }

    /// @dev Largest prefix m <= n of a FLAT run whose cost fits the budget
    /// (binary search over the closed form / virtual curve).
    function _maxAffordable(int24 e, int256 a0, uint256 n, uint256 budget) internal view returns (uint256 m) {
        uint256 lo = 0;
        uint256 hi = n;
        while (lo < hi) {
            uint256 mid = (lo + hi + 1) / 2;
            (, uint256 c) = _askRun(e, a0, mid);
            if (c <= budget) lo = mid;
            else hi = mid - 1;
        }
        return lo;
    }

    /// @dev Largest prefix of a SLOPED run whose cost fits the budget.
    function _maxAffordable(int24 e, int256 a0, int256 slope, uint256 n, uint256 budget)
        internal
        view
        returns (uint256 m)
    {
        uint256 lo = 0;
        uint256 hi = n;
        while (lo < hi) {
            uint256 mid = (lo + hi + 1) / 2;
            (, uint256 c) = _runAmounts(e, a0, slope, mid);
            if (c <= budget) lo = mid;
            else hi = mid - 1;
        }
        return lo;
    }

    /// @dev ENDPOINT-TELESCOPED down-sweep (bids were always uniform). One
    /// arithmetic series + one absorption per
    /// run, the rolled base carried locally; one low-water record per
    /// liquidity-moving sweep.
    struct DownSweep {
        int256 B; // rolled base: size bought at the previous (higher) level
        int256 S; // absolute per-(downward-)level slope in effect
        uint256 steps;
        uint64 clock;
        bool parked;
        int24 reached;
        uint256 owed0;
        uint256 owed1;
    }

    function _sweepDown(int24 oldTick, int24 target, uint256 maxSteps, uint256 maxPay)
        internal
        returns (int24, uint256, uint256)
    {
        DownSweep memory S;
        S.reached = target;

        (int24 e, bool found) = _prevActive(_floorAligned(oldTick - 1), target);
        while (found) {
            (int24 e2, bool found2) = _prevActive(e - tickSpacing, target);
            // run fills levels e, e-s, ..., runEnd+s (descending)
            int24 runEnd = found2 ? e2 : target - tickSpacing;

            // absorb endpoint e (locally; storage zeroed only if we proceed)
            int256 S2 = S.S + bidSlope[e];
            int256 a0 = S.B + bidDelta[e] + S2; // size bought at level e
            uint256 n = uint256(uint24(e - runEnd)) / uint256(uint24(tickSpacing));
            {
                int256 aLast = a0 + int256(n - 1) * S2;
                // crossings happen right-to-left; endpoints bound the affine run
                require(a0 >= 0 && aLast >= 0, "negative bid run");
            }

            (uint256 in0, uint256 out1) = S2 == 0 ? _bidRunAmounts(e, a0, n) : _bidRunAmounts(e, a0, S2, n);

            if (S.steps == maxSteps || S.owed0 + in0 > maxPay) {
                _parkDown(S, e, a0, S2, n, maxSteps, maxPay, oldTick);
                break;
            }

            _writeBidDelta(e, 0);
            if (bidSlope[e] != 0) _writeBidSlope(e, 0);
            if (in0 > 0) {
                S.owed0 += in0;
                S.owed1 += out1;
                if (S.clock == 0) S.clock = ++fillClock;
                emit RunFilled(e, runEnd, uint256(a0), S2, S.clock);
            }

            S.B = a0 + int256(n - 1) * S2; // arrival base at runEnd
            S.S = S2;
            unchecked {
                S.steps++;
            }
            e = e2;
            found = found2;
        }

        if (!S.parked) {
            // materialize survivors once at the sweep end
            if (S.B != 0) _writeBidDelta(target - tickSpacing, bidDelta[target - tickSpacing] + S.B);
            if (S.S != 0) _writeBidSlope(target - tickSpacing, bidSlope[target - tickSpacing] + S.S);
        }
        if (S.clock != 0) _pushLowWater(S.clock, S.reached);
        return (S.reached, S.owed0, S.owed1);
    }

    /// @dev Budget/step-limit exhausted at endpoint `e`: fill the affordable
    /// prefix of the affine run and park just above the first unfilled level.
    function _parkDown(
        DownSweep memory S,
        int24 e,
        int256 a0,
        int256 S2,
        uint256 n,
        uint256 maxSteps,
        uint256 maxPay,
        int24 oldTick
    ) internal {
        uint256 fit = 0;
        if (S.steps != maxSteps && maxPay > S.owed0) {
            if (S2 == 0) {
                if (a0 > 0) fit = (maxPay - S.owed0) / uint256(a0);
            } else {
                fit = _maxBidFillable(a0, S2, n, maxPay - S.owed0);
            }
            if (fit > n) fit = n;
        }
        if (fit > 0) {
            (uint256 fi0, uint256 fo1) = S2 == 0 ? _bidRunAmounts(e, a0, fit) : _bidRunAmounts(e, a0, S2, fit);
            S.owed0 += fi0;
            S.owed1 += fo1;
            if (S.clock == 0) S.clock = ++fillClock;
            int24 firstUnfilled = e - int24(uint24(fit)) * tickSpacing;
            emit RunFilled(e, firstUnfilled, uint256(a0), S2, S.clock);
            _writeBidDelta(e, 0);
            if (bidSlope[e] != 0) _writeBidSlope(e, 0);
            // survivors materialize at the park point, per-level-equivalent
            _writeBidDelta(firstUnfilled, bidDelta[firstUnfilled] + a0 + int256(fit - 1) * S2);
            if (S2 != 0) _writeBidSlope(firstUnfilled, bidSlope[firstUnfilled] + S2);
            S.reached = firstUnfilled + tickSpacing;
        } else {
            // park above this endpoint; leave the rolled state on it
            if (S.B != 0) _writeBidDelta(e, bidDelta[e] + S.B);
            if (S.S != 0) _writeBidSlope(e, bidSlope[e] + S.S);
            S.reached = e + tickSpacing < oldTick ? e + tickSpacing : oldTick;
        }
        S.parked = true;
    }

    /// @dev Largest prefix m <= n of a descending affine bid run whose token0
    /// cost (sum of sizes a0 + slope*k) fits the budget. Binary search.
    function _maxBidFillable(int256 a0, int256 slope, uint256 n, uint256 budget) internal pure returns (uint256) {
        uint256 lo = 0;
        uint256 hi = n;
        while (lo < hi) {
            uint256 mid = (lo + hi + 1) / 2;
            int256 mi = int256(mid);
            int256 tot0 = a0 * mi + slope * ((mi * (mi - 1)) / 2);
            if (tot0 >= 0 && uint256(tot0) <= budget) lo = mid;
            else hi = mid - 1;
        }
        return lo;
    }

    // ------------------------------------------------------------------
    // Views (interface compatibility — kept for correctness tests and
    // differential fuzz. Bid-side helpers and rateAt moved to FrontierLens.)
    // ------------------------------------------------------------------

    /// @notice Explicit getter (the variable lives in FrontierBookBase as
    /// internal state: a public var in a base cannot satisfy the interface).
    function currentTick() external view returns (int24) {
        return _currentTick;
    }

    function claimable(uint256 positionId) external view returns (uint256) {
        Position storage p = _positions[positionId];
        if (!p.live || p.isBid) return 0;
        int24 frontier = _frontier(p);
        if (frontier <= p.claimedUpper) return 0;
        int128 slope = _positionSlope[positionId];
        uint256 gross = slope == 0 ? _askSpan(p, p.claimedUpper, frontier) : _spanAmt1(p, slope, p.claimedUpper, frontier);
        return gross - _feeAmount(gross, makerFeeBps);
    }

    function unfilledPrincipal(uint256 positionId) external view returns (uint256) {
        Position storage p = _positions[positionId];
        if (!p.live || p.isBid) return 0;
        int24 frontier = _frontier(p);
        return _principalSpan(p.liquidity, _positionSlope[positionId], _levelOf(p, frontier), _levels(p.lower, p.upper));
    }

    function isConsumedFor(uint256 positionId, int24 lowerTick) external view returns (bool) {
        Position storage p = _positions[positionId];
        return _highSince(p.depositClock) >= lowerTick + tickSpacing;
    }

    /// @notice The book's price curve at a tick (X18 token1 per token0).
    function rateAt(int24 t) external view returns (uint256) {
        return _rate(t);
    }

    /// @notice Aggregate live BID size (token0 units) at a level: suffix sum
    /// of bid endpoint deltas from above (mirror of activeLiquidity).
    function bidLiquidity(int24 lowerTick) external view returns (uint128) {
        int24 maxBoundary = _floorAligned(_currentTick - 1);
        if (lowerTick > maxBoundary) return 0;
        int256 sum;
        int256 slope;
        for (int24 u = maxBoundary; u >= lowerTick; u -= tickSpacing) {
            slope += bidSlope[u];
            sum += bidDelta[u] + slope;
        }
        require(sum >= 0, "negative active");
        return uint128(uint256(sum));
    }

    /// @notice token0 a bid could claim right now.
    function bidClaimable(uint256 positionId) external view returns (uint256) {
        Position storage p = _positions[positionId];
        if (!p.live || !p.isBid) return 0;
        int24 frontier = _bidFrontier(p);
        if (frontier >= p.claimedUpper) return 0;
        int128 slope = _positionSlope[positionId];
        uint256 gross = slope == 0
            ? uint256(p.liquidity) * (uint256(uint24(p.claimedUpper - frontier)) / uint256(uint24(tickSpacing)))
            : _principalSpan(
                p.liquidity,
                slope,
                uint24(frontier - p.lower) / uint24(tickSpacing),
                uint24(p.claimedUpper - p.lower) / uint24(tickSpacing)
            );
        return gross - _feeAmount(gross, makerFeeBps);
    }

    /// @notice token1 still backing a bid's unfilled levels (floor).
    function bidRefundable(uint256 positionId) external view returns (uint256) {
        Position storage p = _positions[positionId];
        if (!p.live || !p.isBid) return 0;
        int24 frontier = _bidFrontier(p);
        if (frontier <= p.lower) return 0;
        int128 slope = _positionSlope[positionId];
        return slope == 0
            ? _uniformSpanValue(p.lower, frontier, p.liquidity, false)
            : _shapedSpanValue(p.lower, p.lower, frontier, p.liquidity, slope, false);
    }

    /// @dev Aggregate live liquidity covering [lowerTick, lowerTick+s) =
    /// prefix sum of endpoint deltas with the second-order slope accumulator
    /// rolled in (shaped ladders). Flat books keep `slope == 0` throughout, so
    /// this reduces to the plain prefix sum.
    function activeLiquidity(int24 lowerTick) external view returns (uint128) {
        if (_minBoundary == type(int24).max || lowerTick < _minBoundary) return 0;
        int256 sum;
        int256 slope;
        for (int24 u = _minBoundary; u <= lowerTick; u += tickSpacing) {
            slope += frontierSlope[u];
            sum += frontierDelta[u] + slope;
        }
        require(sum >= 0, "negative active");
        return uint128(uint256(sum));
    }
}
