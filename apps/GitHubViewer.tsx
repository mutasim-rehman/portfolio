import { useEffect, useState, type ReactNode } from 'react';
import { OWN_REPO_FALLBACK, PROFILE } from '../data/content';
import { OsLink } from '../os/OsLink';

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
}

function parseGitHub(url: string): { owner: string; repo?: string } | null {
  try {
    const parts = new URL(url).pathname.split('/').filter(Boolean);
    if (parts.length === 0) return null;
    return { owner: parts[0], repo: parts[1] };
  } catch {
    return null;
  }
}

function renderMarkdown(source: string) {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const nodes: ReactNode[] = [];
  let list: string[] = [];

  const flushList = () => {
    if (list.length === 0) return;
    nodes.push(
      <ul key={`ul-${nodes.length}`}>
        {list.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>,
    );
    list = [];
  };

  lines.forEach((line, index) => {
    if (line.startsWith('- ') || line.startsWith('* ')) {
      list.push(line.slice(2));
      return;
    }
    flushList();
    if (!line.trim()) return;
    if (line.startsWith('# ')) nodes.push(<h2 key={index}>{line.slice(2)}</h2>);
    else if (line.startsWith('## ')) nodes.push(<h3 key={index}>{line.slice(3)}</h3>);
    else if (line.startsWith('### ')) nodes.push(<h4 key={index}>{line.slice(4)}</h4>);
    else nodes.push(<p key={index}>{line.replace(/\[(.*?)\]\((.*?)\)/g, '$1')}</p>);
  });
  flushList();
  return nodes;
}

export function GitHubViewer({ url }: { url: string }) {
  const parsed = parseGitHub(url);
  const [user, setUser] = useState<GhUser | null>(null);
  const [repo, setRepo] = useState<GhRepo | null>(null);
  const [repos, setRepos] = useState<GhRepo[]>([]);
  const [readme, setReadme] = useState('');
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
          const readmeRes = await fetch(
            `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/readme`,
            {
              signal: controller.signal,
              headers: { Accept: 'application/vnd.github.raw' },
            },
          );
          if (readmeRes.ok) setReadme(await readmeRes.text());
          setStatus('Done');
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
      }
    };

    void load();
    return () => controller.abort();
  }, [parsed?.owner, parsed?.repo]);

  if (!parsed) {
    return <div className="gh-page">This GitHub address could not be read.</div>;
  }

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
              {user.blog && <OsLink href={user.blog.startsWith('http') ? user.blog : `https://${user.blog}`}>{user.blog}</OsLink>}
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
        <>
          <div className="gh-repo-head">
            <OsLink href={`https://github.com/${parsed.owner}`}>{parsed.owner}</OsLink>
            <span> / </span>
            <strong>{repo.name}</strong>
          </div>
          <p>{repo.description}</p>
          <p>
            {repo.language ?? 'Code'}
            {repo.homepage ? (
              <>
                {' · '}
                <OsLink href={repo.homepage}>Homepage</OsLink>
              </>
            ) : null}
          </p>
          <div className="gh-readme">
            <div className="gh-readme-bar">README.md</div>
            <div className="gh-readme-body">{readme ? renderMarkdown(readme) : <p>Loading README…</p>}</div>
          </div>
        </>
      )}
    </div>
  );
}
