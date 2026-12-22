# Prompt Responsibly

[English](README.md) · **한국어**

> **과도한 게임이용은 정상적인 일상생활에 지장을 줄 수 있습니다**

게임하다 보면 1시간마다 뜨는 그 알림, 이제 AI를 오래 써도 떠요.

![AI와 채팅하는 화면 오른쪽 위에 "AI를 이용한 지 1시간이 지났습니다. 과도한 AI 이용은 정상적인 일상생활에 지장을 줄 수 있습니다"라는 픽셀 알림이 떴다가 사라지는 모습](docs/demo-ko.gif)

1시간 이어 쓸 때마다 작은 알림 하나, 그게 다예요. 입력이나 클릭을 막지 않고, 잠시 뒤 알아서 사라져요. 14개 언어로 나와요.

## 브라우저 확장

크롬용이에요. 엣지, 브레이브, 웨일 같은 크로미움 브라우저에서도 될 텐데 직접 확인하진 않았어요.

1. [ZIP을 내려받아](https://github.com/Dongwan-Kim-Khan/prompt-responsibly/archive/refs/heads/main.zip) 계속 둘 폴더에 압축을 풀어요.
2. `chrome://extensions`를 열고 **개발자 모드**를 켜요. 끄면 확장도 같이 꺼지니 켠 채로 두세요.
3. **압축해제된 확장 프로그램 로드**를 누르고 `extension` 폴더를 골라요.
4. 이미 열어 둔 AI 탭은 새로고침해요.

툴바 아이콘을 누르면 이어 쓴 시간이 나오고, 언어와 알림 간격을 바꿀 수 있어요. 알림을 바로 보고 싶으면 거기서 **미리 보기**를 누르세요.

<img src="docs/popup-ko.png" width="300" alt="확장 팝업. 연속 이용 2:15, 다음 알림까지 45분, 오늘 4시간 27분. 그 아래에 언어, 알림 간격, 효과음 설정과 미리 보기 버튼이 있어요.">

되는 곳: Claude, ChatGPT, Gemini, AI Studio, NotebookLM, Perplexity, Copilot, Grok, DeepSeek, Mistral, Qwen, Kimi, Genspark, Manus, Poe, Character.AI, 뤼튼, v0, Bolt, Lovable. 데스크톱 앱과 폰 앱에서는 안 떠요.

## Claude Code 플러그인

터미널에 한 줄이면 돼요. Claude Code 2.1.275 이상이 필요해요.

```
claude plugin install prompt-responsibly --marketplace Dongwan-Kim-Khan/prompt-responsibly
```

설치하고 나서 새로 여는 세션부터 떠요. 거기서 `/playtime test`를 치면 알림이 바로 뜨고, `/playtime`은 얼마나 이어 썼는지 알려 줘요.

터미널에서는 구석에 작은 상자로 떠요.

<img src="docs/terminal-ko.png" width="384" alt="Claude Code 터미널 구석에 뜬 작은 상자. AI를 이용한 지 1시간이 지났습니다. 과도한 AI 이용은 정상적인 일상생활에 지장을 줄 수 있습니다">

T3 Code처럼 Claude Code를 안에서 돌리는 앱에서도 돼요. 이런 앱은 플러그인 알림을 그려 주지 않아서, 대신 시스템 알림으로 떠요.

<img src="docs/notification-ko.png" width="364" alt="같은 내용의 윈도우 알림. 맨 위에 Windows PowerShell이라고 적혀 있어요.">

윈도우에서는 알림을 보내는 프로그램인 Windows PowerShell의 이름이 위에 붙어요. 맥과 리눅스 알림은 아직 직접 확인하지 못했어요. T3 Code에서는 Claude 스레드에서 쓴 시간만 재요.

[옵션과 자세한 설명(영어)](claude-code/README.md)

## 시간은 이렇게 재요

- **브라우저:** AI 탭이 맨 앞에 있고 3분 안에 마우스나 키보드를 건드렸을 때만 시간이 가요. 10분 자리를 비우면 쉰 걸로 치고 처음부터 다시 재요. 탭을 여러 개 열어도 시계는 하나예요.
- **Claude Code:** 답을 기다리는 시간과 다음 프롬프트를 보내기까지의 시간을 재요. 한 번에 최대 10분까지만요. 15분 비우면 쉰 걸로 쳐요. 밤새 혼자 돈 에이전트나 스크립트로 돌린 `claude -p`는 시간에 안 넣어요.

브라우저와 Claude Code는 시간을 따로 재요.

## 언어

브라우저나 시스템 언어를 따라가고, 설정에서 바꿀 수도 있어요.

<img src="docs/languages.png" width="814" alt="같은 알림을 14개 언어로 모은 그림. 한국어, 영어, 프랑스어, 일본어, 러시아어, 중국어 간체, 이탈리아어, 중국어 번체, 베트남어, 스페인어, 인도네시아어, 독일어, 튀르키예어, 브라질 포르투갈어.">

번역은 AI로 썼고 원어민 검수는 못 받았어요. 어색한 문장이 있으면 이슈나 PR로 알려 주세요. 새 언어는 이렇게 추가해요.

1. `locales/en.json`을 `locales/<언어 코드>.json`으로 복사해서 번역해요.
2. `npm install`, `npm run build`, `npm test`를 차례로 돌려요.
3. `extension` 폴더를 브라우저에 올리고 팝업에서 **미리 보기**를 눌러 확인해요.

## 개인정보

아무것도 밖으로 안 나가요. 확장은 페이지 내용을 읽지 않고, 확장도 플러그인도 프롬프트를 읽지 않아요. 저장하는 건 이어 쓴 시간, 오늘 합계, 설정뿐이에요. 확장 세부정보에 위 사이트들의 데이터를 읽고 변경하는 권한이 보일 텐데, 페이지 위에 알림을 그리려면 필요해서 그래요.

## 라이선스

코드는 [MIT](LICENSE)예요. 글꼴은 [Fusion Pixel](https://github.com/TakWolf/fusion-pixel-font)이고 [SIL 오픈 폰트 라이선스](extension/fonts/OFL.txt)를 따라요. 그림과 효과음은 직접 만들었어요.

재미로 만든 거예요. 어떤 게임사나 AI 회사와도 관계가 없어요.
