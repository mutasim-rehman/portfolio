import { useEffect, useMemo, useRef, useState } from 'react';

const SHAPES = ['Round', 'Square', 'Heart'] as const;
const BATTERS = ['Vanilla', 'Chocolate', 'Strawberry'] as const;
const ICINGS = ['White', 'Pink', 'Cocoa'] as const;
const TOPS = ['Cherry', 'Sprinkles', 'None'] as const;

interface Cake {
  shape: (typeof SHAPES)[number];
  batter: (typeof BATTERS)[number];
  icing: (typeof ICINGS)[number];
  top: (typeof TOPS)[number];
}

function randomCake(): Cake {
  const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
  return { shape: pick(SHAPES), batter: pick(BATTERS), icing: pick(ICINGS), top: pick(TOPS) };
}

export function ComfyCakes() {
  const [order, setOrder] = useState(randomCake);
  const [cake, setCake] = useState<Partial<Cake>>({});
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('Build the cake before it reaches the end of the belt.');
  const expired = useRef(false);

  const ready = Boolean(cake.shape && cake.batter && cake.icing && cake.top);
  const label = useMemo(
    () => `${order.shape} pan, ${order.batter} batter, ${order.icing} icing, ${order.top === 'None' ? 'no topping' : order.top}`,
    [order],
  );

  useEffect(() => {
    if (lives <= 0) return;
    const timer = window.setInterval(() => {
      setProgress((value) => {
        if (value >= 100) return 100;
        return value + 1.4;
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [lives, order]);

  useEffect(() => {
    if (progress < 100 || lives <= 0 || expired.current) return;
    expired.current = true;
    setLives((value) => value - 1);
    setMessage('The cake left the belt unfinished.');
    setCake({});
    setOrder(randomCake());
    setProgress(0);
  }, [progress, lives]);

  useEffect(() => {
    if (progress < 100) expired.current = false;
  }, [progress]);

  const serve = () => {
    if (!ready || lives <= 0) return;
    const match =
      cake.shape === order.shape && cake.batter === order.batter && cake.icing === order.icing && cake.top === order.top;
    if (match) {
      setScore((value) => value + 100 + Math.round((100 - progress) * 2));
      setMessage('Order matched. Next cake!');
      setOrder(randomCake());
      setCake({});
      setProgress(0);
      expired.current = false;
    } else {
      setLives((value) => value - 1);
      setMessage('That cake did not match the ticket.');
      setCake({});
      setProgress(0);
      expired.current = false;
    }
  };

  const reset = () => {
    setOrder(randomCake());
    setCake({});
    setScore(0);
    setLives(3);
    setProgress(0);
    expired.current = false;
    setMessage('New shift.');
  };

  return (
    <div className="cake-app">
      <div className="cake-hud">
        <strong>Purble Place — Comfy Cakes</strong>
        <span>Score {score}</span>
        <span>Lives {Math.max(lives, 0)}</span>
      </div>
      <div className="cake-ticket">
        <div>Order ticket</div>
        <p>{label}</p>
      </div>
      <div className="cake-timer" aria-hidden="true">
        <i style={{ width: `${Math.min(progress, 100)}%` }} />
      </div>
      <div className="cake-belt">
        <div className="cake-rider" style={{ left: `${6 + progress * 0.7}%` }}>
          <CakePreview cake={cake} />
        </div>
      </div>
      <div className="cake-stations">
        <span>Pan</span>
        <span>Batter</span>
        <span>Icing</span>
        <span>Topping</span>
      </div>
      <Choice label="Pan" options={SHAPES} value={cake.shape} onPick={(shape) => setCake((prev) => ({ ...prev, shape }))} />
      <Choice label="Batter" options={BATTERS} value={cake.batter} onPick={(batter) => setCake((prev) => ({ ...prev, batter }))} />
      <Choice label="Icing" options={ICINGS} value={cake.icing} onPick={(icing) => setCake((prev) => ({ ...prev, icing }))} />
      <Choice label="Topping" options={TOPS} value={cake.top} onPick={(top) => setCake((prev) => ({ ...prev, top }))} />
      <div className="cake-actions">
        <button onClick={serve} disabled={!ready || lives <= 0}>
          Send cake
        </button>
        <button onClick={reset}>New shift</button>
      </div>
      <p>{lives <= 0 ? 'Shift over. Start a new shift.' : message}</p>
    </div>
  );
}

function Choice<T extends string>({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: readonly T[];
  value?: T;
  onPick: (value: T) => void;
}) {
  return (
    <div className="cake-choice">
      <span>{label}</span>
      {options.map((option) => (
        <button key={option} className={value === option ? 'active' : ''} onClick={() => onPick(option)}>
          {option}
        </button>
      ))}
    </div>
  );
}

function CakePreview({ cake }: { cake: Partial<Cake> }) {
  const batterColor =
    cake.batter === 'Chocolate' ? '#6b3a22' : cake.batter === 'Strawberry' ? '#e7a0b4' : '#f3e0b5';
  const icingColor = cake.icing === 'Pink' ? '#f4a6c8' : cake.icing === 'Cocoa' ? '#5a3424' : '#fffaf2';
  return (
    <div>
      <div className={`cake-preview shape-${(cake.shape ?? 'Round').toLowerCase()}`} style={{ background: batterColor }}>
        {!cake.icing && <div className="cake-batter">{cake.batter ?? 'Pan'}</div>}
        {cake.icing && <div className="cake-icing" style={{ background: icingColor }} />}
        {cake.top && cake.top !== 'None' && <div className="cake-top">{cake.top === 'Cherry' ? '●' : '✦'}</div>}
      </div>
      <div className="cake-caption">
        {[cake.shape, cake.batter, cake.icing, cake.top === 'None' ? 'no topping' : cake.top].filter(Boolean).join(' · ') || 'Empty pan'}
      </div>
    </div>
  );
}
