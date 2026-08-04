# IndexSpreadBook — Design Note

> Status: converging spec for the `experiment/indexed-book` spike.
> Captured from the 2026-06-25 design conversation. This is the fixed
> target the Codex run should build against — not any single chat message.

## One-liner

An **index-pegged spread order book**. Makers stop quoting absolute prices.
Each order's canonical state is `(side, spreadOffset, size)`. A shared
on-chain `index` (oracle mid) is book state. Effective price is computed at
match time:

```
ask = index + spreadOffset
bid = index − spreadOffset
```

Price discovery is outsourced to the oracle. The book only discovers
**spread & depth**. Makers compete on one axis: how tight a spread they'll
back with size.

## Why it's worth building — the O(1) re-peg

Today `bots/mm-bot.mjs` re-quotes every ~12s: read spot, fire one `requote`
tx **per maker per move**. N makers → N txs every time spot moves.

If every order is an *offset from a shared index*, then when the index moves
you change **one stored number** and the entire book re-prices. N requotes
collapse to **O(1)**. That single property is the headline result the spike
must demonstrate with a gas comparison.

- Canonical order = `(side, spreadOffset, size)`, never an absolute price.
- `index` lives in shared book storage.
- Re-peg = one SSTORE, zero per-maker writes.

Greenfield `IndexSpreadBook` contract is preferred over bolting onto the
existing absolute-price engine if that's cleaner (it is). Not constrained to
be a periphery hook.

## Freshness architecture — three layers, degrading gracefully

The hard problem is oracle pick-off (LVR): between price updates the on-chain
index is stale; if real spot jumps, an arber sweeps the stale side. Defense
is layered so the book is composable by default and stays live under failure.

**Layer 1 — keeper posts fresh price every block (default path).**
A protocol keeper bundles `[updateIndex(freshSignedPrice), order1, order2, …]`
so a fresh price is written to storage **before** any order it carries. On-chain
orders then just read `index` from storage — no signature to bring, fully
composable, works for contract-to-contract callers. The off-chain dependency
is *relocated* from the taker to the keeper; from an order's POV the book
**is** fully on-chain.

**Layer 2 — taker-supplied signed report (liveness fallback).**
If the keeper misses a block / can't get included, a taker may attach their own
fresh signed report (Pyth / Chainlink Data Streams style: `updatePriceFeeds`
then fill, revert if no fresh price rode in). Keeps the book alive when the
keeper is down. Cost: that caller needs an off-chain fetch.

**Layer 3 — push feed floor (last resort).**
A standard Chainlink Data Feed (`latestRoundData()`) as the degraded floor when
neither keeper nor taker supplies a fresher price. Fully on-chain, coarser
freshness → wider effective spread. `MockAggregator.sol` already models this.

## Bundle vs. gate — the load-bearing distinction

These are two different jobs. Do not conflate them.

- **Bundle = liveness.** Building the bundle yourself as `[update, …orders]`
  guarantees *your users'* orders sit behind a fresh price (top-of-**bundle**,
  by construction — no auction, no priority war, no top-of-**block**
  requirement). This is purely so their orders don't needlessly revert.

- **Gate = security.** A bundle only controls the txs *inside it*. It cannot
  stop some *other* tx, outside the bundle, from touching the book elsewhere in
  the same block. So security rests on a **contract-level stale-gate**: a fill
  reverts unless a fresh update already ran this block (stamp `block.number` /
  freshness window on the index, compare on every fill).

With the gate in place, an out-of-bundle adversary order either:
- lands **before** the update → reverts (no fresh price yet) → harmless, or
- lands **after** the update → executes at the fresh price → fine.

You can drop the top-of-block requirement. You **cannot** drop the gate.

## No OEV auction (dropped, with reasoning)

Earlier we considered an Oval / Chainlink-SVR style OEV-recapture auction on
the update's backrun slot. **Dropped** — it's unnecessary here:

- In an AMM/lending protocol, the LP/position sits frozen at the old price
  while the world already knows the new one. That gap **is** the OEV an arber
  harvests.
- In this book, makers **auto-repeg atomically** the instant the index posts.
  There is no window where makers sit at a stale price relative to the just-
  posted index. So there is no structural OEV window to recapture.

The only residual is **feed staleness vs true spot at inclusion time** (posted
101 while real spot is already 102). That's not in-block price movement — it's
how fresh the posted price is. Two existing guards cover it:
1. post maximally fresh every block (shrinks residual → ~0), and
2. **move-cap circuit breaker** (caps any single-update jump).

No new machinery.

## Net architecture

```
bundle([update, …orders])   ← liveness (top-of-bundle, self-constructed)
+ contract stale-gate        ← security (revert fill if no fresh update this block)
+ keeper posts every block   ← default composable on-chain path
+ taker-signed fallback      ← liveness when keeper misses
+ push feed floor            ← degraded last resort
+ move-cap breaker           ← bounds residual feed-staleness LVR
— no OEV auction             ← makers auto-repeg, no structural OEV window
```

## Open questions for the Flashbots / Base team

Fran to confirm with the team — these gate the Layer-1 keeper design:

1. **Bundle semantics on Base.** Does Base (centralized OP-stack sequencer +
   Flashblocks) expose Flashbots-style **atomic ordered bundles** today? Can we
   submit `[update, …orders]` and rely on in-bundle ordering + atomic
   all-or-nothing inclusion?
2. **Top-of-bundle is enough — confirm we never need top-of-block.** Our
   security comes from the contract stale-gate, not block position. We only
   need our update first *within our own bundle*. Verify nothing in Base's
   ordering breaks that.
3. **Inclusion guarantee / liveness.** What's the realistic guarantee that a
   keeper bundle lands every block? Priority-fee ordering? Sequencer policy?
   Flashblocks preconfs? This sets how often we fall back to Layer 2/3.
4. **Private mempool.** Is the keeper update protected from being observed and
   front-run before inclusion? (Less critical given the gate, but affects how
   often adversary orders revert vs. execute.)
5. **Cost.** Gas + infra cost of posting one update bundle per block on Base,
   and whether Flashblocks' sub-block cadence changes "per block" to something
   finer.

## Eval gates (unchanged)

- `forge test` green.
- Gas comparison proving **O(1) re-peg** (one index update) vs **N requotes**
  (per-maker) — the headline.
- Tests: (1) takers hit the tightest spread first; (2) one index update
  re-pegs the whole book; (3) stale-gate blocks fills with no fresh update;
  (4) move-cap breaker rejects an over-large single update.
