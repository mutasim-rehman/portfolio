import { useEffect, useState } from 'react';
import { OsLink } from '../os/OsLink';
import { MarkdownView } from './MarkdownView';

interface GhUser {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  html_url: string;
  blog: string | null;
  location: string | null;
  public_repos: number;
}

interface GhRepo {
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  fork: boolean;
  default_branch: string;
  stargazers_count?: number;
}

interface GhEntry {
  name: string;
  path: string;
  type: 'file' | 'dir' | 'submodule' | 'symlink';
}

interface GhPull {
  number: number;
  title: string;
  body: string | null;
  state: string;
  merged_at: string | null;
  html_url: string;
  user: { login: string } | null;
  base: { ref: string };
  head: { ref: string };
}

interface ParsedGitHub {
  owner: string;
  repo?: string;
  kind: 'root' | 'tree' | 'blob' | 'pull';
  branch: string;
  path: string;
}

function parseGitHub(url: string): ParsedGitHub | null {
  try {
    const parts = new URL(url).pathname.split('/').filter(Boolean).map(decodeURIComponent);
    if (parts.length === 0) return null;
    if (parts.length === 1) return { owner: parts[0], kind: 'root', branch: 'main', path: '' };
    if (parts[2] === 'pull' && parts[3]) {
      return {
        owner: parts[0],
        repo: parts[1],
        kind: 'pull',
        branch: 'main',
        path: parts[3],
      };
    }
    const kind = parts[2] === 'tree' || parts[2] === 'blob' ? parts[2] : 'root';
    return {
      owner: parts[0],
      repo: parts[1],
      kind,
      branch: kind === 'root' ? 'main' : (parts[3] ?? 'main'),
      path: kind === 'root' ? '' : parts.slice(4).join('/'),
    };
  } catch {
    return null;
  }
}

async function githubResponse(apiUrl: string, signal: AbortSignal, accept?: string): Promise<Response> {
  const proxy = `/api/github?url=${encodeURIComponent(apiUrl)}${accept ? `&accept=${encodeURIComponent(accept)}` : ''}`;
  try {
    const proxied = await fetch(proxy, { signal });
    if (proxied.ok) return proxied;
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
  }
  const direct = await fetch(apiUrl, {
    signal,
    headers: {
      Accept: accept ?? 'application/vnd.github+json',
    },
  });
  if (!direct.ok) throw new Error(`GitHub returned ${direct.status}`);
  return direct;
}

async function githubJson<T>(apiUrl: string, signal: AbortSignal): Promise<T> {
  const response = await githubResponse(apiUrl, signal);
  return (await response.json()) as T;
}

async function githubText(apiUrl: string, signal: AbortSignal): Promise<string> {
  const response = await githubResponse(apiUrl, signal, 'application/vnd.github.raw');
  return response.text();
}

function isImage(path: string) {
  return /\.(png|jpe?g|gif|webp|svg)$/i.test(path);
}

function isMarkdown(path: string) {
  return /\.(md|markdown)$/i.test(path);
}

function isText(path: string) {
  return /\.(txt|json|ya?ml|toml|xml|csv|ts|tsx|js|jsx|py|rs|go|java|c|cpp|h|css|html|sh|tex|bib)$/i.test(path);
}

export function GitHubViewer({ url, onReady }: { url: string; onReady?: () => void }) {
  const parsed = parseGitHub(url);
  const [user, setUser] = useState<GhUser | null>(null);
  const [repo, setRepo] = useState<GhRepo | null>(null);
  const [repos, setRepos] = useState<GhRepo[]>([]);
  const [entries, setEntries] = useState<GhEntry[]>([]);
  const [readme, setReadme] = useState('');
  const [fileText, setFileText] = useState('');
  const [pull, setPull] = useState<GhPull | null>(null);
  const [status, setStatus] = useState('Contacting github.com…');

  useEffect(() => {
    if (!parsed) return;
    const controller = new AbortController();

    const load = async () => {
      setUser(null);
      setRepo(null);
      setRepos([]);
      setEntries([]);
      setReadme('');
      setFileText('');
      setPull(null);
      setStatus('Contacting github.com…');
      try {
        if (parsed.repo && parsed.kind === 'pull') {
          const repoJson = await githubJson<GhRepo>(
            `https://api.github.com/repos/${parsed.owner}/${parsed.repo}`,
            controller.signal,
          );
          setRepo(repoJson);
          const pullJson = await githubJson<GhPull>(
            `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/pulls/${parsed.path}`,
            controller.signal,
          );
          setPull(pullJson);
          setStatus('Done');
          onReady?.();
          return;
        }
        if (parsed.repo) {
          const repoJson = await githubJson<GhRepo>(
            `https://api.github.com/repos/${parsed.owner}/${parsed.repo}`,
            controller.signal,
          );
          setRepo(repoJson);
          const branch = parsed.kind === 'root' ? repoJson.default_branch : parsed.branch;
          const folder = parsed.kind === 'blob' ? parsed.path.split('/').slice(0, -1).join('/') : parsed.path;
          const contents = await githubJson<GhEntry[] | GhEntry>(
            `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/contents/${folder}?ref=${encodeURIComponent(branch)}`,
            controller.signal,
          );
          setEntries(Array.isArray(contents) ? contents : []);

          if (parsed.kind === 'blob' && (isMarkdown(parsed.path) || isText(parsed.path))) {
            setFileText(
              await githubText(
                `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/contents/${parsed.path}?ref=${encodeURIComponent(branch)}`,
                controller.signal,
              ),
            );
          } else if (parsed.kind !== 'blob') {
            const readmeApi = folder
              ? `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/contents/${folder}/README.md?ref=${encodeURIComponent(branch)}`
              : `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/readme?ref=${encodeURIComponent(branch)}`;
            try {
              setReadme(await githubText(readmeApi, controller.signal));
            } catch {
              setReadme('');
            }
          }
          setStatus('Done');
          onReady?.();
          return;
        }

        const profile = await githubJson<GhUser>(`https://api.github.com/users/${parsed.owner}`, controller.signal);
        setUser(profile);
        const list = await githubJson<GhRepo[]>(
          `https://api.github.com/users/${parsed.owner}/repos?sort=pushed&per_page=100`,
          controller.signal,
        );
        setRepos(list);
        setStatus('Done');
        onReady?.();
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setStatus(error instanceof Error ? error.message : 'GitHub could not be reached.');
        onReady?.();
      }
    };

    void load();
    return () => controller.abort();
  }, [url]);

  if (!parsed) return <div className="gh-page">This GitHub address could not be read.</div>;

  const branch = repo && parsed.kind === 'root' ? repo.default_branch : parsed.branch;
  const rawFile =
    parsed.repo && parsed.kind === 'blob'
      ? `https://raw.githubusercontent.com/${parsed.owner}/${parsed.repo}/${branch}/${parsed.path}`
      : '';

  return (
    <div className="gh-page">
      <div className="gh-top">
        <strong>GitHub</strong>
        <span>{status}</span>
      </div>

      {!parsed.repo && user && (
        <>
          <div className="gh-profile">
            {user.avatar_url ? <img src={user.avatar_url} alt="" /> : <div className="gh-avatar-fallback">GH</div>}
            <div>
              <h2>{user.name ?? user.login}</h2>
              <div>@{user.login}</div>
              <p>{user.bio}</p>
              <p>
                {user.location} · {user.public_repos} public repositories
              </p>
              {user.blog && (
                <OsLink href={user.blog.startsWith('http') ? user.blog : `https://${user.blog}`}>{user.blog}</OsLink>
              )}
            </div>
          </div>
          <h3>Repositories</h3>
          <div className="gh-repo-list">
            {repos
              .filter((item) => !item.fork)
              .map((item) => (
                <article key={item.full_name}>
                  <OsLink href={item.html_url}>{item.name}</OsLink>
                  <p>{item.description}</p>
                  <small>{item.language ?? 'Code'}</small>
                </article>
              ))}
          </div>
        </>
      )}

      {parsed.repo && repo && parsed.kind === 'pull' && pull && (
        <div className="gh-pull">
          <div className="gh-repo-head">
            <OsLink href={`https://github.com/${parsed.owner}`}>{parsed.owner}</OsLink>
            <span> / </span>
            <OsLink href={`https://github.com/${parsed.owner}/${parsed.repo}`}>{repo.name}</OsLink>
            <span> / pull / {pull.number}</span>
          </div>
          <h2>{pull.title}</h2>
          <p>
            <span className={`pr-badge ${pull.merged_at ? 'merged' : pull.state}`}>
              {pull.merged_at ? 'Merged' : pull.state}
            </span>{' '}
            #{pull.number} by {pull.user?.login ?? 'unknown'} · {pull.head.ref} into {pull.base.ref}
          </p>
          <div className="gh-readme-body">
            {pull.body ? (
              <MarkdownView
                source={pull.body}
                owner={parsed.owner}
                repo={parsed.repo}
                branch={repo.default_branch}
                basePath=""
              />
            ) : (
              <p>This pull request has no description.</p>
            )}
          </div>
        </div>
      )}

      {parsed.repo && repo && parsed.kind !== 'pull' && (
        <div className="gh-repo-layout">
          <aside className="gh-tree">
            <div className="gh-readme-bar">Directory</div>
            <OsLink href={`https://github.com/${parsed.owner}/${parsed.repo}`}>{parsed.repo}/</OsLink>
            {parsed.path && (
              <OsLink
                href={
                  parsed.path.includes('/')
                    ? `https://github.com/${parsed.owner}/${parsed.repo}/tree/${branch}/${parsed.path.split('/').slice(0, -1).join('/')}`
                    : `https://github.com/${parsed.owner}/${parsed.repo}`
                }
              >
                Up one folder
              </OsLink>
            )}
            {entries.length === 0 && <p>This folder is empty or could not be listed.</p>}
            {entries
              .slice()
              .sort((a, b) => Number(b.type === 'dir') - Number(a.type === 'dir') || a.name.localeCompare(b.name))
              .map((entry) => (
                <OsLink
                  key={entry.path}
                  href={
                    entry.type === 'dir'
                      ? `https://github.com/${parsed.owner}/${parsed.repo}/tree/${branch}/${entry.path}`
                      : `https://github.com/${parsed.owner}/${parsed.repo}/blob/${branch}/${entry.path}`
                  }
                  title={entry.name}
                >
                  <span aria-hidden="true">{entry.type === 'dir' ? '▸' : '·'}</span>
                  <span>{entry.name}</span>
                </OsLink>
              ))}
          </aside>
          <div className="gh-repo-main">
            <div className="gh-repo-head">
              <OsLink href={`https://github.com/${parsed.owner}`}>{parsed.owner}</OsLink>
              <span> / </span>
              <OsLink href={`https://github.com/${parsed.owner}/${parsed.repo}`}>{repo.name}</OsLink>
            </div>
            <dl className="gh-meta">
              <div>
                <dt>Description</dt>
                <dd>{repo.description ?? 'No description'}</dd>
              </div>
              <div>
                <dt>Language</dt>
                <dd>{repo.language ?? 'Code'}</dd>
              </div>
              <div>
                <dt>Default branch</dt>
                <dd>{repo.default_branch}</dd>
              </div>
              {typeof repo.stargazers_count === 'number' && (
                <div>
                  <dt>Stars</dt>
                  <dd>{repo.stargazers_count}</dd>
                </div>
              )}
              {repo.homepage && (
                <div>
                  <dt>Homepage</dt>
                  <dd>
                    <OsLink href={repo.homepage}>{repo.homepage}</OsLink>
                  </dd>
                </div>
              )}
            </dl>
            <div className="gh-readme">
              <div className="gh-readme-bar">{parsed.kind === 'blob' ? parsed.path : 'README.md'}</div>
              <div className="gh-readme-body">
                {parsed.kind === 'blob' && isImage(parsed.path) && <img className="gh-file-image" src={rawFile} alt={parsed.path} />}
                {parsed.kind === 'blob' && isMarkdown(parsed.path) && fileText && (
                  <MarkdownView
                    source={fileText}
                    owner={parsed.owner}
                    repo={parsed.repo}
                    branch={branch}
                    basePath={parsed.path.split('/').slice(0, -1).join('/')}
                  />
                )}
                {parsed.kind === 'blob' && isText(parsed.path) && !isMarkdown(parsed.path) && fileText && (
                  <pre className="gh-code">{fileText}</pre>
                )}
                {parsed.kind === 'blob' && parsed.path.toLowerCase().endsWith('.pdf') && (
                  <iframe className="pdf-frame" title={parsed.path} src={rawFile} />
                )}
                {parsed.kind === 'blob' &&
                  !isImage(parsed.path) &&
                  !isMarkdown(parsed.path) &&
                  !isText(parsed.path) &&
                  !parsed.path.toLowerCase().endsWith('.pdf') && (
                    <p>
                      This file is not a text document.{' '}
                      <OsLink href={rawFile}>Open the raw file</OsLink>
                    </p>
                  )}
                {parsed.kind !== 'blob' &&
                  (readme ? (
                    <MarkdownView
                      source={readme}
                      owner={parsed.owner}
                      repo={parsed.repo}
                      branch={branch}
                      basePath={parsed.path}
                    />
                  ) : (
                    <p>No README in this folder.</p>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
