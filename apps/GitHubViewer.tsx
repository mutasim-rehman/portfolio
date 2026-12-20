import { useEffect, useState } from 'react';
import { OWN_REPO_FALLBACK, PROFILE } from '../data/content';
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
  updated_at?: string;
}

interface GhEntry {
  name: string;
  path: string;
  type: 'file' | 'dir';
  html_url: string;
}

interface ParsedGitHub {
  owner: string;
  repo?: string;
  kind: 'root' | 'tree' | 'blob';
  branch: string;
  path: string;
}

function parseGitHub(url: string): ParsedGitHub | null {
  try {
    const parts = new URL(url).pathname.split('/').filter(Boolean).map(decodeURIComponent);
    if (parts.length === 0) return null;
    if (parts.length === 1) return { owner: parts[0], kind: 'root', branch: 'main', path: '' };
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

export function GitHubViewer({ url, onReady }: { url: string; onReady?: () => void }) {
  const parsed = parseGitHub(url);
  const [user, setUser] = useState<GhUser | null>(null);
  const [repo, setRepo] = useState<GhRepo | null>(null);
  const [repos, setRepos] = useState<GhRepo[]>([]);
  const [entries, setEntries] = useState<GhEntry[]>([]);
  const [readme, setReadme] = useState('');
  const [fileText, setFileText] = useState('');
  const [status, setStatus] = useState('Contacting github.com…');

  useEffect(() => {
    if (!parsed) return;
    const controller = new AbortController();
    const headers = { Accept: 'application/vnd.github+json' };

    const load = async () => {
      try {
        if (parsed.repo) {
          const repoRes = await fetch(`https://api.github.com/repos/${parsed.owner}/${parsed.repo}`, {
            signal: controller.signal,
            headers,
          });
          if (!repoRes.ok) throw new Error('repo');
          const repoJson = (await repoRes.json()) as GhRepo;
          setRepo(repoJson);
          const branch = parsed.kind === 'root' ? repoJson.default_branch : parsed.branch;
          const folder = parsed.kind === 'blob' ? parsed.path.split('/').slice(0, -1).join('/') : parsed.path;
          const contentsUrl = `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/contents/${folder}?ref=${branch}`;
          const contentsRes = await fetch(contentsUrl, { signal: controller.signal, headers });
          if (contentsRes.ok) {
            const contents = (await contentsRes.json()) as GhEntry[] | GhEntry;
            setEntries(Array.isArray(contents) ? contents : []);
          }
          if (parsed.kind === 'blob' && /\.(md|markdown|txt)$/i.test(parsed.path)) {
            const fileRes = await fetch(
              `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/contents/${parsed.path}?ref=${branch}`,
              { signal: controller.signal, headers: { Accept: 'application/vnd.github.raw' } },
            );
            if (fileRes.ok) setFileText(await fileRes.text());
          } else {
            const readmePath = folder ? `${folder}/README.md` : 'readme';
            const readmeRes = await fetch(
              folder
                ? `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/contents/${readmePath}?ref=${branch}`
                : `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/readme`,
              {
                signal: controller.signal,
                headers: { Accept: 'application/vnd.github.raw' },
              },
            );
            if (readmeRes.ok) setReadme(await readmeRes.text());
            else setReadme('');
          }
          setStatus('Done');
          onReady?.();
          return;
        }

        const userRes = await fetch(`https://api.github.com/users/${parsed.owner}`, {
          signal: controller.signal,
          headers,
        });
        if (!userRes.ok) throw new Error('user');
        setUser((await userRes.json()) as GhUser);
        const reposRes = await fetch(
          `https://api.github.com/users/${parsed.owner}/repos?sort=pushed&per_page=12`,
          { signal: controller.signal, headers },
        );
        if (reposRes.ok) setRepos((await reposRes.json()) as GhRepo[]);
        setStatus('Done');
        onReady?.();
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setStatus('GitHub API unavailable — showing the saved catalog');
        if (parsed.owner === PROFILE.githubUser && !parsed.repo) {
          setUser({
            login: PROFILE.githubUser,
            name: PROFILE.name,
            bio: PROFILE.bio,
            avatar_url: '',
            html_url: PROFILE.github,
            blog: PROFILE.site,
            location: PROFILE.location,
            public_repos: OWN_REPO_FALLBACK.length,
          });
          setRepos(
            OWN_REPO_FALLBACK.map((item) => ({
              name: item.name,
              full_name: `${PROFILE.githubUser}/${item.name}`,
              description: item.description,
              html_url: item.html_url,
              homepage: item.homepage,
              language: item.language,
              fork: false,
              default_branch: 'main',
            })),
          );
        }
        if (parsed.repo) {
          const fallback = OWN_REPO_FALLBACK.find((item) => item.name === parsed.repo);
          setRepo({
            name: parsed.repo,
            full_name: `${parsed.owner}/${parsed.repo}`,
            description: fallback?.description ?? 'Public repository',
            html_url: `https://github.com/${parsed.owner}/${parsed.repo}`,
            homepage: fallback?.homepage ?? null,
            language: fallback?.language ?? null,
            fork: false,
            default_branch: 'main',
          });
          setReadme(fallback?.description ?? 'README unavailable while GitHub is unreachable.');
        }
        onReady?.();
      }
    };

    setReadme('');
    setFileText('');
    setEntries([]);
    void load();
    return () => controller.abort();
  }, [parsed?.owner, parsed?.repo, parsed?.kind, parsed?.branch, parsed?.path]);

  if (!parsed) {
    return <div className="gh-page">This GitHub address could not be read.</div>;
  }

  const branch = repo && parsed.kind === 'root' ? repo.default_branch : parsed.branch;

  return (
    <div className="gh-page">
      <div className="gh-top">
        <strong>GitHub</strong>
        <span>{status}</span>
      </div>

      {!parsed.repo && user && (
        <>
          <div className="gh-profile">
            {user.avatar_url ? <img src={user.avatar_url} alt="" /> : <div className="gh-avatar-fallback">M</div>}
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

      {parsed.repo && repo && (
        <div className="gh-repo-layout">
          <aside className="gh-tree">
            <div className="gh-readme-bar">Directory</div>
            <OsLink href={`https://github.com/${parsed.owner}/${parsed.repo}`}>
              {parsed.repo}/
            </OsLink>
            {parsed.path && <div className="gh-tree-path">{parsed.path}</div>}
            {entries.length === 0 && <p>Directory listing unavailable.</p>}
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
                >
                  {entry.type === 'dir' ? '▸ ' : '· '}
                  {entry.name}
                </OsLink>
              ))}
          </aside>
          <div className="gh-repo-main">
            <div className="gh-repo-head">
              <OsLink href={`https://github.com/${parsed.owner}`}>{parsed.owner}</OsLink>
              <span> / </span>
              <strong>{repo.name}</strong>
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
                {parsed.kind === 'blob' && fileText ? (
                  <MarkdownView source={fileText} owner={parsed.owner} repo={parsed.repo} branch={branch} />
                ) : readme ? (
                  <MarkdownView source={readme} owner={parsed.owner} repo={parsed.repo} branch={branch} />
                ) : (
                  <p>{parsed.kind === 'blob' ? 'This file is listed in the directory tree.' : 'Loading README…'}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
