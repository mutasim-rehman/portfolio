import { memo } from 'react';
import type { Batter, Cake, Filling, Finish, Icing, Item, Shape, Topper } from './rules';

type Point = [number, number];
interface Tone {
  base: string;
  light: string;
  dark: string;
}

const BATTER: Record<Batter, Tone> = {
  chocolate: { base: '#7d4520', light: '#9a5f33', dark: '#4a2509' },
  strawberry: { base: '#ee5a9e', light: '#f98cbf', dark: '#b52a6c' },
  vanilla: { base: '#f3bf45', light: '#fbdc85', dark: '#c08a18' },
};
const FILLING: Record<Filling, Tone> = {
  cherry: { base: '#b3122b', light: '#d8304a', dark: '#6d0416' },
  mint: { base: '#74efb0', light: '#b0fbd4', dark: '#2fae70' },
  cream: { base: '#fdf4fb', light: '#ffffff', dark: '#c9a9c4' },
};
const ICING: Record<Icing, Tone> = {
  cocoa: { base: '#64380f', light: '#855225', dark: '#371b04' },
  pink: { base: '#ff48a2', light: '#ff85c2', dark: '#c31670' },
  lemon: { base: '#f9cb3c', light: '#ffe37e', dark: '#c1890e' },
};
const STEEL: Tone = { base: '#b4b5ba', light: '#e3e4e8', dark: '#6d6e75' };

export const toneOf = (item: Item): Tone => {
  switch (item.kind) {
    case 'batter':
      return BATTER[item.value];
    case 'filling':
      return FILLING[item.value];
    case 'icing':
      return ICING[item.value];
    case 'finish':
      return item.value === 'sugar' ? FILLING.cream : { base: '#ffa51f', light: '#ffe45c', dark: '#d8480c' };
    case 'topper':
      return { base: { sweets: '#3f55e6', heart: '#e01020', smiley: '#ffd92e', clover: '#1fb02e' }[item.value], light: '#fff', dark: '#333' };
    default:
      return STEEL;
  }
};

const sample = (count: number, at: (t: number) => Point) => Array.from({ length: count }, (_, i) => at((i / count) * Math.PI * 2));

/** Each cake shape seen from slightly above, centred on 0,0. */
const OUTLINE: Record<Shape, Point[]> = {
  round: sample(56, (t) => [Math.cos(t) * 32, Math.sin(t) * 10]),
  square: [[-33, -1], [-31, -2], [3, -10.6], [7, -10.6], [32, -1], [33, 1], [31, 2.4], [-3, 11], [-7, 11], [-32, 1]],
  heart: sample(56, (t) => [
    34 * Math.sin(t) ** 3,
    (-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 15) * 11,
  ]),
};

/** The edge nearest to us, left to right, as evenly spaced points. */
const FRONT = Object.fromEntries(
  Object.entries(OUTLINE).map(([shape, points]) => {
    const size = points.length;
    const xs = points.map(([x]) => x);
    const from = xs.indexOf(Math.min(...xs));
    const to = xs.indexOf(Math.max(...xs));
    const walk = (step: number) => {
      const chain: Point[] = [];
      for (let i = from; ; i = (i + step + size) % size) {
        chain.push(points[i]);
        if (i === to) return chain;
      }
    };
    const depth = (chain: Point[]) => chain.reduce((sum, [, y]) => sum + y, 0) / chain.length;
    const [a, b] = [walk(1), walk(-1)];
    const chain = depth(a) > depth(b) ? a : b;
    const first = chain[0][0];
    const width = chain[chain.length - 1][0] - first;
    const even = Array.from({ length: 73 }, (_, i): Point => {
      const x = first + (width * i) / 72;
      const next = Math.max(1, chain.findIndex(([cx]) => cx >= x - 1e-6));
      const [x0, y0] = chain[next - 1];
      const [x1, y1] = chain[next];
      return [x, x1 === x0 ? y1 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)];
    });
    return [shape, even];
  }),
) as Record<Shape, Point[]>;

const line = (points: Point[]) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
const shift = (points: Point[], y: number, scale = 1): Point[] => points.map(([px, py]) => [px * scale, py * scale + y]);

/** Longer and shorter drips, always in the same places. */
const DRIPS = [0.55, 1, 0.4, 0.8, 0.5, 1, 0.65, 0.35, 0.9, 0.5];
function dripEdge(front: Point[], y: number, scale: number, base: number, reach: number): Point[] {
  return front.map(([px, py], i) => {
    const along = (i / (front.length - 1)) * DRIPS.length;
    const tooth = Math.min(DRIPS.length - 1, Math.floor(along));
    const wave = 0.5 - 0.5 * Math.cos((along - tooth) * Math.PI * 2);
    return [px * scale, py * scale + y + base + reach * DRIPS[tooth] * wave ** 0.7];
  });
}

/** A solid slab: the side we can see, then the top. */
function Slab({ shape, y, height, tone, scale = 1 }: { shape: Shape; y: number; height: number; tone: Tone; scale?: number }) {
  const side = line([...shift(FRONT[shape], y, scale), ...shift(FRONT[shape], y - height, scale).reverse()]);
  return (
    <g stroke={tone.dark} strokeWidth=".8" strokeLinejoin="round">
      <path d={side} fill={tone.base} />
      <path d={side} fill="url(#ck-shade)" stroke="none" />
      <path d={line(shift(OUTLINE[shape], y - height, scale))} fill={tone.light} />
    </g>
  );
}

/** Filling or icing: a top with drips running down the side. */
function Drips({ shape, y, tone, scale, base, reach }: { shape: Shape; y: number; tone: Tone; scale: number; base: number; reach: number }) {
  const side = line([...dripEdge(FRONT[shape], y, scale, base, reach), ...shift(FRONT[shape], y, scale).reverse()]);
  return (
    <g strokeLinejoin="round">
      <path d={side} fill={tone.base} stroke={tone.dark} strokeWidth=".9" />
      <path d={side} fill="url(#ck-shade)" />
      <path d={line(shift(OUTLINE[shape], y, scale))} fill={tone.base} stroke={tone.light} strokeWidth=".7" />
      <path d={line(shift(OUTLINE[shape], y, scale))} fill="url(#ck-gloss)" />
    </g>
  );
}

export function TopperArt({ value }: { value: Topper }) {
  switch (value) {
    case 'sweets':
      return (
        <g stroke="#0004" strokeWidth=".6">
          {([[-5, -3, '#f6cf28'], [5, -3, '#3553e0'], [0, 3, '#d6202c']] as const).map(([x, y, fill]) => (
            <g key={fill}>
              <circle cx={x} cy={y} r="5" fill={fill} />
              <circle cx={x - 1.6} cy={y - 1.8} r="1.3" fill="#fff" stroke="none" opacity=".8" />
            </g>
          ))}
        </g>
      );
    case 'heart':
      return (
        <g>
          <path d="M0 8C-14-2-9-9-4.500-8-2-7.600-.6-6 0-4.500.6-6 2-7.600 4.500-8 9-9 14-2 0 8z" fill="#e01020" stroke="#8c0610" strokeWidth=".9" />
          <path d="M-6-3q0-3 2.500-3" fill="none" stroke="#ffb0b4" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case 'smiley':
      return (
        <g>
          <ellipse rx="8.500" ry="7.600" fill="#ffd92e" stroke="#9a7404" strokeWidth=".9" />
          <ellipse cx="-2.700" cy="-2" rx="1" ry="1.700" fill="#222" />
          <ellipse cx="2.700" cy="-2" rx="1" ry="1.700" fill="#222" />
          <path d="M-5 1.200q5 5.800 10 0" fill="none" stroke="#222" strokeWidth="1.200" strokeLinecap="round" />
        </g>
      );
    case 'clover':
      return (
        <g fill="#1fb02e" stroke="#0c6416" strokeWidth=".8">
          <path d="M0 1q1 5 4 7" fill="none" strokeWidth="1.600" />
          <circle cx="0" cy="-4.600" r="4" />
          <circle cx="-4.300" cy="1.200" r="4" />
          <circle cx="4.300" cy="1.200" r="4" />
          <circle r="2" stroke="none" />
        </g>
      );
  }
}

const SUGAR: Point[] = Array.from({ length: 64 }, (_, i) => {
  const angle = i * 2.39996;
  const reach = Math.sqrt((i + 0.5) / 64) * 0.9;
  return [Math.cos(angle) * reach * 30, Math.sin(angle) * reach * 9.4];
});

function FinishArt({ value, shape }: { value: Finish; shape: Shape }) {
  if (value === 'sugar') {
    const squeeze = shape === 'round' ? 1 : 0.62;
    return (
      <g fill="#fff">
        {SUGAR.map(([x, y], i) => (
          <circle key={i} cx={x * squeeze} cy={y * squeeze} r={i % 3 ? 0.7 : 1} />
        ))}
        {SUGAR.slice(0, 26).map(([x], i) => (
          <circle key={`side${i}`} cx={x * 1.7 * squeeze} cy={8 + (i % 7)} r=".6" opacity=".85" />
        ))}
      </g>
    );
  }
  return (
    <g>
      {([[-15, 0], [15, 0], [-8, 4.500], [8, 4.500]] as const).map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <rect x="-1.200" y="-11" width="2.400" height="11" fill={i % 2 ? '#7fd8ff' : '#fff'} stroke="#5a5a88" strokeWidth=".5" />
          <path d="M0-17q3.200 4 0 6.200-3.200-2.200 0-6.200z" fill="#ffd22e" stroke="#e8590c" strokeWidth=".8" />
        </g>
      ))}
    </g>
  );
}

const LAYER = 21;
const FILL_HEIGHT = 5;

/** A whole cake standing on 0,0. */
export const CakeArt = memo(function CakeArt({ cake }: { cake: Cake }) {
  const { shape } = cake;
  if (!shape) return null;
  let y = -2;
  return (
    <g>
      <Slab shape={shape} y={2} height={4} tone={STEEL} scale={1.08} />
      {!cake.parts.length && <path d={line(shift(OUTLINE[shape], -1, 0.96))} fill="#85868d" stroke="#5a5b61" strokeWidth=".6" />}
      {cake.parts.map((part, i) => {
        const at = y;
        let art;
        switch (part.kind) {
          case 'batter':
            y -= LAYER;
            art = <Slab shape={shape} y={at} height={LAYER} tone={BATTER[part.value]} />;
            break;
          case 'filling':
            y -= FILL_HEIGHT;
            art = <Drips shape={shape} y={y} tone={FILLING[part.value]} scale={1.07} base={FILL_HEIGHT} reach={6} />;
            break;
          case 'icing':
            y -= 2;
            art = <Drips shape={shape} y={y} tone={ICING[part.value]} scale={1.05} base={6} reach={9} />;
            break;
          case 'topper':
            art = (
              <g transform={`translate(0 ${y - 4})`}>
                <TopperArt value={part.value} />
              </g>
            );
            break;
          default:
            art = (
              <g transform={`translate(0 ${y})`}>
                <FinishArt value={part.value} shape={shape} />
              </g>
            );
        }
        return (
          <g key={i} className="cake-part">
            {art}
          </g>
        );
      })}
    </g>
  );
});

/** The small picture on each machine's button. */
export function ItemIcon({ item }: { item: Item }) {
  switch (item.kind) {
    case 'pan':
      return (
        <g transform="translate(0 3) scale(.46)">
          <Slab shape={item.value} y={5} height={10} tone={STEEL} />
          <path d={line(shift(OUTLINE[item.value], -5, 0.86))} fill="#77787f" />
        </g>
      );
    case 'batter': {
      const tone = BATTER[item.value];
      return (
        <g strokeLinejoin="round">
          <path d="M-13-4Q-12 9-6 9.500H6Q12 9 13-4z" fill="url(#ck-silver)" stroke="#5d5e66" strokeWidth=".8" />
          <path d="M-13-4q13-7 26 0v3q-1.500 4-3 0-1.500-2-3 1.500-2 5-4 0-1.500-2.500-3 1-2 6-4 0-1.500-3-3 0-1.500 3-3 0z" fill={tone.base} stroke={tone.dark} strokeWidth=".8" />
          <path d="M-9-5q8-3 16-1" fill="none" stroke={tone.light} strokeWidth="1.300" strokeLinecap="round" />
        </g>
      );
    }
    case 'filling': {
      const tone = FILLING[item.value];
      return (
        <g strokeLinejoin="round">
          <path d="M-14-5q14 9 28 0l-1 9q-1 3-2.500 0-1.500-2-3 1-1.500 4.500-3.500.5-1.500-2.500-3 .3-2 4-4 0-1.500-3-3-.5-2 3-3-1-1.500-2-3 0-2 1-2-2z" fill={tone.base} stroke={tone.dark} strokeWidth=".9" />
          <path d="M-14-5q14-6 28 0-14 9-28 0z" fill={tone.light} stroke={tone.dark} strokeWidth=".5" />
        </g>
      );
    }
    case 'icing':
      return (
        <g transform="translate(0 -2) scale(.47)">
          <Drips shape="round" y={-2} tone={ICING[item.value]} scale={1} base={8} reach={10} />
        </g>
      );
    case 'topper':
      return (
        <g transform="scale(.95)">
          <TopperArt value={item.value} />
        </g>
      );
    default:
      return item.value === 'candles' ? (
        <g strokeLinejoin="round">
          <path d="M0-14q2 6 5 7 1-3 0-5 7 7 5 15-2 9-10 9t-10-8q-1-6 3-10 0 4 2 5 3-5 5-13z" fill="#ffb01f" stroke="#c8500c" strokeWidth=".9" />
          <path d="M1-2q5 5 3 9-1 4-5 3.500T-4 4q1 1 2 1 0-4 3-7z" fill="#ff6a1c" />
        </g>
      ) : (
        <g transform="rotate(-28) translate(0 -2)">
          <path d="M-7-8h14l-1.500 14h-11z" fill="url(#ck-silver)" stroke="#55565c" strokeWidth=".9" />
          <ellipse cy="-8" rx="7" ry="2.600" fill="#d9dade" stroke="#55565c" strokeWidth=".8" />
          <path d="M7-3q6 0 5 5" fill="none" stroke="#3c3d42" strokeWidth="1.800" />
          <g fill="#fff" stroke="#8d86a8" strokeWidth=".3">
            {[[-5, 10], [-1, 12], [3, 10], [-3, 14.500], [2, 15], [6, 13]].map(([x, y]) => (
              <circle key={`${x}${y}`} cx={x} cy={y} r="1.100" />
            ))}
          </g>
        </g>
      );
  }
}
