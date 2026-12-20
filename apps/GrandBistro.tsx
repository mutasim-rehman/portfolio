import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  CLASSIC_PROJECTS,
  CINEMA_PLAYLIST,
  FLAGSHIP_PROJECTS,
  PROFILE,
  SKILLS,
} from '../data/content';
import type { BistroPage } from '../types';

const PAGES: { id: BistroPage; label: string; path: string }[] = [
  { id: 'reception', label: 'Reception', path: 'grandbistro://mutasim-rehman/reception' },
  { id: 'menu', label: 'The Grand Menu', path: 'grandbistro://mutasim-rehman/menu' },
  { id: 'screening', label: 'Screening Room', path: 'grandbistro://mutasim-rehman/screening' },
  { id: 'reservations', label: 'Reservations', path: 'grandbistro://mutasim-rehman/reservations' },
];

export function GrandBistro() {
  const [page, setPage] = useState<BistroPage>('reception');
  const [history, setHistory] = useState<BistroPage[]>(['reception']);
  const [index, setIndex] = useState(0);
  const [film, setFilm] = useState(0);
  const [sent, setSent] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);

  const current = PAGES.find((item) => item.id === page) ?? PAGES[0];

  const showPage = (next: BistroPage) => {
    setPage(next);
    requestAnimationFrame(() => {
      pageRef.current?.scrollTo({ top: 0 });
    });
  };

  const go = (next: BistroPage) => {
    const trimmed = history.slice(0, index + 1);
    const updated = [...trimmed, next];
    setHistory(updated);
    setIndex(updated.length - 1);
    showPage(next);
  };

  const back = () => {
    if (index === 0) return;
    const nextIndex = index - 1;
    setIndex(nextIndex);
    showPage(history[nextIndex]);
  };

  const forward = () => {
    if (index >= history.length - 1) return;
    const nextIndex = index + 1;
    setIndex(nextIndex);
    showPage(history[nextIndex]);
  };

  const mailto = useMemo(() => `mailto:${PROFILE.email}`, []);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') ?? '');
    const email = String(data.get('email') ?? '');
    const message = String(data.get('message') ?? '');
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `${mailto}?subject=${encodeURIComponent('Grand Bistro reservation')}&body=${body}`;
    setSent(true);
  };

  return (
    <div className="browser-chrome">
      <div className="browser-nav">
        <button onClick={back} aria-label="Back" disabled={index === 0}>
          ←
        </button>
        <button onClick={forward} aria-label="Forward" disabled={index >= history.length - 1}>
          →
        </button>
        <button onClick={() => go('reception')} aria-label="Home">
          ⌂
        </button>
        <input className="address-bar" readOnly value={current.path} aria-label="Address" />
      </div>
      <div className="bookmarks">
        {PAGES.map((item) => (
          <button
            key={item.id}
            className={page === item.id ? 'active' : ''}
            onClick={() => go(item.id)}
          >
            {item.label}
          </button>
        ))}
        <button onClick={() => window.open(PROFILE.github, '_blank', 'noreferrer')}>GitHub</button>
      </div>
      <div className="browser-page" ref={pageRef}>
        <div className="bistro">
          <header className="bistro-hero">
            <div className="bistro-kicker">The Grand Bistro · est. curiosity</div>
            <h1>
              Mutasim
              <span className="aka">ur Rehman · Ari</span>
            </h1>
            <p style={{ fontFamily: 'var(--font-cinematic)', fontSize: 12, letterSpacing: '0.18em' }}>
              {PROFILE.roleLine}
            </p>
          </header>

          {page === 'reception' && (
            <section className="bistro-card">
              <div className="bistro-kicker" style={{ textAlign: 'center' }}>
                Part I
              </div>
              <h2 style={{ textAlign: 'center' }}>The Reception</h2>
              <p className="bistro-quote">“{PROFILE.welcome}”</p>
              <p>
                I am Mutasim Ur Rehman — Ari — a computer science student at {PROFILE.school}, a
                builder, an open-source contributor, and Founder & President of FAST Developers Club
                (FDC).
              </p>
              <p>{PROFILE.bio}</p>
              <p>
                This house still serves the vintage cream, gold, and burgundy menu. The 2026 kitchen
                is stocked with Git City, Jarvis, research on local LLMs, and a developer club that
                is only getting started.
              </p>
              <div style={{ textAlign: 'center', marginTop: 18 }}>
                <button className="gold-btn" onClick={() => go('menu')}>
                  View the menu
                </button>
              </div>
            </section>
          )}

          {page === 'menu' && (
            <section>
              <div className="bistro-kicker">Part III</div>
              <h2>The Grand Menu</h2>
              <p>Flagship plates from 2025–2026. Every link below is a real project.</p>
              <div className="menu-grid">
                {FLAGSHIP_PROJECTS.map((project) => (
                  <article key={project.id} className="menu-card">
                    <div className="bistro-kicker">{project.year}</div>
                    <h3>{project.title}</h3>
                    <p>{project.blurb}</p>
                    <div className="tags">
                      {project.tags.map((tag) => (
                        <span className="tag" key={tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="card-links">
                      {project.live && (
                        <a href={project.live} target="_blank" rel="noreferrer">
                          Visit
                        </a>
                      )}
                      <a className="secondary" href={project.github} target="_blank" rel="noreferrer">
                        GitHub
                      </a>
                    </div>
                  </article>
                ))}
              </div>

              <h2 style={{ marginTop: 36 }}>Classics / Archive</h2>
              <p>Earlier simulations, vision toys, and films from the original Grand Bistro kitchen.</p>
              <div className="classic-grid">
                {CLASSIC_PROJECTS.map((project) => (
                  <article key={project.id} className="classic-card">
                    <img src={project.image} alt={project.title} />
                    <div className="bistro-kicker">
                      {project.year} · {project.role}
                    </div>
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    <div className="tags">
                      {project.tags.map((tag) => (
                        <span className="tag" key={tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="card-links">
                      <a href={project.link} target="_blank" rel="noreferrer">
                        View recipe
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {page === 'screening' && (
            <section>
              <div className="bistro-kicker">Part II</div>
              <h2>Screening Room</h2>
              <div className="screening-stage">
                <video key={CINEMA_PLAYLIST[film].id} controls poster={CINEMA_PLAYLIST[film].poster}>
                  <source src={CINEMA_PLAYLIST[film].source} type="video/mp4" />
                </video>
                <h3 style={{ color: 'var(--hotel-gold)', fontFamily: 'var(--font-cinematic)' }}>
                  {CINEMA_PLAYLIST[film].title}
                </h3>
                <p>{CINEMA_PLAYLIST[film].description}</p>
                <div className="film-strip">
                  {CINEMA_PLAYLIST.map((item, itemIndex) => (
                    <button
                      key={item.id}
                      className={film === itemIndex ? 'active' : ''}
                      onClick={() => setFilm(itemIndex)}
                    >
                      <img src={item.poster} alt={item.title} />
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {page === 'reservations' && (
            <section>
              <div className="bistro-kicker">Part IV</div>
              <h2>Reservations</h2>
              <div className="reserve-grid">
                <div className="reserve-panel">
                  <h3 style={{ fontFamily: 'var(--font-cinematic)', color: 'var(--hotel-gold)' }}>
                    Chef&apos;s Specialties
                  </h3>
                  <p>Main Course</p>
                  <ul>
                    {SKILLS.mains.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                  <p>Desserts</p>
                  <ul>
                    {SKILLS.desserts.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                  <p>{PROFILE.email}</p>
                  <p>{PROFILE.location}</p>
                </div>
                <div className="reserve-panel">
                  <h3 style={{ fontFamily: 'var(--font-cinematic)', color: 'var(--hotel-gold)' }}>
                    Book a Table
                  </h3>
                  <form onSubmit={onSubmit}>
                    <input name="name" placeholder="Name of Guest" required />
                    <input name="email" type="email" placeholder="Contact (Email)" required />
                    <textarea name="message" rows={3} placeholder="Dietary Requirements (Message)" required />
                    <button className="gold-btn" type="submit" style={{ width: '100%', border: 0 }}>
                      Confirm Booking
                    </button>
                  </form>
                  {sent && <p>Your mail app should open with the note addressed to Ari.</p>}
                  <div className="socials">
                    <a href={PROFILE.github} target="_blank" rel="noreferrer">
                      GitHub
                    </a>
                    <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                      LinkedIn
                    </a>
                    <a href={PROFILE.instagram} target="_blank" rel="noreferrer">
                      Instagram
                    </a>
                    <a href={PROFILE.discord} target="_blank" rel="noreferrer">
                      Discord
                    </a>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
