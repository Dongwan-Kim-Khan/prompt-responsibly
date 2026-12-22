# Prompt Responsibly for Claude Code

Online games in Korea tell you once an hour how long you have been playing. This plugin does the same for Claude Code, in 14 languages:

> You've been using AI for 1 hour. Excessive AI use may interfere with normal daily life

In the terminal it is a small box in the corner. In an app that runs Claude Code inside, such as T3 Code, it is a system notification. Either way it blocks nothing and goes away by itself.

## Install

In a terminal, with Claude Code 2.1.275 or later:

```
claude plugin install prompt-responsibly --marketplace Dongwan-Kim-Khan/prompt-responsibly
```

Or at the prompt of a session you have open:

```
/plugin install prompt-responsibly --marketplace Dongwan-Kim-Khan/prompt-responsibly
```

Then open a new session and type `/playtime test` to see the notice.

## What counts

All your open sessions share one clock. It counts the wait for each answer and the time until your next prompt, at most 10 minutes apiece. After 15 minutes away it starts over. An agent left running overnight does not add up, and a script running `claude -p` does not count at all.

`/playtime` shows your streak, today's total and the time to the next notice.

## Options

| Option | Choices | Default |
| --- | --- | --- |
| `language` | `auto`, `ko`, `en`, `ja`, `zh_CN`, `zh_TW`, `es`, `fr`, `de`, `pt_BR`, `it`, `ru`, `vi`, `id`, `tr` | `auto`, your system's language |
| `every` | `30`, `60` or `120` minutes | `60` |

To change one, run this in a terminal and open a new session:

```
claude plugin install prompt-responsibly@prompt-responsibly --config every=30
```

## System notifications

The plugin sends them with a program your system already has: PowerShell on Windows, `osascript` on Mac, `notify-send` on Linux. Windows writes that program's name, Windows PowerShell, at the top. Mac and Linux are untested.

## Privacy

Nothing leaves your computer. The plugin stores the times and nothing else, and it does not read your prompts.
