// 3D 프린팅 클라리넷 모형 — 5조각 (마우스피스 · 배럴 · 윗관 · 아랫관 · 벨)
// OpenSCAD 파일. 맨 위 숫자만 바꾸면 모든 조각이 다시 계산된다.
// 조각 하나만 내보내기:  openscad -D 'part="upper"' -o upper.stl clarinet.scad
//   part = "mouthpiece" | "barrel" | "upper_A" | "upper_B" | "lower_A" | "lower_B" | "bell" | "fit_test"(결합 시험) | "all"(조립 미리보기)
//   (윗관·아랫관은 반으로 갈라 A·B 두 쪽으로 출력. "upper"/"lower" 는 통짜 참고용)
//
// ⚠ 모든 치수는 첫 시제품용 대략값이다. 학생 클라리넷을 재서 고친다.
// 단위: mm

part = "all";

// ── 몸통 ──
body_d     = 34;    // 바깥 지름 (실제 악기보다 조금 굵게: 센서 홈 공간)
channel_d  = 14;    // 관 속 전선 통로 지름

// ── 조각 길이 (끼움부 제외 몸통 길이) ── 끼움부 20 + 몸통 ≤ 256 (Bambu X1C·P1S·A1)
mouthpiece_len = 70;
barrel_len     = 60;
upper_len      = 225;
lower_len      = 225;
bell_len       = 120;
bell_bottom_d  = 70;   // 벨 아래 끝 바깥 지름

// ── 끼움 결합 (위 조각의 끼움부가 아래 조각 소켓으로 들어감, 볼트 없음) ──
joint_type  = "bayonet"; // "bayonet" = 돌기를 L자 홈에 넣고 약 40° 돌려 잠금 (전선이 거의 안 꼬임, 추천)
                         // "thread"  = 나사산으로 여러 바퀴 돌려 조임 (전선이 꼬이므로 커넥터를 빼고 조립)
tenon_d     = 24;    // 끼움부 지름
tenon_len   = 20;    // 끼움부 길이
fit_gap     = 0.2;   // 소켓 틈새 (한쪽). 결합 시험 조각으로 0.15~0.3 사이에서 맞춘다

// 바요넷: 끼움부 둘레의 돌기 3개 → 소켓의 L자 홈(세로로 넣고 → 옆으로 돌려 잠금)
lug_count     = 3;
lug_w         = 5;    // 돌기 폭 (둘레 방향)
lug_h         = 3.2;  // 돌기 높이 (길이 방향)
lug_out       = 1.6;  // 돌기가 튀어나온 정도
lug_from_tip  = 5;    // 끼움부 끝에서 돌기 가운데까지
lock_angle    = 40;   // 돌려 잠그는 각도
slot_gap      = 0.3;  // 홈 틈새 (한쪽)
lug_angle0    = 90;   // 첫 돌기 위치 (90 = 오른쪽). 앞(0)·뒤(180) 센서 홈과 겹치지 않게

// 나사산: 기울어진 원을 비틀어 올린 굵은 나사 (프린트에 유리한 둥근 산)
thread_pitch  = 6;    // 한 바퀴에 나아가는 거리
thread_depth  = 1.0;  // 산 깊이 (반지름 방향 출렁임)
thread_gap    = 0.3;  // 나사 틈새 (한쪽)

// ── 터치 패드 (구리 테이프) ── 2026-12-13: 버튼·터치 모듈 대신 MPR121 + 구리 테이프로 변경
// 패드 자리를 얕게 파서 구리 테이프를 붙일 위치를 표시한다.
// 전선은 패드 가운데가 아니라 패드 가장자리 밖 "꼬리 홈" 끝의 구멍으로 나온다:
//   전선 끝을 꼬리 홈에 눕히고 → 구리 테이프의 꼬리(혀) 부분으로 덮어 납땜/접착.
//   그래서 납땜 혹이 손가락이 닿는 패드 한가운데에 생기지 않는다.
hole_pad_d = 11;                 // 손가락 구멍 키(T, L1~L3, R1~R3): 지름 11mm 원
lever_pad_w = 7;  lever_pad_h = 11;   // 레버 키: 7 × 11mm 둥근 사각형 (둘레 방향 × 길이 방향)
pad_depth = 0.4;                 // 패드 자리 깊이 (구리 테이프 두께보다 조금 깊게)
pad_wire_d = 2.5;                // 꼬리 끝 → 관 속 전선 구멍
tab_w = 3.5;                     // 꼬리 홈 폭 (전선 + 납땜 자리)
tab_off = 3;                     // 패드 가장자리에서 전선 구멍 가운데까지
tab_depth = 1.0;                 // 꼬리 홈 깊이 (패드보다 깊게: 전선·납땜 혹이 들어가도록)

// ── 반으로 가르기 (윗관·아랫관) ── 배선을 쉽게 하려고 길이 방향으로 두 쪽
split_angle = 135;               // 이음선 방향 (반대쪽은 split_angle - 180 = -45). 패드가 이음선에 걸리지 않는 각도
pin_d = 2.0;  pin_depth = 4;     // 맞춤 핀 구멍 (양쪽 모두 구멍 → 1.75mm 필라멘트를 7mm 잘라 끼움)
pin_r = 12;                      // 관 가운데에서 핀 구멍까지 (전선 통로 7 ~ 겉면 17 사이)

$fn = 96;
R = body_d / 2;

// 키 배치: [이름, 종류("hole" = 구멍 키 원형 패드 | "lever" = 레버 키 사각 패드), 몸통 위 끝에서 거리(mm), 각도(도: 0 = 앞, 90 = 오른쪽, 180 = 뒤, -90 = 왼쪽),
//           꼬리 방향("down" = 벨 쪽 | "up" = 마우스피스 쪽 | "cw" = 각도가 커지는 쪽 | "ccw" = 각도가 작아지는 쪽)]
// 꼬리 방향은 옆 패드·이음선과 겹치지 않게 고름 (촘촘한 레버 줄은 손가락이 오지 않는 뒤쪽으로).
// 앱의 키 ID(src/input/keys.js)와 같은 이름. 위치는 대략값 — 실물 클라리넷을 보고 고친다.
UPPER_KEYS = [
  ["a",         "lever",  34,  0, "down"],
  ["throat_gs", "lever", 46, -25, "down"],
  ["register",  "lever",  50, 180, "down"],
  ["thumb",     "hole",   78, 180, "down"],
  ["l1",        "hole",   70,   0, "down"],
  ["l2",        "hole",  105,   0, "down"],
  ["l3",        "hole",  140,   0, "down"],
  ["key_eb",    "lever",  128,  60, "down"],
  ["side1",     "lever",  150,  90, "cw"],
  ["side2",     "lever",  165,  90, "cw"],
  ["side3",     "lever",  180,  90, "cw"],
  ["side4",     "lever",  195,  90, "cw"],
  ["lp_cs",     "lever",  205, -70, "down"],
];
LOWER_KEYS = [
  ["lp_fs",     "lever",  34, -80, "ccw"],
  ["lp_e",      "lever",  49, -80, "ccw"],
  ["lp_f",      "lever",  64, -80, "ccw"],
  ["r1",        "hole",   60,   0, "down"],
  ["r2",        "hole",   95,   0, "down"],
  ["r3",        "hole",  130,   0, "down"],
  ["key_b",     "lever",  125,  60, "down"],
  ["rp_gs",     "lever",  165,  75, "cw"],
  ["rp_fs",     "lever",  180,  75, "cw"],
  ["rp_e",      "lever",  195,  75, "cw"],
  ["rp_f",      "lever",  210,  75, "cw"],
];

// ── 부품 모양 ──

// 패드 자리 하나: 앞(+Y)쪽에 만들고 각도만큼 돌린다.
//   원형(구멍 키) 또는 둥근 사각형(레버 키)을 겉면에서 pad_depth 만큼 파고,
//   패드 가장자리 밖 tab 방향으로 꼬리 홈(tab_depth)을 내서 그 끝에 관 속 전선 구멍을 뚫는다.
function pad_half_u(kind) = kind == "hole" ? hole_pad_d / 2 : lever_pad_w / 2;   // 둘레 방향 반폭
function pad_half_v(kind) = kind == "hole" ? hole_pad_d / 2 : lever_pad_h / 2;   // 길이 방향 반길이

// 겉면에서 depth 만큼만 남기는 껍질 (이것과 겹친 부분만 깎인다)
module skin(depth) difference() { cylinder(r = R + 1, h = 40, center = true); cylinder(r = R - depth, h = 41, center = true); }

// 전선 구멍 위치로 옮기기: 위아래는 z 이동, 둘레 방향은 관 축을 중심으로 회전
module at_wire(kind, tab) {
  if (tab == "down") translate([0, 0, -(pad_half_v(kind) + tab_off)]) children();
  else if (tab == "up") translate([0, 0, pad_half_v(kind) + tab_off]) children();
  else rotate([0, 0, (tab == "cw" ? -1 : 1) * (pad_half_u(kind) + tab_off) / R * 180 / PI]) children();
}

module pad(kind, z, angle, tab) {
  rotate([0, 0, -angle]) translate([0, 0, z]) {
    intersection() {
      skin(pad_depth);
      rotate([-90, 0, 0])
        if (kind == "hole") cylinder(d = hole_pad_d, h = R + 2);
        else hull() for (sx = [-1, 1], sz = [-1, 1])
          translate([sx * (lever_pad_w / 2 - 1.5), sz * (lever_pad_h / 2 - 1.5), 0]) cylinder(r = 1.5, h = R + 2);
    }
    // 꼬리 홈: 패드 안쪽 조금(3mm)부터 전선 구멍까지
    intersection() {
      skin(tab_depth);
      hull() {
        at_wire(kind, tab) rotate([-90, 0, 0]) cylinder(d = tab_w, h = R + 2);
        translate(tab == "down" ? [0, 0, -(pad_half_v(kind) - 3)] : tab == "up" ? [0, 0, pad_half_v(kind) - 3] : [0, 0, 0])
          rotate([0, 0, tab == "cw" ? -(pad_half_u(kind) - 3) / R * 180 / PI : tab == "ccw" ? (pad_half_u(kind) - 3) / R * 180 / PI : 0])
            rotate([-90, 0, 0]) cylinder(d = tab_w, h = R + 2);
      }
    }
    at_wire(kind, tab) rotate([-90, 0, 0]) cylinder(d = pad_wire_d, h = R + 1);   // 꼬리 끝 → 관 속 전선 구멍
  }
}

// ── 결합 모양 ──
// 조립했을 때 위 조각의 z = 0 이 아래 조각의 z = len 과 맞닿는다.
// 끼움부는 z = -tenon_len … 0, 소켓은 z = len - tenon_len … len. 두 쪽을 같은 기준으로 만들어서
// 끝까지 끼우면(바요넷: 돌려 잠그면, 나사: 끝까지 조이면) 앞쪽 키가 저절로 정렬된다.

lug_z = -tenon_len + lug_from_tip;                  // 돌기 가운데 높이 (끼움부 기준)
function arc_deg(len, r) = len / (2 * PI * r) * 360; // 둘레 길이 → 각도

// 고리 모양 조각: 반지름 r1~r2, 높이 h, 각도 a0부터 da만큼
module ring_sector(r1, r2, h, a0, da) {
  rotate([0, 0, a0]) rotate_extrude(angle = da, $fn = 180) translate([r1, 0]) square([r2 - r1, h]);
}

// 나사산 몸통: 중심에서 thread_depth만큼 벗어난 원을 높이에 따라 돌린다 (z0에서 시작, 위로 h)
module thread_body(r, z0, h) {
  translate([0, 0, z0])
    rotate([0, 0, 360 * z0 / thread_pitch])      // 오른나사: 위에서 볼 때 시계 방향으로 돌리면 조여짐
      linear_extrude(height = h, twist = -360 * h / thread_pitch, slices = ceil(h / thread_pitch * 36), $fn = 64)
        translate([thread_depth, 0]) circle(r = r);
}

module tenon() {
  if (joint_type == "thread") {
    thread_body(tenon_d / 2 - thread_depth, -tenon_len, tenon_len + 0.01);
  } else {
    translate([0, 0, -tenon_len]) cylinder(d = tenon_d, h = tenon_len + 0.01);
    for (i = [0 : lug_count - 1]) {
      a = lug_angle0 + i * 360 / lug_count;
      da = arc_deg(lug_w, tenon_d / 2);
      translate([0, 0, lug_z - lug_h / 2]) ring_sector(tenon_d / 2 - 0.5, tenon_d / 2 + lug_out, lug_h, a - da / 2, da);
    }
  }
}

// 소켓 자리 (아래 조각 위 끝 top에서 깎아 냄)
module socket_cut(top) {
  if (joint_type == "thread") {
    // 끼움부와 같은 기준(top을 0으로 본 높이)으로 나사산을 만들고 틈새만큼 크게
    translate([0, 0, top]) thread_body(tenon_d / 2 - thread_depth + thread_gap, -tenon_len - 1, tenon_len + 2);
  } else {
    translate([0, 0, top - tenon_len - 1]) cylinder(d = tenon_d + 2 * fit_gap, h = tenon_len + 2);
    r1 = tenon_d / 2 - 0.5;
    r2 = tenon_d / 2 + lug_out + slot_gap;
    w = arc_deg(lug_w + 2 * slot_gap, tenon_d / 2);
    zc = top + lug_z;                                  // 잠긴 돌기의 가운데 높이
    for (i = [0 : lug_count - 1]) {
      a = lug_angle0 + i * 360 / lug_count;
      // 가로 홈: 잠긴 자리(a) ~ 들어오는 자리(a + lock_angle)
      translate([0, 0, zc - lug_h / 2 - slot_gap]) ring_sector(r1, r2, lug_h + 2 * slot_gap, a - w / 2, lock_angle + w);
      // 세로 홈: 들어오는 자리에서 소켓 입구까지
      translate([0, 0, zc - lug_h / 2 - slot_gap]) ring_sector(r1, r2, top - zc + lug_h / 2 + slot_gap + 1, a + lock_angle - w / 2, w);
    }
  }
}

// 가운데 관 조각 (배럴, 윗관, 아랫관): 위에 소켓, 아래에 끼움부, 속은 전선 통로
module joint(len, keys, d = body_d) {
  difference() {
    union() {
      cylinder(d = d, h = len);
      tenon();
    }
    translate([0, 0, -tenon_len - 1]) cylinder(d = channel_d, h = len + tenon_len + 2);
    socket_cut(len);
    for (k = keys) pad(k[1], len - k[2], k[3], k[4]);
  }
}

module mouthpiece() {
  difference() {
    union() {
      cylinder(d = body_d - 4, h = mouthpiece_len - 25);
      // 부리 모양: 끝으로 갈수록 납작하게
      hull() {
        translate([0, 0, mouthpiece_len - 25]) cylinder(d = body_d - 4, h = 1);
        translate([0, 2, mouthpiece_len]) scale([1, 0.35, 1]) cylinder(d = body_d - 10, h = 1);
      }
      tenon();
    }
    translate([0, 0, -tenon_len - 1]) cylinder(d = channel_d, h = mouthpiece_len - 20);
  }
}

module barrel() {
  // 배럴은 가운데가 살짝 불룩: 두 원통을 hull로 이어 붙임
  difference() {
    union() {
      hull() {
        cylinder(d = body_d, h = 1);
        translate([0, 0, barrel_len / 2]) cylinder(d = body_d + 3, h = 1);
        translate([0, 0, barrel_len - 1]) cylinder(d = body_d, h = 1);
      }
      tenon();
    }
    translate([0, 0, -tenon_len - 1]) cylinder(d = channel_d, h = barrel_len + tenon_len + 2);
    socket_cut(barrel_len);
  }
}

module bell() {
  // 벨: 위에 소켓, 아래는 넓게 벌어진 입구. 속이 비어 전선 출구(나중엔 Pico 수납)
  difference() {
    cylinder(d1 = bell_bottom_d, d2 = body_d, h = bell_len);
    translate([0, 0, -0.01]) cylinder(d1 = bell_bottom_d - 6, d2 = channel_d, h = bell_len - tenon_len);
    translate([0, 0, bell_len - tenon_len - 2]) cylinder(d = channel_d, h = 4);
    socket_cut(bell_len);
  }
}

// ── 반으로 가르기 ──
// 이음면 = 관 축을 지나고 split_angle 방향을 품은 평면. half = "A"(앞·오른쪽 쪽) / "B"(뒤·왼쪽 쪽)
// 아래 local 좌표: 이음면이 y = 0, A 쪽이 y > 0 (rotate([0,0,-(split_angle-90)]) 로 실제 방향에 맞춤)
module in_seam_frame() rotate([0, 0, -(split_angle - 90)]) children();

module pin_holes(len) {
  // 이음면 양쪽 날개(전선 통로 양옆)에 핀 구멍. 끼움부·소켓(끝 21mm) 근처는 피함
  for (x = [-pin_r, pin_r], z = [25, len / 2, len - 40])
    in_seam_frame() translate([x, 0, z]) rotate([90, 0, 0]) cylinder(d = pin_d, h = 2 * pin_depth, center = true);
}

module half(len, keys, which) {
  difference() {
    intersection() {
      joint(len, keys);
      in_seam_frame() translate([-100, which == "A" ? 0 : -100, -tenon_len - 5]) cube([200, 100, len + tenon_len + 10]);
    }
    pin_holes(len);
  }
}

// 반쪽 출력 방향: 이음면을 바닥에, 길이 방향을 눕혀서
module half_print(len, keys, which) {
  rotate([which == "A" ? 90 : -90, 0, 0]) rotate([0, 0, split_angle - 90]) half(len, keys, which);
}

// 출력 방향으로 놓기: 소켓 쪽을 바닥에(평평한 링), 끼움부는 위로
module print_flip(len) { translate([0, 0, len]) rotate([180, 0, 0]) children(); }

if (part == "mouthpiece") mouthpiece_print();
if (part == "barrel")     print_flip(barrel_len) barrel();
if (part == "upper")      print_flip(upper_len) joint(upper_len, UPPER_KEYS);   // 통짜 (참고용)
if (part == "lower")      print_flip(lower_len) joint(lower_len, LOWER_KEYS);   // 통짜 (참고용)
if (part == "upper_A")    half_print(upper_len, UPPER_KEYS, "A");
if (part == "upper_B")    half_print(upper_len, UPPER_KEYS, "B");
if (part == "lower_A")    half_print(lower_len, LOWER_KEYS, "A");
if (part == "lower_B")    half_print(lower_len, LOWER_KEYS, "B");
if (part == "bell")       bell();
if (part == "all")        assembled();
// 결합 시험 조각: 큰 조각을 뽑기 전에 끼움 틈새(fit_gap)를 확인. 같은 것을 2개 뽑아 서로 끼워 본다.
if (part == "fit_test")   print_flip(25) joint(25, []);

// 마우스피스는 끼움부를 바닥에 두고 부리를 위로 (그대로 올림)
module mouthpiece_print() { translate([0, 0, tenon_len]) mouthpiece(); }

// 조립 미리보기: 위에서부터 끼워진 모습 (출력용 아님)
module assembled() {
  bz = 0;
  lz = bell_len;
  uz = lz + lower_len;
  brz = uz + upper_len;
  mz = brz + barrel_len;
  color("#3b2f52") translate([0, 0, bz]) bell();
  color("#2b2536") translate([0, 0, lz]) joint(lower_len, LOWER_KEYS);
  color("#3b2f52") translate([0, 0, uz]) joint(upper_len, UPPER_KEYS);
  color("#2b2536") translate([0, 0, brz]) barrel();
  color("#3b2f52") translate([0, 0, mz]) mouthpiece();
}
