/*
 * The pinball table's layout. The art and the physics both read from here, so the ball always hits what you see.
 * x = 117 is the middle of the table. The playfield runs from about y = 0 at the top to y = 420 at the drain.
 */

export type Point = [x: number, y: number];

export const VIEW = { x: -62, y: -8, w: 360, h: 432 };
export const BALL_R = 4.7;
export const DRAIN_Y = 428;
export const PLUNGER = { x: 255.5, y: 356 };

/** Turns a few hand-placed points into a smooth line. */
function curve(points: Point[], steps = 6): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    for (let s = 0; s < steps; s += 1) {
      const t = s / steps;
      const at = (k: 0 | 1) =>
        0.5 *
        (2 * p1[k] +
          (p2[k] - p0[k]) * t +
          (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t +
          (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t);
      out.push([at(0), at(1)]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

const mirror = (points: Point[]): Point[] => points.map(([x, y]) => [234 - x, y]);

/** Plunger lane, outer side, from the plunger round the top to the upper-left corner. */
export const LANE_OUTER: Point[] = [
  [268, 358],
  ...curve([[244, 178], [237, 122], [231, 78], [214, 42], [188, 19], [161, 9], [132, 5], [103, 3], [72, 3], [45, 2], [28, 5], [17, 13], [13, 25], [16, 37], [24, 46]]),
];
/** Plunger lane, inner side, from the plunger to the end of the rail. */
export const LANE_INNER: Point[] = [
  [244, 358],
  [235, 240],
  ...curve([[228, 175], [222, 128], [219, 100], [213, 74], [197, 46], [178, 31], [161, 25], [132, 21], [103, 20], [78, 22]]),
];
/** Left edge, from the upper-left corner past the purple deck to the left drain. */
export const LEFT_WALL: Point[] = [
  ...curve([[24, 46], [14, 58], [7, 72], [3, 92], [0, 112], [-6, 130], [-14, 150], [-21, 180], [-28, 215], [-29, 240], [-20, 258], [-9, 274], [-5, 300], [-3, 333]]),
  [43, 373],
  [45, 430],
];
export const RIGHT_DRAIN: Point[] = [[242, 333], [191, 373], [189, 430]];

/** The dark island between the bumpers and the arched tunnel. */
export const ISLAND: Point[] = [
  ...curve([[156, 43], [170, 53], [182, 65], [189, 79], [189, 94], [180, 107], [169, 128]], 4),
  ...curve([[163, 122], [175, 98], [175, 84], [166, 65], [152, 53], [145, 47]], 4),
];
/** Left side of the big body that separates the tunnel from the plunger lane. */
export const BODY_LEFT: Point[] = [
  ...curve([[161, 26], [172, 37], [188, 51], [200, 70], [205, 90], [203, 111], [194, 139]], 5),
  [192, 156],
  [184, 163],
  [183, 197],
  [191, 200],
  [202, 208],
  [211, 219],
  [213, 232],
  [209, 239],
  [235, 243],
];
/** Fin between the left lane and the bumpers. */
export const FIN: Point[] = [
  ...curve([[25, 73], [30, 80], [32, 97], [39, 108], [68, 123]], 4),
  [66, 129],
  [36, 127],
  ...curve([[24, 122], [20, 105], [21, 80]], 3),
];
/** Wall between the purple deck and the playfield. */
export const DECK_WALL: Point[] = [[24, 122], [32, 145], [36, 166], [36, 206], [31, 222], [20, 235], [23, 238], [33, 232], [42, 222], [45, 206], [43, 172], [42, 140]];

export const RAMP_RIGHT: Point[] = curve([[68, 123], [81, 139], [94, 163]], 4);
export const RAMP_LEFT: Point[] = curve([[42, 140], [56, 153], [69, 172]], 4);
/** The path a ball takes over the purple ramp. */
export const RAMP_PATH: Point[] = curve([[81, 166], [73, 149], [57, 134], [35, 126], [13, 125], [-3, 132], [-11, 147], [-13, 164]], 8);

export const BLOCK_TOP: Point[] = [[64, 50], [90, 37], [95, 53], [69, 66]];
export const BLOCK_MID: Point[] = [[95, 113], [104, 99], [130, 105], [131, 120], [127, 131], [93, 122]];

export const LANE_POSTS: [Point, Point][] = [[[108, 34], [108, 46]], [[126, 34], [126, 46]]];
export const LANES: Point[] = [[101, 42], [117, 42], [136, 42]];

export const SLING_LEFT: Point[] = [[40, 261], [60, 321], [36, 305]];
export const SLING_RIGHT: Point[] = mirror(SLING_LEFT);
export const POST_LEFT: Point[] = [[17, 263], [13, 310]];
export const POST_RIGHT: Point[] = mirror(POST_LEFT);
export const GUIDE_LEFT: Point[] = [[13, 312], [67, 353]];
export const GUIDE_RIGHT: Point[] = mirror(GUIDE_LEFT);

export const FLIPPER = { length: 46, rest: 0.695, up: -0.5, base: 5, tip: 3 };
export const PIVOT_LEFT: Point = [67, 358];
export const PIVOT_RIGHT: Point = [167, 358];

export interface Bumper {
  x: number;
  y: number;
  r: number;
  deck?: boolean;
}
export const BUMPERS: Bumper[] = [
  { x: 38, y: 27, r: 10 },
  { x: 98, y: 78, r: 11 },
  { x: 137, y: 71, r: 11 },
  { x: 117, y: 104, r: 11 },
  { x: 20, y: 192, r: 7, deck: true },
  { x: -8, y: 186, r: 7, deck: true },
  { x: 4, y: 214, r: 7, deck: true },
];

/** Splits a straight edge into equal targets. */
function bank([ax, ay]: Point, [bx, by]: Point, count: number): [Point, Point][] {
  const at = (t: number): Point => [ax + (bx - ax) * t, ay + (by - ay) * t];
  return Array.from({ length: count }, (_, i) => [at((i + 0.08) / count), at((i + 0.92) / count)]);
}
/** Yellow target banks: top block, middle block, right wall. */
export const TARGET_BANKS: [Point, Point][][] = [
  bank([69, 67], [95, 54], 3),
  bank([93, 123], [127, 132], 3),
  bank([182.5, 165], [181.5, 196], 3),
];

export const RING = { x: 117, y: 248, rx: 44, ry: 41, innerX: 29, innerY: 27 };
export const MISSION_LIGHTS = 18;
export const RANK_LIGHTS = 9;
