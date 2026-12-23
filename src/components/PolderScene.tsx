import { Suspense, lazy, useEffect, useState } from 'react';
import type { Stamp } from '../engine/types';
import type { SceneMood } from '../three/palette';

const PolderWorld = lazy(() => import('../three/PolderWorld'));

function motionAllowed(): boolean {
  return !(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
}

function moodFor(stamp: Stamp | null, day: number): SceneMood {
  if (!stamp || day === 0) return 'sunny';
  if (stamp === 'WORKS') return 'works';
  if (stamp === 'BACKFIRES') return 'backfires';
  if (stamp === 'QUIET') return 'quiet';
  return 'uneven';
}

function SceneFallback() {
  return (
    <div className="scene-fallback" aria-hidden="true">
      <span className="scene-fallback__sun" />
      <span className="scene-fallback__cloud scene-fallback__cloud--one" />
      <span className="scene-fallback__cloud scene-fallback__cloud--two" />
      <span className="scene-fallback__land" />
      <span className="scene-fallback__water" />
    </div>
  );
}

interface PolderSceneProps {
  day: number;
  stamp: Stamp | null;
  pulse: string | null;
}

/**
 * Lazy-loaded 3D polder vignette. It pauses off-screen, stops when the tab is hidden and renders a
 * still frame when the visitor prefers reduced motion.
 */
export function PolderScene({ day, stamp, pulse }: PolderSceneProps) {
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [reduced, setReduced] = useState(() => !motionAllowed());
  const [paused, setPaused] = useState(false);
  const [gust, setGust] = useState(0);
  const [armed, setArmed] = useState(false);
  const [mountNode, setMountNode] = useState<HTMLDivElement | null>(null);

  // Wait for idle time after first paint before fetching the 3D chunk, so mobile text and controls load first.
  useEffect(() => {
    let timer = 0;
    let idleId: number | undefined;
    const arm = () => setArmed(true);
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(arm, { timeout: 1400 });
    } else {
      timer = window.setTimeout(arm, 260);
    }
    return () => {
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return;
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (!mountNode || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: '120px 0px', threshold: 0.02 },
    );
    observer.observe(mountNode);
    return () => observer.disconnect();
  }, [mountNode]);

  const active = inView && pageVisible && !paused && !reduced;
  const mood = moodFor(stamp, day);
  const caption = pulse ?? (day === 0 ? 'A sunny, empty polder. Nothing has gone wrong yet.' : 'A quiet day on the Vaart Canal.');

  return (
    <section className="scene-card" aria-labelledby="scene-heading">
      <div
        className="scene-card__canvas"
        ref={setMountNode}
        role="img"
        aria-label="A small 3D model of the polder town: a windmill turning above low green fields, four canal houses, a lock gate, a boat, drifting clouds and sunlight on the canal."
      >
        <h2 id="scene-heading" className="sr-only">
          The living polder
        </h2>
        {armed ? (
          <Suspense fallback={<SceneFallback />}>
            <PolderWorld
              mood={mood}
              day={day}
              gust={gust}
              active={active}
              reducedMotion={reduced}
              onGust={() => setGust((value) => value + 1)}
            />
          </Suspense>
        ) : (
          <SceneFallback />
        )}

        <span className="scene-card__badge">
          <span className="scene-card__dot" aria-hidden="true" />
          Living polder
        </span>

        {!reduced && (
          <button
            type="button"
            className="scene-card__pause"
            onClick={() => setPaused((value) => !value)}
            aria-pressed={paused}
          >
            {paused ? 'Play scene' : 'Pause scene'}
          </button>
        )}
      </div>

      <div className="scene-card__caption">
        <p>
          <span className="scene-card__day">Day {day}</span>
          {caption}
        </p>
        <span className="scene-card__hint">
          {reduced ? 'Still scene' : 'Move your pointer to look around. Click for a gust of wind.'}
        </span>
      </div>
    </section>
  );
}
