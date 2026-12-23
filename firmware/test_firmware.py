# 펌웨어 시험 (실제 Pico·MPR121 없이 컴퓨터에서). 실행: python3 firmware/test_firmware.py
# 가짜 I2C가 MPR121 칩처럼 대답하게 해 놓고 main.py 를 그대로 돌려 본다.
import io
import os
import re
import sys
import types

HERE = os.path.dirname(os.path.abspath(__file__))


class FakeChip:
    """MPR121 흉내: 레지스터 저장, 리셋하면 0x5D = 0x24, 0x00~0x01 = 닿은 패드."""

    def __init__(self, real=True):
        self.reg = {}
        self.real = real
        self.touch = 0
        self.fail_reads = 0

    def write(self, reg, val):
        self.reg[reg] = val
        if reg == 0x80 and val == 0x63:
            self.reg[0x5D] = 0x24 if self.real else 0x00

    def read(self, reg, n):
        if reg == 0x00:
            if self.fail_reads:
                self.fail_reads -= 1
                raise OSError(5)
            return bytes([self.touch & 0xFF, (self.touch >> 8) & 0x0F])
        return bytes([self.reg.get(reg + i, 0) for i in range(n)])


chips = {}   # I2C 번호 → FakeChip (없으면 보드 없음)


class FakeI2C:
    def __init__(self, bus, sda=None, scl=None, freq=None):
        self.bus = bus

    def _chip(self, addr):
        c = chips.get(self.bus)
        if c is None or addr != 0x5A:
            raise OSError(19)   # ENODEV: 대답 없음
        return c

    def writeto_mem(self, addr, reg, data):
        self._chip(addr).write(reg, data[0])

    def readfrom_mem(self, addr, reg, n):
        return self._chip(addr).read(reg, n)


class FakePin:
    OUT = "out"

    def __init__(self, *a, **k):
        pass

    def value(self, v=None):
        return 0


clock = {"ms": 0}
script = []


class Stop(Exception):
    pass


def sleep_ms(ms):
    clock["ms"] += ms
    while script and script[0][0] <= clock["ms"]:
        script.pop(0)[1]()
    if clock["ms"] > END_MS:
        raise Stop()


sys.modules["machine"] = types.SimpleNamespace(I2C=FakeI2C, Pin=FakePin)
sys.modules["time"] = types.SimpleNamespace(
    ticks_ms=lambda: clock["ms"], ticks_diff=lambda a, b: a - b, sleep_ms=sleep_ms)
sys.path.insert(0, HERE)
import main as fw  # noqa: E402


def run_scenario(setup_chips, events, end_ms):
    global END_MS
    chips.clear()
    chips.update(setup_chips)
    script.clear()
    script.extend(events)
    clock["ms"] = 0
    END_MS = end_ms
    out = io.StringIO()
    real = sys.stdout
    sys.stdout = out
    try:
        fw.run()
    except Stop:
        pass
    finally:
        sys.stdout = real
    return out.getvalue().splitlines()


failed = 0
def check(name, ok, detail=""):
    global failed
    failed += 0 if ok else 1
    print(("OK  " if ok else "FAIL") + " " + name + (f"  ({detail})" if detail else ""))

# ── 1. 보드 2개 ──
A, B = FakeChip(), FakeChip()
def touch(chip, bits):
    return lambda: setattr(chip, "touch", bits)
lines = run_scenario({0: A, 1: B}, [
    (100, touch(A, 0b111)),                 # 보드 A 패드 0,1,2 = T, L1, L2 → K 7
    (200, touch(B, 1 << 11)),               # 보드 B 패드 11 = 채널 23 (목 G#) → K 800007
    (250, lambda: setattr(A, "fail_reads", 1)),  # 잠깐 읽기 오류 → 무시
    (300, touch(A, 0)), (300, touch(B, 0)), # 모두 뗌 → K 0
], 2600)
k = [l for l in lines if l.startswith("K ")]
check("보드 A·B 준비 알림", "# board A ready (I2C0: SDA=GP0, SCL=GP1)" in lines and "# board B ready (I2C1: SDA=GP2, SCL=GP3)" in lines)
check("칩 설정: 측정 시작(0x5E=0x8C), 패드 기준값", A.reg.get(0x5E) == 0x8C and A.reg.get(0x41) == fw.TOUCH_THRESHOLD and A.reg.get(0x42 + 2 * 11) == fw.RELEASE_THRESHOLD)
check("변화 순서", k[:4] == ["K 0", "K 7", "K 800007", "K 0"], k[:4])
check("읽기 오류가 있어도 계속 동작", "K 0" in k[3:4])
check("2초 뒤 같은 상태 다시 보냄", k[4:] == ["K 0"], k[4:])

# ── 2. 보드 B 없음 (A만 연결해도 시험 가능) ──
A = FakeChip()
lines = run_scenario({0: A}, [(100, touch(A, 1 << 7))], 300)
check("보드 B 없음 알림", "# board B not found (I2C1: SDA=GP2, SCL=GP3)" in lines)
check("보드 A만으로 동작 (패드 7 = REG → K 80)", "K 80" in lines, [l for l in lines if l.startswith("K ")])

# ── 3. MPR121이 아닌 칩 ──
lines = run_scenario({0: FakeChip(real=False)}, [], 100)
check("MPR121이 아니면 없는 보드로 처리", "# board A not found (I2C0: SDA=GP0, SCL=GP1)" in lines)

# ── 4. 앱과 맞는지 ──
keys_js = open(os.path.join(HERE, "..", "src", "input", "keys.js"), encoding="utf-8").read()
app_ids = re.findall(r'\{ id: "([a-z0-9_]+)"', keys_js)
check("채널 순서 = 앱 keys.js 순서", app_ids == fw.NAMES, f"{len(app_ids)}개")
all_ch = [c for b in fw.BOARDS for c in b[4]]
check("채널 24개를 두 보드가 겹침 없이 나눠 맡음", sorted(all_ch) == list(range(24)))

print("all passed" if not failed else f"{failed} failed")
sys.exit(1 if failed else 0)
