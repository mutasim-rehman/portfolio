import { memo } from 'react';
import { TopperArt } from './CakeArt';

const PURPLE = '#b216c4';

function Studs({ y, width, count = 5, r = 2.2 }: { y: number; width: number; count?: number; r?: number }) {
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const t = (i / (count - 1)) * 2 - 1;
        return <circle key={i} cx={t * width} cy={y + (1 - t * t) * 4} r={r} fill={PURPLE} stroke="#6d0a7a" strokeWidth=".5" />;
      })}
    </g>
  );
}

function Tube({ d, color = '#d8182a' }: { d: string; color?: string }) {
  return (
    <g fill="none">
      <path d={d} stroke="#8b8b92" strokeWidth="8.500" />
      <path d={d} stroke="#fff" strokeWidth="7.200" />
      <path d={d} stroke={color} strokeWidth="7.200" strokeDasharray="5 5" />
      <path d={d} stroke="#fff" strokeWidth="1.400" opacity=".5" transform="translate(-1.800 0)" />
    </g>
  );
}

function PanTower() {
  return (
    <g strokeLinejoin="round">
      <path d="M-9-6h18l5 11q-14 8-28 0z" fill="url(#ck-silver)" stroke="#77777f" strokeWidth=".8" />
      <path d="M-7 10h14l8 16-9 9H-6l-9-9z" fill="url(#ck-cyan)" stroke="#0a7f90" strokeWidth=".8" />
      <path d="M-15 26q15 7 30 0" fill="none" stroke="#c4fbff" strokeWidth="1.200" />
      <path d="M-7 35H7l10 10-9 9H-8l-9-9z" fill="url(#ck-yellow)" stroke="#a78404" strokeWidth=".8" />
      <path d="M-17 45q17 7 34 0" fill="none" stroke="#fff6a8" strokeWidth="1.200" />
      <path d="M-14 84h28l5 12h-38z" fill="url(#ck-cyan)" stroke="#0a7f90" strokeWidth=".8" />
      <ellipse cy="67" rx="25" ry="20" fill="url(#ck-ball)" stroke="#77777f" strokeWidth=".8" />
      <path d="M-22 76q22 13 44 0l-4 6q-18 9-36 0z" fill="#efd21c" />
      <Studs y={66} width={24} count={6} r={2.8} />
      <path d="M-18 93q18 7 36 0l3 8q-21 9-42 0z" fill="url(#ck-silver)" stroke="#77777f" strokeWidth=".8" />
      <Studs y={98} width={18} count={6} />
    </g>
  );
}

function Bowl({ x, y, r, batter, dark }: { x: number; y: number; r: number; batter: string; dark: string }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <path d={`M${-r} 0Q${-r + 2} ${r * 1.05} ${-r * 0.35} ${r * 1.1}H${r * 0.35}Q${r - 2} ${r * 1.05} ${r} 0z`} fill="url(#ck-silver)" stroke="#82828a" strokeWidth=".8" />
      <ellipse rx={r} ry={r * 0.36} fill="#f1f1f4" stroke="#8b8b93" strokeWidth=".8" />
      <ellipse cy="1" rx={r * 0.88} ry={r * 0.27} fill={batter} stroke={dark} strokeWidth=".6" />
      <path d={`M${-r * 0.5} 1q${r * 0.5} ${r * 0.24} ${r} 0`} fill="none" stroke="#fff" strokeWidth="1" opacity=".45" />
      <g fill="none" stroke="#77777f" strokeWidth=".9">
        <path d={`M-6 1Q-5-13 0-15 5-13 6 1M-2.500 2Q-2-12 0-15 2-12 2.500 2`} />
        <path d="M0-15v-6" strokeWidth="1.800" />
      </g>
    </g>
  );
}

function BatterBowls() {
  return (
    <g strokeLinejoin="round">
      <path d="M-20-6h40l-4 12q-16 7-32 0z" fill="url(#ck-yellow)" stroke="#a78404" strokeWidth=".8" />
      <path d="M-24 8q24-10 48 0l2 10q-26 14-52 0z" fill="url(#ck-silver)" stroke="#82828a" strokeWidth=".8" />
      <Studs y={16} width={20} count={3} r={2.8} />
      <path d="M-29 50h12l5 20h24l5-20h12q-4 20-13 24l-4 19H-12l-4-19q-9-4-13-24z" fill="url(#ck-cyan)" stroke="#0a7f90" strokeWidth=".8" />
      <Bowl x={-26} y={34} r={22} batter="#d428d8" dark="#8a0f90" />
      <Bowl x={26} y={34} r={22} batter="#f0cf2c" dark="#a88408" />
      <Bowl x={0} y={48} r={23} batter="#6b3a1c" dark="#3c1d08" />
    </g>
  );
}

function FillingBall() {
  return (
    <g strokeLinejoin="round">
      <Tube d="M-13 46Q-14 20 2-8" />
      <Tube d="M14 46Q18 20 21-8" color="#1fae52" />
      <Tube d="M1 50Q10 26 6 10 2-2 4-8" color="#8a22cc" />
      <path d="M-8 88H8v24q-8 4-16 0z" fill="url(#ck-purple)" stroke="#5c0768" strokeWidth=".8" />
      <path d="M-8 111q8 4 16 0" fill="none" stroke="#38c4e0" strokeWidth="2.400" />
      <path d="M0 95c-20-2-31-14-30-28 1-13 12-20 21-18 6 1 9 4 9 4s3-3 9-4c9-2 20 5 21 18 1 14-10 26-30 28z" fill="url(#ck-ball)" stroke="#77777f" strokeWidth=".8" />
      {[[-14, 47], [1, 52], [14, 47]].map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y} rx="6.500" ry="4" fill="url(#ck-purple)" stroke="#5c0768" strokeWidth=".7" />
      ))}
      <Studs y={74} width={21} count={3} r={2.8} />
      <circle cx="-28" cy="69" r="2" fill={PURPLE} />
      <circle cx="28" cy="69" r="2" fill={PURPLE} />
    </g>
  );
}

function PipingBag({ x, y, scale, stripe }: { x: number; y: number; scale: number; stripe: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-3.500 62h7l-1 12h-5z" fill="url(#ck-cyan)" stroke="#0a7f90" strokeWidth=".7" />
      {[6, 5, 4, 3, 2, 1, 0].map((i) => {
        const rx = 27 - i * 3.4;
        const cy = 6 + i * 9;
        return (
          <g key={i}>
            <ellipse cy={cy} rx={rx} ry={7.2 - i * 0.35} fill="url(#ck-silver)" stroke="#a5a5ae" strokeWidth=".7" />
            {[-0.75, 0.05].map((t) => (
              <path
                key={t}
                d={`M${rx * (t + i * 0.055)} ${cy - 3}q${rx * 0.16} 6 ${rx * 0.36} 8.500l${rx * 0.26}-1.500q${-rx * 0.26}-4 ${-rx * 0.34}-9z`}
                fill={stripe}
              />
            ))}
          </g>
        );
      })}
      <ellipse cy="2" rx="27" ry="7" fill="#fbfbfd" stroke="#a5a5ae" strokeWidth=".7" />
      <ellipse cy="-1" rx="9.500" ry="5" fill="url(#ck-purple)" stroke="#5c0768" strokeWidth=".7" />
    </g>
  );
}

function IcingBags() {
  return (
    <g>
      <Tube d="M-21 14V-8" />
      <Tube d="M22 14V-8" />
      <PipingBag x={-21} y={18} scale={0.8} stripe="#ecc81f" />
      <PipingBag x={22} y={18} scale={0.8} stripe="#7a4520" />
      <Tube d="M0 24V-8" />
      <PipingBag x={0} y={26} scale={1.04} stripe="#c23ed2" />
    </g>
  );
}

function Jar({ x, y, value }: { x: number; y: number; value: 'sweets' | 'smiley' | 'clover' }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <path d="M-13 10q13 6 26 0l-3 26q-10 5-20 0z" fill="url(#ck-silver)" stroke="#9a9aa2" strokeWidth=".7" />
      <path d="M-16-12Q-22 8-10 14q10 4 20 0Q22 8 16-12z" fill="#fff" fillOpacity=".55" />
      {[[-8, 6], [8, 6], [0, 9], [-9, -3], [9, -3], [0, 0]].map(([tx, ty]) => (
        <g key={`${tx},${ty}`} transform={`translate(${tx} ${ty}) scale(.62)`}>
          <TopperArt value={value} />
        </g>
      ))}
      <path d="M-16-12Q-22 8-10 14q10 4 20 0Q22 8 16-12" fill="#cfe6ff" fillOpacity=".2" stroke={PURPLE} strokeWidth="1.400" />
      <ellipse cy="-12" rx="16" ry="4.500" fill="#e9d6f6" fillOpacity=".6" stroke={PURPLE} strokeWidth="1.600" />
      <path d="M-13-5q-2 8 2 13" fill="none" stroke="#fff" strokeWidth="1.800" strokeLinecap="round" />
    </g>
  );
}

function TopperJars() {
  return (
    <g>
      <path d="M-28 80q28 14 56 0-4 20-18 23l-2 8q-8 3-16 0l-2-8Q-24 100-28 80z" fill="url(#ck-purple)" stroke="#5c0768" strokeWidth=".8" />
      <path d="M-8 110q8 3.500 16 0" fill="none" stroke="#38a4d0" strokeWidth="2.200" />
      <Jar x={-23} y={46} value="sweets" />
      <Jar x={23} y={46} value="clover" />
      <Tube d="M0 44V-8" />
      <Jar x={0} y={54} value="smiley" />
    </g>
  );
}

function SugarDrum() {
  return (
    <g strokeLinejoin="round">
      <Tube d="M-12 26Q-24 8-20-8" />
      <Tube d="M12 26Q24 8 18-8" />
      <Tube d="M0 22Q-6 8-2-8" />
      <path d="M-20 34h40v44h-40z" fill="#f3d92c" />
      <g clipPath="url(#ck-drum)" stroke="#c81ec0" strokeWidth="9">
        <path d="M-30 58L14 24M-30 86L30 40M-14 92L34 56" />
      </g>
      <path d="M-20 34h40v44h-40z" fill="url(#ck-shade)" />
      <path d="M-23 24q23-13 46 0v10q-23 9-46 0z" fill="url(#ck-silver)" stroke="#82828a" strokeWidth=".8" />
      <Studs y={29} width={20} count={3} r={2.8} />
      <path d="M-23 73q23 9 46 0v8q-23 10-46 0z" fill="url(#ck-silver)" stroke="#82828a" strokeWidth=".8" />
      <Studs y={77} width={20} count={3} r={2.600} />
      <g transform="translate(7 93) rotate(14)">
        <path d="M-8-7H8L6 8H-6z" fill="url(#ck-silver)" stroke="#5c5c64" strokeWidth=".8" />
        <ellipse cy="-7" rx="8" ry="2.600" fill="#8b8b93" stroke="#5c5c64" strokeWidth=".6" />
        <path d="M7-1l11-1" stroke="#25252a" strokeWidth="2.600" strokeLinecap="round" />
      </g>
    </g>
  );
}

const MACHINES = [PanTower, BatterBowls, FillingBall, IcingBags, TopperJars, SugarDrum];

/** The six machines hanging over the belt. */
export const Machines = memo(function Machines({ at }: { at: (station: number) => number }) {
  return (
    <g>
      {MACHINES.map((Machine, i) => (
        <g key={i} transform={`translate(${at(i)} 0)`}>
          <Machine />
        </g>
      ))}
    </g>
  );
});
