export type Shape = 'round' | 'square' | 'heart';
export type Batter = 'chocolate' | 'strawberry' | 'vanilla';
export type Filling = 'cherry' | 'mint' | 'cream';
export type Icing = 'cocoa' | 'pink' | 'lemon';
export type Topper = 'sweets' | 'heart' | 'smiley' | 'clover';
export type Finish = 'candles' | 'sugar';

export type Item =
  | { kind: 'pan'; value: Shape }
  | { kind: 'batter'; value: Batter }
  | { kind: 'filling'; value: Filling }
  | { kind: 'icing'; value: Icing }
  | { kind: 'topper'; value: Topper }
  | { kind: 'finish'; value: Finish };
export type Part = Exclude<Item, { kind: 'pan' }>;

export interface Cake {
  shape: Shape | null;
  parts: Part[];
}

const pan = (value: Shape): Item => ({ kind: 'pan', value });
const batter = (value: Batter): Item => ({ kind: 'batter', value });
const filling = (value: Filling): Item => ({ kind: 'filling', value });
const icing = (value: Icing): Item => ({ kind: 'icing', value });
const topper = (value: Topper): Item => ({ kind: 'topper', value });
const finish = (value: Finish): Item => ({ kind: 'finish', value });

/** The six machines from left to right. Each one's buttons run top to bottom. */
export const STATIONS: { name: string; items: Item[] }[] = [
  { name: 'Pans', items: [pan('round'), pan('square'), pan('heart')] },
  { name: 'Batter', items: [batter('chocolate'), batter('strawberry'), batter('vanilla')] },
  { name: 'Filling', items: [filling('cherry'), filling('mint'), filling('cream')] },
  { name: 'Icing', items: [icing('cocoa'), icing('pink'), icing('lemon')] },
  { name: 'Toppings', items: [topper('sweets'), topper('heart'), topper('smiley'), topper('clover')] },
  { name: 'Finishing', items: [finish('candles'), finish('sugar')] },
];
/** One past the last machine: the star mat, where cakes are sent out. */
export const SHIP = STATIONS.length;
export const MAX_MISTAKES = 3;

const NAMES: Record<Item['kind'], (value: string) => string> = {
  pan: (value) => `${value} pan`,
  batter: (value) => `${value} batter`,
  filling: (value) => `${value} filling`,
  icing: (value) => `${value} icing`,
  topper: (value) => (value === 'sweets' ? 'coloured sweets' : value),
  finish: (value) => value,
};
export const itemName = (item: Item) => NAMES[item.kind](item.value);

export function describe(cake: Cake) {
  return [cake.shape ? `${cake.shape} pan` : 'no pan', ...cake.parts.map(itemName)].join(', then ');
}

const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
const pickFrom = (station: number) => pick(STATIONS[station].items) as Part;

/** Orders start with one plain layer and grow to three layers with all the extras. */
export function makeOrder(shipped: number): Cake {
  const layers = shipped < 3 ? 1 : shipped < 6 ? 2 : pick([2, 3]);
  const parts: Part[] = [];
  for (let i = 0; i < layers; i += 1) {
    if (i) parts.push(pickFrom(2));
    parts.push(pickFrom(1));
  }
  parts.push(pickFrom(3));
  if (shipped >= 1) parts.push(pickFrom(4));
  if (shipped >= 4 && Math.random() < 0.7) parts.push(pickFrom(5));
  return { shape: pick(STATIONS[0].items).value as Shape, parts };
}

export const secondsFor = (order: Cake, shipped: number) => Math.round((26 + order.parts.length * 7) * Math.max(0.6, 1 - shipped * 0.03));

export const matches = (a: Cake, b: Cake) =>
  a.shape === b.shape && a.parts.length === b.parts.length && a.parts.every((part, i) => part.kind === b.parts[i].kind && part.value === b.parts[i].value);

/** Says why an item can't go on the cake yet, or null if it can. */
export function problem(cake: Cake, item: Item): string | null {
  const last = cake.parts[cake.parts.length - 1]?.kind;
  if (item.kind === 'pan') return cake.shape ? 'There is already a pan on the belt.' : null;
  if (!cake.shape) return 'Drop a pan first.';
  const has = (kind: Part['kind']) => cake.parts.some((part) => part.kind === kind);
  if (item.kind === 'batter') {
    if (has('icing')) return 'The icing is on. No more layers.';
    return cake.parts.filter((part) => part.kind === 'batter').length >= 3 ? 'Three layers is the limit.' : null;
  }
  if (item.kind === 'filling') return last === 'batter' ? null : 'Filling goes on top of a layer of batter.';
  if (item.kind === 'icing') return last === 'batter' ? null : 'Icing goes on top of a layer of batter.';
  if (item.kind === 'topper') return !has('icing') ? 'Ice the cake first.' : last === 'icing' ? null : 'The topping is already on.';
  return !has('icing') ? 'Ice the cake first.' : has('finish') ? 'The cake is already finished.' : null;
}

export interface Shift {
  order: Cake;
  cake: Cake;
  /** Changes for every new cake, so the next one appears without sliding back along the belt. */
  cakeId: number;
  station: number;
  phase: 'play' | 'leaving' | 'over';
  /** The clock waits for the first move. */
  started: boolean;
  time: number;
  limit: number;
  score: number;
  shipped: number;
  mistakes: number;
  good: boolean;
  message: string;
  stream: { id: number; station: number; item: Item } | null;
  splats: { id: number; station: number; item: Item }[];
}

const EMPTY: Cake = { shape: null, parts: [] };

export function newShift(): Shift {
  const order = makeOrder(0);
  const limit = secondsFor(order, 0);
  return {
    order,
    cake: EMPTY,
    cakeId: 1,
    station: 0,
    phase: 'play',
    started: false,
    time: limit,
    limit,
    score: 0,
    shipped: 0,
    mistakes: 0,
    good: false,
    message: 'Copy the cake on the screen. Start with a pan.',
    stream: null,
    splats: [],
  };
}

export type Action =
  | { type: 'move'; by: 1 | -1 }
  | { type: 'use'; item: Item }
  | { type: 'tick'; seconds: number }
  | { type: 'scrap' }
  | { type: 'next' }
  | { type: 'clean'; id: number }
  | { type: 'new' };

const mistake = (shift: Shift, message: string): Shift => ({ ...shift, phase: 'leaving', good: false, mistakes: shift.mistakes + 1, message });

export function play(shift: Shift, action: Action): Shift {
  if (action.type === 'new') return newShift();
  if (action.type === 'clean') return { ...shift, splats: shift.splats.filter((splat) => splat.id !== action.id) };
  if (action.type === 'next') {
    if (shift.phase !== 'leaving') return shift;
    if (shift.mistakes >= MAX_MISTAKES) return { ...shift, phase: 'over', message: 'Shift over. Press F2 to start a new one.' };
    const order = makeOrder(shift.shipped);
    const limit = secondsFor(order, shift.shipped);
    return { ...shift, order, cake: EMPTY, cakeId: shift.cakeId + 1, station: 0, phase: 'play', time: limit, limit, stream: null };
  }
  if (shift.phase !== 'play') return shift;

  switch (action.type) {
    case 'tick': {
      if (!shift.started) return shift;
      const time = shift.time - action.seconds;
      return time > 0 ? { ...shift, time } : mistake({ ...shift, time: 0 }, 'Too slow. That order was cancelled.');
    }
    case 'scrap':
      return { ...shift, cake: EMPTY, cakeId: shift.cakeId + 1, station: 0, stream: null, message: 'Cake scrapped. The order still stands.' };
    case 'move': {
      const station = shift.station + action.by;
      if (station < 0) return shift;
      if (station < SHIP) return { ...shift, station, started: true, message: `${STATIONS[station].name}.` };
      if (!shift.cake.parts.length) return { ...shift, message: 'There is no cake to send yet.' };
      const sent = { ...shift, station };
      if (!matches(shift.cake, shift.order)) return mistake(sent, 'That cake did not match the order.');
      const earned = shift.cake.parts.length * 100 + Math.round(shift.time) * 5;
      return { ...sent, phase: 'leaving', good: true, score: shift.score + earned, shipped: shift.shipped + 1, message: `Perfect. ${earned} points.` };
    }
    case 'use': {
      const { item } = action;
      const station = STATIONS.findIndex((entry) => entry.items.some((other) => other.kind === item.kind));
      const id = (shift.stream?.id ?? 0) + 1;
      const stream = { id, station, item };
      if (station !== shift.station) {
        const splats = [...shift.splats, stream].slice(-6);
        return { ...shift, stream, splats, started: true, score: Math.max(0, shift.score - 10), message: 'Splat. The cake has to be under that machine.' };
      }
      const reason = problem(shift.cake, item);
      if (reason) return { ...shift, message: reason };
      const cake: Cake = item.kind === 'pan' ? { shape: item.value, parts: [] } : { ...shift.cake, parts: [...shift.cake.parts, item] };
      return { ...shift, cake, stream, started: true, message: matches(cake, shift.order) ? 'That matches. Send it to the star.' : 'Keep going.' };
    }
  }
}
