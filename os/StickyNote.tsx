import { useRef, type PointerEvent } from 'react';

interface StickyNoteProps {
  x: number;
  y: number;
  onMove: (x: number, y: number) => void;
  onClose: () => void;
}

export function StickyNote({ x, y, onMove, onClose }: StickyNoteProps) {
  const drag = useRef<{ dx: number; dy: number } | null>(null);

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest('button')) return;
    drag.current = { dx: event.clientX - x, dy: event.clientY - y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  return (
    <aside
      className="sticky-note"
      style={{ left: x, top: y }}
      onPointerDown={onPointerDown}
      onPointerMove={(event) => {
        if (!drag.current) return;
        onMove(event.clientX - drag.current.dx, event.clientY - drag.current.dy);
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
    >
      <button className="sticky-close" onClick={onClose} aria-label="Dismiss note">
        ×
      </button>
      <h3>A note from Ari</h3>
      <p>
        Welcome in. Grand Bistro is already open — that is the portfolio. Recruiters can jump to
        Dossier from Start. Press Ctrl+K if you like shortcuts.
      </p>
    </aside>
  );
}
