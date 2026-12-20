import { EDUCATION, PROFILE, TIMELINE } from '../data/content';

export function ResumeDossier() {
  return (
    <div className="dossier">
      <header>
        <div className="bistro-kicker">Curriculum vitae</div>
        <h1>{PROFILE.name}</h1>
        <p>
          {PROFILE.degree} · {PROFILE.school}
        </p>
        <p>
          {PROFILE.location} · <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a> ·{' '}
          <a href={PROFILE.github} target="_blank" rel="noreferrer">
            GitHub
          </a>{' '}
          ·{' '}
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </p>
        <button className="print-btn" onClick={() => window.print()}>
          Print / save resume
        </button>
      </header>

      <h2>Experience & leadership</h2>
      <div className="timeline">
        {TIMELINE.map((item) => (
          <article key={item.id}>
            <strong>
              {item.title} —{' '}
              {item.href ? (
                <a href={item.href} target="_blank" rel="noreferrer">
                  {item.org}
                </a>
              ) : (
                item.org
              )}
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
