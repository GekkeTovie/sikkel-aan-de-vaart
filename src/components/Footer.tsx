import { ENGINES, formatTokens, formatUsd, type EngineId } from '../engine/models';
import type { TownState } from '../engine/types';

interface FooterProps {
  state: TownState;
  engineId: EngineId;
  onNewTown: () => void;
}

export function Footer({ state, engineId, onNewTown }: FooterProps) {
  const latest = state.editions[state.editions.length - 1] ?? null;
  const engine = latest ? (Object.values(ENGINES).find((item) => item.model === latest.engine) ?? ENGINES[engineId]) : ENGINES[engineId];
  const usage = latest?.usage ?? null;

  return (
    <footer className="site-footer" id="about">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <p className="site-footer__name">Sikkel aan de Vaart</p>
          <p className="site-footer__tag">A made-up polder town, built for anyone who has ever read a local bylaw and wondered who exactly would enforce it.</p>
          <p className="site-footer__credit">Town, cast, map, paper and code by GekkeTovie.</p>
        </div>

        <div className="site-footer__notes">
          <p>
            Sign-in and payment run through Pollinations Pay, from your own Pollinations balance. Nothing is stored on
            our side: there is no server or database behind this page.
          </p>
          {usage ? (
            <p>
              Latest edition: {formatTokens(usage.totalTokens)} tokens across {usage.calls} calls, about{' '}
              {formatUsd(usage.costUsd)} at list prices checked {engine.pricingDate}. Model:{' '}
              <code>{engine.model}</code>.
            </p>
          ) : (
            <p>
              Engine: <code>{engine.model}</code> ({engine.paidOnly ? 'paid balance only' : 'quest credit'}). List
              prices checked {engine.pricingDate}. Each edition asks for at most two calls.
            </p>
          )}
          <div className="site-footer__links">
            <a href="https://github.com/GekkeTovie/sikkel-aan-de-vaart" target="_blank" rel="noreferrer">
              Source, simulation prompt and reuse guide
            </a>
            <a
              href="https://github.com/pollinations/pollinations/issues/24033"
              target="_blank"
              rel="noreferrer"
            >
              Pollinations quest #24033
            </a>
            <button type="button" className="text-button text-button--dark" onClick={onNewTown}>
              Start a fresh town
            </button>
          </div>
          <a
            className="site-footer__badge"
            href="https://pollinations.ai/?ref=badge"
            target="_blank"
            rel="noreferrer"
          >
            <img
              src="/pollinations-badge.svg"
              alt="Made with pollinations.ai"
              width="174"
              height="20"
              loading="lazy"
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
