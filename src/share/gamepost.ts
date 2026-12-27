/*
 * The words for two Discord posts (Dec 20): the live scoreboard message and
 * the lineup. Fixed wording filled in from what was scored; nothing
 * generated. No DOM.
 */
import { ordinalWord } from '../app/view.ts';
import type { GameState } from '../engine/replay.ts';
import type { LineupPos } from '../engine/types.ts';
import { POSITION_ABBR } from '../engine/words.ts';

export interface PostTeams {
  away: { name: string; abbr: string };
  home: { name: string; abbr: string };
}

/**
 * One scoreboard message: the teams, the score and the inning (or Final and the time), and a line
 * score in a code block so the columns line up in Discord.
 */
export function liveScoreText(teams: PostTeams, s: GameState, now = Date.now()): string {
  const { away, home } = teams;
  const score = `${away.abbr} ${s.score.away}, ${home.abbr} ${s.score.home}`;
  const status = s.final
    ? `Final, ${new Date(now).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}: ${score}`
    : `${s.half === 'top' ? 'Top' : 'Bottom'} of the ${ordinalWord(s.inning)}: ${score}`;
  const innings = Math.max(s.scheduled, s.line.away.length, s.line.home.length, 1);
  const wide = Math.max(...s.line.away, ...s.line.home, 0) >= 10 ? 3 : 2;
  const nameW = Math.max(away.abbr.length, home.abbr.length, 1);
  const cell = (v: string) => v.padStart(wide);
  const runsW = Math.max(String(s.score.away).length, String(s.score.home).length, 1) + 1;
  const head = `${''.padEnd(nameW)} ${Array.from({ length: innings }, (_, i) => cell(String(i + 1))).join('')} ${'R'.padStart(runsW)}`;
  const row = (abbr: string, line: number[], runs: number) =>
    `${abbr.padEnd(nameW)} ${Array.from({ length: innings }, (_, i) => cell(line[i] === undefined ? '' : String(line[i]))).join('')} ${String(runs).padStart(runsW)}`;
  return [`**${away.name} at ${home.name}**`, status, '```', head, row(away.abbr, s.line.away, s.score.away), row(home.abbr, s.line.home, s.score.home), '```'].join('\n');
}

export interface LineupEntry {
  name: string;
  jersey: string;
  pos: LineupPos | 'sit' | undefined;
}

/** The batting order with positions: full names (the Game board's rule), jersey numbers with #. */
export function lineupText(team: string, opponent: string, when: string, order: LineupEntry[]): string {
  const posName = (p: LineupEntry['pos']) => (p === undefined || p === 'sit' ? '' : p === 'EH' ? 'EH' : POSITION_ABBR[p]);
  const lines = order.map((e, i) => {
    const pos = posName(e.pos);
    return `${i + 1}. ${e.name}${e.jersey ? ` ${e.jersey}` : ''}${pos ? `, ${pos}` : ''}`;
  });
  return [`**${team} lineup** vs ${opponent}, ${when}`, ...lines].join('\n');
}
