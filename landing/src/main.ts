import './styles.css'
import { frontierExplainers, type FrontierExplainer } from '../../shared/frontierExplainers'

type Counter = HTMLElement & {
  dataset: {
    count: string
    suffix?: string
    compact?: string
  }
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const routes = [
  ['Mechanism', '#mechanism'],
  ['Ladders', '#range-orders'],
  ['Copy', '#copy-liquidity'],
  ['Markets', '#markets'],
  ['Custody', '#custody'],
]

const app = document.querySelector<HTMLDivElement>('#app')

if (!app) {
  throw new Error('Missing #app root')
}

app.innerHTML = `
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <a class="brand-lockup" href="#top" aria-label="Frontier home">
      <span class="brand-word">FRONTIER</span>
      <span class="brand-mark" aria-hidden="true"></span>
    </a>
    <nav aria-label="Primary navigation">
      ${routes.map(([label, href]) => `<a href="${href}">${label}</a>`).join('')}
    </nav>
    <div class="header-actions">
      <a class="nav-link" href="/docs/">Docs</a>
      <a class="button button--small button--primary" href="https://clob.repo.box">App</a>
    </div>
  </header>

  <main id="main">
    <section id="top" class="hero" aria-labelledby="hero-title">
      <div class="hero-copy" data-reveal>
        <p class="eyebrow">Onchain CLOB exchange</p>
        <h1 id="hero-title">FRONTIER</h1>
        <p class="hero-line">The order book is back onchain.</p>
        <p class="hero-text">
          Thin ticks. One-transaction ladders. Sweeps settle in closed form. Fills wait onchain until you claim.
        </p>
        <p class="hero-edge">
          The frontier is the live edge of the book: the exact tick where the last trade stopped and the next one starts.
        </p>
        <div class="hero-actions" aria-label="Frontier actions">
          <a class="button button--primary" href="https://clob.repo.box">Trade at the edge</a>
          <a class="button button--secondary" href="#mechanism">How it works</a>
        </div>
      </div>

      <div class="hero-terminal" data-reveal aria-label="Live order book preview">
        <div class="terminal-top">
          <span>ETH / USDC</span>
          <span class="mono up">+0.42%</span>
        </div>
        <div class="terminal-book" aria-hidden="true">
          ${renderBookRows('ask')}
          <div class="terminal-mid">
            <span>4,000.00</span>
            <strong>frontier</strong>
          </div>
          ${renderBookRows('bid')}
        </div>
      </div>

      <div class="hero-stats" data-reveal>
        ${renderStat('214,805', 'gas to cross a 5,000-level sweep', '214805')}
        ${renderStat('O(1)', 'settlement cost at any sweep depth')}
        ${renderStat('O(1)', 'maker ladder deposit at any width')}
      </div>
    </section>

    <section id="mechanism" class="section section--dense" aria-labelledby="mechanism-title">
      <div class="section-kicker" data-reveal>Why this is possible now</div>
      <div class="split">
        <div data-reveal>
          <h2 id="mechanism-title">The AMM-era trade-off is gone.</h2>
          <p>
            Onchain books used to die at the exact moment they became useful: a taker crossing thousands
            of price levels paid for every one. Frontier settles between endpoints with a single
            closed-form sum, so a sweep costs the same whether it crosses five levels or five thousand.
          </p>
          <p>
            That makes tick fineness free. Prices step in tenths of a cent, ladders span thousands of
            levels, and a market order still settles in one cheap, atomic fill — around 214,805 gas, flat.
          </p>
        </div>
        <div class="compression-panel" data-reveal>
          <div class="comparison comparison--frontier">
            <span>Sweep 50 levels</span>
            <strong class="mono up" data-count="214805">0</strong>
            <small>gas, one closed-form fill</small>
          </div>
          <div class="comparison comparison--frontier">
            <span>Sweep 5,000 levels</span>
            <strong class="mono up" data-count="214805">0</strong>
            <small>gas, the same closed-form fill</small>
          </div>
          <div class="compression-line" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <p class="panel-note">Cost is flat with depth. A taker crosses the live edge; makers are not touched during execution.</p>
        </div>
      </div>
    </section>

    ${frontierExplainers.map(renderExplainerSection).join('')}

    <section id="markets" class="section markets" aria-labelledby="markets-title">
      <div class="section-kicker" data-reveal>Trade anything onchain</div>
      <div class="section-heading" data-reveal>
        <h2 id="markets-title">A real book is the right primitive when the asset has a real market.</h2>
        <p>
          Spot pairs, compliant stock wrappers, RWAs, and prediction markets all need visible depth,
          deterministic fills, tight quoting, and maker control. An AMM curve is not a substitute for a venue.
        </p>
      </div>
      <div class="market-grid">
        <article data-reveal>
          <span class="market-index">01</span>
          <h3>Spot pairs</h3>
          <p>Any token pair can get its own book. Markets are cheap and parallel, so flow can choose the venue it wants.</p>
        </article>
        <article data-reveal>
          <span class="market-index">02</span>
          <h3>Stocks / RWAs</h3>
          <p>B20-style compliant tokens can enforce issuer policy and account freezes while maker positions are quarantined out of live liquidity for the rightful owner path.</p>
        </article>
        <article data-reveal>
          <span class="market-index">03</span>
          <h3>Prediction markets</h3>
          <p>Linked YES/NO books expose probabilities as prices and depth as conviction. The live app already ships this workflow at clob.repo.box.</p>
        </article>
      </div>
    </section>

    <section id="custody" class="section custody" aria-labelledby="custody-title">
      <div class="section-kicker" data-reveal>Make markets without custody</div>
      <div class="custody-layout">
        <div data-reveal>
          <h2 id="custody-title">Bots get your quotes. Never your coins.</h2>
          <p>
            Frontier owner gates use selector-scoped, expirable grants. A bot can requote, rebalance, or recycle exactly
            what you approve. Claim and cancel payouts still resolve to the position owner.
          </p>
          <p>
            That is the production shape for market making: high-frequency operator keys, bounded authority,
            and no withdrawal path for the operator.
          </p>
        </div>
        <div class="grant-flow" data-reveal aria-label="Delegated market making flow">
          <div class="flow-node flow-owner">
            <span>Owner</span>
            <strong>Your positions</strong>
          </div>
          <div class="flow-arrow">requote grant</div>
          <div class="flow-node flow-bot">
            <span>Operator</span>
            <strong>Quotes only</strong>
          </div>
          <div class="flow-arrow flow-arrow--return">fills + refunds</div>
          <div class="flow-node flow-payout">
            <span>Settlement</span>
            <strong>Pays owner</strong>
          </div>
        </div>
      </div>
    </section>

    <section class="closing" aria-labelledby="closing-title">
      <div data-reveal>
        <p class="eyebrow">The live edge is open</p>
        <h2 id="closing-title">Bring the book back onchain.</h2>
        <p>Trade the demo, read the mechanism, then build the market this primitive was waiting for.</p>
        <div class="hero-actions">
          <a class="button button--primary" href="https://clob.repo.box">Trade at the edge</a>
          <a class="button button--secondary" href="/docs/">Read the docs</a>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <a href="https://clob.repo.box">App</a>
    <a href="/docs/">Docs</a>
    <a href="https://github.com/yolo-maxi/frontier-orderbook">GitHub</a>
  </footer>
`

function renderBookRows(side: 'ask' | 'bid') {
  const values =
    side === 'ask'
      ? [
          ['4,001.20', '18.42', 74],
          ['4,000.80', '12.10', 54],
          ['4,000.40', '22.09', 88],
        ]
      : [
          ['3,999.60', '16.30', 64],
          ['3,999.20', '26.44', 94],
          ['3,998.80', '14.87', 58],
        ]

  return values
    .map(
      ([price, size, width]) => `
        <div class="book-row book-row--${side}">
          <span>${price}</span>
          <span>${size}</span>
          <i style="--depth:${width}%"></i>
        </div>`,
    )
    .join('')
}

function renderStat(value: string, label: string, count?: string, suffix?: string) {
  const data = count ? `data-count="${count}"${suffix ? ` data-suffix="${suffix}"` : ''}` : ''
  return `
    <div class="stat">
      <strong class="mono" ${data}>${count ? '0' : value}</strong>
      <span>${label}</span>
    </div>
  `
}

function renderExplainerSection(explainer: FrontierExplainer) {
  const id =
    explainer.id === 'range'
      ? 'range-orders'
      : explainer.id === 'copy'
        ? 'copy-liquidity'
        : 'frontier-sweep'
  const reversed = explainer.id === 'copy' ? ' feature-section--reverse' : ''
  const controls =
    explainer.id === 'range'
      ? `
      <div class="visual-controls" aria-label="Range order view">
        <button type="button" class="active" data-range-mode="weighted">Weighted</button>
        <button type="button" data-range-mode="flat">Flat</button>
      </div>`
      : `<button class="replay-button" type="button" data-replay="${explainer.id}">Replay</button>`

  return `
    <section id="${id}" class="section feature-section${reversed}" aria-labelledby="${id}-title">
      <div class="feature-copy" data-reveal>
        <p class="section-kicker">${explainer.eyebrow}</p>
        <h2 id="${id}-title">${explainer.title}</h2>
        <p>${explainer.summary}</p>
        <ul>
          ${explainer.bullets.map((item) => `<li>${item}</li>`).join('')}
        </ul>
      </div>
      <div class="explainer-card" data-explainer="${explainer.id}" data-mode="weighted" data-reveal>
        <div class="explainer-toolbar">
          <span>${explainer.eyebrow}</span>
          ${controls}
        </div>
        ${explainer.svg}
        <p>${explainer.caption}</p>
      </div>
    </section>
  `
}

function initReveal() {
  const targets = [...document.querySelectorAll<HTMLElement>('[data-reveal], .explainer-card')]
  if (!('IntersectionObserver' in window)) {
    targets.forEach((target) => target.classList.add('is-visible'))
    return
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      }
    },
    { threshold: 0.18, rootMargin: '0px 0px -8% 0px' },
  )

  targets.forEach((target) => observer.observe(target))
}

function initCounters() {
  const counters = [...document.querySelectorAll<Counter>('[data-count]')]
  const run = (counter: Counter) => {
    const target = Number(counter.dataset.count)
    const suffix = counter.dataset.suffix ?? ''
    const compact = counter.dataset.compact === 'true'
    const start = performance.now()
    const duration = reducedMotion ? 0 : 900

    const frame = (now: number) => {
      const t = duration === 0 ? 1 : Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      const value = target * eased
      counter.textContent = compact ? formatCompact(value) : Math.round(value).toLocaleString('en-US') + suffix
      if (t < 1) requestAnimationFrame(frame)
    }

    requestAnimationFrame(frame)
  }

  if (!('IntersectionObserver' in window)) {
    counters.forEach(run)
    return
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          run(entry.target as Counter)
          observer.unobserve(entry.target)
        }
      }
    },
    { threshold: 0.5 },
  )

  counters.forEach((counter) => observer.observe(counter))
}

function formatCompact(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${Math.round(value).toLocaleString('en-US')}`
  return `${Math.round(value)}`
}

function initRangeControls() {
  document.querySelectorAll<HTMLButtonElement>('[data-range-mode]').forEach((button) => {
    button.addEventListener('click', () => {
      const mode = button.dataset.rangeMode ?? 'weighted'
      const card = button.closest<HTMLElement>('.explainer-card')
      if (!card) return
      card.dataset.mode = mode
      card.querySelectorAll<HTMLButtonElement>('[data-range-mode]').forEach((peer) => {
        peer.classList.toggle('active', peer === button)
      })
    })
  })
}

function initReplayButtons() {
  document.querySelectorAll<HTMLButtonElement>('[data-replay]').forEach((button) => {
    button.addEventListener('click', () => {
      const card = button.closest<HTMLElement>('.explainer-card')
      if (!card) return
      card.classList.remove('is-replaying')
      void card.offsetWidth
      card.classList.add('is-replaying')
      window.setTimeout(() => card.classList.remove('is-replaying'), 1200)
    })
  })
}

function initHeaderState() {
  const header = document.querySelector<HTMLElement>('.site-header')
  if (!header) return
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 20)
  update()
  window.addEventListener('scroll', update, { passive: true })
}

class MarketField {
  private readonly canvas: HTMLCanvasElement
  private readonly ctx: CanvasRenderingContext2D
  private readonly dpr = Math.min(window.devicePixelRatio || 1, 2)
  private width = 0
  private height = 0
  private tick = 0
  private pointer = { x: 0.5, y: 0.5 }
  private particles = Array.from({ length: 52 }, (_, index) => ({
    x: (index * 97) % 1000,
    y: (index * 173) % 1000,
    r: 0.7 + (index % 4) * 0.35,
    s: 0.15 + (index % 7) * 0.035,
  }))

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D context unavailable')
    this.canvas = canvas
    this.ctx = ctx
    this.resize()
    window.addEventListener('resize', () => this.resize())
    window.addEventListener(
      'pointermove',
      (event) => {
        this.pointer = { x: event.clientX / Math.max(1, this.width), y: event.clientY / Math.max(1, this.height) }
      },
      { passive: true },
    )
  }

  start() {
    this.draw()
    if (!reducedMotion) requestAnimationFrame(() => this.loop())
  }

  private loop() {
    this.tick += 1
    this.draw()
    requestAnimationFrame(() => this.loop())
  }

  private resize() {
    this.width = window.innerWidth
    this.height = window.innerHeight
    this.canvas.width = Math.floor(this.width * this.dpr)
    this.canvas.height = Math.floor(this.height * this.dpr)
    this.canvas.style.width = `${this.width}px`
    this.canvas.style.height = `${this.height}px`
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    this.draw()
  }

  private draw() {
    const ctx = this.ctx
    ctx.clearRect(0, 0, this.width, this.height)
    ctx.fillStyle = '#0b0e11'
    ctx.fillRect(0, 0, this.width, this.height)

    this.drawGrid(ctx)
    this.drawDepth(ctx)
    this.drawParticles(ctx)
  }

  private drawGrid(ctx: CanvasRenderingContext2D) {
    ctx.save()
    ctx.globalAlpha = 0.18
    ctx.strokeStyle = '#2ebd85'
    ctx.lineWidth = 1
    const offset = reducedMotion ? 0 : (this.tick * 0.18) % 48
    for (let x = -48 + offset; x < this.width + 48; x += 48) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, this.height)
      ctx.stroke()
    }
    for (let y = -48 + offset; y < this.height + 48; y += 48) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(this.width, y)
      ctx.stroke()
    }
    ctx.restore()
  }

  private drawDepth(ctx: CanvasRenderingContext2D) {
    const centerX = this.width * (0.68 + (this.pointer.x - 0.5) * 0.025)
    const centerY = this.height * 0.5
    const rows = 12
    ctx.save()
    ctx.globalAlpha = 0.5
    for (let i = 0; i < rows; i += 1) {
      const y = centerY - 230 + i * 42
      const side = i < rows / 2 ? 'ask' : 'bid'
      const width = 88 + ((i * 37 + this.tick) % 150)
      ctx.fillStyle = side === 'ask' ? 'rgba(246,70,93,.28)' : 'rgba(46,189,133,.28)'
      ctx.fillRect(centerX - width / 2, y, width, 12)
    }

    const edgeX = centerX + Math.sin(this.tick / 80) * 24
    ctx.globalAlpha = 0.82
    ctx.strokeStyle = '#2ebd85'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(edgeX, centerY - 260)
    ctx.lineTo(edgeX, centerY + 260)
    ctx.stroke()
    ctx.restore()
  }

  private drawParticles(ctx: CanvasRenderingContext2D) {
    ctx.save()
    for (const particle of this.particles) {
      const x = ((particle.x + this.tick * particle.s * 7) % 1000) / 1000 * this.width
      const y = ((particle.y + this.tick * particle.s * 3) % 1000) / 1000 * this.height
      const near = Math.max(0, 1 - Math.hypot(x - this.pointer.x * this.width, y - this.pointer.y * this.height) / 320)
      ctx.globalAlpha = 0.2 + near * 0.32
      ctx.fillStyle = particle.r > 1.4 ? '#f0b90b' : '#8a93a0'
      ctx.beginPath()
      ctx.arc(x, y, particle.r + near, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }
}

function initCanvas() {
  const canvas = document.querySelector<HTMLCanvasElement>('#market-field')
  if (!canvas) return
  new MarketField(canvas).start()
}

initReveal()
initCounters()
initRangeControls()
initReplayButtons()
initHeaderState()
initCanvas()
