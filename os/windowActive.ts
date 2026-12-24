import { createContext, useContext } from 'react';

/** True when the window around this app has focus. Defaults to true for the mobile shell, which has no windows. */
export const WindowActiveContext = createContext(true);

export function useWindowActive(): boolean {
  return useContext(WindowActiveContext);
}

/** True when a key press belongs to a text field, so games must leave it alone. */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || Boolean(target.closest('input, textarea, select'));
}
