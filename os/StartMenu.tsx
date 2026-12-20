import { PROFILE, APP_META } from '../data/content';
import type { AppId } from '../types';
import { AppIcon } from './AppIcon';
import { OsLink } from './OsLink';
import avatar from '../components/media/m1-removebg-preview.png';

const APPS: AppId[] = ['browser', 'projects', 'opensource', 'research', 'resume', 'recycle'];

interface StartMenuProps {
  onOpen: (id: AppId) => void;
  onClose: () => void;
}

export function StartMenu({ onOpen, onClose }: StartMenuProps) {
  return (
    <div className="start-menu" role="menu">
      <div className="start-head">
        <img className="start-avatar" src={avatar} alt="Ari" />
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
          <OsLink className="start-item" href={PROFILE.github}>
            GitHub
          </OsLink>
          <OsLink className="start-item" href={PROFILE.linkedin}>
            LinkedIn
          </OsLink>
          <OsLink className="start-item" href={`mailto:${PROFILE.email}`}>
            Email Ari
          </OsLink>
          <OsLink className="start-item" href={PROFILE.fdc}>
            FAST Developers Club
          </OsLink>
          <OsLink className="start-item" href={PROFILE.instagram}>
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
