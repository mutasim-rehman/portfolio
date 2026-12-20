import { useMemo } from 'react';
import DOMPurify from 'dompurify';
import { marked } from 'marked';

function resolveUrl(
  value: string,
  owner: string,
  repo: string,
  branch: string,
  basePath: string,
  image: boolean,
) {
  if (!value || value.startsWith('#') || value.startsWith('mailto:') || value.startsWith('data:')) {
    return value;
  }
  if (/^https?:\/\//i.test(value)) return value;
  const joined = new URL(value, `https://github.com/${owner}/${repo}/blob/${branch}/${basePath ? `${basePath}/` : ''}`);
  const parts = joined.pathname.split('/').filter(Boolean);
  const filePath = parts.slice(4).join('/');
  if (image) {
    return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${filePath}`;
  }
  return `https://github.com/${owner}/${repo}/blob/${branch}/${filePath}`;
}

export function MarkdownView({
  source,
  owner,
  repo,
  branch,
  basePath = '',
}: {
  source: string;
  owner: string;
  repo: string;
  branch: string;
  basePath?: string;
}) {
  const html = useMemo(() => {
    const rendered = marked.parse(source, { async: false, gfm: true }) as string;
    const rewritten = rendered
      .replace(/<img\b([^>]*?)\ssrc="([^"]+)"/gi, (_match, attrs: string, src: string) => {
        return `<img${attrs} src="${resolveUrl(src, owner, repo, branch, basePath, true)}"`;
      })
      .replace(/<a\b([^>]*?)\shref="([^"]+)"/gi, (_match, attrs: string, href: string) => {
        return `<a${attrs} href="${resolveUrl(href, owner, repo, branch, basePath, false)}"`;
      });
    return DOMPurify.sanitize(rewritten, { USE_PROFILES: { html: true } });
  }, [source, owner, repo, branch, basePath]);

  return <div className="md-body" dangerouslySetInnerHTML={{ __html: html }} />;
}
