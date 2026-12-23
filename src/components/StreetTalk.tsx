import { motion, useReducedMotion } from 'motion/react';
import { getResident } from '../data/sikkel';
import type { ResidentReaction } from '../engine/types';
import { Glyph } from './Glyph';

interface StreetTalkProps {
  day: number;
  reactions: ResidentReaction[];
}

export function StreetTalk({ day, reactions }: StreetTalkProps) {
  const reduced = useReducedMotion() ?? false;

  return (
    <section className="talk-section" aria-labelledby="talk-heading">
      <div className="section-heading">
        <h2 id="talk-heading">On the street</h2>
        <p>What each neighbour noticed, tried and invented after day {day}&rsquo;s rule.</p>
      </div>

      <div className="talk-grid">
        {reactions.map((reaction, index) => {
          const resident = getResident(reaction.id);
          if (!resident) return null;
          return (
            <motion.article
              className={`talk tone-${resident.tone}`}
              key={`${day}-${reaction.id}`}
              initial={reduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: (index % 4) * 0.06, ease: [0.22, 0.9, 0.24, 1] }}
            >
              <header className="talk__head">
                <span className="talk__badge" aria-hidden="true">
                  <Glyph name={resident.glyph} size={21} />
                </span>
                <div className="talk__who">
                  <h3>{resident.name}</h3>
                  <p>{resident.role}</p>
                </div>
                <span className="talk__mood">{reaction.mood}</span>
              </header>

              <blockquote className="talk__quote">“{reaction.quote}”</blockquote>

              <dl className="talk__facts">
                <div>
                  <dt>Noticed</dt>
                  <dd>{reaction.noticed}</dd>
                </div>
                <div>
                  <dt>Tried</dt>
                  <dd>{reaction.attempt}</dd>
                </div>
                <div>
                  <dt>Invented</dt>
                  <dd>{reaction.invention}</dd>
                </div>
              </dl>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
