import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export type GameMenuItem =
  | { separator: true }
  | {
      label: string;
      shortcut?: string;
      checked?: boolean;
      disabled?: boolean;
      onSelect: () => void;
    };

export interface GameMenu {
  label: string;
  items?: GameMenuItem[];
  /** Menus without items act as a plain button, like "Deal!" in Spider. */
  onSelect?: () => void;
}

export function GameMenuBar({ menus }: { menus: GameMenu[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!bar.current?.contains(event.target as Node)) setOpen(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(null);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div className="game-menubar" ref={bar}>
      {menus.map((menu) => (
        <div className="game-menu" key={menu.label}>
          <button
            type="button"
            className={open === menu.label ? 'open' : ''}
            aria-expanded={menu.items ? open === menu.label : undefined}
            onClick={() => {
              if (menu.items) {
                setOpen(open === menu.label ? null : menu.label);
              } else {
                setOpen(null);
                menu.onSelect?.();
              }
            }}
            onPointerEnter={() => {
              if (open && menu.items) setOpen(menu.label);
            }}
          >
            {menu.label}
          </button>
          {open === menu.label && menu.items && (
            <div className="game-menu-drop">
              {menu.items.map((item, index) =>
                'separator' in item ? (
                  <hr key={index} />
                ) : (
                  <button
                    type="button"
                    key={item.label}
                    disabled={item.disabled}
                    onClick={() => {
                      setOpen(null);
                      item.onSelect();
                    }}
                  >
                    <i>{item.checked ? '✓' : ''}</i>
                    <span>{item.label}</span>
                    <kbd>{item.shortcut}</kbd>
                  </button>
                ),
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/** A small XP message box. It sits above every window, so a tiny game window never clips it. */
export function GameDialog({
  title,
  children,
  onOk,
  onCancel,
}: {
  title: string;
  children: ReactNode;
  onOk: () => void;
  onCancel?: () => void;
}) {
  const dismiss = onCancel ?? onOk;
  return createPortal(
    <div className="game-dialog-layer">
      <div
        className="game-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onKeyDown={(event) => {
          event.stopPropagation();
          if (event.key === 'Escape') dismiss();
        }}
      >
        <div className="xp-titlebar">
          <div className="xp-title">{title}</div>
          <button type="button" className="xp-btn close" aria-label="Close" onClick={dismiss}>
            ×
          </button>
        </div>
        <div className="game-dialog-body">{children}</div>
        <div className="game-dialog-actions">
          <button type="button" autoFocus onClick={onOk}>
            OK
          </button>
          {onCancel && (
            <button type="button" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
