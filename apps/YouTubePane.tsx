import { useEffect, useState } from 'react';
import { youtubeTarget } from '../os/browserUrl';

interface OEmbed {
  title: string;
  author_name: string;
  thumbnail_url?: string;
}

export function YouTubePane({ url, onReady }: { url: string; onReady?: () => void }) {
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
      <div className="yt-bar">YouTube</div>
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
