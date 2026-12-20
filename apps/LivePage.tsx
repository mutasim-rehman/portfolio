import { useEffect, useRef, useState } from 'react';
import { useOsBrowser } from '../os/OsBrowser';

export function LivePage({
  url,
  frameKey,
  reader,
  onReady,
}: {
  url: string;
  frameKey: number;
  reader: boolean;
  onReady?: () => void;
}) {
  const { openUrl } = useOsBrowser();
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [mode, setMode] = useState<'checking' | 'direct' | 'proxy' | 'failed'>('checking');
  const [note, setNote] = useState('Checking whether this site can open inside the browser…');

  useEffect(() => {
    const controller = new AbortController();
    setMode('checking');
    setNote('Checking whether this site can open inside the browser…');
    fetch(`/api/frame?url=${encodeURIComponent(url)}`, { signal: controller.signal })
      .then(async (response) => {
        const data = (await response.json()) as { embeddable?: boolean; error?: string };
        if (reader || !data.embeddable) {
          setMode('proxy');
          setNote(data.error ?? 'This site blocks direct embedding, so the retro browser is loading it through the reader proxy.');
        } else {
          setMode('direct');
          setNote('');
        }
      })
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === 'AbortError') return;
        setMode('proxy');
        setNote('Direct embedding could not be confirmed, so the retro browser is trying the reader proxy.');
      });
    return () => controller.abort();
  }, [url, reader, frameKey]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow) return;
      const data = event.data as { source?: string; url?: string } | null;
      if (data?.source === 'retro-browse' && data.url) openUrl(data.url, { newTab: false });
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [openUrl]);

  if (mode === 'checking') return <div className="live-note">{note}</div>;

  if (mode === 'failed') {
    return (
      <div className="launch-page">
        <div className="launch-card">
          <div className="launch-kicker">This site would not stay open inside the browser</div>
          <p>{note}</p>
          <a className="ie-btn" href={url} target="_blank" rel="noreferrer" data-external="true">
            Open externally ↗
          </a>
        </div>
      </div>
    );
  }

  const src =
    mode === 'direct' && !reader
      ? url
      : `/api/browse?url=${encodeURIComponent(url)}${reader ? '&mode=reader' : ''}`;

  return (
    <div className="live-page">
      {note && mode === 'proxy' && <div className="live-note">{note}</div>}
      <iframe
        ref={frameRef}
        key={`${src}-${frameKey}`}
        className="ie-frame"
        title={url}
        src={src}
        allow="fullscreen; autoplay; clipboard-read; clipboard-write; encrypted-media; picture-in-picture"
        allowFullScreen
        sandbox={mode === 'proxy' || reader ? 'allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox' : undefined}
        onLoad={() => {
          onReady?.();
          if (mode !== 'proxy' || reader) return;
          try {
            const doc = frameRef.current?.contentDocument;
            const text = doc?.body?.innerText?.trim() ?? '';
            if (doc && text.length < 40) {
              setMode('failed');
              setNote('The page loaded without readable content. It may require scripts this browser cannot run.');
            }
          } catch {
            // Sandboxed proxy pages cannot be inspected; the load event is enough.
          }
        }}
        onError={() => {
          setMode('failed');
          setNote('The page failed to load.');
        }}
      />
    </div>
  );
}
