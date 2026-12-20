import { useMemo, useState, type MouseEvent } from 'react';

type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
type Difficulty = 1 | 2 | 4;

interface Card {
  id: string;
  suit: Suit;
  rank: number;
  up: boolean;
}

const SUIT_MARK: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};
const RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];

function suitsFor(difficulty: Difficulty): Suit[] {
  if (difficulty === 1) return ['spades'];
  if (difficulty === 2) return ['spades', 'hearts'];
  return SUITS;
}

function freshDeck(difficulty: Difficulty): Card[] {
  const suits = suitsFor(difficulty);
  const copies = 8 / suits.length;
  const deck: Card[] = [];
  for (let copy = 0; copy < copies; copy += 1) {
    suits.forEach((suit) => {
      for (let rank = 1; rank <= 13; rank += 1) {
        deck.push({ id: `${suit}-${rank}-${copy}`, suit, rank, up: false });
      }
    });
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function deal(difficulty: Difficulty) {
  const deck = freshDeck(difficulty);
  const tableau: Card[][] = Array.from({ length: 10 }, () => []);
  for (let round = 0; round < 5; round += 1) {
    for (let col = 0; col < 10; col += 1) {
      tableau[col].push(deck.pop()!);
    }
  }
  for (let col = 0; col < 4; col += 1) tableau[col].push(deck.pop()!);
  tableau.forEach((pile) => {
    pile[pile.length - 1].up = true;
  });
  return {
    stock: deck,
    tableau,
    completed: 0,
    score: 500,
    moves: 0,
  };
}

function red(card: Card) {
  return card.suit === 'hearts' || card.suit === 'diamonds';
}

function runFrom(pile: Card[], index: number) {
  if (!pile[index]?.up) return [];
  const run = [pile[index]];
  for (let i = index + 1; i < pile.length; i += 1) {
    const prev = pile[i - 1];
    const card = pile[i];
    if (!card.up || card.suit !== prev.suit || card.rank !== prev.rank - 1) return [];
    run.push(card);
  }
  return run;
}

function canPlace(moving: Card, target?: Card) {
  if (!target) return true;
  return target.up && moving.rank === target.rank - 1;
}

function takeCompleted(tableau: Card[][]) {
  let gained = 0;
  tableau.forEach((pile) => {
    if (pile.length < 13) return;
    const tail = pile.slice(-13);
    const suited = tail.every(
      (card, index) => card.up && card.suit === tail[0].suit && card.rank === 13 - index,
    );
    if (!suited) return;
    pile.splice(-13);
    if (pile.length && !pile[pile.length - 1].up) pile[pile.length - 1].up = true;
    gained += 1;
  });
  return gained;
}

type Selection = { col: number; index: number };

export function Solitaire() {
  const [difficulty, setDifficulty] = useState<Difficulty>(4);
  const [game, setGame] = useState(() => deal(4));
  const [selected, setSelected] = useState<Selection | null>(null);
  const [menu, setMenu] = useState<'game' | 'help' | null>(null);
  const [help, setHelp] = useState(false);
  const won = game.completed >= 8;

  const moving = useMemo(() => {
    if (!selected) return [];
    return runFrom(game.tableau[selected.col], selected.index);
  }, [game, selected]);

  const start = (next: Difficulty) => {
    setDifficulty(next);
    setGame(deal(next));
    setSelected(null);
    setMenu(null);
  };

  const applyMove = (nextTableau: Card[][], scoreDelta: number) => {
    const gained = takeCompleted(nextTableau);
    setGame((prev) => ({
      ...prev,
      tableau: nextTableau,
      completed: prev.completed + gained,
      score: prev.score + scoreDelta + gained * 100,
      moves: prev.moves + 1,
    }));
    setSelected(null);
  };

  const moveTo = (col: number) => {
    if (!selected || moving.length === 0) return;
    if (selected.col === col) {
      setSelected(null);
      return;
    }
    const target = game.tableau[col][game.tableau[col].length - 1];
    if (!canPlace(moving[0], target)) return;
    const tableau = game.tableau.map((pile) => pile.map((card) => ({ ...card })));
    tableau[selected.col].splice(selected.index);
    const source = tableau[selected.col];
    if (source.length && !source[source.length - 1].up) source[source.length - 1].up = true;
    tableau[col].push(...moving.map((card) => ({ ...card })));
    applyMove(tableau, -1);
  };

  const dealRow = () => {
    if (game.stock.length < 10) return;
    if (game.tableau.some((pile) => pile.length === 0)) return;
    const tableau = game.tableau.map((pile) => pile.map((card) => ({ ...card })));
    const stock = game.stock.map((card) => ({ ...card }));
    for (let col = 0; col < 10; col += 1) {
      const card = stock.pop()!;
      card.up = true;
      tableau[col].push(card);
    }
    const gained = takeCompleted(tableau);
    setGame((prev) => ({
      ...prev,
      stock,
      tableau,
      completed: prev.completed + gained,
      score: prev.score - 1 + gained * 100,
      moves: prev.moves + 1,
    }));
    setSelected(null);
  };

  return (
    <div className="sol-app" onClick={() => setMenu(null)}>
      <div className="sol-menubar">
        <div className="sol-menu-item">
          <button
            className={menu === 'game' ? 'open' : ''}
            onClick={(event) => {
              event.stopPropagation();
              setMenu(menu === 'game' ? null : 'game');
            }}
          >
            Game
          </button>
          {menu === 'game' && (
            <div className="sol-dropdown" onClick={(event) => event.stopPropagation()}>
              <button onClick={() => start(difficulty)}>New game</button>
              <button onClick={() => start(1)}>Easy · 1 suit</button>
              <button onClick={() => start(2)}>Medium · 2 suits</button>
              <button onClick={() => start(4)}>Hard · 4 suits</button>
            </div>
          )}
        </div>
        <button className="sol-deal" onClick={dealRow}>
          Deal!
        </button>
        <div className="sol-menu-item">
          <button
            className={menu === 'help' ? 'open' : ''}
            onClick={(event) => {
              event.stopPropagation();
              setMenu(menu === 'help' ? null : 'help');
            }}
          >
            Help
          </button>
          {menu === 'help' && (
            <div className="sol-dropdown" onClick={(event) => event.stopPropagation()}>
              <button
                onClick={() => {
                  setHelp(true);
                  setMenu(null);
                }}
              >
                How to play
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="sol-felt">
        <div className="sol-tableau">
          {game.tableau.map((pile, col) => (
            <div key={col} className="sol-col" onClick={() => selected && moveTo(col)}>
              {pile.length === 0 && <div className="sol-slot" />}
              {pile.map((card, index) => (
                <PlayingCard
                  key={card.id}
                  card={card}
                  selected={selected?.col === col && index >= selected.index && moving.length > 0}
                  style={{ top: index * 18 }}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (!card.up) return;
                    if (selected) moveTo(col);
                    else if (runFrom(pile, index).length) setSelected({ col, index });
                  }}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="sol-bottom">
          <div className="sol-foundations" aria-label={`${game.completed} suits completed`}>
            {Array.from({ length: game.completed }).map((_, index) => (
              <div key={index} className="sol-card back mini" />
            ))}
          </div>
          <div className="sol-score">
            <div>Score: {game.score}</div>
            <div>Moves: {game.moves}</div>
          </div>
          <div className="sol-stock">
            {Array.from({ length: Math.ceil(game.stock.length / 10) }).map((_, index) => (
              <button key={index} className="sol-card back" style={{ left: index * 14 }} onClick={dealRow} aria-label="Deal next row" />
            ))}
          </div>
        </div>
        {won && <div className="sol-win">You won!</div>}
        {help && (
          <div className="sol-help">
            <p>
              Build columns downward. A same-suit run can move together. Deal adds one card to every column when no column is empty.
              Complete eight king-to-ace suits to win.
            </p>
            <button onClick={() => setHelp(false)}>OK</button>
          </div>
        )}
      </div>
    </div>
  );
}

function PlayingCard({
  card,
  selected,
  style,
  onClick,
}: {
  card: Card;
  selected?: boolean;
  style?: { top: number };
  onClick?: (event: MouseEvent) => void;
}) {
  if (!card.up) {
    return <button className="sol-card back" style={style} aria-label="Face-down card" />;
  }
  return (
    <button
      className={`sol-card face${selected ? ' selected' : ''}${red(card) ? ' red' : ''}`}
      style={style}
      onClick={onClick}
      aria-label={`${RANKS[card.rank]} of ${card.suit}`}
    >
      <span className="sol-corner">
        <b>{RANKS[card.rank]}</b>
        <i>{SUIT_MARK[card.suit]}</i>
      </span>
      <CardArt card={card} />
      <span className="sol-corner bottom">
        <b>{RANKS[card.rank]}</b>
        <i>{SUIT_MARK[card.suit]}</i>
      </span>
    </button>
  );
}

const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[50, 22], [50, 78]],
  3: [[50, 22], [50, 50], [50, 78]],
  4: [[32, 24], [68, 24], [32, 76], [68, 76]],
  5: [[32, 24], [68, 24], [50, 50], [32, 76], [68, 76]],
  6: [[32, 24], [68, 24], [32, 50], [68, 50], [32, 76], [68, 76]],
  7: [[32, 24], [68, 24], [50, 37], [32, 50], [68, 50], [32, 76], [68, 76]],
  8: [[32, 22], [68, 22], [50, 36], [32, 50], [68, 50], [50, 64], [32, 78], [68, 78]],
  9: [[32, 20], [68, 20], [32, 40], [68, 40], [50, 50], [32, 60], [68, 60], [32, 80], [68, 80]],
  10: [[32, 18], [68, 18], [50, 30], [32, 40], [68, 40], [32, 60], [68, 60], [50, 70], [32, 82], [68, 82]],
};

function CardArt({ card }: { card: Card }) {
  if (card.rank >= 11) {
    return (
      <span className="sol-court">
        <b>{RANKS[card.rank]}</b>
        <i>{SUIT_MARK[card.suit]}</i>
      </span>
    );
  }
  return (
    <span className="sol-pips">
      {(PIPS[card.rank] ?? []).map(([x, y], index) => (
        <i key={index} style={{ left: `${x}%`, top: `${y}%` }}>
          {SUIT_MARK[card.suit]}
        </i>
      ))}
    </span>
  );
}
