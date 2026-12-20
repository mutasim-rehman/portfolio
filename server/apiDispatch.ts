import { readerHtml, rewriteHtml } from './browseHtml';
import { framingBlocked, safeFetch } from './safeFetch';

export interface ApiResult {
  status: number;
  headers: Record<string, string>;
  body: Buffer | string;
}

const cache = new Map<string, { expires: number; result: ApiResult }>();

function cached(key: string): ApiResult | null {
  const hit = cache.get(key);
  if (!hit || hit.expires < Date.now()) return null;
  return hit.result;
}

function store(key: string, result: ApiResult, ttlMs: number) {
  cache.set(key, { expires: Date.now() + ttlMs, result });
}

function json(status: number, data: unknown): ApiResult {
  return {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    body: JSON.stringify(data),
  };
}

async function github(params: URLSearchParams): Promise<ApiResult> {
  const target = params.get('url') ?? '';
  let parsed: URL;
  try {
    parsed = new URL(target);
  } catch {
    return json(400, { error: 'Missing GitHub URL.' });
  }
  const host = parsed.hostname.replace(/^www\./, '');
  if (host !== 'api.github.com' && host !== 'raw.githubusercontent.com') {
    return json(400, { error: 'Only GitHub API and raw file hosts are allowed.' });
  }
  const key = `gh:${parsed.href}`;
  const hit = cached(key);
  if (hit) return hit;
  const response = await fetch(parsed, {
    headers: {
      Accept: params.get('accept') ?? 'application/vnd.github+json',
      'User-Agent': 'MutasimNavigator',
    },
    signal: AbortSignal.timeout(12000),
  });
  const body = Buffer.from(await response.arrayBuffer());
  const result: ApiResult = {
    status: response.status,
    headers: {
      'content-type': response.headers.get('content-type') ?? 'application/json',
      'cache-control': 'public, max-age=60',
    },
    body,
  };
  if (response.ok) store(key, result, 60_000);
  return result;
}

async function youtube(params: URLSearchParams): Promise<ApiResult> {
  const target = params.get('url') ?? '';
  const key = `yt:${target}`;
  const hit = cached(key);
  if (hit) return hit;
  const endpoint = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(target)}`;
  const page = await safeFetch(endpoint, 200_000);
  const result: ApiResult = {
    status: page.status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=300' },
    body: page.body,
  };
  if (page.status === 200) store(key, result, 300_000);
  return result;
}

async function frame(params: URLSearchParams): Promise<ApiResult> {
  const target = params.get('url') ?? '';
  try {
    const page = await safeFetch(target, 2_000_000);
    return json(200, {
      url: page.url,
      status: page.status,
      embeddable: !framingBlocked(page.headers, page.url),
      contentType: page.contentType,
    });
  } catch (error) {
    return json(200, {
      url: target,
      embeddable: false,
      error: error instanceof Error ? error.message : 'Could not check that site.',
    });
  }
}

async function browse(params: URLSearchParams): Promise<ApiResult> {
  const target = params.get('url') ?? '';
  const reader = params.get('mode') === 'reader';
  try {
    const page = await safeFetch(target, 2_500_000);
    const type = page.contentType.toLowerCase();
    if (type.includes('text/html') || type.includes('application/xhtml')) {
      const html = page.body.toString('utf8');
      const output = reader ? readerHtml(html, page.url) : rewriteHtml(html, page.url);
      return {
        status: 200,
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'no-store',
          'content-security-policy': "default-src * data: blob: 'unsafe-inline' 'unsafe-eval'; frame-ancestors 'self'",
        },
        body: output,
      };
    }
    return {
      status: page.status,
      headers: {
        'content-type': page.contentType,
        'cache-control': 'no-store',
      },
      body: page.body,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'The page could not be opened.';
    return {
      status: 502,
      headers: { 'content-type': 'text/html; charset=utf-8' },
      body: `<!doctype html><html><body style="font-family:Tahoma,sans-serif;padding:24px"><h1>Page unavailable</h1><p>${message}</p></body></html>`,
    };
  }
}

async function search(params: URLSearchParams): Promise<ApiResult> {
  const query = (params.get('q') ?? '').trim();
  if (!query) return json(400, { error: 'Missing search query.' });
  const wikiUrl = `https://en.wikipedia.org/w/api.php?action=opensearch&limit=6&namespace=0&format=json&search=${encodeURIComponent(query)}`;
  const ghUrl = `https://api.github.com/search/repositories?per_page=6&q=${encodeURIComponent(query)}`;
  const [wikiRes, ghRes] = await Promise.allSettled([
    safeFetch(wikiUrl, 200_000),
    fetch(ghUrl, { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'MutasimNavigator' } }),
  ]);
  let wikipedia: { title: string; url: string }[] = [];
  if (wikiRes.status === 'fulfilled' && wikiRes.value.status === 200) {
    const data = JSON.parse(wikiRes.value.body.toString('utf8')) as [string, string[], string[], string[]];
    wikipedia = (data[1] ?? []).map((title, index) => ({ title, url: data[3]?.[index] ?? '' })).filter((item) => item.url);
  }
  let githubRepos: { title: string; url: string; description: string }[] = [];
  if (ghRes.status === 'fulfilled' && ghRes.value.ok) {
    const data = (await ghRes.value.json()) as { items?: { full_name: string; html_url: string; description: string | null }[] };
    githubRepos = (data.items ?? []).map((item) => ({
      title: item.full_name,
      url: item.html_url,
      description: item.description ?? '',
    }));
  }
  return json(200, {
    query,
    duckduckgo: `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`,
    wikipedia,
    github: githubRepos,
  });
}

export async function dispatchApi(pathname: string, params: URLSearchParams): Promise<ApiResult> {
  if (pathname === '/api/github') return github(params);
  if (pathname === '/api/youtube') return youtube(params);
  if (pathname === '/api/frame') return frame(params);
  if (pathname === '/api/browse') return browse(params);
  if (pathname === '/api/search') return search(params);
  return json(404, { error: 'Unknown API route.' });
}
