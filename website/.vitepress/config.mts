import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Frontier',
  description: 'The order book is back onchain — a thin-tick CLOB with compressed settlement',
  base: '/docs/',
  appearance: 'force-dark',
  // Concierge assistant, site-wide (same-origin proxy at /concierge/*).
  head: [
    [
      'script',
      {
        defer: '',
        src: '/concierge/embed.js',
        'data-endpoint': '/concierge/chat',
        'data-page-id': 'frontier',
        'data-brand-name': 'Frontier',
        'data-tagline': 'The order book, explained',
        'data-greeting':
          'Ask me anything about Frontier — the onchain order book, copy liquidity, gas costs, or how to try the demo.',
        'data-suggestions':
          'What is Frontier?|How does copy liquidity work?|What does a trade cost?|How do I try the demo?',
        'data-accent-color': '#35d07a',
        'data-accent-color2': '#62e6a6',
        'data-launcher': 'pill',
        'data-launcher-label': 'Ask Frontier',
        'data-position': 'bottom-right',
      },
    ],
  ],
  themeConfig: {
    siteTitle: 'FRONTIER · DOCS',
    nav: [
      { text: 'App', link: 'https://clob.repo.box' },
      { text: 'GitHub', link: 'https://github.com/yolo-maxi/frontier-orderbook' },
    ],
    sidebar: [
      { text: 'Overview', link: '/' },
      {
        text: 'Protocol',
        items: [
          { text: 'The Mechanism', link: '/guide/mechanism' },
          { text: 'Range, Copy, Sweep', link: '/guide/features' },
          { text: 'Markets', link: '/guide/markets' },
          { text: 'Architecture', link: '/guide/architecture' },
          { text: 'Delegatable Permissions', link: '/guide/permissions' },
          { text: 'Hooks', link: '/guide/hooks' },
          { text: 'Gas', link: '/guide/gas' },
          { text: 'Ticks & Prices', link: '/guide/pricing' },
          { text: 'Potential Topologies', link: '/guide/topology' },
        ],
      },
      {
        text: 'Experiments',
        items: [
          { text: 'Yield While Quoted', link: '/experiments/yield' },
          { text: 'LP on the Book', link: '/experiments/lp' },
          { text: 'The Uniswap v4 Lineage', link: '/experiments/v4-hook' },
          { text: 'Sub-Tick Fills (parked)', link: '/experiments/partial-fills' },
        ],
      },
      { text: 'Live Demo Guide', link: '/guide/demo' },
      { text: 'Roadmap & Caveats', link: '/roadmap' },
      { text: 'Brand', link: '/brand' },
    ],
    outline: [2, 3],
  },
})
