import { formatTime, HOUR, MIN, streak, today } from './core.js'
import { compose, loadSettings, resolveLang, sansFor } from './notice.js'
import { STRINGS } from './strings.js'

const $ = (id) => document.getElementById(id)
const settings = await loadSettings()

const EVERY = [30 * MIN, HOUR, 2 * HOUR]

function options(id, values, label) {
  $(id).replaceChildren(...values.map((v) => new Option(label(v), JSON.stringify(v), false, v === settings[id])))
}

function renderWords() {
  const code = resolveLang(settings.lang)
  const { ui } = STRINGS[code]
  const { documentElement: root, fonts } = document
  root.lang = code.replace('_', '-')
  root.style.setProperty('--sans', sansFor(code))
  root.style.setProperty('--pixel', `'pixel ${code}', var(--sans)`)
  fonts.add(new FontFace(`pixel ${code}`, `url(fonts/${code}.woff2)`))
  for (const node of document.querySelectorAll('[data-ui]')) node.textContent = ui[node.dataset.ui]

  options('lang', ['auto', ...Object.keys(STRINGS)], (v) => STRINGS[v]?.lang ?? ui.auto)
  options('everyMs', EVERY, (v) => formatTime(v, code))
  $('sound').checked = settings.sound
}

async function renderTimes() {
  const code = resolveLang(settings.lang)
  const { ui } = STRINGS[code]
  const { state } = await chrome.storage.local.get('state')
  const now = Date.now()
  const active = streak(state, now)
  const minutes = Math.floor(active / MIN)
  const part = (active % settings.everyMs) / settings.everyMs

  $('clock').textContent = `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`
  $('bar').firstElementChild.style.width = `${part * 100}%`
  $('bar').setAttribute('aria-valuenow', Math.round(part * 100))
  $('bar').setAttribute('aria-label', ui.now)
  $('next').textContent = ui.next.replace('{t}', formatTime(Math.max(MIN, settings.everyMs * (1 - part)), code))
  $('today').textContent = ui.today.replace('{t}', formatTime(today(state, now), code))
}

document.querySelector('form').addEventListener('change', async ({ target }) => {
  settings[target.id] = target.type === 'checkbox' ? target.checked : JSON.parse(target.value)
  await chrome.storage.local.set({ settings })
  renderWords()
  await renderTimes()
})

// Shown on the page behind the popup when that is an AI site, else on a stand-in page.
$('preview').addEventListener('click', async () => {
  const notice = await compose(settings.everyMs, settings)
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  const shown = await chrome.tabs.sendMessage(tab.id, { type: 'show', notice }).catch(() => false)
  if (!shown) await chrome.tabs.create({ url: 'demo.html' })
  window.close()
})

chrome.storage.onChanged.addListener((changes) => { if (changes.state) renderTimes() })
renderWords()
await renderTimes()
