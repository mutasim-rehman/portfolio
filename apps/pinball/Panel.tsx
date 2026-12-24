import { useMemo, type CSSProperties } from 'react';

/** The framed picture beside the table. Our own drawing of a cadet in a silver space car. */
export function SpaceCadetArt() {
  const stars = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        x: (i * 83.7) % 340,
        y: (i * i * 7.3 + i * 31) % 262,
        r: i % 9 === 0 ? 1.3 : 0.6,
        color: ['#fff', '#fff', '#8fb4ff', '#7dffd2', '#ffd28a'][i % 5],
      })),
    [],
  );
  const letters = (word: string, style: { x: number; y: number; size: number; step: number; rise: number; shrink: number; tilt: number }) =>
    [...word].map((letter, i) => (
      <text
        key={i}
        transform={`translate(${style.x + i * style.step - (i * i * style.shrink * 3) / 2} ${style.y - i * style.rise}) rotate(${style.tilt})`}
        fontSize={style.size - i * style.shrink * 6}
      >
        {letter}
      </text>
    ));
  return (
    <svg viewBox="0 0 340 262" role="img" aria-label="3D Pinball Space Cadet">
      <defs>
        <linearGradient id="pin-letters" x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor="#c9b4ee" />
          <stop offset=".45" stopColor="#d9c8f8" />
          <stop offset=".5" stopColor="#8f74cc" />
          <stop offset="1" stopColor="#6a4fb4" />
        </linearGradient>
        <linearGradient id="pin-silver" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3f4f6" />
          <stop offset=".5" stopColor="#a9adb6" />
          <stop offset="1" stopColor="#565a66" />
        </linearGradient>
        <radialGradient id="pin-planet" cx=".35" cy=".3">
          <stop offset="0" stopColor="#8ea84a" />
          <stop offset=".6" stopColor="#4a6420" />
          <stop offset="1" stopColor="#151d08" />
        </radialGradient>
        <radialGradient id="pin-dome" cx=".4" cy=".25">
          <stop offset="0" stopColor="#fff" stopOpacity=".6" />
          <stop offset="1" stopColor="#5b7cf0" stopOpacity=".22" />
        </radialGradient>
      </defs>
      <rect width="340" height="262" fill="#030309" />
      {stars.map((star, i) => (
        <circle key={i} cx={star.x} cy={star.y} r={star.r} fill={star.color} />
      ))}
      <circle cx="42" cy="212" r="32" fill="url(#pin-planet)" />
      <path d="M14 200q14-7 27 1t30-3M12 216q18 7 32 0t28 4M22 234q16-6 36 1" fill="none" stroke="#24330c" strokeWidth="3" opacity=".7" />

      <g fontFamily="Arial Black, Arial, sans-serif" fontWeight="900">
        <text x="104" y="32" fontSize="24" fill="#5d7bf0" stroke="#1b2a80" strokeWidth=".6" transform="rotate(-4 104 32)">
          3D Pinball
        </text>
        <g fill="url(#pin-letters)" stroke="#2a1a5c" strokeWidth=".8">
          {letters('Space', { x: 12, y: 132, size: 88, step: 42, rise: 9, shrink: 1.5, tilt: -11 })}
          {letters('Cadet', { x: 205, y: 84, size: 48, step: 27, rise: 7, shrink: 0.5, tilt: -14 })}
        </g>
      </g>

      {/* Space car */}
      <g transform="translate(34 42) scale(.86)">
      <g stroke="#23252e" strokeWidth="1.6" strokeLinejoin="round">
        <path d="M306 176l26-9-9 10 13 3-14 5 7 9-22-8z" fill="#ff8a1c" stroke="#b33a08" />
        <path d="M302 178l16-3-6 5 7 4-15 1z" fill="#ffe45c" stroke="none" />
        <path d="M108 206c4-22 26-34 54-40l118-20c22-2 34 10 32 28-2 22-20 38-48 46l-94 20c-38 6-66-8-62-34z" fill="url(#pin-silver)" />
        <path d="M168 168c22-14 82-26 108-18 8 6-4 22-32 32-32 11-68 10-76-14z" fill="#3c4418" />
        <path d="M176 170c20-11 70-21 92-15-2 8-14 17-34 23-26 7-52 5-58-8z" fill="#7c8a2c" stroke="none" />
        <ellipse cx="136" cy="212" rx="25" ry="21" fill="url(#pin-silver)" />
        <ellipse cx="133" cy="209" rx="11" ry="8" fill="#eef0f4" stroke="none" />
        <ellipse cx="196" cy="222" rx="23" ry="20" fill="url(#pin-silver)" />
        <ellipse cx="193" cy="218" rx="10" ry="7" fill="#eef0f4" stroke="none" />
        <path d="M118 188q34-22 80-24" fill="none" stroke="#fff" strokeWidth="2.4" opacity=".8" />
        <path d="M250 200q28-6 46-26" fill="none" stroke="#6b6f7b" strokeWidth="2" />
        <g transform="rotate(12 156 236)">
          <rect x="142" y="229" width="30" height="13" fill="#f4f1e6" />
          <text x="157" y="239" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="Arial, sans-serif" fill="#c01c1c" stroke="none">
            2004
          </text>
        </g>
      </g>

      {/* The cadet */}
      <g stroke="#1c1426" strokeWidth="1.4" strokeLinejoin="round">
        <path d="M200 170c0-20 10-30 26-30s30 10 32 24l-8 12c-18 8-40 6-50-6z" fill="#7b3bb4" />
        <path d="M204 160c-10 4-20 6-28 4l2-8c8 2 16 0 22-5z" fill="#6a2fa0" />
        <path d="M170 168l10-14M172 158q10-10 14 2" fill="none" stroke="#15151b" strokeWidth="3" />
        <path d="M244 158l12-10 8 6-10 14z" fill="#6a2fa0" />
        <path d="M256 150c-3-6 0-12 3-13l2 6c5-2 9 0 9 4s-3 8-8 8z" fill="#f0b48c" />
        <path d="M208 112c0-12 8-18 19-18s19 7 19 19c0 14-8 25-19 25s-19-11-19-26z" fill="#f4bd96" />
        <path d="M204 116c-4-18 8-30 24-30s28 12 22 32l-6-2c0-10-6-15-17-15s-17 5-17 15z" fill="#3b8fd0" />
        <path d="M226 86v15M213 91l5 11M240 91l-5 11" fill="none" stroke="#1d5c92" strokeWidth="2" />
        <ellipse cx="220" cy="113" rx="5" ry="6" fill="#fff" />
        <ellipse cx="233" cy="113" rx="5" ry="6" fill="#fff" />
        <circle cx="221.500" cy="114" r="1.900" fill="#111" stroke="none" />
        <circle cx="231.500" cy="114" r="1.900" fill="#111" stroke="none" />
        <path d="M225 116q-4 8 3 8" fill="#eaa67c" strokeWidth="1.1" />
        <path d="M215 126q12 9 24-1-4 11-12 11t-12-10z" fill="#fff" />
      </g>
      <path d="M160 162c-4-46 26-86 68-86s66 34 58 72c-34-6-92 2-126 14z" fill="url(#pin-dome)" stroke="#8ea6ff" strokeWidth="1.6" />
      <path d="M178 126q10-28 34-38" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".75" />
      </g>
    </svg>
  );
}

/** The blue dot-matrix digit in the BALL box. */
const DOTS: Record<number, string> = {
  1: '00100011000010000100001000010001110',
  2: '01110100010000100110010001000011111',
  3: '01110100010000100110000011000101110',
};

export function DotDigit({ value }: { value: number }) {
  return (
    <svg className="pin-digit" viewBox="0 0 5 7" role="img" aria-label={String(value)} style={{ '--on': '#6f86ff' } as CSSProperties}>
      {[...(DOTS[value] ?? DOTS[3])].map((bit, i) => (
        <circle key={i} cx={(i % 5) + 0.5} cy={Math.floor(i / 5) + 0.5} r=".42" fill={bit === '1' ? 'var(--on)' : '#16163a'} />
      ))}
    </svg>
  );
}
