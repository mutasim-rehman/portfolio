import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useIsMobile } from '../os/useIsMobile';
import { isTypingTarget, useWindowActive } from '../os/windowActive';
import { GameDialog, GameMenuBar } from './gameUi';
import { drawGame, drawTable } from './pinball/art';
import { PinballGame, RANKS } from './pinball/engine';
import { DotDigit, SpaceCadetArt } from './pinball/Panel';
import { VIEW } from './pinball/table';

/** The physics always runs 60 steps a second, whatever the screen's refresh rate. */
const STEP_MS = 1000 / 60;
const MAX_CATCH_UP_MS = 100;
/** Drawn larger than the window needs, so the art stays sharp. */
const SCALE = 3;

const read = (game: PinballGame) => ({
  score: game.score,
  ball: game.ballNumber,
  message: game.message,
  rank: RANKS[game.rank],
  over: game.over,
});

export function Pinball({ onExit }: { onExit?: () => void }) {
  const active = useWindowActive();
  const mobile = useIsMobile();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [game] = useState(() => new PinballGame());
  const [view, setView] = useState(() => read(game));
  const [paused, setPaused] = useState(false);
  const [help, setHelp] = useState(false);
  const stopped = paused || !active || help;
  const stoppedRef = useRef(stopped);
  stoppedRef.current = stopped;

  const newGame = () => {
    game.reset();
    setPaused(false);
    setView(read(game));
  };

  useEffect(() => {
    if (stopped) Object.assign(game.keys, { left: false, right: false, plunger: false });
  }, [stopped, game]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const table = document.createElement('canvas');
    table.width = canvas.width;
    table.height = canvas.height;
    const tableCtx = table.getContext('2d')!;
    const useTableUnits = (target: CanvasRenderingContext2D) => target.setTransform(SCALE, 0, 0, SCALE, -VIEW.x * SCALE, -VIEW.y * SCALE);
    const paintTable = () => {
      useTableUnits(tableCtx);
      drawTable(tableCtx);
    };
    paintTable();
    // Browsers can wipe a canvas, for example after the computer sleeps
    table.addEventListener('contextrestored', paintTable);

    let frame = 0;
    let lastTime = 0;
    let owed = 0;
    let shown = '';
    let clock = 0;
    const tick = (now: number) => {
      if (lastTime && !stoppedRef.current) {
        const passed = Math.min(MAX_CATCH_UP_MS, now - lastTime);
        owed += passed;
        clock += passed;
      }
      lastTime = now;
      while (owed >= STEP_MS) {
        game.step();
        owed -= STEP_MS;
      }
      useTableUnits(ctx);
      ctx.drawImage(table, VIEW.x, VIEW.y, VIEW.w, VIEW.h);
      drawGame(ctx, game, owed / STEP_MS, clock);
      const next = read(game);
      const key = JSON.stringify(next);
      if (key !== shown) {
        shown = key;
        setView(next);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [game]);

  useEffect(() => {
    if (!active || help) return;
    const flipperKey = (key: string): 'left' | 'right' | 'plunger' | null => {
      if (key === 'z' || key === 'arrowleft') return 'left';
      if (key === '/' || key === 'arrowright') return 'right';
      if (key === ' ' || key === 'arrowdown') return 'plunger';
      return null;
    };
    const onKey = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key.toLowerCase();
      const down = event.type === 'keydown';
      const control = flipperKey(key);
      if (control) game.keys[control] = down;
      else if (!down) return;
      else if (key === 'f2') newGame();
      else if (key === 'f3') setPaused((value) => !value);
      else if (key === 'x') game.nudge(1.2);
      else if (key === '.') game.nudge(-1.2);
      else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
    };
  });

  const hold = (key: 'left' | 'right' | 'plunger') => ({
    onPointerDown: () => {
      game.keys[key] = true;
    },
    onPointerUp: () => {
      game.keys[key] = false;
    },
    onPointerLeave: () => {
      game.keys[key] = false;
    },
    onPointerCancel: () => {
      game.keys[key] = false;
    },
    onContextMenu: (event: MouseEvent) => event.preventDefault(),
  });

  return (
    <div className="pin-app">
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
      <div className="pin-stage">
        <div className="pin-table">
          <canvas ref={canvasRef} width={VIEW.w * SCALE} height={VIEW.h * SCALE} aria-label="Pinball table" />
          {stopped && !help && !view.over && <div className="pin-pause">{paused ? 'Paused. Press F3 to resume' : 'Paused. Click to keep playing'}</div>}
        </div>
        <aside className="pin-panel">
          <div className="pin-picture">
            <SpaceCadetArt />
            <div className="pin-ball">
              <span>BALL</span>
              <DotDigit value={view.ball} />
            </div>
          </div>
          <div className="pin-box pin-score">
            <span>1</span>
            <strong>{view.score.toLocaleString('en-US')}</strong>
          </div>
          <div className="pin-box pin-info">{view.rank}</div>
          <div className="pin-box pin-message" aria-live="polite">
            {mobile ? view.message.replace('Hold Space', 'Hold the launch button') : view.message}
          </div>
        </aside>
      </div>
      <div className="pin-controls">
        <button type="button" {...hold('left')}>
          Left flipper
        </button>
        <button type="button" {...hold('plunger')}>
          Hold to launch
        </button>
        <button type="button" {...hold('right')}>
          Right flipper
        </button>
      </div>
      {help && (
        <GameDialog title="3D Pinball for Windows - Space Cadet" onOk={() => setHelp(false)}>
          <p>Hold Space to pull the plunger back. Let go to launch. A longer pull launches harder.</p>
          <p>Z works the left flipper and / works the right one. The arrow keys work too. X and . nudge the table.</p>
          <p>Shoot the purple ramp to get a mission. Finish it to earn points and a new rank.</p>
        </GameDialog>
      )}
    </div>
  );
}
