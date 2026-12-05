# Pico 펌웨어 (MicroPython)

키 24개(센서)를 읽어서, 바뀔 때마다 USB로 `K <16진수>` 한 줄을 보낸다. 웹사이트 디버그 페이지와 앱이 이 줄을 읽는다.

## 설치 (처음 한 번)

1. **MicroPython 올리기**
   - micropython.org → Download → **Raspberry Pi Pico** 의 최신 `.uf2` 파일을 받는다 (Pico W면 Pico W 용).
   - Pico의 **BOOTSEL 버튼을 누른 채로** USB를 맥북에 꽂는다 → `RPI-RP2` 라는 USB 드라이브가 보인다.
   - `.uf2` 파일을 그 드라이브에 끌어다 놓으면 Pico가 저절로 다시 켜진다.
2. **main.py 넣기**
   - Thonny(thonny.org, 무료)를 설치하고 연다.
   - 오른쪽 아래 인터프리터를 **MicroPython (Raspberry Pi Pico)** 로 고른다.
   - 이 폴더의 `main.py` 를 열고 → **파일 → 다른 이름으로 저장 → Raspberry Pi Pico** → 이름 `main.py`.
3. **Thonny를 완전히 닫는다** — USB 포트는 한 프로그램만 쓸 수 있어서, Thonny가 열려 있으면 웹페이지가 연결하지 못한다.
4. USB를 뺐다가 다시 꽂으면 펌웨어가 자동으로 시작된다.

## 확인

1. 웹사이트 **디버그** 페이지 → "USB 보드" → "보드 연결" → 목록에서 Pico 선택
2. "받은 신호 줄"에 `? # clarinet board v1 ready` 와 `K 0` 이 보이면 정상 (2초마다 `K 0` 이 다시 옴)
3. **센서 없이 시험**: 점퍼선으로 **GP7 핀과 GND 핀을 잠깐 이어** 보면 → `K 80` (REG 키 눌림) → 떼면 `K 0`. Pico 보드 LED도 같이 켜졌다 꺼진다.

## 핀 배정

![Pico 핀 위치](pico-pinout.png)

| 채널 | 키 | Pico 핀 | 센서 | 연결 |
|---|---|---|---|---|
| 0~6 | T, L1, L2, L3, R1, R2, R3 | GP0~GP6 | 터치 센서 | OUT → GP핀, VCC → 3V3(OUT), GND → GND |
| 7~22 | REG, A, 왼손 새끼 4, 오른손 새끼 4, S4, S1~S3, B, Eb | GP7~GP22 | 버튼 | 대각선 다리 하나 → GP핀, 다른 하나 → GND |
| 23 | 목 G# (TG#) | **GP26** | 버튼 | 〃 |

채널 순서는 앱 `src/input/keys.js` 와 같다 (시험이 자동으로 확인). 디버그 페이지 점검표의 "채널" 열과 같은 번호.

## 동작

- 5ms 마다 읽고, 같은 값이 20ms(4번) 이어져야 바뀐 것으로 인정 → 버튼을 누를 때 생기는 떨림을 거른다
- 바뀔 때마다 `K <16진수>`, 변화가 없어도 2초마다 현재 상태를 다시 보냄
- 연결 안 된 핀: 터치 채널은 풀다운, 버튼 채널은 풀업이라 "안 눌림(0)"으로 읽힘
- 아무 키나 눌려 있으면 Pico 보드 LED가 켜짐

## 시험 (Pico 없이)

```
python3 firmware/test_firmware.py
```

가짜 핀으로 펌웨어를 그대로 돌려 본다: 터치·버튼 섞어 누르기, 버튼 떨림, 채널 23(GP26), 2초 재전송, 앱과 채널 순서.

## 아직 확인 못 한 것

- 실제 Pico에서 실행 (MicroPython 버전에 따라 다를 수 있음)
- 버튼 떨림이 20ms보다 길게 이어지는 버튼인지 → 길면 `STABLE_SAMPLES` 를 늘린다
- micropython.org·thonny.org 가 중국에서 바로 열리는지
