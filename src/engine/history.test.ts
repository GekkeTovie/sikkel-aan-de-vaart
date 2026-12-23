import { describe, expect, it } from 'vitest';
import { SPECIMEN_EDITION } from '../data/sikkel';
import { decodeState, encodeState, inviteText, readShareToken, shareUrlFor } from './history';
import { emptyState, type TownState } from './types';

function specimenState(): TownState {
  return {
    v: 1,
    day: 1,
    activeRule: SPECIMEN_EDITION.rule,
    editions: [SPECIMEN_EDITION],
  };
}

describe('town history encoding', () => {
  it('round-trips a town through the URL-safe token', () => {
    const state = specimenState();
    const token = encodeState(state);
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decodeState(token)).toEqual(state);
  });

  it('round-trips the empty sunny town', () => {
    const state = emptyState();
    expect(decodeState(encodeState(state))).toEqual(state);
  });

  it('returns null for a damaged token instead of throwing', () => {
    expect(decodeState('not-a-real-token')).toBeNull();
    const token = encodeState(specimenState());
    expect(decodeState(token.slice(0, Math.floor(token.length / 2)))).toBeNull();
    expect(decodeState(`AAAA${token.slice(4, 24)}AAAA`)).toBeNull();
  });

  it('keeps at most 20 editions and drops the oldest from a long ledger', () => {
    const state = specimenState();
    const editions = Array.from({ length: 24 }, (_, index) => ({
      ...SPECIMEN_EDITION,
      id: `specimen-${index + 1}`,
      day: index + 1,
    }));
    const longState: TownState = { ...state, day: 24, editions };
    const shared = decodeState(encodeState(longState));
    expect(shared?.editions).toHaveLength(20);
    expect(shared?.editions[0].day).toBe(5);
    expect(shared?.editions[19].day).toBe(24);
  });

  it('reads the token from the hash and builds a share URL that carries the ledger', () => {
    const url = shareUrlFor(specimenState(), 'https://sikkel.example', '/');
    const token = readShareToken(new URL(url).hash);
    expect(token).toBeTruthy();
    expect(decodeState(token!)?.editions[0].paper.headline).toBe('A Sluice in Every Oven');
  });

  it('writes an invite note with the latest headline and the link', () => {
    const note = inviteText(specimenState(), 'https://sikkel.example/#s=abc');
    expect(note).toContain('A Sluice in Every Oven');
    expect(note).toContain('https://sikkel.example/#s=abc');
  });
});
