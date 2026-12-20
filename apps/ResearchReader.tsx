import { RESEARCH_PAPERS } from '../data/content';

export function ResearchReader() {
  return (
    <div className="paper">
      <div className="kicker">Research Reader</div>
      <h2>Notes from the lab bench</h2>
      <p>
        Two current research projects, written so a visitor can scan the question first and open the
        repository when they want the full record.
      </p>
      {RESEARCH_PAPERS.map((paper) => (
        <article key={paper.id}>
          <div className="kicker">{paper.kicker}</div>
          <h2>{paper.title}</h2>
          <p>{paper.summary}</p>
          <p>
            <strong>Question. </strong>
            {paper.question}
          </p>
          <ul>
            {paper.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          <p>
            {paper.live && (
              <>
                <a href={paper.live} target="_blank" rel="noreferrer">
                  Project site
                </a>
                {' · '}
              </>
            )}
            <a href={paper.github} target="_blank" rel="noreferrer">
              Repository
            </a>
          </p>
        </article>
      ))}
    </div>
  );
}
