/* Playing cards drawn as SVG, 71 by 96, the size Windows used. */

export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export const RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

/* Each suit sits in a 16 by 16 box centred on 0,0. */
const SUIT_PATH: Record<Suit, string> = {
  hearts: 'M0 7.5C-2 4-7 1.5-7-3C-7-5.7-5.3-7-3.6-7C-1.8-7-.6-5.8 0-4C.6-5.8 1.8-7 3.6-7C5.3-7 7-5.7 7-3C7 1.5 2 4 0 7.5Z',
  diamonds: 'M0-8C1.6-5 3.8-2.4 6 0C3.8 2.4 1.6 5 0 8C-1.6 5-3.8 2.4-6 0C-3.8-2.4-1.6-5 0-8Z',
  spades: 'M0-8C1.8-4.4 7-1.6 7 2.6C7 5 5.4 6 3.9 6C2.5 6 1.3 5.3.7 4.2C.8 6 1.4 7.2 2.6 8H-2.6C-1.4 7.2-.8 6-.7 4.2C-1.3 5.3-2.5 6-3.9 6C-5.4 6-7 5-7 2.6C-7-1.6-1.8-4.4 0-8Z',
  clubs: 'M0-8A3.6 3.6 0 0 1 2.7-2A3.7 3.7 0 1 1 .8 3.6C.9 5.8 1.5 7.2 2.6 8H-2.6C-1.5 7.2-.9 5.8-.8 3.6A3.7 3.7 0 1 1-2.7-2A3.6 3.6 0 0 1 0-8Z',
};

const isRed = (suit: Suit) => suit === 'hearts' || suit === 'diamonds';
const ink = (suit: Suit) => (isRed(suit) ? '#d40000' : '#000');

function SuitMark({ suit, x, y, scale = 1, flip = false }: { suit: Suit; x: number; y: number; scale?: number; flip?: boolean }) {
  return (
    <path
      d={SUIT_PATH[suit]}
      fill={ink(suit)}
      transform={`translate(${x} ${y})${flip ? ' rotate(180)' : ''} scale(${scale})`}
    />
  );
}

const L = 22;
const C = 35.5;
const R = 49;
const PIPS: Record<number, [number, number][]> = {
  2: [[C, 17], [C, 79]],
  3: [[C, 17], [C, 48], [C, 79]],
  4: [[L, 17], [R, 17], [L, 79], [R, 79]],
  5: [[L, 17], [R, 17], [C, 48], [L, 79], [R, 79]],
  6: [[L, 17], [R, 17], [L, 48], [R, 48], [L, 79], [R, 79]],
  7: [[L, 17], [R, 17], [C, 32.5], [L, 48], [R, 48], [L, 79], [R, 79]],
  8: [[L, 17], [R, 17], [C, 32.5], [L, 48], [R, 48], [C, 63.5], [L, 79], [R, 79]],
  9: [[L, 17], [R, 17], [L, 37.7], [R, 37.7], [C, 48], [L, 58.3], [R, 58.3], [L, 79], [R, 79]],
  10: [[L, 17], [R, 17], [C, 27.4], [L, 37.7], [R, 37.7], [L, 58.3], [R, 58.3], [C, 68.6], [L, 79], [R, 79]],
};

function Corner({ rank, suit }: { rank: number; suit: Suit }) {
  return (
    <>
      <text
        x={rank === 10 ? 7.2 : 7}
        y={12}
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="700"
        fontSize="12.5"
        textLength={rank === 10 ? 11 : undefined}
        lengthAdjust="spacingAndGlyphs"
        fill={ink(suit)}
      >
        {RANKS[rank]}
      </text>
      <SuitMark suit={suit} x={7} y={19} scale={0.55} />
    </>
  );
}

const GOLD = '#ffd21f';
const SKIN = '#ffe3c8';
const RED = '#d40000';
const BLUE = '#1a2f9c';
const LINE = { stroke: '#000', strokeWidth: 0.7, strokeLinejoin: 'round' as const };

/** The top half of a face card, in a 43 by 36 box. The bottom half is the same art turned around. */
function CourtHalf({ rank, suit }: { rank: number; suit: Suit }) {
  const main = isRed(suit) ? RED : BLUE;
  const trim = isRed(suit) ? BLUE : RED;
  const hair = isRed(suit) ? '#e8b03a' : '#6b4320';
  return (
    <g {...LINE}>
      {/* Robe */}
      <path d="M21.5 21L8 25.5L1 36H42L35 25.5Z" fill={main} />
      <path d="M8 25.5L1 36H8L13 24ZM35 25.5L42 36H35L30 24Z" fill={GOLD} />
      <path d="M4 32.5H9.6M6.3 29H11.2M39 32.5H33.4M36.7 29H31.8" fill="none" stroke={trim} strokeWidth="1.4" />
      <path d="M16.5 22L14 36H29L26.5 22L21.5 27Z" fill="#fff" />
      <path d="M21.5 27L17.5 36H25.5Z" fill={trim} />
      <circle cx="21.5" cy="32.5" r="1.5" fill={GOLD} />

      {rank === 13 && (
        <>
          <path d="M14 11C11.5 15 12 21 14.5 23H28.5C31 21 31.5 15 29 11Z" fill={hair} />
          <path d="M16.5 10.5H26.5V17C26.5 20 24.5 22 21.5 22C18.5 22 16.5 20 16.5 17Z" fill={SKIN} />
          <path d="M16.5 17C16.5 22.5 19 26 21.5 26.5C24 26 26.5 22.5 26.5 17C25 18.6 23.5 17.4 21.5 17.4C19.5 17.4 18 18.6 16.5 17Z" fill={hair} />
          <path d="M13.5 10.5L12 2.5L17 6L21.5 1L26 6L31 2.5L29.5 10.5Z" fill={GOLD} />
          <path d="M13.4 8.6H29.6" stroke={trim} strokeWidth="1.5" />
          <circle cx="21.5" cy="4.6" r="1.1" fill={trim} />
          <path d="M35.2 3L36.6 1L38 3V22H35.2Z" fill="#dfe6ee" />
          <path d="M32.6 22H40.6V24H32.6Z" fill={GOLD} />
          <circle cx="36.6" cy="26.4" r="2.2" fill={SKIN} />
        </>
      )}

      {rank === 12 && (
        <>
          <path d="M14.5 9C10.5 13 10.5 22 13 26H30C32.5 22 32.5 13 28.5 9Z" fill={hair} />
          <path d="M16.8 9.5H26.2V16C26.2 19.6 24 21.8 21.5 21.8C19 21.8 16.8 19.6 16.8 16Z" fill={SKIN} />
          <path d="M16.8 13C17 10.5 19.5 9.5 21.5 9.5C23.5 9.5 26 10.5 26.2 13C27.5 11 27 8 25 7H18C16 8 15.5 11 16.8 13Z" fill={hair} />
          <path d="M15 8.2L13.6 3.4L17.6 5.2L21.5 1.8L25.4 5.2L29.4 3.4L28 8.2Z" fill={GOLD} />
          <circle cx="21.5" cy="5.6" r="1.1" fill={trim} />
          <path d="M20 19.1H23" stroke={RED} strokeWidth="1.1" />
          <path d="M36 26C35 21 35.5 17 36.5 13" fill="none" stroke="#1d7a2e" strokeWidth="1.2" />
          {[0, 72, 144, 216, 288].map((angle) => (
            <circle key={angle} cx="36.5" cy="8" r="2.1" fill={trim} strokeWidth="0.5" transform={`rotate(${angle} 36.5 10.4)`} />
          ))}
          <circle cx="36.5" cy="10.4" r="1.6" fill={GOLD} strokeWidth="0.5" />
          <circle cx="35.6" cy="26" r="2.2" fill={SKIN} />
        </>
      )}

      {rank === 11 && (
        <>
          <path d="M14.8 9C12 13 12.4 19.5 14.6 22H28.4C30.6 19.5 31 13 28.2 9Z" fill={hair} />
          <path d="M16.8 9.5H26.2V16C26.2 19.4 24 21.4 21.5 21.4C19 21.4 16.8 19.4 16.8 16Z" fill={SKIN} />
          <path d="M20.2 18.7H22.8" stroke={RED} strokeWidth="1" />
          <path d="M12.5 9.6C12.5 4.5 16 2.5 21.5 2.5C27 2.5 30.5 4.5 30.5 9.6Z" fill={main} />
          <path d="M12 7.6H31V10H12Z" fill={GOLD} />
          <path d="M28.5 5C31.5 0.6 35.5 1 37 3.6C34.5 3 32 4.4 30.5 7Z" fill={trim} />
          <path d="M6 5V30" stroke="#7a4b1c" strokeWidth="1.8" />
          <path d="M6 1L8 5.4C11 6 11.4 9.4 9.4 12C9 9.8 7.6 9.4 6 9.6L4.4 5.4Z" fill="#dfe6ee" />
          <circle cx="6.4" cy="26" r="2.2" fill={SKIN} />
        </>
      )}

      <path d="M18.4 13.2H20.2M22.8 13.2H24.6" strokeWidth="1.1" />
      <path d="M21.5 13.6L20.8 16H22" fill="none" strokeWidth="0.5" />
    </g>
  );
}

function CourtArt({ rank, suit }: { rank: number; suit: Suit }) {
  const half = (
    <>
      <CourtHalf rank={rank} suit={suit} />
      <SuitMark suit={suit} x={rank === 11 ? 36 : 6.5} y={rank === 11 ? 14 : 8} scale={0.68} />
    </>
  );
  return (
    <>
      <rect x="14" y="12" width="43" height="72" fill="#fff" stroke={BLUE} strokeWidth="0.8" />
      <g transform="translate(14 12)">{half}</g>
      <g transform="translate(57 84) rotate(180)">{half}</g>
    </>
  );
}

function AceOfSpades() {
  return (
    <>
      <SuitMark suit="spades" x={C} y={48} scale={2.5} />
      <g fill="none" stroke="#fff" strokeWidth="1">
        <path d="M35.5 37C38.5 42 45 46 45 52.5C45 56.5 41 57.5 38.5 55.5M35.5 37C32.5 42 26 46 26 52.5C26 56.5 30 57.5 32.5 55.5" />
        <path d="M35.5 45L38.5 49.5L35.5 54L32.5 49.5Z" />
      </g>
    </>
  );
}

export function CardFace({ rank, suit }: { rank: number; suit: Suit }) {
  return (
    <svg viewBox="0 0 71 96" aria-hidden="true">
      <Corner rank={rank} suit={suit} />
      <g transform="rotate(180 35.5 48)">
        <Corner rank={rank} suit={suit} />
      </g>
      {rank === 1 && suit === 'spades' && <AceOfSpades />}
      {rank === 1 && suit !== 'spades' && <SuitMark suit={suit} x={C} y={48} scale={1.25} />}
      {rank > 10 && <CourtArt rank={rank} suit={suit} />}
      {PIPS[rank]?.map(([x, y]) => <SuitMark key={`${x}-${y}`} suit={suit} x={x} y={y} scale={0.92} flip={y > 48} />)}
    </svg>
  );
}

/** Our own spider design, used as the back of every card. */
export function CardBack() {
  return (
    <svg viewBox="0 0 71 96" aria-hidden="true">
      <rect x="3" y="3" width="65" height="90" rx="2" fill="#9c1420" />
      <rect x="7" y="7" width="57" height="82" fill="#16307c" stroke="#f0c04a" strokeWidth="1" />
      <g fill="none" stroke="#6f8fd8" strokeWidth="0.7">
        <path d="M7 7L64 89M64 7L7 89M35.5 7V89M7 48H64" />
        <path d="M35.5 34L45 40L49 48L45 56L35.5 62L26 56L22 48L26 40Z" />
        <path d="M35.5 20L54 31L62 48L54 65L35.5 76L17 65L9 48L17 31Z" />
      </g>
      <g fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M32 43L23 37L20 27M31 46L19 44L13 36M31 49L19 53L14 62M32 51L24 60L22 71" />
        <path d="M39 43L48 37L51 27M40 46L52 44L58 36M40 49L52 53L57 62M39 51L47 60L49 71" />
      </g>
      <ellipse cx="35.5" cy="55" rx="7" ry="9" fill="#000" />
      <circle cx="35.5" cy="43" r="4.6" fill="#000" />
      <path d="M33 51H38L35.5 55L38 59H33L35.5 55Z" fill="#e02828" />
    </svg>
  );
}
