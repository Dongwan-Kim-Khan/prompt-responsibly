# Prompt Responsibly

**English** · [한국어](README.ko.md)

Play an online game in Korea and once an hour it tells you, because the law says so:

> **과도한 게임이용은 정상적인 일상생활에 지장을 줄 수 있습니다**<br>
> Excessive gaming may interfere with normal daily life

Now AI does it too.

![A pixel notice slides into the corner of a chat page and leaves again: "You've been using AI for 1 hour. Excessive AI use may interfere with normal daily life"](docs/demo.gif)

One small notice for every hour in a row, and that is all. It blocks nothing and goes away by itself. It speaks 14 languages.

## Browser extension

For Chrome. Edge, Brave, Whale and other Chromium browsers should run it too, but that is untested.

1. [Download the ZIP](https://github.com/Dongwan-Kim-Khan/prompt-responsibly/archive/refs/heads/main.zip) and unzip it somewhere it can stay.
2. Open `chrome://extensions` and turn on **Developer mode**. Leave it on: without it Chrome switches the extension off.
3. Click **Load unpacked** and pick the `extension` folder.
4. Reload the AI tabs you already have open.

Click the toolbar icon to see your streak or to change the language and the interval. **Preview** shows the notice right away.

<img src="docs/popup.png" width="300" alt="The extension's popup: current streak 1:36, next reminder in 24 minutes, today 3 hours 48 minutes. Below are settings for language, interval and sound, and a preview button.">

Works on Claude, ChatGPT, Gemini, AI Studio, NotebookLM, Perplexity, Copilot, Grok, DeepSeek, Mistral, Qwen, Kimi, Genspark, Manus, Poe, Character.AI, Wrtn, v0, Bolt and Lovable. Desktop and phone apps are out of its reach.

## Claude Code plugin

One line in a terminal, with Claude Code 2.1.275 or later:

```
claude plugin install prompt-responsibly --marketplace Dongwan-Kim-Khan/prompt-responsibly
```

It runs from the next session you open. Type `/playtime test` there to see the notice right away, or `/playtime` for your streak.

In the terminal it is a small box in the corner.

<img src="docs/terminal.png" width="374" alt="A small box in the corner of the Claude Code terminal: You've been using AI for 1 hour. Excessive AI use may interfere with normal daily life">

It also works in apps that run Claude Code inside, such as T3 Code. They do not draw plugin notices, so there it comes as a system notification.

<img src="docs/notification.png" width="364" alt="The same words in a Windows notification, with Windows PowerShell written at the top.">

On Windows the notification carries the name of the program that sends it, Windows PowerShell. Notifications on Mac and Linux are untested. In T3 Code only Claude threads count.

[Options and details](claude-code/README.md)

## What counts

- **In the browser:** an AI tab is in front, and you touched the mouse or keyboard in the last 3 minutes. 10 minutes away is a break and starts the count over. All tabs share one clock.
- **In Claude Code:** the wait for each answer and the time until your next prompt, up to 10 minutes apiece. 15 minutes away is a break. An agent working through the night does not count, and neither does a script running `claude -p`.

The browser and Claude Code each keep their own clock.

## Languages

The notice follows your browser or system language, and you can pick another in the settings.

<img src="docs/languages.png" width="814" alt="The same notice in 14 languages: Korean, English, French, Japanese, Russian, Simplified Chinese, Italian, Traditional Chinese, Vietnamese, Spanish, Indonesian, German, Turkish and Brazilian Portuguese.">

The translations were written with AI and no native speaker has checked them. If a line sounds off, please open an issue or a pull request. To add a language:

1. Copy `locales/en.json` to `locales/<code>.json` and translate it.
2. Run `npm install`, `npm run build` and `npm test`.
3. To see it, load the `extension` folder and press **Preview** in the popup.

## Privacy

Nothing leaves your computer. The extension never reads what is on the page, and neither part reads your prompts. All they store is your streak, today's total and your settings. Chrome lists a permission to "read and change your data" on the sites above, because drawing on a page takes it.

## License

The code is [MIT](LICENSE). The font is [Fusion Pixel](https://github.com/TakWolf/fusion-pixel-font), under the [SIL Open Font License](extension/fonts/OFL.txt). The art and the sound were made for this project.

Made for fun. It has no ties to any game studio or AI company.
