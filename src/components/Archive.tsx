import type { Edition } from '../engine/types';

interface ArchiveProps {
  editions: Edition[];
  viewingDay: number | null;
  onView: (day: number) => void;
}

function actionWord(edition: Edition): string {
  if (edition.action === 'repeal') return 'Rule repealed';
  if (edition.action === 'amend') return 'Rule amended';
  return 'Rule enacted';
}

export function Archive({ editions, viewingDay, onView }: ArchiveProps) {
  const newestFirst = [...editions].reverse();

  return (
    <section className="archive" aria-labelledby="archive-heading">
      <div className="section-heading archive__heading">
        <h2 id="archive-heading">The town ledger</h2>
        <p>
          {editions.length === 0
            ? 'No editions yet. The first rule opens the ledger.'
            : `${editions.length} ${editions.length === 1 ? 'edition' : 'editions'} kept in this browser and carried by the share link. The last 20 editions stay.`}
        </p>
      </div>

      {newestFirst.length > 0 && (
        <ol className="ledger">
          {newestFirst.map((edition) => {
            const isActive = viewingDay === edition.day;
            return (
              <li key={edition.id}>
                <button
                  type="button"
                  className={`ledger__item${isActive ? ' is-active' : ''}`}
                  onClick={() => onView(edition.day)}
                  aria-current={isActive ? 'true' : undefined}
                >
                  <span className="ledger__top">
                    <span className="ledger__day">Day {edition.day}</span>
                    <span className={`ledger__stamp ledger__stamp--${edition.paper.stamp.toLowerCase()}`}>
                      {edition.paper.stamp}
                    </span>
                  </span>
                  <span className="ledger__headline">{edition.paper.headline}</span>
                  <span className="ledger__action">
                    {actionWord(edition)}
                    {edition.rule ? `: ${edition.rule.title}` : edition.previousRule ? `: ${edition.previousRule.title}` : ''}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
