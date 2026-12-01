// 3D 프린팅 클라리넷 모형 — 5조각 (마우스피스 · 배럴 · 윗관 · 아랫관 · 벨)
// OpenSCAD 파일. 맨 위 숫자만 바꾸면 모든 조각이 다시 계산된다.
// 조각 하나만 내보내기:  openscad -D 'part="upper"' -o upper.stl clarinet.scad
//   part = "mouthpiece" | "barrel" | "upper" | "lower" | "bell" | "fit_test"(결합 시험) | "all"(조립 미리보기)
//
// ⚠ 모든 치수는 첫 시제품용 대략값이다. 학생 클라리넷과 실제 부품(터치 모듈, 버튼)을 재서 고친다.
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

// ── 센서 홈 ──
// 실측 (2026-12-01): 터치 센서 10 × 15 × 2.5mm, 버튼 5.5 × 5.5mm·높이 5mm·다리 줄 간격 약 5mm
touch_w = 10.6;  touch_h = 15.6;  touch_depth = 2.6;  // 사방 0.3mm 틈, 모듈 윗면이 표면과 거의 같은 높이
touch_slot_w = 4;  touch_slot_len = 12;              // 터치 홈 바닥 → 관 속 긴 전선 홈 (핀이 어느 끝에 있어도 됨)
button_w = 5.9;               button_depth = 3.5;    // 사방 0.2mm 틈, 누르는 부분이 표면 위로 약 1.5mm
leg_pitch = 5;  leg_slot_w = 1.2;  leg_slot_len = 8;  leg_depth = 3;  // 버튼 다리 4개가 들어갈 틈 2줄
button_wire_d = 3;                                   // 버튼 다리 아래 → 관 속 전선 구멍 (대각선 다리 2개에 하나씩)
leg_x = 3.25;                                        // 다리가 있는 자리 (가운데에서 둘레 방향 거리, 몸체 밖 약 0.5mm)

$fn = 96;
R = body_d / 2;

// 키 배치: [이름, 종류("touch"|"button"), 몸통 위 끝에서 거리(mm), 각도(도: 0 = 앞, 90 = 오른쪽, 180 = 뒤, -90 = 왼쪽)]
// 앱의 키 ID(src/input/keys.js)와 같은 이름. 위치는 대략값 — 실물 클라리넷을 보고 고친다.
UPPER_KEYS = [
  ["a",         "button", 34,  0],
  ["throat_gs", "button", 46, -35],
  ["register",  "button", 50, 180],
  ["thumb",     "touch",  78, 180],
  ["l1",        "touch",  70,   0],
  ["l2",        "touch", 105,   0],
  ["l3",        "touch", 140,   0],
  ["key_eb",    "button", 128,  60],
  ["side1",     "button", 150,  90],
  ["side2",     "button", 165,  90],
  ["side3",     "button", 180,  90],
  ["side4",     "button", 195,  90],
  ["lp_cs",     "button", 205, -70],
];
LOWER_KEYS = [
  ["lp_fs",     "button", 34, -80],
  ["lp_e",      "button", 49, -80],
  ["lp_f",      "button", 64, -80],
  ["r1",        "touch",  60,   0],
  ["r2",        "touch",  95,   0],
  ["r3",        "touch", 130,   0],
  ["key_b",     "button", 125,  60],
  ["rp_gs",     "button", 165,  75],
  ["rp_fs",     "button", 180,  75],
  ["rp_e",      "button", 195,  75],
  ["rp_f",      "button", 210,  75],
];

// ── 부품 모양 ──

// 센서 홈 하나: 앞(+Y)쪽에 만들고 각도만큼 돌린다. 홈 바닥이 평평해서 모듈·버튼을 붙이기 쉽다.
module pocket(kind, z, angle) {
  w = kind == "touch" ? touch_w : button_w;
  h = kind == "touch" ? touch_h : button_w;
  d = kind == "touch" ? touch_depth : button_depth;
  // 홈 안의 방향: x = 둘레 방향, y = 바깥(표면) 방향, z = 관 길이 방향
  rotate([0, 0, -angle]) translate([0, 0, z]) {
    translate([-w / 2, R - d, -h / 2]) cube([w, d + 5, h]);              // 홈
    if (kind == "touch") {
      // 바닥 → 관 속 긴 전선 홈 (관 길이 방향)
      hull() for (s = [-1, 1])
        translate([0, 0, s * (touch_slot_len - touch_slot_w) / 2]) rotate([-90, 0, 0]) cylinder(d = touch_slot_w, h = R);
    } else {
      // 다리 틈 2줄: 버튼 몸체는 두 줄 사이의 평평한 바닥에 얹힘. 다리 방향이 다르면 버튼을 90° 돌려 꽂는다
      for (s = [-1, 1])
        translate([-leg_slot_len / 2, R - d - leg_depth, s * leg_pitch / 2 - leg_slot_w / 2]) cube([leg_slot_len, leg_depth + 0.01, leg_slot_w]);
      // 전선 구멍 2개: 대각선 다리(버튼이 눌릴 때만 이어지는 두 다리) 바로 아래에서 관 속으로.
      // 구멍 윗끝은 다리 틈 바닥까지만 → 버튼을 받치는 바닥은 그대로 (가운데에 뚫으면 받침이 없어진다)
      for (s = [-1, 1])
        translate([s * leg_x, 0, s * leg_pitch / 2]) rotate([-90, 0, 0]) cylinder(d = button_wire_d, h = R - d - leg_depth + 0.5);
    }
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
    for (k = keys) pocket(k[1], len - k[2], k[3]);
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

// 출력 방향으로 놓기: 소켓 쪽을 바닥에(평평한 링), 끼움부는 위로
module print_flip(len) { translate([0, 0, len]) rotate([180, 0, 0]) children(); }

if (part == "mouthpiece") mouthpiece_print();
if (part == "barrel")     print_flip(barrel_len) barrel();
if (part == "upper")      print_flip(upper_len) joint(upper_len, UPPER_KEYS);
if (part == "lower")      print_flip(lower_len) joint(lower_len, LOWER_KEYS);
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
