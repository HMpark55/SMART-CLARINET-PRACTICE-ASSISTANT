# 센서 클라리넷 Pico 펌웨어 (MicroPython)
#
# 하는 일: 키 24개(센서)를 계속 읽다가 상태가 바뀌면 USB로 "K <16진수>" 한 줄을 보낸다.
#   - 비트 n = 채널 n = 앱 src/input/keys.js 의 n번째 키 (SPEC.md 2절)
#   - 예) 엄지 T + L1 + L2 를 누르면 → "K 7"
#
# 설치: firmware/README.md 참고. Pico에 이 파일을 main.py 라는 이름으로 저장하면 전원을 켤 때마다 자동으로 실행된다.

import sys
import time
from machine import Pin

VERSION = "1"

# ── 핀 배정: 채널 번호 → Pico GP 번호 ──
# 채널 0~22 → GP0~GP22, 채널 23 → GP26 (GP23~25는 Pico 바깥으로 나와 있지 않음)
PIN_OF_CHANNEL = list(range(23)) + [26]

# ── 센서 종류 ──
# 채널 0~6 = 손가락 구멍 7개(T, L1~L3, R1~R3) = 터치 센서(TTP223): 닿으면 1
# 채널 7~23 = 레버 키 17개 = 버튼: 내부 풀업 → 누르면 0 → 뒤집어서 "눌림 = 1"
TOUCH_CHANNELS = (0, 1, 2, 3, 4, 5, 6)

# 채널 이름 (확인용, keys.js 와 같은 순서)
NAMES = [
    "thumb", "l1", "l2", "l3", "r1", "r2", "r3",
    "register", "a", "lp_cs", "lp_e", "lp_f", "lp_fs",
    "rp_e", "rp_f", "rp_fs", "rp_gs",
    "side4", "side1", "side2", "side3", "key_b", "key_eb", "throat_gs",
]

SAMPLE_MS = 5          # 5ms 마다 읽기
STABLE_SAMPLES = 4     # 같은 값이 4번(20ms) 이어지면 진짜 변화로 인정 (버튼 떨림 거르기)
RESEND_MS = 2000       # 2초마다 현재 상태를 다시 보냄 (웹페이지를 나중에 연결해도 바로 보이게)


def setup_pins():
    """채널마다 입력 핀을 만든다. 터치 센서는 풀다운(연결 안 되면 0), 버튼은 풀업."""
    pins = []
    for ch, gp in enumerate(PIN_OF_CHANNEL):
        pull = Pin.PULL_DOWN if ch in TOUCH_CHANNELS else Pin.PULL_UP
        pins.append(Pin(gp, Pin.IN, pull))
    return pins


def read_mask(pins):
    """지금 눌린 키들을 숫자 하나(비트마스크)로. 비트 n = 채널 n 눌림."""
    mask = 0
    for ch, pin in enumerate(pins):
        v = pin.value()
        pressed = (v == 1) if ch in TOUCH_CHANNELS else (v == 0)
        if pressed:
            mask |= 1 << ch
    return mask


class Debouncer:
    """값이 STABLE_SAMPLES 번 연속 같아야 바뀐 것으로 인정한다."""

    def __init__(self, stable_samples=STABLE_SAMPLES):
        self.need = stable_samples
        self.candidate = None
        self.count = 0
        self.stable = None

    def update(self, raw):
        """새로 읽은 값을 넣는다. 인정된 값이 바뀌었으면 그 값을, 아니면 None을 돌려준다."""
        if raw == self.candidate:
            self.count += 1
        else:
            self.candidate = raw
            self.count = 1
        if self.count >= self.need and raw != self.stable:
            self.stable = raw
            return raw
        return None


def line_for(mask):
    """앱이 읽는 한 줄 형식 (src/input/boardProtocol.js 와 같음)."""
    return "K %X\n" % mask


def run():
    pins = setup_pins()
    try:
        led = Pin("LED", Pin.OUT)   # Pico 보드 LED: 아무 키나 눌려 있으면 켜짐
    except (TypeError, ValueError):
        led = Pin(25, Pin.OUT)      # 옛 MicroPython: Pico LED는 GP25
    deb = Debouncer()
    # 시작 알림 (K 로 시작하지 않는 줄은 앱이 무시하고, 디버그 페이지에는 ? 로 표시됨)
    sys.stdout.write("# clarinet board v%s ready, 24 keys\n" % VERSION)
    last_sent = time.ticks_ms()
    while True:
        changed = deb.update(read_mask(pins))
        now = time.ticks_ms()
        if changed is not None:
            sys.stdout.write(line_for(changed))
            led.value(1 if changed else 0)
            last_sent = now
        elif deb.stable is not None and time.ticks_diff(now, last_sent) >= RESEND_MS:
            sys.stdout.write(line_for(deb.stable))
            last_sent = now
        time.sleep_ms(SAMPLE_MS)


if __name__ == "__main__":
    run()
