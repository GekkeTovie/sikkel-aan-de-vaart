import { motion, useReducedMotion } from 'motion/react';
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
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.article
      className="paper paper--live"
      aria-label={`${edition.paper.headline}, ${isSpecimen ? 'specimen edition' : `edition from day ${edition.day}`}`}
      initial={reduced ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.5, ease: [0.22, 0.9, 0.24, 1] }}
    >
      <header className="paper__masthead">
        <span className="paper__ear">Sikkel aan de Vaart</span>
        <h2 className="paper__name">The Polder Post</h2>
        <span className="paper__ear paper__ear--right">Day {edition.day} · one guilder coin</span>
      </header>

      <div className="paper__dateline">
        <span>{isSpecimen ? 'Specimen edition' : 'Thursday edition'}</span>
        <span>{edition.rule ? 'One standing rule' : 'No standing rule'}</span>
        <span>Weather: sunny, with consequences</span>
      </div>

      <div className="paper__hero">
        <div className={stampClass} aria-label={`Verdict: ${paper.stamp}. ${paper.stampNote}`}>
          <span className="stamp__word">{paper.stamp}</span>
          <span className="stamp__note">{paper.stampNote}</span>
        </div>
        <motion.h3
          className="paper__headline"
          initial={reduced ? false : { opacity: 0, x: -14 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 0.9, 0.24, 1] }}
        >
          {paper.headline}
        </motion.h3>
        <motion.p
          className="paper__deck"
          initial={reduced ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.18 }}
        >
          {paper.deck}
        </motion.p>
      </div>

      {shownRule && (
        <section className="ordinance" aria-label="The ordinance">
          <div className="ordinance__side">
            <span className="ordinance__seal" aria-hidden="true">
              {edition.action === 'repeal' ? 'Out' : 'No.'} {edition.day}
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
        <motion.section
          className="lead"
          aria-label="Lead story"
          initial={reduced ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, delay: 0.1 }}
        >
          <h4 className="lead__headline">{paper.stories[0].headline}</h4>
          <p className="lead__body">{paper.stories[0].body}</p>
        </motion.section>
        <div className="briefs" aria-label="More from Sikkel">
          {[paper.stories[1], paper.stories[2]].map((story, index) => (
            <motion.section
              className="brief"
              key={story.headline}
              initial={reduced ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: 0.16 + index * 0.08 }}
            >
              <h4 className="brief__headline">{story.headline}</h4>
              <p className="brief__body">{story.body}</p>
            </motion.section>
          ))}
        </div>
      </div>

      <footer className="paper__colophon">
        <span>Printed in Sikkel by Derek Sickle.</span>
        <span>The Polder Post · Day {edition.day}</span>
      </footer>
    </motion.article>
  );
}
