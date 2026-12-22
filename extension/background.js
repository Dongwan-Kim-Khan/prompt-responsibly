// Keeps the one clock all tabs share.
import { advance, DEFAULTS, HOUR } from './core.js'
import { compose, loadSettings } from './notice.js'

chrome.action.setBadgeBackgroundColor({ color: '#f7d51d' })
chrome.action.setBadgeTextColor({ color: '#04121f' })

async function tick() {
  const [{ state }, settings] = await Promise.all([chrome.storage.local.get('state'), loadSettings()])
  const next = advance(state, Date.now(), settings)
  await chrome.storage.local.set({ state: next.state })
  const hours = Math.floor(next.state.activeMs / HOUR)
  chrome.action.setBadgeText({ text: hours ? `${hours}h` : '' })
  chrome.alarms.create('rested', { when: next.state.lastAt + DEFAULTS.breakMs })
  return next.due ? compose(next.due, settings) : null
}

chrome.alarms.onAlarm.addListener(() => chrome.action.setBadgeText({ text: '' }))

// Ticks from several tabs can land together; one at a time, or an hour could be announced twice.
let queue = Promise.resolve()
chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg.type !== 'tick') return
  queue = queue.then(tick).then(reply, (err) => { console.error(err); reply(null) })
  return true
})
