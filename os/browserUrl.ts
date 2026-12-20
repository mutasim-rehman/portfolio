export type PageKind = 'bistro' | 'portal' | 'pdf' | 'github' | 'youtube' | 'search' | 'mail' | 'web' | 'blocked';

export function isYouTubeHost(url: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    return host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com' || host.endsWith('.youtube.com');
  } catch {
    return false;
  }
}

export function youtubeSearchQuery(url: string): string {
  try {
    const parsed = new URL(url);
    if (!isYouTubeHost(url)) return '';
    return parsed.searchParams.get('search_query') ?? parsed.searchParams.get('q') ?? '';
  } catch {
    return '';
  }
}

export function youtubeTarget(url: string): { videoId?: string; playlistId?: string } | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id ? { videoId: id, playlistId: parsed.searchParams.get('list') ?? undefined } : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com' || host.endsWith('.youtube.com')) {
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts[0] === 'embed' && parts[1] && parts[1] !== 'videoseries') {
        return { videoId: parts[1], playlistId: parsed.searchParams.get('list') ?? undefined };
      }
      if (parts[0] === 'shorts' && parts[1]) return { videoId: parts[1] };
      const videoId = parsed.searchParams.get('v') ?? undefined;
      const playlistId = parsed.searchParams.get('list') ?? undefined;
      if (videoId || playlistId) return { videoId, playlistId };
    }
    return null;
  } catch {
    return null;
  }
}

export function normalizeUrl(raw: string): string {
  const value = raw.trim();
  if (!value) return 'portal://mutasim/home';
  if (
    value.startsWith('grandbistro://') ||
    value.startsWith('portal://') ||
    value.startsWith('search://') ||
    value.startsWith('mailto:')
  ) {
    return value;
  }
  if (value.startsWith('/assets/')) return value;
  const withProtocol = /^https?:\/\//i.test(value)
    ? value
    : value.startsWith('www.') || /^[a-z0-9.-]+\.[a-z]{2,}([/:].*)?$/i.test(value)
      ? `https://${value}`
      : '';
  if (withProtocol) {
    const youtube = youtubeTarget(withProtocol);
    if (youtube?.videoId) return `https://www.youtube.com/watch?v=${youtube.videoId}${youtube.playlistId ? `&list=${youtube.playlistId}` : ''}`;
    if (youtube?.playlistId) return `https://www.youtube.com/playlist?list=${youtube.playlistId}`;
    return withProtocol;
  }
  return `search://${encodeURIComponent(value)}`;
}

export function classifyUrl(url: string): PageKind {
  if (url.startsWith('grandbistro://')) return 'bistro';
  if (url.startsWith('portal://')) return 'portal';
  if (url.startsWith('search://')) return 'search';
  if (url.startsWith('mailto:')) return 'mail';
  if (url.startsWith('/assets/') && url.toLowerCase().endsWith('.pdf')) return 'pdf';
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    if (isYouTubeHost(url)) return 'youtube';
    if (parsed.pathname.toLowerCase().endsWith('.pdf')) return 'pdf';
    if (host === 'github.com' || host === 'www.github.com') return 'github';
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return 'web';
    return 'blocked';
  } catch {
    return 'blocked';
  }
}

export function titleForUrl(url: string): string {
  if (url.startsWith('portal://')) return 'Mutasim Portal';
  if (url.startsWith('search://')) return `Search: ${decodeURIComponent(url.slice('search://'.length))}`;
  if (url.startsWith('grandbistro://')) {
    const page = url.split('/').pop() ?? 'home';
    if (page === 'about') return 'About — Grand Bistro';
    if (page === 'specials') return "Chef's Specials — Grand Bistro";
    return 'Grand Bistro — mutasim-rehman';
  }
  if (url.toLowerCase().includes('.pdf')) {
    return url.split('/').pop() ?? 'Document';
  }
  if (url.startsWith('mailto:')) return 'Outlook Express';
  try {
    const parsed = new URL(url);
    if (isYouTubeHost(url)) {
      const query = youtubeSearchQuery(url);
      return query ? `YouTube: ${query}` : 'YouTube';
    }
    if (parsed.hostname.includes('github.com')) {
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts.length >= 2) return `${parts[0]}/${parts[1]} — GitHub`;
      if (parts.length === 1) return `${parts[0]} — GitHub`;
      return 'GitHub';
    }
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function bistroPageFromUrl(url: string): 'home' | 'about' | 'specials' {
  const page = url.split('/').pop();
  if (page === 'about' || page === 'specials') return page;
  return 'home';
}

export function searchQueryFromUrl(url: string): string {
  return decodeURIComponent(url.slice('search://'.length));
}
