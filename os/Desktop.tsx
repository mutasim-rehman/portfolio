import { useEffect, useMemo, useState } from 'react';
import { GrandBistro } from '../apps/GrandBistro';
import { OpenSource } from '../apps/OpenSource';
import { ResearchReader } from '../apps/ResearchReader';
import { ResumeDossier } from '../apps/ResumeDossier';
import { APP_META } from '../data/content';
import type { AppId, WallpaperId } from '../types';
import { AppIcon } from './AppIcon';
import { CommandPalette } from './CommandPalette';
import { StartMenu } from './StartMenu';
import { StickyNote } from './StickyNote';
import { Taskbar } from './Taskbar';
import { WindowFrame } from './WindowFrame';
import { useWindowManager } from './useWindowManager';

const ICONS: AppId[] = ['browser', 'opensource', 'research', 'resume'];

function formatClock(date: Date): string {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function Desktop() {
  const wm = useWindowManager();
  const [startOpen, setStartOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(true);
  const [notePos, setNotePos] = useState({ x: 0, y: 120 });
  const [wallpaper, setWallpaper] = useState<WallpaperId>('hills');
  const [clock, setClock] = useState(() => formatClock(new Date()));

  useEffect(() => {
    setNotePos({ x: Math.max(240, window.innerWidth - 250), y: 88 });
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
      browser: <GrandBistro />,
      opensource: <OpenSource />,
      research: <ResearchReader />,
      resume: <ResumeDossier />,
    }),
    [],
  );

  return (
    <div
      className="os-root"
      onMouseDown={() => {
        if (startOpen) setStartOpen(false);
      }}
    >
      <div className={`wallpaper ${wallpaper}`}>
        {wallpaper !== 'cream' && (
          <svg className="wallpaper-hills" viewBox="0 0 1440 420" preserveAspectRatio="none" aria-hidden>
            <path
              d="M0 220 C 180 140, 320 260, 520 180 C 740 90, 900 240, 1120 170 C 1260 126, 1360 190, 1440 160 L 1440 420 L 0 420 Z"
              fill={wallpaper === 'night' ? '#1d4a32' : '#4f9a34'}
            />
            <path
              d="M0 280 C 220 220, 380 320, 620 250 C 860 180, 1040 310, 1440 240 L 1440 420 L 0 420 Z"
              fill={wallpaper === 'night' ? '#163824' : '#3d7d28'}
            />
          </svg>
        )}
      </div>

      <div className="wallpaper-switch">
        {(['hills', 'night', 'cream'] as WallpaperId[]).map((id) => (
          <button key={id} onClick={() => setWallpaper(id)}>
            {id}
          </button>
        ))}
      </div>

      <nav className="desktop-icons" aria-label="Desktop shortcuts">
        {ICONS.map((id) => (
          <button key={id} className="desktop-icon" onDoubleClick={() => wm.openApp(id)} onClick={() => wm.openApp(id)}>
            <span className={`icon-tile ${APP_META[id].icon}`}>
              <AppIcon id={id} />
            </span>
            <span>{APP_META[id].short}</span>
          </button>
        ))}
      </nav>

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
