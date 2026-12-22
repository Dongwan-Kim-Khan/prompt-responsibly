// Draws the notice over whatever page this runs on. A plain script, because content scripts cannot
// be modules. Everything lives in a closed shadow root, so page styles and ours never meet.
globalThis.promptResponsibly = (() => {
  const SHOW_MS = 7600

  const CSS = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    .toast {
      position: absolute; top: 15px; right: 15px; display: flex; align-items: center; gap: 21px;
      max-width: min(calc(100vw - 30px), 860px); padding: 14px 24px 14px 21px;
      background: #0a2a49; border: 6px solid #2f7694;
      box-shadow: 0 0 0 3px #04121f, 0 12px 0 -3px rgb(0 0 0 / .32);
      color: #fff; text-align: left; letter-spacing: 0; text-wrap: balance; word-break: keep-all; overflow-wrap: anywhere;
      animation: slide-in .6s cubic-bezier(.16, .84, .3, 1) both, slide-out .6s cubic-bezier(.7, 0, .84, .16) ${SHOW_MS - 600}ms forwards;
    }
    svg { flex: none; width: 24px; height: 48px; }
    p:first-child { color: #ffe92e; }

    @keyframes slide-in { from { transform: translateX(calc(100% + 24px)); } }
    @keyframes slide-out { to { transform: translateX(calc(100% + 24px)); } }
    @keyframes fade-in { from { opacity: 0; } }
    @keyframes fade-out { to { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { .toast { animation-name: fade-in, fade-out; } }
  `

  const BANG = ['wyyd', 'wyyd', 'wyyd', 'wyyd', 'wyyd', '....', 'wyyd', 'yddd']
  const INK = { w: '#fffbe0', y: '#f7d51d', d: '#9a7a06' }

  let close = () => {}

  function el(tag, cls, text) {
    const node = document.createElement(tag)
    if (cls) node.className = cls
    if (text) node.textContent = text
    return node
  }

  function bang() {
    const ns = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(ns, 'svg')
    svg.setAttribute('viewBox', '0 0 4 8')
    svg.setAttribute('shape-rendering', 'crispEdges')
    svg.setAttribute('aria-hidden', 'true')
    BANG.forEach((row, y) => [...row].forEach((c, x) => {
      if (!INK[c]) return
      const r = document.createElementNS(ns, 'rect')
      for (const [k, v] of Object.entries({ x, y, width: 1, height: 1, fill: INK[c] })) r.setAttribute(k, v)
      svg.append(r)
    }))
    return svg
  }

  // Fonts come in as bytes: a page's security policy may forbid loading them from a URL.
  const fonts = new Map()
  function loadFont({ font, lang }) {
    const add = async () => {
      const face = new FontFace(`PR Pixel ${lang}`, Uint8Array.from(atob(font), (c) => c.charCodeAt(0)))
      document.fonts.add(await face.load())
    }
    if (!fonts.has(lang)) fonts.set(lang, add().catch(() => {}))
    return fonts.get(lang)
  }

  /** A box around wrapped text stays as wide as it may get; pull it in to the longest line. */
  function hug(node) {
    const range = document.createRange()
    range.selectNodeContents(node)
    const { left, right } = range.getBoundingClientRect()
    const lines = [...range.getClientRects()].filter((r) => r.width > 0)
    const widest = Math.max(...[...node.children].flatMap((p) => { range.selectNodeContents(p); return [...range.getClientRects()].map((r) => r.width) }))
    if (lines.length > node.children.length && widest < right - left) node.style.width = `${Math.ceil(widest) + 1}px`
  }

  /** Two short synthesized notes, off unless the person turned them on. */
  function play() {
    const audio = new AudioContext()
    if (audio.state === 'suspended') return audio.close()
    for (const [frequency, at, long] of [[440, 0.05, 0.09], [660, 0.15, 0.22]]) {
      const start = audio.currentTime + at
      const osc = new OscillatorNode(audio, { type: 'square', frequency })
      const vol = new GainNode(audio, { gain: 0 })
      vol.gain.setValueAtTime(0.066, start)
      vol.gain.exponentialRampToValueAtTime(0.0001, start + long)
      osc.connect(vol).connect(audio.destination)
      osc.start(start)
      osc.stop(start + long)
    }
    setTimeout(() => audio.close(), 1000)
  }

  async function show(n) {
    await loadFont(n)
    close()

    const host = document.createElement('prompt-responsibly')
    host.style.cssText = 'all: initial; position: fixed; inset: 0; width: 100%; height: 100%; margin: 0; padding: 0; border: 0; background: none; overflow: hidden; pointer-events: none; z-index: 2147483647;'
    host.popover = 'manual' // the top layer, so it also covers a page's own dialogs
    const root = host.attachShadow({ mode: 'closed' })
    const sheet = new CSSStyleSheet()
    sheet.replaceSync(CSS)
    root.adoptedStyleSheets = [sheet]

    const box = el('div', 'toast')
    box.lang = n.lang
    box.setAttribute('role', 'status')
    box.style.font = `400 24px/36px 'PR Pixel ${n.lang}', ${n.sans}`
    const text = el('div')
    text.append(el('p', '', n.title), el('p', '', n.body))
    box.append(bang(), text)
    root.append(box)
    document.documentElement.append(host)
    host.showPopover()
    hug(text)

    const timer = setTimeout(() => close(), SHOW_MS)
    close = () => {
      clearTimeout(timer)
      host.remove()
      close = () => {}
    }
    if (n.sound) play()
  }

  return { show }
})()
