import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HAND_CHARS, handText } from '../../src/ui/book/handchars.ts';

// Scorer's Notes are written in the hand (Dec 20): a character it lacks swaps for the nearest one,
// so a note never shows a missing-glyph box.

describe('the hand’s characters', () => {
  it('match the font build’s list: everything the build adds is listed', () => {
    const built = Object.keys(JSON.parse(readFileSync('tools/fonts/scorekept-hand-built.json', 'utf8')) as Record<string, string>).filter((k) => [...k].length === 1);
    for (const c of built) expect(HAND_CHARS.has(c), c).toBe(true);
    for (const c of 'AZaz09.,’–') expect(HAND_CHARS.has(c), c).toBe(true);
  });

  it('keeps what the hand has, as typed', () => {
    expect(handText('Windy, 58°. Anderson enters after injury')).toBe('Windy, 58°. Anderson enters after injury');
    expect(handText('José Núñez')).toBe('José Núñez');
  });

  it('swaps what it lacks for the nearest it has', () => {
    expect(handText('Søren — Michał')).toBe('Soren – Michal');
    expect(handText('Ångström')).toBe('Angström');
    expect(handText('Straße')).toBe('Strasse');
  });

  it('leaves anything with no near match for the next font in the stack (never a box)', () => {
    expect(handText('雨')).toBe('雨');
  });
});
