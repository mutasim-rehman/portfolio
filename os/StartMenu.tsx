import { PROFILE, APP_META } from '../data/content';
import type { AppId } from '../types';
import { AppIcon } from './AppIcon';
import avatar from '../components/media/m1-removebg-preview.png';

const APPS: AppId[] = ['browser', 'opensource', 'research', 'resume'];

interface StartMenuProps {
  onOpen: (id: AppId) => void;
  onClose: () => void;
}

export function StartMenu({ onOpen, onClose }: StartMenuProps) {
  return (
    <div className="start-menu" role="menu">
      <div className="start-head">
        <img className="start-avatar" src={avatar} alt="Ari" />
        <div>
          <strong>{PROFILE.name}</strong>
          <div style={{ fontSize: 12, opacity: 0.9 }}>{PROFILE.shortName} · {PROFILE.school}</div>
        </div>
      </div>
      <div className="start-cols">
        <div className="start-left">
          {APPS.map((id) => (
            <button
              key={id}
              className="start-item"
              onClick={() => {
                onOpen(id);
                onClose();
              }}
            >
              <AppIcon id={id} />
              {APP_META[id].title}
            </button>
          ))}
        </div>
        <div className="start-right">
          <a className="start-item" href={PROFILE.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a className="start-item" href={PROFILE.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a className="start-item" href={`mailto:${PROFILE.email}`}>
            Email Ari
          </a>
          <a className="start-item" href={PROFILE.fdc} target="_blank" rel="noreferrer">
            FAST Developers Club
          </a>
        </div>
      </div>
      <div className="start-foot">
        <button onClick={onClose}>Close menu</button>
      </div>
    </div>
  );
}
