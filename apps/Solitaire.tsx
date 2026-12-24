import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { isTypingTarget, useWindowActive } from '../os/windowActive';
import { CardBack, CardFace, RANKS, type Suit } from './cards';
import { GameDialog, GameMenuBar } from './gameUi';

type Difficulty = 1 | 2 | 4;

interface Card {
  id: string;
  suit: Suit;
  rank: number;
  up: boolean;
}

interface Game {
  stock: Card[];
  tableau: Card[][];
  completed: Suit[];
  score: number;
  moves: number;
}

interface Selection {
  col: number;
  index: number;
}

interface Drag extends Selection {
  dx: number;
  dy: number;
}

type Dialog = 'difficulty' | 'help' | 'empty' | null;

const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: 1, label: 'Easy: One Suit' },
  { value: 2, label: 'Medium: Two Suits' },
  { value: 4, label: 'Difficult: Four Suits' },
];
const DRAG_START_PX = 4;

function freshDeck(difficulty: Difficulty): Card[] {
  const deck: Card[] = [];
  for (let copy = 0; copy < 8 / difficulty; copy += 1) {
    SUITS.slice(0, difficulty).forEach((suit) => {
      for (let rank = 1; rank <= 13; rank += 1) deck.push({ id: `${suit}-${rank}-${copy}`, suit, rank, up: false });
    });
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/** Ten columns: the first four get six cards, the rest get five. Fifty cards stay in the stock. */
function deal(difficulty: Difficulty): Game {
  const stock = freshDeck(difficulty);
  const tableau: Card[][] = Array.from({ length: 10 }, (_, col) => stock.splice(-(col < 4 ? 6 : 5)));
  tableau.forEach((pile) => {
    pile[pile.length - 1].up = true;
  });
  return { stock, tableau, completed: [], score: 500, moves: 0 };
}

function isRun(pile: Card[], index: number) {
  if (!pile[index]?.up) return false;
  for (let i = index + 1; i < pile.length; i += 1) {
    if (pile[i].suit !== pile[i - 1].suit || pile[i].rank !== pile[i - 1].rank - 1) return false;
  }
  return true;
}

function canMove(tableau: Card[][], from: Selection, to: number) {
  if (from.col === to) return false;
  const target = tableau[to][tableau[to].length - 1];
  return !target || tableau[from.col][from.index].rank === target.rank - 1;
}

const copyPiles = (piles: Card[][]) => piles.map((pile) => pile.map((card) => ({ ...card })));

function flipTop(pile: Card[]) {
  if (pile.length) pile[pile.length - 1].up = true;
}

/** Lifts any finished king-to-ace run off the table. */
function takeCompleted(tableau: Card[][]): Suit[] {
  const suits: Suit[] = [];
  tableau.forEach((pile) => {
    const start = pile.length - 13;
    if (start < 0 || pile[start].rank !== 13 || !isRun(pile, start)) return;
    suits.push(pile[start].suit);
    pile.splice(start);
    flipTop(pile);
  });
  return suits;
}

function settle(game: Game, tableau: Card[][], stock = game.stock): Game {
  const done = takeCompleted(tableau);
  return {
    stock,
    tableau,
    completed: [...game.completed, ...done],
    score: game.score - 1 + done.length * 100,
    moves: game.moves + 1,
  };
}

export function Solitaire({ onExit }: { onExit?: () => void }) {
  const active = useWindowActive();
  const [difficulty, setDifficulty] = useState<Difficulty>(1);
  const [choice, setChoice] = useState<Difficulty>(1);
  const [game, setGame] = useState(() => deal(1));
  const [past, setPast] = useState<Game[]>([]);
  const [selected, setSelected] = useState<Selection | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [dialog, setDialog] = useState<Dialog>('difficulty');
  const press = useRef<(Selection & { x: number; y: number }) | null>(null);
  const dragged = useRef(false);
  const columns = useRef<(HTMLDivElement | null)[]>([]);
  const won = game.completed.length === 8;

  const start = (next: Difficulty) => {
    setDifficulty(next);
    setGame(deal(next));
    setPast([]);
    setSelected(null);
    setDrag(null);
    setDialog(null);
  };

  const play = (next: Game) => {
    setPast((prev) => [...prev, game]);
    setGame(next);
    setSelected(null);
  };

  const undo = () => {
    const last = past[past.length - 1];
    if (!last || won) return;
    setGame({ ...last, score: game.score - 1, moves: game.moves + 1 });
    setPast(past.slice(0, -1));
    setSelected(null);
  };

  const move = (from: Selection, to: number) => {
    if (!canMove(game.tableau, from, to)) return false;
    const tableau = copyPiles(game.tableau);
    tableau[to].push(...tableau[from.col].splice(from.index));
    flipTop(tableau[from.col]);
    play(settle(game, tableau));
    return true;
  };

  const dealRow = () => {
    if (!game.stock.length) return;
    if (game.tableau.some((pile) => !pile.length)) {
      setDialog('empty');
      return;
    }
    const tableau = copyPiles(game.tableau);
    const stock = [...game.stock];
    tableau.forEach((pile) => pile.push({ ...stock.pop()!, up: true }));
    play(settle(game, tableau, stock));
  };

  useEffect(() => {
    if (!active || dialog || won) return;
    const onKey = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      const key = event.key.toLowerCase();
      if (key === 'f2') start(difficulty);
      else if (key === 'f3') setDialog('difficulty');
      else if (key === 'z' && (event.ctrlKey || event.metaKey)) undo();
      else if (key === 'd' && !event.ctrlKey && !event.metaKey && !event.altKey) dealRow();
      else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  /** Picks the legal column that the dragged card overlaps most. */
  const dropColumn = (from: Selection, card: DOMRect) => {
    let bestCol = -1;
    let bestOverlap = 0;
    columns.current.forEach((element, col) => {
      if (!element || !canMove(game.tableau, from, col)) return;
      const rect = element.getBoundingClientRect();
      const across = Math.min(card.right, rect.right) - Math.max(card.left, rect.left);
      const down = Math.min(card.bottom, rect.bottom) - Math.max(card.top, rect.top);
      if (down > 0 && across > bestOverlap) {
        bestCol = col;
        bestOverlap = across;
      }
    });
    return bestCol;
  };

  const onCardDown = (event: PointerEvent<HTMLButtonElement>, col: number, index: number) => {
    dragged.current = false;
    if (event.button !== 0 || !isRun(game.tableau[col], index)) return;
    press.current = { col, index, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onCardMove = (event: PointerEvent<HTMLButtonElement>) => {
    const from = press.current;
    if (!from) return;
    const dx = event.clientX - from.x;
    const dy = event.clientY - from.y;
    if (!dragged.current && Math.hypot(dx, dy) < DRAG_START_PX) return;
    dragged.current = true;
    setSelected(null);
    setDrag({ col: from.col, index: from.index, dx, dy });
  };

  const onCardUp = (event: PointerEvent<HTMLButtonElement>) => {
    const from = press.current;
    press.current = null;
    if (!from || !dragged.current) return;
    const to = dropColumn(from, event.currentTarget.getBoundingClientRect());
    setDrag(null);
    if (to >= 0) move(from, to);
  };

  const onCardCancel = () => {
    press.current = null;
    setDrag(null);
  };

  /** Clicking also works: click a card, then click where it should go. */
  const onCardClick = (col: number, index: number) => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    if (selected) {
      if (selected.col === col || !move(selected, col)) setSelected(null);
    } else if (isRun(game.tableau[col], index)) {
      setSelected({ col, index });
    }
  };

  return (
    <div className="sol-app">
      <GameMenuBar
        menus={[
          {
            label: 'Game',
            items: [
              { label: 'New Game', shortcut: 'F2', onSelect: () => start(difficulty) },
              { separator: true },
              { label: 'Undo', shortcut: 'Ctrl+Z', disabled: !past.length || won, onSelect: undo },
              { label: 'Deal Next Row', shortcut: 'D', disabled: !game.stock.length, onSelect: dealRow },
              { separator: true },
              {
                label: 'Difficulty...',
                shortcut: 'F3',
                onSelect: () => {
                  setChoice(difficulty);
                  setDialog('difficulty');
                },
              },
              ...(onExit ? [{ separator: true as const }, { label: 'Exit', onSelect: onExit }] : []),
            ],
          },
          { label: 'Deal!', onSelect: dealRow },
          { label: 'Help', items: [{ label: 'How to play', onSelect: () => setDialog('help') }] },
        ]}
      />
      <div className="sol-felt">
        <div className="sol-tableau">
          {game.tableau.map((pile, col) => {
            let down = 0;
            let up = 0;
            return (
              <div
                key={col}
                ref={(element) => {
                  columns.current[col] = element;
                }}
                className={`sol-col${drag?.col === col ? ' dragging' : ''}`}
                style={columnSize(pile)}
              >
                <button
                  type="button"
                  className="sol-slot"
                  tabIndex={pile.length ? -1 : 0}
                  aria-label={`Empty column ${col + 1}`}
                  onClick={() => selected && !move(selected, col) && setSelected(null)}
                />
                {pile.map((card, index) => {
                  const top = `calc(var(--down) * ${down} + var(--up) * ${up})`;
                  if (card.up) up += 1;
                  else down += 1;
                  if (!card.up) {
                    return (
                      <div key={card.id} className="sol-card back" style={{ top }}>
                        <CardBack />
                      </div>
                    );
                  }
                  const lifted = drag?.col === col && index >= drag.index;
                  const chosen = selected?.col === col && index >= selected.index;
                  return (
                    <button
                      type="button"
                      key={card.id}
                      className={`sol-card face${chosen ? ' selected' : ''}`}
                      style={{ top, transform: lifted ? `translate(${drag.dx}px, ${drag.dy}px)` : undefined }}
                      aria-label={`${RANKS[card.rank]} of ${card.suit}`}
                      onPointerDown={(event) => onCardDown(event, col, index)}
                      onPointerMove={onCardMove}
                      onPointerUp={onCardUp}
                      onPointerCancel={onCardCancel}
                      onClick={() => onCardClick(col, index)}
                    >
                      <CardFace rank={card.rank} suit={card.suit} />
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
        <div className="sol-bottom">
          <div className="sol-pile" role="img" aria-label={`${game.completed.length} of 8 suits complete`}>
            {game.completed.map((suit, index) => (
              <div key={index} className="sol-card" style={{ left: `calc(var(--fan) * ${index})` }}>
                <CardFace rank={13} suit={suit} />
              </div>
            ))}
          </div>
          <div className="sol-score">
            <div>Score: {game.score}</div>
            <div>Moves: {game.moves}</div>
          </div>
          <div className="sol-pile stock">
            {game.stock.length > 0 && (
              <button type="button" onClick={dealRow} aria-label={`Deal next row, ${game.stock.length / 10} left`}>
                {Array.from({ length: game.stock.length / 10 }, (_, index) => (
                  <span key={index} className="sol-card back" style={{ right: `calc(var(--fan) * ${index})` }}>
                    <CardBack />
                  </span>
                ))}
              </button>
            )}
          </div>
        </div>
      </div>
      {dialog === 'difficulty' && (
        <GameDialog title="Difficulty" onOk={() => start(choice)} onCancel={() => setDialog(null)}>
          <p>Select the game difficulty level that you want:</p>
          {DIFFICULTIES.map((item) => (
            <label key={item.value} className="game-radio">
              <input
                type="radio"
                name="spider-difficulty"
                checked={choice === item.value}
                onChange={() => setChoice(item.value)}
              />
              {item.label}
            </label>
          ))}
        </GameDialog>
      )}
      {dialog === 'empty' && (
        <GameDialog title="Spider" onOk={() => setDialog(null)}>
          <p>You can't deal a new row while a column is empty. Move a card there first.</p>
        </GameDialog>
      )}
      {dialog === 'help' && (
        <GameDialog title="Spider" onOk={() => setDialog(null)}>
          <p>Build eight runs from king down to ace, each in one suit. Finished runs leave the table.</p>
          <p>Drag a card onto one that is one rank higher. Cards of the same suit in order move together.</p>
          <p>Stuck? Click the stock to deal one more card to every column.</p>
        </GameDialog>
      )}
      {won && (
        <GameDialog title="Game Over" onOk={() => start(difficulty)}>
          <p>Congratulations, you won! Click OK to start another game.</p>
        </GameDialog>
      )}
    </div>
  );
}

/** Tells CSS how tall a column is, so long columns push the page down instead of covering the score. */
function columnSize(pile: Card[]): CSSProperties {
  const up = pile.filter((card) => card.up).length;
  const steps = Math.max(0, up - 1);
  return { minHeight: `calc(var(--card-h) + var(--down) * ${pile.length - up} + var(--up) * ${steps})` };
}
