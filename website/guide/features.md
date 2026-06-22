# Range, Copy, Sweep

Frontier is a book, not an AMM with book-shaped labels. Three features
make that distinction practical onchain: one-transaction ladders, additive
copy liquidity, and frontier sweeps that settle runs instead of matching
orders one by one.

<FeatureExplainers />

## Range orders

A range order is a ladder: many limit orders across adjacent ticks,
owned as one position. The maker can quote flat size across the range or
shape the ladder so more liquidity sits near the touch. The core stores
the ladder as endpoint deltas, so deposit cost is independent of range
width.

That is the reason the product can offer CLOB-grade quoting without
asking a maker to sign a transaction for every price level. One position
places the curve; fills become a contiguous prefix; claim and cancel use
that prefix to split proceeds from unfilled principal.

## Copy liquidity

Copy liquidity mirrors another quoting curve without asking the copier to
run the same requote loop. Active book depth remains the base layer.
Copied size appears as an additive reserve beside active red and green
depth, up to 100% more depth where the source curve is live.

Gold is used here because the copied curve is the user's own premium
intent. It must never hide native resting depth. If native size vanishes,
the copy reserve is off book until matching active depth exists again.

## Frontier sweep

The frontier is the live edge of the book: the exact tick where the last
trade stopped and the next one starts. A taker sweep moves that edge
through resting liquidity. It does not loop over makers, and it does not
settle every thin tick as an independent order.

Between endpoints the active ladder is affine, so the sweep collapses the
whole run into a closed-form update. In the benchmark, a naive per-level
5,000-level sweep costs 286.8M gas; Frontier settles the same shape at
214,805 gas, a 1,335x compression. Fills accrue to maker positions and
wait onchain until the maker claims.
