import { useEffect, useReducer, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { isTypingTarget, useWindowActive } from '../os/windowActive';
import { CakeArt, ItemIcon, toneOf } from './cakes/CakeArt';
import { Machines } from './cakes/Machines';
import { describe, itemName, MAX_MISTAKES, newShift, play, SHIP, STATIONS, type Item } from './cakes/rules';
import { Cabinets, Kitchen, Village } from './cakes/Scene';
import { GameDialog, GameMenuBar } from './gameUi';

const STEP = 79;
const BELT_Y = 204;
const stationX = (station: number) => 102 + station * STEP;
/** How far each machine hangs down. */
const SPOUT = [104, 95, 113, 104, 111, 100];
/** Where each machine's buttons sit. */
const KEY_X = [92, 171, 251, 330, 409, 488];

const keySpot = (station: number, index: number) => {
  if (station === 4) return { x: KEY_X[4] + (index % 2 ? 16 : -16), y: index < 2 ? 260 : 289, w: 26, h: 24 };
  if (station === 5) return { x: KEY_X[5], y: 253 + index * 42, w: 34, h: 37 };
  return { x: KEY_X[station], y: 246 + index * 28.5, w: 41, h: 25 };
};

/** A drawn part of the scene that works like a button. */
function Press({ label, onPress, className = '', transform, children }: { label: string; onPress: () => void; className?: string; transform?: string; children: ReactNode }) {
  const onKeyDown = (event: ReactKeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    event.stopPropagation();
    onPress();
  };
  return (
    <g role="button" tabIndex={0} aria-label={label} className={`cake-press ${className}`} transform={transform} onClick={onPress} onKeyDown={onKeyDown}>
      <title>{label}</title>
      {children}
    </g>
  );
}

export function ComfyCakes({ onExit }: { onExit?: () => void }) {
  const active = useWindowActive();
  const [shift, send] = useReducer(play, undefined, newShift);
  const [paused, setPaused] = useState(false);
  const [help, setHelp] = useState(false);
  const running = active && !paused && !help;
  const { phase, station, cake, order } = shift;

  const newGame = () => {
    setPaused(false);
    send({ type: 'new' });
  };
  const act = (action: Parameters<typeof send>[0]) => {
    if (running) send(action);
  };

  // The clock only runs while the player can see and use the kitchen
  const last = useRef(0);
  useEffect(() => {
    if (!running || phase !== 'play') return;
    last.current = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      send({ type: 'tick', seconds: Math.min(1, (now - last.current) / 1000) });
      last.current = now;
    }, 200);
    return () => window.clearInterval(timer);
  }, [running, phase]);

  // Give each cake a moment to leave before the next order
  useEffect(() => {
    if (phase !== 'leaving' || !running) return;
    const timer = window.setTimeout(() => send({ type: 'next' }), 1300);
    return () => window.clearTimeout(timer);
  }, [phase, running]);

  useEffect(() => {
    if (!active || help) return;
    const onKey = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'F2') newGame();
      else if (event.key === 'F3') setPaused((value) => !value);
      else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        if (!event.repeat) act({ type: 'move', by: event.key === 'ArrowRight' ? 1 : -1 });
      } else if (event.key === 'Delete') act({ type: 'scrap' });
      else {
        const item = STATIONS[station]?.items[Number(event.key) - 1];
        if (!item) return;
        act({ type: 'use', item });
      }
      event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const useItem = (item: Item) => act({ type: 'use', item });
  const slide: CSSProperties = { transform: `translateX(${station * STEP}px)` };
  const needle = 1 - shift.time / shift.limit;
  const leaving = phase === 'leaving' ? (shift.good ? 'sent' : 'failed') : '';

  return (
    <div className="cake-app">
      <GameMenuBar
        menus={[
          {
            label: 'Game',
            items: [
              { label: 'New Game', shortcut: 'F2', onSelect: newGame },
              { label: paused ? 'Resume Game' : 'Pause Game', shortcut: 'F3', onSelect: () => setPaused(!paused) },
              ...(onExit ? [{ separator: true as const }, { label: 'Exit', onSelect: onExit }] : []),
            ],
          },
          { label: 'Help', items: [{ label: 'How to play', onSelect: () => setHelp(true) }] },
        ]}
      />
      <div className="cake-scene">
        <svg viewBox="0 0 633 389" aria-label="Cake kitchen" data-order={describe(order)} data-cake={describe(cake)} data-station={station}>
          <Kitchen />

          {/* The order */}
          <g role="img" aria-label={`Order: ${describe(order)}`}>
            <path d="M2 14L8 4H90L94 12V102L88 109H4L1 104z" fill="url(#ck-frame)" stroke="#2c5a6c" strokeWidth="1" />
            <rect x="7" y="16" width="81" height="87" rx="2" fill="#dcc6ea" stroke="#3c6d80" strokeWidth="1.600" />
            <path d="M9 18h77v26Q44 40 9 62z" fill="#fff" opacity=".28" />
            {phase !== 'over' && (
              <g transform="translate(47 92) scale(.78)" key={`order${shift.cakeId}`}>
                <CakeArt cake={order} />
              </g>
            )}
          </g>

          {/* Score */}
          <g role="img" aria-label={`Score ${shift.score}, cakes sent ${shift.shipped}, mistakes ${shift.mistakes} of ${MAX_MISTAKES}`}>
            <path d="M545 9L551 2H625L630 8V52L625 57H549L545 52z" fill="url(#ck-frame)" stroke="#2c5a6c" strokeWidth="1" />
            <rect x="549" y="11" width="74" height="42" fill="#160f22" stroke="#24485a" strokeWidth="1.400" />
            <text x="619" y="30" textAnchor="end" className="cake-digits">
              {String(shift.score).padStart(4, '-')}
            </text>
            <text x="553" y="48" className="cake-digits small">
              {String(shift.shipped).padStart(2, '-')}
            </text>
            <text x="619" y="48" textAnchor="end" className="cake-digits small miss">
              {'×'.repeat(shift.mistakes)}
            </text>
          </g>

          {/* Belt */}
          <path d="M0 174H545L526 219H0z" fill="url(#ck-belt)" />
          <g clipPath="url(#ck-belt-clip)">
            <g key={`belt${shift.cakeId}`} className="cake-slide" style={slide}>
              {Array.from({ length: 16 }, (_, i) => (
                <path key={i} d={`M${64 + (i - 8) * STEP} 173L${40 + (i - 8) * STEP} 220`} stroke="#8f8f8f" strokeWidth="1.400" />
              ))}
              {phase !== 'over' && <path d="M74 186H142L128 214H58z" fill="#eceee9" opacity=".9" />}
            </g>
          </g>
          <path d="M0 174H545" stroke="#7b7b7b" strokeWidth="1.400" />
          <path d="M0 216H527V221H0z" fill="#232323" />
          {[52, 131, 210, 289, 368, 447, 520].map((x) => (
            <g key={x}>
              <circle cx={x} cy="219" r="4.400" fill="#1a1a1a" stroke="#777" strokeWidth="1.200" />
              <circle cx={x} cy="219" r="1.300" fill="#bbb" />
            </g>
          ))}

          {shift.splats.map((splat) => (
            <g key={splat.id} transform={`translate(${stationX(splat.station)} 199)`}>
              <path
                className="cake-splat"
                onAnimationEnd={() => send({ type: 'clean', id: splat.id })}
                d="M-24 1q4-8 12-6 4-6 11-3 8-4 12 2 10-1 13 5-1 7-10 6-4 6-11 3-9 5-13-1-11 1-14-6z"
                fill={toneOf(splat.item).base}
                stroke={toneOf(splat.item).dark}
                strokeWidth=".8"
              />
            </g>
          ))}

          {/* Star mat: the way out */}
          <Press label="Send the cake" onPress={() => station === SHIP - 1 && act({ type: 'move', by: 1 })} className="mat">
            <path d="M543 185H621L601 225H525z" fill="#bab6f0" stroke="#7f7ac6" strokeWidth="1.400" />
            <path d="M525 225H601V229H524z" fill="#7d78c0" />
            <path d="M577 190l5 9 20 0-15 7 5 11-19-7-19 7 6-11-15-6 19-1z" fill="#fbf3a6" stroke="#d9cf6e" strokeWidth=".8" />
          </Press>

          <Machines at={stationX} />

          {shift.stream && (
            <g key={`stream${shift.stream.id}`} transform={`translate(${stationX(shift.stream.station)} ${SPOUT[shift.stream.station]})`}>
              <g className="cake-stream">
                {shift.stream.item.kind === 'pan' || shift.stream.item.kind === 'topper' ? (
                  <ItemIcon item={shift.stream.item} />
                ) : (
                  <path d="M-5 0H5L4 40Q0 48-4 40z" fill={toneOf(shift.stream.item).base} stroke={toneOf(shift.stream.item).dark} strokeWidth=".7" />
                )}
              </g>
            </g>
          )}

          {/* The cake being made */}
          <g key={`cake${shift.cakeId}`} className="cake-slide" style={slide}>
            <g transform={`translate(${stationX(0)} ${BELT_Y})`}>
              <g className={`cake-now ${leaving}`}>
                {phase !== 'over' && <CakeArt cake={cake} />}
              </g>
            </g>
          </g>

          <Cabinets />

          {STATIONS.map((entry, s) =>
            entry.items.map((item, i) => {
              const { x, y, w, h } = keySpot(s, i);
              return (
                <Press key={itemName(item)} label={`${entry.name}: ${itemName(item)}`} onPress={() => useItem(item)} transform={`translate(${x} ${y})`} className={s === station ? 'here' : ''}>
                  <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="4" fill="url(#ck-key)" stroke="#8a5cb4" strokeWidth="1.200" />
                  <path d={`M${-w / 2 + 3} ${-h / 2 + 2}H${w / 2 - 3}`} stroke="#fff" strokeWidth="1.400" opacity=".8" />
                  <ItemIcon item={item} />
                </Press>
              );
            }),
          )}

          {/* Pause, clock, plug */}
          <Press label={paused ? 'Resume' : 'Pause'} onPress={() => setPaused(!paused)}>
            <circle cx="27" cy="247" r="12" fill="#a9acb5" stroke="#777a84" strokeWidth="1" />
            <circle cx="27" cy="247" r="9.500" fill="url(#ck-red)" />
          </Press>
          <g role="img" aria-label={`Time left: ${Math.ceil(shift.time)} seconds`}>
            <rect x="6" y="267" width="39" height="16" rx="3" fill="#8f929c" />
            <rect x="8" y="269" width="35" height="12" fill="url(#ck-gauge)" />
            <path d={`M${9.5 + needle * 32} 268v14`} stroke="#111" strokeWidth="2.400" />
          </g>
          <circle cx="22" cy="302" r="12.500" fill="#b48ad4" stroke="#7c55a0" strokeWidth="1" />
          <circle cx="19" cy="298" r="5" fill="#e2c8f4" opacity=".8" />

          {([-1, 1] as const).map((by) => (
            <Press key={by} label={by < 0 ? 'Belt left' : 'Belt right'} onPress={() => act({ type: 'move', by })} transform={`translate(${by < 0 ? 162 : 217} 339)`} className="arrow">
              <ellipse cy="19" rx="27" ry="12" fill="#55575e" />
              <path d="M-17 4V20Q0 28 17 20V4z" fill="url(#ck-silver)" stroke="#6d6e76" strokeWidth=".8" />
              <g className="cap">
                <ellipse cy="4" rx="25" ry="12.500" fill="#0d5c12" />
                <ellipse rx="25" ry="12.500" fill="url(#ck-green)" />
                <path transform={`scale(${by} 1)`} d="M-13-2.500H2V-7L15 0 2 7V2.500H-13z" fill="#f4fff0" stroke="#5fae56" strokeWidth=".6" />
              </g>
            </Press>
          ))}

          <Press label="Scrap the cake" onPress={() => act({ type: 'scrap' })} className="bin">
            <path d="M531 245H601L599 338q-33 16-66 0z" fill="url(#ck-silver)" stroke="#70727a" strokeWidth="1" />
            <path d="M532 316q34 16 68 0M531.500 262q34 16 69 0" fill="none" stroke="#7d7f88" strokeWidth="1.600" />
            <ellipse cx="566" cy="245" rx="36" ry="15" fill="#1d1f24" stroke="#d5d7de" strokeWidth="2.600" />
            <path d="M536 250q30 14 60 0" fill="none" stroke="#5c5f68" strokeWidth="2" />
          </Press>

          {onExit ? (
            <Press label="Leave the kitchen" onPress={onExit} transform="translate(18 349)">
              <Village />
            </Press>
          ) : (
            <g transform="translate(18 349)">
              <Village />
            </g>
          )}
        </svg>
        {phase === 'over' ? (
          <div className="cake-note">
            <strong>Shift over</strong>
            <span>
              {shift.shipped} {shift.shipped === 1 ? 'cake' : 'cakes'} sent, {shift.score} points
            </span>
            <button type="button" onClick={newGame}>
              New game
            </button>
          </div>
        ) : (
          (paused || !active) && !help && <div className="cake-note">{paused ? 'Paused. Press F3 to resume' : 'Paused. Click to keep baking'}</div>
        )}
      </div>

      <div className="cake-tray">
        <button type="button" aria-label="Move belt left" onClick={() => act({ type: 'move', by: -1 })}>
          ◀
        </button>
        {STATIONS[Math.min(station, SHIP - 1)].items.map((item) => (
          <button type="button" key={itemName(item)} aria-label={`Add ${itemName(item)}`} onClick={() => useItem(item)}>
            <svg viewBox="-18 -17 36 36" aria-hidden="true">
              <ItemIcon item={item} />
            </svg>
          </button>
        ))}
        <button type="button" aria-label="Move belt right" onClick={() => act({ type: 'move', by: 1 })}>
          ▶
        </button>
      </div>

      <div className="cake-status" aria-live="polite">
        <span>{shift.message}</span>
        <span>Order {shift.shipped + shift.mistakes + (phase === 'play' ? 1 : 0)}</span>
      </div>

      {help && (
        <GameDialog title="Comfy Cakes" onOk={() => setHelp(false)}>
          <p>Copy the cake on the screen at the top left.</p>
          <p>Move the belt with the green arrows or the arrow keys. Stop under a machine, then press one of its buttons, or use the number keys.</p>
          <p>Build from the bottom up: pan, batter, icing, topping. Bigger cakes have filling between the layers, so go back for more batter.</p>
          <p>Send the cake to the star before the needle reaches red. Three mistakes end the shift. The bin lets you start a cake again.</p>
        </GameDialog>
      )}
    </div>
  );
}
