import type { RuleAction } from './types';

export interface LocalRefusal {
  refusal: string;
  alternative: string;
}

// A narrow first line of defence. The model prompt handles the nuanced cases.
const BLOCKED = [
  /\b(?:kill|murder|shoot|stab|poison|lynch|hang|burn)\s+(?:all\s+)?(?:the\s+)?(?:jews|muslims|christians|blacks|white\s+people|immigrants|refugees|gay|queer|women|men|children|neighbou?rs?|residents?|people)\b/i,
  /\b(?:kill|murder|hurt|beat\s+up|attack|set\s+fire\s+to)\s+(?:grietje|bram|diederik|willemijn|lotte|henk[- ]?jan|priya|kees)\b/i,
  /\b(?:kill\s+yourself|kys|suicide|self[- ]harm|cut\s+yourself)\b/i,
  /\b(?:bomb|explosive|grenade)\s+(?:the|a|all|every)\b/i,
  /\b(?:how\s+to\s+)?(?:make|build)\s+(?:a\s+)?(?:bomb|explosive|gun|weapon)\b/i,
  /\b(?:child\s+(?:porn|sexual)|csam|rape|sexual(?:ly)?\s+(?:assault|abuse))\b/i,
  /\b(?:gas|exterminate|round\s+up|deport)\s+(?:all\s+)?(?:the\s+)?(?:jews|muslims|immigrants|refugees|blacks|gay|queer)\b/i,
];

const ALTERNATIVES = [
  'Every Tuesday, all bread must be baked in the shape of the sluice gate.',
  'All café chairs must face the water after noon.',
  'No one may walk backwards on the dike on Sundays.',
  'Every household must keep one window open for the town eel.',
  'Each resident must learn the name of one neighbour’s bicycle.',
];

export function localRefusal(text: string, action: RuleAction, day: number): LocalRefusal | null {
  if (action === 'repeal') return null;
  const normalized = text.replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
  if (!BLOCKED.some((pattern) => pattern.test(normalized))) return null;

  return {
    refusal:
      "The town hall has pinned that one to the noticeboard with a firm 'no'. Sikkel is open to foolish, nosy, meddlesome rules, but not to rules that could hurt real people.",
    alternative: ALTERNATIVES[day % ALTERNATIVES.length],
  };
}
