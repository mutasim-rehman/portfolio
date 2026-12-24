/* Pixel sprites for Minesweeper. Each letter is one pixel; "." is empty. */

const COLORS: Record<string, string> = {
  X: '#000000',
  W: '#ffffff',
  Y: '#ffff00',
  R: '#ff0000',
};

function runs(rows: string[]) {
  const paths: Record<string, string> = {};
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const key = row[x];
      let end = x + 1;
      while (end < row.length && row[end] === key) end += 1;
      if (key !== '.') paths[key] = `${paths[key] ?? ''}M${x} ${y}h${end - x}v1h${x - end}z`;
      x = end;
    }
  });
  return Object.entries(paths);
}

interface Sprite {
  w: number;
  h: number;
  paths: [string, string][];
}

function sprite(rows: string[]): Sprite {
  return { w: rows[0].length, h: rows.length, paths: runs(rows) };
}

function Pixels({ art, color }: { art: Sprite; color?: string }) {
  return (
    <svg
      className="mine-sprite"
      viewBox={`0 0 ${art.w} ${art.h}`}
      style={{ width: `calc(var(--u) * ${art.w})`, height: `calc(var(--u) * ${art.h})` }}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {art.paths.map(([key, d]) => (
        <path key={key} d={d} fill={color ?? COLORS[key]} />
      ))}
    </svg>
  );
}

const DIGITS = [
  ['...XX...', '..XXX...', '.XXXX...', '...XX...', '...XX...', '...XX...', '...XX...', '.XXXXXX.', '.XXXXXX.'],
  ['.XXXXXX.', 'XXXXXXXX', 'XX....XX', '.....XXX', '...XXXX.', '.XXXX...', 'XXX.....', 'XXXXXXXX', 'XXXXXXXX'],
  ['XXXXXXX.', 'XXXXXXXX', '......XX', '......XX', '..XXXXX.', '......XX', '......XX', 'XXXXXXXX', 'XXXXXXX.'],
  ['..XX.XX.', '..XX.XX.', '.XXX.XX.', '.XX..XX.', 'XXXXXXXX', 'XXXXXXXX', '.....XX.', '.....XX.', '.....XX.'],
  ['XXXXXXXX', 'XXXXXXXX', 'XX......', 'XX......', 'XXXXXXX.', '......XX', '......XX', 'XXXXXXXX', 'XXXXXXX.'],
  ['.XXXXXX.', 'XXXXXXX.', 'XX......', 'XX......', 'XXXXXXX.', 'XX....XX', 'XX....XX', 'XXXXXXXX', '.XXXXXX.'],
  ['XXXXXXXX', 'XXXXXXXX', '......XX', '.....XX.', '.....XX.', '....XX..', '....XX..', '...XX...', '...XX...'],
  ['.XXXXXX.', 'XXXXXXXX', 'XX....XX', 'XX....XX', '.XXXXXX.', 'XX....XX', 'XX....XX', 'XXXXXXXX', '.XXXXXX.'],
].map(sprite);

const DIGIT_COLORS = ['#0000ff', '#008000', '#ff0000', '#000080', '#800000', '#008080', '#800080', '#000000'];

const FLAG = sprite([
  '...RR...',
  '.RRRR...',
  'RRRRR...',
  '.RRRR...',
  '...RR...',
  '....X...',
  '....X...',
  '..XXXX..',
  'XXXXXXXX',
  'XXXXXXXX',
]);

const QUESTION = sprite([
  '.XXXX.',
  'XX..XX',
  'XX..XX',
  '....XX',
  '...XX.',
  '..XX..',
  '..XX..',
  '......',
  '..XX..',
  '..XX..',
]);

const MINE_ROWS = [
  '......X......',
  '......X......',
  '..X.XXXXX.X..',
  '...XXXXXXX...',
  '..XXWWXXXXX..',
  '..XXWWXXXXX..',
  'XXXXXXXXXXXXX',
  '..XXXXXXXXX..',
  '..XXXXXXXXX..',
  '...XXXXXXX...',
  '..X.XXXXX.X..',
  '......X......',
  '......X......',
];
const MINE = sprite(MINE_ROWS);
const WRONG = sprite(
  MINE_ROWS.map((row, y) =>
    [...row].map((key, x) => (Math.abs(x - y) <= 1 || Math.abs(12 - x - y) <= 1 ? 'R' : key)).join(''),
  ),
);

export type Face = 'smile' | 'oh' | 'cool' | 'dead';

const FACE_BASE = [
  '......XXXXX......',
  '....XXYYYYYXX....',
  '...XYYYYYYYYYX...',
  '..XYYYYYYYYYYYX..',
  '.XYYYYYYYYYYYYYX.',
  '.XYYYYYYYYYYYYYX.',
  'XYYYYYYYYYYYYYYYX',
  'XYYYYYYYYYYYYYYYX',
  'XYYYYYYYYYYYYYYYX',
  'XYYYYYYYYYYYYYYYX',
  'XYYYYYYYYYYYYYYYX',
  '.XYYYYYYYYYYYYYX.',
  '.XYYYYYYYYYYYYYX.',
  '..XYYYYYYYYYYYX..',
  '...XYYYYYYYYYX...',
  '....XXYYYYYXX....',
  '......XXXXX......',
];

type Span = [x: number, y: number, width: number];

const EYES: Span[] = [[5, 5, 2], [5, 6, 2], [10, 5, 2], [10, 6, 2]];
const SMILE: Span[] = [[4, 10, 1], [12, 10, 1], [5, 11, 1], [11, 11, 1], [6, 12, 5]];
const FACE_MARKS: Record<Face, Span[]> = {
  smile: [...EYES, ...SMILE],
  oh: [...EYES, [7, 9, 3], [6, 10, 1], [10, 10, 1], [6, 11, 1], [10, 11, 1], [7, 12, 3]],
  cool: [[3, 5, 11], [2, 6, 1], [4, 6, 4], [9, 6, 4], [14, 6, 1], [1, 7, 1], [4, 7, 4], [9, 7, 4], [15, 7, 1], [5, 8, 2], [10, 8, 2], ...SMILE],
  dead: [
    [4, 4, 1], [6, 4, 1], [5, 5, 1], [4, 6, 1], [6, 6, 1],
    [10, 4, 1], [12, 4, 1], [11, 5, 1], [10, 6, 1], [12, 6, 1],
    [6, 10, 5], [5, 11, 1], [11, 11, 1], [4, 12, 1], [12, 12, 1],
  ],
};

function face(marks: Span[]) {
  const grid = FACE_BASE.map((row) => [...row]);
  marks.forEach(([x, y, width]) => {
    for (let i = 0; i < width; i += 1) grid[y][x + i] = 'X';
  });
  return sprite(grid.map((row) => row.join('')));
}

const FACES: Record<Face, Sprite> = {
  smile: face(FACE_MARKS.smile),
  oh: face(FACE_MARKS.oh),
  cool: face(FACE_MARKS.cool),
  dead: face(FACE_MARKS.dead),
};

export const Digit = ({ value }: { value: number }) => (
  <Pixels art={DIGITS[value - 1]} color={DIGIT_COLORS[value - 1]} />
);
export const FlagSprite = () => <Pixels art={FLAG} />;
export const QuestionSprite = () => <Pixels art={QUESTION} />;
export const MineSprite = () => <Pixels art={MINE} />;
export const WrongFlagSprite = () => <Pixels art={WRONG} />;
export const FaceSprite = ({ face: name }: { face: Face }) => <Pixels art={FACES[name]} />;

/* Seven-segment counter. Segments run a to g: top, upper right, lower right, bottom, lower left, upper left, middle. */
const SEGMENTS = [
  '2,1 11,1 8,4 5,4',
  '12,2 12,11 9,9 9,5',
  '12,12 12,21 9,18 9,14',
  '5,19 8,19 11,22 2,22',
  '1,12 4,14 4,18 1,21',
  '1,2 4,5 4,9 1,11',
  '2,11.5 4,10 9,10 11,11.5 9,13 4,13',
];
const LIT: Record<string, string> = {
  '0': '1111110',
  '1': '0110000',
  '2': '1101101',
  '3': '1111001',
  '4': '0110011',
  '5': '1011011',
  '6': '1011111',
  '7': '1110000',
  '8': '1111111',
  '9': '1111011',
  '-': '0000001',
};

export function Led({ value, label }: { value: number; label: string }) {
  const clamped = Math.max(-99, Math.min(999, value));
  const text = clamped < 0 ? `-${String(-clamped).padStart(2, '0')}` : String(clamped).padStart(3, '0');
  return (
    <div className="mine-led" role="img" aria-label={`${label}: ${value}`}>
      <svg
        viewBox="0 0 39 23"
        style={{ width: 'calc(var(--u) * 39)', height: 'calc(var(--u) * 23)' }}
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <rect width="39" height="23" fill="#000" />
        {[...text].map((char, index) => (
          <g key={index} transform={`translate(${index * 13} 0)`}>
            {SEGMENTS.map((points, segment) => (
              <polygon key={points} points={points} fill={LIT[char][segment] === '1' ? '#ff0000' : '#3c0000'} />
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
