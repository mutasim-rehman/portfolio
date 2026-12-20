import { CATALOG_PROJECTS, PORTAL_HOME, PROFILE, RESEARCH_PAPERS } from '../data/content';
import { OsLink } from '../os/OsLink';

export function PortalHome() {
  return (
    <div className="portal">
      <header className="portal-mast">
        <div>
          <div className="portal-kicker">Mutasim Navigator · 2004</div>
          <h1>Mutasim Portal</h1>
          <p>A start page for this computer. Grand Bistro is the featured site.</p>
        </div>
        <OsLink className="portal-feature" href="grandbistro://mutasim-rehman/home">
          <img src="/assets/diner/exterior.jpg" alt="" />
          <span>
            <strong>Grand Bistro</strong>
            Mutasim&apos;s kitchen of ideas, Islamabad
          </span>
        </OsLink>
      </header>

      <div className="portal-grid">
        <section>
          <h2>Directory</h2>
          <OsLink href="grandbistro://mutasim-rehman/home">Grand Bistro home</OsLink>
          <OsLink href="grandbistro://mutasim-rehman/about">About the kitchen</OsLink>
          <OsLink href="grandbistro://mutasim-rehman/specials">Today&apos;s specials</OsLink>
          <OsLink href={PROFILE.github}>GitHub profile</OsLink>
          <OsLink href={PROFILE.fdc}>FAST Developers Club</OsLink>
          <OsLink href="https://www.youtube.com/watch?v=jNQXAC9IVRw">YouTube sample</OsLink>
          <OsLink href="https://en.wikipedia.org/wiki/Main_Page">Wikipedia</OsLink>
        </section>
        <section>
          <h2>Installed software</h2>
          {CATALOG_PROJECTS.map((project) => (
            <OsLink className="portal-cover-link" key={project.id} href={project.live ?? project.github ?? PORTAL_HOME}>
              <img src={project.image} alt="" />
              <span>{project.title}</span>
            </OsLink>
          ))}
        </section>
        <section>
          <h2>Research desk</h2>
          {RESEARCH_PAPERS.map((paper) => (
            <OsLink className="portal-cover-link" key={paper.id} href={paper.live ?? paper.github}>
              <img src={paper.image} alt="" />
              <span>{paper.title}</span>
            </OsLink>
          ))}
          <OsLink href={PROFILE.linkedin}>LinkedIn</OsLink>
          <OsLink href={`mailto:${PROFILE.email}`}>{PROFILE.email}</OsLink>
        </section>
      </div>
    </div>
  );
}
