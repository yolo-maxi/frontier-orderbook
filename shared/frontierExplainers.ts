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
      'Gold marks the maker preview: flat first, then weighted toward the touch. The old path burns one transaction per order; Frontier lands the ladder in one.',
    bullets: [
      'Flat or front-weighted ladders are one position.',
      'Deposits stay O(1) at any width.',
      'Filled prefixes accrue proceeds until the maker claims.',
    ],
    svg: `
<svg class="fx-visual fx-visual--range" viewBox="0 0 760 440" role="img" aria-labelledby="fx-range-title fx-range-desc">
  <title id="fx-range-title">Animated range order ladder</title>
  <desc id="fx-range-desc">A gold maker preview expands across ticks and becomes a live ladder in one transaction, compared with a slower one-order-per-transaction lane.</desc>
  <defs>
    <linearGradient id="fx-range-sheen" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#f0b90b" stop-opacity="0"/>
      <stop offset=".5" stop-color="#f0b90b" stop-opacity=".82"/>
      <stop offset="1" stop-color="#f0b90b" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect class="fx-screen" x="1" y="1" width="758" height="438" rx="8"/>
  <g class="fx-grid">
    <path d="M70 68H690M70 118H690M70 168H690M70 218H690M70 268H690M70 318H690M70 368H690"/>
    <path d="M130 52V386M190 52V386M250 52V386M310 52V386M370 52V386M430 52V386M490 52V386M550 52V386M610 52V386"/>
  </g>
  <g class="fx-axis">
    <text x="72" y="37">OLD PATH</text>
    <text x="432" y="37">FRONTIER LADDER</text>
    <text x="72" y="408">ONE ORDER = ONE TX</text>
    <text x="432" y="408">ONE TX = RANGE CURVE</text>
  </g>
  <g class="fx-old-orders">
    <rect x="86" y="328" width="88" height="18" rx="4"/>
    <rect x="104" y="284" width="88" height="18" rx="4"/>
    <rect x="122" y="240" width="88" height="18" rx="4"/>
    <rect x="140" y="196" width="88" height="18" rx="4"/>
    <rect x="158" y="152" width="88" height="18" rx="4"/>
    <rect x="176" y="108" width="88" height="18" rx="4"/>
    <path d="M238 117h64M220 161h82M202 205h100M184 249h118M166 293h136M148 337h154"/>
  </g>
  <g class="fx-ladder">
    <path class="fx-drag" d="M438 326C474 286 503 254 536 218C570 179 602 142 660 96"/>
    <circle class="fx-handle fx-handle-a" cx="438" cy="326" r="9"/>
    <circle class="fx-handle fx-handle-b" cx="660" cy="96" r="9"/>
    <rect class="fx-bar fx-bar-1" x="430" y="318" width="78" height="20" rx="4"/>
    <rect class="fx-bar fx-bar-2" x="430" y="282" width="92" height="20" rx="4"/>
    <rect class="fx-bar fx-bar-3" x="430" y="246" width="108" height="20" rx="4"/>
    <rect class="fx-bar fx-bar-4" x="430" y="210" width="132" height="20" rx="4"/>
    <rect class="fx-bar fx-bar-5" x="430" y="174" width="168" height="20" rx="4"/>
    <rect class="fx-bar fx-bar-6" x="430" y="138" width="204" height="20" rx="4"/>
    <rect class="fx-bar fx-bar-7" x="430" y="102" width="238" height="20" rx="4"/>
    <rect class="fx-sheen" x="410" y="88" width="94" height="270" rx="8"/>
  </g>
  <g class="fx-chip">
    <rect x="308" y="193" width="92" height="54" rx="8"/>
    <text x="354" y="216" text-anchor="middle">1 TX</text>
    <text x="354" y="236" text-anchor="middle">2 DELTAS</text>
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
    title: 'The taker crosses the live edge, not a pile of orders.',
    summary:
      'A sweep walks the frontier through a run of ticks. Settlement compression collapses that entire run into one closed-form update, then fills wait for makers to claim whenever.',
    caption:
      'The old 5,000-level path was 286.8M gas. Frontier settles the same shape around 214,805 gas: 1,335x compression.',
    bullets: [
      'Runs settle by endpoint telescoping, independent of tick count.',
      'Makers are not touched during the sweep.',
      'Fills accrue onchain; no expiry, no keeper.',
    ],
    svg: `
<svg class="fx-visual fx-visual--sweep" viewBox="0 0 760 440" role="img" aria-labelledby="fx-sweep-title fx-sweep-desc">
  <title id="fx-sweep-title">Animated frontier sweep and settlement compression</title>
  <desc id="fx-sweep-desc">A green frontier edge sweeps through ticks, compressing many fills into one update and sending claimable proceeds to makers.</desc>
  <defs>
    <linearGradient id="fx-frontier-edge" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2ebd85" stop-opacity=".08"/>
      <stop offset=".5" stop-color="#2ebd85" stop-opacity=".95"/>
      <stop offset="1" stop-color="#2ebd85" stop-opacity=".08"/>
    </linearGradient>
  </defs>
  <rect class="fx-screen" x="1" y="1" width="758" height="438" rx="8"/>
  <g class="fx-axis">
    <text x="66" y="38">LIVE EDGE</text>
    <text x="484" y="38">CLAIMABLE FILLS</text>
    <text x="380" y="406" text-anchor="middle">RUN OF TICKS -> ONE CLOSED-FORM UPDATE</text>
  </g>
  <g class="fx-run">
    <path d="M72 106H454M72 146H454M72 186H454M72 226H454M72 266H454M72 306H454M72 346H454"/>
    <rect class="fx-run-depth fx-run-depth-a" x="110" y="100" width="196" height="18" rx="4"/>
    <rect class="fx-run-depth fx-run-depth-b" x="128" y="140" width="226" height="18" rx="4"/>
    <rect class="fx-run-depth fx-run-depth-c" x="146" y="180" width="184" height="18" rx="4"/>
    <rect class="fx-run-depth fx-run-depth-d" x="164" y="220" width="244" height="18" rx="4"/>
    <rect class="fx-run-depth fx-run-depth-e" x="182" y="260" width="176" height="18" rx="4"/>
    <rect class="fx-run-depth fx-run-depth-f" x="200" y="300" width="214" height="18" rx="4"/>
    <rect class="fx-run-depth fx-run-depth-g" x="218" y="340" width="146" height="18" rx="4"/>
    <rect class="fx-frontier" x="98" y="78" width="7" height="304" rx="4"/>
    <path class="fx-sweep-line" d="M102 78V382"/>
    <circle class="fx-taker" cx="102" cy="78" r="9"/>
  </g>
  <g class="fx-compressor">
    <rect x="318" y="154" width="132" height="84" rx="8"/>
    <text x="384" y="188" text-anchor="middle">1,335x</text>
    <text x="384" y="212" text-anchor="middle">COMPRESSION</text>
    <path class="fx-compress-arrow" d="M262 196H318"/>
    <path class="fx-compress-arrow" d="M450 196H506"/>
  </g>
  <g class="fx-claims">
    <rect x="516" y="92" width="170" height="58" rx="8"/>
    <rect x="516" y="178" width="170" height="58" rx="8"/>
    <rect x="516" y="264" width="170" height="58" rx="8"/>
    <path class="fx-claim-pulse fx-claim-pulse-a" d="M506 196C490 196 472 172 452 172"/>
    <path class="fx-claim-pulse fx-claim-pulse-b" d="M506 282C478 282 468 232 444 232"/>
    <text x="601" y="120" text-anchor="middle">MAKER A</text>
    <text x="601" y="140" text-anchor="middle">CLAIM ANYTIME</text>
    <text x="601" y="206" text-anchor="middle">MAKER B</text>
    <text x="601" y="226" text-anchor="middle">NO EXPIRY</text>
    <text x="601" y="292" text-anchor="middle">MAKER C</text>
    <text x="601" y="312" text-anchor="middle">NO KEEPER</text>
  </g>
</svg>`,
  },
]

export const getFrontierExplainer = (id: ExplainerId) => {
  const explainer = frontierExplainers.find((item) => item.id === id)
  if (!explainer) throw new Error(`Unknown Frontier explainer: ${id}`)
  return explainer
}
