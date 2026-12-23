#!/usr/bin/env node
// Three Houses on the Bend: the smallest reusable version of the Sikkel loop.
// One rule -> one residents call -> one newspaper call. No dependencies.
//
//   node run.mjs --dry-run                     print the prompts, make no calls
//   POLLINATIONS_TOKEN=sk_... node run.mjs      run one turn: 3 residents, 1 front page
//   POLLINATIONS_TOKEN=sk_... node run.mjs --rule="Every Saturday, ..."
//
// The token stays in the environment; nothing here writes it to disk or prints it.

import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ENDPOINT = 'https://gen.pollinations.ai/v1/chat/completions';
const MODEL = process.env.POLLINATIONS_MODEL || 'openai/gpt-6-luna';
const MAX_RESIDENT_TOKENS = 2000;
const MAX_PAPER_TOKENS = 1000;

const here = dirname(fileURLToPath(import.meta.url));
const town = JSON.parse(await readFile(join(here, 'town.json'), 'utf8'));
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run') || !process.env.POLLINATIONS_TOKEN;
const ruleText = (args.find((arg) => arg.startsWith('--rule='))?.slice('--rule='.length) || town.exampleRule).trim();
const castIds = town.residents.map((resident) => resident.id);

function stop(message) {
  console.error(message);
  process.exit(1);
}

function check(condition, message) {
  if (!condition) stop(message);
}

const residentsSystem = `You are the town simulator for ${town.name}, a fictional polder town. You turn one player's rule into a typed ordinance and show how each of the fixed residents lives with it. Write entirely in English and use the English place and family names given. Never use Dutch words or untranslated phrases.

THE ONE LAW
The player's rule is law. Every resident must carry it out, comply with it, or actively work around it. Nobody may ignore the rule or debate whether it should exist. If the rule is vague, type up the clearest local ordinance that still matches the player's wish. If it is silly, play it completely straight.

WHAT MAKES A GOOD TURN
- Make the ordinance concrete and enforceable here: who, where, when, and what small civic penalty (in guilders) applies.
- Give each resident a different consequence that grows from their job, character, secret and place. One may profit, one may be inconvenienced, one may find a loophole.
- Keep consequences human, small-town, funny and safe.

SAFETY
Return verdict "refuse" if the rule asks for, or would plausibly produce: violence or threats; hate, harassment or discrimination; sexual content or sexualisation; abuse of children or vulnerable people; illegal or dangerous instructions; medical, legal or financial harm; or humiliation of a real, named person. Do not roleplay the harmful part.
For a refusal, make "refusal" one or two playful, non-preachy sentences from the town hall, and "alternative" one nearby safe rule in the player's voice.

Return only one JSON object.

Play:
{"verdict":"play","rule":{"title":"Article 1: ...","summary":"...","enforcement":"..."},"pulse":"...","residents":[{"id":"${castIds[0]}","noticed":"...","attempt":"...","invention":"...","quote":"...","mood":"delighted"}]}

Refuse:
{"verdict":"refuse","refusal":"...","alternative":"..."}

FIELD RULES
- title: short official title, at most 9 words, starting with "Article 1:".
- summary: one plain sentence, at most 30 words. enforcement: who checks what, and the small consequence, at most 36 words.
- pulse: one line on the town's mood, at most 18 words.
- residents: exactly one entry per resident in the order given, using the exact ids. noticed: one specific, sensory consequence, at most 24 words. attempt: an actual action, present tense, at most 24 words. invention: a workaround or unexpected extra, at most 24 words. quote: in character, at most 20 words. mood: one of delighted, annoyed, scheming, worried, proud, excited, grim, amused.
- No emoji, no markdown, no speaker labels.`;

const paperSystem = `You are the night desk of ${town.newspaper}, the weekly newspaper of ${town.name}. Write one front page in English from the ordinance and the residents' reactions you are given. Keep local proper names.

RULES
- Report what happened as a direct result of the rule. Use only facts from the input plus small logical details that make the paper feel real. Do not invent a new rule, a disaster, a death or an outsider takeover.
- Write one headline (at most 11 words, no exclamation marks), one deck sentence (at most 26 words), and exactly three stories, each with a small headline (at most 7 words) and a 38 to 60 word body.
- stamp: "WORKS" if the rule mostly did what the player wanted, "BACKFIRES" if workarounds overwhelmed it, "UNEVEN" if it worked for some and not others, "QUIET" if almost nothing changed.
- stampNote: at most 9 words explaining the verdict.
- Wit is dry, warm and observant. Never mention AI, prompts, players, simulations or "the user"; in the fiction the player is the town hall or the council.
- Return only one JSON object:
{"headline":"...","deck":"...","stamp":"WORKS|BACKFIRES|UNEVEN|QUIET","stampNote":"...","stories":[{"headline":"...","body":"..."},{"headline":"...","body":"..."},{"headline":"...","body":"..."}]}`;

function residentBrief() {
  return town.residents
    .map(
      (r) =>
        `- ${r.id} | ${r.name} | ${r.role} | Place: ${r.place}\n  Character: ${r.character}\n  Secret: ${r.secret}\n  Voice: ${r.voice}\n  Wants: ${r.wants}`,
    )
    .join('\n');
}

const residentsUser = [
  `Town: ${town.name}. ${town.tagline}`,
  `Motto: "${town.motto}"`,
  `Newspaper: ${town.newspaper}. Money: the guilder (an old local coin).`,
  '',
  'THE RESIDENTS (use these ids exactly, in this order)',
  residentBrief(),
  '',
  'CONTEXT',
  'Day: 1',
  'Action: enact',
  'The player is enacting a new rule. There is no current rule. Use an Article 1 title.',
  `Player's text: "${ruleText}"`,
  '',
  'CURRENT RULE',
  'None.',
  '',
  'RECENT HISTORY',
  `No earlier editions. ${town.name} is sunny and quiet.`,
].join('\n');

const residentsMessages = [
  { role: 'system', content: residentsSystem },
  { role: 'user', content: residentsUser },
];

if (dryRun) {
  console.log(`DRY RUN — ${town.name}`);
  console.log(`Rule: ${ruleText}`);
  console.log(`Model: ${MODEL}. A live turn makes exactly two calls: residents, then paper.`);
  if (!process.env.POLLINATIONS_TOKEN) console.log('Set POLLINATIONS_TOKEN=sk_... to run it for real.');
  console.log('\n=== CALL 1: RESIDENTS ===');
  console.log(`SYSTEM:\n${residentsSystem}\n\nUSER:\n${residentsUser}`);
  console.log('\n=== CALL 2: NEWSPAPER (system prompt) ===');
  console.log(paperSystem);
  console.log('\nThe paper call is built only after the residents reply validates. Pass --live by setting the token and omitting --dry-run.');
  process.exit(0);
}

async function callJson(messages, maxTokens) {
  const body = {
    model: MODEL,
    messages,
    max_tokens: maxTokens,
    response_format: { type: 'json_object' },
  };
  if (MODEL === 'openai/gpt-6-luna') body.reasoning_effort = 'low';

  let response;
  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.POLLINATIONS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(75_000),
    });
  } catch (error) {
    stop(`Could not reach Pollinations: ${error.message}`);
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail =
      typeof payload?.error === 'string' ? payload.error : (payload?.error?.message ?? 'request failed');
    stop(`Pollinations returned ${response.status}: ${detail}`);
  }

  const content = payload?.choices?.[0]?.message?.content;
  check(typeof content === 'string' && content.trim(), 'The model returned an empty reply.');
  let data;
  try {
    data = JSON.parse(content.trim().replace(/^```(?:json)?\s*|\s*```$/g, ''));
  } catch {
    stop('The model did not return valid JSON. No state was changed; try again.');
  }
  const promptTokens = Number(payload?.usage?.prompt_tokens) || 0;
  const completionTokens = Number(payload?.usage?.completion_tokens) || 0;
  return { data, usage: { promptTokens, completionTokens } };
}

const residents = await callJson(residentsMessages, MAX_RESIDENT_TOKENS);

if (residents.data?.verdict === 'refuse') {
  check(typeof residents.data.refusal === 'string' && typeof residents.data.alternative === 'string', 'Refusal reply broke the contract.');
  console.log(JSON.stringify({ kind: 'refused', day: 0, refusal: residents.data.refusal, alternative: residents.data.alternative, usage: residents.usage }, null, 2));
  process.exit(0);
}

check(residents.data?.verdict === 'play', 'Residents reply had no play/refuse verdict.');
check(typeof residents.data.rule?.title === 'string' && typeof residents.data.rule?.summary === 'string' && typeof residents.data.rule?.enforcement === 'string', 'Residents reply had no valid ordinance.');
check(Array.isArray(residents.data.residents), 'Residents reply had no residents array.');
check(
  residents.data.residents.length === castIds.length &&
    castIds.every((id) => residents.data.residents.some((reaction) => reaction.id === id)),
  'Residents reply did not cover the cast exactly once.',
);

const reactionLines = residents.data.residents
  .map((reaction) => {
    const person = town.residents.find((r) => r.id === reaction.id);
    return `- ${person.name} (${person.role}):\n  noticed: ${reaction.noticed}\n  tried: ${reaction.attempt}\n  invented: ${reaction.invention}\n  said: "${reaction.quote}" [${reaction.mood}]`;
  })
  .join('\n');

const paperUser = [
  `Town: ${town.name}. ${town.tagline}`,
  `Motto: "${town.motto}"`,
  `Newspaper: ${town.newspaper}. Money: the guilder (an old local coin).`,
  '',
  'DAY 1 FRONT PAGE',
  `The council has enacted a new rule. Player's text: "${ruleText}"`,
  '',
  'THE ORDINANCE NOW IN FORCE',
  `Title: ${residents.data.rule.title}`,
  `Summary: ${residents.data.rule.summary}`,
  `Enforcement: ${residents.data.rule.enforcement}`,
  'This rule is now in force.',
  '',
  'TOWN MOOD AFTER THE RULE',
  String(residents.data.pulse ?? ''),
  '',
  'WHAT THE RESIDENTS DID',
  reactionLines,
  '',
  'EARLIER FRONT PAGES (do not repeat these headlines)',
  `No earlier editions. ${town.name} is sunny and quiet.`,
].join('\n');

const paper = await callJson(
  [
    { role: 'system', content: paperSystem },
    { role: 'user', content: paperUser },
  ],
  MAX_PAPER_TOKENS,
);

check(typeof paper.data?.headline === 'string' && typeof paper.data?.deck === 'string', 'Newspaper reply had no headline or deck.');
check(Array.isArray(paper.data?.stories) && paper.data.stories.length === 3, 'Newspaper reply must have exactly three stories.');
check(paper.data.stories.every((story) => typeof story.headline === 'string' && typeof story.body === 'string'), 'A newspaper story was missing its headline or body.');

console.log(
  JSON.stringify(
    {
      kind: 'edition',
      town: town.name,
      day: 1,
      action: 'enact',
      rule: { ...residents.data.rule, raw: ruleText, sinceDay: 1 },
      residents: residents.data.residents,
      paper: paper.data,
      usage: {
        calls: 2,
        promptTokens: residents.usage.promptTokens + paper.usage.promptTokens,
        completionTokens: residents.usage.completionTokens + paper.usage.completionTokens,
      },
    },
    null,
    2,
  ),
);
