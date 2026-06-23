export type ExplainerId = 'range' | 'copy' | 'sweep'

export type FrontierExplainer = {
  id: ExplainerId
  eyebrow: string
  title: string
  summary: string
  caption: string
  bullets: string[]
  svg: string
}

export const frontierExplainers: FrontierExplainer[] = [
  {
    id: 'range',
    eyebrow: 'Range orders',
    title: 'One click. A whole curve.',
    summary:
      'A maker drags a range once. Frontier writes the endpoints, then the book exposes every thin tick inside that range as live limit liquidity.',
    caption:
      'Pick a high and a low price. Frontier posts a resting limit order at every tick between them, in one transaction, and stores the whole position as just those two endpoints. Every tick gets the same size.',
    bullets: [
      'A flat ladder across the whole range is one position.',
      'Deposits stay O(1) at any width.',
      'Filled prefixes accrue proceeds until the maker claims.',
    ],
    svg: `
<svg class="fx-visual fx-visual--range" viewBox="0 0 760 440" role="img" aria-labelledby="fx-range-title fx-range-desc">
  <title id="fx-range-title">Animated range order ladder</title>
  <desc id="fx-range-desc">A maker drags one gold preview across many ticks; it lands as a full ladder of limit orders in a single transaction that writes only the two endpoints.</desc>
  <defs>
    <linearGradient id="fx-range-sheen" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#f0b90b" stop-opacity="0"/>
      <stop offset=".5" stop-color="#f0b90b" stop-opacity=".82"/>
      <stop offset="1" stop-color="#f0b90b" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect class="fx-screen" x="1" y="1" width="758" height="438" rx="8"/>
  <g class="fx-ob-head">
    <text x="150" y="56" text-anchor="end">PRICE</text>
    <text x="430" y="56" text-anchor="middle">YOUR RANGE ORDER · ONE TRANSACTION</text>
    <text x="700" y="56" text-anchor="end">SIZE</text>
  </g>
  <g class="fx-ob-bracket">
    <path class="fx-bracket-line" d="M48 100H32V364H48"/>
    <text class="fx-bracket-label" x="24" y="232" transform="rotate(-90 24 232)" text-anchor="middle">ONE RANGE ORDER</text>
  </g>
  <g class="fx-ob-rows">
    <rect class="fx-bar fx-bar-1" x="170" y="100" width="360" height="24" rx="3"/>
    <rect class="fx-bar fx-bar-2" x="170" y="140" width="360" height="24" rx="3"/>
    <rect class="fx-bar fx-bar-3" x="170" y="180" width="360" height="24" rx="3"/>
    <rect class="fx-bar fx-bar-4" x="170" y="220" width="360" height="24" rx="3"/>
    <rect class="fx-bar fx-bar-5" x="170" y="260" width="360" height="24" rx="3"/>
    <rect class="fx-bar fx-bar-6" x="170" y="300" width="360" height="24" rx="3"/>
    <rect class="fx-bar fx-bar-7" x="170" y="340" width="360" height="24" rx="3"/>
  </g>
  <g class="fx-ob-text">
    <text class="fx-row-price" x="150" y="117" text-anchor="end">4000.60</text>
    <text class="fx-row-price" x="150" y="157" text-anchor="end">4000.50</text>
    <text class="fx-row-price" x="150" y="197" text-anchor="end">4000.40</text>
    <text class="fx-row-price" x="150" y="237" text-anchor="end">4000.30</text>
    <text class="fx-row-price" x="150" y="277" text-anchor="end">4000.20</text>
    <text class="fx-row-price" x="150" y="317" text-anchor="end">4000.10</text>
    <text class="fx-row-price" x="150" y="357" text-anchor="end">4000.00</text>
    <text class="fx-row-size" x="700" y="117" text-anchor="end">250</text>
    <text class="fx-row-size" x="700" y="157" text-anchor="end">250</text>
    <text class="fx-row-size" x="700" y="197" text-anchor="end">250</text>
    <text class="fx-row-size" x="700" y="237" text-anchor="end">250</text>
    <text class="fx-row-size" x="700" y="277" text-anchor="end">250</text>
    <text class="fx-row-size" x="700" y="317" text-anchor="end">250</text>
    <text class="fx-row-size" x="700" y="357" text-anchor="end">250</text>
  </g>
  <g class="fx-ob-ends">
    <circle class="fx-handle fx-handle-b" cx="160" cy="112" r="6"/>
    <circle class="fx-handle fx-handle-a" cx="160" cy="352" r="6"/>
    <text class="fx-end-tag" x="544" y="117">▲ high endpoint</text>
    <text class="fx-end-tag" x="544" y="357">▼ low endpoint</text>
  </g>
  <text class="fx-ob-note" x="430" y="398" text-anchor="middle">Stored onchain as 2 endpoints — not 7 separate orders</text>
</svg>`,
  },
  {
    id: 'copy',
    eyebrow: 'Copy liquidity',
    title: 'Mirror a quoting curve without re-quoting it.',
    summary:
      'Active red and green depth stays visible. Copy liquidity is an additive gold segment beside each bar, backed by an off-book reserve and activated only where the source curve is live.',
    caption:
      'Gold does not cover resting depth. It adds beside it, up to 100% more size, so the copied intent is visible and the native book remains legible.',
    bullets: [
      'Copy reserves remain off-book until matching active depth exists.',
      'The mirror can add depth beside both bid and ask bars.',
      'A maker follows a curve without running a requote loop.',
    ],
    svg: `
<svg class="fx-visual fx-visual--copy" viewBox="0 0 760 440" role="img" aria-labelledby="fx-copy-title fx-copy-desc">
  <title id="fx-copy-title">Animated copy liquidity depth</title>
  <desc id="fx-copy-desc">Red and green active depth bars gain additive hatched gold segments as off-book copy reserves come onto the live book.</desc>
  <defs>
    <pattern id="fx-copy-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
      <path d="M0 0V8" stroke="#f0b90b" stroke-width="3" stroke-opacity=".8"/>
    </pattern>
    <linearGradient id="fx-copy-glint" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#f0b90b" stop-opacity="0"/>
      <stop offset=".5" stop-color="#f0b90b" stop-opacity=".86"/>
      <stop offset="1" stop-color="#f0b90b" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect class="fx-screen" x="1" y="1" width="758" height="438" rx="8"/>
  <g class="fx-axis">
    <text x="70" y="38">ACTIVE RESTING DEPTH</text>
    <text x="506" y="38">OFF-BOOK COPY</text>
    <text x="374" y="406" text-anchor="middle">COPY ADDS BESIDE DEPTH; IT NEVER PAINTS OVER IT</text>
  </g>
  <g class="fx-book-lines">
    <path d="M72 86H462M72 126H462M72 166H462M72 206H462M72 246H462M72 286H462M72 326H462"/>
    <path d="M276 70V344"/>
  </g>
  <g class="fx-depth fx-depth-asks">
    <rect x="286" y="88" width="122" height="18" rx="4"/>
    <rect x="286" y="128" width="164" height="18" rx="4"/>
    <rect x="286" y="168" width="96" height="18" rx="4"/>
  </g>
  <g class="fx-depth fx-depth-bids">
    <rect x="110" y="248" width="166" height="18" rx="4"/>
    <rect x="82" y="288" width="194" height="18" rx="4"/>
    <rect x="146" y="328" width="130" height="18" rx="4"/>
  </g>
  <g class="fx-copy-bars">
    <rect class="fx-copy-bar fx-copy-bar-1" x="413" y="88" width="76" height="18" rx="4"/>
    <rect class="fx-copy-bar fx-copy-bar-2" x="455" y="128" width="88" height="18" rx="4"/>
    <rect class="fx-copy-bar fx-copy-bar-3" x="387" y="168" width="58" height="18" rx="4"/>
    <rect class="fx-copy-bar fx-copy-bar-4" x="42" y="248" width="64" height="18" rx="4"/>
    <rect class="fx-copy-bar fx-copy-bar-5" x="10" y="288" width="66" height="18" rx="4"/>
    <rect class="fx-copy-bar fx-copy-bar-6" x="88" y="328" width="54" height="18" rx="4"/>
  </g>
  <g class="fx-reserve">
    <rect x="516" y="88" width="176" height="216" rx="8"/>
    <text x="604" y="118" text-anchor="middle">OFF-BOOK COPY</text>
    <text x="604" y="140" text-anchor="middle">RESERVE</text>
    <path class="fx-reserve-flow" d="M604 176C556 176 534 126 486 126"/>
    <path class="fx-reserve-flow fx-reserve-flow-b" d="M604 226C540 226 508 288 444 288"/>
    <rect class="fx-reserve-fill" x="548" y="252" width="112" height="24" rx="6"/>
  </g>
  <rect class="fx-copy-glint" x="24" y="74" width="114" height="284" rx="8"/>
</svg>`,
  },
  {
    id: 'sweep',
    eyebrow: 'Frontier sweep',
    title: 'A taker crosses the live edge, not a pile of orders.',
    summary:
      'Liquidity is range positions stacked from many owners into one continuous book. A taker sweeps the live edge straight through the stack, and every position it crosses settles together in a single fill.',
    caption:
      'Each owner keeps a claimable fill at their own address — no keeper, no expiry. Crossing three ranges or three thousand settles the same way.',
    bullets: [
      'Stacked ranges from independent owners form one continuous book.',
      'A sweep crosses every position it touches in a single atomic fill.',
      "Proceeds wait at each owner's address until they claim.",
    ],
    svg: `
<svg class="fx-visual fx-visual--sweep" viewBox="0 0 760 440" role="img" aria-labelledby="fx-sweep-title fx-sweep-desc">
  <title id="fx-sweep-title">Frontier sweep across stacked owner positions</title>
  <desc id="fx-sweep-desc">A taker sweeps the live edge up through range positions stacked from different owners; each owner keeps a claimable fill at their own address, all settled in one update.</desc>
  <rect class="fx-screen" x="1" y="1" width="758" height="438" rx="8"/>
  <g class="fx-axis">
    <text x="70" y="34">STACKED RANGE POSITIONS</text>
    <text x="500" y="34">CLAIMABLE TO OWNER</text>
    <text x="380" y="414" text-anchor="middle">ONE SWEEP CROSSES EVERY OWNER — SETTLED AS A SINGLE FILL</text>
  </g>
  <line class="fx-price-axis" x1="70" y1="60" x2="70" y2="356"/>
  <g class="fx-stack">
    <g class="fx-owner fx-owner-1">
      <rect class="fx-owner-band" x="72" y="64" width="232" height="72" rx="3"/>
      <text class="fx-owner-tag" x="88" y="105">0x4f2a…b1</text>
    </g>
    <g class="fx-owner fx-owner-2">
      <rect class="fx-owner-band" x="72" y="136" width="232" height="72" rx="3"/>
      <text class="fx-owner-tag" x="88" y="177">0x9c07…3d</text>
    </g>
    <g class="fx-owner fx-owner-3">
      <rect class="fx-owner-band" x="72" y="208" width="232" height="72" rx="3"/>
      <text class="fx-owner-tag" x="88" y="249">0x1be4…7a</text>
    </g>
    <g class="fx-owner fx-owner-4">
      <rect class="fx-owner-band" x="72" y="280" width="232" height="72" rx="3"/>
      <text class="fx-owner-tag" x="88" y="321">0xa3d8…0c</text>
    </g>
  </g>
  <g class="fx-sweep-rise">
    <line class="fx-sweep-edge" x1="72" y1="0" x2="304" y2="0"/>
    <circle class="fx-sweep-dot" cx="72" cy="0" r="8"/>
  </g>
  <text class="fx-sweep-caption" x="188" y="376" text-anchor="middle">TAKER LIFTS THE LIVE EDGE</text>
  <line class="fx-settle-bus" x1="402" y1="92" x2="402" y2="324"/>
  <text class="fx-settle-tag" x="402" y="78" text-anchor="middle">ONE FILL</text>
  <g class="fx-links">
    <path class="fx-link fx-link-4" d="M304 316H466"/>
    <path class="fx-link fx-link-3" d="M304 244H466"/>
    <path class="fx-link fx-link-2" d="M304 172H466"/>
    <path class="fx-link fx-link-1" d="M304 100H466"/>
  </g>
  <g class="fx-claims">
    <g class="fx-claim fx-claim-4">
      <rect x="466" y="290" width="224" height="52" rx="8"/>
      <text class="fx-claim-addr" x="482" y="312">0xa3d8…0c</text>
      <text class="fx-claim-amt" x="674" y="312" text-anchor="end">+5,210</text>
      <text class="fx-claim-note" x="482" y="331">USDC claimable · no expiry</text>
    </g>
    <g class="fx-claim fx-claim-3">
      <rect x="466" y="218" width="224" height="52" rx="8"/>
      <text class="fx-claim-addr" x="482" y="240">0x1be4…7a</text>
      <text class="fx-claim-amt" x="674" y="240" text-anchor="end">+3,880</text>
      <text class="fx-claim-note" x="482" y="259">USDC claimable · no expiry</text>
    </g>
    <g class="fx-claim fx-claim-2">
      <rect x="466" y="146" width="224" height="52" rx="8"/>
      <text class="fx-claim-addr" x="482" y="168">0x9c07…3d</text>
      <text class="fx-claim-amt" x="674" y="168" text-anchor="end">+6,540</text>
      <text class="fx-claim-note" x="482" y="187">USDC claimable · no expiry</text>
    </g>
    <g class="fx-claim fx-claim-1">
      <rect x="466" y="74" width="224" height="52" rx="8"/>
      <text class="fx-claim-addr" x="482" y="96">0x4f2a…b1</text>
      <text class="fx-claim-amt" x="674" y="96" text-anchor="end">+4,120</text>
      <text class="fx-claim-note" x="482" y="115">USDC claimable · no expiry</text>
    </g>
  </g>
</svg>`,
  },
]

export const getFrontierExplainer = (id: ExplainerId) => {
  const explainer = frontierExplainers.find((item) => item.id === id)
  if (!explainer) throw new Error(`Unknown Frontier explainer: ${id}`)
  return explainer
}
