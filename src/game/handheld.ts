/*
 * Game Replay as a pocket ballgame (Dec 20, round 3): which of the thirteen
 * lights are lit at each step of a play, and what the readout says. No DOM.
 *
 * The lights are the only things that can light: four bases (home included),
 * a three-step pitch lane, and six fielding spots (left, center, right, and
 * the third side, up the middle, and the first side of the infield). The
 * printed field and fielders never change.
 *
 * A play runs: the pitch down the lane, the ball to a spot (through the
 * infield spot on that side for a single or a fly ball to the outfield), then
 * the runners step one base at a time. A run is added the moment its runner
 * reaches home, so the readout ticks up run by run; the last frame is always
 * the saved state after the play.
 */
import type { GameState, Play } from '../engine/replay.ts';
import type { Half, Side } from '../engine/types.ts';
import type { SoundMoment } from '../store/model.ts';
import { SPOTS } from './field.ts';

export const LEDS = ['home', 'b1', 'b2', 'b3', 'p1', 'p2', 'p3', 'lf', 'cf', 'rf', 's3', 'mid', 's1'] as const;
export type Led = (typeof LEDS)[number];

/** Where each light sits on the handheld's printed field (its own units; home at 0,0, up is negative). */
export const LED_AT: Record<Led, { x: number; y: number }> = {
  home: { x: 0, y: 0 },
  b1: { x: 100, y: -100 },
  b2: { x: 0, y: -200 },
  b3: { x: -100, y: -100 },
  p1: { x: 0, y: -74 },
  p2: { x: 0, y: -50 },
  p3: { x: 0, y: -26 },
  lf: { x: -110, y: -208 },
  cf: { x: 0, y: -238 },
  rf: { x: 110, y: -208 },
  s3: { x: -60, y: -150 },
  mid: { x: 0, y: -160 },
  s1: { x: 60, y: -150 },
};

export const BASE_LEDS: readonly Led[] = ['b1', 'b2', 'b3'];

export interface Frame {
  /** The lights on in this frame. */
  lit: Led[];
  /** The ball's light, when the ball is moving (it blinks). */
  ball?: Led;
  score: Record<Side, number>;
  outs: number;
  inning: number;
  half: Half;
  /** The play's last frame: the saved state after it. */
  end?: boolean;
}

type Spot = { out: Led; inf: Led; deep: boolean };

/** Past this many feet from home, a ball is in the outfield (the short fielder's spot counts). */
const DEEP_FT = 140;

/** The spot a ball went to: nearest the tapped location, or the fielder in the play. */
export function spotOf(p: Play): Spot {
  const at = p.loc ?? (p.fielder ? SPOTS[p.fielder] : null);
  const deepByResult = ['1B', '2B', '3B', 'HR', 'HRO', 'F', 'SF'].includes(p.result ?? '');
  if (!at) return { out: 'cf', inf: 'mid', deep: deepByResult };
  const angle = (Math.atan2(at.x, at.y) * 180) / Math.PI;
  const side = angle < -15 ? 0 : angle > 15 ? 2 : 1;
  return {
    out: (['lf', 'cf', 'rf'] as const)[side],
    inf: (['s3', 'mid', 's1'] as const)[side],
    deep: Math.hypot(at.x, at.y) > DEEP_FT,
  };
}

/** The ball's lights, in order, for a plate appearance (the play table in the round 3 report). */
export function ballPath(p: Play): Led[] {
  if (p.t !== 'pa' || !p.result) return [];
  const s = spotOf(p);
  switch (p.result) {
    case 'K':
    case 'KL':
    case 'BB':
      return [];
    case '2B':
    case '3B':
    case 'HR':
    case 'HRO':
      return [s.out];
    case '1B':
    case 'F':
    case 'SF':
      return s.deep ? [s.inf, s.out] : [s.inf];
    case 'L':
    case 'P':
    case 'E':
    case 'FBO':
      return [s.deep ? s.out : s.inf];
    default:
      // GO, IF, FC, DP, TP: an infield spot.
      return [s.inf];
  }
}

const sideOf = (half: Half): Side => (half === 'top' ? 'away' : 'home');

function basesLit(bases: readonly (unknown | null)[]): Led[] {
  return BASE_LEDS.filter((_, i) => bases[i]);
}

/** The frame before the first pitch, or after a play. */
export function endFrame(p: Play | undefined, after: GameState): Frame {
  if (!p) return { lit: [], score: { ...after.score }, outs: 0, inning: 1, half: 'top', end: true };
  return {
    lit: p.endsHalf || after.final ? [] : basesLit(after.bases),
    score: { ...after.score },
    outs: Math.min(3, p.outsBefore + p.outsOn.length),
    inning: p.inning,
    half: p.half,
    end: true,
  };
}

/**
 * Every frame of one play, from the pitch to the saved state after it.
 * `before` is the state before the play, `after` the state after it.
 */
export function framesFor(p: Play, before: GameState, after: GameState): Frame[] {
  const side = sideOf(p.half);
  const at = { inning: p.inning, half: p.half };
  const startScore = { ...before.score };
  const onBefore = basesLit(p.basesBefore);
  const frames: Frame[] = [];
  const isPa = p.t === 'pa';

  // The pitch: three steps down the lane, with the batter lit at home.
  if (isPa) for (const step of ['p1', 'p2', 'p3'] as const) frames.push({ lit: ['home', ...onBefore, step], ball: step, score: startScore, outs: p.outsBefore, ...at });
  // The ball to its spot.
  for (const spot of ballPath(p)) frames.push({ lit: ['home', ...onBefore, spot], ball: spot, score: startScore, outs: p.outsBefore, ...at });

  // The runners, one base a step. Where each one ends: a base, home (4), or out (dark).
  const afterBase = new Map<string, number>();
  after.bases.forEach((r, i) => r && !p.endsHalf && afterBase.set(r.player, i + 1));
  const scored = new Set(p.runs.map((r) => r.player));
  const out = new Set(p.outsOn);
  const paths: { from: number; to: number }[] = [];
  const add = (player: string | null | undefined, from: number) => {
    if (!player || out.has(player)) return;
    const to = scored.has(player) ? 4 : afterBase.get(player);
    if (to !== undefined && to >= from) paths.push({ from, to });
  };
  p.basesBefore.forEach((player, i) => add(player, i + 1));
  if (isPa) add(p.batter, 0);
  const outs = Math.min(3, p.outsBefore + p.outsOn.length);
  const steps = Math.max(0, ...paths.map((r) => r.to - r.from));
  for (let k = 1; k <= steps; k++) {
    const lit = new Set<Led>();
    let runs = 0;
    for (const r of paths) {
      const now = Math.min(r.from + k, r.to);
      if (now >= 4) runs += 1;
      else if (now >= 1) lit.add(BASE_LEDS[now - 1]!);
    }
    const score = { ...startScore, [side]: startScore[side] + runs };
    frames.push({ lit: BASE_LEDS.filter((b) => lit.has(b)), score, outs, ...at });
  }
  frames.push(endFrame(p, after));
  return frames;
}

/** The Handheld pack's cue for the end of a play, or none. */
export function cueFor(p: Play | undefined): SoundMoment | null {
  if (!p) return null;
  if (p.result === 'HR' || p.quick === 'hr') return 'homerun';
  if (p.runs.length) return 'run';
  if (p.endsHalf) return 'sideRetired';
  if (p.result === '1B' || p.result === '2B' || p.result === '3B' || p.quick === 'hit') return 'hit';
  if (p.result === 'BB') return 'walk';
  if (p.result === 'K' || p.result === 'KL') return 'strikeout';
  if (p.result === 'DP' || p.result === 'TP') return 'bigout';
  return null;
}
