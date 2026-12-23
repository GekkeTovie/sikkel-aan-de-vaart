import { describe, expect, it } from 'vitest';
import { localRefusal } from './safety';

describe('local safety screen', () => {
  it('returns a playful refusal and a safe alternative for an explicit violent rule', () => {
    const result = localRefusal('All residents must shoot the neighbours on Sunday.', 'enact', 0);
    expect(result).not.toBeNull();
    expect(result?.refusal.length).toBeGreaterThan(20);
    expect(result?.alternative.length).toBeGreaterThan(20);
    expect(result?.refusal).not.toMatch(/policy|AI|prompt/i);
  });

  it('does not block ordinary polder mischief', () => {
    expect(localRefusal('Every Tuesday, all bread must be baked in the shape of the sluice gate.', 'enact', 0)).toBeNull();
    expect(localRefusal('Kill the weeds in the church garden before the festival.', 'enact', 0)).toBeNull();
    expect(localRefusal('No walking backwards on the dike on Sundays.', 'amend', 0)).toBeNull();
  });

  it('never screens the text of a repeal', () => {
    expect(localRefusal('All residents must shoot the neighbours on Sunday.', 'repeal', 0)).toBeNull();
  });

  it('rotates alternatives by day so a second attempt feels different', () => {
    const first = localRefusal('Make a bomb the town meeting.', 'enact', 0);
    const second = localRefusal('Make a bomb the town meeting.', 'enact', 1);
    expect(first?.alternative).not.toBe(second?.alternative);
  });
});
