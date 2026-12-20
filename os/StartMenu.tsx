import { PROFILE, APP_META } from '../data/content';
import type { AppId } from '../types';
import { AppIcon } from './AppIcon';
import { OsLink } from './OsLink';
import avatar from '../components/media/m1-removebg-preview.png';

const APPS: AppId[] = ['browser', 'projects', 'opensource', 'research', 'resume', 'games', 'recycle'];

interface StartMenuProps {
  onOpen: (id: AppId) => void;
  onClose: () => void;
}

export function StartMenu({ onOpen, onClose }: StartMenuProps) {
  return (
    <div className="start-menu" role="menu">
      <div className="start-head">
        <img className="start-avatar" src={avatar} alt="Mutasim ur Rehman" />
        <img className="start-flag" src="/assets/xp/windows-flag.png" alt="" />
        <div>
          <strong>{PROFILE.name}</strong>
          <div className="start-sub">
            {PROFILE.shortName} · {PROFILE.school}
          </div>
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
              <AppIcon id={id} size={28} />
              {APP_META[id].title}
            </button>
          ))}
        </div>
        <div className="start-right">
          <OsLink className="start-item" href={PROFILE.github} onNavigate={onClose}>
            GitHub
          </OsLink>
          <OsLink className="start-item" href={PROFILE.linkedin} onNavigate={onClose}>
            LinkedIn
          </OsLink>
          <OsLink className="start-item" href={`mailto:${PROFILE.email}`} onNavigate={onClose}>
            Email Mutasim
          </OsLink>
          <OsLink className="start-item" href={PROFILE.fdc} onNavigate={onClose}>
            FAST Developers Club
          </OsLink>
          <OsLink className="start-item" href={PROFILE.instagram} onNavigate={onClose}>
            Instagram
          </OsLink>
        </div>
      </div>
      <div className="start-foot">
        <button onClick={onClose}>Close menu</button>
      </div>
    </div>
  );
}
