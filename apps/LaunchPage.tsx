import { PROFILE } from '../data/content';

function siteLabel(url: string): { title: string; blurb: string } {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    if (host.includes('linkedin')) {
      return {
        title: 'LinkedIn',
        blurb: `${PROFILE.name} on LinkedIn. This site blocks embedding, so the retro browser is showing a launch card instead.`,
      };
    }
    if (host.includes('instagram')) {
      return {
        title: 'Instagram',
        blurb: 'Instagram does not allow this page to open inside another window.',
      };
    }
    if (host.includes('discord')) {
      return {
        title: 'Discord',
        blurb: 'Discord invite links need to open outside the PC browser.',
      };
    }
    return {
      title: host,
      blurb: 'This address cannot be framed inside Internet Explorer on this PC.',
    };
  } catch {
    return { title: 'Unknown site', blurb: 'This address could not be opened inside the retro browser.' };
  }
}

export function LaunchPage({ url }: { url: string }) {
  const info = siteLabel(url);
  return (
    <div className="launch-page">
      <div className="launch-card">
        <div className="launch-kicker">Internet Navigator cannot display this page inline</div>
        <h2>{info.title}</h2>
        <p>{info.blurb}</p>
        <p className="launch-url">{url}</p>
        <a className="ie-btn" href={url} target="_blank" rel="noreferrer" data-external="true">
          Open in a new tab ↗
        </a>
      </div>
    </div>
  );
}

export function MailPage({ url }: { url: string }) {
  const address = url.replace(/^mailto:/, '').split('?')[0] || PROFILE.email;
  return (
    <div className="launch-page">
      <div className="launch-card">
        <div className="launch-kicker">Outlook Express</div>
        <h2>Write to Mutasim</h2>
        <p>The PC can hand this letter to your mail program if you want to leave the desktop.</p>
        <p className="launch-url">{address}</p>
        <a className="ie-btn" href={`mailto:${address}`} data-external="true">
          Open mail program ↗
        </a>
      </div>
    </div>
  );
}
