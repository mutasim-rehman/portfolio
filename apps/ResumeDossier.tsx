import { useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import { CATALOG_PROJECTS, EDUCATION, PROFILE, SKILLS, TIMELINE } from '../data/content';

const ZOOMS = [
  { id: '75', label: '75%', value: 0.75 },
  { id: '100', label: '100%', value: 1 },
  { id: '125', label: '125%', value: 1.25 },
  { id: 'fit', label: 'Fit Width', value: 0 },
] as const;

export function ResumeDossier() {
  const [page, setPage] = useState(0);
  const [zoom, setZoom] = useState<(typeof ZOOMS)[number]['id']>('fit');
  const [thumbs, setThumbs] = useState(true);
  const scale = ZOOMS.find((item) => item.id === zoom)?.value ?? 1;

  const downloadPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const margin = 54;
    let y = 64;
    const write = (text: string, size = 11, gap = 16) => {
      doc.setFontSize(size);
      const lines = doc.splitTextToSize(text, 487);
      doc.text(lines, margin, y);
      y += lines.length * (size + 3) + gap - 16;
    };

    doc.setFont('times', 'bold');
    write(PROFILE.name, 20, 8);
    doc.setFont('times', 'normal');
    write(`${PROFILE.degree} · ${PROFILE.school}`, 11, 6);
    write(`${PROFILE.location} · ${PROFILE.email}`, 10, 6);
    write(`${PROFILE.github} · ${PROFILE.linkedin}`, 10, 14);
    doc.setFont('times', 'bold');
    write('Summary', 13, 6);
    doc.setFont('times', 'normal');
    write(PROFILE.bio, 11, 12);
    doc.setFont('times', 'bold');
    write('Experience and leadership', 13, 6);
    doc.setFont('times', 'normal');
    TIMELINE.forEach((item) => {
      write(`${item.title} — ${item.org}`, 11, 2);
      write(item.dates, 10, 2);
      write(item.detail, 10, 8);
    });

    doc.addPage();
    y = 64;
    doc.setFont('times', 'bold');
    write('Education', 13, 6);
    doc.setFont('times', 'normal');
    write(EDUCATION.title, 11, 2);
    write(EDUCATION.org, 10, 2);
    write(EDUCATION.dates, 10, 2);
    write(EDUCATION.detail, 10, 12);
    doc.setFont('times', 'bold');
    write('Selected projects', 13, 6);
    doc.setFont('times', 'normal');
    CATALOG_PROJECTS.filter((project) => project.category === 'flagship').forEach((project) => {
      write(`${project.title} (${project.year}) — ${project.blurb}`, 10, 6);
    });
    doc.setFont('times', 'bold');
    write('Skills', 13, 6);
    doc.setFont('times', 'normal');
    write([...SKILLS.mains, ...SKILLS.desserts].join(' · '), 10, 8);

    doc.save('Mutasim-ur-Rehman-Resume.pdf');
  };

  const pages = useMemo(() => [<ResumePage key="one" page={1} />, <ResumePage key="two" page={2} />], []);

  return (
    <div className="viewer-app">
      <div className="viewer-toolbar">
        <button onClick={() => setThumbs((open) => !open)}>{thumbs ? 'Hide pages' : 'Pages'}</button>
        <button onClick={() => setPage((value) => Math.max(0, value - 1))} disabled={page === 0}>
          Previous
        </button>
        <span>
          Page {page + 1} of {pages.length}
        </span>
        <button
          onClick={() => setPage((value) => Math.min(pages.length - 1, value + 1))}
          disabled={page === pages.length - 1}
        >
          Next
        </button>
        {ZOOMS.map((item) => (
          <button key={item.id} className={zoom === item.id ? 'active' : ''} onClick={() => setZoom(item.id)}>
            {item.label}
          </button>
        ))}
        <button onClick={() => window.print()}>Print</button>
        <button className="viewer-download" onClick={downloadPdf}>
          Download PDF
        </button>
      </div>
      <div className="viewer-body">
        {thumbs && (
          <aside className="viewer-thumbs">
            {pages.map((item, index) => (
              <button
                key={index}
                className={page === index ? 'active' : ''}
                onClick={() => setPage(index)}
              >
                <span className="viewer-thumb-sheet">{item}</span>
                <em>Page {index + 1}</em>
              </button>
            ))}
          </aside>
        )}
        <div className="viewer-stage">
          <div
            className={`resume-sheet${zoom === 'fit' ? ' fit' : ''}`}
            style={zoom === 'fit' ? undefined : { zoom: scale }}
          >
            {pages[page]}
          </div>
        </div>
      </div>
    </div>
  );
}

function ResumePage({ page }: { page: 1 | 2 }) {
  if (page === 2) {
    return (
      <article className="resume-page">
        <h2>Education</h2>
        <p>
          <strong>{EDUCATION.title}</strong>
          <br />
          {EDUCATION.org}
          <br />
          {EDUCATION.dates}
        </p>
        <p>{EDUCATION.detail}</p>
        <h2>Selected projects</h2>
        {CATALOG_PROJECTS.filter((project) => project.category === 'flagship').map((project) => (
          <p key={project.id}>
            <strong>
              {project.title} · {project.year}
            </strong>
            <br />
            {project.blurb}
          </p>
        ))}
        <h2>Skills</h2>
        <p>{SKILLS.mains.join(' · ')}</p>
        <p>{SKILLS.desserts.join(' · ')}</p>
      </article>
    );
  }

  return (
    <article className="resume-page">
      <h1>{PROFILE.name}</h1>
      <p className="resume-role">
        {PROFILE.degree}
        <br />
        {PROFILE.school} · {PROFILE.years}
      </p>
      <p>
        {PROFILE.location} · {PROFILE.email}
        <br />
        {PROFILE.github.replace('https://', '')} · linkedin.com/in/mutasim-ur-rehman
      </p>
      <h2>Summary</h2>
      <p>{PROFILE.bio}</p>
      <h2>Experience and leadership</h2>
      {TIMELINE.map((item) => (
        <section key={item.id}>
          <h3>
            {item.title} — {item.org}
          </h3>
          <div className="resume-dates">{item.dates}</div>
          <p>{item.detail}</p>
        </section>
      ))}
    </article>
  );
}
