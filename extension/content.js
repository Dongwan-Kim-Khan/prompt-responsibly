// Runs on AI sites. Tells the background "still here" while the person really is, and draws what comes back.
// It never reads the page: only whether the tab is in front and whether there was recent input.
{
  const TICK_MS = 10_000
  const AWAY_MS = 3 * 60_000 // reading a long answer without touching anything still counts, up to this
  let lastInput = Date.now()

  for (const type of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'])
    addEventListener(type, () => { lastInput = Date.now() }, { capture: true, passive: true })

  const tick = async () => {
    if (!chrome.runtime?.id) return clearInterval(timer) // the extension was updated or removed under us
    if (document.visibilityState !== 'visible' || !document.hasFocus() || Date.now() - lastInput > AWAY_MS) return
    const notice = await chrome.runtime.sendMessage({ type: 'tick' }).catch(() => null)
    if (notice) globalThis.promptResponsibly.show(notice)
  }

  const timer = setInterval(tick, TICK_MS)
  addEventListener('focus', () => { lastInput = Date.now(); tick() })
  tick()

  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (msg.type !== 'show') return
    globalThis.promptResponsibly.show(msg.notice)
    reply(true)
  })
}
