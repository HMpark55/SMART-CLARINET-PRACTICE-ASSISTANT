# 센서 클라리넷 Pico 펌웨어 (MicroPython) — 터치 칩 MPR121 2개 버전
#
# 하는 일: 터치 패드 24개(구리 테이프)를 읽다가 바뀌면 USB로 "K <16진수>" 한 줄을 보낸다.
#   - 비트 n = 채널 n = 앱 src/input/keys.js 의 n번째 키 (SPEC.md 2절)
#   - 예) 엄지 T + L1 + L2 를 만지면 → "K 7"
#
# 연결: MPR121 보드 A(패드 0~11) → I2C0 (GP0=SDA, GP1=SCL)
#       MPR121 보드 B(패드 12~23) → I2C1 (GP2=SDA, GP3=SCL)
#       두 보드 모두 VCC → 3V3(OUT), GND → GND
#   통로를 따로 쓰므로 두 보드의 주소가 같아도(기본 0x5A) 된다.
#
# 설치: firmware/README.md. Pico에 main.py 라는 이름으로 저장하면 켤 때마다 자동 실행.

import sys
import time
from machine import I2C, Pin

VERSION = "2-mpr121"

# ── 보드 연결 ──
# (이름, I2C 번호, SDA 핀, SCL 핀, 이 보드의 패드 0~11 이 맡는 채널 번호 12개)
BOARDS = [
    ("A", 0, 0, 1, list(range(0, 12))),
    ("B", 1, 2, 3, list(range(12, 24))),
]
ADDRESS = 0x5A   # MPR121 기본 주소 (ADDR 핀을 GND에). 보드에 따라 0x5B~0x5D 일 수 있음

# 채널 이름 (확인용, keys.js 와 같은 순서)
NAMES = [
    "thumb", "l1", "l2", "l3", "r1", "r2", "r3",
    "register", "a", "lp_cs", "lp_e", "lp_f", "lp_fs",
    "rp_e", "rp_f", "rp_fs", "rp_gs",
    "side4", "side1", "side2", "side3", "key_b", "key_eb", "throat_gs",
]

# ── 감도 ── 숫자가 작을수록 예민함. 패드가 저절로 켜지면 키우고, 만져도 안 켜지면 줄인다.
TOUCH_THRESHOLD = 12
RELEASE_THRESHOLD = 6

SAMPLE_MS = 10         # 10ms 마다 읽기
STABLE_SAMPLES = 2     # 같은 값이 2번(20ms) 이어지면 인정
RESEND_MS = 2000       # 2초마다 현재 상태 다시 보냄


class MPR121:
    """MPR121 터치 칩 하나. 레지스터 값은 제조사 자료·Adafruit 라이브러리의 기본 설정을 따른다."""

    def __init__(self, i2c, address=ADDRESS):
        self.i2c = i2c
        self.address = address

    def _w(self, reg, value):
        self.i2c.writeto_mem(self.address, reg, bytes([value]))

    def _r(self, reg, n=1):
        return self.i2c.readfrom_mem(self.address, reg, n)

    def setup(self):
        """칩을 처음 상태로 돌리고 12개 패드를 모두 켠다. 칩이 없거나 대답이 이상하면 False."""
        self._w(0x80, 0x63)            # 소프트 리셋
        time.sleep_ms(1)
        self._w(0x5E, 0x00)            # 측정 멈춤 (설정은 멈춘 상태에서만 바뀜)
        if self._r(0x5D)[0] != 0x24:   # 리셋 직후 이 값이 0x24 여야 진짜 MPR121
            return False
        for e in range(12):            # 패드마다 닿음/뗌 기준
            self._w(0x41 + 2 * e, TOUCH_THRESHOLD)
            self._w(0x42 + 2 * e, RELEASE_THRESHOLD)
        # 주변 변화(온도·습도)를 따라가는 기준값 필터
        for reg, val in ((0x2B, 0x01), (0x2C, 0x01), (0x2D, 0x0E), (0x2E, 0x00),
                         (0x2F, 0x01), (0x30, 0x05), (0x31, 0x01), (0x32, 0x00),
                         (0x33, 0x00), (0x34, 0x00), (0x35, 0x00)):
            self._w(reg, val)
        self._w(0x5B, 0x00)            # 칩 안의 떨림 거르기 없음 (펌웨어에서 함)
        self._w(0x5C, 0x10)            # 충전 전류 16uA
        self._w(0x5D, 0x20)            # 측정 간격
        self._w(0x5E, 0x8C)            # 측정 시작: 기준값 자동 + 패드 12개
        return True

    def touched(self):
        """패드 12개의 닿음 상태 (비트 e = 패드 e)."""
        lo, hi = self._r(0x00, 2)
        return (lo | (hi << 8)) & 0x0FFF


def setup_boards():
    """보드마다 연결을 열고 칩을 설정한다. 없는 보드는 건너뛴다 (한 개만 연결해도 시험 가능)."""
    ready = []
    for name, bus, sda, scl, channels in BOARDS:
        i2c = I2C(bus, sda=Pin(sda), scl=Pin(scl), freq=100000)
        chip = MPR121(i2c)
        try:
            ok = chip.setup()
        except OSError:            # 보드가 없거나 선이 빠지면 I2C 오류
            ok = False
        if ok:
            ready.append((chip, channels))
            sys.stdout.write("# board %s ready (I2C%d: SDA=GP%d, SCL=GP%d)\n" % (name, bus, sda, scl))
        else:
            sys.stdout.write("# board %s not found (I2C%d: SDA=GP%d, SCL=GP%d)\n" % (name, bus, sda, scl))
    return ready


def read_mask(ready):
    """모든 보드의 패드 상태를 채널 번호에 맞춰 숫자 하나로 (비트 n = 채널 n)."""
    mask = 0
    for chip, channels in ready:
        try:
            bits = chip.touched()
        except OSError:
            continue               # 순간적인 연결 오류: 이번 읽기만 건너뜀
        for e in range(12):
            if bits & (1 << e):
                mask |= 1 << channels[e]
    return mask


class Debouncer:
    """값이 STABLE_SAMPLES 번 연속 같아야 바뀐 것으로 인정한다."""

    def __init__(self, stable_samples=STABLE_SAMPLES):
        self.need = stable_samples
        self.candidate = None
        self.count = 0
        self.stable = None

    def update(self, raw):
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
    try:
        led = Pin("LED", Pin.OUT)   # Pico 보드 LED: 아무 패드나 닿아 있으면 켜짐
    except (TypeError, ValueError):
        led = Pin(25, Pin.OUT)
    sys.stdout.write("# clarinet board v%s starting\n" % VERSION)
    ready = setup_boards()
    deb = Debouncer()
    last_sent = time.ticks_ms()
    while True:
        changed = deb.update(read_mask(ready))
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
