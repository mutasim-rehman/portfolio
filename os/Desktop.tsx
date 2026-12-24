import { useEffect, useMemo, useState } from 'react';
import { OpenSource } from '../apps/OpenSource';
import { ProjectsApp } from '../apps/ProjectsApp';
import { RecycleBin } from '../apps/RecycleBin';
import { ResearchReader } from '../apps/ResearchReader';
import { ResumeDossier } from '../apps/ResumeDossier';
import { ComfyCakes } from '../apps/ComfyCakes';
import { GamesLauncher } from '../apps/GamesLauncher';
import { Minesweeper } from '../apps/Minesweeper';
import { Pinball } from '../apps/Pinball';
import { RetroBrowser } from '../apps/RetroBrowser';
import { Solitaire } from '../apps/Solitaire';
import { APP_META } from '../data/content';
import type { AppId, WallpaperId } from '../types';
import { AppIcon } from './AppIcon';
import { CommandPalette } from './CommandPalette';
import { OsBrowserProvider } from './OsBrowser';
import { StartMenu } from './StartMenu';
import { StickyNote } from './StickyNote';
import { Taskbar } from './Taskbar';
import { WindowFrame } from './WindowFrame';
import { useWindowManager } from './useWindowManager';

const ICONS: AppId[] = ['browser', 'projects', 'opensource', 'research', 'resume', 'games'];

function formatClock(date: Date): string {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function Desktop() {
  const wm = useWindowManager();
  return (
    <OsBrowserProvider onNeedBrowser={() => wm.openApp('browser')}>
      <DesktopInner wm={wm} />
    </OsBrowserProvider>
  );
}

function DesktopInner({ wm }: { wm: ReturnType<typeof useWindowManager> }) {
  const [startOpen, setStartOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(true);
  const [notePos, setNotePos] = useState({ x: 0, y: 120 });
  const [wallpaper, setWallpaper] = useState<WallpaperId>('bliss');
  const [clock, setClock] = useState(() => formatClock(new Date()));

  useEffect(() => {
    setNotePos({ x: Math.max(240, window.innerWidth - 226), y: 96 });
    const timer = window.setInterval(() => setClock(formatClock(new Date())), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
      if (event.key === 'Escape') {
        setStartOpen(false);
        setPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const appBody = useMemo(
    () => ({
      browser: <RetroBrowser />,
      projects: <ProjectsApp />,
      opensource: <OpenSource />,
      research: <ResearchReader />,
      resume: <ResumeDossier />,
      recycle: <RecycleBin />,
      games: <GamesLauncher onOpen={wm.openApp} />,
      minesweeper: <Minesweeper onExit={() => wm.closeApp('minesweeper')} />,
      solitaire: <Solitaire onExit={() => wm.closeApp('solitaire')} />,
      pinball: <Pinball onExit={() => wm.closeApp('pinball')} />,
      cakes: <ComfyCakes onExit={() => wm.closeApp('cakes')} />,
    }),
    [wm.openApp, wm.closeApp],
  );

  return (
    <div
      className="os-root"
      onMouseDown={() => {
        if (startOpen) setStartOpen(false);
      }}
    >
      <div
        className="wallpaper"
        style={{ backgroundImage: `url(/assets/xp/${wallpaper}.jpg)` }}
      />

      <div className="wallpaper-switch">
        {(['bliss', 'autumn', 'azul'] as WallpaperId[]).map((id) => (
          <button key={id} onClick={() => setWallpaper(id)}>
            {id}
          </button>
        ))}
      </div>

      <nav className="desktop-icons" aria-label="Desktop shortcuts">
        {ICONS.map((id) => (
          <button key={id} className="desktop-icon" onDoubleClick={() => wm.openApp(id)} onClick={() => wm.openApp(id)}>
            <AppIcon id={id} size={48} />
            <span>{APP_META[id].short}</span>
          </button>
        ))}
      </nav>

      <button
        className="desktop-icon recycle-icon"
        onDoubleClick={() => wm.openApp('recycle')}
        onClick={() => wm.openApp('recycle')}
      >
        <AppIcon id="recycle" size={48} />
        <span>Recycle Bin</span>
      </button>

      {noteOpen && (
        <StickyNote
          x={notePos.x}
          y={notePos.y}
          onMove={(x, y) => setNotePos({ x, y })}
          onClose={() => setNoteOpen(false)}
        />
      )}

      {wm.openWindows.map((win) => (
        <WindowFrame
          key={win.id}
          win={win}
          active={wm.activeId === win.id}
          onFocus={wm.focus}
          onClose={wm.closeApp}
          onMinimize={wm.minimize}
          onToggleMax={wm.toggleMax}
          onMove={wm.move}
          onResize={wm.resize}
        >
          {appBody[win.id]}
        </WindowFrame>
      ))}

      {startOpen && (
        <div onMouseDown={(event) => event.stopPropagation()}>
          <StartMenu onOpen={wm.openApp} onClose={() => setStartOpen(false)} />
        </div>
      )}

      {paletteOpen && (
        <CommandPalette onOpen={wm.openApp} onClose={() => setPaletteOpen(false)} />
      )}

      <div onMouseDown={(event) => event.stopPropagation()}>
        <Taskbar
          windows={wm.windows}
          activeId={wm.activeId}
          startOpen={startOpen}
          clock={clock}
          onStart={() => setStartOpen((open) => !open)}
          onPill={wm.taskbarClick}
        />
      </div>
    </div>
  );
}
