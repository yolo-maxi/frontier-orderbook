# Ladders & Copy

Frontier is a book, not an AMM with book-shaped labels. Two features make
that distinction practical onchain: one-transaction ladders and additive
copy liquidity.

<FeatureExplainers />

## Ladder orders

A ladder is many limit orders across adjacent prices, owned as one
position. The maker can quote a flat size across the range or weight the
ladder so more depth sits near the best price. The core stores the ladder
as its two endpoints, so it costs the same to post whether the ladder is
narrow or thousands of prices wide.

That's how Frontier offers real order-book quoting without asking a maker
to sign a transaction for every price. One position places the whole
curve; fills eat it from the near end; claiming and cancelling split the
filled proceeds from the part that never traded.

## Copy liquidity

Copy liquidity mirrors another maker's prices for you, without you running
the same requote loop. Your active book depth stays the base layer. The
copied size shows up as extra depth beside your active red and green bars —
up to 100% more — wherever the maker you follow is quoting.

Gold marks it because the copied depth is your own intent; it must never
hide the real resting book. If active depth disappears, your copy funds
sit off the book until there's matching depth to mirror again.
