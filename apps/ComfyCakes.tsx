import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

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

const SHAPE_ICON: Record<(typeof SHAPES)[number], string> = {
  Round: '●',
  Square: '■',
  Heart: '♥',
};
const BATTER_COLOR: Record<(typeof BATTERS)[number], string> = {
  Vanilla: '#f6e2a8',
  Chocolate: '#6b3a22',
  Strawberry: '#f0a0b8',
};
const ICING_COLOR: Record<(typeof ICINGS)[number], string> = {
  White: '#fffaf2',
  Pink: '#f4a6c8',
  Cocoa: '#5a3424',
};

function randomCake(): Cake {
  const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
  return { shape: pick(SHAPES), batter: pick(BATTERS), icing: pick(ICINGS), top: pick(TOPS) };
}

export function ComfyCakes() {
  const [order, setOrder] = useState(randomCake);
  const [cake, setCake] = useState<Partial<Cake>>({});
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [progress, setProgress] = useState(8);
  const [message, setMessage] = useState('Match the cake on the order monitor.');
  const [drop, setDrop] = useState<string | null>(null);
  const expired = useRef(false);

  const ready = Boolean(cake.shape && cake.batter && cake.icing && cake.top);
  const label = useMemo(
    () =>
      `${order.shape} pan, ${order.batter} batter, ${order.icing} icing, ${order.top === 'None' ? 'no topping' : order.top}`,
    [order],
  );

  useEffect(() => {
    if (lives <= 0) return;
    const timer = window.setInterval(() => {
      setProgress((value) => Math.min(100, value + 1.1));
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
    setProgress(8);
  }, [progress, lives]);

  useEffect(() => {
    if (progress < 100) expired.current = false;
  }, [progress]);

  const flash = (key: string) => {
    setDrop(key);
    window.setTimeout(() => setDrop((current) => (current === key ? null : current)), 420);
  };

  const serve = () => {
    if (!ready || lives <= 0) return;
    const match =
      cake.shape === order.shape && cake.batter === order.batter && cake.icing === order.icing && cake.top === order.top;
    if (match) {
      setScore((value) => value + 100 + Math.round((100 - progress) * 2));
      setMessage('Order matched. Next cake!');
      setOrder(randomCake());
      setCake({});
      setProgress(8);
      expired.current = false;
    } else {
      setLives((value) => value - 1);
      setMessage('That cake did not match the ticket.');
      setCake({});
      setProgress(8);
      expired.current = false;
    }
  };

  const trash = () => {
    if (lives <= 0) return;
    setCake({});
    setMessage('Cake scrapped. Build it again.');
  };

  const reset = () => {
    setOrder(randomCake());
    setCake({});
    setScore(0);
    setLives(3);
    setProgress(8);
    expired.current = false;
    setMessage('New shift.');
  };

  return (
    <div className="cake-app">
      <div className="cake-factory">
        <div className="cake-wall">
          <div className="cake-monitor" aria-label={`Order: ${label}`}>
            <CakePreview cake={order} compact />
          </div>
          <div className="cake-emblem" aria-hidden="true" />
          <div className="cake-hang">
            <Dispenser kind="batter" active={drop === 'batter'} colors={['#f6e2a8', '#6b3a22', '#f0a0b8']} />
            <Dispenser kind="icing" active={drop === 'icing'} colors={['#fffaf2', '#f4a6c8', '#5a3424']} />
            <Dispenser kind="top" active={drop === 'top'} colors={['#d0122d', '#f2c14e', '#7ad0ff']} />
          </div>
          <div className="cake-truck" aria-hidden="true">
            <span />
          </div>
        </div>
        <div className="cake-belt">
          <div className="cake-rider" style={{ left: `${4 + progress * 0.72}%` }}>
            <CakePreview cake={cake} />
          </div>
        </div>
        <div className="cake-stations">
          <Station
            title="Pan"
            options={SHAPES}
            value={cake.shape}
            render={(option) => SHAPE_ICON[option]}
            onPick={(shape) => {
              setCake((prev) => ({ ...prev, shape }));
              flash('pan');
            }}
          />
          <Station
            title="Batter"
            options={BATTERS}
            value={cake.batter}
            render={(option) => <i style={{ background: BATTER_COLOR[option] }} />}
            onPick={(batter) => {
              setCake((prev) => ({ ...prev, batter }));
              flash('batter');
            }}
          />
          <Station
            title="Icing"
            options={ICINGS}
            value={cake.icing}
            render={(option) => <i style={{ background: ICING_COLOR[option] }} />}
            onPick={(icing) => {
              setCake((prev) => ({ ...prev, icing }));
              flash('icing');
            }}
          />
          <Station
            title="Topping"
            options={TOPS}
            value={cake.top}
            render={(option) => (option === 'Cherry' ? '🍒' : option === 'Sprinkles' ? '✦' : '–')}
            onPick={(top) => {
              setCake((prev) => ({ ...prev, top }));
              flash('top');
            }}
          />
        </div>
        <div className="cake-floor">
          <div className="cake-pads">
            <button className="cake-pad green" onClick={serve} disabled={!ready || lives <= 0} aria-label="Send cake">
              <span />
            </button>
            <button className="cake-pad pink" onClick={reset} aria-label="New shift">
              <span />
            </button>
          </div>
          <div className="cake-readout">
            <strong>Score {score}</strong>
            <span>Lives {Math.max(lives, 0)}</span>
            <em>{lives <= 0 ? 'Shift over. Press the pink button for a new shift.' : message}</em>
          </div>
          <button className="cake-bin" onClick={trash} aria-label="Throw cake away" />
        </div>
      </div>
    </div>
  );
}

function Station<T extends string>({
  title,
  options,
  value,
  render,
  onPick,
}: {
  title: string;
  options: readonly T[];
  value?: T;
  render: (option: T) => ReactNode;
  onPick: (value: T) => void;
}) {
  return (
    <div className="cake-station">
      <div className="cake-station-title">{title}</div>
      {options.map((option) => (
        <button
          key={option}
          className={value === option ? 'active' : ''}
          onClick={() => onPick(option)}
          aria-label={`${title}: ${option}`}
          title={option}
        >
          {render(option)}
        </button>
      ))}
    </div>
  );
}

function Dispenser({ kind, active, colors }: { kind: string; active: boolean; colors: string[] }) {
  return (
    <div className={`cake-dispenser ${kind}${active ? ' pouring' : ''}`}>
      <div className="cake-hopper">
        {colors.map((color) => (
          <i key={color} style={{ background: color }} />
        ))}
      </div>
      <div className="cake-spout" />
      {active && <div className="cake-drip" />}
    </div>
  );
}

function CakePreview({ cake, compact }: { cake: Partial<Cake>; compact?: boolean }) {
  const batterColor = cake.batter ? BATTER_COLOR[cake.batter] : '#d9d3c7';
  const icingColor = cake.icing ? ICING_COLOR[cake.icing] : 'transparent';
  return (
    <div className={`cake-preview shape-${(cake.shape ?? 'Round').toLowerCase()}${compact ? ' compact' : ''}`} style={{ background: batterColor }}>
      {!cake.shape && <span className="cake-empty">?</span>}
      {cake.icing && <div className="cake-icing" style={{ background: icingColor }} />}
      {cake.top && cake.top !== 'None' && <div className="cake-top">{cake.top === 'Cherry' ? '●' : '✦'}</div>}
    </div>
  );
}
