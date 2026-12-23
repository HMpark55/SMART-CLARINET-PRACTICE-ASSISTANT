// 조립 설명서(index.html)를 만드는 스크립트:  node docs/assembly/build.mjs
// 그림 위의 글자와 화살표는 SVG로 그리고, 모형 그림(img/*.png)은 hardware/model/stl 파일을 그대로 렌더링한 것이다.
// 키 이름·채널은 src/input/keys.js에서 읽는다 → 앱과 설명서의 번호가 어긋나지 않는다.
import fs from "node:fs";
import { KEYS } from "../../src/input/keys.js";
const dir = new URL(".", import.meta.url).pathname;
const meta = JSON.parse(fs.readFileSync(dir + "img/meta.json", "utf8"));
const SITE = "https://smart-clarinet-practice-assistant.up.railway.app/#/debug";
const REPO = "https://github.com/HMpark55/SMART-CLARINET-PRACTICE-ASSISTANT/blob/main/";
const pin = (id) => { const i = KEYS.findIndex((k) => k.id === id); return i < 12 ? `A-${i}` : `B-${i - 12}`; };
const label = (id) => KEYS.find((k) => k.id === id).label;

// ── 그림 도구 ──
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s ?? 20}" font-weight="${o.w ?? 600}" text-anchor="${o.a ?? "middle"}" fill="${o.f ?? "#111"}">${s}</text>`;
const line = (d, o = {}) => `<path d="${d}" fill="${o.fill ?? "none"}" stroke="${o.c ?? "#111"}" stroke-width="${o.w ?? 2}" stroke-linecap="round" stroke-linejoin="round" ${o.dash ? `stroke-dasharray="${o.dash}"` : ""} ${o.arrow ? 'marker-end="url(#ar)"' : ""}/>`;
const arrow = (d, w = 6) => line(d, { c: "#d7261e", w, arrow: true });
const box = (x, y, w, h, f = "#fff", r = 4, c = "#111", sw = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${c}" stroke-width="${sw}"/>`;
const dot = (x, y, r, f = "#111", c = "none") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="2"/>`;
const svg = (w, h, body, alt, cls = "") => `<div class="fig ${cls}"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}">${body}</svg></div>`;
const img = (n, x = 0, y = 0, w = meta[n].w) => `<image href="img/${n}.png" x="${x}" y="${y}" width="${w}" height="${(meta[n].h * w) / meta[n].w}"/>`;
const shot = (n, alt) => `<div class="fig shot"><img src="img/${n}.png" alt="${alt}"></div>`;
const hand = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0c-9 0-12 7-12 13v44l-13-10c-8-6-17 2-12 10l26 38c5 8 12 12 22 12h16c16 0 25-10 25-26V54c0-12-15-12-15-2 0-13-16-13-16-2 0-12-9-11-9-3V13C12 6 9 0 0 0z" fill="#fff" stroke="#111" stroke-width="3" stroke-linejoin="round"/></g>`;

// ── 브레드보드 배선 그림. stage: 1 Pico만, 2 전원, 3 보드 A, 4 보드 B, 5 연습 패드 ──
const X = (c) => 24 + c * 14;
const holes = Array.from({ length: 63 }, (_, i) => i + 1).map((c) => (c % 6 ? dot(X(c), 28, 2.4, "#aaa") + dot(X(c), 42, 2.4, "#aaa") : "") + [96, 110, 124, 138, 152, 194, 208, 222, 236, 250].map((y) => dot(X(c), y, 2.2, "#b5b2aa")).join("")).join("");
const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#d7261e"/></marker><g id="holes">${holes}</g></defs></svg>`;
function breadboard(stage) {
  let s = box(10, 10, 912, 300, "#fbfaf7", 8);
  const rail = (y, c) => line(`M24 ${y}H908`, { c, w: 2 });
  s += rail(18, "#d7261e") + rail(52, "#1b1b1b");
  s += `<use href="#holes"/>`; // 구멍은 다섯 그림이 같으므로 한 번만 정의해 두고 다시 쓴다
  s += `<rect x="24" y="167" width="884" height="12" fill="#e7e3da"/>` + T(12, 34, "+", { s: 18, f: "#d7261e", a: "start" }) + T(12, 50, "−", { s: 18, a: "start" });
  // Pico: USB가 왼쪽. 아래 줄 = 1~20번, 위 줄 = 40~21번
  const PT = 124, PB = 222;
  s += box(X(1) - 2, PT - 12, 290, PB - PT + 24, "#2e7d5b", 5) + box(X(1) - 14, 155, 34, 36, "#cfcfcf", 3) + T(X(12), 179, "Pico", { s: 24, f: "#fff" });
  for (let i = 0; i < 20; i++) s += dot(X(2 + i), PT, 3.6, "#f3d27a", "#1b4d38") + dot(X(2 + i), PB, 3.6, "#f3d27a", "#1b4d38");
  const names = ["3.3V", "IRQ", "SCL", "SDA", "ADD", "GND"];
  const mpr = (c0, n) => {
    let b = box(X(c0) - 12, PT - 12, 178, PB - PT + 24, "#5b3fa0", 5) + T(X(c0 + 5.5), 186, `보드 ${n}`, { s: 22, f: "#fff" });
    names.forEach((m, i) => (b += dot(X(c0 + 3 + i), PT, 3.6, "#f3d27a", "#2e1d5e") + `<text transform="translate(${X(c0 + 3 + i) + 4} 162) rotate(-90)" font-size="11" font-weight="700" fill="#fff">${m}</text>`));
    for (let i = 0; i < 12; i++) b += dot(X(c0 + i), PB, 3.6, "#f3d27a", "#2e1d5e") + T(X(c0 + i), 213, i, { s: 9, f: "#fff" });
    return b;
  };
  if (stage >= 3) s += mpr(27, "A");
  if (stage >= 4) s += mpr(46, "B");
  const wire = (d, c, now) => `<g opacity="${now ? 1 : 0.38}">${line(d, { c: "#fff", w: 8 })}${line(d, { c, w: 4.5 })}</g>`;
  const R = "#d7261e", K = "#1b1b1b", Y = "#e0a100", B = "#1479d1";
  const end = (x, y, c, now) => `<g opacity="${now ? 1 : 0.38}">${dot(x, y, 5, c, "#fff")}</g>`;
  const w4 = (c0, ch, y0, sda, scl, now) => {
    const v = X(c0 + 3), g = X(c0 + 8), a = X(c0 + 6), l = X(c0 + 5), up = X(ch);
    return wire(`M${X(sda)} 250V${y0}H${up}V66H${a}V96`, Y, now) + wire(`M${X(scl)} 250V${y0 + 13}H${up + 14}V80H${l}V96`, B, now) + wire(`M${v} 96V28`, R, now) + wire(`M${g} 96V42`, K, now) +
      end(v, 28, R, now) + end(v, 96, R, now) + end(g, 42, K, now) + end(g, 96, K, now) + end(X(sda), 250, Y, now) + end(a, 96, Y, now) + end(X(scl), 250, B, now) + end(l, 96, B, now);
  };
  if (stage >= 2) s += wire(`M${X(6)} 96V28`, R, stage === 2) + wire(`M${X(4)} 96V42`, K, stage === 2) + end(X(6), 28, R, stage === 2) + end(X(6), 96, R, stage === 2) + end(X(4), 42, K, stage === 2) + end(X(4), 96, K, stage === 2);
  if (stage >= 4) s += w4(46, 42, 288, 5, 6, stage === 4);
  if (stage >= 3) s += w4(27, 23, 262, 2, 3, stage === 3);
  const tag = (x, t, c) => T(x, 330, t, { s: 17, f: c, w: 700 });
  if (stage === 1) s += tag(X(2), "1번", K) + tag(X(21), "20번", K) + T(X(2), 84, "40번", { s: 17, w: 700 }) + T(X(21), 84, "21번", { s: 17, w: 700 }) + arrow(`M${X(34)} 172H${X(24)}`) + T(X(35), 179, "가운데 골짜기를 걸쳐서 꾹", { s: 22, a: "start" });
  if (stage === 2) s += T(X(9), 84, "36번 = 3V3(OUT)", { s: 18, f: R, a: "start", w: 700 }) + T(X(1) - 6, 84, "38번", { s: 18, w: 700, a: "start" });
  if (stage === 3) s += tag(X(2) - 4, "1번", "#a87800") + tag(X(5), "2번", B);
  if (stage === 4) s += tag(X(4) - 2, "4번", "#a87800") + tag(X(7) + 8, "5번", B);
  if (stage === 5) s += wire(`M${X(27)} 250V355`, "#d98040", 1) + wire(`M${X(34)} 250V355`, "#d98040", 1) + box(X(27) - 34, 355, 46, 46, "#d98040", 6) + box(X(34) - 12, 355, 46, 46, "#d98040", 6) + T(X(27) - 46, 385, "0번 핀 = T", { a: "end" }) + T(X(34) + 46, 385, "7번 핀 = REG", { a: "start" }) + hand(X(27) - 10, 388, 0.62);
  return svg(932, stage === 5 ? 470 : 340, s, "브레드보드 배선 그림", "wide");
}

// ── 키 위치 지도 (반쪽마다) ──
function keyMap(n, title) {
  const m = meta["map_" + n], W = 480, H = 900, k = H / m.h, w = m.w * k, x0 = (W - w) / 2;
  let s = img("map_" + n, x0, 0, w);
  const side = (left) => {
    const L = m.keys.map((id, i) => ({ id, x: x0 + m.pts[i][0] * k, y: m.pts[i][1] * k })).filter((p) => (p.x < W / 2) === left).sort((a, b) => a.y - b.y);
    let last = -99;
    for (const p of L) {
      const y = Math.max(p.y, last + 46); last = y;
      const e = left ? 122 : W - 122;
      s += line(`M${p.x} ${p.y}L${e} ${y}`, { w: 1.6 }) + dot(p.x, p.y, 3.5) + T(left ? 116 : W - 116, y - 1, label(p.id), { s: 21, w: 800, a: left ? "end" : "start" }) + T(left ? 116 : W - 116, y + 18, pin(p.id), { s: 17, w: 600, f: "#a34d12", a: left ? "end" : "start" });
    }
  };
  side(true); side(false);
  s += T(W / 2, 790, "↓ 벨 쪽", { s: 18, f: "#555" }) + T(W / 2, 44, "↑ 입 대는 쪽", { s: 18, f: "#555" });
  return `<figure><figcaption>${title}</figcaption>${svg(W, H, s, title + " 키 위치")}</figure>`;
}

const pts = (n) => meta[n].pts;
const under = (n, names, y, extra = "", h = 0) => svg(meta[n].w, meta[n].h + h, img(n) + names.map((t, i) => (t ? T(pts(n)[i][0], y, t, { s: 24 }) : "")).join("") + extra, names.filter(Boolean).join(", "), "wide");
const panel = (body, cap) => `<figure>${svg(240, 200, body, cap)}<figcaption>${cap}</figcaption></figure>`;
const padShape = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-12 40A50 50 0 1 1 12 40V66A12 12 0 0 1 -12 66Z" fill="#d98040" stroke="#111" stroke-width="${2.5 / k}"/></g>`;

const F = {
  parts: () => {
    const it = [
      ["Pico H", "1개", box(55, 30, 130, 58, "#2e7d5b") + box(44, 46, 24, 26, "#ccc", 3) + Array.from({ length: 11 }, (_, i) => dot(76 + i * 10, 37, 2.5, "#f3d27a") + dot(76 + i * 10, 81, 2.5, "#f3d27a")).join("") + dot(105, 59, 6, "#fff", "#111")],
      ["MPR121 터치 보드", "2개", [0, 1].map((i) => box(38 + i * 88, 34, 74, 52, "#5b3fa0") + Array.from({ length: 12 }, (_, j) => dot(44 + i * 88 + j * 5.7, 80, 1.9, "#f3d27a")).join("") + box(66 + i * 88, 50, 16, 16, "#222", 1)).join("")],
      ["브레드보드 (긴 것)", "1개", box(25, 34, 190, 54, "#fbfaf7") + `<path d="M32 61H208" stroke="#ccc" stroke-width="5"/>` + Array.from({ length: 23 }, (_, i) => [42, 49, 73, 80].map((y) => dot(33 + i * 8, y, 1.4, "#888")).join("")).join("")],
      ["점퍼선 (수-수)", "10가닥 이상", ["#d7261e", "#1b1b1b", "#e0a100", "#1479d1"].map((c, i) => line(`M50 ${36 + i * 15}C100 ${10 + i * 15} 140 ${70 + i * 12} 190 ${36 + i * 15}`, { c, w: 5 })).join("")],
      ["단선 전선 24AWG", "약 1m × 24가닥", [0, 1, 2, 3].map((i) => `<ellipse cx="120" cy="${46 + i * 9}" rx="62" ry="20" fill="none" stroke="${["#d7261e", "#1479d1", "#e0a100", "#3a9d5d"][i]}" stroke-width="5"/>`).join("")],
      ["구리 테이프", "1롤", dot(110, 60, 38, "#d98040", "#111") + dot(110, 60, 17, "#fff", "#111") + line("M110 98H200", { c: "#d98040", w: 12 })],
      ["USB 케이블 (데이터용)", "1개", line("M50 60C80 10 150 110 190 60", { w: 6, c: "#444" }) + box(28, 50, 28, 20, "#ccc", 3) + box(186, 52, 24, 16, "#ccc", 3)],
      ["3D 필라멘트 1.75mm", "7mm × 12개", Array.from({ length: 12 }, (_, i) => line(`M${48 + (i % 6) * 28} ${38 + (i > 5) * 30}v18`, { c: "#d7261e", w: 7 })).join("")],
    ];
    return `<div class="parts">${it.map(([n, q, b]) => `<figure>${svg(240, 120, b, n)}<figcaption>${n}<b>${q}</b></figcaption></figure>`).join("")}</div>`;
  },
  boot: () => svg(700, 270, box(190, 70, 420, 150, "#2e7d5b", 8) + box(160, 118, 60, 54, "#cfcfcf", 4) + Array.from({ length: 20 }, (_, i) => dot(205 + i * 20.5, 84, 5, "#f3d27a") + dot(205 + i * 20.5, 206, 5, "#f3d27a")).join("") + box(262, 112, 50, 34, "#fff", 4) + dot(287, 129, 10, "#ddd", "#111") + box(390, 120, 52, 52, "#222", 3) + T(287, 176, "BOOTSEL", { s: 16, f: "#fff" }) + hand(288, 132, 1.05) + line("M20 145H100", { w: 9, c: "#444" }) + box(78, 126, 50, 38, "#ccc", 4) + arrow("M100 60H168V104", 5) + T(98, 50, "② 케이블 꽂기", { a: "start" }) + T(330, 50, "① 흰 버튼을 누른 채로", { a: "start" }) + line("M326 56L300 106", { w: 2 }), "BOOTSEL 버튼을 누른 채 케이블 꽂기", "wide"),
  tape: () => `<div class="four">${[
    panel(padShape(120, 78), "① 도안대로 오린다. 꼬리를 자르지 않게 조심"),
    panel(line("M20 100H130", { c: "#1479d1", w: 14 }) + line("M130 100H190", { c: "#c9803c", w: 6 }) + line("M130 130H190", { w: 2 }) + line("M130 124v12M190 124v12") + T(160, 158, "5mm"), "② 전선 끝 피복을 5mm 벗긴다"),
    panel(padShape(120, 60) + line("M120 88V130", { c: "#777", w: 6 }) + line("M120 134V196", { c: "#1479d1", w: 14 }) + `<ellipse cx="120" cy="112" rx="11" ry="14" fill="#cfd3d6" stroke="#111" stroke-width="2"/>` + T(150, 118, "여기", { a: "start", f: "#d7261e" }), "③ 반짝이는 앞면의 꼬리 위에 전선을 붙인다"),
    panel(line("M30 60H150", { c: "#d98040", w: 7 }) + line("M112 54H152Q160 54 160 62V74", { c: "#777", w: 5 }) + line("M160 80V180", { c: "#1479d1", w: 13 }) + arrow("M205 60Q212 110 180 130", 5) + T(80, 40, "앞면", { s: 17 }) + T(80, 86, "끈끈한 뒷면", { s: 17 }), "④ 전선을 뒷면 쪽으로 90° 꺾는다"),
  ].join("")}</div>`,
  insert: () => { const n = "tabBare"; const [a, b] = pts(n); return `<div class="two"><figure>${svg(420, 420, img(n) + T(20, 110, "패드 자리", { a: "start" }) + line(`M112 108L${a[0] - 14} ${a[1] - 6}`) + T(20, 232, "꼬리 홈", { a: "start" }) + line(`M92 228L${b[0] + 3} ${b[1] - 20}`) + T(20, 330, "전선 구멍", { a: "start" }) + line(`M108 322L${b[0] - 8} ${b[1] + 6}`), "빈 패드 자리")}<figcaption>붙이기 전: 얕은 자리와 구멍</figcaption></figure><figure>${svg(420, 420, img("tabOn") + arrow(`M330 330L${b[0] + 16} ${b[1] + 14}`) + T(410, 362, "전선은 이 구멍으로", { a: "end", s: 20 }), "붙인 뒤")}<figcaption>붙인 뒤: 꼬리가 구멍 쪽을 향함</figcaption></figure></div>`; },
  flag: () => svg(700, 130, line("M20 65H560", { c: "#1479d1", w: 12 }) + line("M560 65H640", { c: "#c9803c", w: 6 }) + box(400, 38, 110, 54, "#ffe98a", 3) + T(455, 73, "L1 A-1", { s: 24 }) + line("M560 100H640") + line("M560 94v12M640 94v12") + T(600, 124, "8mm") + T(20, 40, "← 클라리넷 쪽", { a: "start" }) + T(650, 72, "보드", { a: "start" }), "전선 이름표", "wide"),
  bay: () => `<div class="three">${[["bay0", "① 돌기를 홈에 맞춰 끝까지 넣는다", arrow("M400 120V215")], ["bay1", "② 틈이 없을 때까지 밀어 넣은 모습", ""], ["bay2", "③ 위 조각을 시계 방향으로 40° 돌려 잠근다", ""]].map(([n, c, x], i) => `<figure>${svg(460, 560, img(n) + x + (i === 1 ? arrow("M330 312C290 372 200 372 148 330", 8) + T(230, 410, "돌리는 방향", { f: "#d7261e", s: 24 }) : ""), c)}<figcaption>${c}</figcaption></figure>`).join("")}</div>`,
};

// ── 핀 표 ──
const pinStrip = ["A", "B"].map((b, bi) => `<div class="strip"><b>보드 ${b}</b><div>${KEYS.slice(bi * 12, bi * 12 + 12).map((k, i) => `<span><i>${i}</i>${k.label}</span>`).join("")}</div></div>`).join("");
const chords = [["아무것도 안 만짐", [], "솔4"], ["T + L1 + L2", ["thumb", "l1", "l2"], "레4"], ["T + L1 + L2 + L3", ["thumb", "l1", "l2", "l3"], "도4"], ["구멍 7개 모두 (T, L1~L3, R1~R3)", ["thumb", "l1", "l2", "l3", "r1", "r2", "r3"], "솔3"], ["구멍 7개 + LP E", ["thumb", "l1", "l2", "l3", "r1", "r2", "r3", "lp_e"], "미3"], ["A", ["a"], "라4"], ["REG + A", ["register", "a"], "라♯4"]]
  .map(([n, k, note]) => [n, "K " + KEYS.reduce((m, x, i) => (k.includes(x.id) ? m | (1 << i) : m), 0).toString(16).toUpperCase(), note]);

// ── 단계 ── [제목, 그림, 할 일[], 성공 확인, 막히면]
const parts = [
  ["1부", "전자 부품부터", "모형은 잠시 치워 두세요. 책상 위에서 보드가 살아 있는지 먼저 확인합니다. 여기서 되면 나중에 문제가 생겨도 전선만 보면 됩니다.", [
    ["Pico에 MicroPython 넣기", F.boot(), ["맥북에 <a href='https://thonny.org'>Thonny</a>를 설치하고 엽니다.", "Pico의 흰 버튼(BOOTSEL)을 <b>누른 채로</b> USB 케이블을 꽂고, 2초 뒤 손을 뗍니다. 아직 다른 선은 없습니다.", "Thonny 오른쪽 아래 글자를 눌러 <b>인터프리터 설정(Configure interpreter)</b> → <b>Install or update MicroPython</b>을 엽니다.", "종류(variant)는 <b>Raspberry Pi Pico</b>로 고르고 설치(Install)를 누릅니다. 보드에 Pico 2나 W라고 적혀 있으면 그 이름을 고릅니다."], "Thonny 아래쪽 Shell 창에 <code>&gt;&gt;&gt;</code> 가 보입니다.", "아무 반응이 없으면 케이블을 바꿔 보세요. 충전만 되는 케이블이 많습니다. 이미 설치해 둔 Pico라면 이 단계는 건너뜁니다."],
    ["펌웨어(main.py) 넣기", "", [`<a href="${REPO}firmware/main.py">firmware/main.py</a>를 열고 오른쪽 위 내려받기(Download raw file) 단추로 저장합니다.`, "Thonny에서 그 파일을 엽니다. 첫 줄에 <b>MPR121</b>이 보이면 맞는 파일입니다.", "메뉴 <b>파일 → 다른 이름으로 저장(Save as)</b> → <b>Raspberry Pi Pico</b> → 이름은 정확히 <code>main.py</code>.", "초록색 실행 단추(F5)를 누릅니다."], "Shell에 아래처럼 나옵니다. 아직 보드를 안 꽂았으니 <b>not found가 정상</b>입니다.<pre># clarinet board v2-mpr121 starting\n# board A not found (I2C0: SDA=GP0, SCL=GP1)\n# board B not found (I2C1: SDA=GP2, SCL=GP3)</pre>", "저장이 안 되면 Shell을 누르고 Ctrl+C로 멈춘 뒤 다시 저장하세요."],
    ["Pico를 브레드보드에 꽂기", breadboard(1), ["<b>USB 케이블을 뽑습니다.</b> 앞으로도 선을 만질 때는 항상 먼저 뽑습니다.", "USB 구멍이 <b>왼쪽 끝</b>을 향하게 놓고, 가운데 골짜기를 걸쳐 핀 40개를 맞춥니다.", "양쪽을 번갈아 가며 끝까지 누릅니다."], "Pico가 평평하고 핀이 휘지 않았습니다. 아래 줄 맨 왼쪽이 <b>1번</b>, 위 줄 맨 왼쪽이 <b>40번</b>입니다.", "같은 세로줄의 구멍 5개는 속에서 서로 이어져 있습니다. Pico 핀 바로 옆 빈 구멍에 꽂으면 그 핀과 연결됩니다."],
    ["전원 줄 2가닥", breadboard(2), ["<b style='color:#d7261e'>빨간 선</b>: Pico 위 줄 왼쪽에서 <b>5번째 핀(36번, 3V3)</b> → 빨간 + 줄.", "<b>검은 선</b>: Pico 위 줄 왼쪽에서 <b>3번째 핀(38번, GND)</b> → − 줄."], "핀 번호를 소리 내어 다시 셉니다. 왼쪽부터 40, 39, <b>38</b>, 37, <b>36</b>.", "40번(VBUS)은 5V입니다. 빨간 선을 40번에 꽂으면 터치 보드가 망가질 수 있습니다. 또 + 줄의 색선이 보드 중간에 끊겨 있는 제품은 양쪽을 짧은 선으로 이어 주세요."],
    ["터치 보드 A 연결", breadboard(3), ["보드 하나에 네임펜으로 <b>A</b>라고 씁니다.", "가운데 골짜기를 걸쳐 꽂습니다. 0~11번 핀이 아래쪽입니다.", "<b>3.3V(또는 VCC)</b> → + 줄, <b>GND</b> → − 줄.", "<b style='color:#a87800'>SDA</b> → Pico <b>1번</b>(아래 줄 첫 번째), <b style='color:#1479d1'>SCL</b> → Pico <b>2번</b>.", "IRQ와 ADD(ADDR)는 비워 둡니다."], "선 4가닥의 양쪽 끝을 하나씩 손가락으로 따라가며 확인했습니다.", "핀 순서는 제품마다 다릅니다. <b>그림의 위치가 아니라 보드에 인쇄된 글자</b>를 보고 꽂으세요. 보드 폭이 달라 골짜기에 안 맞으면 수-암 점퍼선으로 핀에 직접 끼워도 됩니다."],
    ["터치 보드 B 연결", breadboard(4), ["다른 보드에 <b>B</b>라고 쓰고 A의 오른쪽에 꽂습니다.", "<b>3.3V</b> → + 줄, <b>GND</b> → − 줄 (A와 같음).", "<b style='color:#a87800'>SDA</b> → Pico <b>4번</b>, <b style='color:#1479d1'>SCL</b> → Pico <b>5번</b>. 3번은 건너뜁니다.", "USB를 꽂고 Thonny에서 <b>Stop/Restart</b> 후 main.py를 열어 F5로 실행합니다."], "Shell에 두 줄 모두 <b>ready</b>가 나옵니다.<pre># board A ready (I2C0: SDA=GP0, SCL=GP1)\n# board B ready (I2C1: SDA=GP2, SCL=GP3)</pre>", "not found가 나온 보드만 봅니다. ① USB를 뽑고 SDA와 SCL이 바뀌었는지 ② 빨강·검정이 맞는지 ③ 핀이 끝까지 들어갔는지. 다시 꽂고 F5."],
    ["연습 패드 2개로 첫 시험", breadboard(5) + shot("app_two", "엄지 T 패드를 만졌을 때의 디버그 페이지"), ["USB를 뽑고, 손톱만 한 구리 테이프 2장을 책상에 붙입니다.", "전선으로 보드 A의 <b>0번 ↔ 패드 하나</b>, <b>7번 ↔ 다른 패드</b>를 잇습니다. 벗긴 전선 끝을 테이프로 눌러 붙이면 됩니다.", "<b>Thonny를 완전히 종료(Cmd+Q)</b>한 뒤, 패드에서 손을 떼고 USB를 꽂습니다.", `크롬에서 <a href="${SITE}">디버그 페이지</a>를 열고 <b>USB 보드 → 보드 연결</b>을 누릅니다. 창에 뜨는 목록에서 Pico(Board in FS mode 또는 usbmodem)를 고릅니다.`, "패드를 하나씩 만져 봅니다."], "0번 패드를 만지면 그림의 <b>T</b>가 주황색이 되고 <code>K 1</code>, 7번 패드는 <b>REG</b>와 <code>K 80</code>. 손을 떼면 <code>K 0</code>.", "목록에 Pico가 없거나 연결 오류가 나면 Thonny가 아직 켜져 있는 경우가 많습니다. 터치가 이상하면 손을 뗀 채 USB를 뺐다 다시 꽂으세요. 켜지는 순간을 ‘안 만진 상태’로 기억하기 때문입니다."],
  ]],
  ["2부", "모형 맞춰 보기", "전선을 넣기 전에 빈 모형으로 한 번 끼워 봅니다. 접착제는 맨 마지막까지 쓰지 않습니다.", [
    ["조각 확인하기", under("explode", ["벨", "아랫관 (A·B)", "윗관 (A·B)", "배럴", "마우스피스"], 178), ["책상에 그림 순서대로 놓습니다. 윗관과 아랫관은 각각 두 쪽이라 모두 <b>7조각</b>입니다.", "윗관과 아랫관을 구별합니다. 한쪽에 <b>넓은 입구 가까이 네모 자리 3개가 세로로 이어져</b> 있으면 아랫관입니다. 12단계 지도와 비교하면 확실합니다.", "각 반쪽 <b>안쪽</b>에 ‘윗A, 윗B, 아래A, 아래B’라고 적습니다. A는 동그란 자리 3개가 나란한 쪽입니다.", "전선 구멍 24개에 전선을 한 번씩 넣어 막힌 곳이 없는지 봅니다. 막혔으면 이쑤시개로 뚫습니다."], "7조각이 있고, 키 자리마다 옆이나 아래에 작은 구멍이 있습니다.", "윗관이 반으로 갈라져 있지 않거나 구멍이 패드 자리 한가운데에 있으면 이전 버전 모형입니다. 멈추고 먼저 알려 주세요."],
    ["돌려 잠그는 법 연습", F.bay(), ["윗관 두 쪽을 맞대고 종이테이프로 두세 군데 감습니다. 아랫관도 똑같이 합니다.", "윗관의 돌기 3개를 아랫관 입구의 홈 3개에 맞춰 끝까지 넣습니다.", "입 대는 쪽에서 내려다보며 윗관을 <b>시계 방향으로 약 40°</b> 돌립니다.", "반대로 돌려 빼고, 테이프도 풀어 둡니다."], "앞면의 둥근 자리 6개(L1~L3, R1~R3)가 <b>한 줄로</b> 섭니다.", "뻑뻑하면 힘주지 말고 돌기와 홈의 프린트 찌꺼기를 사포나 칼로 조금씩 다듬으세요. 세게 돌리면 돌기가 부러집니다."],
  ]],
  ["3부", "터치 패드 24개 만들기", "가장 오래 걸리는 부분입니다. 하나를 끝까지 만들어 시험한 다음 나머지를 하세요. 여분으로 한두 개 연습해도 좋습니다.", [
    ["구리 테이프 오리고 전선 달기", F.tape(), [`<a href="${REPO}hardware/model/copper-cut-template.pdf">재단 도안 PDF</a>를 <b>실제 크기 100%</b>로 인쇄하고, 도안의 50mm 선을 자로 재서 확인합니다.`, "둥근 것 7개, 아래 꼬리 네모 6개, 옆 꼬리 네모 11개를 오립니다. 뒷면 종이는 아직 떼지 않습니다.", "전선 24가닥을 1m씩 자르고 한쪽 끝을 5mm 벗깁니다.", "꼬리 <b>앞면(구리색 면)</b>에 전선 끝을 붙입니다. <b>납땜</b>: 책상 위에서 1~2초만 짧게. <b>납땜이 없으면</b>: 접착면도 전기가 통하는 구리 테이프(双导) 조각을 전선 위에 덮고 손톱으로 세게 누릅니다.", "전선을 뒷면 쪽으로 직각으로 꺾습니다."], "전선을 살짝 당겨도 떨어지지 않습니다.", "<b>모형에 붙인 뒤에는 납땜하지 마세요.</b> 플라스틱이 녹습니다. 인두는 300°C가 넘으니 학생은 어른과 함께, 창문을 열고 하세요."],
    ["모형에 붙이기", F.insert() + F.flag(), ["전선의 <b>반대쪽 끝</b>을 모형 <b>바깥에서 안쪽으로</b> 구멍에 넣고, 안쪽에서 살살 당깁니다.", "뒷면 종이를 떼고 패드를 얕은 자리에 맞춰 붙입니다. 꼬리는 홈 안으로 눌러 넣습니다.", "숟가락 등으로 문질러 가장자리까지 붙입니다.", "빠져나온 전선 끝에 바로 <b>이름표</b>를 붙입니다. 종이테이프에 키 이름과 핀 번호를 씁니다. 예: <b>L1 A-1</b>. 번호는 다음 12단계 지도에 있습니다.", "이름표 쪽 끝을 8mm 벗깁니다."], "패드가 옆 패드와 닿지 않고, 이름표가 다음 단계의 지도와 같습니다.", "이름표를 먼저 붙이면 구멍을 못 지나갑니다. 넣은 다음에 붙이세요."],
    ["지도 보고 24개 자리 찾기", `<div class="maps">${keyMap("upA", "윗관 A · 10개")}${keyMap("upB", "윗관 B · 3개")}${keyMap("loA", "아랫관 A · 8개")}${keyMap("loB", "아랫관 B · 3개")}</div>`, ["반쪽 하나를 그림과 같은 방향으로 세웁니다. 튀어나온 끼움부가 아래입니다.", "검은 글자가 <b>키 이름</b>, 갈색 글자가 <b>꽂을 보드와 핀 번호</b>입니다. A-1은 보드 A의 1번 핀입니다.", "윗A → 윗B → 아래A → 아래B 순서로, 위에서 아래로 붙입니다."], "10 + 3 + 8 + 3 = 24개를 모두 붙였습니다.", "TG#과 LP C#은 옆면 끝에 있어 비스듬히 보입니다. 모형을 살짝 돌려 찾으세요."],
    ["반쪽마다 바로 시험하기", `<div class="strips">${pinStrip}</div>`, ["USB를 뽑고, 방금 만든 반쪽의 전선을 이름표대로 보드 핀 바로 아래 구멍에 꽂습니다. 위 표에서 숫자가 핀, 글자가 키입니다.", "패드에서 손을 떼고 USB를 꽂은 뒤 디버그 페이지에서 <b>보드 연결</b>.", "패드를 하나씩 만지고 떼며 점검표에 ✓가 생기는지 봅니다.", "끝나면 USB를 뽑고 전선을 모두 뺍니다. 네 반쪽 모두 반복합니다."], "반쪽마다 붙인 개수만큼 <b>✓ 정상</b>이 나옵니다.", "하나가 안 되면 여기서 고칩니다. 관을 닫으면 고치기 어렵습니다. 전선을 바꿔 꽂은 경우는 이름표만 다시 확인하고, 아예 반응이 없으면 꼬리와 전선이 붙은 곳을 다시 누르거나 납땜합니다."],
  ]],
  ["4부", "클라리넷으로 조립하기", "전선은 모두 벨 쪽으로 나갑니다. 아직 접착제는 쓰지 않고 테이프로만 고정합니다.", [
    ["전선 눕히고 두 쪽 닫기", `<div class="stack"><figure>${svg(900, 190, img("wireA"), "윗관 A 안쪽 전선", "wide")}<figcaption>전선을 가운데 홈에 눕혀 끼움부(벨 쪽)로 모읍니다. 윗관 A의 안쪽 모습.</figcaption></figure>${svg(900, 430, img("close") + T(120, 145, "A", { s: 34 }) + T(20, 410, "B", { s: 34, a: "start" }) + T(458, 226, "맞춤 핀 6개", { a: "start", f: "#d7261e" }), "맞춤 핀을 끼우고 두 쪽을 닫는 그림", "wide")}</div>`, ["필라멘트를 7mm 길이로 12개 자릅니다. 관 하나에 6개씩입니다.", "B쪽 이음면의 구멍 6개에 핀을 꽂습니다. 절반쯤 튀어나와야 합니다.", "두 쪽의 전선을 가운데 홈에 눕히고 군데군데 작은 테이프로 고정합니다.", "A를 덮어 핀을 맞추고 닫습니다. <b>전선이 이음면에 끼지 않았는지</b> 한 바퀴 둘러봅니다.", "종이테이프로 세 군데를 감습니다. 패드 위는 피합니다. 아랫관도 똑같이 합니다."], "틈이 거의 없고, 윗관 아래로 전선 <b>13가닥</b>, 아랫관 아래로 <b>11가닥</b>이 나옵니다.", "닫히지 않으면 누르지 말고 다시 여세요. 거의 항상 전선이 끼었거나 핀이 깁니다."],
    ["윗관 전선을 아랫관에 통과시켜 잠그기", under("thread", ["윗관", "아랫관", "", ""], 172, arrow(`M${pts("thread")[2][0] + 50} 40H${pts("thread")[2][0] - 60}`)), ["윗관 전선 13가닥을 길이가 조금씩 어긋나게 모아 끝을 테이프로 감습니다. 뾰족한 한 묶음이 됩니다.", "아랫관 입구로 넣어 아래로 빼냅니다. 안에서 걸리면 살살 돌리며 밀어 넣습니다.", "전선을 당겨 팽팽하게 한 뒤 두 관을 끼웁니다.", "윗관을 시계 방향으로 40° 돌려 잠급니다."], "L1~L3와 R1~R3가 한 줄이고, 아랫관 끝으로 전선 <b>24가닥</b>이 나옵니다.", "돌릴 때 뻑뻑하면 멈추세요. 전선이 끼움부에 끼었을 수 있습니다."],
    ["벨, 배럴, 마우스피스 끼우기", `<div class="stack">${under("bell", ["벨", "아랫관", ""], 40, arrow("M520 185H440"))}${under("top", ["윗관", "배럴", "마우스피스"], 200, "")}</div>`, ["전선 24가닥을 벨의 좁은 쪽으로 넣어 넓은 쪽으로 뺍니다.", "벨을 아랫관에 끼우고 돌려 잠급니다.", "배럴을 윗관 위에, 마우스피스를 배럴 위에 끼우고 각각 40° 돌립니다. 여기에는 전선이 없습니다."], "살짝 들어도 빠지는 조각이 없습니다.", "마우스피스는 모양만 있는 부품입니다. 불어도 소리가 나지 않습니다."],
    ["전선 24가닥을 보드에 꽂기", `<div class="strips">${pinStrip}</div>`, ["USB를 뽑습니다.", "보드 A의 0번부터 11번까지, 그다음 보드 B의 0번부터 11번까지 <b>번호 순서대로</b> 이름표를 찾아 꽂습니다.", "핀과 <b>같은 세로줄</b>의 빈 구멍에 끝까지 넣습니다.", "벨 근처에서 전선 묶음을 테이프로 브레드보드에 고정합니다. 당겨져도 빠지지 않게 합니다."], "보드마다 12가닥씩, 남는 전선이 없습니다.", "벗겨진 전선 끝끼리 닿으면 두 키가 함께 켜집니다. 조금씩 벌려 주세요."],
  ]],
  ["5부", "시스템 시험", "이제 전체를 켜고 확인합니다. 순서대로 통과하면 완성입니다.", [
    ["24개 모두 확인하기", shot("app_connect", "보드 연결됨 상태") + shot("app_done", "24개가 모두 정상인 점검표"), ["Thonny가 꺼져 있는지 확인하고, <b>클라리넷을 책상에 둔 채 손을 떼고</b> USB를 꽂습니다.", `크롬에서 <a href="${SITE}">디버그 페이지</a> → <b>USB 보드</b> → <b>보드 연결</b>.`, "아무것도 만지지 않고 10초 기다립니다. <code>K 0</code>만 나와야 합니다.", "<b>처음부터 다시</b>를 누르고 T부터 TG#까지 하나씩 만지고 뗍니다."], "<b>확인 완료 24 / 24</b>. 만진 키만 켜지고 다른 키는 켜지지 않습니다.", "아래 ‘증상으로 찾기’ 표를 보세요."],
    ["여러 키를 함께 잡아 보기", `<table><thead><tr><th>만지는 키</th><th>화면</th><th>운지표의 음</th></tr></thead><tbody>${chords.map((r) => `<tr><td>${r[0]}</td><td><code>${r[1]}</code></td><td>${r[2]}</td></tr>`).join("")}</tbody></table>`, ["왼손은 위, 오른손은 아래로 실제 클라리넷처럼 잡습니다.", "표의 조합을 하나씩 잡고 ‘지금 상태’의 글자를 비교합니다.", "조합마다 3번씩 반복합니다."], "7가지가 모두 표와 같습니다. 가장 중요한 것은 8개를 함께 누르는 <b>K 47F</b>입니다.", "글자가 다르면 그림에서 어느 키가 꺼져 있거나 더 켜져 있는지 보고 그 키만 고칩니다."],
    ["10분 써 보고 접착하기", "", ["10분 동안 운지를 바꿔 가며 잡아 봅니다. 저절로 켜지거나 안 떨어지는 키를 적습니다.", "USB를 뺐다 꽂고 다시 연결해서 24 / 24가 또 나오는지 봅니다.", "모두 통과하면 테이프를 <b>한 군데씩</b> 떼고, 그 자리 이음선에 순간접착제를 점처럼 조금만 넣고 1분 누릅니다.", "조각끼리 돌려 끼운 곳에는 <b>바르지 않습니다.</b> 나중에 분리해야 합니다."], "접착 뒤에도 24 / 24가 나옵니다. <b>완성입니다.</b>", "접착제는 되돌릴 수 없습니다. 하나라도 불안하면 테이프 상태로 며칠 더 써도 괜찮습니다. 손가락에 붙지 않게 장갑을 끼고 환기하세요."],
  ]],
];
const trouble = [
  ["안 만졌는데 켜진다", "손을 떼고 USB를 다시 꽂기 → 벗겨진 전선끼리 닿았는지 → 그래도면 main.py의 TOUCH_THRESHOLD 12를 20으로, RELEASE_THRESHOLD 6을 10으로 바꿔 저장"],
  ["만져도 안 켜진다", "전선이 핀과 같은 세로줄인지 → 꼬리와 전선이 붙은 곳 → 그래도면 TOUCH_THRESHOLD를 8로, RELEASE_THRESHOLD를 4로"],
  ["다른 키가 켜진다", "두 전선을 바꿔 꽂은 것. 켜진 키와 만진 키의 전선을 서로 바꾸기"],
  ["두 키가 같이 켜진다", "이웃한 구리 테이프나 전선 끝이 닿아 있음. 벌리거나 칼로 틈 내기"],
  ["12개가 한꺼번에 안 된다", "그 보드의 연결선 4가닥 문제. T~LP F는 보드 A, LP F#~TG#은 보드 B"],
  ["신호 줄이 하나도 없다", "Thonny 완전히 종료 → USB 다시 꽂기 → 크롬에서 다시 연결 → 데이터용 케이블인지"],
  ["연결 창에 Pico가 없다", "크롬인지 확인(사파리는 안 됨) → 케이블 교체 → 다른 USB 포트"],
];
let no = 0;
const body = parts.map(([p, t, intro, steps], pi) => `
<section class="part" id="p${pi + 1}"><header><h2>${p}. ${t}</h2><p>${intro}</p></header>
${steps.map(([h, fig, todo, ok, help]) => { no++; return `<article class="step" id="s${no}"><div class="num">${no}</div><div class="in"><h3>${h}</h3>${fig}<ol>${todo.map((x) => `<li>${x}</li>`).join("")}</ol><div class="ok"><b>되면 다음으로</b><div>${ok}</div></div><div class="help"><b>주의·막히면</b><div>${help}</div></div><label class="done"><input type="checkbox" id="c${no}"> ${no}단계 끝</label></div></article>`; }).join("")}
</section>`).join("");

const css = `
:root{color-scheme:light;--ink:#111;--cu:#d98040;--sun:#ffd83d}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:70px}
body{margin:0;background:#fff;color:var(--ink);font:17px/1.65 "Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;overflow-x:clip;word-break:keep-all;overflow-wrap:break-word}
a{color:#0b57b0}h1,h2,h3,p{margin:0}h1{font-size:clamp(34px,6vw,52px);line-height:1.1;font-weight:900}h2{font-size:clamp(28px,4vw,40px);line-height:1.15;font-weight:900}h3{font-size:26px;line-height:1.3;font-weight:800;margin-bottom:14px}
.top,.part>header,.pre,.end{padding-inline:max(5vw,16px)}.top>*,.part>header>*,.pre>*,.end>*{max-width:1000px;margin-inline:auto}
.top{background:var(--sun);padding-block:36px 28px}.top p{margin-top:12px;max-width:1000px;font-size:18px}.top .fig{margin-top:20px;border:0}
nav{display:flex;gap:8px;overflow-x:auto;padding:10px max(5vw,16px);background:#111;position:sticky;top:0;z-index:2}nav a{flex:none;color:#fff;text-decoration:none;padding:8px 12px;border-radius:6px;font-weight:700;font-size:15px}nav span{flex:none;margin-inline-start:auto;color:var(--sun);font-weight:800;padding:8px 0;font-size:15px}
.pre,.end{padding-block:36px}.pre h2,.end h2{margin-bottom:14px}.pre h2:not(:first-child){margin-top:36px}
.part>header{background:#111;color:#fff;padding-block:26px}.part>header p{margin-top:8px;max-width:1000px}
.step{display:grid;grid-template-columns:110px minmax(0,1fr);gap:20px;max-width:1040px;margin:auto;padding:36px 20px;border-bottom:3px solid #111}.num{font-size:84px;line-height:.9;font-weight:900}
.fig{margin:0 0 16px;overflow-x:auto;background:#fff}.fig svg{display:block;width:100%;height:auto;font-family:inherit}.shot img{display:block;width:100%;max-width:720px;border:2px solid #111;border-radius:8px}
figure{margin:0}figcaption{font-weight:700;font-size:16px;line-height:1.4;text-align:center;margin:-6px 0 14px}
.parts{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px}.parts figcaption b{display:block;color:#a34d12}.parts .fig{margin:0 0 8px}
.two,.three,.four,.maps{display:grid;gap:16px;grid-template-columns:repeat(2,minmax(0,1fr))}.three{grid-template-columns:repeat(3,minmax(0,1fr))}.maps figcaption{font-size:20px;font-weight:900;margin:0 0 6px;border-top:3px solid #111;padding-top:8px}
ol{margin:0 0 18px;padding-inline-start:1.5em}li{margin-bottom:8px;padding-inline-start:4px}li::marker{font-weight:900}
.ok,.help{display:grid;grid-template-columns:120px minmax(0,1fr);gap:14px;padding:12px 14px;border-radius:6px;margin-bottom:10px}.ok{background:#e2f4e4}.help{background:#fdeae7}.ok>b{color:#1c6b2a}.help>b{color:#b3201a}
code,pre{font-family:ui-monospace,Menlo,"Noto Sans KR",monospace;font-size:15px}code{background:#eee;padding:1px 5px;border-radius:4px}pre{background:#111;color:#fff;padding:12px;border-radius:6px;overflow-x:auto;margin:8px 0 0;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
.done{display:inline-flex;align-items:center;gap:10px;min-height:44px;font-weight:800;cursor:pointer}.done input{width:26px;height:26px;accent-color:#111}.step.fin .num{color:#2f8f41}
.strip{margin-bottom:14px}.strip>div{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));border:2px solid #111;border-radius:6px;overflow:hidden}.strip span{text-align:center;font-weight:800;font-size:15px;padding-bottom:6px;border-inline-start:1px solid #999}.strip span:first-child{border:0}.strip i{display:block;font-style:normal;background:#5b3fa0;color:#fff;margin-bottom:4px}
table{width:100%;border-collapse:collapse;margin-bottom:18px}th,td{text-align:start;padding:10px 8px;border-bottom:1px solid #999;vertical-align:top}th{border-bottom:3px solid #111}
.tools{columns:2;padding-inline-start:1.2em;margin:0}.warn{background:var(--sun);padding:16px 18px;border-radius:6px;font-weight:600}.warn ul{margin:0;padding-inline-start:1.2em}
@media(max-width:640px){.step{grid-template-columns:minmax(0,1fr);gap:8px;padding:26px 16px}.num{font-size:60px}.step .wide svg{min-width:600px}.parts{grid-template-columns:repeat(2,minmax(0,1fr))}.three,.maps{grid-template-columns:minmax(0,1fr)}.ok,.help{grid-template-columns:minmax(0,1fr);gap:2px}.strip>div{grid-template-columns:repeat(6,minmax(0,1fr))}.tools{columns:1}}
@media print{@page{size:A4;margin:12mm}body{font-size:12.5px;line-height:1.5;print-color-adjust:exact;-webkit-print-color-adjust:exact}nav{display:none}.top{padding-block:20px}.pre,.end{padding-block:16px}.step{grid-template-columns:58px minmax(0,1fr);gap:10px;padding:16px 4px}.num{font-size:46px}h1{font-size:34px}h2{font-size:23px}h3{font-size:18px;margin-bottom:8px}.top p{font-size:14px}figcaption{font-size:11.5px}li{margin-bottom:3px}ol{margin-bottom:8px}.fig{margin-bottom:8px}.part{break-before:page}.step{break-inside:avoid}h3,figure,.ok,.help,tr{break-inside:avoid}.ok,.help{padding:7px 10px;margin-bottom:6px;grid-template-columns:86px minmax(0,1fr)}code,pre{font-size:11px}.shot img{max-width:410px}.shot{text-align:center}.maps{gap:2px 16px}.maps figcaption{font-size:13px;padding-top:3px;margin:0}.maps .fig{max-width:188px;margin:0 auto 2px}.three .fig{max-width:150px;margin-inline:auto}.two .fig{max-width:210px;margin-inline:auto}.four{grid-template-columns:repeat(4,minmax(0,1fr))}.strip span{font-size:10px}.done{min-height:0}.done input{width:16px;height:16px}th,td{padding:5px 6px}.parts{grid-template-columns:repeat(4,minmax(0,1fr))}a{color:inherit}}
`;
const html = `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><title>센서 클라리넷 조립 설명서</title>
<meta name="claude:search" content="센서 클라리넷을 처음부터 조립하고 시험하는 그림 설명서. 전자 부품 연결, 구리 테이프 터치 패드 24개, 3D 프린팅 모형 조립, 크롬 디버그 페이지 시험까지 ${no}단계를 체크하며 따라 한다. 가구 조립 설명서 같은 흑백 선 그림과 노란 표지.">
<meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>
${defs}
<header class="top"><h1>센서 클라리넷 조립 설명서</h1><p>처음 하는 사람을 위한 그림 설명서입니다. ${no}단계를 순서대로 하고, 초록 칸의 결과가 나온 뒤에 다음으로 넘어가세요.</p>${under("cover", ["벨", "아랫관", "윗관", "배럴", "마우스피스"], 192).replace('fill="#fff"', 'fill="none"')}</header>
<nav><a href="#pre">준비물</a>${parts.map((p, i) => `<a href="#p${i + 1}">${p[0]} ${p[1]}</a>`).join("")}<a href="#fix">증상으로 찾기</a><span id="prog"></span></nav>
<section class="pre" id="pre"><h2>책상에 꺼내 놓기</h2>${F.parts()}<h2>도구</h2><ul class="tools"><li>맥북과 크롬</li><li>전선 탈피기, 가위, 칼, 자</li><li>종이테이프와 네임펜 (이름표, 임시 고정)</li><li>인두와 납, 또는 접착면도 전기가 통하는 구리 테이프(双导)</li><li>순간접착제 (맨 마지막에만)</li><li>A4로 인쇄한 구리 테이프 재단 도안</li></ul>
<h2>세 가지 약속</h2><div class="warn"><ul><li>선을 꽂거나 뺄 때는 <u>USB부터 뽑는다.</u></li><li>빨간 선은 3.3V에만. <u>5V(40번 핀)에는 절대 꽂지 않는다.</u></li><li>USB를 꽂는 순간에는 <u>패드에서 손을 뗀다.</u></li></ul></div></section>
${body}
<section class="end" id="fix"><h2>증상으로 찾기</h2><table><thead><tr><th>증상</th><th>왼쪽부터 순서대로 확인</th></tr></thead><tbody>${trouble.map(([a, b]) => `<tr><td><b>${a}</b></td><td>${b}</td></tr>`).join("")}</tbody></table>
<h2>지금 되는 것과 아직 안 되는 것</h2><p>완성된 클라리넷은 현재 <b>디버그 페이지에서만</b> 연결됩니다. 운지 연습 화면은 아직 키보드·마우스 입력을 쓰고, 센서 입력 전환과 운지 판정, 마이크 음정 분석은 준비 중입니다.</p><p style="margin-top:12px">이 설명서는 설계 파일과 펌웨어를 바탕으로 만들었고, 실물로 끝까지 조립해 검증한 것은 아닙니다. 그림의 앱 화면은 가짜 신호로 찍은 예시입니다. 보드 핀 순서, 구멍 크기, 터치 감도는 실물과 다를 수 있으니 다른 점이 있으면 적어 두세요.</p></section>
<script>{
const boxes=[...document.querySelectorAll('.done input')],key='clarinet-assembly';let s={};
try{s=JSON.parse(localStorage.getItem(key))||{}}catch(_){}
const draw=()=>{boxes.forEach(b=>b.closest('.step').classList.toggle('fin',b.checked));document.getElementById('prog').textContent=boxes.filter(b=>b.checked).length+' / '+boxes.length+' 끝'};
boxes.forEach(b=>{b.checked=!!s[b.id];b.addEventListener('change',()=>{s[b.id]=b.checked;try{localStorage.setItem(key,JSON.stringify(s))}catch(_){}draw()})});draw();
}</script></body></html>`;
fs.writeFileSync(dir + "index.html", html);
console.log("단계", no, "글자", html.length);
