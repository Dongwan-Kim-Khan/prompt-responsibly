import { advance, extend, formatTime, MIN, pickLang, streak, today } from './core.js'
import { notify } from './notify.js'
import { STRINGS } from './strings.js'

export const register = (on, options) => {
  const { language = 'auto', every = '60' } = options
  const config = {
    everyMs: Number(every) * MIN,
    stepMs: 10 * MIN, // the most a wait for an answer, or for the next prompt, counts for
    breakMs: 15 * MIN,
  }
  let isAnswering = false

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'playtime',
      description: 'How long you have been at it. `/playtime test` shows the notice',
    })
    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    const entered = await next(e) // never hold up the prompt
    if (e.isMeta || !(await isPerson($, e.origin.kind))) return entered
    isAnswering = true
    const due = await clock($, (state, now) => advance(state, now, config))
    if (due) await show($, due, await languageOf($, language))
    return entered
  })

  // Waiting for an answer is use too, but only for a prompt the person sent: a loop running overnight is not.
  on('turn.complete', async ($, e, next) => {
    if (isAnswering && !e.agentId) {
      isAnswering = false
      await clock($, (state, now) => ({ state: extend(state, now, config) }))
    }
    return next(e)
  })

  on('command.run', { command: 'playtime' }, async ($, e) => {
    const lang = await languageOf($, language)
    if (e.args.trim() === 'test') {
      await show($, config.everyMs, lang)
      return {}
    }
    const words = STRINGS[lang]
    const [state, now] = [await $.store.get('clock'), await $.clock.now()]
    const active = streak(state, now, config)
    return {
      text: [
        `${words.now} ${formatTime(active, lang)}`,
        words.today.replace('{t}', formatTime(today(state, now), lang)),
        words.next.replace('{t}', formatTime(config.everyMs - (active % config.everyMs), lang)),
      ].join(' · '),
      isTextDisplayOnly: true,
    }
  })
}

/** Someone at a keyboard: not a schedule, a notification, another session, or a script running `claude -p`. */
async function isPerson($, kind) {
  if (kind === 'sdk') return (await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'sdk-cli'
  return kind === 'composer' || kind === 'bridge'
}

/** All sessions share one clock: read, change and write until no other session wrote in between. */
async function clock($, step) {
  for (let tries = 0; tries < 5; tries++) {
    const { value, version } = await $.store.get('clock', { isVersioned: true })
    const { state, due } = step(value, await $.clock.now())
    const { isSet } = await $.store.set('clock', state, { ifVersion: version })
    if (isSet) return due
  }
}

async function languageOf($, chosen) {
  if (STRINGS[chosen]) return chosen
  const env = (await $.env.get('LC_ALL')) || (await $.env.get('LANG'))
  return pickLang(env || new Intl.DateTimeFormat().resolvedOptions().locale, Object.keys(STRINGS))
}

/** A toast where Claude Code draws the screen. Apps that run it inside, like T3 Code, get a system notification. */
async function show($, ms, lang) {
  const { elapsed, warning } = STRINGS[lang]
  const title = elapsed.replace('{t}', formatTime(ms, lang))
  if ((await $.session.surfaces()).length === 0) return notify($, title, warning)
  // One line of text: a line break would show as a broken character.
  $.ui.toast(title + (/^(ja|zh)/.test(lang) ? '。' : '. ') + warning, { timeoutMs: 8000 })
}
