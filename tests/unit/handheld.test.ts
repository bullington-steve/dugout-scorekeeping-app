/* Game Replay as the handheld (Dec 20): only the thirteen lights, and the readout ticks run by run. */
import { describe, expect, it } from 'vitest';
import { sampleTeam, type SampleSeason } from '../../src/app/sample.ts';
import json from '../../src/content/sample-season.json';
import { replay, type GameState, type Play } from '../../src/engine/replay.ts';
import { ballPath, cueFor, framesFor, LEDS } from '../../src/game/handheld.ts';

const team = sampleTeam(json as unknown as SampleSeason, new Date(2026, 9, 17, 19, 15).getTime());

/** Every play of every sample game, with the states around it. */
function everyPlay(): { p: Play; before: GameState; after: GameState }[] {
  const out: { p: Play; before: GameState; after: GameState }[] = [];
  for (const g of team.games) {
    const plays = replay(g).plays;
    let before = replay({ ...g, events: [] });
    for (const p of plays) {
      const after = replay({ ...g, events: g.events.slice(0, p.i + 1) });
      out.push({ p, before, after });
      before = after;
    }
  }
  return out;
}

const all = everyPlay();

describe('the handheld’s lights', () => {
  it('only the thirteen lights ever light, in every frame of every sample play', () => {
    const allowed = new Set<string>(LEDS);
    expect(LEDS).toHaveLength(13);
    expect(all.length).toBeGreaterThan(100);
    const bad = all.flatMap(({ p, before, after }) => framesFor(p, before, after).flatMap((f) => f.lit.filter((k) => !allowed.has(k))));
    expect(bad).toEqual([]);
  });

  it('the last frame of a play is always the saved score after it', () => {
    for (const { p, before, after } of all) {
      const frames = framesFor(p, before, after);
      expect(frames.at(-1)!.score).toEqual(after.score);
      expect(frames.at(-1)!.end).toBe(true);
    }
  });

  it('the readout never jumps more than one run between frames, and never goes down', () => {
    for (const { p, before, after } of all) {
      let last = before.score;
      for (const f of framesFor(p, before, after)) {
        for (const side of ['away', 'home'] as const) {
          expect(f.score[side] - last[side]).toBeGreaterThanOrEqual(0);
          if (!f.end) expect(f.score[side] - last[side]).toBeLessThanOrEqual(1);
        }
        last = f.score;
      }
    }
  });

  it('a two-run homer ticks the readout up run by run: the runner first, then the batter', () => {
    const p = { i: 0, t: 'pa', inning: 4, half: 'bottom', team: 'us', outsBefore: 1, basesBefore: ['r1', null, null], runs: [{ player: 'r1' }, { player: 'bat' }], outsOn: [], outBoxes: [], batter: 'bat', result: 'HR', loc: { x: 120, y: 230 }, endsHalf: false, endsGame: false } as unknown as Play;
    const before = { score: { away: 3, home: 5 }, bases: [{ player: 'r1' }, null, null] } as unknown as GameState;
    const after = { score: { away: 3, home: 7 }, bases: [null, null, null], final: null } as unknown as GameState;
    const frames = framesFor(p, before, after);
    // The pitch (three steps), the ball to right, then four steps around the bases.
    expect(frames.slice(0, 3).map((f) => f.ball)).toEqual(['p1', 'p2', 'p3']);
    expect(frames[3]!.ball).toBe('rf');
    const homes = frames.map((f) => f.score.home);
    expect(homes).toEqual([5, 5, 5, 5, 5, 5, 6, 7, 7]);
    // The runner is lit stepping 2nd, 3rd; the batter 1st, 2nd, 3rd; the bases end dark.
    expect(frames[4]!.lit).toEqual(['b1', 'b2']);
    expect(frames[5]!.lit).toEqual(['b2', 'b3']);
    expect(frames[6]!.lit).toEqual(['b3']);
    expect(frames.at(-1)!.lit).toEqual([]);
  });

  it('the ball follows the round 3 play table', () => {
    const pa = (result: string, loc?: { x: number; y: number }) => ({ t: 'pa', result, loc }) as unknown as Play;
    expect(ballPath(pa('K'))).toEqual([]);
    expect(ballPath(pa('BB'))).toEqual([]);
    expect(ballPath(pa('1B', { x: -120, y: 200 }))).toEqual(['s3', 'lf']);
    expect(ballPath(pa('F', { x: 0, y: 240 }))).toEqual(['mid', 'cf']);
    expect(ballPath(pa('2B', { x: 130, y: 210 }))).toEqual(['rf']);
    expect(ballPath(pa('GO', { x: -40, y: 100 }))).toEqual(['s3']);
    expect(ballPath(pa('L', { x: 120, y: 200 }))).toEqual(['rf']);
  });

  it('the Handheld cue matches the play', () => {
    const p = (o: object) => ({ runs: [], endsHalf: false, ...o }) as unknown as Play;
    expect(cueFor(p({ result: 'HR', runs: [{}] }))).toBe('homerun');
    expect(cueFor(p({ result: '1B', runs: [{}] }))).toBe('run');
    expect(cueFor(p({ result: '1B' }))).toBe('hit');
    expect(cueFor(p({ result: 'K' }))).toBe('strikeout');
    expect(cueFor(p({ result: 'GO', endsHalf: true }))).toBe('sideRetired');
    expect(cueFor(p({ result: 'GO' }))).toBeNull();
  });
});
