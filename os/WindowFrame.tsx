import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { AppId, WindowState } from '../types';
import { AppIcon } from './AppIcon';
import { WindowActiveContext } from './windowActive';

/** Games that bring their own menus, like the originals. */
const OWN_MENUS: AppId[] = ['minesweeper', 'solitaire', 'pinball', 'cakes'];
/** Windows that hug their content and can't be resized. */
const FIXED_SIZE: AppId[] = ['minesweeper'];

interface WindowFrameProps {
  win: WindowState;
  active: boolean;
  children: ReactNode;
  onFocus: (id: AppId) => void;
  onClose: (id: AppId) => void;
  onMinimize: (id: AppId) => void;
  onToggleMax: (id: AppId) => void;
  onMove: (id: AppId, x: number, y: number) => void;
  onResize: (id: AppId, w: number, h: number) => void;
}

export function WindowFrame({
  win,
  active,
  children,
  onFocus,
  onClose,
  onMinimize,
  onToggleMax,
  onMove,
  onResize,
}: WindowFrameProps) {
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const resizing = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const [menu, setMenu] = useState<string | null>(null);

  if (!win.open) return null;

  const ownMenus = OWN_MENUS.includes(win.id);
  const fixed = FIXED_SIZE.includes(win.id);

  const onTitlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button')) return;
    onFocus(win.id);
    if (win.maximized) return;
    drag.current = { dx: event.clientX - win.x, dy: event.clientY - win.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onTitlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const x = Math.max(0, event.clientX - drag.current.dx);
    const y = Math.max(0, event.clientY - drag.current.dy);
    onMove(win.id, x, y);
  };

  const onResizePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    onFocus(win.id);
    resizing.current = { x: event.clientX, y: event.clientY, w: win.w, h: win.h };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const place = win.maximized
    ? { left: 0, top: 0, width: '100%', height: 'calc(100% - var(--taskbar-h))', zIndex: win.z }
    : fixed
      ? { left: win.x, top: win.y, zIndex: win.z }
      : { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z };
  // Minimized windows stay mounted, so a game or a page is still there when you come back.
  const style = win.minimized ? { ...place, display: 'none' } : place;

  return (
    <motion.section
      className={`xp-window${active ? '' : ' inactive'}${fixed ? ' fixed' : ''}`}
      style={style}
      initial={{ opacity: 0, scale: 0.96, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      onMouseDown={() => onFocus(win.id)}
      role="dialog"
      aria-label={win.title}
    >
      <div
        className="xp-titlebar"
        onPointerDown={onTitlePointerDown}
        onPointerMove={onTitlePointerMove}
        onPointerUp={() => {
          drag.current = null;
        }}
        onDoubleClick={() => {
          if (!fixed) onToggleMax(win.id);
        }}
      >
        <AppIcon id={win.id} size={14} />
        <div className="xp-title">{win.title}</div>
        <div className="xp-controls">
          <button className="xp-btn min" aria-label="Minimize" onClick={() => onMinimize(win.id)}>
            _
          </button>
          <button
            className="xp-btn max"
            aria-label="Maximize"
            disabled={fixed}
            onClick={() => onToggleMax(win.id)}
          >
            □
          </button>
          <button className="xp-btn close" aria-label="Close" onClick={() => onClose(win.id)}>
            ×
          </button>
        </div>
      </div>
      {!ownMenus && (
      <div className="xp-menubar" onMouseLeave={() => setMenu(null)}>
        {['File', 'Edit', 'View', 'Help'].map((label) => (
          <div className="xp-menu" key={label}>
            <button
              className={menu === label ? 'open' : ''}
              onClick={() => setMenu((current) => (current === label ? null : label))}
            >
              {label}
            </button>
            {menu === label && (
              <div className="xp-menu-drop">
                {label === 'File' && (
                  <button onClick={() => onClose(win.id)}>Close</button>
                )}
                {label === 'Edit' && <button disabled>Copy</button>}
                {label === 'View' && (
                  <>
                    <button onClick={() => onToggleMax(win.id)}>
                      {win.maximized ? 'Restore' : 'Maximize'}
                    </button>
                    <button onClick={() => onMinimize(win.id)}>Minimize</button>
                  </>
                )}
                {label === 'Help' && <button disabled>About this PC</button>}
              </div>
            )}
          </div>
        ))}
      </div>
      )}
      <div className="xp-body">
        <WindowActiveContext.Provider value={active && !win.minimized}>{children}</WindowActiveContext.Provider>
      </div>
      {!ownMenus && <div className="xp-statusbar">Ready</div>}
      {!win.maximized && !fixed && (
        <div
          className="xp-resize"
          onPointerDown={onResizePointerDown}
          onPointerMove={(event) => {
            if (!resizing.current) return;
            onResize(
              win.id,
              resizing.current.w + (event.clientX - resizing.current.x),
              resizing.current.h + (event.clientY - resizing.current.y),
            );
          }}
          onPointerUp={() => {
            resizing.current = null;
          }}
        />
      )}
    </motion.section>
  );
}
