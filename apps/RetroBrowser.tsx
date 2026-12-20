import { useEffect, useMemo, useRef, useState } from 'react';
import { PROFILE } from '../data/content';
import { bistroPageFromUrl, classifyUrl, titleForUrl } from '../os/browserUrl';
import { useOsBrowser } from '../os/OsBrowser';
import type { BrowserTab } from '../types';
import { GitHubViewer } from './GitHubViewer';
import { GrandBistro } from './GrandBistro';
import { LaunchPage, MailPage } from './LaunchPage';

const HOME = 'grandbistro://mutasim-rehman/home';

function makeTab(url: string): BrowserTab {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title: titleForUrl(url),
    url,
    history: [url],
    index: 0,
  };
}

export function RetroBrowser() {
  const { request } = useOsBrowser();
  const [tabs, setTabs] = useState<BrowserTab[]>([makeTab(HOME)]);
  const [activeId, setActiveId] = useState(tabs[0].id);
  const [address, setAddress] = useState(HOME);
  const [loading, setLoading] = useState(false);
  const [frameKey, setFrameKey] = useState(0);
  const tabsRef = useRef(tabs);
  tabsRef.current = tabs;
  const handledSeq = useRef(0);

  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0];
  const kind = classifyUrl(active.url);

  const navigate = (url: string, tabId = active.id, push = true) => {
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== tabId) return tab;
        const history = push ? [...tab.history.slice(0, tab.index + 1), url] : tab.history;
        const index = push ? history.length - 1 : tab.index;
        return { ...tab, url, title: titleForUrl(url), history, index };
      }),
    );
    setAddress(url);
    setLoading(classifyUrl(url) === 'iframe');
  };

  useEffect(() => {
    if (!request || handledSeq.current === request.seq) return;
    handledSeq.current = request.seq;
    if (request.newTab) {
      const existing = tabsRef.current.find((tab) => tab.url === request.url);
      if (existing) {
        setActiveId(existing.id);
        setAddress(existing.url);
      } else {
        const tab = makeTab(request.url);
        setTabs((prev) => (prev.some((item) => item.url === request.url) ? prev : [...prev, tab]));
        setActiveId(tab.id);
        setAddress(request.url);
      }
    } else {
      navigate(request.url);
    }
    setLoading(classifyUrl(request.url) === 'iframe');
  }, [request?.seq]);

  useEffect(() => {
    setAddress(active.url);
  }, [active.url]);

  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => setLoading(false), 8000);
    return () => window.clearTimeout(timer);
  }, [loading, active.url, frameKey]);

  const goBack = () => {
    if (active.index === 0) return;
    const index = active.index - 1;
    const url = active.history[index];
    setTabs((prev) =>
      prev.map((tab) => (tab.id === active.id ? { ...tab, index, url, title: titleForUrl(url) } : tab)),
    );
    setLoading(classifyUrl(url) === 'iframe');
  };

  const goForward = () => {
    if (active.index >= active.history.length - 1) return;
    const index = active.index + 1;
    const url = active.history[index];
    setTabs((prev) =>
      prev.map((tab) => (tab.id === active.id ? { ...tab, index, url, title: titleForUrl(url) } : tab)),
    );
    setLoading(classifyUrl(url) === 'iframe');
  };

  const bookmarks = useMemo(
    () => [
      { label: 'Grand Bistro', url: HOME },
      { label: 'About', url: 'grandbistro://mutasim-rehman/about' },
      { label: 'Specials', url: 'grandbistro://mutasim-rehman/specials' },
      { label: 'GitHub', url: PROFILE.github },
      { label: 'FDC', url: PROFILE.fdc },
    ],
    [],
  );

  return (
    <div className="browser-chrome">
      <div className="ie-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={tab.id === active.id ? 'active' : ''}
            onClick={() => setActiveId(tab.id)}
          >
            {tab.title}
          </button>
        ))}
        <button
          className="ie-tab-add"
          onClick={() => {
            const tab = makeTab(HOME);
            setTabs((prev) => [...prev, tab]);
            setActiveId(tab.id);
          }}
        >
          +
        </button>
      </div>
      <div className="browser-nav">
        <button onClick={goBack} disabled={active.index === 0} aria-label="Back">
          <img src="/assets/xp/back.png" alt="" />
          Back
        </button>
        <button
          onClick={goForward}
          disabled={active.index >= active.history.length - 1}
          aria-label="Forward"
        >
          <img src="/assets/xp/forward.png" alt="" />
          Forward
        </button>
        <button
          onClick={() => {
            setFrameKey((value) => value + 1);
            setLoading(kind === 'iframe');
          }}
        >
          <img src="/assets/xp/refresh.png" alt="" />
          Refresh
        </button>
        <button onClick={() => navigate(HOME)}>
          <img src="/assets/xp/home.png" alt="" />
          Home
        </button>
        <input
          className="address-bar"
          value={address}
          aria-label="Address"
          onChange={(event) => setAddress(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') navigate(address);
          }}
        />
        <button onClick={() => navigate(address)}>Go</button>
        {/^https?:/i.test(active.url) && (
          <a className="ie-external" href={active.url} target="_blank" rel="noreferrer" data-external="true">
            Open externally ↗
          </a>
        )}
      </div>
      <div className={`ie-loadbar${loading ? ' on' : ''}`} />
      <div className="bookmarks">
        {bookmarks.map((item) => (
          <button key={item.url} className={active.url === item.url ? 'active' : ''} onClick={() => navigate(item.url)}>
            {item.label}
          </button>
        ))}
      </div>
      <div className="browser-page">
        {kind === 'bistro' && <GrandBistro page={bistroPageFromUrl(active.url)} />}
        {kind === 'github' && <GitHubViewer url={active.url} />}
        {kind === 'blocked' && <LaunchPage url={active.url} />}
        {kind === 'mail' && <MailPage url={active.url} />}
        {kind === 'iframe' && (
          <iframe
            key={`${active.url}-${frameKey}`}
            className="ie-frame"
            title={active.title}
            src={active.url}
            onLoad={() => setLoading(false)}
          />
        )}
        {kind === 'iframe' && loading && (
          <div className="ie-frame-wait">Opening {active.title}…</div>
        )}
      </div>
      <div className="ie-status">{loading ? 'Opening page…' : `Done · ${active.url}`}</div>
    </div>
  );
}
