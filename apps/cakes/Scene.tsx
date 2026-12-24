import { memo } from 'react';

const TILE = 39.5;
const ROW = 27;
const SLANT = 18;

const FLOOR = Array.from({ length: 8 }, (_, row) =>
  Array.from({ length: 22 }, (_, column) => {
    if ((row + column) % 2) return '';
    const y = 184.5 + row * ROW;
    const x = -40 + column * TILE - row * SLANT;
    return `M${x} ${y}h${TILE}l${-SLANT} ${ROW}h${-TILE}z`;
  }).join(''),
).join('');

/** Everything in the kitchen that never moves. */
export const Kitchen = memo(function Kitchen() {
  return (
    <g>
      <defs>
        <linearGradient id="ck-wall" x1="0" y1="0" x2="1" y2=".25">
          <stop offset="0" stopColor="#b8604c" />
          <stop offset=".45" stopColor="#e88a72" />
          <stop offset="1" stopColor="#d9705c" />
        </linearGradient>
        <radialGradient id="ck-wall-light" cx=".5" cy=".75" r=".6">
          <stop offset="0" stopColor="#ffd9c2" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffd9c2" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ck-silver" x1="0" x2="1">
          <stop offset="0" stopColor="#92929a" />
          <stop offset=".3" stopColor="#ffffff" />
          <stop offset=".65" stopColor="#d3d3d9" />
          <stop offset="1" stopColor="#85858d" />
        </linearGradient>
        <radialGradient id="ck-ball" cx=".36" cy=".28" r=".8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".45" stopColor="#cfcfd5" />
          <stop offset="1" stopColor="#6c6c74" />
        </radialGradient>
        {(
          [
            ['ck-cyan', '#0f9fb4', '#6ff0fb', '#12aabf'],
            ['ck-yellow', '#c9a30a', '#fff06a', '#d8ae0c'],
            ['ck-purple', '#7a0c8a', '#d74ae6', '#8a0f9c'],
            ['ck-frame', '#4c8ea6', '#8fcbdc', '#3f7d95'],
          ] as const
        ).map(([id, a, b, c]) => (
          <linearGradient id={id} key={id} x1="0" x2="1">
            <stop offset="0" stopColor={a} />
            <stop offset=".35" stopColor={b} />
            <stop offset="1" stopColor={c} />
          </linearGradient>
        ))}
        <linearGradient id="ck-shade" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".22" />
          <stop offset=".25" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".28" />
        </linearGradient>
        <linearGradient id="ck-gloss" x1="0" y1="0" x2=".6" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".5" />
          <stop offset=".7" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ck-belt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5d5d5d" />
          <stop offset="1" stopColor="#3b3b3b" />
        </linearGradient>
        <linearGradient id="ck-panel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c3c5cc" />
          <stop offset=".35" stopColor="#f1f2f6" />
          <stop offset="1" stopColor="#d5d7de" />
        </linearGradient>
        <linearGradient id="ck-key" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ecd3fb" />
          <stop offset="1" stopColor="#bf92e2" />
        </linearGradient>
        <linearGradient id="ck-gauge" x1="0" x2="1">
          <stop offset="0" stopColor="#fbe39a" />
          <stop offset=".5" stopColor="#f08a4a" />
          <stop offset="1" stopColor="#d21c1c" />
        </linearGradient>
        <radialGradient id="ck-red" cx=".38" cy=".3">
          <stop offset="0" stopColor="#ff7a74" />
          <stop offset=".5" stopColor="#cf1420" />
          <stop offset="1" stopColor="#7c0610" />
        </radialGradient>
        <radialGradient id="ck-green" cx=".5" cy=".2" r=".9">
          <stop offset="0" stopColor="#b6ff9c" />
          <stop offset=".45" stopColor="#3ccf34" />
          <stop offset="1" stopColor="#128016" />
        </radialGradient>
        <clipPath id="ck-drum">
          <path d="M-20 34h40v44h-40z" />
        </clipPath>
        <clipPath id="ck-belt-clip">
          <path d="M0 174H545L526 219H0z" />
        </clipPath>
      </defs>

      {/* Back wall */}
      <rect width="633" height="230" fill="#7c2620" />
      <path d="M88 0H537V178H88z" fill="url(#ck-wall)" />
      <path d="M88 0H537V178H88z" fill="url(#ck-wall-light)" />
      <path d="M537 0h20v182h-20z" fill="#a8443a" />
      <path d="M537 0v178" stroke="#f0a898" strokeWidth="1.200" />
      <g fill="none" stroke="#d9564e" strokeWidth="2.600" opacity=".3">
        <circle cx="327" cy="88" r="74" />
        <path d="M282 72q45-18 90 0v24q-6 8-11 0-6-8-11 2-6 10-12 0-6-8-12 0-6 10-12 0-6-10-11-2-6 8-11 0-5-6-10 0zM276 100v38q51 18 102 0v-38M276 120q7 10 13 0 7-6 13 4 6 8 12-2 7-6 13 2 7 8 13-2 6-8 12 2 7 8 13-2 6-6 13-2" />
        <circle cx="280" cy="138" r="12" />
        <circle cx="376" cy="133" r="12" />
      </g>

      {/* Floor */}
      <path d="M0 228H633V389H0zM527 184H633V389H527z" fill="#dfe6f1" />
      <path d={FLOOR} fill="#07080b" clipPath="url(#ck-floor)" />
      <clipPath id="ck-floor">
        <path d="M0 300H527V205H633V389H0z" />
      </clipPath>

      {/* Belt that carries finished cakes away */}
      <path d="M633 56L553 186H606L633 205z" fill="#4c4c4c" />
      <path d="M633 56L553 186" stroke="#7a7a7a" strokeWidth="2.400" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${612 - i * 23} ${90 + i * 38}L633 ${98 + i * 38}`} stroke="#2a2a2a" strokeWidth="2" />
      ))}

      {/* Chute that feeds the belt */}
      <path d="M0 112H88V172H0z" fill="#4e4e4e" />
      <path d="M0 112H88L84 128H4zM0 160H88V172H0z" fill="#3a3a3a" />
      <path d="M18 112L4 160M78 112L80 160" stroke="#666" strokeWidth="1.200" />
      <circle cx="80" cy="163" r="7" fill="#1c1c1c" stroke="#777" strokeWidth="1.500" />
      <circle cx="80" cy="163" r="2.400" fill="#aaa" />
    </g>
  );
});

/** Silver cabinets under the belt, the cable, and the pad that holds the arrows. */
export const Cabinets = memo(function Cabinets() {
  const edges = [0, 54, 132, 211, 291, 370, 449, 527];
  return (
    <g>
      <path d="M0 219H527V230H0z" fill="#6f7178" />
      {edges.slice(1).map((right, i) => {
        const left = edges[i];
        return (
          <g key={left}>
            <path d={`M${left + 1} 226H${right - 1}V313q0 6-7 6H${left + 8}q-7 0-7-6z`} fill="url(#ck-panel)" stroke="#8d9099" strokeWidth="1" />
            <path d={`M${left + 3} 228V312`} stroke="#fff" strokeWidth="1.600" />
          </g>
        );
      })}
      <path d="M20 304c4 14 20 14 22 24 2 9-14 11-12 18 1 5 8 4 14 4l90 2" fill="none" stroke="#0b0b0c" strokeWidth="9" strokeLinecap="round" />
      <path d="M20 303c4 13 19 14 21 24" fill="none" stroke="#5a5a5e" strokeWidth="1.800" />
      <path d="M134 336H262q5 0 3 5l-14 40q-2 6-8 6H121q-6 0-4-6l12-40q2-5 5-5z" fill="#f4f5f8" stroke="#b9bcc6" strokeWidth="1.200" />
      <path d="M118 380h134" stroke="#c6c9d2" strokeWidth="4" />
    </g>
  );
});

/** The little green village: leaves the game, like the one in Purble Place. */
export function Village() {
  return (
    <g strokeLinejoin="round">
      <path d="M0 8Q4 34 40 34q26 0 34-14-20 6-44 3Q10 20 0 8z" fill="#2fc42a" stroke="#0e7412" strokeWidth="1" />
      <path d="M12 24V8q8-9 16 0v16z" fill="#f6dccb" stroke="#a77c66" strokeWidth=".8" />
      <path d="M10 10Q20-6 30 10z" fill="#e67fa8" stroke="#9a3c62" strokeWidth=".8" />
      <path d="M17 24v-8q3-4 6 0v8z" fill="#d8702a" />
      <path d="M32 27V14h18v13z" fill="#c04ad0" stroke="#6b1378" strokeWidth=".8" />
      <path d="M30 14q11-12 22 0z" fill="#ffd3ea" stroke="#9a3c8c" strokeWidth=".8" />
      <rect x="38" y="18" width="6" height="9" fill="#5a1a68" />
      <path d="M53 26V6h17v20z" fill="#b9c8f6" stroke="#4c5ca6" strokeWidth=".8" />
      <path d="M51 7h21l-4-5H55z" fill="#5fb4ea" stroke="#2c6a9c" strokeWidth=".8" />
      <circle cx="61.500" cy="16" r="4.500" fill="#eef4ff" stroke="#4c5ca6" strokeWidth=".9" />
    </g>
  );
}
