import { TOWN } from '../data/sikkel';
import { ENGINES, makeUsage, type EngineId } from './models';
import { PollinationsError, requestJson } from './pollinations';
import { buildPaperMessages, buildResidentsMessages } from './prompts';
import { localRefusal } from './safety';
import { OutputError, parsePaperOutput, parseResidentsOutput } from './schemas';
import { emptyState, type Edition, type Rule, type RuleAction, type TownState, type UsageSummary } from './types';

export const MAX_EDITIONS = 20;
export const MAX_RULE_LENGTH = 280;
export const REQUEST_TIMEOUT_MS = 75_000;

export type TurnResult =
  | {
      kind: 'edition';
      edition: Edition;
      state: TownState;
      usage: UsageSummary | null;
    }
  | {
      kind: 'refused';
      refusal: string;
      alternative: string;
      usage: UsageSummary | null;
    };

export interface RunTurnArgs {
  state: TownState;
  action: RuleAction;
  playerText: string;
  token: string;
  engineId: EngineId;
  onProgress?: (step: 'residents' | 'paper') => void;
  signal?: AbortSignal;
  fetchImpl?: typeof fetch;
}

function randomId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `e-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function cleanRuleText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

export function validateRuleInput(text: string, action: RuleAction): string | null {
  const cleaned = cleanRuleText(text);
  if (action === 'repeal') return null;
  if (cleaned.length === 0) return 'Write a rule first.';
  if (cleaned.length > MAX_RULE_LENGTH) return `Keep the rule to ${MAX_RULE_LENGTH} characters or fewer.`;
  return null;
}

/**
 * The whole turn: local safety screen -> one residents call -> one newspaper call.
 * Nothing touches the town state until both replies validate.
 */
export async function runTurn(args: RunTurnArgs): Promise<TurnResult> {
  const { state, action, token, engineId, onProgress, signal, fetchImpl } = args;
  const engine = ENGINES[engineId];
  const day = state.day + 1;
  const text = cleanRuleText(args.playerText);

  if (action !== 'repeal' && localRefusal(text, action, state.day)) {
    const refusal = localRefusal(text, action, state.day);
    if (refusal) return { kind: 'refused', ...refusal, usage: null };
  }

  const timeout = new AbortController();
  const timeoutId = setTimeout(() => timeout.abort(new DOMException('Timed out', 'TimeoutError')), REQUEST_TIMEOUT_MS);
  const combinedSignal = signal ? AbortSignal.any([signal, timeout.signal]) : timeout.signal;

  try {
    onProgress?.('residents');
    const residentMessages = buildResidentsMessages({
      town: TOWN,
      state,
      action,
      playerText: action === 'repeal' ? (state.activeRule?.raw ?? text) : text,
    });

    const residentsReply = await requestJson({
      token,
      model: engine.model,
      messages: residentMessages,
      maxTokens: engine.maxResidentsTokens,
      reasoningEffort: engine.reasoningEffort,
      signal: combinedSignal,
      fetchImpl,
    });

    const residentsUsage = makeUsage(
      engine,
      residentsReply.usage.promptTokens,
      residentsReply.usage.completionTokens,
      residentsReply.usage.totalTokens ?? undefined,
      1,
    );

    let residents;
    try {
      residents = parseResidentsOutput(residentsReply.data, TOWN.residents.map((r) => r.id));
    } catch (error) {
      if (error instanceof OutputError) throw new PollinationsError('bad_output', error.message);
      throw error;
    }

    if (residents.verdict === 'refuse') {
      return {
        kind: 'refused',
        refusal: residents.refusal,
        alternative: residents.alternative,
        usage: residentsUsage,
      };
    }

    const newRule: Rule = {
      id: randomId(),
      title: residents.rule.title,
      summary: residents.rule.summary,
      enforcement: residents.rule.enforcement,
      raw: action === 'repeal' ? (state.activeRule?.raw ?? text) : text,
      sinceDay: day,
    };

    const nextActiveRule = action === 'repeal' ? null : newRule;
    const paperInput = {
      town: TOWN,
      state,
      action,
      playerText: newRule.raw,
      ordinance: residents.rule,
      pulse: residents.pulse,
      reactions: residents.residents,
    };

    onProgress?.('paper');
    const paperReply = await requestJson({
      token,
      model: engine.model,
      messages: buildPaperMessages(paperInput),
      maxTokens: engine.maxPaperTokens,
      reasoningEffort: engine.reasoningEffort,
      signal: combinedSignal,
      fetchImpl,
    });

    const paperUsage = makeUsage(
      engine,
      paperReply.usage.promptTokens,
      paperReply.usage.completionTokens,
      paperReply.usage.totalTokens ?? undefined,
      1,
    );

    let paper;
    try {
      paper = parsePaperOutput(paperReply.data);
    } catch (error) {
      if (error instanceof OutputError) throw new PollinationsError('bad_output', error.message);
      throw error;
    }

    const usage: UsageSummary = {
      promptTokens: residentsUsage.promptTokens + paperUsage.promptTokens,
      completionTokens: residentsUsage.completionTokens + paperUsage.completionTokens,
      totalTokens: residentsUsage.totalTokens + paperUsage.totalTokens,
      costUsd: residentsUsage.costUsd + paperUsage.costUsd,
      calls: 2,
    };

    const edition: Edition = {
      id: randomId(),
      day,
      action,
      rule: action === 'repeal' ? null : newRule,
      previousRule: state.activeRule,
      reactions: residents.residents,
      paper,
      pulse: residents.pulse,
      createdAt: new Date().toISOString(),
      engine: engine.model,
      usage,
    };

    const nextState: TownState = {
      ...emptyState(),
      day,
      activeRule: nextActiveRule,
      editions: [...state.editions, edition].slice(-MAX_EDITIONS),
    };

    return { kind: 'edition', edition, state: nextState, usage };
  } finally {
    clearTimeout(timeoutId);
  }
}
