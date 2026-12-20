import { useState } from 'react';
import { ComfyCakes } from '../apps/ComfyCakes';
import { GamesLauncher } from '../apps/GamesLauncher';
import { Minesweeper } from '../apps/Minesweeper';
import { OpenSource } from '../apps/OpenSource';
import { Pinball } from '../apps/Pinball';
import { Solitaire } from '../apps/Solitaire';
import { ProjectsApp } from '../apps/ProjectsApp';
import { ResearchReader } from '../apps/ResearchReader';
import { ResumeDossier } from '../apps/ResumeDossier';
import { RetroBrowser } from '../apps/RetroBrowser';
import { APP_META, PROFILE } from '../data/content';
import type { AppId } from '../types';
import { AppIcon } from './AppIcon';
import { OsBrowserProvider } from './OsBrowser';
import { OsLink } from './OsLink';

const APPS: AppId[] = ['browser', 'projects', 'opensource', 'research', 'resume', 'games'];

export function MobileShell() {
  const [app, setApp] = useState<AppId>('browser');
  return (
    <OsBrowserProvider onNeedBrowser={() => setApp('browser')}>
      <div className="mobile-shell">
        <header className="mobile-top">
          <div>
            <strong>{PROFILE.shortName}</strong>
            <div className="mobile-sub">{APP_META[app].short}</div>
          </div>
          <OsLink href={`mailto:${PROFILE.email}`}>Contact</OsLink>
        </header>
        <main className="mobile-main">
          {app === 'browser' && <RetroBrowser />}
          {app === 'projects' && <ProjectsApp />}
          {app === 'opensource' && <OpenSource />}
          {app === 'research' && <ResearchReader />}
          {app === 'resume' && <ResumeDossier />}
          {app === 'games' && <GamesLauncher onOpen={setApp} />}
          {(app === 'minesweeper' || app === 'solitaire' || app === 'pinball' || app === 'cakes') && (
            <button className="games-back" onClick={() => setApp('games')}>
              Back to Games
            </button>
          )}
          {app === 'minesweeper' && <Minesweeper />}
          {app === 'solitaire' && <Solitaire />}
          {app === 'pinball' && <Pinball />}
          {app === 'cakes' && <ComfyCakes />}
        </main>
        <nav className="mobile-dock" aria-label="Apps">
          {APPS.map((id) => (
            <button key={id} className={app === id ? 'active' : ''} onClick={() => setApp(id)}>
              <AppIcon id={id} size={22} />
              {APP_META[id].short}
            </button>
          ))}
        </nav>
      </div>
    </OsBrowserProvider>
  );
}
