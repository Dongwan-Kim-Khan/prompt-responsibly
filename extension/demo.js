// A stand-in chat to preview the notice on: demo.html?lang=ja&hours=2
import { HOUR } from './core.js'
import { compose, loadSettings } from './notice.js'

const ask = new URLSearchParams(location.search)
const settings = await loadSettings()
const ms = ask.has('hours') ? Number(ask.get('hours')) * HOUR : settings.everyMs
const notice = await compose(ms, { ...settings, lang: ask.get('lang') ?? settings.lang })

const show = () => globalThis.promptResponsibly.show(notice)
show()
document.querySelector('.ask').addEventListener('click', show)
