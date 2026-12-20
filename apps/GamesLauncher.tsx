import type { AppId } from '../types';
import { AppIcon } from '../os/AppIcon';

const GAMES: { id: AppId; title: string; blurb: string }[] = [
  { id: 'minesweeper', title: 'Minesweeper', blurb: 'Clear the field. Right-click to flag a mine.' },
  { id: 'solitaire', title: 'Solitaire', blurb: 'Spider Solitaire on green felt. Build suited runs from king to ace.' },
  { id: 'pinball', title: 'Space Cadet Pinball', blurb: 'Launch the ball, work the flippers, and chase a high score.' },
  { id: 'cakes', title: 'Comfy Cakes', blurb: 'Match each cake order: pan, batter, icing, and topping.' },
];

export function GamesLauncher({ onOpen }: { onOpen: (id: AppId) => void }) {
  return (
    <div className="games-launcher">
      <h2>Games</h2>
      <p>Classic games installed on this computer.</p>
      <div className="games-grid">
        {GAMES.map((game) => (
          <button key={game.id} onClick={() => onOpen(game.id)}>
            <AppIcon id={game.id} size={42} />
            <strong>{game.title}</strong>
            <span>{game.blurb}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
