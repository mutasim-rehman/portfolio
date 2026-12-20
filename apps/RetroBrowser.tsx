import { useEffect, useMemo, useRef, useState } from 'react';
import { BISTRO_HOME, PORTAL_HOME, PROFILE } from '../data/content';
import { bistroPageFromUrl, classifyUrl, normalizeUrl, searchQueryFromUrl, titleForUrl } from '../os/browserUrl';
import { useOsBrowser } from '../os/OsBrowser';
import type { BrowserTab } from '../types';
import { GitHubViewer } from './GitHubViewer';
import { GrandBistro } from './GrandBistro';
import { LaunchPage, MailPage } from './LaunchPage';
import { LivePage } from './LivePage';
import { PdfPane } from './PdfPane';
import { PortalHome } from './PortalHome';
import { SearchPage } from './SearchPage';
import { YouTubePane } from './YouTubePane';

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
  const [tabs, setTabs] = useState<BrowserTab[]>([makeTab(BISTRO_HOME)]);
  const [activeId, setActiveId] = useState(tabs[0].id);
  const [address, setAddress] = useState(BISTRO_HOME);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [frameKey, setFrameKey] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [reader, setReader] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth > 860);
  const [sideTab, setSideTab] = useState<'bookmarks' | 'history'>('bookmarks');
  const [visits, setVisits] = useState<string[]>([BISTRO_HOME]);
  const tabsRef = useRef(tabs);
  tabsRef.current = tabs;
  const handledSeq = useRef(0);

  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0];
  const kind = classifyUrl(active.url);

  const remember = (url: string) => {
    setVisits((prev) => [url, ...prev.filter((item) => item !== url)].slice(0, 24));
  };

  const navigate = (raw: string, tabId = active.id, push = true) => {
    const url = normalizeUrl(raw);
    setStopped(false);
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== tabId) return tab;
        const history = push ? [...tab.history.slice(0, tab.index + 1), url] : tab.history;
        const index = push ? history.length - 1 : tab.index;
        return { ...tab, url, title: titleForUrl(url), history, index };
      }),
    );
    setAddress(url);
    remember(url);
    setLoading(true);
    setProgress(12);
  };

  useEffect(() => {
    if (!request || handledSeq.current === request.seq) return;
    handledSeq.current = request.seq;
    const url = normalizeUrl(request.url);
    setStopped(false);
    if (request.newTab) {
      const existing = tabsRef.current.find((tab) => tab.url === url);
      if (existing) {
        setActiveId(existing.id);
        setAddress(existing.url);
      } else {
        const tab = makeTab(url);
        setTabs((prev) => (prev.some((item) => item.url === url) ? prev : [...prev, tab]));
        setActiveId(tab.id);
        setAddress(url);
      }
    } else {
      navigate(url);
    }
    remember(url);
    setLoading(true);
    setProgress(12);
  }, [request?.seq]);

  useEffect(() => {
    setAddress(active.url);
  }, [active.url]);

  useEffect(() => {
    if (!loading) return;
    const tick = window.setInterval(() => {
      setProgress((value) => (value >= 90 ? value : value + 8));
    }, 180);
    const done = window.setTimeout(() => {
      setLoading(false);
      setProgress(100);
    }, kind === 'web' || kind === 'pdf' || kind === 'youtube' ? 12000 : 4000);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(done);
    };
  }, [loading, active.url, frameKey, kind]);

  const finishLoad = () => {
    setLoading(false);
    setProgress(100);
  };

  const goBack = () => {
    if (active.index === 0) return;
    const index = active.index - 1;
    const url = active.history[index];
    setStopped(false);
    setTabs((prev) =>
      prev.map((tab) => (tab.id === active.id ? { ...tab, index, url, title: titleForUrl(url) } : tab)),
    );
    setLoading(true);
    setProgress(12);
  };

  const goForward = () => {
    if (active.index >= active.history.length - 1) return;
    const index = active.index + 1;
    const url = active.history[index];
    setStopped(false);
    setTabs((prev) =>
      prev.map((tab) => (tab.id === active.id ? { ...tab, index, url, title: titleForUrl(url) } : tab)),
    );
    setLoading(true);
    setProgress(12);
  };

  const bookmarks = useMemo(
    () => [
      { label: 'Mutasim Portal', url: PORTAL_HOME },
      { label: 'Grand Bistro', url: BISTRO_HOME },
      { label: 'GitHub', url: PROFILE.github },
      { label: 'YouTube sample', url: 'https://www.youtube.com/watch?v=jNQXAC9IVRw' },
      { label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Main_Page' },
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
            const tab = makeTab(PORTAL_HOME);
            setTabs((prev) => [...prev, tab]);
            setActiveId(tab.id);
            remember(PORTAL_HOME);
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
            setStopped(false);
            setFrameKey((value) => value + 1);
            setLoading(true);
            setProgress(12);
          }}
        >
          <img src="/assets/xp/refresh.png" alt="" />
          Refresh
        </button>
        <button
          onClick={() => {
            setStopped(true);
            setLoading(false);
            setProgress(0);
          }}
        >
          Stop
        </button>
        <button onClick={() => navigate(PORTAL_HOME)}>
          <img src="/assets/xp/home.png" alt="" />
          Home
        </button>
        <button onClick={() => setSidebarOpen((open) => !open)}>{sidebarOpen ? 'Hide panel' : 'Bookmarks'}</button>
        <button className={reader ? 'active' : ''} onClick={() => setReader((value) => !value)}>
          Reader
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
      <div className="browser-body">
        {sidebarOpen && (
          <aside className="ie-side">
            <div className="ie-side-tabs">
              <button className={sideTab === 'bookmarks' ? 'active' : ''} onClick={() => setSideTab('bookmarks')}>
                Bookmarks
              </button>
              <button className={sideTab === 'history' ? 'active' : ''} onClick={() => setSideTab('history')}>
                History
              </button>
            </div>
            <div className="ie-side-list">
              {(sideTab === 'bookmarks' ? bookmarks.map((item) => item.url) : visits).map((url) => (
                <button key={url} onClick={() => navigate(url)}>
                  {titleForUrl(url)}
                </button>
              ))}
            </div>
          </aside>
        )}
        <div className="browser-page">
          <div className="browser-stage">
            {stopped && <div className="live-note">Stopped.</div>}
            {!stopped && kind === 'portal' && <PortalHome />}
            {!stopped && kind === 'bistro' && <GrandBistro page={bistroPageFromUrl(active.url)} />}
            {!stopped && kind === 'github' && <GitHubViewer url={active.url} onReady={finishLoad} />}
            {!stopped && kind === 'youtube' && <YouTubePane url={active.url} onReady={finishLoad} />}
            {!stopped && kind === 'search' && <SearchPage query={searchQueryFromUrl(active.url)} onReady={finishLoad} />}
            {!stopped && kind === 'pdf' && <PdfPane url={active.url} />}
            {!stopped && kind === 'blocked' && <LaunchPage url={active.url} />}
            {!stopped && kind === 'mail' && <MailPage url={active.url} />}
            {!stopped && kind === 'web' && (
              <LivePage url={active.url} frameKey={frameKey} reader={reader} onReady={finishLoad} />
            )}
          </div>
          {kind === 'web' && loading && !stopped && <div className="ie-frame-wait">Opening {active.title}…</div>}
        </div>
      </div>
      <div className="ie-status">
        <span className="ie-progress" aria-hidden="true">
          <i style={{ width: `${loading ? progress : stopped ? 0 : 100}%` }} />
        </span>
        <span>{stopped ? 'Stopped' : loading ? `Loading ${progress}% · ${active.url}` : `Done · ${active.url}`}</span>
      </div>
    </div>
  );
}
