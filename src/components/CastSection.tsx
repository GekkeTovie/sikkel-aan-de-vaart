import { TOWN } from '../data/sikkel';
import { Glyph } from './Glyph';

interface CastSectionProps {
  open: boolean;
  selectedId: string | null;
  onToggle: () => void;
}

export function CastSection({ open, selectedId, onToggle }: CastSectionProps) {
  return (
    <section className="welcome" id="welcome" aria-labelledby="welcome-heading">
      <div className="welcome__lead">
        <h2 id="welcome-heading">Welcome to Sikkel</h2>
        <p className="welcome__motto">“{TOWN.motto}”</p>
        <p className="welcome__translation">Bent of water, straight of back.</p>
        <button
          type="button"
          className="button button--quiet welcome__toggle"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls="cast-grid"
        >
          {open ? 'Fold the cast away' : 'Meet the eight neighbours'}
        </button>
      </div>

      <div className="welcome__copy">
        <p>{TOWN.intro}</p>
        <p>
          <strong>How it plays.</strong> Write one rule. The town hall types it up. Eight neighbours obey, bend or
          exploit it, and the evening paper prints what happened. Then change the rule, or repeal it, and read the
          next edition. Nothing is saved on a server; the ledger lives in this browser and in the share link.
        </p>
      </div>

      {open && (
        <div className="cast-grid" id="cast-grid">
          {TOWN.residents.map((resident) => (
            <article
              key={resident.id}
              id={`resident-${resident.id}`}
              tabIndex={-1}
              className={`resident-card tone-${resident.tone}${selectedId === resident.id ? ' is-selected' : ''}`}
              aria-labelledby={`resident-name-${resident.id}`}
            >
              <header className="resident-card__head">
                <span className="resident-card__badge" aria-hidden="true">
                  <Glyph name={resident.glyph} size={24} />
                </span>
                <div>
                  <h3 id={`resident-name-${resident.id}`}>{resident.name}</h3>
                  <p>{resident.role}</p>
                </div>
              </header>
              <p className="resident-card__place">Found at {resident.place}</p>
              <p className="resident-card__character">{resident.character}</p>
              <p className="resident-card__secret">
                <span>Would rather you didn’t know</span>
                {resident.secret}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
