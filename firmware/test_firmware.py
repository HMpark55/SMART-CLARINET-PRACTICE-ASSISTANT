# 펌웨어 시험 (실제 Pico 없이 컴퓨터에서). 실행: python3 firmware/test_firmware.py
# 가짜 machine.Pin(핀 값을 직접 정함)과 가짜 시계로 main.py 를 그대로 돌려 본다.
import io
import os
import re
import sys
import types

HERE = os.path.dirname(os.path.abspath(__file__))

# ── 가짜 하드웨어 ──
levels = {}          # GP 번호 → 강제로 정한 값 (없으면 풀업/풀다운 기본값)


class FakePin:
    IN, OUT, PULL_UP, PULL_DOWN = "in", "out", "up", "down"

    def __init__(self, gp, mode=None, pull=None):
        self.gp, self.pull, self._v = gp, pull, 0

    def value(self, v=None):
        if v is not None:          # 출력 핀(LED)
            self._v = v
            return None
        if self.gp in levels:
            return levels[self.gp]
        return 1 if self.pull == FakePin.PULL_UP else 0


clock = {"ms": 0}
script = []          # [(시각 ms, 함수)] — 그 시각이 되면 핀 값을 바꾼다


class Stop(Exception):
    pass


def sleep_ms(ms):
    clock["ms"] += ms
    while script and script[0][0] <= clock["ms"]:
        script.pop(0)[1]()
    if clock["ms"] > END_MS:
        raise Stop()


sys.modules["machine"] = types.SimpleNamespace(Pin=FakePin)
sys.modules["time"] = types.SimpleNamespace(
    ticks_ms=lambda: clock["ms"], ticks_diff=lambda a, b: a - b, sleep_ms=sleep_ms)
sys.path.insert(0, HERE)
import main as fw  # noqa: E402

# ── 시나리오 ──
def at(ms, **gp_values):
    script.append((ms, lambda: levels.update({int(k[2:]): v for k, v in gp_values.items()})))

at(100, gp0=1, gp1=1, gp2=1)              # 터치: T + L1 + L2       → K 7
at(200, gp7=0)                            # 버튼: REG 누름          → K 87
at(300, gp8=0); at(305, gp8=1); at(310, gp8=0); at(315, gp8=1)   # A 버튼 떨림(10ms 안에 깜빡) → 무시
at(400, gp26=0)                           # 채널 23 (목 G#) = GP26   → K 800087
at(500, gp0=0, gp1=0, gp2=0, gp7=1, gp26=1)  # 모두 뗌               → K 0
END_MS = 2700                             # 2초 넘게 가만히 → 같은 상태 다시 보냄

out = io.StringIO()
real_stdout = sys.stdout
sys.stdout = out
try:
    fw.run()
except Stop:
    pass
finally:
    sys.stdout = real_stdout
lines = out.getvalue().splitlines()

# ── 확인 ──
failed = 0
def check(name, ok, detail=""):
    global failed
    failed += 0 if ok else 1
    print(("OK  " if ok else "FAIL") + " " + name + (f"  ({detail})" if detail else ""))

k_lines = [l for l in lines if l.startswith("K ")]
check("시작 알림 줄", lines[0].startswith("# clarinet board"), lines[0])
check("변화 순서", k_lines[:5] == ["K 0", "K 7", "K 87", "K 800087", "K 0"], k_lines[:5])
check("버튼 떨림 무시 (A 버튼 줄 없음)", not any(int(l[2:], 16) & (1 << 8) for l in k_lines))
check("2초 뒤 같은 상태 다시 보냄", k_lines[5:] == ["K 0"], k_lines[5:])
check("연결 안 된 핀은 0 (풀다운/풀업 기본값)", k_lines[0] == "K 0")

# 앱(keys.js)과 채널 순서가 같은지
keys_js = open(os.path.join(HERE, "..", "src", "input", "keys.js"), encoding="utf-8").read()
app_ids = re.findall(r'\{ id: "([a-z0-9_]+)"', keys_js)
check("채널 순서 = 앱 keys.js 순서", app_ids == fw.NAMES, f"{len(app_ids)}개")
touch_ids = re.findall(r'\{ id: "([a-z0-9_]+)",\s*label: "[^"]*",\s*group: "hole"', keys_js)
check("터치 채널 = 앱의 구멍(hole) 7개", touch_ids == fw.NAMES[:7] and list(fw.TOUCH_CHANNELS) == list(range(7)))
check("핀 24개, 겹침 없음", len(set(fw.PIN_OF_CHANNEL)) == 24)

print("all passed" if not failed else f"{failed} failed")
sys.exit(1 if failed else 0)
