import { readFileSync, writeFileSync } from 'node:fs'
import { execSync } from 'node:child_process'

const out = process.argv[2] || '/tmp/fx-fill.png'
const css = readFileSync(new URL('./landing/src/styles.css', import.meta.url), 'utf8')

const svg = `
<svg class="fx-visual fx-visual--range" viewBox="0 0 760 440" role="img">
  <rect class="fx-screen" x="1" y="1" width="758" height="438" rx="8"/>
  <text class="fx-dim-title" x="394" y="34" text-anchor="middle">ONE TAKER FILL → MANY MAKERS PAID</text>
  <g>
    <rect x="120" y="52" width="16" height="12" rx="2" fill="rgba(46,189,133,0.32)" stroke="rgba(46,189,133,0.6)"/>
    <text class="fx-legend-txt" x="144" y="62">resting depth</text>
    <rect x="300" y="52" width="16" height="12" rx="2" fill="rgba(255,99,99,0.30)" stroke="rgba(255,99,99,0.95)"/>
    <text class="fx-legend-txt" x="324" y="62">consumed by the taker</text>
    <rect x="540" y="52" width="16" height="12" rx="2" fill="rgba(240,185,11,0.34)" stroke="rgba(240,185,11,0.92)"/>
    <text class="fx-legend-txt" x="564" y="62">each address = a maker</text>
  </g>
  <text class="fx-axis-label" x="40" y="270" transform="rotate(-90 40 270)" text-anchor="middle">DEPTH</text>
  <line class="fx-dim-axis" x1="120" y1="170" x2="120" y2="360"/>
  <line class="fx-dim-axis" x1="120" y1="360" x2="690" y2="360"/>

  <!-- green resting depth (same base as range explainer) -->
  <g class="fx-depth" style="opacity:1">
    <rect x="127" y="306" width="50" height="54" fill="rgba(46,189,133,0.30)" stroke="rgba(46,189,133,0.55)"/>
    <rect x="190" y="266" width="50" height="94" fill="rgba(46,189,133,0.30)" stroke="rgba(46,189,133,0.55)"/>
    <rect x="253" y="226" width="50" height="134" fill="rgba(46,189,133,0.30)" stroke="rgba(46,189,133,0.55)"/>
    <rect x="316" y="186" width="50" height="174" fill="rgba(46,189,133,0.30)" stroke="rgba(46,189,133,0.55)"/>
    <rect x="379" y="186" width="50" height="174" fill="rgba(46,189,133,0.30)" stroke="rgba(46,189,133,0.55)"/>
    <rect x="442" y="186" width="50" height="174" fill="rgba(46,189,133,0.30)" stroke="rgba(46,189,133,0.55)"/>
    <rect x="505" y="186" width="50" height="174" fill="rgba(46,189,133,0.30)" stroke="rgba(46,189,133,0.55)"/>
    <rect x="568" y="266" width="50" height="94" fill="rgba(46,189,133,0.30)" stroke="rgba(46,189,133,0.55)"/>
    <rect x="631" y="266" width="50" height="94" fill="rgba(46,189,133,0.30)" stroke="rgba(46,189,133,0.55)"/>
  </g>

  <!-- gold maker bands (same base) -->
  <g style="opacity:1">
    <rect x="127" y="325" width="554" height="30" rx="3" fill="rgba(240,185,11,0.30)" stroke="rgba(240,185,11,0.85)" stroke-width="1.5"/>
    <rect x="190" y="285" width="491" height="30" rx="3" fill="rgba(240,185,11,0.30)" stroke="rgba(240,185,11,0.85)" stroke-width="1.5"/>
    <rect x="253" y="245" width="302" height="30" rx="3" fill="rgba(240,185,11,0.30)" stroke="rgba(240,185,11,0.85)" stroke-width="1.5"/>
    <rect x="316" y="205" width="239" height="30" rx="3" fill="rgba(240,185,11,0.30)" stroke="rgba(240,185,11,0.85)" stroke-width="1.5"/>
  </g>

  <!-- taker consumes the first three ticks (.00 .01 .02) -->
  <g style="opacity:1">
    <rect x="127" y="306" width="50" height="54" fill="rgba(255,99,99,0.34)" stroke="rgba(255,99,99,0.95)" stroke-width="1.5"/>
    <rect x="190" y="266" width="50" height="94" fill="rgba(255,99,99,0.34)" stroke="rgba(255,99,99,0.95)" stroke-width="1.5"/>
    <rect x="253" y="226" width="50" height="134" fill="rgba(255,99,99,0.34)" stroke="rgba(255,99,99,0.95)" stroke-width="1.5"/>
  </g>

  <!-- maker addresses; coral check on the three that got filled -->
  <g>
    <text class="fx-user-addr" x="137" y="345">0x4f2a…b1</text>
    <text x="232" y="345" fill="#ff6363" font-weight="800" font-size="13">✓</text>
    <text class="fx-user-addr" x="200" y="305">0x9c07…3d</text>
    <text x="295" y="305" fill="#ff6363" font-weight="800" font-size="13">✓</text>
    <text class="fx-user-addr" x="263" y="265">0x1be4…7a</text>
    <text x="358" y="265" fill="#ff6363" font-weight="800" font-size="13">✓</text>
    <text class="fx-user-addr" x="326" y="225" opacity="0.55">0xa3d8…0c</text>
  </g>

  <!-- fill front -->
  <line x1="308" y1="176" x2="308" y2="360" stroke="rgba(255,99,99,0.85)" stroke-width="1.5" stroke-dasharray="4 4"/>
  <text x="316" y="184" fill="#ff8a8a" font-family="var(--mono)" font-size="11" font-weight="700">fill stops here</text>

  <!-- taker arrow -->
  <defs>
    <marker id="ah" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8 Z" fill="#ff6363"/>
    </marker>
  </defs>
  <line x1="138" y1="150" x2="296" y2="150" stroke="#ff6363" stroke-width="2.5" marker-end="url(#ah)"/>
  <text x="138" y="140" fill="#ff8a8a" font-family="var(--mono)" font-size="12" font-weight="800">TAKER BUY — eats depth from the touch</text>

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
</svg>`

const html = `<!doctype html><html><head><meta charset="utf8"><style>
${css}
html,body{margin:0;background:#0b0e11}
.wrap{width:780px;padding:16px;background:#0b0e11}
.explainer-card{background:#0b0e11}
.fx-visual{width:760px;height:440px;display:block}
</style></head><body>
<div class="wrap"><div class="explainer-card is-visible">${svg}</div></div>
</body></html>`

const htmlPath = `/tmp/fx-fill.html`
writeFileSync(htmlPath, html)
execSync(
  `chromium --headless --no-sandbox --force-prefers-reduced-motion --hide-scrollbars ` +
    `--force-device-scale-factor=2 --window-size=812,512 --default-background-color=0b0e11ff ` +
    `--screenshot="${out}" "file://${htmlPath}"`,
  { stdio: 'inherit' },
)
console.log('wrote', out)
