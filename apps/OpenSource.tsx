import { useEffect, useState } from 'react';
import { OWN_REPO_FALLBACK, PROFILE, UPSTREAM_REPOS } from '../data/content';
import type { OwnRepoFallback } from '../types';

interface LiveRepo {
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  homepage: string | null;
  fork: boolean;
}

export function OpenSource() {
  const [repos, setRepos] = useState<OwnRepoFallback[]>(OWN_REPO_FALLBACK);
  const [status, setStatus] = useState<'fallback' | 'live' | 'error'>('fallback');

  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://api.github.com/users/${PROFILE.githubUser}/repos?sort=pushed&per_page=12`, {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('rate-limited');
        const data = (await response.json()) as LiveRepo[];
        const own = data
          .filter((repo) => !repo.fork)
          .map((repo) => ({
            name: repo.name,
            description: repo.description ?? 'Public repository',
            language: repo.language,
            html_url: repo.html_url,
            homepage: repo.homepage,
          }));
        if (own.length > 0) {
          setRepos(own);
          setStatus('live');
        }
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setStatus('error');
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="term">
      <div>ari@grand-bistro:~$ gh explore {PROFILE.githubUser}</div>
      <p>
        Public open-source trail for{' '}
        <a href={PROFILE.github} target="_blank" rel="noreferrer">
          github.com/{PROFILE.githubUser}
        </a>
        . Live metadata loads from the GitHub API when available; otherwise this terminal keeps a
        static catalog so the window never looks empty.
      </p>
      <div>
        status:{' '}
        {status === 'live'
          ? 'live GitHub listing'
          : status === 'error'
            ? 'GitHub API unavailable — showing static fallback'
            : 'showing static fallback while fetching'}
      </div>

      <h2>Upstream kitchens I work in</h2>
      <p>Forks and contribution targets. No invented pull-request counts.</p>
      {UPSTREAM_REPOS.map((repo) => (
        <div className="repo-row" key={repo.name}>
          <a href={repo.href} target="_blank" rel="noreferrer">
            {repo.owner}/{repo.name}
          </a>
          <span>{repo.blurb}</span>
        </div>
      ))}

      <h2>Own public repositories</h2>
      {repos.map((repo) => (
        <div className="repo-row" key={repo.name}>
          <a href={repo.html_url} target="_blank" rel="noreferrer">
            {repo.name}
          </a>
          <span>
            {repo.language ? `[${repo.language}] ` : ''}
            {repo.description}
            {repo.homepage ? (
              <>
                {' '}
                ·{' '}
                <a href={repo.homepage} target="_blank" rel="noreferrer">
                  live
                </a>
              </>
            ) : null}
          </span>
        </div>
      ))}
    </div>
  );
}
