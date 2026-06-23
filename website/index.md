---
layout: home
hero:
  name: "FRONTIER"
  text: "A real order book. Onchain. At any size."
  tagline: A full order book that lives entirely onchain. Prices step down to a tenth of a cent with no gas penalty. Post a whole ladder of orders in one click. Fills wait onchain until you claim. No operator — nothing to trust but the chain.
  actions:
    - theme: brand
      text: Open the app
      link: https://clob.repo.box
    - theme: alt
      text: 30 seconds to your first fill
      link: /guide/demo
    - theme: alt
      text: How it works
      link: /guide/mechanism
features:
  - title: Fine prices, no gas penalty
    details: Production books step in 1 bp; the demo uses $0.001 steps to make the point visible. The gas bill doesn't care how fine the grid is. That's the breakthrough; the numbers are in the table.
    link: /guide/gas
    linkText: See the numbers
  - title: Ladders, not single orders
    details: Quote a whole price range in one transaction — a flat ladder across every price. One click. One position. A market maker's whole curve, placed like a single order.
  - title: Your fills wait for you
    details: When the market trades through your prices, the proceeds are yours — onchain, accruing, claimable whenever. Nothing expires. Nothing needs a keeper. Claim a month later if you like.
  - title: Bots without custody
    details: Hand a bot the keys to your quotes, never your coins. A granular permission system makes every power per-action and expirable; payouts only ever go to you. Market-make in your sleep.
  - title: Price it before you send it
    details: Every operation, benchmarked as a real transaction, priced in dollars on Ethereum, Base, or Gnosis. A market order on an L2 costs less than the dust you'd ignore on the floor.
    link: /guide/gas
    linkText: Price it on your chain
  - title: Books that do things
    details: Hooks turn any book into its own TWAP oracle, a gated market, a circuit-breaker venue, or a rewards program. Implemented and tested — not a roadmap slide.
    link: /guide/hooks
    linkText: See the experiments
---

## Live right now

The demo exchange is a real market: bots quote ETH-USDC around the live
Coinbase price at a ±0.1% spread, a flow bot trades against them, and the
book settles every fill onchain.

1. **[Open the exchange](https://clob.repo.box)** — a demo wallet is created for you.
2. Hit **Faucet** for test WETH + USDC.
3. **Trade** — market or limit, with a quote that's exact to the wei.
4. **Make** — drag out a ladder, watch it land on the chart, collect your
   fills.

![The exchange](/exchange.png)

## Why this matters

Order books lost to AMMs onchain for one reason: every price level a
market order crossed used to cost gas, so fine-grained books were
unexecutable — filling 5,000 levels cost ten blocks of gas. Frontier
fills any run of levels in one flat update: that same fill now costs
**1,335× less**, and fine prices are free. The trade-off that created
the AMM era is gone.

What's left is what order books were always better at: real limit
orders, real price-time priority on a grid, depth you can see, and
market making that doesn't bleed against arbitrage by design.

<FeatureExplainers />

*Start with [The Mechanism](/guide/mechanism), price it in
[Gas](/guide/gas), or read the first-class guide to
[ladders, copy liquidity, and how fills settle](/guide/features).*
