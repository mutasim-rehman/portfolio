import {
  BALL_R,
  BLOCK_MID,
  BLOCK_TOP,
  BODY_LEFT,
  BUMPERS,
  DECK_WALL,
  DRAIN_Y,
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
  PIVOT_LEFT,
  PIVOT_RIGHT,
  PLUNGER,
  POST_LEFT,
  POST_RIGHT,
  RAMP_LEFT,
  RAMP_PATH,
  RAMP_RIGHT,
  RIGHT_DRAIN,
  SLING_LEFT,
  SLING_RIGHT,
  TARGET_BANKS,
  type Point,
} from './table';

/* Speeds are in table units per step. There are 60 steps a second, each split into smaller slices. */
const SLICES = 6;
const GRAVITY = 0.055;
const MAX_SPEED = 9;
const FLIPPER_SPEED = 0.19;
const BALL_SAVE_STEPS = 60 * 9;
const LAUNCH_MIN = 7;
const LAUNCH_EXTRA = 1.6;
const PLUNGER_STEPS = 60;

interface Wall {
  a: Point;
  b: Point;
  bounce: number;
  sling?: number;
  target?: [bank: number, index: number];
}

interface Flipper {
  pivot: Point;
  side: 1 | -1;
  angle: number;
  spin: number;
}

interface Mission {
  name: string;
  goal: string;
  event: 'bumper' | 'ramp' | 'lane' | 'target';
  count: number;
}

export const RANKS = ['Cadet', 'Ensign', 'Lieutenant', 'Captain', 'Lt. Commander', 'Commander', 'Commodore', 'Admiral', 'Fleet Admiral'];
const MISSIONS: Mission[] = [
  { name: 'Target Practice', goal: 'Hit attack bumpers', event: 'bumper', count: 5 },
  { name: 'Launch Training', goal: 'Shoot the launch ramp', event: 'ramp', count: 1 },
  { name: 'Re-entry Training', goal: 'Pass the re-entry lanes', event: 'lane', count: 2 },
  { name: 'Science Mission', goal: 'Hit yellow targets', event: 'target', count: 4 },
];

function line(points: Point[], bounce: number, closed = false): Wall[] {
  const loop = closed ? [...points, points[0]] : points;
  return loop.slice(1).map((b, i) => ({ a: loop[i], b, bounce }));
}

const ALL_WALLS: Wall[] = [
  ...line(LANE_OUTER, 0.05),
  ...line(LANE_INNER, 0.1),
  ...line(LEFT_WALL, 0.3),
  ...line(RIGHT_DRAIN, 0.3),
  ...line(ISLAND, 0.4, true),
  ...line(BODY_LEFT, 0.35),
  ...line(FIN, 0.4, true),
  ...line(DECK_WALL, 0.35),
  ...line(RAMP_LEFT, 0.3),
  ...line(RAMP_RIGHT, 0.3),
  ...line(BLOCK_TOP, 0.45, true),
  ...line(BLOCK_MID, 0.45, true),
  ...LANE_POSTS.flatMap((post) => line(post, 0.4)),
  ...line(POST_LEFT, 0.4),
  ...line(POST_RIGHT, 0.4),
  ...line(GUIDE_LEFT, 0.1),
  ...line(GUIDE_RIGHT, 0.1),
  ...[SLING_LEFT, SLING_RIGHT].flatMap(([top, inner, outer], sling) => [
    { a: top, b: inner, bounce: 0.4, sling },
    ...line([inner, outer, top], 0.4),
  ]),
  ...TARGET_BANKS.flatMap((bank, b) => bank.map(([a, z], i) => ({ a, b: z, bounce: 0.5, target: [b, i] as [number, number] }))),
];

/* Each wall carries the box around it, so far-away walls are skipped cheaply. */
const WALLS = ALL_WALLS.map((wall) => ({
  wall,
  left: Math.min(wall.a[0], wall.b[0]) - BALL_R,
  right: Math.max(wall.a[0], wall.b[0]) + BALL_R,
  top: Math.min(wall.a[1], wall.b[1]) - BALL_R,
  bottom: Math.max(wall.a[1], wall.b[1]) + BALL_R,
}));

/** Stops a ball from rolling back into the plunger lane once it has cleared the top. */
const GATE: Wall = { a: [73, 2], b: [77, 23], bounce: 0.3 };

const RAMP_LENGTHS = RAMP_PATH.slice(1).map(([x, y], i) => Math.hypot(x - RAMP_PATH[i][0], y - RAMP_PATH[i][1]));
const RAMP_LENGTH = RAMP_LENGTHS.reduce((sum, value) => sum + value, 0);
const RAMP_CREST = RAMP_LENGTH * 0.55;

function rampAt(distance: number) {
  let left = Math.max(0, Math.min(RAMP_LENGTH - 0.001, distance));
  let i = 0;
  while (left > RAMP_LENGTHS[i]) {
    left -= RAMP_LENGTHS[i];
    i += 1;
  }
  const [ax, ay] = RAMP_PATH[i];
  const [bx, by] = RAMP_PATH[i + 1];
  const dx = (bx - ax) / RAMP_LENGTHS[i];
  const dy = (by - ay) / RAMP_LENGTHS[i];
  return { x: ax + dx * left, y: ay + dy * left, dx, dy };
}

export class PinballGame {
  keys = { left: false, right: false, plunger: false };
  ball = { x: PLUNGER.x, y: PLUNGER.y - BALL_R, vx: 0, vy: 0 };
  before = { x: PLUNGER.x, y: PLUNGER.y - BALL_R };
  flippers: Flipper[] = [
    { pivot: PIVOT_LEFT, side: 1, angle: FLIPPER.rest, spin: 0 },
    { pivot: PIVOT_RIGHT, side: -1, angle: FLIPPER.rest, spin: 0 },
  ];
  /** Distance travelled along the ramp, or null when the ball is on the table. */
  ramp: { at: number; speed: number } | null = null;
  pull = 0;
  score = 0;
  ballNumber = 1;
  over = false;
  rank = 0;
  mission: { index: number; done: number } | null = null;
  nextMission = 0;
  message = 'Hold Space, then let go to launch';
  lanes = LANES.map(() => false);
  targets = TARGET_BANKS.map((bank) => bank.map(() => false));
  /** Steps left on each light that flashes when hit. */
  flash = { bumpers: BUMPERS.map(() => 0), slings: [0, 0], ramp: 0, ring: 0 };
  saveSteps = 0;
  private armed = false;
  private slowSteps = 0;
  private inLane = LANES.map(() => false);
  private random: () => number;

  constructor(random: () => number = Math.random) {
    this.random = random;
  }

  reset() {
    Object.assign(this, new PinballGame(this.random), { keys: this.keys });
  }

  get onPlunger() {
    return !this.ramp && this.ball.x > 238 && this.ball.y > PLUNGER.y - BALL_R - 3;
  }

  nudge(dx: number) {
    if (this.over || this.ramp || this.onPlunger) return;
    this.ball.vx += dx;
    this.ball.vy -= 0.5;
  }

  step() {
    this.before = { x: this.ball.x, y: this.ball.y };
    const { flash } = this;
    flash.bumpers = flash.bumpers.map((n) => Math.max(0, n - 1));
    flash.slings = flash.slings.map((n) => Math.max(0, n - 1));
    flash.ramp = Math.max(0, flash.ramp - 1);
    flash.ring = Math.max(0, flash.ring - 1);
    if (this.over) {
      this.moveFlippers(1, false);
      return;
    }
    this.plunge();
    for (let i = 0; i < SLICES; i += 1) {
      this.moveFlippers(1 / SLICES, true);
      if (this.ramp) this.rideRamp(1 / SLICES);
      else this.moveBall(1 / SLICES);
    }
    if (!this.onPlunger && this.saveSteps > 0) this.saveSteps -= 1;
    this.freeStuckBall();
    if (this.ball.y > DRAIN_Y) this.drain();
  }

  private plunge() {
    if (this.keys.plunger) {
      this.pull = Math.min(1, this.pull + 1 / PLUNGER_STEPS);
      this.armed = true;
      return;
    }
    if (this.armed && this.onPlunger) {
      const speed = LAUNCH_MIN + LAUNCH_EXTRA * this.pull;
      this.ball.vx = -speed * 0.09;
      this.ball.vy = -speed;
      if (this.saveSteps === 0) this.saveSteps = BALL_SAVE_STEPS;
      if (!this.mission) this.message = 'Shoot the launch ramp to accept a mission';
    }
    this.armed = false;
    this.pull = Math.max(0, this.pull - 0.25);
  }

  private moveFlippers(h: number, playing: boolean) {
    this.flippers.forEach((flipper, i) => {
      const up = playing && (i === 0 ? this.keys.left : this.keys.right);
      const goal = up ? FLIPPER.up : FLIPPER.rest;
      const next = flipper.angle + Math.max(-FLIPPER_SPEED * h, Math.min(FLIPPER_SPEED * h, goal - flipper.angle));
      flipper.spin = ((next - flipper.angle) / h) * flipper.side;
      flipper.angle = next;
    });
  }

  private moveBall(h: number) {
    const { ball } = this;
    ball.vy += GRAVITY * h;
    const speed = Math.hypot(ball.vx, ball.vy);
    if (speed > MAX_SPEED) {
      ball.vx *= MAX_SPEED / speed;
      ball.vy *= MAX_SPEED / speed;
    }
    ball.x += ball.vx * h;
    ball.y += ball.vy * h;

    if (ball.x > 238 && ball.y > PLUNGER.y - BALL_R) {
      ball.y = PLUNGER.y - BALL_R;
      ball.vy = ball.vy > 0.6 ? -ball.vy * 0.25 : 0;
      ball.vx *= 0.8;
    }
    for (const { wall, left, right, top, bottom } of WALLS) {
      if (ball.x > left && ball.x < right && ball.y > top && ball.y < bottom) this.hitWall(wall);
    }
    if (ball.vx > 0) this.hitWall(GATE);
    this.flippers.forEach((flipper) => this.hitFlipper(flipper));
    BUMPERS.forEach((_, i) => this.hitBumper(i));
    this.checkLanes();
    this.checkRamp();
  }

  /** Pushes the ball out along the normal and bounces it. Returns how hard it hit. */
  private bounce(nx: number, ny: number, depth: number, amount: number, wallVx = 0, wallVy = 0) {
    const { ball } = this;
    ball.x += nx * depth;
    ball.y += ny * depth;
    const impact = (ball.vx - wallVx) * nx + (ball.vy - wallVy) * ny;
    if (impact >= 0) return 0;
    const push = -impact * (1 + (impact < -0.35 ? amount : 0));
    ball.vx += push * nx;
    ball.vy += push * ny;
    return -impact;
  }

  private hitWall({ a, b, bounce, sling, target }: Wall) {
    const { ball } = this;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((ball.x - a[0]) * dx + (ball.y - a[1]) * dy) / (dx * dx + dy * dy)));
    const ox = ball.x - (a[0] + dx * t);
    const oy = ball.y - (a[1] + dy * t);
    const distance = Math.hypot(ox, oy);
    if (distance >= BALL_R || distance === 0) return;
    const nx = ox / distance;
    const ny = oy / distance;
    const impact = this.bounce(nx, ny, BALL_R - distance, bounce);
    if (sling !== undefined && impact > 0.6 && t > 0.05 && t < 0.95) {
      ball.vx += nx * 3;
      ball.vy += ny * 3;
      this.flash.slings[sling] = 10;
      this.score += 100;
    }
    if (target && impact > 0.4) this.hitTarget(...target);
  }

  private hitFlipper({ pivot, side, angle, spin }: Flipper) {
    const { ball } = this;
    const ux = Math.cos(angle) * side;
    const uy = Math.sin(angle);
    const rx = ball.x - pivot[0];
    const ry = ball.y - pivot[1];
    const along = Math.max(0, Math.min(FLIPPER.length, rx * ux + ry * uy));
    const reach = BALL_R + FLIPPER.base + ((FLIPPER.tip - FLIPPER.base) * along) / FLIPPER.length;
    const ox = rx - ux * along;
    const oy = ry - uy * along;
    const distance = Math.hypot(ox, oy);
    if (distance >= reach || distance === 0) return;
    this.bounce(ox / distance, oy / distance, reach - distance, 0.25, -spin * uy * along, spin * ux * along);
  }

  private hitBumper(index: number) {
    const { ball } = this;
    const bumper = BUMPERS[index];
    const dx = ball.x - bumper.x;
    const dy = ball.y - bumper.y;
    const distance = Math.hypot(dx, dy) || 0.001;
    if (distance >= bumper.r + BALL_R) return;
    const nx = dx / distance;
    const ny = dy / distance;
    this.bounce(nx, ny, bumper.r + BALL_R - distance, 0.5);
    const outward = ball.vx * nx + ball.vy * ny;
    const kick = bumper.deck ? 2 : 4.2;
    if (outward < kick) {
      ball.vx += (kick - outward) * nx;
      ball.vy += (kick - outward) * ny;
    }
    if (this.flash.bumpers[index] > 6) return;
    this.flash.bumpers[index] = 12;
    this.score += bumper.deck ? 1500 : 500;
    if (!bumper.deck) this.progress('bumper');
  }

  private hitTarget(bank: number, index: number) {
    const lit = this.targets[bank];
    if (lit[index]) return;
    lit[index] = true;
    this.score += 750;
    if (lit.every(Boolean)) {
      this.targets[bank] = lit.map(() => false);
      this.score += 5000;
      this.message = 'Target bank cleared: 5,000';
    }
    this.progress('target');
  }

  private checkLanes() {
    LANES.forEach(([x, y], i) => {
      const inside = Math.abs(this.ball.x - x) < 7 && Math.abs(this.ball.y - y) < 4;
      if (inside && !this.inLane[i]) {
        this.score += 500;
        this.lanes[i] = true;
        if (this.lanes.every(Boolean)) {
          this.lanes = this.lanes.map(() => false);
          this.score += 5000;
          this.message = 'All re-entry lanes lit: 5,000';
        }
        this.progress('lane');
      }
      this.inLane[i] = inside;
    });
  }

  private checkRamp() {
    const { ball } = this;
    if (ball.vy >= 0 || ball.x < 66 || ball.x > 92 || ball.y > 165 || ball.y < 152) return;
    const start = rampAt(0);
    this.ramp = { at: 0, speed: Math.max(0.5, ball.vx * start.dx + ball.vy * start.dy) };
  }

  private rideRamp(h: number) {
    const ramp = this.ramp!;
    ramp.speed += (ramp.at < RAMP_CREST ? -0.07 : 0.05) * h;
    ramp.at += ramp.speed * h;
    const spot = rampAt(ramp.at);
    this.ball = { x: spot.x, y: spot.y, vx: spot.dx * ramp.speed, vy: spot.dy * ramp.speed };
    if (ramp.at <= 0) {
      this.ramp = null;
      this.ball = { x: 82, y: 172, vx: 0.3, vy: 0.6 };
    } else if (ramp.at >= RAMP_LENGTH) {
      this.ramp = null;
      this.flash.ramp = 60;
      this.score += 5000;
      if (this.mission) this.progress('ramp');
      else this.acceptMission();
    }
  }

  private acceptMission() {
    this.mission = { index: this.nextMission, done: 0 };
    this.nextMission = (this.nextMission + 1) % MISSIONS.length;
    this.message = this.missionText();
  }

  private missionText() {
    const { index, done } = this.mission!;
    const { name, goal, count } = MISSIONS[index];
    return `${name}: ${goal} (${count - done} to go)`;
  }

  private progress(event: Mission['event']) {
    if (!this.mission || MISSIONS[this.mission.index].event !== event) return;
    this.mission.done += 1;
    const { count, name } = MISSIONS[this.mission.index];
    if (this.mission.done < count) {
      this.message = this.missionText();
      return;
    }
    this.mission = null;
    this.score += 50000;
    this.rank = Math.min(RANKS.length - 1, this.rank + 1);
    this.flash.ring = 90;
    this.message = `${name} complete! You are now ${RANKS[this.rank]}`;
  }

  /** How many of the blue ring lights the current mission has earned. */
  get missionLights() {
    if (!this.mission) return 0;
    return Math.round((this.mission.done / MISSIONS[this.mission.index].count) * MISSION_LIGHTS);
  }

  /** A ball that sits still away from the plunger or flippers gets a small shove. */
  private freeStuckBall() {
    const { ball } = this;
    const moved = Math.hypot(ball.x - this.before.x, ball.y - this.before.y);
    const held = ball.y > 320 && (this.keys.left || this.keys.right);
    this.slowSteps = moved > 0.12 || this.onPlunger || this.ramp || held ? 0 : this.slowSteps + 1;
    if (this.slowSteps < 90) return;
    this.slowSteps = 0;
    ball.vx += (this.random() - 0.5) * 4;
    ball.vy -= 2 + this.random() * 2;
  }

  private drain() {
    if (this.saveSteps > 0) {
      this.message = 'Ball saved. Launch again';
    } else if (this.ballNumber >= 3) {
      this.over = true;
      this.message = 'Game over. Press F2 to play again';
    } else {
      this.ballNumber += 1;
      this.message = 'Ball lost. Launch the next one';
    }
    this.ball = { x: PLUNGER.x, y: PLUNGER.y - BALL_R, vx: 0, vy: 0 };
    this.before = { x: this.ball.x, y: this.ball.y };
    this.pull = 0;
    this.armed = false;
  }
}
