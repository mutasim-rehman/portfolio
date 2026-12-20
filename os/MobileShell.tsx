import { useState } from 'react';
import { GrandBistro } from '../apps/GrandBistro';
import { OpenSource } from '../apps/OpenSource';
import { ResearchReader } from '../apps/ResearchReader';
import { ResumeDossier } from '../apps/ResumeDossier';
import { APP_META, PROFILE } from '../data/content';
import type { AppId } from '../types';

const APPS: AppId[] = ['browser', 'opensource', 'research', 'resume'];

export function MobileShell() {
  const [app, setApp] = useState<AppId>('browser');

  return (
    <div className="mobile-shell">
      <header className="mobile-top">
        <div>
          <strong>{PROFILE.shortName}</strong>
          <div style={{ fontSize: 11, opacity: 0.85 }}>{APP_META[app].short}</div>
        </div>
        <a href={`mailto:${PROFILE.email}`} style={{ color: '#fff', fontSize: 12 }}>
          Contact
        </a>
      </header>
      <main className="mobile-main">
        {app === 'browser' && <GrandBistro />}
        {app === 'opensource' && <OpenSource />}
        {app === 'research' && <ResearchReader />}
        {app === 'resume' && <ResumeDossier />}
      </main>
      <nav className="mobile-dock" aria-label="Apps">
        {APPS.map((id) => (
          <button key={id} className={app === id ? 'active' : ''} onClick={() => setApp(id)}>
            {APP_META[id].short}
          </button>
        ))}
      </nav>
    </div>
  );
}
