import { CATALOG_PROJECTS, FLAGSHIP_PROJECTS, PROFILE, RESEARCH_PAPERS, SKILLS } from '../data/content';
import { OsLink } from '../os/OsLink';
import type { BistroPage } from '../types';

const FEATURED = FLAGSHIP_PROJECTS.slice(0, 3);

function Ribbon({ children }: { children: string }) {
  return (
    <div className="diner-ribbon">
      <span>◆</span>
      {children}
      <span>◆</span>
    </div>
  );
}

function Leader({ label, value }: { label: string; value: string }) {
  return (
    <div className="diner-leader">
      <span>{label}</span>
      <i />
      <strong>{value}</strong>
    </div>
  );
}

export function GrandBistro({ page }: { page: BistroPage }) {
  return (
    <div className="diner">
      <header className="diner-top">
        <div className="diner-brand">
          <div className="diner-script">Grand Bistro</div>
          <div className="diner-brand-sub">Mutasim&apos;s kitchen of ideas · Islamabad</div>
        </div>
        <nav className="diner-nav" aria-label="Grand Bistro">
          <OsLink href="grandbistro://mutasim-rehman/home">Home</OsLink>
          <OsLink href="grandbistro://mutasim-rehman/about">About</OsLink>
          <OsLink href="grandbistro://mutasim-rehman/specials">Specials</OsLink>
          <OsLink href={PROFILE.github}>GitHub</OsLink>
          <OsLink href={PROFILE.fdc}>FDC</OsLink>
        </nav>
      </header>
      <div className="diner-rule" />

      {page === 'home' && (
        <>
          <section className="diner-hero">
            <img className="diner-hero-photo" src="/assets/diner/exterior.jpg" alt="A classic American diner exterior" />
            <div className="diner-hero-board">
              <div className="diner-seal">
                <span>Est.</span>
                <strong>2024</strong>
              </div>
              <div className="diner-hero-copy">
                <div className="diner-kicker">Best in town</div>
                <h1>
                  Grand Bistro
                  <em>Special</em>
                </h1>
                <p>Code, curiosity, and a fresh plate of 2026 projects.</p>
              </div>
            </div>
          </section>

          <section className="diner-welcome">
            <img src="/assets/diner/interior.jpg" alt="A 1950s diner dining room" />
            <div>
              <h2>Welcome to Retro Diner!</h2>
              <p>
                Pull up a stool. I am {PROFILE.name}, a computer science student at{' '}
                {PROFILE.school}, a builder, an open-source contributor, and Founder & President of
                FAST Developers Club. {PROFILE.welcome}
              </p>
              <p>{PROFILE.bio}</p>
            </div>
          </section>

          <section className="diner-plates" aria-label="House plates">
            <figure>
              <img src="/assets/diner/burger-fries.jpg" alt="A diner burger with fries" />
              <figcaption>Blue-plate projects</figcaption>
            </figure>
            <figure>
              <img src="/assets/diner/burger-shake.jpg" alt="A burger, fries, and a shake" />
              <figcaption>Counter classics</figcaption>
            </figure>
            <figure>
              <img src="/assets/diner/andys-diner.jpg" alt="A vintage diner counter" />
              <figcaption>Open late</figcaption>
            </figure>
          </section>

          <section className="diner-strip">
            {FEATURED.map((project) => (
              <article className="diner-card" key={project.id}>
                <img src={project.image} alt={`${project.title} cover`} />
                <h3>{project.title}</h3>
                <OsLink href={project.live ?? project.github}>Taste this plate</OsLink>
              </article>
            ))}
          </section>
        </>
      )}

      {page === 'about' && (
        <section className="diner-menu-page">
          <div className="diner-poster">
            <div className="diner-script diner-poster-title">About the Chef</div>
            <div className="diner-angle">Open late · FAST-NUCES Islamabad</div>
            <img className="diner-about-photo" src="/assets/diner/interior.jpg" alt="Inside a classic diner" />
            <p>
              Mutasim studies {PROFILE.degree} at {PROFILE.school} ({PROFILE.years}). The work lives
              where systems, machine learning, graphics, and strange questions meet.
            </p>
            <Ribbon>MAIN COURSE</Ribbon>
            {SKILLS.mains.map((skill) => (
              <Leader key={skill} label={skill} value="House" />
            ))}
            <Ribbon>DESSERTS</Ribbon>
            {SKILLS.desserts.map((skill) => (
              <Leader key={skill} label={skill} value="Side" />
            ))}
            <div className="diner-starburst teal">
              <span>
                DAILY
                <br />
                SPECIAL
              </span>
            </div>
          </div>
        </section>
      )}

      {page === 'specials' && (
        <section className="diner-menu-page">
          <div className="diner-check-frame">
            <div className="diner-menu-board">
              <div className="diner-script diner-poster-title">Today&apos;s Specials</div>
              <div className="diner-angle">Chef&apos;s Selections · 2025–2026</div>
              <div className="diner-starburst">
                <span>
                  NEW IN
                  <br />
                  2026
                </span>
              </div>

              <Ribbon>FLAGSHIP PLATES</Ribbon>
              {CATALOG_PROJECTS.filter((project) => project.category === 'flagship').map((project) => (
                <article className="diner-menu-item" key={project.id}>
                  <img src={project.image} alt={`${project.title} cover`} />
                  <div>
                    <Leader label={project.title} value={project.year} />
                    <p>{project.blurb}</p>
                    <div className="diner-item-links">
                      {project.live && <OsLink href={project.live}>Live demo</OsLink>}
                      {project.github && <OsLink href={project.github}>GitHub recipe</OsLink>}
                    </div>
                  </div>
                </article>
              ))}

              <Ribbon>CLASSICS FROM THE ARCHIVE</Ribbon>
              {CATALOG_PROJECTS.filter((project) => project.category === 'classic').map((project) => (
                <article className="diner-menu-item" key={project.id}>
                  <img src={project.image} alt={`${project.title} cover`} />
                  <div>
                    <Leader label={project.title} value={project.year} />
                    <p>{project.blurb}</p>
                    <div className="diner-item-links">
                      {project.live && <OsLink href={project.live}>Live demo</OsLink>}
                      {project.github && <OsLink href={project.github}>GitHub recipe</OsLink>}
                    </div>
                  </div>
                </article>
              ))}

              <Ribbon>RESEARCH SPECIALS</Ribbon>
              {RESEARCH_PAPERS.map((paper) => (
                <article className="diner-menu-item" key={paper.id}>
                  <img src={paper.image} alt={`${paper.title} cover`} />
                  <div>
                    <Leader label={paper.title} value="Research" />
                    <p>{paper.summary}</p>
                    <div className="diner-item-links">
                      {paper.live && <OsLink href={paper.live}>Live demo</OsLink>}
                      <OsLink href={paper.github}>GitHub recipe</OsLink>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <footer className="diner-foot">
        <div>
          <strong>{PROFILE.location}</strong>
          <div>
            <OsLink href={`mailto:${PROFILE.email}`}>{PROFILE.email}</OsLink>
          </div>
        </div>
        <div className="diner-foot-brand">Grand Bistro</div>
        <div className="diner-foot-links">
          <OsLink href={PROFILE.linkedin}>LinkedIn</OsLink>
          <OsLink href={PROFILE.instagram}>Instagram</OsLink>
          <OsLink href={PROFILE.discord}>Discord</OsLink>
        </div>
      </footer>
    </div>
  );
}
