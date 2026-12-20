import { useMemo, useState } from 'react';
import { CATALOG_PROJECTS } from '../data/content';
import { OsLink } from '../os/OsLink';
import type { CatalogProject, LibraryCategory } from '../types';

const CATEGORIES: { id: 'all' | LibraryCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI & ML' },
  { id: 'web', label: 'Web Applications' },
  { id: 'hardware', label: 'Hardware' },
  { id: 'simulations', label: 'Simulations' },
];

const CATEGORY_LABEL: Record<LibraryCategory, string> = {
  ai: 'AI & ML',
  web: 'Web Applications',
  hardware: 'Hardware',
  simulations: 'Simulations',
};

export function ProjectsApp() {
  const [category, setCategory] = useState<'all' | LibraryCategory>('all');
  const [view, setView] = useState<'thumbs' | 'list'>('thumbs');
  const [selectedId, setSelectedId] = useState(CATALOG_PROJECTS[0].id);

  const items = useMemo(
    () => CATALOG_PROJECTS.filter((project) => category === 'all' || project.library === category),
    [category],
  );
  const selected = items.find((project) => project.id === selectedId) ?? items[0] ?? CATALOG_PROJECTS[0];

  const countFor = (id: 'all' | LibraryCategory) =>
    id === 'all' ? CATALOG_PROJECTS.length : CATALOG_PROJECTS.filter((project) => project.library === id).length;

  return (
    <div className="library-app">
      <div className="library-toolbar">
        <button className={view === 'thumbs' ? 'active' : ''} onClick={() => setView('thumbs')}>
          Thumbnail view
        </button>
        <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}>
          Detailed list view
        </button>
        <span>{items.length} installed</span>
      </div>
      <div className="library-body">
        <aside className="library-side">
          <div className="library-side-title">Categories</div>
          {CATEGORIES.map((item) => (
            <button
              key={item.id}
              className={category === item.id ? 'active' : ''}
              onClick={() => {
                setCategory(item.id);
                const next = CATALOG_PROJECTS.find(
                  (project) => item.id === 'all' || project.library === item.id,
                );
                if (next) setSelectedId(next.id);
              }}
            >
              <span>{item.label}</span>
              <em>{countFor(item.id)}</em>
            </button>
          ))}
        </aside>
        <div className="library-main">
          {view === 'thumbs' ? (
            <div className="library-grid">
              {items.map((project) => (
                <button
                  key={project.id}
                  className={`library-tile${selected.id === project.id ? ' active' : ''}`}
                  onClick={() => setSelectedId(project.id)}
                >
                  <img src={project.image} alt={`${project.title} cover`} />
                  <strong>{project.title}</strong>
                  <small>{project.year}</small>
                </button>
              ))}
            </div>
          ) : (
            <div className="library-list">
              {items.map((project) => (
                <button
                  key={project.id}
                  className={`library-row${selected.id === project.id ? ' active' : ''}`}
                  onClick={() => setSelectedId(project.id)}
                >
                  <img src={project.image} alt={`${project.title} cover`} />
                  <span>
                    <strong>{project.title}</strong>
                    <small>
                      {CATEGORY_LABEL[project.library]} · {project.year} · {project.status}
                    </small>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
        <Details project={selected} />
      </div>
    </div>
  );
}

function Details({ project }: { project: CatalogProject }) {
  const launch = project.live ?? project.github;
  return (
    <aside className="library-details">
      <img src={project.image} alt={project.title} />
      <h2>{project.title}</h2>
      <dl>
        <div>
          <dt>Version</dt>
          <dd>{project.version}</dd>
        </div>
        <div>
          <dt>Release year</dt>
          <dd>{project.year}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>{project.status}</dd>
        </div>
        <div>
          <dt>Category</dt>
          <dd>{CATEGORY_LABEL[project.library]}</dd>
        </div>
      </dl>
      <div className="library-actions">
        {launch && (
          <OsLink className="ie-btn" href={launch}>
            Launch application
          </OsLink>
        )}
        {project.github && (
          <OsLink className="ie-btn secondary" href={project.github}>
            View source
          </OsLink>
        )}
        {project.docs && (
          <OsLink className="ie-btn secondary" href={project.docs}>
            Documentation
          </OsLink>
        )}
      </div>
      <p>{project.blurb}</p>
      <div className="library-stack-label">Technology stack</div>
      <div className="tags">
        {project.tags.map((tag) => (
          <span className="tag" key={tag}>
            {tag}
          </span>
        ))}
      </div>
    </aside>
  );
}
