import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { advance, EMPTY, formatTime, HOUR, MIN, pickLang, streak } from '../extension/core.js'

const T0 = new Date(2026, 11, 22, 13, 0).getTime()

/** Ticks every 10 s for `ms`, collecting the lengths announced, in minutes. */
function use(state, from, ms, config) {
  const told = []
  let now = from
  for (; now <= from + ms; now += 10_000) {
    const r = advance(state, now, config)
    state = r.state
    if (r.due) told.push(r.due / MIN)
  }
  return { state, told, now: now - 10_000 }
}

test('speaks up once per hour', () => {
  assert.deepEqual(use(EMPTY, T0, 5 * HOUR).told, [60, 120, 180, 240, 300])
})

test('nothing shows before the first hour', () => {
  assert.deepEqual(use(EMPTY, T0, HOUR - 10_000).told, [])
})

test('a ten minute break quietly starts a new streak', () => {
  const played = use(EMPTY, T0, 2 * HOUR)
  const back = advance(played.state, played.now + 10 * MIN)
  assert.equal(back.due, 0)
  assert.equal(back.state.activeMs, 0)
  assert.equal(back.state.dayMs, 2 * HOUR, 'the day total survives the break')
  assert.deepEqual(use(back.state, played.now + 10 * MIN, HOUR).told, [60])
})

test('a short absence neither counts as use nor resets the streak', () => {
  const played = use(EMPTY, T0, 30 * MIN)
  const { state, due } = advance(played.state, played.now + 5 * MIN)
  assert.equal(due, 0)
  assert.equal(state.activeMs, 30 * MIN + 30_000)
})

test('two tabs ticking at once do not count double', () => {
  let state = EMPTY
  for (let now = T0; now <= T0 + HOUR / 2; now += 5_000) state = advance(state, now).state
  assert.equal(state.activeMs, HOUR / 2)
})

test('changing the interval mid-streak neither repeats nor swallows a notice', () => {
  const at95 = use(EMPTY, T0, 95 * MIN, { everyMs: HOUR / 2 })
  assert.deepEqual(at95.told, [30, 60, 90])
  assert.deepEqual(use(at95.state, at95.now, 30 * MIN, { everyMs: HOUR }).told, [120])
})

test('the day total starts over at midnight, the streak does not', () => {
  const night = new Date(2026, 11, 22, 23, 30).getTime()
  const { state } = use(EMPTY, night, HOUR)
  assert.equal(state.activeMs, HOUR)
  assert.ok(state.dayMs <= 30 * MIN + 10_000)
})

test('a clock set backwards is ignored', () => {
  const played = use(EMPTY, T0, 10 * MIN)
  const { state, due } = advance(played.state, T0 - HOUR)
  assert.equal(due, 0)
  assert.equal(state.activeMs, 10 * MIN)
})

test('a finished streak reads as zero in the popup', () => {
  const played = use(EMPTY, T0, 50 * MIN)
  assert.equal(streak(played.state, played.now + MIN), 50 * MIN)
  assert.equal(streak(played.state, played.now + 10 * MIN), 0)
})

test('times are written the way each language writes them', () => {
  assert.equal(formatTime(HOUR, 'ko'), '1시간')
  assert.equal(formatTime(90 * MIN, 'ko'), '1시간 30분')
  assert.equal(formatTime(HOUR, 'en'), '1 hour')
  assert.equal(formatTime(3 * HOUR, 'en'), '3 hours')
  assert.equal(formatTime(3 * HOUR, 'ru'), '3 часа')
  assert.equal(formatTime(5 * HOUR, 'ru'), '5 часов')
  assert.equal(formatTime(90 * MIN, 'ja'), '1時間30分')
  assert.equal(formatTime(3 * HOUR, 'zh_TW'), '3小時')
  assert.equal(formatTime(0, 'en'), '0 minutes')
})

test('language tags find the closest translation', () => {
  const all = ['en', 'ko', 'pt_BR', 'zh_CN', 'zh_TW']
  for (const [tag, want] of [['ko-KR', 'ko'], ['pt-PT', 'pt_BR'], ['zh', 'zh_CN'], ['zh-HK', 'zh_TW'], ['zh-Hant', 'zh_TW'], ['ko_KR.UTF-8', 'ko'], ['sv', 'en'], ['', 'en'], [undefined, 'en']])
    assert.equal(pickLang(tag, all), want, String(tag))
})

test('every locale has the same keys as English, and keeps {t} where English has it', () => {
  const dir = new URL('../locales/', import.meta.url)
  const read = (f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8'))
  const flat = (o) => Object.fromEntries(Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? Object.entries(v).map(([a, b]) => [`${k}.${a}`, b]) : [[k, v]])))
  const en = flat(read('en.json'))
  for (const f of readdirSync(dir)) {
    const loc = flat(read(f))
    assert.deepEqual(Object.keys(loc), Object.keys(en), f)
    for (const k in en) {
      assert.ok(loc[k].trim(), `${f} ${k} is empty`)
      assert.equal(loc[k].includes('{t}'), en[k].includes('{t}'), `${f} ${k}`)
    }
    assert.ok(loc.desc.length <= 132, `${f}: the store cuts descriptions at 132 characters`)
  }
})
