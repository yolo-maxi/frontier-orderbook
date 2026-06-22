# Markets

Frontier is venue infrastructure for assets that need a real order book:
visible depth, maker choice, deterministic execution, and settlement that
does not depend on an operator.

## Spot

Any token pair can have a book. Books are cheap and parallel, so a pair
can support multiple venues with different hooks, tick spacing, access
rules, or incentive programs. Flow picks the venue with the price and
constraints it wants.

## Stocks / compliance

RWAs and stock-like tokens need issuer policy without giving up market
structure. A B20-style compliant token can enforce transfer policy,
account freezes, and recovery semantics while Frontier keeps the market
as a CLOB.

For a frozen maker, the intended model is permissionless quarantine:
anyone can remove the frozen account's affected maker position from live
liquidity, but the caller never receives funds. Recovered value is
credited to a quarantine destination for the rightful owner or the
issuer-defined recovery path. The market stops advertising frozen
liquidity; ownership rights do not leak to the caller.

## Prediction markets

Prediction markets want linked YES/NO probability books, not AMM curves
that blur depth and price impact. A YES book at 63 cents and a NO book at
37 cents tells the market exactly where probability sits and how much
conviction rests there.

The live Frontier app already ships this workflow at
[clob.repo.box](https://clob.repo.box): linked books, visible depth, and
maker ladders over probability ticks.

## Why a CLOB

Stocks, RWAs, and prediction markets all punish vague liquidity. Makers
need to choose exact prices. Takers need to know which levels they will
cross. Issuers and hooks need venue-level policy points. A central-limit
order book gives those controls directly, while settlement compression
makes the controls executable onchain.
