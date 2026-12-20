import { EDUCATION, PROFILE, TIMELINE } from '../data/content';
import { OsLink } from '../os/OsLink';

export function ResumeDossier() {
  return (
    <div className="dossier">
      <div className="dossier-toolbar">
        <button className="print-btn" onClick={() => window.print()}>
          Print / save resume
        </button>
      </div>
      <header>
        <div className="bistro-kicker">Curriculum vitae</div>
        <h1>{PROFILE.name}</h1>
        <p>
          {PROFILE.degree} · {PROFILE.school}
        </p>
        <p>
          {PROFILE.location} · <OsLink href={`mailto:${PROFILE.email}`}>{PROFILE.email}</OsLink> ·{' '}
          <OsLink href={PROFILE.github}>GitHub</OsLink> · <OsLink href={PROFILE.linkedin}>LinkedIn</OsLink> ·{' '}
          <OsLink href={PROFILE.instagram}>Instagram</OsLink> · <OsLink href={PROFILE.discord}>Discord</OsLink>
        </p>
      </header>

      <h2>Experience & leadership</h2>
      <div className="timeline">
        {TIMELINE.map((item) => (
          <article key={item.id}>
            <strong>
              {item.title} — {item.href ? <OsLink href={item.href}>{item.org}</OsLink> : item.org}
            </strong>
            <div>{item.dates}</div>
            <p>{item.detail}</p>
          </article>
        ))}
      </div>

      <h2>Education</h2>
      <div className="timeline">
        <article>
          <strong>{EDUCATION.title}</strong>
          <div>{EDUCATION.org}</div>
          <div>{EDUCATION.dates}</div>
          <p>{EDUCATION.detail}</p>
        </article>
      </div>
    </div>
  );
}
