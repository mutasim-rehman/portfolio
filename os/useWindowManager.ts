import { useCallback, useMemo, useState } from 'react';
import { APP_META } from '../data/content';
import type { AppId, WindowState } from '../types';

const APP_IDS: AppId[] = [
  'browser',
  'projects',
  'opensource',
  'research',
  'resume',
  'recycle',
  'games',
  'minesweeper',
  'solitaire',
  'pinball',
  'cakes',
];

const DEFAULTS: Record<AppId, Pick<WindowState, 'x' | 'y' | 'w' | 'h'>> = {
  browser: { x: 108, y: 24, w: 1040, h: 660 },
  projects: { x: 132, y: 36, w: 1020, h: 640 },
  opensource: { x: 180, y: 64, w: 760, h: 520 },
  research: { x: 120, y: 40, w: 1040, h: 640 },
  resume: { x: 180, y: 32, w: 920, h: 660 },
  recycle: { x: 320, y: 120, w: 480, h: 320 },
  games: { x: 200, y: 50, w: 560, h: 500 },
  minesweeper: { x: 220, y: 40, w: 560, h: 560 },
  solitaire: { x: 160, y: 40, w: 760, h: 580 },
  pinball: { x: 280, y: 24, w: 420, h: 700 },
  cakes: { x: 220, y: 28, w: 580, h: 660 },
};

function clampWindow(win: WindowState, vw: number, vh: number): WindowState {
  const maxW = Math.max(360, vw - 24);
  const maxH = Math.max(240, vh - 56);
  const w = Math.min(win.w, maxW);
  const h = Math.min(win.h, maxH);
  const x = Math.min(Math.max(8, win.x), Math.max(8, vw - 80));
  const y = Math.min(Math.max(8, win.y), Math.max(8, vh - 80));
  return { ...win, x, y, w, h };
}

function initialWindows(): Record<AppId, WindowState> {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const next = {} as Record<AppId, WindowState>;
  APP_IDS.forEach((id, index) => {
    next[id] = clampWindow(
      {
        id,
        title: APP_META[id].title,
        ...DEFAULTS[id],
        z: 10 + index,
        minimized: false,
        maximized: false,
        open: id === 'browser',
      },
      vw,
      vh - 32,
    );
  });
  const noteReserve = vw >= 1180 ? 236 : 0;
  next.browser.w = Math.min(980, vw - 140 - noteReserve);
  next.browser.h = Math.min(640, vh - 90);
  next.browser.x = Math.max(112, Math.round((vw - noteReserve - next.browser.w) / 2) + 36);
  next.browser.y = 28;
  return next;
}

export function useWindowManager() {
  const [windows, setWindows] = useState<Record<AppId, WindowState>>(initialWindows);
  const [activeId, setActiveId] = useState<AppId | null>('browser');

  const focus = useCallback((id: AppId) => {
    setWindows((prev) => {
      const nextZ = Math.max(...Object.values(prev).map((win) => win.z), 10) + 1;
      return {
        ...prev,
        [id]: { ...prev[id], z: nextZ, minimized: false, open: true },
      };
    });
    setActiveId(id);
  }, []);

  const openApp = useCallback(
    (id: AppId) => {
      focus(id);
    },
    [focus],
  );

  const closeApp = useCallback((id: AppId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], open: false, minimized: false },
    }));
    setActiveId((current) => (current === id ? null : current));
  }, []);

  const minimize = useCallback((id: AppId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], minimized: true },
    }));
    setActiveId((current) => (current === id ? null : current));
  }, []);

  const toggleMax = useCallback((id: AppId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], maximized: !prev[id].maximized, minimized: false, open: true },
    }));
    setActiveId(id);
  }, []);

  const move = useCallback((id: AppId, x: number, y: number) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], x, y, maximized: false },
    }));
  }, []);

  const resize = useCallback((id: AppId, w: number, h: number) => {
    setWindows((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        w: Math.max(360, w),
        h: Math.max(240, h),
        maximized: false,
      },
    }));
  }, []);

  const taskbarClick = useCallback(
    (id: AppId) => {
      const win = windows[id];
      if (!win.open) {
        openApp(id);
        return;
      }
      if (win.minimized || activeId !== id) {
        focus(id);
        return;
      }
      minimize(id);
    },
    [windows, activeId, openApp, focus, minimize],
  );

  const openWindows = useMemo(
    () => Object.values(windows).filter((win) => win.open),
    [windows],
  );

  return {
    windows,
    openWindows,
    activeId,
    openApp,
    closeApp,
    minimize,
    toggleMax,
    move,
    resize,
    focus,
    taskbarClick,
  };
}
