import { describe, expect, it } from 'vitest';
import { CAST, SPECIMEN_EDITION } from '../data/sikkel';
import { PollinationsError } from './pollinations';
import { runTurn } from './simulate';
import { emptyState, type TownState } from './types';

type Reply = { content: string } | { status: number; body: unknown };

function apiResponse(reply: Reply): Response {
  if ('content' in reply) {
    return new Response(
      JSON.stringify({
        model: 'openai/gpt-6-luna',
        choices: [{ message: { content: reply.content } }],
        usage: { prompt_tokens: 1000, completion_tokens: 500, total_tokens: 1500 },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  }
  return new Response(JSON.stringify(reply.body), {
    status: reply.status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function residentsReply(verdict: 'play' | 'refuse' = 'play'): Reply {
  if (verdict === 'refuse') {
    return {
      content: JSON.stringify({
        verdict: 'refuse',
        refusal: 'The town hall has pinned that one to the noticeboard with a firm no.',
        alternative: 'Café chairs must face the water after noon.',
      }),
    };
  }
  return {
    content: JSON.stringify({
      verdict: 'play',
      rule: {
        title: SPECIMEN_EDITION.rule!.title,
        summary: SPECIMEN_EDITION.rule!.summary,
        enforcement: SPECIMEN_EDITION.rule!.enforcement,
      },
      pulse: SPECIMEN_EDITION.pulse,
      residents: SPECIMEN_EDITION.reactions,
    }),
  };
}

function fakeFetch(replies: Reply[]) {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const index = calls.length;
    calls.push({ url: String(input), init: init ?? {} });
    const reply = replies[index];
    if (!reply) throw new Error(`Unexpected call ${index + 1}`);
    return apiResponse(reply);
  };
  return { fetchImpl, calls };
}

const PLAYER_RULE = 'Every Tuesday, all bread must be baked in the shape of the sluice gate.';

describe('the two-call turn', () => {
  it('runs one residents call and one paper call, then advances the town', async () => {
    const { fetchImpl, calls } = fakeFetch([residentsReply('play'), { content: JSON.stringify(SPECIMEN_EDITION.paper) }]);
    const before = emptyState();
    const snapshot = JSON.stringify(before);

    const result = await runTurn({
      state: before,
      action: 'enact',
      playerText: PLAYER_RULE,
      token: 'sk_test_only',
      engineId: 'polder',
      fetchImpl,
    });

    expect(calls).toHaveLength(2);
    expect(calls.every((call) => call.url === 'https://gen.pollinations.ai/v1/chat/completions')).toBe(true);
    expect(calls.every((call) => new Headers(call.init.headers).get('Authorization') === 'Bearer sk_test_only')).toBe(true);
    const firstBody = JSON.parse(String(calls[0].init.body));
    const secondBody = JSON.parse(String(calls[1].init.body));
    expect(firstBody.model).toBe('openai/gpt-6-luna');
    expect(firstBody.response_format).toEqual({ type: 'json_object' });
    expect(firstBody.messages[0].content).toContain("The player's rule is law");
    expect(secondBody.messages[0].content).toContain('DE SIKKELSE COURANT');
    expect(firstBody.messages[1].content).toContain(PLAYER_RULE);
    expect(JSON.stringify(before)).toBe(snapshot);

    expect(result.kind).toBe('edition');
    if (result.kind !== 'edition') return;
    expect(result.edition.day).toBe(1);
    expect(result.edition.action).toBe('enact');
    expect(result.edition.rule?.raw).toBe(PLAYER_RULE);
    expect(result.edition.reactions).toHaveLength(CAST.length);
    expect(result.edition.paper.stories).toHaveLength(3);
    expect(result.state.day).toBe(1);
    expect(result.state.activeRule?.raw).toBe(PLAYER_RULE);
    expect(result.state.editions).toHaveLength(1);
    expect(result.usage).toMatchObject({ promptTokens: 2000, completionTokens: 1000, totalTokens: 3000, calls: 2 });
    expect(result.usage?.costUsd).toBeCloseTo(0.000525, 6);
  });

  it('stops after one call when the model refuses, and spends no day', async () => {
    const { fetchImpl, calls } = fakeFetch([residentsReply('refuse')]);
    const before = emptyState();

    const result = await runTurn({
      state: before,
      action: 'enact',
      playerText: 'Nobody may ever agree with the baker again.',
      token: 'sk_test_only',
      engineId: 'polder',
      fetchImpl,
    });

    expect(calls).toHaveLength(1);
    expect(result.kind).toBe('refused');
    if (result.kind === 'refused') {
      expect(result.alternative.length).toBeGreaterThan(10);
      expect(result.refusal).not.toMatch(/AI|prompt/i);
    }
    expect(before.day).toBe(0);
    expect(before.editions).toHaveLength(0);
  });

  it('makes zero calls for an explicit harmful rule caught locally', async () => {
    const { fetchImpl, calls } = fakeFetch([]);
    const result = await runTurn({
      state: emptyState(),
      action: 'enact',
      playerText: 'All residents must shoot the neighbours.',
      token: 'sk_test_only',
      engineId: 'polder',
      fetchImpl,
    });
    expect(calls).toHaveLength(0);
    expect(result.kind).toBe('refused');
    expect(result.usage).toBeNull();
  });

  it('does not advance the town when the newspaper reply breaks the contract', async () => {
    const { fetchImpl, calls } = fakeFetch([residentsReply('play'), { content: JSON.stringify({ headline: 'Only a headline' }) }]);
    const before = emptyState();

    await expect(
      runTurn({
        state: before,
        action: 'enact',
        playerText: PLAYER_RULE,
        token: 'sk_test_only',
        engineId: 'polder',
        fetchImpl,
      }),
    ).rejects.toMatchObject({ name: 'PollinationsError', code: 'bad_output' });

    expect(calls).toHaveLength(2);
    expect(before.day).toBe(0);
    expect(before.editions).toHaveLength(0);
  });

  it('repeals the standing rule and keeps the old rule in the edition', async () => {
    const current: TownState = {
      v: 1,
      day: 1,
      activeRule: SPECIMEN_EDITION.rule,
      editions: [SPECIMEN_EDITION],
    };
    const { fetchImpl } = fakeFetch([residentsReply('play'), { content: JSON.stringify(SPECIMEN_EDITION.paper) }]);

    const result = await runTurn({
      state: current,
      action: 'repeal',
      playerText: SPECIMEN_EDITION.rule!.raw,
      token: 'sk_test_only',
      engineId: 'polder',
      fetchImpl,
    });

    expect(result.kind).toBe('edition');
    if (result.kind !== 'edition') return;
    expect(result.state.day).toBe(2);
    expect(result.state.activeRule).toBeNull();
    expect(result.edition.rule).toBeNull();
    expect(result.edition.previousRule?.title).toBe(SPECIMEN_EDITION.rule!.title);
    expect(result.state.editions).toHaveLength(2);
  });

  it('maps an expired key to an unauthorized error without losing the caller state', async () => {
    const { fetchImpl } = fakeFetch([
      { status: 401, body: { success: false, error: { code: 'UNAUTHORIZED', message: 'A valid API key is required.' } } },
    ]);
    const before = emptyState();
    await expect(
      runTurn({
        state: before,
        action: 'enact',
        playerText: PLAYER_RULE,
        token: 'sk_expired',
        engineId: 'polder',
        fetchImpl,
      }),
    ).rejects.toMatchObject({ name: 'PollinationsError', code: 'unauthorized' } satisfies Partial<PollinationsError>);
    expect(before.day).toBe(0);
  });
});
