import { useMemo, useState, type MouseEvent } from 'react';

type Suit = '♠' | '♥' | '♦' | '♣';
interface Card {
  id: string;
  suit: Suit;
  rank: number;
  up: boolean;
}

const SUITS: Suit[] = ['♠', '♥', '♦', '♣'];
const RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

function freshDeck(): Card[] {
  const deck: Card[] = [];
  SUITS.forEach((suit) => {
    for (let rank = 1; rank <= 13; rank += 1) deck.push({ id: `${suit}${rank}`, suit, rank, up: false });
  });
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function deal() {
  const deck = freshDeck();
  const tableau: Card[][] = Array.from({ length: 7 }, () => []);
  for (let col = 0; col < 7; col += 1) {
    for (let n = 0; n <= col; n += 1) {
      const card = deck.pop()!;
      card.up = n === col;
      tableau[col].push(card);
    }
  }
  return { stock: deck, waste: [] as Card[], foundations: [[], [], [], []] as Card[][], tableau };
}

function red(card: Card) {
  return card.suit === '♥' || card.suit === '♦';
}

function canStack(moving: Card, target?: Card) {
  if (!target) return moving.rank === 13;
  return target.up && red(moving) !== red(target) && moving.rank === target.rank - 1;
}

function canFound(moving: Card, pile: Card[]) {
  if (pile.length === 0) return moving.rank === 1;
  const top = pile[pile.length - 1];
  return top.suit === moving.suit && moving.rank === top.rank + 1;
}

type Selection = { from: 'waste' } | { from: 'tableau'; col: number; index: number } | { from: 'found'; col: number };

export function Solitaire() {
  const [game, setGame] = useState(deal);
  const [selected, setSelected] = useState<Selection | null>(null);
  const [drawCount, setDrawCount] = useState(3);
  const won = game.foundations.every((pile) => pile.length === 13);

  const movingCards = useMemo(() => {
    if (!selected) return [];
    if (selected.from === 'waste') return game.waste.slice(-1);
    if (selected.from === 'found') return game.foundations[selected.col].slice(-1);
    return game.tableau[selected.col].slice(selected.index);
  }, [game, selected]);

  const draw = () => {
    setSelected(null);
    setGame((prev) => {
      if (prev.stock.length === 0) {
        return { ...prev, stock: prev.waste.slice().reverse().map((card) => ({ ...card, up: false })), waste: [] };
      }
      const stock = prev.stock.slice();
      const drawn: Card[] = [];
      for (let i = 0; i < drawCount && stock.length; i += 1) {
        drawn.push({ ...stock.pop()!, up: true });
      }
      return { ...prev, stock, waste: [...prev.waste, ...drawn] };
    });
  };

  const moveToFoundation = (foundIndex: number) => {
    if (!selected || movingCards.length !== 1) return;
    const card = movingCards[0];
    if (!canFound(card, game.foundations[foundIndex])) return;
    setGame((prev) => {
      const next = structuredClone(prev) as typeof prev;
      if (selected.from === 'waste') next.waste.pop();
      else if (selected.from === 'found') next.foundations[selected.col].pop();
      else {
        next.tableau[selected.col].splice(selected.index);
        const pile = next.tableau[selected.col];
        if (pile.length && !pile[pile.length - 1].up) pile[pile.length - 1].up = true;
      }
      next.foundations[foundIndex].push(card);
      return next;
    });
    setSelected(null);
  };

  const moveToTableau = (col: number) => {
    if (!selected || movingCards.length === 0) return;
    const target = game.tableau[col][game.tableau[col].length - 1];
    if (!canStack(movingCards[0], target)) return;
    if (selected.from === 'tableau' && selected.col === col) return;
    setGame((prev) => {
      const next = structuredClone(prev) as typeof prev;
      if (selected.from === 'waste') next.waste.pop();
      else if (selected.from === 'found') next.foundations[selected.col].pop();
      else {
        next.tableau[selected.col].splice(selected.index);
        const pile = next.tableau[selected.col];
        if (pile.length && !pile[pile.length - 1].up) pile[pile.length - 1].up = true;
      }
      next.tableau[col].push(...movingCards);
      return next;
    });
    setSelected(null);
  };

  const sendTopToFoundation = (card: Card, take: () => void) => {
    const index = game.foundations.findIndex((pile) => canFound(card, pile));
    if (index < 0) return;
    take();
    setGame((prev) => {
      const next = structuredClone(prev) as typeof prev;
      const pileIndex = next.foundations.findIndex((pile) => canFound(card, pile));
      if (pileIndex < 0) return prev;
      if (next.waste[next.waste.length - 1]?.id === card.id) next.waste.pop();
      else {
        next.tableau.forEach((pile) => {
          if (pile[pile.length - 1]?.id === card.id) {
            pile.pop();
            if (pile.length && !pile[pile.length - 1].up) pile[pile.length - 1].up = true;
          }
        });
      }
      next.foundations[pileIndex].push(card);
      return next;
    });
    setSelected(null);
  };

  return (
    <div className="sol-app">
      <div className="sol-toolbar">
        <button onClick={() => { setGame(deal()); setSelected(null); }}>Deal</button>
        <button className={drawCount === 1 ? 'active' : ''} onClick={() => setDrawCount(1)}>Draw 1</button>
        <button className={drawCount === 3 ? 'active' : ''} onClick={() => setDrawCount(3)}>Draw 3</button>
        <span>{won ? 'You won!' : 'Klondike · click a card, then a pile'}</span>
      </div>
      <div className="sol-felt">
        <div className="sol-top">
          <button className="sol-card back" onClick={draw}>{game.stock.length ? '🂠' : '↺'}</button>
          <div className="sol-waste-fan">
            {game.waste.slice(-Math.min(drawCount, game.waste.length)).map((card, index, fan) => (
              <CardFace
                key={card.id}
                card={card}
                selected={selected?.from === 'waste' && index === fan.length - 1}
                onClick={() => index === fan.length - 1 && setSelected({ from: 'waste' })}
                onDouble={() => {
                  if (index === fan.length - 1) sendTopToFoundation(card, () => undefined);
                }}
              />
            ))}
            {game.waste.length === 0 && <CardFace />}
          </div>
          <div className="sol-gap" />
          {game.foundations.map((pile, index) => (
            <CardFace
              key={index}
              card={pile[pile.length - 1]}
              placeholder="A"
              onClick={() => (selected ? moveToFoundation(index) : pile.length && setSelected({ from: 'found', col: index }))}
            />
          ))}
        </div>
        <div className="sol-tableau">
          {game.tableau.map((pile, col) => (
            <div key={col} className="sol-col" onClick={() => selected && moveToTableau(col)}>
              {pile.length === 0 && <div className="sol-card empty" />}
              {pile.map((card, index) => (
                <CardFace
                  key={card.id}
                  card={card}
                  selected={selected?.from === 'tableau' && selected.col === col && index >= selected.index}
                  style={{ top: index * 22 }}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (!card.up) return;
                    if (selected) moveToTableau(col);
                    else setSelected({ from: 'tableau', col, index });
                  }}
                  onDouble={() => {
                    if (index === pile.length - 1) sendTopToFoundation(card, () => undefined);
                  }}
                />
              ))}
            </div>
          ))}
        </div>
        {won && <div className="sol-win">★ You won the hand ★</div>}
      </div>
    </div>
  );
}

function CardFace({
  card,
  selected,
  placeholder,
  style,
  onClick,
  onDouble,
}: {
  card?: Card;
  selected?: boolean;
  placeholder?: string;
  style?: { top: number };
  onClick?: (event: MouseEvent) => void;
  onDouble?: () => void;
}) {
  if (!card) {
    return (
      <button className="sol-card empty" onClick={onClick}>
        {placeholder ?? ''}
      </button>
    );
  }
  return (
    <button
      className={`sol-card${card.up ? '' : ' back'}${selected ? ' selected' : ''}${card.up && red(card) ? ' red' : ''}`}
      style={style}
      onClick={onClick}
      onDoubleClick={onDouble}
    >
      {card.up ? (
        <>
          <span className="sol-rank">{RANKS[card.rank]}{card.suit}</span>
          <span className="sol-pip">{card.suit}</span>
        </>
      ) : null}
    </button>
  );
}
