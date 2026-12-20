import { useMemo } from 'react';
import DOMPurify from 'dompurify';
import { marked } from 'marked';

function resolveUrl(value: string, owner: string, repo: string, branch: string, image: boolean) {
  if (!value || value.startsWith('#') || value.startsWith('mailto:') || value.startsWith('data:')) {
    return value;
  }
  if (/^https?:\/\//i.test(value)) return value;
  const clean = value.replace(/^\.\//, '');
  if (image) {
    return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${clean}`;
  }
  return `https://github.com/${owner}/${repo}/blob/${branch}/${clean}`;
}

export function MarkdownView({
  source,
  owner,
  repo,
  branch,
}: {
  source: string;
  owner: string;
  repo: string;
  branch: string;
}) {
  const html = useMemo(() => {
    const rendered = marked.parse(source, { async: false, gfm: true }) as string;
    const rewritten = rendered
      .replace(/<img\b([^>]*?)\ssrc="([^"]+)"/gi, (_match, attrs: string, src: string) => {
        return `<img${attrs} src="${resolveUrl(src, owner, repo, branch, true)}"`;
      })
      .replace(/<a\b([^>]*?)\shref="([^"]+)"/gi, (_match, attrs: string, href: string) => {
        return `<a${attrs} href="${resolveUrl(href, owner, repo, branch, false)}"`;
      });
    return DOMPurify.sanitize(rewritten, { USE_PROFILES: { html: true } });
  }, [source, owner, repo, branch]);

  return <div className="md-body" dangerouslySetInnerHTML={{ __html: html }} />;
}
