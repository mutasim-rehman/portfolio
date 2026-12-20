const NAV_SCRIPT = `<script>
document.addEventListener('click', function (event) {
  var node = event.target;
  var link = node && node.closest ? node.closest('a') : null;
  if (!link || !link.href) return;
  if (link.href.indexOf('javascript:') === 0) return;
  event.preventDefault();
  parent.postMessage({ source: 'retro-browse', url: link.href }, '*');
}, true);
</script>`;

export function rewriteHtml(html: string, pageUrl: string): string {
  const base = `<base href="${pageUrl.replace(/"/g, '&quot;')}">`;
  let next = html.replace(/<meta[^>]+http-equiv=["']?Content-Security-Policy["']?[^>]*>/gi, '');
  if (/<head[^>]*>/i.test(next)) next = next.replace(/<head[^>]*>/i, (tag) => `${tag}${base}`);
  else next = `${base}${next}`;
  if (/<\/body>/i.test(next)) next = next.replace(/<\/body>/i, `${NAV_SCRIPT}</body>`);
  else next += NAV_SCRIPT;
  return next;
}

export function readerHtml(html: string, pageUrl: string): string {
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]+>/g, '').trim() || pageUrl;
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 20000);
  const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${safeTitle}</title>
  <style>body{font-family:Georgia,serif;max-width:680px;margin:24px auto;padding:0 16px;line-height:1.5;color:#222} h1{font-size:22px}</style>
  </head><body><h1>${safeTitle}</h1><p>${escaped}</p></body></html>`;
}
