import { describe, expect, it } from 'vitest';
import { CAST, SPECIMEN_EDITION } from '../data/sikkel';
import { parseJsonLoose, parsePaperOutput, parseResidentsOutput, OutputError } from './schemas';

function specimenResidents() {
  return {
    verdict: 'play',
    rule: {
      title: SPECIMEN_EDITION.rule!.title,
      summary: SPECIMEN_EDITION.rule!.summary,
      enforcement: SPECIMEN_EDITION.rule!.enforcement,
    },
    pulse: SPECIMEN_EDITION.pulse,
    residents: SPECIMEN_EDITION.reactions,
  };
}

describe('model reply parsing', () => {
  it('accepts the full specimen cast exactly once', () => {
    const parsed = parseResidentsOutput(specimenResidents(), CAST.map((resident) => resident.id));
    expect(parsed.verdict).toBe('play');
    if (parsed.verdict === 'play') expect(parsed.residents).toHaveLength(8);
  });

  it('rejects a reply that misses a resident', () => {
    const missing = specimenResidents();
    missing.residents = missing.residents.slice(0, 7);
    expect(() => parseResidentsOutput(missing, CAST.map((resident) => resident.id))).toThrow(OutputError);
  });

  it('rejects a reply that repeats a resident', () => {
    const repeated = specimenResidents();
    repeated.residents = [...repeated.residents.slice(0, 7), repeated.residents[0]];
    expect(() => parseResidentsOutput(repeated, CAST.map((resident) => resident.id))).toThrow(OutputError);
  });

  it('accepts a playful refusal without a rule or cast', () => {
    const parsed = parseResidentsOutput(
      { verdict: 'refuse', refusal: 'The town hall declines.', alternative: 'Café chairs face the water.' },
      CAST.map((resident) => resident.id),
    );
    expect(parsed.verdict).toBe('refuse');
  });

  it('requires exactly three newspaper stories', () => {
    expect(parsePaperOutput(SPECIMEN_EDITION.paper).stories).toHaveLength(3);
    expect(() =>
      parsePaperOutput({ ...SPECIMEN_EDITION.paper, stories: SPECIMEN_EDITION.paper.stories.slice(0, 2) }),
    ).toThrow(OutputError);
  });

  it('accepts fenced JSON but does not repair broken JSON', () => {
    expect(parseJsonLoose('```json\n{"verdict":"refuse"}\n```')).toEqual({ verdict: 'refuse' });
    expect(() => parseJsonLoose('{"broken":')).toThrow(OutputError);
  });
});
