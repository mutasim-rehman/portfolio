import { useState } from 'react';
import { OsLink } from '../os/OsLink';

const RESUME_PDF = '/Mutasim_ur_Rehman_Resume.pdf';

const ZOOMS = [
  { id: '75', label: '75%', value: 0.75 },
  { id: '100', label: '100%', value: 1 },
  { id: '125', label: '125%', value: 1.25 },
  { id: 'fit', label: 'Fit Width', value: 0 },
] as const;

export function ResumeDossier() {
  const [zoom, setZoom] = useState<(typeof ZOOMS)[number]['id']>('fit');
  const [thumbs, setThumbs] = useState(true);
  const scale = ZOOMS.find((item) => item.id === zoom)?.value ?? 1;

  return (
    <div className="viewer-app">
      <div className="viewer-toolbar">
        <button onClick={() => setThumbs((open) => !open)}>{thumbs ? 'Hide pages' : 'Pages'}</button>
        <button disabled>Previous</button>
        <span>Page 1 of 1</span>
        <button disabled>Next</button>
        {ZOOMS.map((item) => (
          <button key={item.id} className={zoom === item.id ? 'active' : ''} onClick={() => setZoom(item.id)}>
            {item.label}
          </button>
        ))}
        <button onClick={() => window.print()}>Print</button>
        <a className="viewer-download" href={RESUME_PDF} download="Mutasim_ur_Rehman_Resume.pdf" data-external="true">
          Download PDF
        </a>
      </div>
      <div className="viewer-body">
        {thumbs && (
          <aside className="viewer-thumbs">
            <button className="active">
              <span className="viewer-thumb-sheet">
                <ResumePage />
              </span>
              <em>Page 1</em>
            </button>
          </aside>
        )}
        <div className="viewer-stage">
          <div
            className={`resume-sheet${zoom === 'fit' ? ' fit' : ''}`}
            style={zoom === 'fit' ? undefined : { zoom: scale }}
          >
            <ResumePage />
          </div>
        </div>
      </div>
    </div>
  );
}

function ResumePage() {
  return (
    <article className="resume-page cv-page">
      <h1>Mutasim ur Rehman</h1>
      <div className="cv-rule" />
      <div className="cv-columns">
        <aside className="cv-left">
          <h2>CONTACT</h2>
          <p>
            <a href="tel:+923379671991" data-external="true">
              +92 3379671991
            </a>
          </p>
          <p>
            <a href="mailto:motasimurrehman565@gmail.com" data-external="true">
              motasimurrehman565@gmail.com
            </a>
          </p>
          <p>
            <OsLink href="https://linkedin.com/in/mutasim-ur-rehman">linkedin.com/in/mutasim-ur-rehman</OsLink>
          </p>
          <p>
            <OsLink href="https://github.com/mutasim-rehman">github.com/mutasim-rehman</OsLink>
          </p>
          <p>
            <OsLink href="https://mutasim-rehman.vercel.app">https://mutasim-rehman.vercel.app</OsLink>
          </p>

          <h2>EDUCATION</h2>
          <p className="cv-dates">August 2024 - August 2028</p>
          <p>
            <strong>FAST NU</strong>
            <br />
            Bachelor of Science (Data Science)
          </p>
          <p className="cv-dates">August 2022 - August 2024</p>
          <p>
            <strong>Beaconhouse</strong>
            <br />
            A-levels (Computer Science)
          </p>

          <h2>Toolbox</h2>
          <p>
            Python, C++, Javascript, R, ROS, React js, Three js, Gunicorn, Render, Hugging Face, chromaDB, google cloud,
            Node js, and Astro js
          </p>

          <h2>Focus Areas</h2>
          <p>Agentic AI, GEN AI, NLP, Web Systems, and CV</p>
        </aside>

        <div className="cv-right">
          <h2>Profile</h2>
          <p>
            Data Science student at FAST-NUCES with experience in full-stack development, generative AI and ML; focused on
            NLP, computer vision and web technologies. Projects, startups and freelance work taught me to ship fast without
            breaking things in the long run.
          </p>

          <h2>Experience</h2>
          <div className="cv-role">
            <strong>Aangan - Founding Engineer ( Full stack + AI Engineering)</strong>
            <span>(November 2025–Present)</span>
          </div>
          <ul>
            <li>Helped design and build the Aangan website end-to-end: optimized asset delivery, responsive layouts and deployment-ready configurations.</li>
            <li>Designed and integrated AI features: predictive analytics, conversational interfaces, model evaluation and scalable deployment workflows.</li>
          </ul>
          <div className="cv-role">
            <strong>MindCirca - Volunteer Software Developer</strong>
            <span>(April 2026–May 2026)</span>
          </div>
          <ul>
            <li>Improved UIs, signup/login, account verification and security hardening.</li>
          </ul>

          <h2>Leadership</h2>
          <div className="cv-role">
            <strong>FAST Developers Club (FDC) - Founder &amp; President</strong>
            <span>(July 2026 – Present)</span>
          </div>
          <p className="cv-sub">
            <OsLink href="https://fastdevelopers.club/">fastdevelopers.club</OsLink>
          </p>
          <ul>
            <li>Founded and lead a university-wide developer community, organizing technical workshops, industry engagements, and entrepreneurial initiatives.</li>
            <li>Spearheading FDC Launchpad, a national startup hackathon, managing corporate partnerships, sponsorships, and cross-university collaborations.</li>
          </ul>

          <h2>Research</h2>
          <p className="cv-item-title">CausalFade | LLM Causal Reasoning</p>
          <ul>
            <li>Investigated causal reasoning fragility across 40,032 model attempts; identified a 62.5 percentage-point evidence-order effect in one cohort.</li>
          </ul>
          <p className="cv-item-title">AGERE | Multi-Agent AI Under Resource Constraints</p>
          <ul>
            <li>Compared small full-precision multi-agent systems with a larger quantized LLM on financial QA under matched peak RAM and thinking-token budgets.</li>
          </ul>

          <h2>Notable Projects</h2>
          <p className="cv-item-title">Jarvis</p>
          <ul>
            <li>Building a conversational AI assistant that automates tasks across tools.</li>
          </ul>
          <p className="cv-item-title">Cosmos Engines</p>
          <ul>
            <li>Interactive space simulation platform: asteroid tracking, 3D satellite visualization, and simulations of the universe’s birth and black holes.</li>
          </ul>
          <p className="cv-item-title">Rubik&apos;s Cube Solver</p>
          <ul>
            <li>Rubik’s Cube robot using computer vision and ML-assisted color classification.</li>
          </ul>
          <p className="cv-item-title">Neuroview AI</p>
          <ul>
            <li>3D brain model from MRI scans, trained to detect diseases such as tumors and cancer; an LLM agent to suggest medication is in development.</li>
          </ul>

          <h2>Open Source</h2>
          <ul>
            <li>
              PyTorch – Propagated node metadata into cond/while_loop/map backward subgraphs{' '}
              <OsLink href="https://github.com/pytorch/pytorch/pull/207312">github.com/pytorch/pytorch/pull/207312</OsLink>
            </li>
            <li>
              pandas – Kept object dtype in sort_values ·{' '}
              <OsLink href="https://github.com/pandas-dev/pandas/pull/72126">github.com/pandas-dev/pandas/pull/72126</OsLink>
            </li>
            <li>
              pandas – Fixed timedelta64 area plots ·{' '}
              <OsLink href="https://github.com/pandas-dev/pandas/pull/72117">github.com/pandas-dev/pandas/pull/72117</OsLink>
            </li>
          </ul>
          <p>
            <strong>In review:</strong> PyTorch, OpenXLA, NVIDIA PhysicsNeMo, HoloViews, hvPlot
          </p>

          <h2>Community Outreach Volunteer</h2>
          <div className="cv-role">
            <strong>Pakistan Sweet Home</strong>
            <span>(February 2025 – May 2025)</span>
          </div>
          <ul>
            <li>Volunteer teacher for middle school students: computing, astronomy and history.</li>
          </ul>
        </div>
      </div>
    </article>
  );
}
