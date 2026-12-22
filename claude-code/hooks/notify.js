// A notification from the operating system, sent with what each one already has. The words go in as
// variables or arguments, never as code.

// Windows shows a notification only for a program it knows, so this one goes out under PowerShell's name.
const WINDOWS = String.raw`
$manager = [Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime]
$xml = $manager::GetTemplateContent('ToastImageAndText02')
$xml.GetElementsByTagName('image').Item(0).SetAttribute('src', $env:PR_ICON)
$text = $xml.GetElementsByTagName('text')
$text.Item(0).InnerText = $env:PR_TITLE
$text.Item(1).InnerText = $env:PR_BODY
$xml.DocumentElement.AppendChild($xml.CreateElement('audio')).SetAttribute('silent', 'true')
$toast = [Windows.UI.Notifications.ToastNotification]::new($xml)
$toast.Tag = 'playtime' # a new one takes the old one's place in the notification centre
$manager::CreateToastNotifier('{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\WindowsPowerShell\v1.0\powershell.exe').Show($toast)`

const MAC = ['on run words', 'display notification (item 2 of words) with title (item 1 of words)', 'end run']

export async function notify($, title, body) {
  const { platform } = await $.session.info()
  const icon = `${(await $.process.hookEnv()).CLAUDE_PLUGIN_ROOT}/.claude-plugin/icon.png`
  const windows = ['powershell.exe', '-NoProfile', '-NonInteractive', '-Command', WINDOWS]
  const command = {
    windows,
    wsl: windows,
    macos: ['osascript', ...MAC.flatMap((line) => ['-e', line]), title, body],
    linux: ['notify-send', '-i', icon, title, body],
  }[platform]
  // WSLENV hands the three over from WSL to Windows, the path in Windows' spelling.
  const env = { PR_TITLE: title, PR_BODY: body, PR_ICON: icon, WSLENV: 'PR_TITLE:PR_BODY:PR_ICON/p' }
  if (!command) return
  const { exitCode, stderr } = await $.process.run(command, { env })
  if (exitCode) $.ui.log(`no notification: ${stderr}`, { to: 'debug' })
}
