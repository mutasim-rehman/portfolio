import { useState } from 'react';
import { RESEARCH_LIBRARY, RESEARCH_PAPERS } from '../data/content';
import { OsLink } from '../os/OsLink';

type ResearchTab = 'abstract' | 'experiments' | 'results' | 'references';

const TABS: { id: ResearchTab; label: string }[] = [
  { id: 'abstract', label: 'Abstract' },
  { id: 'experiments', label: 'Experiments' },
  { id: 'results', label: 'Results' },
  { id: 'references', label: 'References' },
];

export function ResearchReader() {
  const [paperId, setPaperId] = useState(RESEARCH_PAPERS[0].id);
  const [tab, setTab] = useState<ResearchTab>('abstract');
  const paper = RESEARCH_PAPERS.find((item) => item.id === paperId) ?? RESEARCH_PAPERS[0];
  const library = RESEARCH_LIBRARY[paper.id as keyof typeof RESEARCH_LIBRARY];

  return (
    <div className="lab-app">
      <div className="lab-toolbar">
        <OsLink className="ie-btn" href={library.paper}>
          Paper
        </OsLink>
        <OsLink className="ie-btn secondary" href={library.dataset}>
          Dataset
        </OsLink>
        <OsLink className="ie-btn secondary" href={paper.github}>
          Repository
        </OsLink>
        {paper.live && (
          <OsLink className="ie-btn secondary" href={paper.live}>
            Project site
          </OsLink>
        )}
      </div>
      <div className="lab-body">
        <aside className="lab-tree">
          <div className="lab-panel-title">Projects</div>
          {RESEARCH_PAPERS.map((item) => (
            <div key={item.id} className="lab-project">
              <button
                className={item.id === paper.id ? 'active' : ''}
                onClick={() => {
                  setPaperId(item.id);
                  setTab('abstract');
                }}
              >
                {item.title}
              </button>
              {item.id === paper.id &&
                library.documents.map((doc) => (
                  <OsLink key={doc.id} href={doc.href}>
                    {doc.label}
                  </OsLink>
                ))}
            </div>
          ))}
        </aside>

        <section className="lab-center">
          <div className="lab-tabs">
            {TABS.map((item) => (
              <button key={item.id} className={tab === item.id ? 'active' : ''} onClick={() => setTab(item.id)}>
                {item.label}
              </button>
            ))}
          </div>
          <div className="lab-scroll">
            <div className="lab-kicker">{paper.kicker}</div>
            <h2>{paper.title}</h2>

            {tab === 'abstract' && (
              <>
                <img className="lab-cover" src={paper.image} alt={`${paper.title} cover`} />
                <p>{paper.summary}</p>
                <h3>Research question</h3>
                <p>{paper.question}</p>
                <StudyDiagram project={paper.id} />
              </>
            )}

            {tab === 'experiments' && (
              <>
                <h3>Methodology notes</h3>
                <ul>
                  {paper.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
                <h3>Experiment log</h3>
                <ol className="lab-log">
                  {library.log.map((entry) => (
                    <li key={entry}>{entry}</li>
                  ))}
                </ol>
                <p className="lab-note">
                  Log lines are quoted from the project repository. They are not a new analysis.
                </p>
              </>
            )}

            {tab === 'results' && (
              <>
                <h3>Verified findings</h3>
                {paper.id === 'causalfade' && (
                  <p className="lab-callout">
                    Cohort 016: 175/192 correct with historical evidence first versus 55/192 with
                    randomized evidence first, a 62.5 percentage-point evidence-order effect.
                    Co-authors: Ahmad Raza and Umar Asghar.
                  </p>
                )}
                <ul>
                  {library.findings.map((finding) => (
                    <li key={finding}>{finding}</li>
                  ))}
                </ul>
                {library.figures.map((figure) => (
                  <figure key={figure.src} className="lab-figure">
                    <img src={figure.src} alt={figure.caption} />
                    <figcaption>{figure.caption}</figcaption>
                  </figure>
                ))}
                <p className="lab-note">
                  Findings above are quoted from the project repository. The plots are repository
                  figures.
                </p>
              </>
            )}

            {tab === 'references' && (
              <>
                <p>Open the paper, dataset folder, or repository from the toolbar.</p>
                <ul>
                  {library.documents.map((doc) => (
                    <li key={doc.id}>
                      <OsLink href={doc.href}>{doc.label}</OsLink>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>

        <aside className="lab-inspect">
          <div className="lab-panel-title">Inspector</div>
          <img src={paper.image} alt={`${paper.title} cover`} />
          <dl>
            {library.parameters.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </div>
  );
}

function StudyDiagram({ project }: { project: string }) {
  const left = project === 'agere' ? 'MAS-FP16 team' : 'Full precision';
  const right = project === 'agere' ? 'SAS-Quant model' : 'Quantized model';
  const caption =
    project === 'agere'
      ? 'Illustrative study diagram of the comparison named in the Agere README. It is not a result plot.'
      : 'Illustrative study diagram of the precision comparison named in the CausalFade README. It is not a result plot.';

  return (
    <figure className="lab-figure">
      <svg viewBox="0 0 520 180" role="img" aria-label={caption}>
        <rect width="520" height="180" fill="#f7f4ea" />
        <rect x="24" y="48" width="180" height="64" fill="#d9e6f2" stroke="#1f4e79" />
        <rect x="316" y="48" width="180" height="64" fill="#f3e0d2" stroke="#7d211d" />
        <text x="114" y="86" textAnchor="middle" fontSize="14" fontFamily="Tahoma, sans-serif">
          {left}
        </text>
        <text x="406" y="86" textAnchor="middle" fontSize="14" fontFamily="Tahoma, sans-serif">
          {right}
        </text>
        <line x1="204" y1="80" x2="316" y2="80" stroke="#333" />
        <text x="260" y="70" textAnchor="middle" fontSize="11" fontFamily="Tahoma, sans-serif">
          matched comparison
        </text>
        <text x="260" y="150" textAnchor="middle" fontSize="11" fontFamily="Tahoma, sans-serif">
          Illustrative diagram
        </text>
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
