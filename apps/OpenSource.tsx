import { useEffect, useState } from 'react';
import { OWN_REPO_FALLBACK, PROFILE, UPSTREAM_PULLS, UPSTREAM_REPOS } from '../data/content';
import { OsLink } from '../os/OsLink';
import type { OwnRepoFallback, PullRequestStatus } from '../types';

interface LiveRepo {
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  homepage: string | null;
  fork: boolean;
}

const STATUS_ORDER: PullRequestStatus[] = ['merged', 'open', 'closed'];
const STATUS_LABEL: Record<PullRequestStatus, string> = {
  merged: 'Merged',
  open: 'Open',
  closed: 'Closed',
};

export function OpenSource() {
  const [repos, setRepos] = useState<OwnRepoFallback[]>(OWN_REPO_FALLBACK);
  const [status, setStatus] = useState<'fallback' | 'live' | 'error'>('fallback');

  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://api.github.com/users/${PROFILE.githubUser}/repos?sort=pushed&per_page=100`, {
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
      <div>mutasim@workstation:~$ gh explore {PROFILE.githubUser}</div>
      <div>developer terminal · click a repository or pull request to open it in Internet Navigator</div>
      <p>
        Public open-source trail for <OsLink href={PROFILE.github}>github.com/{PROFILE.githubUser}</OsLink>.
        Live metadata loads from the GitHub API when available; otherwise this terminal keeps a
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

      <h2>External pull requests</h2>
      <p>
        {UPSTREAM_PULLS.length} pull requests, grouped by upstream repository and separated into
        merged, open, and closed.
      </p>
      {UPSTREAM_REPOS.map((repo) => {
        const pulls = UPSTREAM_PULLS.filter(
          (pull) => pull.owner === repo.owner && pull.repo === repo.name,
        );
        if (pulls.length === 0) return null;
        return (
          <section className="pr-group" key={`${repo.owner}/${repo.name}`}>
            <h3>
              <OsLink href={repo.href}>
                {repo.owner}/{repo.name}
              </OsLink>
            </h3>
            <p>{repo.blurb}</p>
            {STATUS_ORDER.map((prStatus) => {
              const group = pulls.filter((pull) => pull.status === prStatus);
              if (group.length === 0) return null;
              return (
                <div key={prStatus}>
                  <div className="pr-status-label">{STATUS_LABEL[prStatus]}</div>
                  {group.map((pull) => (
                    <div className="pr-row" key={pull.href}>
                      <span className={`pr-badge ${pull.status}`}>{STATUS_LABEL[pull.status]}</span>
                      <OsLink href={pull.href}>
                        #{pull.number} {pull.title}
                      </OsLink>
                    </div>
                  ))}
                </div>
              );
            })}
          </section>
        );
      })}

      <h2>Own public repositories</h2>
      {repos.map((repo) => (
        <div className="repo-row" key={repo.name}>
          <OsLink href={repo.html_url}>{repo.name}</OsLink>
          <span>
            {repo.language ? `[${repo.language}] ` : ''}
            {repo.description}
            {repo.homepage ? (
              <>
                {' '}
                · <OsLink href={repo.homepage}>live</OsLink>
              </>
            ) : null}
          </span>
        </div>
      ))}
    </div>
  );
}
