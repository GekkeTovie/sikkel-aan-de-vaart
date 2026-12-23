import { describe, expect, it } from 'vitest';
import { localRefusal } from '../engine/safety';
import { RULE_IDEAS, SPECIMEN_EDITION, TOWN } from './sikkel';

// Dutch place words, cultural words, old personal names and old business names that must not return.
const DUTCH_LEFTOVERS =
  /\b(Sluis|Sikkelse|Courant|Sikkel Courier|Courier Press|Drukkerij|Bakkerij|Vishandel|Molen|Lantaarnkerk|Dijkhuis|polderkaart|ongeveer|liefje|ooievaar|Kromme|Zevende|polderkoek|appeltaart|Driehuizen|Veerhuis|Leeslamp|Bezorgde|Rechte Hoek|Kleine Molen|Bram's Sluis|Uit.?d|Nr\.|Grietje|Diederik|Willemijn|Lotte|Henk-Jan|Henkjan|Kees|Karel|Saar|Bakker|Hoogendoorn|Sikkema|Terpstra|Visserman|Molenaar|van der Plas|de Wit|de Vries)\b/i;

const ENGLISH_CAST = [
  'Grace Atwater',
  'Derek Sickle',
  'Bram Highthorn',
  'Willa Banks',
  'Lottie Fisher',
  'Henry Miller',
  'Priya Raman',
  'Charlie White',
];

const ENGLISH_PLACES = [
  'Sikkel Lock',
  'Polder Post Press',
  'The Crooked Crust Bakery',
  'Lantern Church',
  'The Silver Scale',
  'The Crooked Sickle Mill',
  'The Seventh Lock Café',
  'Dike House',
];

// Raw text of the app source, README and example starter, so old Dutch names cannot slip back in anywhere.
const PROJECT_TEXT = import.meta.glob<string>(
  [
    '../../src/**/*.{ts,tsx,css}',
    '../../examples/**/*.{json,md,html,mjs}',
    '../../README.md',
    '../../index.html',
  ],
  { query: '?raw', import: 'default', eager: true },
);

function projectTextFiles(): Array<[string, string]> {
  return Object.entries(PROJECT_TEXT).filter(
    ([file]) => !file.endsWith('localization.test.ts') && !file.endsWith('package-lock.json'),
  );
}

function visibleTownText(): string {
  const specimen = SPECIMEN_EDITION;
  const pieces: string[] = [
    TOWN.name,
    TOWN.newspaper,
    TOWN.motto,
    TOWN.tagline,
    TOWN.intro,
    TOWN.region,
    ...RULE_IDEAS,
    specimen.pulse,
    specimen.rule?.title ?? '',
    specimen.rule?.summary ?? '',
    specimen.rule?.enforcement ?? '',
    specimen.paper.headline,
    specimen.paper.deck,
    specimen.paper.stampNote,
    ...specimen.paper.stories.flatMap((story) => [story.headline, story.body]),
    ...specimen.reactions.flatMap((reaction) => [reaction.noticed, reaction.attempt, reaction.invention, reaction.quote]),
    ...TOWN.residents.flatMap((resident) => [
      resident.name,
      resident.role,
      resident.place,
      resident.character,
      resident.secret,
      resident.voice,
      resident.wants,
    ]),
  ];
  for (let day = 0; day < 6; day += 1) {
    const refusal = localRefusal('All residents must shoot the neighbours.', 'enact', day);
    if (refusal) pieces.push(refusal.refusal, refusal.alternative);
  }
  return pieces.join('\n');
}

describe('English localization of visible town copy', () => {
  it('uses English names for every resident, business, place and the newspaper', () => {
    expect(TOWN.newspaper).toBe('The Polder Post');
    expect(TOWN.residents.map((resident) => resident.name)).toEqual(ENGLISH_CAST);
    expect(TOWN.residents.map((resident) => resident.place)).toEqual(ENGLISH_PLACES);
    expect(SPECIMEN_EDITION.reactions.map((reaction) => reaction.id)).toEqual(
      TOWN.residents.map((resident) => resident.id),
    );
  });

  it('leaves no Dutch names, business names or cultural words in the town data', () => {
    const text = visibleTownText();
    const leftovers = text.match(new RegExp(DUTCH_LEFTOVERS.source, 'gi')) ?? [];
    expect(leftovers).toEqual([]);
    // The only Dutch proper noun left is the town's own name, used as a place name.
    const enteredPlaceNames = text.match(/\bSikkel aan de Vaart\b/g) ?? [];
    expect(enteredPlaceNames.length).toBeGreaterThan(0);
  });

  it('keeps Dutch names and business names out of the source, README and examples', () => {
    const hits: string[] = [];
    for (const [file, content] of projectTextFiles()) {
      const match = content.match(new RegExp(DUTCH_LEFTOVERS.source, 'i'));
      if (match) hits.push(`${file}: ${match[0]}`);
    }
    expect(hits).toEqual([]);
  });

  it('explains polder, dike and guilder for visitors who do not know the setting', () => {
    expect(TOWN.tagline).toMatch(/A polder is low farmland won back from the water and kept dry by dikes/i);
    expect(TOWN.intro).toMatch(/dikes \(raised earthen banks\)/i);
    expect(TOWN.intro).toMatch(/guilders, an old coin/i);
  });
});
