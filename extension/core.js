// Time keeping only: no browser and no Claude Code API in here.
// The browser extension and the Claude Code plugin both run on this file.

export const MIN = 60_000
export const HOUR = 60 * MIN

export const DEFAULTS = {
  everyMs: HOUR, // speak up each time this much use piles up
  breakMs: 10 * MIN, // away this long counts as a break and starts a new streak
  stepMs: 30_000, // the most one tick may add, so sleep and idle time are not counted
}

export const EMPTY = { activeMs: 0, warnedMs: 0, lastAt: 0, day: '', dayMs: 0 }

/** Counts the time since the last tick, up to `stepMs`. */
export function extend(state, now, config, day = localDay(now)) {
  const { stepMs } = { ...DEFAULTS, ...config }
  const s = { ...EMPTY, ...state }
  if (s.day !== day) {
    s.day = day
    s.dayMs = 0
  }
  const add = s.lastAt ? Math.min(Math.max(now - s.lastAt, 0), stepMs) : 0
  s.activeMs += add
  s.dayMs += add
  s.lastAt = now
  return s
}

/**
 * The person did something at `now`. Returns the next state, and in `due` how long a streak to
 * tell them about: "1 hour" when the first hour is full, 0 when there is nothing to say.
 */
export function advance(state, now, config, day) {
  const c = { ...DEFAULTS, ...config }
  const before = { ...EMPTY, ...state }
  if (before.lastAt && now - before.lastAt >= c.breakMs) Object.assign(before, { activeMs: 0, warnedMs: 0, lastAt: 0 })

  const s = extend(before, now, c, day)
  const due = Math.floor(s.activeMs / c.everyMs) * c.everyMs
  if (due <= s.warnedMs) return { state: s, due: 0 }
  s.warnedMs = due
  return { state: s, due }
}

/** The streak as of `now`: a streak whose break has already happened reads as zero. */
export function streak(state, now, config) {
  const { breakMs } = { ...DEFAULTS, ...config }
  return state?.lastAt && now - state.lastAt < breakMs ? state.activeMs : 0
}

/** Time used today, as of `now`. */
export function today(state, now) {
  return state?.day === localDay(now) ? state.dayMs : 0
}

export function localDay(now) {
  const d = new Date(now)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

/** "3 hours", "1시간 30분", "3 часа": Intl knows every language's plurals. */
export function formatTime(ms, lang) {
  const total = Math.max(0, Math.round(ms / MIN))
  const h = Math.floor(total / 60)
  const m = total % 60
  const unit = (n, u) =>
    new Intl.NumberFormat(lang.replace('_', '-'), { style: 'unit', unit: u, unitDisplay: 'long' }).format(n)
  const text = [h > 0 && unit(h, 'hour'), (m > 0 || h === 0) && unit(m, 'minute')].filter(Boolean).join(' ')
  return /^(ja|zh)/.test(lang) ? text.replace(/\s/g, '') : text // no spaces inside a sentence there
}

/** Picks one of `available` ("ko", "zh_TW", ...) for a browser or OS tag ("ko-KR", "zh-Hant-HK", ...). */
export function pickLang(tag, available) {
  const t = String(tag || 'en').replace(/_/g, '-').toLowerCase()
  if (t.startsWith('zh')) return /hant|-tw|-hk|-mo/.test(t) ? 'zh_TW' : 'zh_CN'
  const exact = available.find((a) => a.toLowerCase().replace('_', '-') === t)
  return exact ?? available.find((a) => a.toLowerCase().split('_')[0] === t.split(/[-.]/)[0]) ?? 'en'
}
