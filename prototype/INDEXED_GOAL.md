# Goal: build the Index-Pegged Spread Book prototype (design A)

Read `INDEXED_BOOK_SPEC.md` in this same dir FIRST. Work only inside
`/home/xiko/frontier-worktrees/frontier-indexed/prototype`.

## What to build
A working spike of an **oracle-pegged spread book** on top of the existing
`RollingFrontierBook`. Makers register only a SPREAD offset to a Chainlink
index price; the effective ask = index+spread, bid = index−spread.

### Deliverables
1. `src/MockAggregator.sol` — minimal Chainlink `AggregatorV3Interface`
   (`latestRoundData()` returning `(roundId, answer, startedAt, updatedAt,
   answeredInRound)`, plus a `set(answer, updatedAt)` test setter).
2. `src/periphery/IndexPegger.sol` — design A from the spec:
   - holds maker registrations `(positionId, side, uint24 spreadTicks)`
   - `syncIndex()`: reads `latestRoundData()`, converts answer→indexTick on
     the book's curve, recomputes each maker's absolute `[lower,upper]` and
     calls `requote`/`requoteBid` via the book's delegated-operator path
     (PermissionRegistry). Enforce `block.timestamp-updatedAt<=maxStaleness`,
     revert `StaleOracle` otherwise.
   - view `effectiveQuote(maker)` returning current absolute bid/ask ticks.
3. `test/IndexedBook.t.sol` proving:
   - two makers at different `spreadTicks`; a taker buy hits the **tightest
     spread first** (smallest ask tick).
   - after `aggregator.set(newAnswer, now)` + `syncIndex()`, both makers'
     effective quotes re-peg around the new index.
   - a stale oracle (`updatedAt` far in past) makes `syncIndex()` revert
     `StaleOracle`.
   - emit a gas snapshot for `syncIndex()` with N=1,5,20 makers (this is the
     O(N) baseline we later compare design B against).

## Conventions
- Solidity 0.8.26, match existing style in `src/` (see
  `RollingFrontierBook.sol`, `periphery/FrontierMakerKit.sol`,
  `permissions/`). Reuse existing price/tick math (`_rate`, GeoTickMath) —
  do NOT invent a new curve.
- Study `bots/mm-bot.mjs` for how operator-key requotes + permission grants
  work, and mirror that authorization in the test setup.

## Eval gate — loop until green
```
cd /home/xiko/frontier-worktrees/frontier-indexed/prototype
forge build
forge test --match-path test/IndexedBook.t.sol -vvv
```
Keep fixing until both pass. If you hit a genuine architecture blocker
(e.g. requote requires unfilled orders and the test needs partial-fill
re-peg), document it at the bottom of `INDEXED_BOOK_SPEC.md` under
`## Findings` and proceed with the simplest passing variant. Do NOT touch
files outside this prototype dir. Do NOT deploy anything.

When done, append a `## Findings` section to `INDEXED_BOOK_SPEC.md`:
the gas numbers, whether tightest-spread-first held, and the single biggest
obstacle to the O(1) design-B origin shift.
