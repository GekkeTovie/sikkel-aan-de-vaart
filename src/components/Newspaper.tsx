import type { Edition } from '../engine/types';

interface NewspaperProps {
  edition: Edition;
  isSpecimen?: boolean;
}

function actionLabel(edition: Edition): string {
  if (edition.action === 'repeal') return 'Repealed';
  if (edition.action === 'amend') return 'Amended';
  return 'Enacted';
}

export function Newspaper({ edition, isSpecimen = false }: NewspaperProps) {
  const { paper } = edition;
  const shownRule = edition.rule ?? edition.previousRule;
  const stampClass = `stamp stamp--${paper.stamp.toLowerCase()}`;

  return (
    <article className="paper" aria-label={`${edition.paper.headline}, ${isSpecimen ? 'specimen edition' : `edition from day ${edition.day}`}`}>
      <header className="paper__masthead">
        <span className="paper__ear">Sikkel aan de Vaart</span>
        <h2 className="paper__name">De Sikkelse Courant</h2>
        <span className="paper__ear paper__ear--right">Day {edition.day} · one guilder</span>
      </header>

      <div className="paper__dateline">
        <span>{isSpecimen ? 'Specimen edition' : 'Thursday edition'}</span>
        <span>{edition.rule ? 'One standing rule' : 'No standing rule'}</span>
        <span>Weer: sunny, with consequences</span>
      </div>

      <div className="paper__hero">
        <div className={stampClass} aria-label={`Verdict: ${paper.stamp}. ${paper.stampNote}`}>
          <span className="stamp__word">{paper.stamp}</span>
          <span className="stamp__note">{paper.stampNote}</span>
        </div>
        <h3 className="paper__headline">{paper.headline}</h3>
        <p className="paper__deck">{paper.deck}</p>
      </div>

      {shownRule && (
        <section className="ordinance" aria-label="The ordinance">
          <div className="ordinance__side">
            <span className="ordinance__seal" aria-hidden="true">
              {edition.action === 'repeal' ? 'Uit' : 'Nr.'} {edition.day}
            </span>
            <p className="ordinance__label">{actionLabel(edition)}</p>
          </div>
          <div className="ordinance__body">
            <h4 className="ordinance__title">{shownRule.title}</h4>
            <p className="ordinance__summary">
              {edition.action === 'repeal' && <strong>No longer in force. </strong>}
              {shownRule.summary}
            </p>
            <p className="ordinance__enforcement">{shownRule.enforcement}</p>
            <p className="ordinance__raw">Your words: “{shownRule.raw}”</p>
          </div>
        </section>
      )}

      <div className="paper__body">
        <section className="lead" aria-label="Lead story">
          <h4 className="lead__headline">{paper.stories[0].headline}</h4>
          <p className="lead__body">{paper.stories[0].body}</p>
        </section>
        <div className="briefs" aria-label="More from Sikkel">
          {[paper.stories[1], paper.stories[2]].map((story) => (
            <section className="brief" key={story.headline}>
              <h4 className="brief__headline">{story.headline}</h4>
              <p className="brief__body">{story.body}</p>
            </section>
          ))}
        </div>
      </div>

      <footer className="paper__colophon">
        <span>Printed in Sikkel by Diederik Sikkema.</span>
        <span>De Sikkelse Courant · Day {edition.day}</span>
      </footer>
    </article>
  );
}
