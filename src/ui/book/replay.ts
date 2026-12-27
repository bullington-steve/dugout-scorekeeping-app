/*
 * Game Replay (Phase 15; the handheld, Dec 20): any saved game played back on
 * our own pocket ballgame, built only from its saved plays, so every past game
 * replays, imported ones included.
 *
 * Only thirteen lights ever light (four bases, a three-step pitch lane, six
 * fielding spots; src/game/handheld.ts). The printed field and its white
 * fielders stay still. The readout ticks up run by run as each runner reaches
 * home. Back, Play or Pause, and Next are the case's keys; SLOW · FAST is a
 * real switch, remembered on this device only. With the Handheld sound pack,
 * each light step ticks and each play ends on the pack's cue; any other pack
 * is silent here. The play's words stay under the case, so reading and
 * VoiceOver never depend on the lights. Reduce Motion: no blinking and no
 * stepping, just the end of each play.
 */
import type { App } from '../../app/app.ts';
import { ordinalWord } from '../../app/view.ts';
import { replay, type GameState, type Play } from '../../engine/replay.ts';
import { describePlay } from '../../engine/words.ts';
import { BASE_LEDS, cueFor, endFrame, framesFor, LED_AT, type Frame, type Led } from '../../game/handheld.ts';
import { organ } from '../../sound/engine.ts';
import { audioPrefs, PACKS } from '../../sound/settings.ts';
import { tuneById, type Tune } from '../../sound/tunes.ts';
import type { SavedGame } from '../../store/model.ts';
import { h, isDimmed, setAttr, setDimmed, setText, svg } from '../dom.ts';
import { PICTURE } from '../picture.ts';
import { openSheet } from '../sheet.ts';

/** Remembered on this device only: never in the saved store or a backup. */
export const SPEED_KEY = 'scorekept:replay-speed';

const SPEEDS = {
  slow: { step: 420, hold: 1500, still: 2400 },
  fast: { step: 200, hold: 700, still: 1200 },
} as const;

/** One short tick through the Handheld's tiny speaker, per light step. Not a pickable tune. */
const TICK: Tune = { id: 'hh-tick', name: 'Handheld Tick', artist: 'ScoreKept Handheld', group: 'game', instrument: 'handheld', bpm: 240, beats: 1, melody: 'A6:0.12', source: 'Original: one short blip.' };

const VIEW = '-240 -326 480 394';

function readSpeed(): 'slow' | 'fast' {
  try {
    return localStorage.getItem(SPEED_KEY) === 'fast' ? 'fast' : 'slow';
  } catch {
    return 'slow';
  }
}

function saveSpeed(s: 'slow' | 'fast'): void {
  try {
    localStorage.setItem(SPEED_KEY, s);
  } catch {
    // Private browsing: the switch still works until the sheet closes.
  }
}

export function openReplay(app: App, game: SavedGame): void {
  const team = app.team;
  if (!team) return;
  const name = (k: string) => app.playerName(k);
  const plays = replay(game).plays.filter((p) => describePlay(p, name));
  const states = new Map<number, GameState>();
  const after = (k: number): GameState => {
    if (k < 0) return replay({ ...game, events: [] });
    let s = states.get(k);
    if (!s) {
      s = replay({ ...game, events: game.events.slice(0, plays[k]!.i + 1) });
      states.set(k, s);
    }
    return s;
  };
  const usAway = game.setup.us === 'away';
  const abbr = { away: usAway ? team.abbr : game.opponentAbbr, home: usAway ? game.opponentAbbr : team.abbr };
  let speed = readSpeed();

  // ---- The case -------------------------------------------------------------------------
  const vars = Object.entries(PICTURE)
    .filter(([k]) => k.startsWith('hh'))
    .map(([k, v]) => `--hh-${k.slice(2).replace(/(?!^)[A-Z]/g, (c) => `-${c}`).toLowerCase()}: ${v}`)
    .join('; ');

  const winAway = h('div', { class: 'hh-win' });
  const winHome = h('div', { class: 'hh-win' });
  const winInning = h('div', { class: 'hh-win' });
  const winOuts = h('div', { class: 'hh-win' });
  const rbox = (label: string, win: HTMLElement) => h('div', { class: 'hh-rbox' }, h('span', { class: 'hh-print hh-lab' }, label), win);
  const readout = h('div', { class: 'hh-readout', role: 'img' }, rbox(abbr.away, winAway), rbox(abbr.home, winHome), rbox('Inn', winInning), rbox('Outs', winOuts));

  const leds = svg('g', { class: 'hh-leds' });
  const field = drawHandheldField(leds);

  const glyph = (kind: 'back' | 'next' | 'play' | 'pause') => {
    const paths = {
      back: 'M11,0 L0,8 L11,16 Z M23,0 L12,8 L23,16 Z',
      next: 'M0,0 L11,8 L0,16 Z M12,0 L23,8 L12,16 Z',
      play: 'M5,0 L19,8 L5,16 Z',
      pause: 'M4,0 h5 v16 h-5 Z M14,0 h5 v16 h-5 Z',
    } as const;
    return svg('svg', { viewBox: '0 0 24 16', width: 24, height: 16, 'aria-hidden': 'true', class: 'hh-glyph' }, svg('path', { d: paths[kind], fill: 'currentColor' }));
  };
  const key = (cls: string, color: 'blue' | 'red', label: string, aria: string, g: SVGElement) => {
    const b = h('button', { type: 'button', class: `hh-key hh-${color}`, 'aria-label': aria }, g);
    return { b, col: h('div', { class: `hh-keycol ${cls}` }, h('span', { class: 'hh-print hh-lab', 'aria-hidden': 'true' }, label), h('div', { class: 'hh-well' }, b)) };
  };
  const back = key('hh-back', 'blue', 'Back', 'Back', glyph('back'));
  const play = key('hh-play', 'red', 'Play · Pause', 'Play', glyph('play'));
  const next = key('hh-next', 'blue', 'Next', 'Next', glyph('next'));

  const knob = h('span', { class: 'hh-track', 'aria-hidden': 'true' }, h('span', { class: 'hh-knob' }));
  const speedSwitch = h(
    'button',
    { type: 'button', class: 'hh-switch', role: 'switch', 'aria-label': 'Fast Replay', 'aria-checked': String(speed === 'fast') },
    h('span', { class: 'hh-print hh-lab', 'aria-hidden': 'true' }, 'Slow'),
    knob,
    h('span', { class: 'hh-print hh-lab', 'aria-hidden': 'true' }, 'Fast'),
  );

  const grille = h('div', { class: 'hh-grille', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i'));
  const handheld = h(
    'div',
    { class: 'hh', style: vars, 'data-step-ms': String(SPEEDS[speed].step) },
    h('div', { class: 'hh-brand', 'aria-hidden': 'true' }, h('span', { class: 'hh-print hh-model' }, 'Replay')),
    readout,
    h('div', { class: 'hh-window' }, field),
    grille,
    h('div', { class: 'hh-speed' }, speedSwitch),
    back.col,
    play.col,
    next.col,
  );

  // ---- Under the case: where in the game, the play's words, and the half-inning picker ----
  const words = h('p', { class: 'rp-words', 'aria-live': 'polite' });
  const where = h('p', { class: 'rp-where' });
  const halves: { label: string; k: number }[] = [];
  plays.forEach((p, k) => {
    const label = `${p.half === 'top' ? 'Top' : 'Bottom'} of the ${ordinalWord(p.inning)}`;
    if (halves.at(-1)?.label !== label) halves.push({ label, k });
  });
  const pick = h(
    'select',
    { class: 'sk-input rp-pick', id: 'rp-pick', 'aria-label': 'Jump to a Half-Inning' },
    h('option', { value: '-1' }, 'From the First Pitch'),
    ...halves.map((x) => h('option', { value: String(x.k) }, x.label)),
  );

  let at = -1;
  let stepTimer = 0;
  let playing = false;
  const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function beep(id: string): void {
    const a = audioPrefs(app.data);
    if (!a.on || a.pack !== 'handheld') return;
    const t = id === TICK.id ? TICK : tuneById(id);
    if (!t) return;
    handheld.dataset.beep = id;
    organ.play(t);
  }

  function cue(p: Play | undefined): void {
    const moment = cueFor(p);
    const id = moment ? PACKS.find((x) => x.id === 'handheld')!.tunes[moment] : 'none';
    if (id !== 'none') beep(id);
  }

  function render(f: Frame): void {
    leds.replaceChildren(...f.lit.map((k) => led(k, k === f.ball)));
    winAway.replaceChildren(segments(String(f.score.away).padStart(2, ' ')));
    winHome.replaceChildren(segments(String(f.score.home).padStart(2, ' ')));
    winInning.replaceChildren(segments(String(f.inning).padStart(2, ' '), f.half === 'top' ? 'up' : 'down'));
    winOuts.replaceChildren(segments(String(f.outs)));
    readout.setAttribute('aria-label', `${abbr.away} ${f.score.away}, ${abbr.home} ${f.score.home}, ${f.half === 'top' ? 'top' : 'bottom'} of the ${ordinalWord(f.inning)}, ${f.outs} ${f.outs === 1 ? 'out' : 'outs'}`);
  }

  function label(): void {
    const p = at >= 0 ? plays[at] : undefined;
    setText(where, p ? `${p.half === 'top' ? 'Top' : 'Bottom'} of the ${ordinalWord(p.inning)}, ${p.outsBefore} ${p.outsBefore === 1 ? 'out' : 'outs'}` : 'Before the first pitch');
    setText(words, p ? describePlay(p, name) : 'Tap Play to watch the game from the first pitch, or Next to step through it.');
    setDimmed(back.b, at < 0 ? 'nothing before the first pitch' : undefined);
    setDimmed(next.b, at >= plays.length - 1 ? 'that was the last play' : undefined);
    pick.value = String([...halves].reverse().find((x) => x.k <= at)?.k ?? -1);
  }

  /** Show where the game stands after play k, at once. */
  function show(k: number): void {
    clearTimeout(stepTimer);
    at = Math.max(-1, Math.min(plays.length - 1, k));
    label();
    render(endFrame(at >= 0 ? plays[at] : undefined, after(at)));
  }

  /** Play k light by light, then call `then` after a hold. */
  function animate(k: number, then?: () => void): void {
    clearTimeout(stepTimer);
    at = k;
    label();
    const p = plays[k]!;
    const s = SPEEDS[speed];
    if (still()) {
      render(endFrame(p, after(k)));
      cue(p);
      if (then) stepTimer = window.setTimeout(then, s.still);
      return;
    }
    const frames = framesFor(p, after(k - 1), after(k));
    let i = 0;
    const step = () => {
      const f = frames[i++]!;
      render(f);
      if (f.end) cue(p);
      else beep(TICK.id);
      if (i < frames.length) stepTimer = window.setTimeout(step, SPEEDS[speed].step);
      else if (then) stepTimer = window.setTimeout(then, SPEEDS[speed].hold);
    };
    step();
  }

  const setPlaying = (on: boolean) => {
    playing = on;
    play.b.setAttribute('aria-label', on ? 'Pause' : 'Play');
    play.b.replaceChildren(glyph(on ? 'pause' : 'play'));
  };
  const stop = () => {
    clearTimeout(stepTimer);
    if (playing) {
      setPlaying(false);
      // Stopping mid-play shows that play's end, so the lights always match the words.
      if (at >= 0) render(endFrame(plays[at], after(at)));
    }
  };
  const advance = () => {
    if (!playing) return;
    if (at >= plays.length - 1) return stop();
    animate(at + 1, advance);
  };
  play.b.addEventListener('click', () => {
    if (playing) return stop();
    if (at >= plays.length - 1) show(-1);
    setPlaying(true);
    advance();
  });
  back.b.addEventListener('click', () => {
    if (isDimmed(back.b)) return;
    stop();
    show(at - 1);
  });
  next.b.addEventListener('click', () => {
    if (isDimmed(next.b)) return;
    stop();
    animate(at + 1);
  });
  speedSwitch.addEventListener('click', () => {
    speed = speed === 'fast' ? 'slow' : 'fast';
    saveSpeed(speed);
    setAttr(speedSwitch, 'aria-checked', String(speed === 'fast'));
    handheld.dataset.stepMs = String(SPEEDS[speed].step);
  });
  pick.addEventListener('change', () => {
    stop();
    // Jump to just before the half starts, then play its first play.
    const k = Number(pick.value);
    if (k < 0) return show(-1);
    show(k - 1);
    animate(k);
  });

  const date = new Date(`${game.date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', ...(game.date.slice(0, 4) === String(new Date().getFullYear()) ? {} : { year: 'numeric' }) });
  const sheet = openSheet({
    title: 'Game Replay',
    full: true,
    className: 'rp-sheet',
    body: [handheld, h('div', { class: 'rp-under' }, h('div', { class: 'rp-read' }, where, words), pick)],
    cancel: false,
    onClose: () => {
      playing = false;
      clearTimeout(stepTimer);
    },
  });
  // The game's line sits in the title row, beside the ✕; REPLAY is printed on the case.
  sheet.el.querySelector('.sh-head')?.prepend(h('p', { class: 'rp-title' }, `${usAway ? `${team.name} at ${game.opponent}` : `${game.opponent} at ${team.name}`}, ${date}`));
  show(-1);
}

/** One light: a red dome with a bright core. Unlit lights aren't drawn at all. */
function led(k: Led, moving: boolean): SVGGElement {
  const { x, y } = LED_AT[k];
  const r = k === 'home' || BASE_LEDS.includes(k) ? 9 : 8;
  const runner = BASE_LEDS.includes(k) ? ' rp-runner' : '';
  return svg(
    'g',
    { class: `hh-led${runner}${moving ? ' hh-blink' : ''}`, 'data-led': k },
    svg('circle', { cx: x, cy: y, r: r * 1.8, fill: PICTURE.hhLedGlow }),
    svg('circle', { cx: x, cy: y, r, fill: PICTURE.hhLed }),
    svg('circle', { cx: x - r * 0.28, cy: y - r * 0.28, r: r * 0.42, fill: PICTURE.hhLedCore }),
  );
}

/** The printed playfield: our own fan, the dirt, the lines, and nine white figures. It never changes. */
function drawHandheldField(leds: SVGGElement): SVGSVGElement {
  const at = (deg: number, r: number) => `${(Math.sin((deg * Math.PI) / 180) * r).toFixed(1)},${(-Math.cos((deg * Math.PI) / 180) * r).toFixed(1)}`;
  const base = (x: number, y: number) => svg('rect', { x: x - 10, y: y - 10, width: 20, height: 20, transform: `rotate(45 ${x} ${y})`, fill: PICTURE.hhDirt, stroke: PICTURE.hhLine, 'stroke-width': 2 });
  const figure = (x: number, y: number) =>
    svg('g', { transform: `translate(${x} ${y})`, fill: PICTURE.hhLine }, svg('circle', { cx: 0, cy: -15, r: 5.4 }), svg('path', { d: 'M-6,-9 h12 l2,11 h-4 l-1,10 h-3 l-1,-8 l-1,8 h-3 l-1,-10 h-4 z' }));
  const s = svg(
    'svg',
    { viewBox: VIEW, preserveAspectRatio: 'xMidYMid meet', class: 'hh-field', role: 'img', 'aria-label': 'The handheld’s field, showing the play in lights' },
    svg('rect', { x: -240, y: -326, width: 480, height: 394, rx: 16, fill: PICTURE.hhPanel }),
    svg('path', { d: `M0,24 L${at(-47, 312)} A312,312 0 0 1 ${at(47, 312)} Z`, fill: PICTURE.hhGrass, stroke: PICTURE.hhGrassEdge, 'stroke-width': 2, 'stroke-linejoin': 'round' }),
    svg('path', { d: `M0,22 L${at(-45, 150)} A150,150 0 0 1 ${at(45, 150)} Z`, fill: PICTURE.hhDirt }),
    svg('polygon', { points: '0,-58 58,-100 0,-142 -58,-100', fill: PICTURE.hhGrass }),
    ...[-45, 45].map((a) => {
      const [x, y] = at(a, 308).split(',');
      return svg('line', { x1: 0, y1: 0, x2: x!, y2: y!, stroke: PICTURE.hhLine, 'stroke-width': 2.2 });
    }),
    svg('polygon', { points: '0,0 100,-100 0,-200 -100,-100', fill: 'none', stroke: PICTURE.hhLine, 'stroke-opacity': 0.55, 'stroke-width': 1.4 }),
    base(100, -100),
    base(0, -200),
    base(-100, -100),
    svg('path', { d: 'M-10,4 h20 v-7 l-10,-9 l-10,9 z', fill: PICTURE.hhDirt, stroke: PICTURE.hhLine, 'stroke-width': 2 }),
    svg('rect', { x: -30, y: -14, width: 16, height: 30, fill: 'none', stroke: PICTURE.hhLine, 'stroke-width': 1.6 }),
    svg('rect', { x: 14, y: -14, width: 16, height: 30, fill: 'none', stroke: PICTURE.hhLine, 'stroke-width': 1.6 }),
    svg('circle', { cx: 0, cy: -100, r: 15, fill: PICTURE.hhMound }),
    // LF, CF, RF, 3B, SS, 2B, 1B, P, C: each clear of the bases and the lights.
    ...[[-142, -236], [0, -274], [142, -236], [-94, -138], [-50, -186], [50, -186], [94, -138], [0, -104], [0, 42]].map(([x, y]) => figure(x!, y!)),
    leds,
    // One glare across the smoked window.
    svg('polygon', { points: '-240,-120 -40,-326 30,-326 -240,-40', fill: PICTURE.hhGlare, 'pointer-events': 'none' }),
  );
  return s;
}

/** Seven-segment digits, slanted, drawn as segments; an unlit segment shows faintly through the smoke. */
const SEGS: Record<string, string> = { '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg', '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', ' ': '' };
function segments(text: string, arrow?: 'up' | 'down'): SVGSVGElement {
  const H = 30;
  const w = H * 0.55;
  const t = H * 0.12;
  const gap = H * 0.22;
  const k = 0.1;
  const n = text.length;
  const width = n * w + (n - 1) * gap + H * 0.1 + (arrow ? H * 0.75 : 0) + 2;
  const out = svg('svg', { viewBox: `0 0 ${width.toFixed(1)} ${H}`, class: 'hh-seg', 'aria-hidden': 'true', style: `aspect-ratio: ${(width / H).toFixed(3)}` });
  [...text].forEach((ch, i) => {
    const x = i * (w + gap);
    const sk = (px: number, py: number) => `${(x + px + (H - py) * k).toFixed(1)},${py.toFixed(1)}`;
    const hseg = (y: number) => [sk(t * 0.6, y), sk(t * 1.1, y - t / 2), sk(w - t * 1.1, y - t / 2), sk(w - t * 0.6, y), sk(w - t * 1.1, y + t / 2), sk(t * 1.1, y + t / 2)];
    const vseg = (vx: number, y0: number, y1: number) => [sk(vx, y0 + t * 0.6), sk(vx + t / 2, y0 + t * 1.1), sk(vx + t / 2, y1 - t * 1.1), sk(vx, y1 - t * 0.6), sk(vx - t / 2, y1 - t * 1.1), sk(vx - t / 2, y0 + t * 1.1)];
    const m = H / 2;
    const geo: Record<string, string[]> = { a: hseg(t / 2), g: hseg(m), d: hseg(H - t / 2), f: vseg(t / 2, t / 2, m), b: vseg(w - t / 2, t / 2, m), e: vseg(t / 2, m, H - t / 2), c: vseg(w - t / 2, m, H - t / 2) };
    const on = SEGS[ch] ?? '';
    for (const [seg, pts] of Object.entries(geo)) out.append(svg('polygon', { points: pts.join(' '), fill: on.includes(seg) ? PICTURE.hhSegOn : PICTURE.hhSegOff }));
  });
  if (arrow) {
    const x0 = n * (w + gap);
    const y = H / 2;
    const a = H * 0.3;
    const pts = arrow === 'up' ? `${x0},${y + a * 0.5} ${x0 + a},${y - a * 0.6} ${x0 + 2 * a},${y + a * 0.5}` : `${x0},${y - a * 0.5} ${x0 + a},${y + a * 0.6} ${x0 + 2 * a},${y - a * 0.5}`;
    out.append(svg('polygon', { points: pts, fill: PICTURE.hhSegOn }));
  }
  return out;
}
