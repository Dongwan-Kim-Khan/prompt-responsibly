// Turns locales/*.json into everything that ships: strings, store names, fonts cut down to the
// letters actually used, and icons. The output is committed, so installing never needs a build.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { inflateRawSync } from 'node:zlib'
import { createCanvas } from '@napi-rs/canvas'
import subsetFont from 'subset-font'
import { formatTime, MIN } from '../extension/core.js'
import { BANG, BUBBLE, COLORS } from './pixels.mjs'

const root = new URL('../', import.meta.url)
const at = (p) => new URL(p, root)
const write = (p, data) => {
  mkdirSync(new URL('.', at(p)), { recursive: true })
  writeFileSync(at(p), data)
}

// --- strings -----------------------------------------------------------------
const order = ['ko', 'en', 'ja', 'zh_CN', 'zh_TW', 'es', 'fr', 'de', 'pt_BR', 'it', 'ru', 'vi', 'id', 'tr']
const found = readdirSync(at('locales/')).map((f) => f.replace('.json', ''))
const codes = [...order.filter((c) => found.includes(c)), ...found.filter((c) => !order.includes(c)).sort()]
const locales = Object.fromEntries(codes.map((c) => [c, JSON.parse(readFileSync(at(`locales/${c}.json`), 'utf8'))]))

const banner = '// Generated from locales/*.json by `npm run build`. Edit those files, not this one.\n'
const js = (o) => `${banner}export const STRINGS = ${JSON.stringify(o, null, 2)}\n`
write('extension/strings.js', js(Object.fromEntries(codes.map((c) => { const { title, desc, ...rest } = locales[c]; return [c, rest] }))))
write('claude-code/hooks/strings.js', js(Object.fromEntries(codes.map((c) => { const { elapsed, warning, ui } = locales[c]; return [c, { elapsed, warning, now: ui.now, today: ui.today, next: ui.next }] }))))
cpSync(at('extension/core.js'), at('claude-code/hooks/core.js'))
const plugin = JSON.parse(readFileSync(at('claude-code/.claude-plugin/plugin.json'), 'utf8'))
plugin.userConfig.language.options = ['auto', ...codes]
write('claude-code/.claude-plugin/plugin.json', JSON.stringify(plugin, null, 2) + '\n')

rmSync(at('extension/_locales/'), { recursive: true, force: true })
for (const c of codes) {
  const { title, desc } = locales[c]
  write(`extension/_locales/${c}/messages.json`, JSON.stringify({ title: { message: title }, desc: { message: desc } }, null, 2) + '\n')
}

// --- fonts -------------------------------------------------------------------
// Fusion Pixel is under the SIL Open Font License; see extension/fonts/OFL.txt.
const PIXEL = 'https://github.com/TakWolf/fusion-pixel-font/releases/download/2026.11.10/fusion-pixel-font-12px-proportional-ttf.woff2-v2026.11.10.zip'
const cache = at('.cache/')
mkdirSync(cache, { recursive: true })

const file = new URL('fusion-pixel.zip', cache)
if (!existsSync(file)) {
  const res = await fetch(PIXEL)
  if (!res.ok) throw new Error(`${res.status} ${PIXEL}`)
  writeFileSync(file, Buffer.from(await res.arrayBuffer()))
}
const zip = readFileSync(file)

/** Reads one file out of a zip, which saves a dependency. */
function unzip(buf, name) {
  for (let p = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6])), q = buf.readUInt32LE(p + 16); buf.readUInt32LE(q) === 0x02014b50; ) {
    const [method, size, n, x, k, local] = [buf.readUInt16LE(q + 10), buf.readUInt32LE(q + 20), buf.readUInt16LE(q + 28), buf.readUInt16LE(q + 30), buf.readUInt16LE(q + 32), buf.readUInt32LE(q + 42)]
    if (buf.toString('utf8', q + 46, q + 46 + n).endsWith(name)) {
      const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28)
      const raw = buf.subarray(start, start + size)
      return method === 8 ? inflateRawSync(raw) : raw
    }
    q += 46 + n + x + k
  }
  throw new Error(`${name} not in zip`)
}

const cut = { zh_CN: 'zh_hans', zh_TW: 'zh_tw', ja: 'ja', ko: 'ko' } // Han characters are drawn differently per region

const flat = (o) => Object.values(o).flatMap((v) => (typeof v === 'object' ? flat(v) : [v]))
const ascii = String.fromCharCode(...Array.from({ length: 95 }, (_, i) => 32 + i))
const names = codes.map((c) => locales[c].lang).join('')
let total = 0
for (const old of readdirSync(at('extension/fonts/')).filter((f) => f.endsWith('.woff2'))) rmSync(at(`extension/fonts/${old}`))
for (const c of codes) {
  const times = Array.from({ length: 200 }, (_, i) => formatTime(i * 7 * MIN, c)).join('') + formatTime(60 * MIN, c)
  const pixel = await subsetFont(unzip(zip, `-${cut[c] ?? 'latin'}.ttf.woff2`), ascii + names + times + flat(locales[c]).join(''), { targetFormat: 'woff2' })
  write(`extension/fonts/${c}.woff2`, pixel)
  total += pixel.length
}

// --- icons -------------------------------------------------------------------
for (const [size, file] of [[16, 'extension/icons/16'], [32, 'extension/icons/32'], [48, 'extension/icons/48'], [128, 'extension/icons/128'], [512, 'claude-code/.claude-plugin/icon']]) {
  const canvas = createCanvas(size, size)
  const g = canvas.getContext('2d')
  const px = size / BUBBLE.length
  BUBBLE.forEach((row, y) => [...row].forEach((c, x) => {
    if (!COLORS[c]) return
    g.fillStyle = COLORS[c]
    g.fillRect(x * px, y * px, px, px)
  }))
  write(`${file}.png`, canvas.toBuffer('image/png'))
}
const rects = BANG.flatMap((row, y) => [...row].flatMap((c, x) => (COLORS[c] ? [`<path fill="${COLORS[c]}" d="M${x} ${y}h1v1h-1z"/>`] : [])))
write('extension/icons/bang.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 8" shape-rendering="crispEdges">${rects.join('')}</svg>\n`)

console.log(`${codes.length} languages, fonts ${(total / 1024).toFixed(0)} KB in all`)
