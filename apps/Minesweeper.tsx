import { useEffect, useMemo, useState, type ReactNode } from 'react';

type Level = 'beginner' | 'intermediate' | 'expert';
type Face = 'smile' | 'oh' | 'cool' | 'dead';

const LEVELS: Record<Level, { rows: number; cols: number; mines: number }> = {
  beginner: { rows: 9, cols: 9, mines: 10 },
  intermediate: { rows: 16, cols: 16, mines: 40 },
  expert: { rows: 16, cols: 30, mines: 99 },
};

interface Cell {
  mine: boolean;
  open: boolean;
  flag: boolean;
  near: number;
}

const NUMBER_CLASS = ['', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8'];

function emptyBoard(rows: number, cols: number): Cell[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ mine: false, open: false, flag: false, near: 0 })),
  );
}

function neighbors(rows: number, cols: number, r: number, c: number) {
  const list: [number, number][] = [];
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nc >= 0 && nr < rows && nc < cols) list.push([nr, nc]);
    }
  }
  return list;
}

function plant(board: Cell[][], mines: number, safeR: number, safeC: number) {
  const rows = board.length;
  const cols = board[0].length;
  let placed = 0;
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (board[r][c].mine || (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1)) continue;
    board[r][c].mine = true;
    placed += 1;
  }
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      board[r][c].near = neighbors(rows, cols, r, c).filter(([nr, nc]) => board[nr][nc].mine).length;
    }
  }
}

function ledText(value: number) {
  const clamped = Math.max(-99, Math.min(999, value));
  if (clamped < 0) return `-${String(Math.abs(clamped)).padStart(2, '0')}`;
  return String(clamped).padStart(3, '0');
}

const WINDOW_SIZE: Record<Level, { w: number; h: number }> = {
  beginner: { w: 280, h: 400 },
  intermediate: { w: 360, h: 470 },
  expert: { w: 560, h: 470 },
};

export function Minesweeper({ onLevel }: { onLevel?: (size: { w: number; h: number }) => void }) {
  const [level, setLevel] = useState<Level>('beginner');
  const spec = LEVELS[level];
  const [board, setBoard] = useState(() => emptyBoard(spec.rows, spec.cols));
  const [started, setStarted] = useState(false);
  const [dead, setDead] = useState(false);
  const [won, setWon] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [pressed, setPressed] = useState(false);
  const [boom, setBoom] = useState<string | null>(null);
  const [menu, setMenu] = useState<'game' | 'options' | 'help' | null>(null);
  const [help, setHelp] = useState(false);

  const reset = (next = level) => {
    const size = LEVELS[next];
    onLevel?.(WINDOW_SIZE[next]);
    setLevel(next);
    setBoard(emptyBoard(size.rows, size.cols));
    setStarted(false);
    setDead(false);
    setWon(false);
    setSeconds(0);
    setBoom(null);
    setMenu(null);
  };

  useEffect(() => {
    if (!started || dead || won) return;
    const timer = window.setInterval(() => setSeconds((value) => Math.min(999, value + 1)), 1000);
    return () => window.clearInterval(timer);
  }, [started, dead, won]);

  const flags = useMemo(() => board.flat().filter((cell) => cell.flag).length, [board]);
  const face: Face = dead ? 'dead' : won ? 'cool' : pressed ? 'oh' : 'smile';

  const reveal = (r: number, c: number) => {
    if (dead || won) return;
    setBoard((prev) => {
      const next = prev.map((row) => row.map((cell) => ({ ...cell })));
      if (!started) plant(next, spec.mines, r, c);
      const cell = next[r][c];
      if (cell.flag || cell.open) return prev;
      if (cell.mine) {
        next.forEach((row) =>
          row.forEach((item) => {
            if (item.mine) item.open = true;
          }),
        );
        setDead(true);
        setStarted(true);
        setBoom(`${r}-${c}`);
        return next;
      }
      const stack: [number, number][] = [[r, c]];
      while (stack.length) {
        const [cr, cc] = stack.pop()!;
        const current = next[cr][cc];
        if (current.open || current.flag) continue;
        current.open = true;
        if (current.near === 0) {
          neighbors(spec.rows, spec.cols, cr, cc).forEach((pair) => stack.push(pair));
        }
      }
      const cleared = next.flat().every((item) => item.mine || item.open);
      if (cleared) {
        setWon(true);
        next.forEach((row) =>
          row.forEach((item) => {
            if (item.mine) item.flag = true;
          }),
        );
      }
      setStarted(true);
      return next;
    });
  };

  const flag = (r: number, c: number) => {
    if (dead || won || board[r][c].open) return;
    setBoard((prev) =>
      prev.map((row, ri) =>
        row.map((cell, ci) => (ri === r && ci === c ? { ...cell, flag: !cell.flag } : cell)),
      ),
    );
  };

  return (
    <div className="mine-app" onClick={() => setMenu(null)}>
      <div className="mine-menubar">
        <MenuButton
          label="Game"
          open={menu === 'game'}
          onToggle={() => setMenu(menu === 'game' ? null : 'game')}
        >
          <button onClick={() => reset()}>New</button>
          <button onClick={() => reset('beginner')}>Beginner</button>
          <button onClick={() => reset('intermediate')}>Intermediate</button>
          <button onClick={() => reset('expert')}>Expert</button>
        </MenuButton>
        <MenuButton
          label="Options"
          open={menu === 'options'}
          onToggle={() => setMenu(menu === 'options' ? null : 'options')}
        >
          <button onClick={() => reset('beginner')}>Beginner 9×9</button>
          <button onClick={() => reset('intermediate')}>Intermediate 16×16</button>
          <button onClick={() => reset('expert')}>Expert 16×30</button>
        </MenuButton>
        <MenuButton
          label="Help"
          open={menu === 'help'}
          onToggle={() => setMenu(menu === 'help' ? null : 'help')}
        >
          <button
            onClick={() => {
              setHelp(true);
              setMenu(null);
            }}
          >
            How to play
          </button>
        </MenuButton>
      </div>
      <div className="mine-panel">
        <div className="mine-status">
          <Led value={spec.mines - flags} />
          <button
            className="mine-face"
            onClick={() => reset()}
            aria-label="New game"
            type="button"
          >
            <Smiley face={face} />
          </button>
          <Led value={seconds} />
        </div>
        <div
          className={`mine-grid${level === 'expert' ? ' expert' : ''}`}
          style={{ gridTemplateColumns: `repeat(${spec.cols}, ${level === 'expert' ? 16 : 16}px)` }}
          onContextMenu={(event) => event.preventDefault()}
          onPointerDown={() => setPressed(true)}
          onPointerUp={() => setPressed(false)}
          onPointerLeave={() => setPressed(false)}
        >
          {board.map((row, r) =>
            row.map((cell, c) => {
              const exploded = boom === `${r}-${c}`;
              return (
                <button
                  key={`${r}-${c}`}
                  className={`mine-cell${cell.open ? ' open' : ''}${exploded ? ' boom' : ''}${
                    cell.open && cell.near ? ` ${NUMBER_CLASS[cell.near]}` : ''
                  }`}
                  onClick={() => reveal(r, c)}
                  onContextMenu={(event) => {
                    event.preventDefault();
                    flag(r, c);
                  }}
                  aria-label={cell.open ? 'Revealed square' : cell.flag ? 'Flagged square' : 'Hidden square'}
                >
                  {cell.open && cell.mine ? <MineIcon /> : null}
                  {cell.open && !cell.mine && cell.near > 0 ? cell.near : null}
                  {!cell.open && cell.flag ? <FlagIcon /> : null}
                </button>
              );
            }),
          )}
        </div>
      </div>
      {help && (
        <div className="mine-help" role="dialog" aria-label="Minesweeper help">
          <p>Left-click a square to open it. Right-click to place or remove a flag. Clear every square that is not a mine.</p>
          <button onClick={() => setHelp(false)}>OK</button>
        </div>
      )}
    </div>
  );
}

function MenuButton({
  label,
  open,
  onToggle,
  children,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="mine-menu-item">
      <button
        className={open ? 'open' : ''}
        onClick={(event) => {
          event.stopPropagation();
          onToggle();
        }}
      >
        {label}
      </button>
      {open && (
        <div className="mine-dropdown" onClick={(event) => event.stopPropagation()}>
          {children}
        </div>
      )}
    </div>
  );
}

function Led({ value }: { value: number }) {
  return (
    <div className="mine-led" aria-label={String(value)}>
      {ledText(value)
        .split('')
        .map((digit, index) => (
          <span key={`${digit}-${index}`}>{digit}</span>
        ))}
    </div>
  );
}

function Smiley({ face }: { face: Face }) {
  return (
    <svg viewBox="0 0 26 26" width="22" height="22" aria-hidden="true">
      <circle cx="13" cy="13" r="11" fill="#ffff00" stroke="#000" strokeWidth="1.2" />
      {face === 'dead' ? (
        <>
          <path d="M7 8 L11 12 M11 8 L7 12" stroke="#000" strokeWidth="1.6" />
          <path d="M15 8 L19 12 M19 8 L15 12" stroke="#000" strokeWidth="1.6" />
          <path d="M8 19 Q13 15 18 19" fill="none" stroke="#000" strokeWidth="1.4" />
        </>
      ) : face === 'cool' ? (
        <>
          <rect x="5" y="9" width="7" height="4" rx="1" fill="#000" />
          <rect x="14" y="9" width="7" height="4" rx="1" fill="#000" />
          <path d="M12 11 H14" stroke="#000" strokeWidth="1.4" />
          <path d="M8 17 Q13 21 18 17" fill="none" stroke="#000" strokeWidth="1.4" />
        </>
      ) : (
        <>
          <circle cx="9" cy="10" r="1.5" fill="#000" />
          <circle cx="17" cy="10" r="1.5" fill="#000" />
          {face === 'oh' ? (
            <circle cx="13" cy="17" r="2.2" fill="none" stroke="#000" strokeWidth="1.3" />
          ) : (
            <path d="M8 16 Q13 20 18 16" fill="none" stroke="#000" strokeWidth="1.4" />
          )}
        </>
      )}
    </svg>
  );
}

function FlagIcon() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
      <path d="M4 2 V14" stroke="#000" strokeWidth="1.4" />
      <path d="M5 2 H13 L10.5 5 L13 8 H5 Z" fill="#ff0000" stroke="#000" strokeWidth="0.6" />
      <path d="M2 14 H8" stroke="#000" strokeWidth="1.4" />
    </svg>
  );
}

function MineIcon() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
      <circle cx="8" cy="8" r="4.2" fill="#000" />
      <path d="M8 1 V15 M1 8 H15 M3 3 L13 13 M13 3 L3 13" stroke="#000" strokeWidth="1.3" />
      <circle cx="6.4" cy="6.4" r="1.1" fill="#fff" />
    </svg>
  );
}
