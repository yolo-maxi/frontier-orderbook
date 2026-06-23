import { readFileSync, writeFileSync } from 'node:fs'
import { execSync } from 'node:child_process'

const id = process.argv[2] || 'range'
const out = process.argv[3] || `/tmp/fx-${id}.png`

const src = readFileSync(new URL('./shared/frontierExplainers.ts', import.meta.url), 'utf8')
const css = readFileSync(new URL('./landing/src/styles.css', import.meta.url), 'utf8')

// crude block extractor: find the object whose id matches, then its svg template literal
const idIdx = src.indexOf(`id: '${id}'`)
if (idIdx < 0) throw new Error(`explainer ${id} not found`)
const svgKey = src.indexOf('svg: `', idIdx)
const start = svgKey + 'svg: `'.length
const end = src.indexOf('`,', start)
const svg = src.slice(start, end)

const html = `<!doctype html><html><head><meta charset="utf8"><style>
${css}
html,body{margin:0;background:#0b0e11}
.wrap{width:780px;padding:16px;background:#0b0e11}
.explainer-card{background:#0b0e11}
.fx-visual{width:760px;height:440px;display:block}
.cap{color:#8b949e;font-family:var(--mono,monospace);font-size:15px;line-height:1.5;padding:14px 20px 4px;max-width:740px}
</style></head><body>
<div class="wrap"><div class="explainer-card is-visible">${svg}</div></div>
</body></html>`

const htmlPath = `/tmp/fx-${id}.html`
writeFileSync(htmlPath, html)

execSync(
  `chromium --headless --no-sandbox --force-prefers-reduced-motion --hide-scrollbars ` +
    `--force-device-scale-factor=2 --window-size=812,512 --default-background-color=0b0e11ff ` +
    `--screenshot="${out}" "file://${htmlPath}"`,
  { stdio: 'inherit' },
)
console.log('wrote', out)
