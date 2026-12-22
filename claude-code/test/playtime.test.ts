import { expect, mock, test } from 'claude-code/testing'

const MIN = 60_000
const HOUR = 60 * MIN

/** Stands in for the engine: a clock the test moves, a store, and lists of what was shown and run. */
function engine(on, { surfaces = ['terminal'], env = {}, platform = 'windows' } = {}) {
  const toasts: string[] = []
  const runs: { argv: readonly string[]; env: Record<string, string> }[] = []
  const clock = mock.clock(on, { now: new Date(2026, 11, 22, 9, 0).getTime() })
  mock.store(on)
  mock.env(on, env)
  on('session.surfaces', () => ({ value: surfaces }))
  on('session.info', () => ({ value: { transcriptPath: '', platform } }))
  on('process.hookEnv', () => ({ value: { CLAUDE_PLUGIN_ROOT: '/plugin' } }))
  on('process.run', (_, e) => { runs.push({ argv: e.argv, env: e.init?.env ?? {} }); return { value: { exitCode: 0, stdout: '', stderr: '' } } })
  on('ui.toast', (_, e) => { toasts.push(e.text); return { value: undefined } })
  on('command.register', () => ({ value: { command: 'playtime' } }))
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  return { toasts, runs, clock }
}

const ask = ($, kind = 'composer') => $.prompt.submit({ text: 'one more', wait: false, origin: { kind } })
const answer = ($) => $.turn.complete({ answer: 'done', durationMs: 1, isAborted: false, turnId: 't', reason: 'answer' })

/** A prompt every five minutes, for `ms`. */
async function use($, clock, ms, kind?) {
  for (let t = 0; t < ms; t += 5 * MIN) {
    await ask($, kind)
    await clock.advance(5 * MIN)
  }
}

test('each hour of prompts brings one toast', { options: { language: 'ko' } }, async ($, on) => {
  const { toasts, runs, clock } = engine(on)
  await use($, clock, HOUR)
  expect(toasts).toEqual([])
  await use($, clock, 5 * HOUR)
  const rest = '과도한 AI 이용은 정상적인 일상생활에 지장을 줄 수 있습니다'
  expect(toasts).toEqual([1, 2, 3, 4, 5].map((h) => `AI를 이용한 지 ${h}시간이 지났습니다. ${rest}`))
  expect(runs).toEqual([])
})

test('an app that draws no toasts gets a system notification', { options: { language: 'ko' } }, async ($, on) => {
  const { toasts, runs, clock } = engine(on, { surfaces: [], env: { CLAUDE_CODE_ENTRYPOINT: 't3-code' } })
  await use($, clock, HOUR, 'sdk')
  await ask($, 'sdk')
  expect(toasts).toEqual([])
  expect(runs.length).toBe(1)
  expect(runs[0].argv[0]).toBe('powershell.exe')
  expect(runs[0].env.PR_TITLE).toBe('AI를 이용한 지 1시간이 지났습니다')
  expect(runs[0].env.PR_BODY).toBe('과도한 AI 이용은 정상적인 일상생활에 지장을 줄 수 있습니다')
  expect(runs[0].env.PR_ICON).toBe('/plugin/.claude-plugin/icon.png')
})

for (const [platform, program] of [['macos', 'osascript'], ['linux', 'notify-send'], ['wsl', 'powershell.exe']] as const) {
  test(`on ${platform} that is ${program}`, { options: { language: 'en' } }, async ($, on) => {
    const { runs } = engine(on, { surfaces: [], platform })
    await $.command.run({ command: 'playtime', args: 'test' })
    expect(runs.length).toBe(1)
    expect(runs[0].argv[0]).toBe(program)
    if (platform !== 'wsl') expect(runs[0].argv.slice(-2)).toEqual(["You've been using AI for 1 hour", 'Excessive AI use may interfere with normal daily life'])
  })
}

test('a loop running overnight is not use, nor is a script', { options: { language: 'en' } }, async ($, on) => {
  const { toasts, clock } = engine(on, { env: { CLAUDE_CODE_ENTRYPOINT: 'sdk-cli' } })
  await use($, clock, 4 * HOUR, 'scheduled-trigger')
  await use($, clock, 4 * HOUR, 'sdk')
  await ask($)
  expect(toasts).toEqual([])
})

test('waiting for a long answer is no break, but counts for ten minutes at most', { options: { language: 'en' } }, async ($, on) => {
  const { toasts, clock } = engine(on)
  await use($, clock, HOUR)
  await ask($)
  await clock.advance(40 * MIN)
  await answer($)
  await clock.advance(MIN)
  const { text } = await $.command.run({ command: 'playtime', args: '' })
  expect(text).toBe('Current streak 1 hour 10 minutes · Today 1 hour 10 minutes · Next reminder in 50 minutes')
  await ask($)
  expect(toasts.length).toBe(1)
})

test('a break starts the count over, without a word', { options: { language: 'en' } }, async ($, on) => {
  const { toasts, clock } = engine(on)
  await use($, clock, HOUR)
  await ask($)
  await answer($)
  await clock.advance(15 * MIN)
  await use($, clock, HOUR)
  expect(toasts.length).toBe(1)
  await ask($)
  expect(toasts.length).toBe(2)
  expect(toasts[1]).toMatch(/for 1 hour\./)
})

test('auto follows the system language', async ($, on) => {
  const { toasts, clock } = engine(on, { env: { LANG: 'ja_JP.UTF-8' } })
  await use($, clock, HOUR)
  await ask($)
  expect(toasts).toEqual(['AIを使い始めて1時間が経過しました。AIの使いすぎは日常生活に支障をきたすおそれがあります'])
})
