import { useEffect, useMemo, useState } from 'react';
import { OWN_REPO_FALLBACK, PROFILE, UPSTREAM_PULLS, UPSTREAM_REPOS } from '../data/content';
import { OsLink } from '../os/OsLink';
import type { OwnRepoFallback, PullRequestStatus, UpstreamPullRequest, UpstreamRepo } from '../types';

interface LiveRepo {
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  homepage: string | null;
  fork: boolean;
}

interface SearchIssue {
  number: number;
  title: string;
  state: string;
  html_url: string;
  repository_url: string;
  pull_request?: { merged_at: string | null };
}

const STATUS_ORDER: PullRequestStatus[] = ['merged', 'open', 'closed'];
const STATUS_LABEL: Record<PullRequestStatus, string> = {
  merged: 'Merged',
  open: 'Open',
  closed: 'Closed',
};

const PR_SEARCH = `https://api.github.com/search/issues?q=author:${PROFILE.githubUser}+type:pr+-user:${PROFILE.githubUser}&sort=created&order=desc&per_page=100`;

async function githubJson<T>(apiUrl: string, signal: AbortSignal): Promise<T> {
  const proxy = `/api/github?url=${encodeURIComponent(apiUrl)}`;
  try {
    const proxied = await fetch(proxy, { signal });
    if (proxied.ok) return (await proxied.json()) as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
  }
  const direct = await fetch(apiUrl, {
    signal,
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!direct.ok) throw new Error(`GitHub returned ${direct.status}`);
  return (await direct.json()) as T;
}

function pullFromIssue(item: SearchIssue): UpstreamPullRequest | null {
  const repoPath = item.repository_url.split('/repos/')[1];
  if (!repoPath || !item.pull_request) return null;
  const [owner, repo] = repoPath.split('/');
  if (!owner || !repo) return null;
  const status: PullRequestStatus = item.pull_request.merged_at
    ? 'merged'
    : item.state === 'open'
      ? 'open'
      : 'closed';
  return {
    owner,
    repo,
    number: item.number,
    title: item.title,
    status,
    href: item.html_url,
  };
}

function mergePulls(fallback: UpstreamPullRequest[], live: UpstreamPullRequest[]) {
  const merged = new Map<string, UpstreamPullRequest>();
  fallback.forEach((pull) => merged.set(pull.href, pull));
  live.forEach((pull) => merged.set(pull.href, pull));
  return [...merged.values()];
}

export function OpenSource() {
  const [repos, setRepos] = useState<OwnRepoFallback[]>(OWN_REPO_FALLBACK);
  const [status, setStatus] = useState<'fallback' | 'live' | 'error'>('fallback');
  const [pulls, setPulls] = useState<UpstreamPullRequest[]>(UPSTREAM_PULLS);
  const [pullStatus, setPullStatus] = useState<'fallback' | 'live' | 'error'>('fallback');

  useEffect(() => {
    const controller = new AbortController();
    githubJson<LiveRepo[]>(
      `https://api.github.com/users/${PROFILE.githubUser}/repos?sort=pushed&per_page=100`,
      controller.signal,
    )
      .then((data) => {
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

    githubJson<{ items?: SearchIssue[] }>(PR_SEARCH, controller.signal)
      .then((data) => {
        const live = (data.items ?? [])
          .map(pullFromIssue)
          .filter((pull): pull is UpstreamPullRequest => pull !== null);
        if (live.length === 0) return;
        setPulls(mergePulls(UPSTREAM_PULLS, live));
        setPullStatus('live');
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setPullStatus('error');
      });

    return () => controller.abort();
  }, []);

  const groups = useMemo(() => {
    const known = new Map(UPSTREAM_REPOS.map((repo) => [`${repo.owner}/${repo.name}`, repo]));
    pulls.forEach((pull) => {
      const key = `${pull.owner}/${pull.repo}`;
      if (!known.has(key)) {
        known.set(key, {
          name: pull.repo,
          owner: pull.owner,
          blurb: 'Upstream repository',
          href: `https://github.com/${pull.owner}/${pull.repo}`,
        });
      }
    });
    return [...known.values()]
      .map((repo) => ({
        repo,
        pulls: pulls.filter((pull) => pull.owner === repo.owner && pull.repo === repo.name),
      }))
      .filter((group) => group.pulls.length > 0);
  }, [pulls]);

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
        repositories:{' '}
        {status === 'live'
          ? 'live GitHub listing'
          : status === 'error'
            ? 'GitHub API unavailable — showing static fallback'
            : 'showing static fallback while fetching'}
      </div>
      <div>
        pull requests:{' '}
        {pullStatus === 'live'
          ? 'live GitHub search, merged with the static catalog'
          : pullStatus === 'error'
            ? 'GitHub API unavailable — showing static fallback'
            : 'showing static fallback while fetching'}
      </div>

      <h2>External pull requests</h2>
      <p>
        {pulls.length} pull requests, grouped by upstream repository and separated into merged, open,
        and closed.
      </p>
      {groups.map(({ repo, pulls: groupPulls }) => (
        <PullGroup key={`${repo.owner}/${repo.name}`} repo={repo} pulls={groupPulls} />
      ))}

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

function PullGroup({ repo, pulls }: { repo: UpstreamRepo; pulls: UpstreamPullRequest[] }) {
  return (
    <section className="pr-group">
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
}
