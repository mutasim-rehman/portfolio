import type { AppId } from '../types';

const SRC: Record<AppId, string> = {
  browser: '/assets/xp/ie.png',
  projects: '/assets/xp/my-computer.png',
  opensource: '/assets/xp/command-prompt.png',
  research: '/assets/xp/notepad.png',
  resume: '/assets/xp/folder.png',
  recycle: '/assets/xp/recycle-bin.png',
  games: '/assets/games/games.png',
  minesweeper: '/assets/games/minesweeper.png',
  solitaire: '/assets/games/solitaire.png',
  pinball: '/assets/games/pinball.png',
  cakes: '/assets/games/cakes.png',
};

export function AppIcon({ id, size = 18 }: { id: AppId; size?: number }) {
  return (
    <img
      className="app-icon"
      src={SRC[id]}
      alt=""
      width={size}
      height={size}
      draggable={false}
    />
  );
}
