import type { PinballGame } from './engine';
import {
  BALL_R,
  BLOCK_MID,
  BLOCK_TOP,
  BODY_LEFT,
  BUMPERS,
  DECK_WALL,
  FIN,
  FLIPPER,
  GUIDE_LEFT,
  GUIDE_RIGHT,
  ISLAND,
  LANES,
  LANE_INNER,
  LANE_OUTER,
  LANE_POSTS,
  LEFT_WALL,
  MISSION_LIGHTS,
  PLUNGER,
  POST_LEFT,
  POST_RIGHT,
  RAMP_PATH,
  RANK_LIGHTS,
  RIGHT_DRAIN,
  RING,
  SLING_LEFT,
  SLING_RIGHT,
  TARGET_BANKS,
  VIEW,
  type Bumper,
  type Point,
} from './table';

type Ctx = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;

const TAU = Math.PI * 2;
const RED = '#a11220';
const RED_LIGHT = '#e8485a';
const SOLID = '#17100f';

/** Fixed random numbers, so the stars and cracks land in the same place every time. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

function trace(ctx: Ctx, points: Point[], close = false) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (close) ctx.closePath();
}

function shape(ctx: Ctx, points: Point[], fill: Paint) {
  trace(ctx, points, true);
  ctx.fillStyle = fill;
  ctx.fill();
}

function stroke(ctx: Ctx, points: Point[], color: Paint, width: number, close = false) {
  trace(ctx, points, close);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function dot(ctx: Ctx, x: number, y: number, rx: number, fill: Paint, ry = rx) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function glow(ctx: Ctx, x: number, y: number, r: number, stops: [number, string][]) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  stops.forEach(([at, color]) => gradient.addColorStop(at, color));
  dot(ctx, x, y, r, gradient);
}

function vertical(ctx: Ctx, y0: number, y1: number, ...colors: string[]) {
  const gradient = ctx.createLinearGradient(0, y0, 0, y1);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  return gradient;
}

/** A red rubber edge with a highlight, used around every solid piece. */
function rubber(ctx: Ctx, points: Point[], close = false) {
  stroke(ctx, points, '#3a0508', 3, close);
  stroke(ctx, points, RED, 2, close);
  stroke(ctx, points, RED_LIGHT, 0.5, close);
}

function pin(ctx: Ctx, [x, y]: Point) {
  dot(ctx, x + 0.4, y + 0.7, 2, 'rgba(0,0,0,.6)');
  dot(ctx, x, y, 1.8, '#b9b4b0');
  dot(ctx, x - 0.4, y - 0.5, 0.9, '#fff');
}

/** Thin jagged lightning. */
function crack(ctx: Ctx, random: () => number, x: number, y: number, angle: number, length: number, color: string, width: number) {
  const points: Point[] = [[x, y]];
  let direction = angle;
  for (let left = length; left > 0; left -= 6) {
    direction += (random() - 0.5) * 1.1;
    const [px, py] = points[points.length - 1];
    points.push([px + Math.cos(direction) * 6, py + Math.sin(direction) * 6]);
    if (width > 0.4 && random() < 0.16) crack(ctx, random, px, py, direction + (random() < 0.5 ? 0.9 : -0.9), left * 0.5, color, width * 0.65);
  }
  stroke(ctx, points, color, width);
}

const LAMPS: Point[] = [
  [58, 23], [24, 32], [63, 35], [101, 38], [117, 35], [134, 38], [65, 71], [77, 68], [86, 64], [96, 59],
  [37, 89], [37, 98], [39, 107], [152, 75], [159, 73], [164, 80], [167, 89], [161, 133], [184, 130],
  [177, 159], [173, 172], [173, 187], [179, 200], [47, 203], [47, 214], [46, 225], [32, 264], [9, 296], [202, 264], [222, 296], [117, 371],
];
const ARROWS: [x: number, y: number, angle: number][] = [[81, 178, 0.4], [85, 189, 0.4], [90, 200, 0.4], [186, 218, -2.7], [228, 326, Math.PI]];

/** Everything that never changes. Drawn once, then reused for every frame. */
export function drawTable(ctx: Ctx) {
  const random = seeded(77);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.fillStyle = '#000';
  ctx.fillRect(VIEW.x, VIEW.y, VIEW.w, VIEW.h);

  // Cabinet and its metal rails
  const cabinet: Point[] = [[8, -8], [224, -8], [298, 424], [-62, 424]];
  shape(ctx, cabinet, SOLID);
  ctx.save();
  trace(ctx, cabinet, true);
  ctx.clip();
  ([[194, 6, 26], [206, 17, 14], [217, 155, 34], [10, 40, 16], [-22, 120, 26], [-44, 330, 40], [272, 395, 38], [0, 400, 34], [214, 150, 16]] as const).forEach(([x, y, r]) =>
    glow(ctx, x, y, r, [[0, '#fff3ea'], [0.12, '#dca596'], [0.35, 'rgba(126,52,46,.75)'], [1, 'rgba(60,18,20,0)']]),
  );
  for (let i = 0; i < 900; i += 1) {
    ctx.fillStyle = random() < 0.85 ? 'rgba(150,80,66,.35)' : 'rgba(255,255,255,.55)';
    ctx.fillRect(-62 + random() * 360, -8 + random() * 432, 0.7, 0.7);
  }
  ctx.restore();

  // Playfield
  const field: Point[] = [...LANE_OUTER, ...LEFT_WALL.slice(1), [189, 430], ...[...RIGHT_DRAIN].reverse().slice(1), [244, 358]];
  shape(ctx, field, vertical(ctx, 0, 420, '#0d1740', '#1b2a6a', '#1c2558', '#121a40'));
  ctx.save();
  trace(ctx, field, true);
  ctx.clip();
  drawFieldArt(ctx, random);
  ctx.restore();

  drawLane(ctx);
  drawSolids(ctx);
  drawDeck(ctx);

  // Cabinet edges go on last
  const rail = (points: Point[]) => {
    stroke(ctx, points, '#1d1d1f', 9);
    stroke(ctx, points, '#6d6f73', 6);
    stroke(ctx, points, '#b8babd', 1.4);
  };
  rail([[5, -10], [-66, 426]]);
  rail([[227, -10], [301, 426]]);
}

function drawFieldArt(ctx: Ctx, random: () => number) {
  for (let i = 0; i < 160; i += 1) {
    ctx.fillStyle = `rgba(200,220,255,${0.15 + random() * 0.5})`;
    ctx.fillRect(-30 + random() * 280, random() * 420, 0.6, 0.6);
  }
  for (let i = 0; i < 16; i += 1) crack(ctx, random, 40 + random() * 160, 20 + random() * 150, random() * TAU, 60, 'rgba(92,124,190,.35)', 0.7);
  const { x, y, rx, ry } = RING;
  for (let i = 0; i < 26; i += 1) {
    const angle = (i / 26) * TAU + random() * 0.2;
    crack(ctx, random, x + Math.cos(angle) * rx, y + Math.sin(angle) * ry, angle, 34 + random() * 40, 'rgba(84,150,170,.6)', 0.9);
  }

  // Guide beams beside the ring
  stroke(ctx, [[46, 235], [88, 342]], 'rgba(120,130,190,.45)', 2);
  stroke(ctx, [[188, 235], [146, 342]], 'rgba(120,130,190,.45)', 2);

  // Mission ring
  const rim: Point[] = Array.from({ length: 72 }, (_, i) => {
    const angle = (i / 72) * TAU;
    const wobble = 7 + (i % 4 === 0 ? 4 : 0) + random() * 2;
    return [x + Math.cos(angle) * (rx + wobble), y + Math.sin(angle) * (ry + wobble)];
  });
  shape(ctx, rim, '#2f5a70');
  stroke(ctx, rim, '#5b9cb2', 0.8, true);
  dot(ctx, x, y, 35.5, '#15171c', 33);
  const core = ctx.createRadialGradient(x, y, 2, x, y, 34);
  ([[0, '#8fe6f5'], [0.3, '#3fa9c6'], [0.62, '#25586b'], [0.85, '#3a2a26'], [1, '#4c3026']] as const).forEach(([at, color]) => core.addColorStop(at, color));
  dot(ctx, x, y, 34, core, 31.5);
  for (let i = 0; i < 14; i += 1) crack(ctx, random, x + Math.cos(i * 0.45) * 7, y + Math.sin(i * 0.45) * 7, i * 0.45, 20, 'rgba(8,24,34,.75)', 0.7);

  drawBurst(ctx);
  drawComets(ctx);

  // Red comet that points up the tunnel
  const comet: Point[] = [[146, 190], [154, 181], [165, 178], [175, 168], [172, 164], [184, 152], [181, 149], [192, 137], [196, 120], [187, 117], [177, 131], [171, 133], [171, 138], [161, 143], [163, 147], [153, 151], [154, 157], [146, 161], [149, 166], [140, 170], [143, 176]];
  stroke(ctx, comet, '#7ea6d8', 2, true);
  shape(ctx, comet, vertical(ctx, 118, 190, '#43306e', '#7a3560', '#b23038', '#d8402a'));

  // Red planet, ship, asteroids
  const burst: Point[] = Array.from({ length: 16 }, (_, i) => {
    const angle = (i / 16) * TAU;
    const r = i % 2 ? 13 : 20 + (i % 3) * 2;
    return [97 + Math.cos(angle) * r, 146 + Math.sin(angle) * r * 0.85];
  });
  stroke(ctx, burst, '#7ea6d8', 1.4, true);
  shape(ctx, burst, '#8d2228');
  for (let i = 0; i < 9; i += 1) crack(ctx, random, 97, 146, i * 0.7, 13, '#d0605a', 0.6);
  shape(ctx, [[57, 102], [83, 94], [77, 114]], '#4f6d8a');
  shape(ctx, [[66, 100], [73, 97], [75, 108]], '#9db2c4');
  stroke(ctx, [[57, 102], [83, 94], [77, 114]], '#a9c6de', 0.7, true);
  stroke(ctx, [[74, 112], [85, 132]], '#1f9b45', 0.9);
  stroke(ctx, [[79, 110], [90, 129]], '#1f9b45', 0.9);
  ([[143, 138, 11], [142, 118, 8], [153, 122, 6]] as const).forEach(([ax, ay, r]) => {
    const rock: Point[] = Array.from({ length: 11 }, (_, i) => {
      const reach = r * (0.8 + random() * 0.35);
      return [ax + Math.cos((i / 11) * TAU) * reach, ay + Math.sin((i / 11) * TAU) * reach * 0.88];
    });
    stroke(ctx, rock, '#7fb0c0', 1.2, true);
    shape(ctx, rock, '#5e6266');
    for (let i = 0; i < 5; i += 1) dot(ctx, ax + (random() - 0.5) * r, ay + (random() - 0.5) * r, r * 0.16, '#3b3e41');
  });
  ([[144, 97, 6], [152, 108, 7]] as const).forEach(([ax, ay, r]) => {
    ctx.strokeStyle = 'rgba(150,190,220,.75)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(ax, ay, r, 0, TAU);
    ctx.stroke();
  });
  [0, 1, 2].forEach((i) => dot(ctx, 45, 71, 9 - i * 2.6, ['#8c5b38', '#e0c49a', '#2c5a34'][i], 7 - i * 2));

  // Magenta arrow into the ramp pocket
  shape(ctx, [[34, 170], [47, 163], [62, 185], [67, 196], [59, 194], [60, 202], [50, 194]], '#a23ab0');
  stroke(ctx, [[34, 170], [47, 163], [62, 185], [67, 196], [59, 194], [60, 202], [50, 194]], '#e9a2f0', 0.8, true);
  ([[37, 164, 47, 159], [41, 180, 57, 172]] as const).forEach(([ax, ay, bx, by]) => {
    stroke(ctx, [[ax, ay], [bx, by]], '#4a4208', 5);
    stroke(ctx, [[ax, ay], [bx, by]], '#e8dc2c', 3.4);
  });

  LANES.forEach(([lx, ly]) => {
    ctx.strokeStyle = '#c9d2e4';
    ctx.lineWidth = 0.7;
    ctx.strokeRect(lx - 2, ly + 3, 4, 7);
  });
  ([[12 - 3, 318 - 45], [32, 280], [202, 280], [225, 273]] as const).forEach(([lx, ly]) => {
    ctx.strokeStyle = 'rgba(210,215,225,.7)';
    ctx.lineWidth = 0.9;
    ctx.strokeRect(lx - 2.4, ly, 4.8, 13);
  });
  // The blue cross beside the ring
  stroke(ctx, [[48, 241], [56, 249]], '#2239c8', 2.6);
  stroke(ctx, [[56, 241], [48, 249]], '#2239c8', 2.6);
}

/** Purple star that rises between the flippers. */
function drawBurst(ctx: Ctx) {
  const spike = (tip: Point, left: Point, right: Point, color: Paint) => {
    ctx.beginPath();
    ctx.moveTo(...left);
    ctx.quadraticCurveTo((left[0] + tip[0]) / 2 + (tip[0] > 117 ? 1 : -1), (left[1] + tip[1]) / 2 + 6, ...tip);
    ctx.quadraticCurveTo((right[0] + tip[0]) / 2 + 1, (right[1] + tip[1]) / 2 + 6, ...right);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };
  const blue = vertical(ctx, 325, 358, '#7d6ce0', '#4b34a8');
  spike([117, 323], [110, 354], [124, 354], blue);
  spike([74, 334], [83, 358], [92, 352], blue);
  spike([160, 334], [142, 352], [151, 358], blue);
  const purple = vertical(ctx, 292, 420, '#7a2f7c', '#7446a0', '#a274c4', '#8a5cb4');
  ctx.beginPath();
  ctx.moveTo(60, 384);
  ctx.quadraticCurveTo(84, 372, 92, 356);
  ctx.quadraticCurveTo(95, 330, 89, 292);
  ctx.quadraticCurveTo(100, 322, 105, 342);
  ctx.quadraticCurveTo(110, 356, 117, 356);
  ctx.quadraticCurveTo(124, 356, 129, 342);
  ctx.quadraticCurveTo(134, 322, 145, 292);
  ctx.quadraticCurveTo(139, 330, 142, 356);
  ctx.quadraticCurveTo(150, 372, 174, 384);
  ctx.lineTo(189, 430);
  ctx.lineTo(45, 430);
  ctx.closePath();
  ctx.strokeStyle = '#4a1238';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = purple;
  ctx.fill();
}

function drawComets(ctx: Ctx) {
  [1, -1].forEach((side) => {
    ctx.save();
    ctx.translate(117, 0);
    ctx.scale(side, 1);
    const flame: Point[] = [[-116, 326], [-104, 330], [-92, 337], [-84, 342], [-72, 346], [-58, 356], [-46, 372], [-50, 380], [-66, 374], [-80, 362], [-92, 350], [-104, 340]];
    stroke(ctx, flame, '#5f7a86', 2.4, true);
    shape(ctx, flame, '#2a3038');
    shape(ctx, [[-98, 338], [-84, 344], [-70, 350], [-56, 362], [-50, 376], [-66, 370], [-80, 358]], '#b0683a');
    const tail = ctx.createLinearGradient(-90, 306, -56, 338);
    tail.addColorStop(0, 'rgba(80,130,160,.15)');
    tail.addColorStop(0.45, '#2f8a4a');
    tail.addColorStop(1, '#c2482c');
    shape(ctx, [[-91, 298], [-88, 314], [-78, 325], [-66, 331], [-56, 333], [-55, 340], [-64, 342], [-78, 334], [-90, 322]], tail);
    ctx.restore();
  });
}

function drawLane(ctx: Ctx) {
  const lane: Point[] = [...LANE_OUTER, ...[...LANE_INNER].reverse()];
  shape(ctx, lane, '#2b2a2c');
  ctx.save();
  trace(ctx, lane, true);
  ctx.clip();
  const middle = LANE_OUTER.slice(1).map(([x, y], i): Point => {
    const inner = LANE_INNER[Math.min(LANE_INNER.length - 1, Math.round((i / (LANE_OUTER.length - 2)) * (LANE_INNER.length + 14)) + 1)];
    return y > 170 ? [x - 8, y] : [(x + inner[0]) / 2, (y + inner[1]) / 2];
  });
  stroke(ctx, LANE_OUTER, '#8d8d90', 12);
  stroke(ctx, LANE_OUTER, '#c9c9cb', 5);
  stroke(ctx, LANE_INNER, '#5d5b5c', 7);
  stroke(ctx, middle.slice(0, 1), '#777', 4);
  // Copper floor on the straight
  shape(ctx, [[218, 74], [229, 74], [235, 122], [243, 178], [266, 358], [247, 358], [231, 178], [224, 122]], vertical(ctx, 70, 358, '#5a3a2c', '#b06a44', '#7c4a32', '#c08a62', '#8a5a40'));
  for (let y = 84; y < 356; y += 6) stroke(ctx, [[218, y], [268, y + 2]], 'rgba(60,24,14,.18)', 0.8);
  ctx.restore();
  rubber(ctx, LANE_INNER);
  stroke(ctx, LANE_OUTER, '#3a0508', 3.4);
  stroke(ctx, LANE_OUTER, RED, 1.8);
  stroke(ctx, LEFT_WALL.slice(0, 40), '#2c2b2d', 7);
  stroke(ctx, LEFT_WALL.slice(0, 40), '#8b8b8e', 4);
  stroke(ctx, LEFT_WALL.slice(0, 40), RED, 1.4);

  // Plunger well
  shape(ctx, [[244, 358], [270, 358], [274, 424], [250, 424]], '#0c0a0a');
}

function drawSolids(ctx: Ctx) {
  // Island, tunnel wall, fin
  shape(ctx, ISLAND, SOLID);
  rubber(ctx, ISLAND, true);
  const body: Point[] = [...BODY_LEFT, ...LANE_INNER.slice(1, 38)];
  shape(ctx, body, SOLID);
  ctx.save();
  trace(ctx, body, true);
  ctx.clip();
  glow(ctx, 215, 153, 30, [[0, '#fff3ea'], [0.14, '#dca596'], [0.4, 'rgba(136,56,50,.8)'], [1, 'rgba(60,18,20,0)']]);
  ctx.restore();
  rubber(ctx, BODY_LEFT);
  shape(ctx, FIN, SOLID);
  rubber(ctx, FIN, true);

  // Kicker machinery beside the right targets
  shape(ctx, [[187, 199], [198, 192], [209, 200], [205, 212], [193, 208]], '#2b2c2f');
  shape(ctx, [[190, 198], [198, 193], [207, 200], [199, 204]], '#8f9296');
  stroke(ctx, [[209, 236], [231, 224]], '#4d4f53', 6);
  stroke(ctx, [[209, 236], [231, 224]], '#a5a8ac', 3.4);
  stroke(ctx, [[232, 224], [248, 217]], '#4a4208', 6);
  stroke(ctx, [[232, 224], [248, 217]], '#f0e428', 4);

  // Drain aprons
  const apron = (points: Point[], label: string, x: number) => {
    shape(ctx, points, vertical(ctx, 336, 372, 'rgba(18,13,14,0)', '#120d0e'));
    rubber(ctx, points.slice(0, 3));
    ctx.fillStyle = '#8c1a26';
    ctx.font = '700 9px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, 405);
  };
  apron([[-3, 333], [43, 373], [45, 430], [-58, 430], [-44, 333]], 'GRAND', -4);
  apron([[242, 333], [191, 373], [189, 430], [250, 430], [244, 358]], 'BISTRO', 219);

  // Slings
  [SLING_LEFT, SLING_RIGHT].forEach((sling) => {
    shape(ctx, sling, '#100c1c');
    const cx = (sling[0][0] + sling[1][0] + sling[2][0]) / 3;
    const cy = (sling[0][1] + sling[1][1] + sling[2][1]) / 3;
    ctx.save();
    trace(ctx, sling, true);
    ctx.clip();
    glow(ctx, cx, cy, 15, [[0, '#d5ecff'], [0.3, '#5d8ad8'], [1, 'rgba(40,40,130,0)']]);
    const random = seeded(Math.round(cx) + 5);
    for (let i = 0; i < 6; i += 1) crack(ctx, random, cx, cy, i * 1.05, 24, '#a9ccff', 0.9);
    ctx.restore();
    rubber(ctx, sling, true);
    sling.forEach((corner) => pin(ctx, corner));
  });

  [POST_LEFT, POST_RIGHT].forEach((post) => {
    stroke(ctx, post, '#2b2422', 7);
    stroke(ctx, post, '#7c6a5e', 4.6);
    stroke(ctx, post, RED, 2.2);
    pin(ctx, post[0]);
    pin(ctx, post[1]);
  });
  [GUIDE_LEFT, GUIDE_RIGHT].forEach((guide) => {
    stroke(ctx, guide, '#3b3d42', 2.6);
    stroke(ctx, guide, '#d5d8dd', 1.4);
  });

  LANE_POSTS.forEach((post) => {
    stroke(ctx, post, '#4a0a10', 4.4);
    stroke(ctx, post, '#e8e2dc', 2.8);
    stroke(ctx, [post[0], [post[0][0], 39]], RED, 2.8);
  });

  // Yellow target blocks
  [BLOCK_TOP, BLOCK_MID].forEach((block) => {
    shape(ctx, block.map(([x, y]) => [x + 1, y + 3]), 'rgba(0,0,0,.5)');
    shape(ctx, block, '#14100f');
    rubber(ctx, block, true);
    block.slice(0, 3).forEach((corner) => pin(ctx, corner));
  });
  shape(ctx, [[72, 34], [82, 29], [90, 36], [77, 44]], '#54565a');
  shape(ctx, [[74, 34], [82, 30], [87, 34], [78, 39]], '#aeb1b5');
  shape(ctx, [[148, 42], [156, 38], [163, 46], [154, 52]], '#54565a');
  shape(ctx, [[150, 42], [156, 39], [160, 44], [153, 47]], '#aeb1b5');
  ([[26, 74], [68, 126], [143, 47], [178, 72], [194, 149], [13, 40], [25, 5], [57, 4], [100, 6], [133, 6], [226, 62]] as Point[]).forEach((at) => pin(ctx, at));
}

/** The purple upper deck on the left, with its three small bumpers. */
function drawDeck(ctx: Ctx) {
  const left = LEFT_WALL.filter(([, y]) => y >= 128 && y <= 262);
  const deck: Point[] = [...left, [-2, 262], [18, 236], [31, 222], [36, 206], [36, 166], [32, 145], [24, 128]];
  shape(ctx, deck, vertical(ctx, 128, 262, '#6a4c9c', '#8a66b4', '#7a52a6', '#4c3478'));
  ctx.save();
  trace(ctx, deck, true);
  ctx.clip();
  [[-18, 170], [10, 206], [30, 180], [-6, 240]].forEach(([x, y]) =>
    shape(ctx, [[x, y - 14], [x + 2.4, y - 2], [x + 12, y], [x + 2.4, y + 2], [x, y + 14], [x - 2.4, y + 2], [x - 12, y], [x - 2.4, y - 2]], 'rgba(214,150,214,.5)'),
  );
  ctx.restore();
  [[-2, 172], [11, 174], [24, 176]].forEach(([x, y]) => {
    ctx.strokeStyle = '#e4dcf0';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(x - 1.7, y, 3.4, 7);
    dot(ctx, x, y - 4, 2, '#8d8a20');
  });
  stroke(ctx, LEFT_WALL.filter(([, y]) => y >= 128), '#3a0508', 3.6);
  stroke(ctx, LEFT_WALL.filter(([, y]) => y >= 128), RED, 1.8);
  shape(ctx, DECK_WALL, SOLID);
  stroke(ctx, DECK_WALL, '#0a0707', 3);
  stroke(ctx, DECK_WALL.slice(5), '#6a3a30', 1.6);
}

function lamp(ctx: Ctx, x: number, y: number, r: number, color: string, lit: boolean, bright: string) {
  if (lit) glow(ctx, x, y, r * 2.6, [[0, bright], [0.4, bright], [1, 'rgba(0,0,0,0)']]);
  dot(ctx, x, y, r + 0.5, '#0a0c18');
  dot(ctx, x, y, r, lit ? bright : color);
  dot(ctx, x - r * 0.3, y - r * 0.35, r * 0.35, lit ? '#fff' : 'rgba(255,255,255,.3)');
}

function drawBumper(ctx: Ctx, { x, y, r }: Bumper, lit: boolean) {
  const top = y - r * 0.35;
  if (lit) glow(ctx, x, y, r * 2.3, [[0, 'rgba(255,250,200,.95)'], [0.45, 'rgba(255,210,120,.55)'], [1, 'rgba(255,160,60,0)']]);
  dot(ctx, x, y + r * 0.55, r * 1.02, '#1a0c0c', r * 0.72);
  dot(ctx, x, y + r * 0.5, r * 0.98, '#a98074', r * 0.66);
  dot(ctx, x, y + r * 0.45, r * 0.8, '#3b1c1a', r * 0.52);
  // Stem
  ctx.fillStyle = '#e9e4de';
  ctx.fillRect(x - r * 0.62, top, r * 1.24, r * 0.8);
  dot(ctx, x, top + r * 0.8, r * 0.62, '#cfc8c2', r * 0.36);
  // Cap
  dot(ctx, x, top + r * 0.16, r * 0.98, '#8f8a88', r * 0.8);
  dot(ctx, x, top, r * 0.98, lit ? '#fffbe0' : '#f7f4ef', r * 0.8);
  for (let i = 0; i < 9; i += 1) {
    const a = (i / 9) * TAU - Math.PI / 2;
    const at = (angle: number, reach: number): Point => [x + Math.cos(angle) * r * reach, top + Math.sin(angle) * r * reach * 0.82];
    shape(ctx, [at(a, 0.9), at(a - 0.26, 0.52), at(a + 0.26, 0.52)], '#cf2a2a');
  }
  dot(ctx, x, top, r * 0.4, '#0c1a78', r * 0.33);
  dot(ctx, x, top, r * 0.3, lit ? '#7fb2ff' : '#2038c0', r * 0.25);
}

function drawRamp(ctx: Ctx, lit: boolean) {
  const sides = RAMP_PATH.map(([x, y], i): [Point, Point] => {
    const [ax, ay] = RAMP_PATH[Math.max(0, i - 1)];
    const [bx, by] = RAMP_PATH[Math.min(RAMP_PATH.length - 1, i + 1)];
    const length = Math.hypot(bx - ax, by - ay);
    const nx = (-(by - ay) / length) * 12;
    const ny = ((bx - ax) / length) * 12;
    return [[x + nx, y + ny], [x - nx, y - ny]];
  });
  const outline = [...sides.map(([a]) => a), ...sides.map(([, b]) => b).reverse()];
  shape(ctx, outline.map(([x, y]) => [x + 3, y + 5]), 'rgba(0,0,0,.4)');
  shape(ctx, outline, lit ? '#a184dc' : '#5a4288');
  ctx.save();
  trace(ctx, outline, true);
  ctx.clip();
  for (let i = 1; i < RAMP_PATH.length - 3; i += 5) {
    const [a, b] = sides[i];
    const tip = RAMP_PATH[Math.min(RAMP_PATH.length - 1, i + 3)];
    trace(ctx, [a, tip, b]);
    ctx.lineWidth = 5;
    ctx.lineJoin = 'miter';
    ctx.strokeStyle = lit ? '#fff' : '#b09ad8';
    ctx.stroke();
  }
  ctx.lineJoin = 'round';
  ctx.restore();
  [sides.map(([a]) => a), sides.map(([, b]) => b)].forEach((edge) => {
    stroke(ctx, edge, '#120d18', 4);
    stroke(ctx, edge, '#8a7aa8', 0.8);
  });
}

/** Blue arches over the tunnel and yellow bands over the plunger lane. The ball passes beneath them. */
function drawArches(ctx: Ctx) {
  ([[174, 50, 186, 38], [183, 66, 200, 62], [190, 84, 207, 86], [186, 103, 205, 110]] as const).forEach(([ax, ay, bx, by]) => {
    stroke(ctx, [[ax, ay], [bx, by]], '#070a30', 5);
    stroke(ctx, [[ax, ay], [bx, by]], '#1a2494', 3.2);
    stroke(ctx, [[ax, ay - 1], [bx, by - 1]], '#5563d8', 0.7);
  });
  ([[179, 35, 189, 22], [203, 57, 215, 46], [217, 87, 231, 81], [222, 130, 238, 124], [227, 174, 244, 167]] as const).forEach(([ax, ay, bx, by]) => {
    stroke(ctx, [[ax, ay], [bx, by]], '#2a2806', 5.4);
    stroke(ctx, [[ax, ay], [bx, by]], '#7d7a18', 3.8);
    stroke(ctx, [[ax, ay - 1], [bx, by - 1]], '#c4c04a', 0.8);
  });
}

function drawFlipper(ctx: Ctx, [px, py]: Point, side: number, angle: number) {
  const tip: Point = [px + Math.cos(angle) * FLIPPER.length * side, py + Math.sin(angle) * FLIPPER.length];
  const normal = Math.atan2(tip[1] - py, tip[0] - px);
  const outline = (grow: number, dx: number, dy: number, fill: Paint) => {
    ctx.beginPath();
    ctx.arc(px + dx, py + dy, FLIPPER.base + grow, normal + Math.PI / 2, normal - Math.PI / 2);
    ctx.arc(tip[0] + dx, tip[1] + dy, FLIPPER.tip + grow, normal - Math.PI / 2, normal + Math.PI / 2);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  outline(0.4, 1.5, 3, 'rgba(0,0,0,.5)');
  outline(0, 0, 0, '#d8303c');
  outline(-1.2, 0, 0, '#f0b8b4');
  outline(-2, 0, -0.4, '#ddd6d2');
  dot(ctx, px, py, 1.6, '#8a8280');
}

function drawBall(ctx: Ctx, x: number, y: number) {
  dot(ctx, x + 1.6, y + 2.2, BALL_R, 'rgba(0,0,0,.45)');
  const steel = ctx.createRadialGradient(x - 1.6, y - 1.8, 0.4, x, y, BALL_R);
  steel.addColorStop(0, '#fff');
  steel.addColorStop(0.35, '#d5d9de');
  steel.addColorStop(0.75, '#7d838b');
  steel.addColorStop(1, '#33373d');
  dot(ctx, x, y, BALL_R, steel);
}

/** Everything that moves or lights up. `blend` is how far we are between two physics steps. */
export function drawGame(ctx: Ctx, game: PinballGame, blend: number, time: number) {
  const { ball, before, flash } = game;
  const x = before.x + (ball.x - before.x) * blend;
  const y = before.y + (ball.y - before.y) * blend;
  const beat = Math.floor(time / 260);

  LAMPS.forEach(([lx, ly], i) => {
    const lane = LANES.findIndex(([ax]) => Math.abs(ax - lx) < 3 && ly < 45);
    lamp(ctx, lx, ly, 2.5, '#7a7816', lane >= 0 && i < 6 ? game.lanes[lane] : false, '#fff23c');
  });
  const rampLit = !game.mission && !game.over;
  ARROWS.forEach(([ax, ay, angle], i) => {
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(angle);
    const lit = i < 3 ? rampLit && beat % 3 === 2 - i : i === 4 && game.onPlunger && beat % 2 === 0;
    shape(ctx, [[0, -3.6], [3.4, 2.6], [-3.4, 2.6]], lit ? '#fff23c' : '#8a881c');
    ctx.restore();
  });
  ([[176, 142], [165, 155], [156, 168]] as const).forEach(([ax, ay]) => shape(ctx, [[ax - 5, ay - 2], [ax + 5, ay - 5], [ax + 3, ay + 5]], '#1c2ca8'));
  ([[144, 97], [152, 108], [160, 98], [108, 133]] as const).forEach(([ax, ay]) => lamp(ctx, ax, ay, 3, '#16238c', false, '#6d8cff'));
  lamp(ctx, 107, 143, 3.2, '#c8581a', false, '#ffb04a');
  lamp(ctx, 107, 153, 2.8, '#8a1f9a', false, '#f07cff');

  // Mission ring outside, rank ring inside
  const spin = flash.ring > 0 ? beat * 2 : 0;
  for (let i = 0; i < MISSION_LIGHTS; i += 1) {
    const angle = (i / MISSION_LIGHTS) * TAU - Math.PI / 2;
    const lit = flash.ring > 0 ? (i + spin) % 3 === 0 : i < game.missionLights;
    lamp(ctx, RING.x + Math.cos(angle) * RING.rx, RING.y + Math.sin(angle) * RING.ry, 4, '#13248e', lit, '#7fa4ff');
  }
  for (let i = 0; i < RANK_LIGHTS; i += 1) {
    const angle = ((i - 0.2) / RANK_LIGHTS) * TAU - Math.PI / 2;
    const lit = flash.ring > 0 ? (i + spin) % 2 === 0 : i <= game.rank;
    lamp(ctx, RING.x + Math.cos(angle) * RING.innerX, RING.y + Math.sin(angle) * RING.innerY, 3.6, '#b8541c', lit, '#ffe23c');
  }
  lamp(ctx, RING.x, RING.y, 4, '#7a1414', game.mission !== null && beat % 2 === 0, '#ff5a4a');
  [[52, 361], [182, 361]].forEach(([ax, ay]) => lamp(ctx, ax, ay, 4, '#6a0e12', game.saveSteps > 0 && beat % 2 === 0, '#ff5a3c'));

  TARGET_BANKS.forEach((bank, b) =>
    bank.forEach(([a, z], i) => {
      const lit = game.targets[b][i];
      const drop = b === 2 ? [4, 0] : [0, 5.5];
      const face: Point[] = [a, z, [z[0] + drop[0], z[1] - drop[1]], [a[0] + drop[0], a[1] - drop[1]]];
      shape(ctx, face, lit ? '#fffbc4' : '#e6d61e');
      stroke(ctx, face, '#5a4c08', 0.6, true);
    }),
  );
  flash.slings.forEach((n, i) => {
    if (n) stroke(ctx, (i ? SLING_RIGHT : SLING_LEFT).slice(0, 2), '#fff', 3);
  });

  const drawBumpers = (deck: boolean) =>
    BUMPERS.forEach((bumper, i) => {
      if (Boolean(bumper.deck) === deck) drawBumper(ctx, bumper, flash.bumpers[i] > 0);
    });
  drawBumpers(true);
  drawBumpers(false);

  // Plunger
  const top = PLUNGER.y + 1 + game.pull * 26;
  shape(ctx, [[250, top + 4], [263, top + 4], [265, 424], [254, 424]], '#8a8d92');
  for (let coil = top + 9; coil < 424; coil += 4 + (1 - game.pull) * 1.6) stroke(ctx, [[250, coil], [265, coil + 1.4]], '#e2e4e8', 1.2);
  shape(ctx, [[247, top], [266, top], [266, top + 5], [247, top + 5]], '#d4d7db');

  if (!game.ramp) drawBall(ctx, x, y);
  drawFlipper(ctx, game.flippers[0].pivot, 1, game.flippers[0].angle);
  drawFlipper(ctx, game.flippers[1].pivot, -1, game.flippers[1].angle);
  drawArches(ctx);
  drawRamp(ctx, flash.ramp > 0 && beat % 2 === 0);
  if (game.ramp) drawBall(ctx, x, y);
}
