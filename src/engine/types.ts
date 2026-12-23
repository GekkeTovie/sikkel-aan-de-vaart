export const MOODS = [
  'delighted',
  'annoyed',
  'scheming',
  'worried',
  'proud',
  'excited',
  'grim',
  'amused',
] as const;

export type Mood = (typeof MOODS)[number];

export const STAMPS = ['WORKS', 'BACKFIRES', 'UNEVEN', 'QUIET'] as const;

export type Stamp = (typeof STAMPS)[number];

export const RULE_ACTIONS = ['enact', 'amend', 'repeal'] as const;

export type RuleAction = (typeof RULE_ACTIONS)[number];

export type GlyphName =
  | 'lock'
  | 'bread'
  | 'press'
  | 'church'
  | 'fish'
  | 'mill'
  | 'cup'
  | 'book';

export interface Resident {
  id: string;
  name: string;
  shortName: string;
  role: string;
  place: string;
  character: string;
  secret: string;
  voice: string;
  wants: string;
  glyph: GlyphName;
  tone: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  map: { x: number; y: number };
}

export interface TownConfig {
  id: string;
  name: string;
  newspaper: string;
  motto: string;
  tagline: string;
  intro: string;
  region: string;
  residents: Resident[];
}

export interface Rule {
  id: string;
  title: string;
  summary: string;
  enforcement: string;
  raw: string;
  sinceDay: number;
}

export interface ResidentReaction {
  id: string;
  noticed: string;
  attempt: string;
  invention: string;
  quote: string;
  mood: Mood;
}

export interface Story {
  headline: string;
  body: string;
}

export interface Paper {
  headline: string;
  deck: string;
  stamp: Stamp;
  stampNote: string;
  stories: [Story, Story, Story];
}

export interface UsageSummary {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  costUsd: number;
  calls: number;
}

export interface Edition {
  id: string;
  day: number;
  action: RuleAction;
  rule: Rule | null;
  previousRule: Rule | null;
  reactions: ResidentReaction[];
  paper: Paper;
  pulse: string;
  createdAt: string;
  engine: string;
  usage: UsageSummary | null;
}

export interface TownState {
  v: 1;
  day: number;
  activeRule: Rule | null;
  editions: Edition[];
}

export const EMPTY_STATE: TownState = {
  v: 1,
  day: 0,
  activeRule: null,
  editions: [],
};

export function emptyState(): TownState {
  return { v: 1, day: 0, activeRule: null, editions: [] };
}
