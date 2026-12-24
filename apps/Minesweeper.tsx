import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import { useIsMobile } from '../os/useIsMobile';
import { isTypingTarget, useWindowActive } from '../os/windowActive';
import { GameDialog, GameMenuBar } from './gameUi';
import {
  Digit,
  FaceSprite,
  FlagSprite,
  Led,
  MineSprite,
  QuestionSprite,
  WrongFlagSprite,
  type Face,
} from './mineSprites';

type Level = 'beginner' | 'intermediate' | 'expert';
type Mark = 'none' | 'flag' | 'question';
type Status = 'ready' | 'playing' | 'won' | 'lost';
type BestTimes = Record<Level, number>;

const LEVELS: Record<Level, { label: string; rows: number; cols: number; mines: number }> = {
  beginner: { label: 'Beginner', rows: 9, cols: 9, mines: 10 },
  intermediate: { label: 'Intermediate', rows: 16, cols: 16, mines: 40 },
  expert: { label: 'Expert', rows: 16, cols: 30, mines: 99 },
};
const LEVEL_IDS = Object.keys(LEVELS) as Level[];
const LONG_PRESS_MS = 350;

interface Cell {
  mine: boolean;
  open: boolean;
  mark: Mark;
  near: number;
}

function emptyBoard(level: Level): Cell[][] {
  const { rows, cols } = LEVELS[level];
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ mine: false, open: false, mark: 'none' as Mark, near: 0 })),
  );
}

function neighbors(board: Cell[][], r: number, c: number) {
  const list: [number, number][] = [];
  for (let nr = r - 1; nr <= r + 1; nr += 1) {
    for (let nc = c - 1; nc <= c + 1; nc += 1) {
      if ((nr !== r || nc !== c) && board[nr]?.[nc]) list.push([nr, nc]);
    }
  }
  return list;
}

function plant(board: Cell[][], mines: number, safeR: number, safeC: number) {
  let placed = 0;
  while (placed < mines) {
    const r = Math.floor(Math.random() * board.length);
    const c = Math.floor(Math.random() * board[0].length);
    if (board[r][c].mine || (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1)) continue;
    board[r][c].mine = true;
    placed += 1;
  }
  board.forEach((row, r) =>
    row.forEach((cell, c) => {
      cell.near = neighbors(board, r, c).filter(([nr, nc]) => board[nr][nc].mine).length;
    }),
  );
}

/** Opens a square, and spreads through empty ones. Returns true if it hit a mine. */
function openFrom(board: Cell[][], r: number, c: number) {
  const stack: [number, number][] = [[r, c]];
  while (stack.length) {
    const [cr, cc] = stack.pop()!;
    const cell = board[cr][cc];
    if (cell.open || cell.mark === 'flag') continue;
    cell.open = true;
    if (cell.mine) return true;
    if (cell.near === 0) stack.push(...neighbors(board, cr, cc));
  }
  return false;
}

const BEST_KEY = 'minesweeper-best-times';
const NO_TIMES: BestTimes = { beginner: 999, intermediate: 999, expert: 999 };

function loadBest(): BestTimes {
  try {
    return { ...NO_TIMES, ...JSON.parse(window.localStorage.getItem(BEST_KEY) ?? '{}') };
  } catch {
    return NO_TIMES;
  }
}

function saveBest(times: BestTimes) {
  try {
    window.localStorage.setItem(BEST_KEY, JSON.stringify(times));
  } catch {
    // Private windows can block storage. The game still works without it.
  }
}

export function Minesweeper({ onExit }: { onExit?: () => void }) {
  const mobile = useIsMobile();
  const active = useWindowActive();
  const [level, setLevel] = useState<Level>('beginner');
  const [board, setBoard] = useState(() => emptyBoard('beginner'));
  const [status, setStatus] = useState<Status>('ready');
  const [seconds, setSeconds] = useState(0);
  const [pressed, setPressed] = useState(false);
  const [boom, setBoom] = useState<string | null>(null);
  const [marks, setMarks] = useState(true);
  const [large, setLarge] = useState(mobile);
  const [best, setBest] = useState(loadBest);
  const [dialog, setDialog] = useState<'help' | 'best' | null>(null);
  const hold = useRef<number | undefined>(undefined);
  const touch = useRef(false);
  const skipClick = useRef(false);

  const over = status === 'won' || status === 'lost';

  const reset = (next = level) => {
    setLevel(next);
    setBoard(emptyBoard(next));
    setStatus('ready');
    setSeconds(0);
    setBoom(null);
  };

  useEffect(() => {
    if (status !== 'playing') return;
    const timer = window.setInterval(() => setSeconds((value) => Math.min(999, value + 1)), 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'F2' || isTypingTarget(event.target)) return;
      event.preventDefault();
      reset();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => () => window.clearTimeout(hold.current), []);

  const flags = useMemo(() => board.flat().filter((cell) => cell.mark === 'flag').length, [board]);
  const face: Face = status === 'lost' ? 'dead' : status === 'won' ? 'cool' : pressed ? 'oh' : 'smile';

  const open = (targets: [number, number][]) => {
    if (over) return;
    const next = board.map((row) => row.map((cell) => ({ ...cell })));
    if (status === 'ready') {
      plant(next, LEVELS[level].mines, ...targets[0]);
      setSeconds(1);
    }
    let hit: string | null = null;
    targets.forEach(([r, c]) => {
      if (openFrom(next, r, c) && !hit) hit = `${r}-${c}`;
    });
    if (hit) {
      setBoom(hit);
      setStatus('lost');
    } else if (next.flat().every((cell) => cell.mine || cell.open)) {
      next.flat().forEach((cell) => {
        if (cell.mine) cell.mark = 'flag';
      });
      setStatus('won');
      const time = Math.max(1, seconds);
      if (time < best[level]) {
        const times = { ...best, [level]: time };
        setBest(times);
        saveBest(times);
        setDialog('best');
      }
    } else {
      setStatus('playing');
    }
    setBoard(next);
  };

  const click = (r: number, c: number) => {
    if (skipClick.current) {
      skipClick.current = false;
      return;
    }
    const cell = board[r][c];
    if (cell.open) {
      if (touch.current) chord(r, c);
    } else if (cell.mark !== 'flag') {
      open([[r, c]]);
    }
  };

  /** Pressing both buttons on a number opens the squares around it once enough flags are down. */
  const chord = (r: number, c: number) => {
    const cell = board[r][c];
    if (!cell.open || cell.near === 0) return;
    const around = neighbors(board, r, c);
    if (around.filter(([nr, nc]) => board[nr][nc].mark === 'flag').length !== cell.near) return;
    const hidden = around.filter(([nr, nc]) => !board[nr][nc].open && board[nr][nc].mark !== 'flag');
    if (hidden.length) open(hidden);
  };

  const cycleMark = (r: number, c: number) => {
    if (over || board[r][c].open) return;
    const order: Mark[] = marks ? ['none', 'flag', 'question'] : ['none', 'flag'];
    setBoard((prev) =>
      prev.map((row, ri) =>
        ri !== r
          ? row
          : row.map((cell, ci) =>
              ci !== c ? cell : { ...cell, mark: order[(order.indexOf(cell.mark) + 1) % order.length] },
            ),
      ),
    );
  };

  // Phones have no right button, so a long press places the flag instead.
  const pointerDown = (event: PointerEvent, r: number, c: number) => {
    touch.current = event.pointerType === 'touch';
    skipClick.current = false;
    if (!touch.current) return;
    window.clearTimeout(hold.current);
    hold.current = window.setTimeout(() => {
      skipClick.current = true;
      cycleMark(r, c);
    }, LONG_PRESS_MS);
  };

  const release = () => {
    window.clearTimeout(hold.current);
    setPressed(false);
  };

  return (
    <div className="mine-app" style={{ '--u': large ? '2px' : '1px' } as CSSProperties}>
      <GameMenuBar
        menus={[
          {
            label: 'Game',
            items: [
              { label: 'New', shortcut: 'F2', onSelect: () => reset() },
              { separator: true },
              ...LEVEL_IDS.map((id) => ({
                label: LEVELS[id].label,
                checked: level === id,
                onSelect: () => reset(id),
              })),
              { separator: true },
              { label: 'Marks (?)', checked: marks, onSelect: () => setMarks(!marks) },
              { label: 'Large squares', checked: large, onSelect: () => setLarge(!large) },
              { separator: true },
              { label: 'Best Times...', onSelect: () => setDialog('best') },
              ...(onExit ? [{ separator: true as const }, { label: 'Exit', onSelect: onExit }] : []),
            ],
          },
          { label: 'Help', items: [{ label: 'How to play', onSelect: () => setDialog('help') }] },
        ]}
      />
      <div className="mine-scroll">
        <div className="mine-panel">
          <div className="mine-status">
            <Led value={LEVELS[level].mines - flags} label="Mines left" />
            <button className="mine-face" onClick={() => reset()} aria-label="New game" type="button">
              <FaceSprite face={face} />
            </button>
            <Led value={seconds} label="Seconds" />
          </div>
          <div
            className={`mine-grid${over ? ' over' : ''}`}
            style={{ gridTemplateColumns: `repeat(${LEVELS[level].cols}, calc(var(--u) * 16))` }}
            onContextMenu={(event) => event.preventDefault()}
            onPointerDown={(event) => setPressed(event.button === 0 && !over)}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
          >
            {board.map((row, r) =>
              row.map((cell, c) => (
                <button
                  type="button"
                  key={`${r}-${c}`}
                  className={cellClass(cell, status, boom === `${r}-${c}`)}
                  onPointerDown={(event) => pointerDown(event, r, c)}
                  onMouseDown={(event: MouseEvent) => {
                    if (event.button === 1 || event.buttons === 3) {
                      event.preventDefault();
                      chord(r, c);
                    }
                  }}
                  onClick={() => click(r, c)}
                  onContextMenu={(event) => {
                    event.preventDefault();
                    if (!touch.current) cycleMark(r, c);
                  }}
                  aria-label={cellLabel(cell, r, c)}
                >
                  <CellFace cell={cell} status={status} />
                </button>
              )),
            )}
          </div>
        </div>
      </div>
      {dialog === 'help' && (
        <GameDialog title="Minesweeper" onOk={() => setDialog(null)}>
          <p>Open every square that is not a mine. A number tells you how many mines touch that square.</p>
          <p>Left-click opens a square. Right-click flags a mine. On a phone, press and hold to flag.</p>
          <p>Once a number has all its flags, click it with both buttons to open the rest around it.</p>
        </GameDialog>
      )}
      {dialog === 'best' && (
        <GameDialog title="Fastest Mine Sweepers" onOk={() => setDialog(null)}>
          <table className="mine-best">
            <tbody>
              {LEVEL_IDS.map((id) => (
                <tr key={id}>
                  <th scope="row">{LEVELS[id].label}:</th>
                  <td>{best[id]} seconds</td>
                </tr>
              ))}
            </tbody>
          </table>
        </GameDialog>
      )}
    </div>
  );
}

function cellClass(cell: Cell, status: Status, boom: boolean) {
  const shown = cell.open || (status === 'lost' && cell.mine !== (cell.mark === 'flag'));
  return `mine-cell${shown ? ' open' : ''}${cell.mark === 'flag' ? ' flagged' : ''}${boom ? ' boom' : ''}`;
}

function cellLabel(cell: Cell, r: number, c: number) {
  const place = `Row ${r + 1}, column ${c + 1}`;
  if (cell.open) return `${place}, ${cell.mine ? 'mine' : cell.near || 'empty'}`;
  return `${place}, ${cell.mark === 'none' ? 'hidden' : cell.mark}`;
}

function CellFace({ cell, status }: { cell: Cell; status: Status }) {
  if (cell.open) {
    if (cell.mine) return <MineSprite />;
    return cell.near ? <Digit value={cell.near} /> : null;
  }
  if (status === 'lost') {
    if (cell.mark === 'flag') return cell.mine ? <FlagSprite /> : <WrongFlagSprite />;
    if (cell.mine) return <MineSprite />;
  }
  if (cell.mark === 'flag') return <FlagSprite />;
  if (cell.mark === 'question') return <QuestionSprite />;
  return null;
}
