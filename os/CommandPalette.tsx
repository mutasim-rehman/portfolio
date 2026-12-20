import { useMemo, useState } from 'react';
import { APP_META } from '../data/content';
import type { AppId } from '../types';

const APPS: AppId[] = ['browser', 'projects', 'opensource', 'research', 'resume', 'games', 'minesweeper', 'solitaire', 'pinball', 'cakes', 'recycle'];

interface CommandPaletteProps {
  onOpen: (id: AppId) => void;
  onClose: () => void;
}

export function CommandPalette({ onOpen, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const items = useMemo(
    () =>
      APPS.filter((id) =>
        `${APP_META[id].title} ${APP_META[id].short}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [query],
  );

  return (
    <div className="palette-backdrop" onClick={onClose}>
      <div className="palette" onClick={(event) => event.stopPropagation()}>
        <input
          autoFocus
          value={query}
          placeholder="Open an app…"
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') onClose();
            if (event.key === 'Enter' && items[0]) {
              onOpen(items[0]);
              onClose();
            }
          }}
        />
        {items.map((id, index) => (
          <button
            key={id}
            className={index === 0 ? 'active' : ''}
            onClick={() => {
              onOpen(id);
              onClose();
            }}
          >
            {APP_META[id].title}
          </button>
        ))}
      </div>
    </div>
  );
}
