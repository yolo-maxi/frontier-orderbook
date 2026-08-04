# Experiment: Index-Pegged Spread Book

## The idea (one line)
Makers don't quote absolute prices. They quote a **spread offset** to an
external **index price** (Chainlink `AnswerUpdated` / `latestRoundData`).
Effective ask = `index + spread`, effective bid = `index − spread`. Price
discovery is outsourced to the oracle; the book only discovers **spread &
depth**.

## Why this is interesting (the discovery)
The current MM model (`bots/mm-bot.mjs`) has off-chain bots re-quote every
12s by reading Coinbase spot and calling `requote`/`requoteBid` with fresh
absolute ticks — **one tx per maker per move**. If instead every maker order
is stored as an *offset from a shared `indexTick`*, then when the index
moves you change **one number** and the entire book re-pegs. N bot requotes
collapse to **O(1) `syncIndex()`**. The rolling-frontier architecture is
already an aggregate-of-offsets engine, so this is a coordinate translation,
not a rewrite of every level.

This separates the two things a CLOB normally fuses:
- **Price discovery** → Chainlink (the mid).
- **Liquidity / spread competition** → the book (makers undercut on spread).

It becomes a limit-order-book-shaped oracle AMM: makers compete only on how
tight a spread they'll quote and how much size they'll back it with.

## Core mechanics
1. **State:** `int24 indexTick` (current oracle mid, in tick space) +
   `address aggregator` (Chainlink-style feed).
2. **Maker order:** `(side, spreadTicks ≥ 0, size, slope?)`. Stored keyed by
   **offset from index**, not absolute tick. Best maker = smallest
   `spreadTicks` with size.
3. **`syncIndex()`** — permissionless poke:
   - read `latestRoundData()` → `(answer, updatedAt)`
   - convert `answer` → `indexTick` (price→tick on the book's curve)
   - update the single `indexTick` origin. No per-order writes.
4. **Taker buy** sweeps from `index + bestSpread` upward (cheapest spread
   first); **taker sell** sweeps from `index − bestSpread` down. Settlement
   price for each maker = `_rate(indexTick ± spreadTicks)`.

## The hard part — oracle pick-off (LVR / stale-price toxic flow)
Between oracle updates the index is stale. If real spot jumps +2% and the
book still pegs to the old index, an arber buys the whole ask side at a stale
discount. This is the central risk and what the experiment must guard:
- **Freshness gate:** revert taker fills if `block.timestamp - updatedAt >
  maxStaleness`.
- **Move-band gate:** optional `beforeSweep` circuit-breaker (the codebase
  already has `SweepCircuitBreakerHook`) capping per-update price travel.
- **Spread floor:** makers set `spreadTicks` to price expected oracle drift
  between updates; tighter spread = more fill, more pick-off risk. The book
  lets the market price this.

## Implementation plan (prototype)
Build on `RollingFrontierBook`. Two candidate designs to try:

**A. Periphery re-pegger (cheap, O(N), proves UX):** an `IndexPegger`
contract holding maker registrations `(positionId, side, spreadTicks)`.
`syncIndex()` reads Chainlink, computes new absolute ticks, calls
`requote`/`requoteBid` per maker via delegated operator key. Proves the
*maker-quotes-only-spread* UX with zero core changes. O(N) re-peg.

**B. Native offset book (the real prize, O(1)):** subclass that stores
the index origin and keys the frontier deltas by offset-from-index, so
`syncIndex()` shifts the origin in O(1). Harder: fills/high-water marks live
in absolute space, so re-peg = "cancel unfilled + re-anchor" semantics must
be reconciled with the rolling-frontier high-water stack.

Ship **A** first as a working spike with a Foundry test (`MockAggregator`,
two makers at different spreads, a taker sweep that hits tightest-spread
first, an index move that re-pegs both, and a staleness-gate revert). Then
prototype **B** and measure the gas delta of re-peg (N requotes vs O(1)).

## Eval gates
- `forge test` green for the new `IndexedBook.t.sol`.
- Test proves: (1) taker hits smallest spread first, (2) `syncIndex` re-pegs
  effective quotes after an oracle move, (3) stale oracle blocks fills,
  (4) gas table: design-A re-peg cost vs design-B O(1) origin shift.

## Findings

Design A was implemented as `src/periphery/IndexPegger.sol` against the
current `GeometricFrontierBook` delegated maker-ops surface. Makers register
existing book positions with only a side and `spreadTicks`; `syncIndex()`
reads the Chainlink-style oracle, converts the X18 answer to an aligned book
tick via `rateAt()`, and calls `requote`/`requoteBid` as the delegated
operator.

Targeted gate run:

```text
forge test --match-path test/IndexedBook.t.sol -vvv
4 tests passed, 0 failed
```

Measured design-A `syncIndex()` gas:

| Registered makers | Gas |
| ---: | ---: |
| 1 | 150510 |
| 5 | 383821 |
| 20 | 1105408 |

Tightest-spread-first held in the spike: with asks at `index + 5` and
`index + 10`, a taker buy to the first quote boundary filled only the
`index + 5` maker and left the wider quote unfilled.

The largest obstacle to design B is not the oracle origin itself; it is the
book's existing fill/high-water semantics. Re-pegging native offset orders in
O(1) has to preserve or deliberately redefine what an already partially
filled absolute range means after the shared origin moves. Design A inherits
the current restriction that `requote`/`requoteBid` only works for completely
unfilled orders, and it also inherits the current side validity checks around
`currentTick` when an index move would pull asks below, or bids above, the
book pointer.
