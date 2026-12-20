import { APP_META } from '../data/content';
import type { AppId, WindowState } from '../types';
import { AppIcon } from './AppIcon';

interface TaskbarProps {
  windows: Record<AppId, WindowState>;
  activeId: AppId | null;
  startOpen: boolean;
  clock: string;
  onStart: () => void;
  onPill: (id: AppId) => void;
}

export function Taskbar({ windows, activeId, startOpen, clock, onStart, onPill }: TaskbarProps) {
  const open = (Object.values(windows) as WindowState[]).filter((win) => win.open);

  return (
    <footer className="taskbar">
      <button className={`start-btn${startOpen ? ' open' : ''}`} onClick={onStart} aria-label="Start">
        <img src="/assets/xp/start-btn.png" alt="" />
      </button>
      <div className="task-pills">
        {open.map((win) => (
          <button
            key={win.id}
            className={`task-pill${activeId === win.id && !win.minimized ? ' active' : ''}`}
            onClick={() => onPill(win.id)}
          >
            <AppIcon id={win.id} size={12} />
            {APP_META[win.id].short}
          </button>
        ))}
      </div>
      <div className="tray" title={new Date().toLocaleDateString()}>
        {clock}
      </div>
    </footer>
  );
}
