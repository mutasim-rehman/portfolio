import { useMemo, useState } from 'react';
import { CATALOG_PROJECTS } from '../data/content';
import { OsLink } from '../os/OsLink';
import type { CatalogProject, ProjectCategory } from '../types';

const FILTERS: { id: 'all' | ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All plates' },
  { id: 'flagship', label: '2025–2026' },
  { id: 'classic', label: 'Classics' },
];

export function ProjectsApp() {
  const [filter, setFilter] = useState<'all' | ProjectCategory>('all');
  const [selected, setSelected] = useState<CatalogProject>(CATALOG_PROJECTS[0]);

  const items = useMemo(
    () => CATALOG_PROJECTS.filter((project) => filter === 'all' || project.category === filter),
    [filter],
  );

  return (
    <div className="projects-app">
      <div className="projects-toolbar">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            className={filter === item.id ? 'active' : ''}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="projects-split">
        <div className="projects-list">
          {items.map((project) => (
            <button
              key={project.id}
              className={`projects-row${selected.id === project.id ? ' active' : ''}`}
              onClick={() => setSelected(project)}
            >
              <img src={project.image} alt="" />
              <span>
                <strong>{project.title}</strong>
                <small>
                  {project.year}
                  {project.role ? ` · ${project.role}` : ''}
                </small>
              </span>
            </button>
          ))}
        </div>
        <div className="projects-detail">
          <img src={selected.image} alt={selected.title} />
          <h2>{selected.title}</h2>
          <p>{selected.blurb}</p>
          <div className="tags">
            {selected.tags.map((tag) => (
              <span className="tag" key={tag}>
                {tag}
              </span>
            ))}
          </div>
          <div className="projects-actions">
            {selected.live && (
              <OsLink className="ie-btn" href={selected.live}>
                Open live demo
              </OsLink>
            )}
            {selected.github && (
              <OsLink className="ie-btn secondary" href={selected.github}>
                Open GitHub repo
              </OsLink>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
