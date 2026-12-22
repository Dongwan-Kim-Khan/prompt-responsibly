// Settings, and turning a length of time into words and a font in the person's language.
import { DEFAULTS, formatTime, pickLang } from './core.js'
import { STRINGS } from './strings.js'

export const SETTINGS = { lang: 'auto', everyMs: DEFAULTS.everyMs, sound: false }

// Named per language, or a Korean system would draw Vietnamese and Chinese with its own font.
const SANS = {
  ko: "'Pretendard', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
  ja: "'Hiragino Sans', 'Yu Gothic UI', 'Meiryo', sans-serif",
  zh_CN: "'PingFang SC', 'Microsoft YaHei UI', 'Microsoft YaHei', sans-serif",
  zh_TW: "'PingFang TC', 'Microsoft JhengHei UI', 'Microsoft JhengHei', sans-serif",
}
export const sansFor = (code) => SANS[code] ?? "'Segoe UI', -apple-system, 'Helvetica Neue', Roboto, sans-serif"

export const resolveLang = (lang) => (STRINGS[lang] ? lang : pickLang(chrome.i18n.getUILanguage(), Object.keys(STRINGS)))

export async function loadSettings() {
  const { settings } = await chrome.storage.local.get('settings')
  return { ...SETTINGS, ...settings }
}

export async function compose(ms, { lang, sound }) {
  const code = resolveLang(lang)
  const bytes = new Uint8Array(await (await fetch(chrome.runtime.getURL(`fonts/${code}.woff2`))).arrayBuffer())
  return {
    sound,
    lang: code.replace('_', '-'),
    title: STRINGS[code].elapsed.replace('{t}', formatTime(ms, code)),
    body: STRINGS[code].warning,
    sans: sansFor(code),
    font: btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join('')),
  }
}
