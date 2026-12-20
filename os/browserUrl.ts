export type PageKind = 'bistro' | 'portal' | 'pdf' | 'github' | 'mail' | 'iframe' | 'blocked';

const BLOCKED_HOSTS = [
  'linkedin.com',
  'instagram.com',
  'facebook.com',
  'twitter.com',
  'x.com',
  'discord.com',
  'discord.gg',
];

export function normalizeUrl(raw: string): string {
  const value = raw.trim();
  if (!value) return 'grandbistro://mutasim-rehman/home';
  if (value.startsWith('grandbistro://') || value.startsWith('portal://') || value.startsWith('mailto:')) {
    return value;
  }
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith('www.') || value.includes('.')) return `https://${value}`;
  return value;
}

export function classifyUrl(url: string): PageKind {
  if (url.startsWith('grandbistro://')) return 'bistro';
  if (url.startsWith('portal://')) return 'portal';
  if (url.startsWith('mailto:')) return 'mail';
  if (url.startsWith('/assets/') && url.toLowerCase().endsWith('.pdf')) return 'pdf';
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    if (parsed.pathname.toLowerCase().endsWith('.pdf')) return 'pdf';
    if (host === 'github.com' || host.endsWith('.github.com')) return 'github';
    if (BLOCKED_HOSTS.some((blocked) => host === blocked || host.endsWith(`.${blocked}`))) {
      return 'blocked';
    }
    return 'iframe';
  } catch {
    return 'blocked';
  }
}

export function titleForUrl(url: string): string {
  if (url.startsWith('portal://')) return 'Ari Portal';
  if (url.startsWith('grandbistro://')) {
    const page = url.split('/').pop() ?? 'home';
    if (page === 'about') return 'About — Grand Bistro';
    if (page === 'specials') return "Chef's Specials — Grand Bistro";
    return 'Grand Bistro — mutasim-rehman';
  }
  if (url.toLowerCase().includes('.pdf')) {
    const name = url.split('/').pop() ?? 'Document';
    return name;
  }
  if (url.startsWith('mailto:')) return 'Outlook Express';
  try {
    const parsed = new URL(url);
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
