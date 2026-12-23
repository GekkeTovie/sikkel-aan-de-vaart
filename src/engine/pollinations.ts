import type { ChatMessage } from './prompts';
import { OutputError, parseJsonLoose } from './schemas';

export const GEN_BASE = 'https://gen.pollinations.ai';
export const ENTER_BASE = 'https://enter.pollinations.ai';

export type PollinationsErrorCode =
  | 'unauthorized'
  | 'insufficient'
  | 'rate_limited'
  | 'timeout'
  | 'network'
  | 'server'
  | 'bad_output'
  | 'aborted';

export class PollinationsError extends Error {
  readonly code: PollinationsErrorCode;
  readonly status: number | null;

  constructor(code: PollinationsErrorCode, message: string, status: number | null = null) {
    super(message);
    this.name = 'PollinationsError';
    this.code = code;
    this.status = status;
  }
}

export interface ChatUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number | null;
}

export interface ChatResult {
  data: unknown;
  usage: ChatUsage;
  model: string;
}

interface ChatOptions {
  token: string;
  model: string;
  messages: ChatMessage[];
  maxTokens: number;
  reasoningEffort?: 'low' | 'minimal';
  signal?: AbortSignal;
  fetchImpl?: typeof fetch;
}

function nonNegativeInt(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
}

function errorCodeFor(status: number): PollinationsErrorCode {
  if (status === 401) return 'unauthorized';
  if (status === 402 || status === 403) return 'insufficient';
  if (status === 429) return 'rate_limited';
  if (status >= 500) return 'server';
  return 'server';
}

function extractErrorMessage(body: unknown): string | null {
  if (!body || typeof body !== 'object') return null;
  const record = body as Record<string, unknown>;
  const error = record.error;
  if (error && typeof error === 'object') {
    const message = (error as Record<string, unknown>).message;
    if (typeof message === 'string' && message.trim()) return message.trim().slice(0, 300);
  }
  if (typeof error === 'string' && error.trim()) return error.trim().slice(0, 300);
  if (typeof record.message === 'string' && record.message.trim()) return record.message.trim().slice(0, 300);
  return null;
}

/** One Pollinations chat completion that must return a JSON object. No hidden retries. */
export async function requestJson({
  token,
  model,
  messages,
  maxTokens,
  reasoningEffort,
  signal,
  fetchImpl = fetch,
}: ChatOptions): Promise<ChatResult> {
  const body: Record<string, unknown> = {
    model,
    messages,
    max_tokens: maxTokens,
    response_format: { type: 'json_object' },
  };
  if (reasoningEffort) body.reasoning_effort = reasoningEffort;

  let response: Response;
  try {
    response = await fetchImpl(`${GEN_BASE}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw new PollinationsError('aborted', 'The request was cancelled.');
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new PollinationsError('timeout', 'Pollinations took too long to answer.');
    }
    throw new PollinationsError('network', 'Could not reach Pollinations. Check your connection and try again.');
  }

  if (!response.ok) {
    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      // The status still tells us enough to give a useful message.
    }
    const detail = extractErrorMessage(payload);
    const code = errorCodeFor(response.status);
    if (code === 'unauthorized') {
      throw new PollinationsError('unauthorized', 'Your Pollinations session has ended. Sign in again to continue.', 401);
    }
    if (code === 'insufficient') {
      throw new PollinationsError(
        'insufficient',
        detail ??
          'This request was not allowed. Check your Pollinations balance, or pick the Polder engine for quest credit.',
        response.status,
      );
    }
    if (code === 'rate_limited') {
      throw new PollinationsError('rate_limited', 'Pollinations is busy right now. Wait a moment and try again.', 429);
    }
    throw new PollinationsError('server', 'Pollinations could not finish this edition. Your rule is still here to try again.', response.status);
  }

  let envelope: unknown;
  try {
    envelope = await response.json();
  } catch {
    throw new PollinationsError('bad_output', 'Pollinations returned an unreadable response.');
  }

  const record = envelope && typeof envelope === 'object' ? (envelope as Record<string, unknown>) : {};
  const choices = Array.isArray(record.choices) ? record.choices : [];
  const first = choices[0] && typeof choices[0] === 'object' ? (choices[0] as Record<string, unknown>) : null;
  const message = first?.message && typeof first.message === 'object' ? (first.message as Record<string, unknown>) : null;
  const content = message?.content;

  if (typeof content !== 'string' || !content.trim()) {
    throw new PollinationsError('bad_output', 'The model returned an empty reply. Your rule is still here to try again.');
  }

  let data: unknown;
  try {
    data = parseJsonLoose(content);
  } catch (error) {
    if (error instanceof OutputError) {
      throw new PollinationsError('bad_output', 'The model did not return a usable JSON reply. Your rule is still here to try again.');
    }
    throw error;
  }

  const usageRecord = record.usage && typeof record.usage === 'object' ? (record.usage as Record<string, unknown>) : {};
  const promptTokens = nonNegativeInt(usageRecord.prompt_tokens);
  const completionTokens = nonNegativeInt(usageRecord.completion_tokens);
  const totalRaw = nonNegativeInt(usageRecord.total_tokens);
  const reportedModel = typeof record.model === 'string' && record.model.trim() ? record.model : model;

  return {
    data,
    usage: {
      promptTokens,
      completionTokens,
      totalTokens: totalRaw > 0 ? totalRaw : promptTokens + completionTokens,
    },
    model: reportedModel,
  };
}
