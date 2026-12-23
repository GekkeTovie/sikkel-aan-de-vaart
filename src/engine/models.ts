import type { UsageSummary } from './types';

export type EngineId = 'polder' | 'reserve';

export interface EngineOption {
  id: EngineId;
  label: string;
  tagline: string;
  model: string;
  paidOnly: boolean;
  promptPerMillion: number;
  completionPerMillion: number;
  pricingDate: string;
  maxResidentsTokens: number;
  maxPaperTokens: number;
  reasoningEffort?: 'low' | 'minimal';
}

// Prices are USD per million tokens from GET https://gen.pollinations.ai/text/models on 2026-12-23.
export const ENGINES: Record<EngineId, EngineOption> = {
  polder: {
    id: 'polder',
    label: 'Polder engine',
    tagline: 'Quest credit · cheap and quick',
    model: 'openai/gpt-6-luna',
    paidOnly: false,
    promptPerMillion: 0.075,
    completionPerMillion: 0.375,
    pricingDate: '2026-12-23',
    maxResidentsTokens: 2800,
    maxPaperTokens: 1100,
    reasoningEffort: 'low',
  },
  reserve: {
    id: 'reserve',
    label: "Editor's reserve",
    tagline: 'Optional · paid balance only',
    model: 'google/gemini-2.5-flash-lite',
    paidOnly: true,
    promptPerMillion: 0.1,
    completionPerMillion: 0.4,
    pricingDate: '2026-12-23',
    maxResidentsTokens: 2800,
    maxPaperTokens: 1100,
  },
};

export const DEFAULT_ENGINE: EngineId = 'polder';

export function isEngineId(value: string): value is EngineId {
  return value === 'polder' || value === 'reserve';
}

export function estimateCost(
  engine: EngineOption,
  promptTokens: number,
  completionTokens: number,
): number {
  return (
    (promptTokens * engine.promptPerMillion + completionTokens * engine.completionPerMillion) /
    1_000_000
  );
}

/** Typical size of one two-call edition, used only as an up-front hint in the UI. */
export function estimateEditionCost(engine: EngineOption): { low: number; high: number } {
  return {
    low: estimateCost(engine, 3600, 1500),
    high: estimateCost(engine, 5200, 2600),
  };
}

export function formatUsd(value: number): string {
  if (!Number.isFinite(value)) return '$0.00';
  if (value > 0 && value < 0.01) return `$${value.toFixed(5)}`;
  return `$${value.toFixed(4)}`;
}

export function formatTokens(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

export function addUsage(a: UsageSummary | null, b: UsageSummary | null): UsageSummary | null {
  if (!a) return b;
  if (!b) return a;
  return {
    promptTokens: a.promptTokens + b.promptTokens,
    completionTokens: a.completionTokens + b.completionTokens,
    totalTokens: a.totalTokens + b.totalTokens,
    costUsd: a.costUsd + b.costUsd,
    calls: a.calls + b.calls,
  };
}

export function makeUsage(
  engine: EngineOption,
  promptTokens: number,
  completionTokens: number,
  totalTokens: number | undefined,
  calls: number,
): UsageSummary {
  return {
    promptTokens,
    completionTokens,
    totalTokens: totalTokens ?? promptTokens + completionTokens,
    costUsd: estimateCost(engine, promptTokens, completionTokens),
    calls,
  };
}
