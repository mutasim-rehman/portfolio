import { useEffect, useState } from 'react';
import { OsLink } from '../os/OsLink';

interface SearchResult {
  query: string;
  duckduckgo: string;
  wikipedia: { title: string; url: string }[];
  github: { title: string; url: string; description: string }[];
}

export function SearchPage({ query, onReady }: { query: string; onReady?: () => void }) {
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setResult(null);
    setError('');
    fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Search failed.');
        setResult((await response.json()) as SearchResult);
        onReady?.();
      })
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === 'AbortError') return;
        setError('Search is unavailable right now.');
        onReady?.();
      });
    return () => controller.abort();
  }, [query]);

  return (
    <div className="search-page">
      <h2>Search results for “{query}”</h2>
      {error && <p>{error}</p>}
      {!result && !error && <p>Searching Wikipedia and GitHub…</p>}
      {result && (
        <>
          <p>
            <OsLink href={result.duckduckgo}>Open these words on DuckDuckGo</OsLink>
          </p>
          <h3>Wikipedia</h3>
          {result.wikipedia.length === 0 && <p>No Wikipedia matches.</p>}
          {result.wikipedia.map((item) => (
            <p key={item.url}>
              <OsLink href={item.url}>{item.title}</OsLink>
            </p>
          ))}
          <h3>GitHub</h3>
          {result.github.length === 0 && <p>No GitHub repositories.</p>}
          {result.github.map((item) => (
            <p key={item.url}>
              <OsLink href={item.url}>{item.title}</OsLink>
              {item.description ? ` — ${item.description}` : ''}
            </p>
          ))}
        </>
      )}
    </div>
  );
}
