# Goal: native IndexSpreadBook — explore options, don't force one shape

Read `prototype/INDEX_SPREAD_BOOK_DESIGN.md` first — that is the spec. Build in
this worktree only (`experiment/indexed-book`), branch already checked out.

## Context that changes the data structure

This is an **index-pegged spread book**. Orders are stored as
`(side, spreadOffset, size)`; the absolute price is `index ± spreadOffset`,
computed only at settlement. The matching engine works in **offset-space**, which
is **small and bounded**: ticks only need to be as granular as the spreads makers
actually quote (e.g. 1bp ticks across 0..255bp fits in a single 256-bit word).

This collapses the price axis from an unbounded sparse domain (needs a tree /
sorted list) to a **small bounded dense** one. Exploit that.

## What to build — present OPTIONS, with a gas + complexity comparison

Do NOT commit to one shape. Fran is still deciding. Deliver at least two
structural variants and a comparison table (in a results .md, not chat):

- **Option A — fixed bucket array + occupancy bitmap.** Aggregate size per
  spread bucket; a 1–2 word bitmap of occupied buckets; best-level lookup =
  single bit-scan; insert/cancel = O(1) index-into-array; matching walks set
  bits from tightest outward, consuming aggregate size; per-maker fill
  attribution lazy (pro-rata at claim). Uniswap-V3-tick-style but tiny & dense.
- **Option B — reuse the existing rolling-frontier aggregate engine**, reinterpreting
  its axis as offset-space (least new code; proves the coordinate-shift thesis).
- (Optional) **Option C — packed single-word frontier** if spreads are tight enough
  that one side fits in one word.

For each: report SLOAD/SSTORE counts, gas for insert / cancel / fill-crossing-K-buckets,
and re-peg gas (must be O(1) — structure is index-invariant, zero data movement on
index move).

## Invariants to keep

- Offset ≥ minTick (no negative spreads) so makers never cross — index sits between
  bid and ask, so there is no maker-maker crossing to police; only takers consume.
- Freshness stale-gate: fill reverts unless a fresh index update ran this block.
- Move-cap circuit breaker on a single index update.
- Oracle read out of the matching hot path: offset-space matching, convert
  offset→price once at settlement.

## Eval gates (loop until green)

- `forge test` green.
- Gas comparison: **O(1) re-peg vs N per-maker requotes** (the headline), plus
  per-fill gas as a function of buckets crossed, plus the A-vs-B option comparison.
- Tests: tightest-spread-first, one-update re-pegs whole book, stale-gate blocks
  fills, move-cap rejects oversized update, insert/cancel O(1).

Write results to `prototype/INDEXSPREADBOOK_RESULTS.md`. Keep the existing periphery
cut (`IndexedBook.t.sol`) as the baseline to compare against; do not delete it.
