import { RESEARCH_PAPERS } from '../data/content';
import { OsLink } from '../os/OsLink';

export function ResearchReader() {
  return (
    <div className="paper">
      <div className="paper-toolbar">WordPad · Research notes</div>
      <div className="kicker">Research Reader</div>
      <h2>Notes from the lab bench</h2>
      <p>
        Two current research projects, written so a visitor can scan the question first and open the
        repository when they want the full record.
      </p>
      {RESEARCH_PAPERS.map((paper) => (
        <article key={paper.id}>
          <img src={paper.image} alt="" />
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
                <OsLink href={paper.live}>Project site</OsLink>
                {' · '}
              </>
            )}
            <OsLink href={paper.github}>Repository</OsLink>
          </p>
        </article>
      ))}
    </div>
  );
}
