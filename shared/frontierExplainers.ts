export type ExplainerId = 'range' | 'fill' | 'copy' | 'sweep'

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
    title: 'Many range orders, one book.',
    summary:
      'Every maker posts a range order across the ticks they choose, a flat size at each tick. Frontier aggregates every overlapping order into a single depth per tick, so the book stays one clean, consumable ladder.',
    caption:
      'Gold bands are individual range orders, one per address, each spanning its own price range. Green is the aggregate depth at each tick, the size every taker actually consumes. Many makers in, one book out.',
    bullets: [
      'Each address places its own range order across any span of ticks.',
      'Overlapping orders aggregate into one depth per tick.',
      'Takers consume the aggregate, never individual orders.',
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
  <text class="fx-dim-title" x="394" y="34" text-anchor="middle">MANY RANGE ORDERS → ONE CONSUMABLE BOOK</text>
  <g class="fx-legend">
    <rect class="fx-legend-green" x="120" y="52" width="16" height="12" rx="2"/>
    <text class="fx-legend-txt" x="144" y="62">aggregate depth — what takers consume</text>
    <rect class="fx-legend-gold" x="430" y="52" width="16" height="12" rx="2"/>
    <text class="fx-legend-txt" x="454" y="62">each address = one user's range order</text>
  </g>
  <text class="fx-axis-label" x="40" y="270" transform="rotate(-90 40 270)" text-anchor="middle">DEPTH</text>
  <line class="fx-dim-axis" x1="120" y1="184" x2="120" y2="360"/>
  <line class="fx-dim-axis" x1="120" y1="360" x2="690" y2="360"/>
  <g class="fx-depth">
    <rect class="fx-depth-col fx-dc-1" x="127" y="306" width="50" height="54"/>
    <rect class="fx-depth-col fx-dc-2" x="190" y="266" width="50" height="94"/>
    <rect class="fx-depth-col fx-dc-3" x="253" y="226" width="50" height="134"/>
    <rect class="fx-depth-col fx-dc-4" x="316" y="186" width="50" height="174"/>
    <rect class="fx-depth-col fx-dc-5" x="379" y="186" width="50" height="174"/>
    <rect class="fx-depth-col fx-dc-6" x="442" y="186" width="50" height="174"/>
    <rect class="fx-depth-col fx-dc-7" x="505" y="186" width="50" height="174"/>
    <rect class="fx-depth-col fx-dc-8" x="568" y="266" width="50" height="94"/>
    <rect class="fx-depth-col fx-dc-9" x="631" y="266" width="50" height="94"/>
  </g>
  <g class="fx-users">
    <g class="fx-user fx-ub-1">
      <rect class="fx-user-band" x="127" y="325" width="554" height="30" rx="3"/>
      <text class="fx-user-addr" x="137" y="345">0x4f2a…b1</text>
    </g>
    <g class="fx-user fx-ub-2">
      <rect class="fx-user-band" x="190" y="285" width="491" height="30" rx="3"/>
      <text class="fx-user-addr" x="200" y="305">0x9c07…3d</text>
    </g>
    <g class="fx-user fx-ub-3">
      <rect class="fx-user-band" x="253" y="245" width="302" height="30" rx="3"/>
      <text class="fx-user-addr" x="263" y="265">0x1be4…7a</text>
    </g>
    <g class="fx-user fx-ub-4">
      <rect class="fx-user-band" x="316" y="205" width="239" height="30" rx="3"/>
      <text class="fx-user-addr" x="326" y="225">0xa3d8…0c</text>
    </g>
  </g>
  <g class="fx-tick-labels">
    <text class="fx-tick-px" x="152" y="378" text-anchor="middle">.00</text>
    <text class="fx-tick-px" x="215" y="378" text-anchor="middle">.01</text>
    <text class="fx-tick-px" x="278" y="378" text-anchor="middle">.02</text>
    <text class="fx-tick-px" x="341" y="378" text-anchor="middle">.03</text>
    <text class="fx-tick-px" x="404" y="378" text-anchor="middle">.04</text>
    <text class="fx-tick-px" x="467" y="378" text-anchor="middle">.05</text>
    <text class="fx-tick-px" x="530" y="378" text-anchor="middle">.06</text>
    <text class="fx-tick-px" x="593" y="378" text-anchor="middle">.07</text>
    <text class="fx-tick-px" x="656" y="378" text-anchor="middle">.08</text>
    <text class="fx-axis-label fx-axis-x" x="404" y="402" text-anchor="middle">PRICE  (4000.00 → 4000.08)</text>
  </g>
</svg>`,
  },
  {
    id: 'fill',
    eyebrow: 'Taking',
    title: 'One taker fill, many makers paid.',
    summary:
      'A market order walks the book from the touch inward, consuming aggregate depth tick by tick. Because that depth is the sum of many makers’ range orders, a single fill draws from every maker in its path — pro-rata, in one trade.',
    caption:
      'Red is the depth a taker consumes, eaten from the touch inward, stopping mid-book where the order is filled. Every maker whose range covers those ticks is filled at once (✓); makers above the fill front are untouched.',
    bullets: [
      'Takers consume the aggregate depth, never individual orders.',
      'One fill draws from every maker in its price path, pro-rata.',
      'The fill stops at the tick where the order’s size runs out.',
    ],
    svg: `
<svg class="fx-visual fx-visual--range" viewBox="0 0 760 440" role="img" aria-labelledby="fx-fill-title fx-fill-desc">
  <title id="fx-fill-title">Animated taker fill across aggregate depth</title>
  <desc id="fx-fill-desc">A taker order eats green depth from the touch inward; the consumed depth fills red from the left and stops mid-book, marking every maker it drew from.</desc>
  <defs>
    <marker id="fx-fill-arrow" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8 Z" fill="#ff6363"/>
    </marker>
  </defs>
  <rect class="fx-screen" x="1" y="1" width="758" height="438" rx="8"/>
  <text class="fx-dim-title" x="394" y="34" text-anchor="middle">ONE TAKER FILL → MANY MAKERS PAID</text>
  <g class="fx-legend">
    <rect class="fx-legend-green" x="96" y="52" width="16" height="12" rx="2"/>
    <text class="fx-legend-txt" x="120" y="62">resting depth</text>
    <rect class="fx-legend-red" x="250" y="52" width="16" height="12" rx="2"/>
    <text class="fx-legend-txt" x="274" y="62">consumed by the taker</text>
    <rect class="fx-legend-gold" x="470" y="52" width="16" height="12" rx="2"/>
    <text class="fx-legend-txt" x="494" y="62">each address = a maker</text>
  </g>
  <text class="fx-axis-label" x="40" y="270" transform="rotate(-90 40 270)" text-anchor="middle">DEPTH</text>
  <line class="fx-dim-axis" x1="120" y1="170" x2="120" y2="360"/>
  <line class="fx-dim-axis" x1="120" y1="360" x2="690" y2="360"/>
  <g class="fx-depth">
    <rect class="fx-depth-col fx-dc-1" x="127" y="306" width="50" height="54"/>
    <rect class="fx-depth-col fx-dc-2" x="190" y="266" width="50" height="94"/>
    <rect class="fx-depth-col fx-dc-3" x="253" y="226" width="50" height="134"/>
    <rect class="fx-depth-col fx-dc-4" x="316" y="186" width="50" height="174"/>
    <rect class="fx-depth-col fx-dc-5" x="379" y="186" width="50" height="174"/>
    <rect class="fx-depth-col fx-dc-6" x="442" y="186" width="50" height="174"/>
    <rect class="fx-depth-col fx-dc-7" x="505" y="186" width="50" height="174"/>
    <rect class="fx-depth-col fx-dc-8" x="568" y="266" width="50" height="94"/>
    <rect class="fx-depth-col fx-dc-9" x="631" y="266" width="50" height="94"/>
  </g>
  <g class="fx-users">
    <g class="fx-user fx-ub-1">
      <rect class="fx-user-band" x="127" y="325" width="554" height="30" rx="3"/>
      <text class="fx-user-addr" x="137" y="345">0x4f2a…b1</text>
    </g>
    <g class="fx-user fx-ub-2">
      <rect class="fx-user-band" x="190" y="285" width="491" height="30" rx="3"/>
      <text class="fx-user-addr" x="200" y="305">0x9c07…3d</text>
    </g>
    <g class="fx-user fx-ub-3">
      <rect class="fx-user-band" x="253" y="245" width="302" height="30" rx="3"/>
      <text class="fx-user-addr" x="263" y="265">0x1be4…7a</text>
    </g>
    <g class="fx-user fx-ub-4">
      <rect class="fx-user-band" x="316" y="205" width="239" height="30" rx="3"/>
      <text class="fx-user-addr fx-addr-dim" x="326" y="225">0xa3d8…0c</text>
    </g>
  </g>
  <g class="fx-fill">
    <rect class="fx-fill-col fx-fc-1" x="127" y="306" width="50" height="54"/>
    <rect class="fx-fill-col fx-fc-2" x="190" y="266" width="50" height="94"/>
    <rect class="fx-fill-col fx-fc-3" x="253" y="226" width="50" height="134"/>
  </g>
  <line class="fx-fill-front" x1="308" y1="176" x2="308" y2="360"/>
  <text class="fx-fill-front-label" x="316" y="184">fill stops here</text>
  <line class="fx-taker-arrow" x1="138" y1="150" x2="296" y2="150" marker-end="url(#fx-fill-arrow)"/>
  <text class="fx-taker-label" x="138" y="140">TAKER BUY — eats depth from the touch</text>
  <g class="fx-checks">
    <text class="fx-maker-check fx-mc-1" x="232" y="345">✓</text>
    <text class="fx-maker-check fx-mc-2" x="295" y="305">✓</text>
    <text class="fx-maker-check fx-mc-3" x="358" y="265">✓</text>
  </g>
  <g class="fx-tick-labels">
    <text class="fx-tick-px" x="152" y="378" text-anchor="middle">.00</text>
    <text class="fx-tick-px" x="215" y="378" text-anchor="middle">.01</text>
    <text class="fx-tick-px" x="278" y="378" text-anchor="middle">.02</text>
    <text class="fx-tick-px" x="341" y="378" text-anchor="middle">.03</text>
    <text class="fx-tick-px" x="404" y="378" text-anchor="middle">.04</text>
    <text class="fx-tick-px" x="467" y="378" text-anchor="middle">.05</text>
    <text class="fx-tick-px" x="530" y="378" text-anchor="middle">.06</text>
    <text class="fx-tick-px" x="593" y="378" text-anchor="middle">.07</text>
    <text class="fx-tick-px" x="656" y="378" text-anchor="middle">.08</text>
    <text class="fx-axis-label fx-axis-x" x="404" y="402" text-anchor="middle">PRICE  (4000.00 → 4000.08)</text>
  </g>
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
