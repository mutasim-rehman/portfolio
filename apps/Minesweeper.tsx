import { useEffect, useMemo, useState } from 'react';

type Level = 'beginner' | 'intermediate' | 'expert';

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

export function Minesweeper() {
  const [level, setLevel] = useState<Level>('beginner');
  const spec = LEVELS[level];
  const [board, setBoard] = useState(() => emptyBoard(spec.rows, spec.cols));
  const [started, setStarted] = useState(false);
  const [dead, setDead] = useState(false);
  const [won, setWon] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const reset = (next = level) => {
    const size = LEVELS[next];
    setLevel(next);
    setBoard(emptyBoard(size.rows, size.cols));
    setStarted(false);
    setDead(false);
    setWon(false);
    setSeconds(0);
  };

  useEffect(() => {
    if (!started || dead || won) return;
    const timer = window.setInterval(() => setSeconds((value) => Math.min(999, value + 1)), 1000);
    return () => window.clearInterval(timer);
  }, [started, dead, won]);

  const flags = useMemo(() => board.flat().filter((cell) => cell.flag).length, [board]);

  const reveal = (r: number, c: number) => {
    if (dead || won) return;
    setBoard((prev) => {
      const next = prev.map((row) => row.map((cell) => ({ ...cell })));
      if (!started) plant(next, spec.mines, r, c);
      const cell = next[r][c];
      if (cell.flag || cell.open) return prev;
      if (cell.mine) {
        next.forEach((row) => row.forEach((item) => {
          if (item.mine) item.open = true;
        }));
        setDead(true);
        setStarted(true);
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
      if (cleared) setWon(true);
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
    <div className="mine-app">
      <div className="mine-menu">
        {(['beginner', 'intermediate', 'expert'] as Level[]).map((item) => (
          <button key={item} className={level === item ? 'active' : ''} onClick={() => reset(item)}>
            {item}
          </button>
        ))}
      </div>
      <div className="mine-panel">
        <div className="mine-status">
          <span>{String(Math.max(0, spec.mines - flags)).padStart(3, '0')}</span>
          <button className="mine-face" onClick={() => reset()} aria-label="New game">
            {dead ? '☹' : won ? '😎' : '🙂'}
          </button>
          <span>{String(seconds).padStart(3, '0')}</span>
        </div>
        <div
          className={`mine-grid${level === 'expert' ? ' expert' : ''}`}
          style={{ gridTemplateColumns: `repeat(${spec.cols}, ${level === 'expert' ? 16 : 22}px)` }}
          onContextMenu={(event) => event.preventDefault()}
        >
          {board.map((row, r) =>
            row.map((cell, c) => (
              <button
                key={`${r}-${c}`}
                className={`mine-cell${cell.open ? ' open' : ''}`}
                onClick={() => reveal(r, c)}
                onContextMenu={(event) => {
                  event.preventDefault();
                  flag(r, c);
                }}
              >
                {cell.open ? (cell.mine ? '✹' : cell.near || '') : cell.flag ? '⚑' : ''}
              </button>
            )),
          )}
        </div>
        {won && <p className="mine-msg">Field cleared.</p>}
        {dead && <p className="mine-msg">Boom. Press the face to try again.</p>}
      </div>
    </div>
  );
}
