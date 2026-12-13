"""구리 테이프 재단 도안 (A4, 실제 크기) 만들기.

clarinet.scad 의 패드 자리·꼬리 홈과 같은 치수로, 테이프를 오릴 모양을 그린다.
  python3 cut_template.py   →  copper-cut-template.pdf
필요: reportlab, shapely.  clarinet.scad 의 치수를 바꾸면 아래 값도 같이 바꾼다.

모양은 3가지뿐이다. 옆으로 난 꼬리는 테이프를 돌려 붙이면 왼쪽/오른쪽 모두 되므로 따로 그리지 않는다.
"""
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from shapely.geometry import LineString, Point, box
from shapely.ops import unary_union

# ── clarinet.scad 와 같은 값 ──
HOLE_D = 11            # hole_pad_d
LEVER_W, LEVER_H = 7, 11   # lever_pad_w, lever_pad_h (둘레 방향 × 길이 방향)
TAB_OFF = 3            # tab_off: 패드 가장자리 → 전선 구멍 가운데
WIRE_D = 2.5           # pad_wire_d

# ── 테이프 치수 ──
SHRINK = 0.2           # 패드 자리보다 사방 0.2mm 작게 (홈 안에 쏙 들어가게)
TAIL_W = 3.0           # 테이프 꼬리 폭 (꼬리 홈 3.5mm 보다 조금 좁게)
TAIL_PAST_EDGE = 2.0   # 꼬리가 패드 가장자리 밖으로 나가는 길이 (전선 구멍 바로 앞까지)

# 키 목록: (화면 이름, 채널 = keys.js 순서, 모양)
#   hole = 원 + 아래 꼬리, lever_down = 사각 + 짧은 변 꼬리, lever_side = 사각 + 긴 변 꼬리
KEYS = [
    ("T", 0, "hole"), ("L1", 1, "hole"), ("L2", 2, "hole"), ("L3", 3, "hole"),
    ("R1", 4, "hole"), ("R2", 5, "hole"), ("R3", 6, "hole"),
    ("REG", 7, "lever_down"), ("A", 8, "lever_down"), ("LP C#", 9, "lever_down"),
    ("LP E", 10, "lever_side"), ("LP F", 11, "lever_side"), ("LP F#", 12, "lever_side"),
    ("RP E", 13, "lever_side"), ("RP F", 14, "lever_side"), ("RP F#", 15, "lever_side"),
    ("RP G#", 16, "lever_side"), ("S4", 17, "lever_side"), ("S1", 18, "lever_side"),
    ("S2", 19, "lever_side"), ("S3", 20, "lever_side"),
    ("B", 21, "lever_down"), ("Eb", 22, "lever_down"), ("TG#", 23, "lever_down"),
]
SPARES = 4             # 모양마다 여분 몇 개


def shape(kind):
    """(테이프 외곽선, 전선 구멍 위치) — 패드 가운데가 (0,0), 단위 mm, y 위쪽이 마우스피스 쪽."""
    if kind == "hole":
        r = HOLE_D / 2
        pad = Point(0, 0).buffer(r - SHRINK, 64)
        edge, d = r, (0, -1)
    else:
        w, h = LEVER_W - 2 * SHRINK, LEVER_H - 2 * SHRINK
        rc = 1.5 - SHRINK
        pad = box(-w / 2 + rc, -h / 2 + rc, w / 2 - rc, h / 2 - rc).buffer(rc, 32)
        if kind == "lever_down":
            edge, d = LEVER_H / 2, (0, -1)
        else:
            edge, d = LEVER_W / 2, (1, 0)
    tail_end = edge + TAIL_PAST_EDGE - TAIL_W / 2
    tail = LineString([(0, 0), (d[0] * tail_end, d[1] * tail_end)]).buffer(TAIL_W / 2, 32)
    hole = (d[0] * (edge + TAB_OFF), d[1] * (edge + TAB_OFF))
    return unary_union([pad, tail]), hole


def main(out="copper-cut-template.pdf"):
    pdfmetrics.registerFont(TTFont("KR", "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc", subfontIndex=0))
    W, H = A4
    c = canvas.Canvas(out, pagesize=A4)
    c.setTitle("구리 테이프 재단 도안")

    def text(x, y, s, size=9, color=(0, 0, 0)):
        c.setFillColorRGB(*color); c.setFont("KR", size); c.drawString(x * mm, y * mm, s)

    # 머리말
    text(15, 282, "구리 테이프 재단 도안 — 실제 크기 (A4)", 15)
    lines = [
        "1) 인쇄할 때 반드시 '실제 크기(100%)' — '페이지에 맞춤' 끄기. 아래 50mm 자를 자로 재서 확인.",
        "2) 도안을 오려 구리 테이프 위에 대고 따라 자르거나, 종이째 테이프 뒷면 종이에 붙여 함께 자른다.",
        "3) 붙일 때 꼬리가 모형의 '꼬리 홈' 쪽, 점선 동그라미(전선 구멍)를 향하게. 옆 꼬리는 돌려서 왼쪽/오른쪽 맞춤.",
        "4) 전선: 구멍에서 나온 전선 끝(피복 벗김)을 꼬리 홈에 눕히고 → 테이프 꼬리로 덮고 → 꼬리 위에서 납땜.",
    ]
    for i, s in enumerate(lines):
        text(15, 274 - i * 5, s, 8.5)

    # 50mm 확인 자
    y0 = 250
    c.setStrokeColorRGB(0, 0, 0); c.setLineWidth(0.6)
    c.line(15 * mm, y0 * mm, 65 * mm, y0 * mm)
    for i in range(0, 51, 5):
        c.line((15 + i) * mm, y0 * mm, (15 + i) * mm, (y0 + (3 if i % 10 == 0 else 1.5)) * mm)
    text(68, y0 - 1, "← 이 선이 정확히 50mm 여야 함", 8)

    def draw(cx, cy, kind, label, sub):
        outline, hole = shape(kind)
        pts = list(outline.exterior.coords)
        p = c.beginPath()
        p.moveTo((cx + pts[0][0]) * mm, (cy + pts[0][1]) * mm)
        for x, y in pts[1:]:
            p.lineTo((cx + x) * mm, (cy + y) * mm)
        p.close()
        c.setFillColorRGB(0.93, 0.72, 0.52); c.setStrokeColorRGB(0, 0, 0); c.setLineWidth(0.5)
        c.drawPath(p, fill=1, stroke=1)
        # 전선 구멍 위치 (자르는 선 아님)
        c.setDash(1, 1); c.setLineWidth(0.3); c.setStrokeColorRGB(0.4, 0.4, 0.4)
        c.circle((cx + hole[0]) * mm, (cy + hole[1]) * mm, WIRE_D / 2 * mm)
        c.setDash()
        c.setFillColorRGB(0, 0, 0); c.setFont("KR", 7)
        c.drawCentredString(cx * mm, (cy + 7.5) * mm, label)
        if sub:
            c.setFont("KR", 5.5); c.setFillColorRGB(0.35, 0.35, 0.35)
            c.drawCentredString(cx * mm, (cy - 13) * mm, sub)

    groups = [
        ("hole", "구멍 키 — 원 지름 10.6mm + 꼬리 (7개)"),
        ("lever_down", "레버 키 — 7×11mm, 짧은 변 꼬리 (6개)"),
        ("lever_side", "레버 키 — 7×11mm, 긴 변 꼬리: 옆 키·새끼손가락 키 (11개)"),
    ]
    y = 232
    for kind, title in groups:
        text(15, y, title, 10)
        items = [(f"{n}", f"채널 {ch}") for n, ch, k in KEYS if k == kind] + [("여분", "")] * SPARES
        cols = 9
        step_x = 20
        for i, (label, sub) in enumerate(items):
            r, col = divmod(i, cols)
            draw(22 + col * step_x, y - 14 - r * 26, kind, label, sub)
        rows = (len(items) + cols - 1) // cols
        y -= 14 + rows * 26 + 2

    text(15, 12, "점선 동그라미 = 모형의 전선 구멍 위치(자르지 않음). 테이프는 패드 자리보다 사방 0.2mm 작게 그림.", 7.5, (0.3, 0.3, 0.3))
    text(15, 7, "clarinet.scad 치수 기준 · hardware/model/cut_template.py 로 다시 만들 수 있음", 7.5, (0.3, 0.3, 0.3))
    c.showPage(); c.save()


if __name__ == "__main__":
    main()
