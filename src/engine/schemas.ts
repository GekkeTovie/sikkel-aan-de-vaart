import { z } from 'zod';
import { MOODS, STAMPS, RULE_ACTIONS } from './types';

const trimmed = (min: number, max: number) => z.string().trim().min(min).max(max);

export const ruleSchema = z.object({
  id: trimmed(1, 80),
  title: trimmed(1, 140),
  summary: trimmed(1, 360),
  enforcement: trimmed(1, 460),
  raw: trimmed(1, 280),
  sinceDay: z.number().int().positive(),
});

export const reactionSchema = z.object({
  id: trimmed(1, 40),
  noticed: trimmed(1, 360),
  attempt: trimmed(1, 360),
  invention: trimmed(1, 360),
  quote: trimmed(1, 260),
  mood: z.enum(MOODS),
});

export const storySchema = z.object({
  headline: trimmed(1, 140),
  body: trimmed(1, 900),
});

export const paperSchema = z.object({
  headline: trimmed(1, 160),
  deck: trimmed(1, 320),
  stamp: z.enum(STAMPS),
  stampNote: trimmed(1, 100),
  stories: z.tuple([storySchema, storySchema, storySchema]),
});

export const usageSummarySchema = z.object({
  promptTokens: z.number().int().nonnegative(),
  completionTokens: z.number().int().nonnegative(),
  totalTokens: z.number().int().nonnegative(),
  costUsd: z.number().nonnegative(),
  calls: z.number().int().nonnegative(),
});

export const editionSchema = z.object({
  id: trimmed(1, 100),
  day: z.number().int().positive(),
  action: z.enum(RULE_ACTIONS),
  rule: ruleSchema.nullable(),
  previousRule: ruleSchema.nullable(),
  reactions: z.array(reactionSchema).min(1).max(12),
  paper: paperSchema,
  pulse: trimmed(1, 240),
  createdAt: trimmed(1, 40),
  engine: trimmed(1, 120),
  usage: usageSummarySchema.nullable(),
});

export const stateSchema = z.object({
  v: z.literal(1),
  day: z.number().int().nonnegative(),
  activeRule: ruleSchema.nullable(),
  editions: z.array(editionSchema).max(20),
});

export const ruleDraftSchema = z.object({
  title: trimmed(1, 140),
  summary: trimmed(1, 360),
  enforcement: trimmed(1, 460),
});

export const pulseSchema = trimmed(1, 240);

export const residentsPlaySchema = z.object({
  verdict: z.literal('play'),
  rule: ruleDraftSchema,
  pulse: pulseSchema,
  residents: z.array(reactionSchema).min(1).max(12),
});

export const residentsRefuseSchema = z.object({
  verdict: z.literal('refuse'),
  refusal: trimmed(1, 360),
  alternative: trimmed(1, 280),
});

export const residentsOutputSchema = z.discriminatedUnion('verdict', [
  residentsPlaySchema,
  residentsRefuseSchema,
]);

export type RuleDraft = z.infer<typeof ruleDraftSchema>;
export type ResidentsOutput = z.infer<typeof residentsOutputSchema>;
export type PaperOutput = z.infer<typeof paperSchema>;

export class OutputError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = 'OutputError';
    this.code = code;
  }
}

/** Parse the JSON body of a model reply, accepting a fenced block but never repairing broken JSON. */
export function parseJsonLoose(content: string): unknown {
  let text = content.trim();
  const fence = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fence) text = fence[1].trim();

  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(text.slice(start, end + 1));
      } catch {
        // Fall through to the single error below.
      }
    }
    throw new OutputError('bad_json', 'The model did not return valid JSON.');
  }
}

export function parseResidentsOutput(input: unknown, expectedIds: string[]): ResidentsOutput {
  const parsed = residentsOutputSchema.safeParse(input);
  if (!parsed.success) {
    throw new OutputError('bad_residents_shape', 'The residents reply did not match the contract.');
  }
  if (parsed.data.verdict === 'play') {
    const ids = parsed.data.residents.map((reaction) => reaction.id);
    const unique = new Set(ids);
    if (
      ids.length !== expectedIds.length ||
      unique.size !== expectedIds.length ||
      expectedIds.some((id) => !unique.has(id))
    ) {
      throw new OutputError('bad_residents_ids', 'The residents reply did not cover the cast exactly once.');
    }
  }
  return parsed.data;
}

export function parsePaperOutput(input: unknown): PaperOutput {
  const parsed = paperSchema.safeParse(input);
  if (!parsed.success) {
    throw new OutputError('bad_paper_shape', 'The newspaper reply did not match the contract.');
  }
  return parsed.data;
}
