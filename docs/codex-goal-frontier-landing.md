# GOAL: Frontier — a *very sexy* landing page + docs visual pass

You are building a flagship marketing landing page for **Frontier**, an onchain
central-limit order book (CLOB) exchange. Fran is sharing this with an important
person tomorrow. This must look **expensive, designed, and alive** — not a
template. Spend tokens. Iterate. Make every pixel intentional.

## Repo & boundaries
- Repo: `/home/xiko/uniswap-tools/order-book-hook` (work only inside this repo).
- Package manager: **pnpm only**. Never `npm install`.
- **DO NOT touch the live app** in `ui/` or anything served at `clob.repo.box`.
- **DO NOT deploy / publish / push to production.** Build locally only. Output a
  branch. Fran greenlights releases.
- Work on a new branch: `frontier-landing`. Commit there. Leave `main` clean.
- Read these first for real, accurate facts & numbers (do NOT invent figures):
  - `website/index.md`, `website/brand.md` (brand bible — obey it)
  - `website/guide/mechanism.md`, `website/guide/gas.md`, `website/guide/pricing.md`
  - `website/guide/hooks.md`, `website/experiments/*.md`
  - `README.md`, `requirements.md`

## Deliverable A — the landing page (primary)
Create a **standalone landing site** in a new directory `landing/` in the repo.
- Stack: **Vite + TypeScript**. No heavy framework needed; vanilla TS + modular
  components is fine. Canvas 2D for animations (lightweight WebGL only if it
  clearly pays off). Keep the bundle lean and fast (target < ~250KB JS gzipped,
  60fps animations, no layout jank). Respect `prefers-reduced-motion`.
- It is a single, long, scroll-driven page. It must work perfectly on mobile and
  desktop. Deployment target later will be `frontier.repo.box` (root) with the
  docs living at `/docs/` — so links to docs use `/docs/...` and the app links to
  `https://clob.repo.box`.

### Visual identity (NON-NEGOTIABLE — from brand.md)
- Background: **Ink** `#0B0E11`. Layer panels `#0F1318`, `#11161C`. Markets in the dark.
- **Signal green** `#2EBD85` (bids/up/liquidity/go; deep `#1EA06D`).
- **Alarm red** `#F6465D` (asks/down; information only, never decoration).
- **Frontier gold** `#F0B90B` — **SACRED**. Gold marks *the user's own intent*:
  their ladders, previews, their actions, and **our golden (premium) features**.
  Scarce on purpose. When you see gold, it's about *you*.
- **Bone** `#E6E8EA` primary text, `#8A93A0` secondary.
- Typography: mono **display** voice (caps, letterspaced — ui-monospace /
  JetBrains Mono / SF Mono) for H1/H2, wordmark, panel titles, table headers.
  System sans **body** voice for prose, max ~65ch. Numbers ALWAYS tabular mono,
  signed by color. Never letterspace body. Never proportional figures in tables.
- Motion is information: state changes animate **350–700ms ease**. Nothing snaps.
- "Magic dust / sparkles": a **subtle** animated background — drifting particles
  / faint grid / glints along the frontier edge. Subtle = barely there, premium,
  never a screensaver. Gold sparkles only where they signify user intent.

### Required feature explainers (each with its own animated visual)
The whole point is to *show* how Frontier works. Build real animated SVG/Canvas
explainers, not stock illustrations. Three flagship animated modules:

1. **Range orders (ladders)** — animate a maker dragging out a whole price range
   in ONE transaction; show limit orders populating a ladder across many ticks
   (flat, then weighted toward the touch). One click → a whole curve. Contrast
   with the old way (one order = one tx). These are gold (user intent).

2. **Copy liquidity** — THE golden feature. Visually: active resting depth as
   red/green bars; copy liquidity rendered as an **additive gold segment beside
   each bar** (it adds depth, up to 100% more — it does NOT cover/replace active
   depth). Show an `OFF-BOOK COPY` reserve that comes onto the book as active
   depth appears. Copy = mirror someone's quoting curve without re-quoting it
   yourself. Gold sheen, hatched, premium.

3. **How liquidity gets *used* (the frontier sweep)** — this is the conceptual
   heart and most misunderstood. Liquidity is **swept along the live edge (the
   frontier)**, not matched order-by-order like a naive book. Animate a taker
   sweeping through a run of ticks where **settlement compression collapses the
   whole run into one closed-form update** (cite the real ~1,335× number from
   gas.md). Then show fills **accruing to makers and waiting to be claimed
   anytime** — nothing expires, no keeper. Make the "the order book is back
   onchain" claim land viscerally.

### Narrative sections & copy
Trader-grade copy. Precise. Confident, kinetic (brand voice). Numbers beat
adjectives. No "simply," no crypto word-salad. ~one exclamation per page.
- Hero: wordmark FRONTIER, the line "The order book is back onchain." Strong CTA
  "Trade at the edge" → `https://clob.repo.box`, secondary "How it works".
- "Why this is possible now" — the gas/settlement-compression breakthrough (real
  numbers). The trade-off that created the AMM era is gone.
- The three flagship explainers above.
- **Trade anything onchain** — onchain trading of *anything*: spot, **stocks /
  RWAs (B20-style compliant tokens, issuer compliance/freeze)**, **prediction
  markets** (linked YES/NO probability books — we already ship this at
  clob.repo.box). Explain why a real CLOB (not an AMM) is what these need.
- "Make markets without custody" — delegatable per-action expirable grants;
  payouts only to you. Bots get your quotes, never your coins.
- Closing CTA + footer (links: App `https://clob.repo.box`, Docs `/docs/`,
  GitHub `https://github.com/yolo-maxi/frontier-orderbook`).

### Interaction design bar (this is where it's won or lost)
- Every button and link has deliberate hover/focus/active states, focus rings,
  cursor affordances. Nothing "just exists."
- Scroll-reveal for sections (intersection observer), parallax restraint, smooth
  anchor scrolling, animated number counters for the headline stats.
- Tasteful micro-interactions: the order book breathes, prices tick, the
  frontier edge glints. Sound off by default.
- Accessible: semantic HTML, keyboard nav, contrast AA, reduced-motion fallback.

## Deliverable B — docs visual pass (`website/`, VitePress)
- Tidy/tighten existing pages; fix any rough copy; keep brand voice.
- **Reuse the same visual explainers** (range orders, copy liquidity, frontier
  sweep) as embeddable components/SVG in the docs (a VitePress custom component
  or inline SVG is fine).
- Add/strengthen dedicated sections for the keywords:
  - **Stocks / compliance** (RWAs, B20 issuer compliance, account freeze →
    permissionless quarantine of a frozen maker's position; see
    `docs/codex-goal-b20-frozen-position-quarantine.md` for the model).
  - **Prediction markets** (linked YES/NO books; live at clob.repo.box).
  - **Range orders** and **Copy liquidity** as first-class explained features.
- Keep `base: '/docs/'`. Don't break existing nav/sidebar; extend it.

## Self-critique loop (REQUIRED before you declare done)
After a first complete pass, **adopt the persona of an exacting New York design
director — a sharp, gay design snob with elite taste** — and write a brutally
honest critique of your own landing page against this bar: typography rhythm,
color discipline (is gold actually sacred/scarce?), spacing, motion taste,
whether the explainers actually *teach*, whether it feels expensive. If the
critic is not genuinely impressed, **iterate and repeat**. Do at least two
critique→fix rounds. Log each critique and what you changed in the tmux output.

## Quality gates (loop until all pass; document any real blocker)
- `cd landing && pnpm install && pnpm build` → clean build, no errors.
- `cd website && pnpm install && pnpm build` → clean (existing Vite chunk-size
  warning is OK; no new errors).
- Run `pnpm dev` (or `pnpm preview`) for the landing and take **headless
  screenshots** (desktop + mobile widths) to verify it renders; confirm no
  console errors and animations run. Save shots under
  `/home/xiko/clawd/artifacts/frontier/landing-*.png`.
- `git diff --check` clean (no whitespace errors / conflict markers).
- Commit to branch `frontier-landing` with clear messages. **Do not push, do not
  deploy.**

## When done, report (in the tmux output)
- Branch name + key commits.
- Exact paths: landing dir, how to preview (`pnpm --dir landing dev`), screenshot
  paths.
- What the design critic said in the final round and why it now passes.
- Any caveats / unfinished edges.
