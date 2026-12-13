# Clarinet Practice (가칭)

경제적 이유로 개인 레슨을 받기 어려운 학생이 혼자 클라리넷을 연습할 때, 운지와 음정에 대한 즉각적인 피드백을 받도록 돕는 크롬 웹페이지.

- 최종 형태: 클라리넷 모형의 **키마다 구리 테이프 터치 패드**를 붙이고, 터치 칩 MPR121 2개가 읽어 Raspberry Pi Pico가 USB(Web Serial)로 보낸다. 마이크로 음정을 분석한다. 모형은 3D 프린팅, 윗관·아랫관은 반으로 갈라 출력.
- 운지표는 이전 데모(세진 작성)의 것을 그대로 쓴다. 앱은 이번에 새로 만든다.
- 연습은 두 가지: **운지 연습**(소리 없이 손가락 조합만), **음정 연주 연습**(실제로 불고 운지 + 음정 판정).
- 하드웨어가 완성되기 전에는 키보드로 운지를 흉내 낸다. 그래서 앱은 하드웨어 없이 개발하고 테스트할 수 있어야 한다.
- 학생들이 실제로 써본 데이터를 숫자로 수집해 분석하는 것이 목표 중 하나다.
- 세부 명세는 `SPEC.md`를 먼저 읽는다. 이 파일과 충돌하면 사용자에게 물어본다.

## 반드시 지킬 규칙

1. **입력 추상화**: 앱의 나머지 부분은 "어느 구멍이 덮였는지"라는 이벤트만 받는다. 입력 출처(키보드, Web Serial 센서)는 어댑터로 분리하고, 출처를 바꿔도 다른 모듈은 수정하지 않는다.
2. **모듈 분리**: 입력 / 오디오 분석 / 피드백 판정 / 기록 저장 / UI / 다국어 문구를 서로 import 하는 방향이 단순하도록 나눈다. 피드백 모듈은 나중에 AI 기반으로 교체될 수 있다.
3. **외부 의존 금지**: CDN, 해외 폰트, 외부 API 호출을 쓰지 않는다. 중국에서 VPN 없이 열려야 한다. 라이브러리가 필요하면 프로젝트 안에 포함하고, 사용 전에 사용자에게 먼저 묻는다. 현재는 프레임워크 없는 바닐라 JS(ES modules)로 간다.
4. **음성·영상 저장 금지** (이전 데모의 카메라·손 인식 모드는 가져오지 않는다): 마이크 소리는 브라우저 안에서 분석만 하고 숫자만 남긴다. 카메라는 쓰지 않는다.
5. **개인정보 최소화**: 이름, 학교, 연락처를 저장하지 않는다. 기록에는 익명 코드(`anon_code`)만 남긴다.
6. **크롬 기준**: Chrome(맥북)에서 동작하면 된다. Web Serial과 마이크는 `localhost` 또는 https에서만 동작하므로, 개발은 로컬 서버로 연다. (`file://`로 열지 않는다.)
7. **다국어**: 화면 문구는 코드에 직접 쓰지 않고 `src/i18n/`의 ko / en / zh 파일에서 가져온다.
8. **사실대로 표시**: 구현되지 않은 기능을 구현된 것처럼 UI나 문서에 쓰지 않는다. 미구현은 "준비 중"으로 표시한다. 시험 데이터(키보드 입력)와 센서 데이터는 `input_source`로 반드시 구분한다.

## 역할 구분과 작업 방식

- 구조(프로젝트 뼈대, 입력 어댑터, 기록 저장, 다국어 틀, UI 셸)는 사용자(현모)가 잡고 Claude Code가 구현을 돕는다.
- **오디오 분석 모듈(`src/audio/`), 피드백 판정(`src/feedback/`), 운지 표(`fingerings.js`)는 학생(세진)이 직접 작성하는 부분이다.** 이 폴더들은 완성 코드를 한 번에 써주지 말고, 설계를 설명하고, 작은 단위로 같이 작성하고, 작성된 코드를 리뷰하는 방식으로 돕는다. 요청받은 경우에는 구현해도 되지만 짧은 설명 주석을 붙인다.
- 새 코드를 쓰면 무엇을 왜 그렇게 했는지 3~5줄로 설명한다. 학생이 코드를 읽고 설명할 수 있어야 한다.
- 작은 단위로 자주 `git commit` 한다. 커밋 메시지는 무엇을 했는지 알 수 있게 쓴다. 이 기록은 개발 과정의 증거가 된다.
- 한 번에 큰 파일 여러 개를 갈아엎지 않는다. 변경 전에 계획을 짧게 보여준다.
- `main`에 바로 올리지 않는다. 브랜치에서 작업하고 PR로 합친다 (CONTRIBUTING.md). 저장소는 공개이므로 개인정보를 올리지 않는다.

## 폴더 구조 (초안)

```
index.html
CLAUDE.md
SPEC.md
src/
  main.js
  input/        keys.js(24키 정의), inputAdapter.js, boardProtocol.js(신호 줄 형식),
                boardInput.js(신호 줄 → 키 상태), keyboardBoard.js(키보드·마우스 가상 보드), serialInput.js(USB 보드, Web Serial)
  audio/        mic.js, pitch.js            (세진이 작성)
  feedback/     feedback.js, fingerings.js  (세진이 작성, fingerings.js는 이전 데모에서 이식)
  storage/      records.js, csv.js
  ui/           router.js(주소 #/...), keyTestView, fingeringPracticeView, guideView, chartView(운지표), debugView(개발용), clarinetDiagram
  assets/       favicon.svg
  i18n/         index.js, ko.js, en.js, zh.js
firmware/       Pico 펌웨어 (MicroPython main.py — MPR121 2개, test_firmware.py)
hardware/model/ 3D 프린팅 클라리넷 모형 (clarinet.scad 원본, stl/ 출력 파일)
docs/           개발 메모, 테스트 기록, 캡처, hardware.md(부품 안내), test-*.mjs(node 시험)
```

## 실행

```
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000
```
