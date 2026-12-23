import type { FormEvent } from 'react';
import { RULE_IDEAS } from '../data/sikkel';
import { ENGINES, estimateEditionCost, formatUsd, type EngineId } from '../engine/models';
import { MAX_RULE_LENGTH } from '../engine/simulate';
import type { TownState } from '../engine/types';

export interface RefusalView {
  refusal: string;
  alternative: string;
}

interface RuleDeskProps {
  state: TownState;
  input: string;
  signedIn: boolean;
  authBusy: boolean;
  busy: boolean;
  progress: 'residents' | 'paper' | null;
  repealMode: boolean;
  error: string | null;
  refusal: RefusalView | null;
  notice: string | null;
  engineId: EngineId;
  onInput: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onSignIn: () => void;
  onStartRepeal: () => void;
  onCancelRepeal: () => void;
  onUseAlternative: () => void;
  onDismissRefusal: () => void;
  onEngineChange: (engineId: EngineId) => void;
}

export function RuleDesk({
  state,
  input,
  signedIn,
  authBusy,
  busy,
  progress,
  repealMode,
  error,
  refusal,
  notice,
  engineId,
  onInput,
  onSubmit,
  onSignIn,
  onStartRepeal,
  onCancelRepeal,
  onUseAlternative,
  onDismissRefusal,
  onEngineChange,
}: RuleDeskProps) {
  const activeRule = state.activeRule;
  const action = repealMode && activeRule ? 'repeal' : activeRule ? 'amend' : 'enact';
  const engine = ENGINES[engineId];
  const cost = estimateEditionCost(engine);
  const isRepeal = action === 'repeal';

  const heading =
    action === 'repeal'
      ? 'Repeal the standing rule'
      : action === 'amend'
        ? 'Change the standing rule'
        : 'Write the first rule';

  const submitLabel = busy
    ? progress === 'paper'
      ? 'Setting the front page...'
      : 'Sikkel is reading it...'
    : !signedIn
      ? action === 'repeal'
        ? 'Sign in and repeal it'
        : action === 'amend'
          ? 'Sign in and amend it'
          : 'Sign in and enact it'
      : action === 'repeal'
        ? 'Repeal and print the paper'
        : action === 'amend'
          ? 'Amend and print the paper'
          : 'Enact and print the paper';

  const disabled = busy || authBusy;

  return (
    <section className="desk" aria-labelledby="desk-heading">
      <div className="desk__head">
        <h2 id="desk-heading">{heading}</h2>
        <p className="desk__intro">
          Sikkel takes it seriously, then finds a way around it.
        </p>
      </div>

      {notice && (
        <p className="desk__notice" role="status">
          {notice}
        </p>
      )}

      {activeRule && !isRepeal && (
        <div className="standing" aria-label="Standing rule">
          <p className="standing__meta">
            Standing rule, in force since day {activeRule.sinceDay}
          </p>
          <h3 className="standing__title">{activeRule.title}</h3>
          <p className="standing__summary">{activeRule.summary}</p>
          <p className="standing__enforcement">
            <span>How it is enforced</span>
            {activeRule.enforcement}
          </p>
          <button type="button" className="text-button text-button--danger" onClick={onStartRepeal} disabled={disabled}>
            Repeal this rule
          </button>
        </div>
      )}

      {isRepeal && activeRule ? (
        <div className="repeal-box">
          <p className="repeal-box__meta">Repeal on the agenda</p>
          <p>
            Strike <strong>{activeRule.title}</strong> from the ordinance book? Sikkel will react to its removal,
            and the old habits may take a while to leave.
          </p>
          <button type="button" className="text-button" onClick={onCancelRepeal} disabled={disabled}>
            Keep this rule instead
          </button>
        </div>
      ) : (
        <form className="desk__form" onSubmit={onSubmit} noValidate>
          <div className="desk__label-row">
            <label htmlFor="rule-input">Your rule</label>
            <span id="rule-count" className="desk__count" aria-live="polite">
              {input.length} / {MAX_RULE_LENGTH}
            </span>
          </div>
          <textarea
            id="rule-input"
            className="desk__input"
            value={input}
            onChange={(event) => onInput(event.target.value)}
            placeholder="Every Tuesday, all bread must be baked in the shape of the sluice gate."
            rows={2}
            maxLength={MAX_RULE_LENGTH}
            disabled={disabled}
            aria-describedby="rule-help rule-count"
            autoComplete="off"
            spellCheck="true"
          />
          <p id="rule-help" className="desk__help">
            The town hall turns your words into a typed ordinance. Residents must carry it out or work around it.
          </p>

          {!activeRule && input.trim().length === 0 && !busy && (
            <div className="desk__ideas">
              <p>Need a nudge? Try one of these.</p>
              <div className="idea-list">
                {RULE_IDEAS.slice(0, 2).map((idea) => (
                  <button
                    type="button"
                    className="idea"
                    key={idea}
                    onClick={() => onInput(idea)}
                    disabled={disabled}
                  >
                    {idea}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="desk__error" role="alert">
              <strong>Not printed.</strong> {error}
            </div>
          )}

          {refusal && (
            <div className="refusal" role="status">
              <div className="refusal__head">
                <h3>The town hall sent it back</h3>
                <button type="button" className="text-button" onClick={onDismissRefusal}>
                  Dismiss
                </button>
              </div>
              <p>{refusal.refusal}</p>
              <p className="refusal__alt">
                <span>Try this instead</span>
                {refusal.alternative}
              </p>
              <button type="button" className="button button--quiet" onClick={onUseAlternative} disabled={disabled}>
                Use this rule instead
              </button>
            </div>
          )}

          <button type="submit" className="button desk__submit" disabled={disabled}>
            {submitLabel}
          </button>
        </form>
      )}

      {isRepeal && activeRule && (
        <form className="desk__form desk__form--confirm" onSubmit={onSubmit}>
          {error && (
            <div className="desk__error" role="alert">
              <strong>Not printed.</strong> {error}
            </div>
          )}
          {refusal && (
            <div className="refusal" role="status">
              <div className="refusal__head">
                <h3>The town hall sent it back</h3>
                <button type="button" className="text-button" onClick={onDismissRefusal}>
                  Dismiss
                </button>
              </div>
              <p>{refusal.refusal}</p>
              <p className="refusal__alt">
                <span>Try this instead</span>
                {refusal.alternative}
              </p>
            </div>
          )}
          <button type="submit" className="button desk__submit desk__submit--repeal" disabled={disabled}>
            {submitLabel}
          </button>
        </form>
      )}

      <div className="desk__foot">
        <p className="desk__cost">
          {signedIn ? 'Billed to your Pollinations balance.' : 'Sign in with Pollinations to play and pay from your own balance.'}{' '}
          About {formatUsd(cost.low)} to {formatUsd(cost.high)} per edition on this engine.
        </p>

        <div className="engine">
          <label htmlFor="engine-select">Engine</label>
          <select
            id="engine-select"
            value={engineId}
            onChange={(event) => onEngineChange(event.target.value as EngineId)}
            disabled={disabled}
          >
            {Object.values(ENGINES).map((option) => (
              <option key={option.id} value={option.id}>
                {option.label} — {option.tagline}
              </option>
            ))}
          </select>
          <p>
            <code>{engine.model}</code>. List prices checked {engine.pricingDate}. Every edition uses at most two
            calls: one for the town, one for the paper.
          </p>
        </div>

        {!signedIn && (
          <button type="button" className="text-button desk__signin" onClick={onSignIn} disabled={disabled}>
            {authBusy ? 'Opening Pollinations...' : 'Or sign in first, then write at your leisure'}
          </button>
        )}
      </div>
    </section>
  );
}
