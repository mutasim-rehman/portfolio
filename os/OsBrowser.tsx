import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { normalizeUrl } from './browserUrl';

interface BrowserRequest {
  seq: number;
  url: string;
  newTab: boolean;
}

interface OsBrowserValue {
  request: BrowserRequest | null;
  openUrl: (url: string, options?: { newTab?: boolean }) => void;
}

const OsBrowserContext = createContext<OsBrowserValue | null>(null);

export function OsBrowserProvider({
  children,
  onNeedBrowser,
}: {
  children: ReactNode;
  onNeedBrowser: () => void;
}) {
  const [request, setRequest] = useState<BrowserRequest | null>(null);

  const openUrl = useCallback(
    (url: string, options?: { newTab?: boolean }) => {
      const next = normalizeUrl(url);
      onNeedBrowser();
      setRequest((prev) => ({
        seq: (prev?.seq ?? 0) + 1,
        url: next,
        newTab: options?.newTab ?? true,
      }));
    },
    [onNeedBrowser],
  );

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (!anchor) return;
      if (anchor.dataset.external === 'true') return;
      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#')) return;
      event.preventDefault();
      const inBrowser = Boolean(anchor.closest('.browser-chrome'));
      openUrl(href, { newTab: !inBrowser });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [openUrl]);

  const value = useMemo(() => ({ request, openUrl }), [request, openUrl]);
  return <OsBrowserContext.Provider value={value}>{children}</OsBrowserContext.Provider>;
}

export function useOsBrowser(): OsBrowserValue {
  const value = useContext(OsBrowserContext);
  if (!value) {
    throw new Error('useOsBrowser must be used inside OsBrowserProvider');
  }
  return value;
}
