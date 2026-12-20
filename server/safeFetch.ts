import dns from 'node:dns/promises';
import net from 'node:net';

const BLOCKED_HOSTS = new Set(['localhost', 'metadata.google.internal', 'metadata.google.com']);

export interface SafeResponse {
  url: string;
  status: number;
  contentType: string;
  headers: Headers;
  body: Buffer;
}

function ipv4Private(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

function ipPrivate(ip: string): boolean {
  if (net.isIP(ip) === 4) return ipv4Private(ip);
  const normalized = ip.toLowerCase();
  if (normalized === '::1' || normalized === '::') return true;
  if (normalized.startsWith('fc') || normalized.startsWith('fd') || normalized.startsWith('fe80')) return true;
  if (normalized.startsWith('::ffff:')) return ipv4Private(normalized.slice(7));
  return false;
}

export async function assertPublicHttpUrl(raw: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error('That address is not a valid URL.');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http and https addresses can be opened.');
  }
  const host = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (BLOCKED_HOSTS.has(host) || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new Error('That host is not allowed.');
  }
  if (net.isIP(host)) {
    if (ipPrivate(host)) throw new Error('That host is not allowed.');
    return parsed;
  }
  const records = await dns.lookup(host, { all: true });
  if (records.length === 0 || records.some((record) => ipPrivate(record.address))) {
    throw new Error('That host is not allowed.');
  }
  return parsed;
}

export async function safeFetch(raw: string, maxBytes = 2_000_000): Promise<SafeResponse> {
  let current = await assertPublicHttpUrl(raw);
  for (let hop = 0; hop < 5; hop += 1) {
    const response = await fetch(current, {
      redirect: 'manual',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; MutasimNavigator/1.0)',
        Accept: '*/*',
      },
      signal: AbortSignal.timeout(12000),
    });
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) throw new Error('The site redirected without a destination.');
      current = await assertPublicHttpUrl(new URL(location, current).href);
      continue;
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.byteLength > maxBytes) {
      throw new Error('That page is too large to open inside the retro browser.');
    }
    return {
      url: current.href,
      status: response.status,
      contentType: response.headers.get('content-type') ?? 'application/octet-stream',
      headers: response.headers,
      body: buffer,
    };
  }
  throw new Error('Too many redirects.');
}

export function framingBlocked(headers: Headers, pageUrl: string): boolean {
  const xfo = (headers.get('x-frame-options') ?? '').toLowerCase();
  if (xfo.includes('deny') || xfo.includes('sameorigin')) return true;
  const csp = headers.get('content-security-policy') ?? '';
  const match = csp.match(/frame-ancestors\s+([^;]+)/i);
  if (!match) return false;
  const ancestors = match[1].trim().toLowerCase();
  if (ancestors.includes("'none'")) return true;
  if (ancestors.includes('*')) return false;
  try {
    const host = new URL(pageUrl).hostname;
    return !ancestors.includes(host);
  } catch {
    return true;
  }
}
