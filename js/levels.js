window.GI = window.GI || {};

GI.Levels = [
  {
    name: "Level 1 — Tutorial Decks",
    hint: "Use WASD/Arrows to walk between the two decks, drag the splitter onto the notch, and rotate the mirror!",
    player: { x: 140, y: 230, angle: 0 },
    emitters: [
      { x: 480, y: 290, amp: 1.0, k: 0.068, omega: 2.6, phase: 0 },
    ],
    beacons: [
      { x: 770, y: 290, r: 28, charge: 0, targetPhase: null },
    ],
    splitters: [
      { id: "S1", x1: 280, y1: 112, x2: 680, y2: 112, pos: 0.25, target: 0.5, snapped: false },
    ],
    mirrors: [
      { id: "M1", x: 560, y: 290, switchX: 500, switchY: 350, targetAngle: 0, displayAngle: 0, inDir: { x: 1, y: 0 } },
    ],
    mines: [],
    walls: [
      { x: 260, y: 290, w: 180, h: 16 },
      { x: 590, y: 290, w: 120, h: 16 },
    ],
  },
  {
    name: "Level 2 — Twin Channels",
    hint: "Balance both cyan channels across the three decks: align 2 splitters, rotate 2 mirrors, and charge 2 beacons!",
    player: { x: 120, y: 290, angle: 0 },
    emitters: [
      { x: 420, y: 150, amp: 0.9, k: 0.075, omega: 2.9, phase: 0 },
      { x: 420, y: 430, amp: 0.9, k: 0.075, omega: 2.9, phase: 0 },
    ],
    beacons: [
      { x: 790, y: 190, r: 26, charge: 0, targetPhase: null },
      { x: 790, y: 390, r: 26, charge: 0, targetPhase: null },
    ],
    splitters: [
      { id: "S1", x1: 260, y1: 112, x2: 680, y2: 112, pos: 0.22, target: 0.5, snapped: false },
      { id: "S2", x1: 260, y1: 468, x2: 680, y2: 468, pos: 0.78, target: 0.5, snapped: false },
    ],
    mirrors: [
      { id: "M1", x: 540, y: 190, switchX: 485, switchY: 235, targetAngle: 0, displayAngle: 0, inDir: { x: 1, y: 0 } },
      { id: "M2", x: 540, y: 390, switchX: 485, switchY: 345, targetAngle: 0, displayAngle: 0, inDir: { x: 1, y: 0 } },
    ],
    mines: [
      { x: 640, y: 290, r: 15, baseY: 290, ampY: 45, speed: 1.4 },
    ],
    walls: [
      { x: 240, y: 215, w: 180, h: 14 },
      { x: 240, y: 355, w: 180, h: 14 },
    ],
  },
  {
    name: "Level 3 — Cannon Corridor",
    hint: "Time the predictable moving cannon ballast along the corridor, then align the splitters and mirrors!",
    player: { x: 110, y: 290, angle: 0 },
    emitters: [
      { x: 290, y: 140, amp: 0.95, k: 0.07, omega: 3.1, phase: Math.PI / 2 },
      { x: 680, y: 440, amp: 0.95, k: 0.07, omega: 3.1, phase: 0 },
    ],
    beacons: [
      { x: 800, y: 140, r: 26, charge: 0, targetPhase: null },
      { x: 800, y: 440, r: 26, charge: 0, targetPhase: null },
    ],
    splitters: [
      { id: "S1", x1: 240, y1: 110, x2: 640, y2: 110, pos: 0.2, target: 0.5, snapped: false },
      { id: "S2", x1: 240, y1: 470, x2: 640, y2: 470, pos: 0.8, target: 0.5, snapped: false },
    ],
    mirrors: [
      { id: "M1", x: 520, y: 165, switchX: 470, switchY: 205, targetAngle: 0, displayAngle: 0, inDir: { x: 1, y: 0 } },
      { id: "M2", x: 520, y: 415, switchX: 470, switchY: 375, targetAngle: 0, displayAngle: 0, inDir: { x: 1, y: 0 } },
    ],
    mines: [
      { x: 340, y: 290, r: 16, baseY: 290, ampY: 52, speed: 1.5 },
      { x: 480, y: 290, r: 16, baseY: 290, ampY: 52, speed: 1.5 },
      { x: 620, y: 290, r: 16, baseY: 290, ampY: 52, speed: 1.5 },
    ],
    walls: [
      { x: 220, y: 220, w: 500, h: 14 },
      { x: 220, y: 346, w: 500, h: 14 },
    ],
  },
  {
    name: "Level 4 — Gearworks & Ruins",
    hint: "Align all 3 wave-splitters and 3 mirrors across the interconnected puzzle rooms!",
    player: { x: 110, y: 110, angle: 0.25 },
    emitters: [
      { x: 480, y: 120, amp: 0.85, k: 0.08, omega: 3.2, phase: 0 },
      { x: 480, y: 460, amp: 0.85, k: 0.08, omega: 3.2, phase: Math.PI },
    ],
    beacons: [
      { x: 830, y: 110, r: 25, charge: 0, targetPhase: null },
      { x: 480, y: 290, r: 25, charge: 0, targetPhase: null },
      { x: 830, y: 470, r: 25, charge: 0, targetPhase: null },
    ],
    splitters: [
      { id: "S1", x1: 260, y1: 108, x2: 640, y2: 108, pos: 0.2, target: 0.5, snapped: false },
      { id: "S2", x1: 320, y1: 290, x2: 640, y2: 290, pos: 0.25, target: 0.5, snapped: false },
      { id: "S3", x1: 260, y1: 472, x2: 640, y2: 472, pos: 0.8, target: 0.5, snapped: false },
    ],
    mirrors: [
      { id: "M1", x: 350, y: 170, switchX: 300, switchY: 205, targetAngle: 0, displayAngle: 0, inDir: { x: 1, y: 0 } },
      { id: "M2", x: 600, y: 290, switchX: 650, switchY: 330, targetAngle: 0, displayAngle: 0, inDir: { x: -1, y: 0 } },
      { id: "M3", x: 350, y: 410, switchX: 300, switchY: 375, targetAngle: 0, displayAngle: 0, inDir: { x: 1, y: 0 } },
    ],
    mines: [
      { x: 280, y: 210, r: 15, baseY: 210, ampY: 60, speed: 1.7 },
      { x: 700, y: 300, r: 15, baseY: 300, ampY: 85, speed: 1.9 },
    ],
    walls: [
      { x: 210, y: 205, w: 120, h: 14 },
      { x: 210, y: 365, w: 120, h: 14 },
      { x: 660, y: 205, w: 120, h: 14 },
      { x: 660, y: 365, w: 120, h: 14 },
    ],
  },
  {
    name: "Level 5 — Grand Treasure Chamber",
    hint: "Final restoration! Align all 3 wave-splitters, 3 mirrors, and 4 beacons across the three glowing channels.",
    player: { x: 480, y: 500, angle: -Math.PI / 2 },
    emitters: [
      { x: 480, y: 290, amp: 0.9, k: 0.082, omega: 3.3, phase: 0 },
      { x: 210, y: 160, amp: 0.85, k: 0.074, omega: 3.0, phase: Math.PI / 3 },
      { x: 750, y: 160, amp: 0.85, k: 0.074, omega: 3.0, phase: -Math.PI / 3 },
    ],
    beacons: [
      { x: 120, y: 100, r: 24, charge: 0, targetPhase: null },
      { x: 840, y: 100, r: 24, charge: 0, targetPhase: null },
      { x: 120, y: 470, r: 24, charge: 0, targetPhase: null },
      { x: 840, y: 470, r: 24, charge: 0, targetPhase: null },
    ],
    splitters: [
      { id: "S1", x1: 280, y1: 104, x2: 680, y2: 104, pos: 0.2, target: 0.5, snapped: false },
      { id: "S2", x1: 310, y1: 290, x2: 650, y2: 290, pos: 0.82, target: 0.5, snapped: false },
      { id: "S3", x1: 280, y1: 476, x2: 680, y2: 476, pos: 0.22, target: 0.5, snapped: false },
    ],
    mirrors: [
      { id: "M1", x: 340, y: 185, switchX: 295, switchY: 225, targetAngle: 0, displayAngle: 0, inDir: { x: 1, y: 0 } },
      { id: "M2", x: 620, y: 185, switchX: 665, switchY: 225, targetAngle: 0, displayAngle: 0, inDir: { x: -1, y: 0 } },
      { id: "M3", x: 480, y: 405, switchX: 430, switchY: 435, targetAngle: 0, displayAngle: 0, inDir: { x: 0, y: -1 } },
    ],
    mines: [
      { x: 310, y: 290, r: 15, baseY: 290, ampY: 110, speed: 1.8 },
      { x: 650, y: 290, r: 15, baseY: 290, ampY: 110, speed: 1.8 },
      { x: 480, y: 130, r: 15, baseY: 130, ampY: 45, speed: 2.1 },
    ],
    walls: [
      { x: 330, y: 270, w: 30, h: 120 },
      { x: 600, y: 270, w: 30, h: 120 },
    ],
  },
];
