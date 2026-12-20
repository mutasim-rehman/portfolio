import { readerHtml, rewriteHtml } from './browseHtml.js';
import { json, type ApiResult } from './runtime.js';
import { framingBlocked, safeFetch } from './safeFetch.js';

const cache = new Map<string, { expires: number; result: ApiResult }>();

function cached(key: string): ApiResult | null {
  const hit = cache.get(key);
  if (!hit || hit.expires < Date.now()) return null;
  return hit.result;
}

function store(key: string, result: ApiResult, ttlMs: number) {
  cache.set(key, { expires: Date.now() + ttlMs, result });
}

export async function githubRoute(params: URLSearchParams): Promise<ApiResult> {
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
  const key = `gh:${parsed.href}:${params.get('accept') ?? ''}`;
  const hit = cached(key);
  if (hit) return hit;
  try {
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
  } catch (error) {
    return json(502, { error: error instanceof Error ? error.message : 'GitHub could not be reached.' });
  }
}

interface YouTubeHit {
  id: string;
  title: string;
  channel: string;
}

function textOf(value: unknown): string {
  if (!value || typeof value !== 'object') return '';
  const record = value as { simpleText?: string; runs?: { text?: string }[] };
  if (record.simpleText) return record.simpleText;
  return (record.runs ?? []).map((run) => run.text ?? '').join('');
}

function collectVideos(node: unknown, hits: YouTubeHit[], seen: Set<string>) {
  if (!node || typeof node !== 'object' || hits.length >= 12) return;
  if (Array.isArray(node)) {
    for (const item of node) collectVideos(item, hits, seen);
    return;
  }
  const record = node as Record<string, unknown>;
  const renderer = record.videoRenderer as Record<string, unknown> | undefined;
  if (renderer && typeof renderer.videoId === 'string' && !seen.has(renderer.videoId)) {
    seen.add(renderer.videoId);
    hits.push({
      id: renderer.videoId,
      title: textOf(renderer.title) || renderer.videoId,
      channel: textOf(renderer.ownerText) || textOf(renderer.shortBylineText),
    });
  }
  for (const value of Object.values(record)) collectVideos(value, hits, seen);
}

function extractInitialData(html: string): unknown {
  const marker = 'ytInitialData';
  const start = html.indexOf(marker);
  if (start < 0) return null;
  const brace = html.indexOf('{', start);
  if (brace < 0) return null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = brace; index < html.length; index += 1) {
    const char = html[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === '{') depth += 1;
    else if (char === '}') {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(html.slice(brace, index + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

async function youtubeSearch(query: string): Promise<ApiResult> {
  const key = `ytq:${query}`;
  const hit = cached(key);
  if (hit) return hit;
  const page = await safeFetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&hl=en`, 2_500_000);
  const hits: YouTubeHit[] = [];
  collectVideos(extractInitialData(page.body.toString('utf8')), hits, new Set());
  const result = json(200, { query, results: hits });
  if (hits.length) store(key, result, 120_000);
  return result;
}

export async function youtubeRoute(params: URLSearchParams): Promise<ApiResult> {
  const query = (params.get('q') ?? '').trim();
  if (query) {
    try {
      return await youtubeSearch(query);
    } catch (error) {
      return json(502, { error: error instanceof Error ? error.message : 'YouTube search failed.', query, results: [] });
    }
  }
  const target = params.get('url') ?? '';
  if (!target) return json(400, { error: 'Missing YouTube URL or search query.' });
  const key = `yt:${target}`;
  const hit = cached(key);
  if (hit) return hit;
  try {
    const endpoint = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(target)}`;
    const page = await safeFetch(endpoint, 200_000);
    const result: ApiResult = {
      status: page.status,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=300' },
      body: page.body,
    };
    if (page.status === 200) store(key, result, 300_000);
    return result;
  } catch (error) {
    return json(502, { error: error instanceof Error ? error.message : 'YouTube metadata was unavailable.' });
  }
}

export async function frameRoute(params: URLSearchParams): Promise<ApiResult> {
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

export async function browseRoute(params: URLSearchParams): Promise<ApiResult> {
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

export async function searchRoute(params: URLSearchParams): Promise<ApiResult> {
  const query = (params.get('q') ?? '').trim();
  if (!query) return json(400, { error: 'Missing search query.' });
  const wikiUrl = `https://en.wikipedia.org/w/api.php?action=opensearch&limit=6&namespace=0&format=json&search=${encodeURIComponent(query)}`;
  const ghUrl = `https://api.github.com/search/repositories?per_page=6&q=${encodeURIComponent(query)}`;
  const [wikiRes, ghRes] = await Promise.allSettled([
    safeFetch(wikiUrl, 200_000),
    fetch(ghUrl, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'MutasimNavigator' },
      signal: AbortSignal.timeout(12000),
    }),
  ]);
  let wikipedia: { title: string; url: string }[] = [];
  if (wikiRes.status === 'fulfilled' && wikiRes.value.status === 200) {
    try {
      const data = JSON.parse(wikiRes.value.body.toString('utf8')) as [string, string[], string[], string[]];
      wikipedia = (data[1] ?? []).map((title, index) => ({ title, url: data[3]?.[index] ?? '' })).filter((item) => item.url);
    } catch {
      wikipedia = [];
    }
  }
  let githubRepos: { title: string; url: string; description: string }[] = [];
  if (ghRes.status === 'fulfilled' && ghRes.value.ok) {
    try {
      const data = (await ghRes.value.json()) as { items?: { full_name: string; html_url: string; description: string | null }[] };
      githubRepos = (data.items ?? []).map((item) => ({
        title: item.full_name,
        url: item.html_url,
        description: item.description ?? '',
      }));
    } catch {
      githubRepos = [];
    }
  }
  return json(200, {
    query,
    duckduckgo: `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`,
    wikipedia,
    github: githubRepos,
  });
}

export async function dispatchApi(pathname: string, params: URLSearchParams): Promise<ApiResult> {
  if (pathname === '/api/github') return githubRoute(params);
  if (pathname === '/api/youtube') return youtubeRoute(params);
  if (pathname === '/api/frame') return frameRoute(params);
  if (pathname === '/api/browse') return browseRoute(params);
  if (pathname === '/api/search') return searchRoute(params);
  return json(404, { error: 'Unknown API route.' });
}
