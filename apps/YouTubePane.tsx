import { useEffect, useState, type FormEvent } from 'react';
import { youtubeSearchQuery, youtubeTarget } from '../os/browserUrl';
import { useOsBrowser } from '../os/OsBrowser';

interface OEmbed {
  title: string;
  author_name: string;
  thumbnail_url?: string;
}

interface YouTubeHit {
  id: string;
  title: string;
  channel: string;
}

const FEATURED = ['jNQXAC9IVRw', 'aqz-KE-bpKQ'];

export function YouTubePane({ url, onReady }: { url: string; onReady?: () => void }) {
  const target = youtubeTarget(url);
  if (target?.videoId || target?.playlistId) {
    return <YouTubeWatch url={url} onReady={onReady} />;
  }
  return <YouTubeHome url={url} onReady={onReady} />;
}

function YouTubeWatch({ url, onReady }: { url: string; onReady?: () => void }) {
  const { openUrl } = useOsBrowser();
  const target = youtubeTarget(url);
  const [meta, setMeta] = useState<OEmbed | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setMeta(null);
    setError('');
    fetch(`/api/youtube?url=${encodeURIComponent(url)}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('YouTube metadata was unavailable.');
        setMeta((await response.json()) as OEmbed);
        onReady?.();
      })
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === 'AbortError') return;
        setError('Title and channel could not be loaded. The player can still run.');
        onReady?.();
      });
    return () => controller.abort();
  }, [url]);

  if (!target) return <div className="yt-page">This YouTube address could not be read.</div>;

  const src = target.videoId
    ? `https://www.youtube.com/embed/${target.videoId}${target.playlistId ? `?list=${target.playlistId}` : ''}`
    : `https://www.youtube.com/embed/videoseries?list=${target.playlistId}`;

  return (
    <div className="yt-page">
      <YouTubeSearchBar
        initial=""
        onHome={() => openUrl('https://www.youtube.com/', { newTab: false })}
      />
      <h2>{meta?.title ?? 'Loading video…'}</h2>
      <p>{meta?.author_name ?? error}</p>
      <iframe
        className="yt-player"
        title={meta?.title ?? 'YouTube player'}
        src={src}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        onLoad={onReady}
      />
    </div>
  );
}

function YouTubeHome({ url, onReady }: { url: string; onReady?: () => void }) {
  const { openUrl } = useOsBrowser();
  const query = youtubeSearchQuery(url);
  const [hits, setHits] = useState<YouTubeHit[]>([]);
  const [featured, setFeatured] = useState<YouTubeHit[]>([]);
  const [status, setStatus] = useState(query ? 'Searching YouTube…' : 'Loading featured videos…');

  useEffect(() => {
    const controller = new AbortController();
    if (!query) {
      Promise.all(
        FEATURED.map(async (id) => {
          const watch = `https://www.youtube.com/watch?v=${id}`;
          try {
            const response = await fetch(`/api/youtube?url=${encodeURIComponent(watch)}`, { signal: controller.signal });
            if (!response.ok) return { id, title: 'Featured video', channel: '' };
            const meta = (await response.json()) as OEmbed;
            return { id, title: meta.title, channel: meta.author_name };
          } catch {
            return { id, title: 'Featured video', channel: '' };
          }
        }),
      ).then((items) => {
        setFeatured(items);
        setStatus('');
        onReady?.();
      });
      return () => controller.abort();
    }

    setStatus('Searching YouTube…');
    fetch(`/api/youtube?q=${encodeURIComponent(query)}`, { signal: controller.signal })
      .then(async (response) => {
        const data = (await response.json()) as { results?: YouTubeHit[]; error?: string };
        setHits(data.results ?? []);
        setStatus(data.results?.length ? '' : data.error || 'No videos matched that search.');
        onReady?.();
      })
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === 'AbortError') return;
        setStatus('YouTube search could not be loaded.');
        onReady?.();
      });
    return () => controller.abort();
  }, [query, url]);

  const cards = query ? hits : featured;

  return (
    <div className="yt-page">
      <YouTubeSearchBar initial={query} onHome={() => openUrl('https://www.youtube.com/', { newTab: false })} />
      <h2>{query ? `Results for “${query}”` : 'YouTube'}</h2>
      <p>{query ? 'Play a result inside Internet Navigator.' : 'Search YouTube or open a featured video.'}</p>
      {status && <p>{status}</p>}
      <div className="yt-grid">
        {cards.map((hit) => (
          <button key={hit.id} className="yt-card" onClick={() => openUrl(`https://www.youtube.com/watch?v=${hit.id}`, { newTab: false })}>
            <img src={`https://i.ytimg.com/vi/${hit.id}/hqdefault.jpg`} alt="" />
            <strong>{hit.title}</strong>
            <span>{hit.channel}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function YouTubeSearchBar({ initial, onHome }: { initial: string; onHome: () => void }) {
  const { openUrl } = useOsBrowser();
  const [draft, setDraft] = useState(initial);

  useEffect(() => setDraft(initial), [initial]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = draft.trim();
    if (!value) return;
    const video = youtubeTarget(value.startsWith('http') ? value : `https://${value}`);
    if (video?.videoId) {
      openUrl(`https://www.youtube.com/watch?v=${video.videoId}`, { newTab: false });
      return;
    }
    openUrl(`https://www.youtube.com/results?search_query=${encodeURIComponent(value)}`, { newTab: false });
  };

  return (
    <form className="yt-search" onSubmit={submit}>
      <button type="button" onClick={onHome}>
        YouTube
      </button>
      <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Search YouTube or paste a video URL" aria-label="YouTube search" />
      <button type="submit">Search</button>
    </form>
  );
}
