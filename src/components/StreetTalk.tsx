import { getResident } from '../data/sikkel';
import type { ResidentReaction } from '../engine/types';
import { Glyph } from './Glyph';

interface StreetTalkProps {
  day: number;
  reactions: ResidentReaction[];
}

export function StreetTalk({ day, reactions }: StreetTalkProps) {
  return (
    <section className="talk-section" aria-labelledby="talk-heading">
      <div className="section-heading">
        <h2 id="talk-heading">On the street</h2>
        <p>What each neighbour noticed, tried and invented after day {day}&rsquo;s rule.</p>
      </div>

      <div className="talk-grid">
        {reactions.map((reaction) => {
          const resident = getResident(reaction.id);
          if (!resident) return null;
          return (
            <article className={`talk tone-${resident.tone}`} key={reaction.id}>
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
            </article>
          );
        })}
      </div>
    </section>
  );
}
