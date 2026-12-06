/*
 * The field scoreboard (SPEC §5), after Steve's scorebug passes (Nov 13):
 * a batter card (big name, position, today, and On Deck under it), the
 * score row with bulb runs in dark housings and HR lamps, the clock and
 * inning in the middle with B, S, O lamps beside them, and thick 3D bases
 * sitting on the board's bottom edge. Built once, updated in place. Colors are the fixed FIELD_BOARD set
 * (the same day and night, like the real thing). Bases are 44-point
 * buttons, read by VoiceOver in order first to third.
 */
import type { BoardView } from '../../app/view.ts';
import { announce } from '../announce.ts';
import { h, setAttr, setText, svg } from '../dom.ts';
import { BulbText } from './bulbs.ts';
import { icon } from '../icons.ts';

const BASE_NAMES = ['First base', 'Second base', 'Third base'] as const;

/**
 * A base seen from the stands, after Steve's photo of real ones (Nov 13): a
 * low, thin bag with rounded edges, two sides in shade, light along the
 * near top edges, and a diamond-shaped shadow cast down and to the right.
 * The top is plain rubber (cleanup pass, Nov 14: the molded grip read as a
 * waffle at this size). No glow: a runner's base turns gold.
 */
const TOP = { t: [42, 5], r: [80, 24], b: [42, 43], l: [4, 24] } as const;
const SIDE = 6;

let bagCount = 0;

/**
 * A base after Steve's photos (Nov 13): light falling across the top from
 * the upper left (brighter near third, a touch grayer toward first), and the
 * near top edges rounding off in a soft band. Plain rubber, nothing more.
 */
/** One rubber base, drawn like the real thing (shared with the PLAY BALL! intro). */
export function drawBase(): SVGSVGElement {
  const { t, r, b, l } = TOP;
  const pt = (p: readonly [number, number], dy = 0) => `${p[0]},${p[1] + dy}`;
  const id = `gm-bag-light-${++bagCount}`;
  return svg(
    'svg',
    { viewBox: '0 0 84 62', class: 'gm-bag', 'aria-hidden': 'true', focusable: 'false' },
    svg(
      'defs',
      {},
      svg(
        'linearGradient',
        { id, x1: '0', y1: '0', x2: '1', y2: '1' },
        svg('stop', { offset: '0', class: 'gm-bag-light-a' }),
        svg('stop', { offset: '0.55', class: 'gm-bag-light-b' }),
        svg('stop', { offset: '1', class: 'gm-bag-light-c' }),
      ),
    ),
    svg('polygon', { points: `${l[0] + 7},${l[1] + 9} ${b[0] + 6},${b[1] + 12} ${r[0] + 4},${r[1] + 9} ${t[0] + 6},${t[1] + 10}`, class: 'gm-bag-shadow' }),
    svg('polygon', { points: `${pt(l)} ${pt(t)} ${pt(r)} ${pt(r, SIDE)} ${pt(b, SIDE)} ${pt(l, SIDE)}`, class: 'gm-bag-outline' }),
    svg('polygon', { points: `${pt(l)} ${pt(b)} ${pt(b, SIDE)} ${pt(l, SIDE)}`, class: 'gm-bag-side gm-bag-left' }),
    svg('polygon', { points: `${pt(b)} ${pt(r)} ${pt(r, SIDE)} ${pt(b, SIDE)}`, class: 'gm-bag-side gm-bag-right' }),
    svg('polygon', { points: `${pt(t)} ${pt(r)} ${pt(b)} ${pt(l)}`, class: 'gm-bag-top' }),
    svg('polygon', { points: `${pt(t)} ${pt(r)} ${pt(b)} ${pt(l)}`, class: 'gm-bag-light', fill: `url(#${id})` }),
    // The near edges round over: a soft shaded band just inside them.
    svg('polyline', { points: `${l[0] + 2.2},${l[1] + 0.2} ${b[0]},${b[1] - 1.3} ${r[0] - 2.2},${r[1] + 0.2}`, class: 'gm-bag-bevel' }),
    svg('polyline', { points: `${l[0] + 1},${l[1]} ${t[0]},${t[1] + 0.6} ${r[0] - 1},${r[1]}`, class: 'gm-bag-hi' }),
  );
}

/**
 * Home plate (Nov 14 review): a true five-sided plate, flat edge toward the pitcher, short straight
 * sides, and two edges meeting in a point toward the catcher, with the bases' rubber lip showing
 * under its lower edges. Drawn as two clipped shapes so it scales with the bases.
 */
function drawPlate(): HTMLElement {
  return h('span', { class: 'gm-plate', 'aria-hidden': 'true' }, h('span', { class: 'gm-plate-lip' }), h('span', { class: 'gm-plate-top' }));
}

function housing(b: BulbText, className: string): HTMLElement {
  return h('span', { class: `gm-housing ${className}` }, b.el);
}

export interface MenuItem {
  /** Big, like the pad's codes: SB, WP, +1. */
  code: string;
  /** Small, under it: Steal, Wild Pitch. */
  word: string;
  /** What VoiceOver reads. */
  label: string;
  kind?: 'hit' | 'out' | 'key';
  /** Why it can't happen now; it stays in place, dimmed. */
  dimmed?: string;
  pick: () => void;
}

export class Board {
  readonly el: HTMLElement;
  private readonly spoken = h('p', { class: 'sk-visually-hidden' });
  /**
   * The batter banner (Master Spec §1, Nov 14): [6] AT BAT MARCUS HILL #12 SS on one line, the
   * stat stack under it (today over the season), and ON DECK as the banner's last row.
   */
  private readonly spot = h('span', { class: 'gm-spot' });
  private readonly atBatLabel = h('span', { class: 'gm-atbat-label' }, 'At Bat');
  private readonly first = h('span', { class: 'gm-first' });
  private readonly rest = h('span', { class: 'gm-rest' });
  private readonly batter = h('span', { class: 'gm-batter' }, this.first, ' ', this.rest);
  /**
   * "Jersey numbers always carry #; batting spots never do" (Master Spec, Nov 15): the badge says
   * "3.", and the jersey number rides after the name, smaller, with the position: "#9 · 1B".
   * Either collapses when missing.
   */
  private readonly jersey = h('span', { class: 'gm-jersey' });
  private readonly numSep = h('span', { class: 'gm-num-sep', 'aria-hidden': 'true' }, '·');
  private readonly pos = h('span', { class: 'gm-pos' });
  private readonly tag = h('span', { class: 'gm-tag-stack' }, this.atBatLabel);
  /** The name, then "#9 · 1B"; the name shrinks to stay on one line, never cut off. */
  private readonly nameLine = h('span', { class: 'gm-name-line' }, this.batter, h('span', { class: 'gm-numpos' }, this.jersey, this.numSep, this.pos));
  /** One stat line (Steve, Nov 15): SEASON ".329 AVG · 2 HR" at the first at-bat, TODAY "1-for-2 · Foul Out, 2B"
   *  after that, so the name gets the room. */
  private readonly todayLabel = h('span', { class: 'gm-stat-label' }, 'Today');
  private readonly todayText = h('span', { class: 'gm-today-text' });
  private readonly detail = h('div', { class: 'gm-detail' }, h('p', { class: 'gm-stat-line gm-line-today' }, this.todayLabel, this.todayText));
  /** [3.] AT BAT NAME #9 · 1B, with the stat lines lined up under the name. */
  private readonly who = h('div', { class: 'gm-who' }, this.spot, this.tag, this.nameLine, this.detail);
  private readonly teams: Record<'away' | 'home', { box: HTMLElement; name: HTMLElement; runs: BulbText; hr: HTMLElement; lamps: HTMLElement }>;
  /** The inning in the bulbs, with the half as a bulb arrow in its own cell (Steve, Nov 15): ▲ high in
   *  the cell for the top, ▼ low for the bottom, the rest of the cell unlit like a real board. */
  private readonly inning = new BulbText('^00', 'gm-inning-bulbs');
  /** What just went in, in words (Nov 14): every tap confirmed without opening the Book. */
  /**
   * LAST PLAY (Master Spec §3): a recessed strip along the bottom of the board, under home plate.
   * The badge stays put; a play too long for one line waits, then slides across and back.
   */
  private readonly lastText = h('span', { class: 'gm-last-text' });
  private readonly lastTrack = h('span', { class: 'gm-last-track' }, this.lastText);
  private readonly lastLine = h('p', { class: 'gm-lastplay', 'aria-hidden': 'true' }, h('span', { class: 'gm-last-label' }, 'Last Play'), this.lastTrack);
  private readonly tags: HTMLElement[] = [0, 1, 2].map((i) => h('span', { class: `gm-tag gm-tag-${i + 1}`, 'aria-hidden': 'true' }));
  private readonly clock = new BulbText('00:00', 'gm-clock-bulbs');
  /** TIME, or LAST INN once time's up (the bulbs then read 0:00, so they never look like a glitch). */
  private readonly timeCap = h('span', { class: 'gm-cap' }, 'Time');
  private readonly clockBox: HTMLElement;
  private readonly clockHousing: HTMLElement;
  private readonly lampSets: Record<'ball' | 'strike' | 'out', { box: HTMLElement; lamps: HTMLElement }>;
  readonly bases: HTMLButtonElement[];
  private readonly deckLabel = h('span', { class: 'gm-deck-label' });
  private readonly deckSpot = h('span', { class: 'gm-spot gm-deck-spot' });
  private readonly deckName = h('span', { class: 'gm-deck-name' });
  private readonly deckPos = h('span', { class: 'gm-deck-pos' });
  private readonly deckJersey = h('span', { class: 'gm-jersey gm-deck-jersey' });
  private readonly deckSep = h('span', { class: 'gm-num-sep', 'aria-hidden': 'true' }, '·');
  private readonly deck: HTMLElement;

  /** ♪ Walk-Up on the batter card (SPEC §5): a 44-point round button at the end of the name line (Nov 14). */
  readonly walkup = h('button', { type: 'button', class: 'gm-walkup', hidden: true, 'aria-label': 'Walk-Up' }, icon('organ', 26));

  /** Show ♪ while we bat; it shows ■ (Stop) while that song plays, and turns gold on the batter's birthday. */
  setWalkup(show: boolean, playing: boolean, birthday = false): void {
    if (this.walkup.hidden !== !show) this.walkup.hidden = !show;
    // The Organ's music icon at the header icons' size (Steve, Nov 15); ■ while the song plays.
    if (playing !== (this.walkup.textContent === '■')) this.walkup.replaceChildren(playing ? '■' : icon('organ', 26));
    setAttr(this.walkup, 'aria-label', playing ? 'Stop Walk-Up' : birthday ? 'Walk-Up, Happy Birthday' : 'Walk-Up');
    this.walkup.classList.toggle('gm-walkup-bday', birthday);
  }

  /** While a play waits for "which runner was out": answers with the base tapped. */
  private picking: ((base: 1 | 2 | 3) => void) | null = null;
  private pickCancel: (() => void) | null = null;

  /** Drop a waiting "which runner" question (another key was tapped). */
  cancelPick(): void {
    this.pickCancel?.();
  }
  private menu: HTMLElement | null = null;

  /**
   * The base-tap menu (Master Spec §5): a compact row of pill keys over the bottom of the board,
   * not a sheet. Tap a key, ✕, or anywhere outside it to close.
   */
  showMenu(title: string, items: MenuItem[]): void {
    this.closeMenu();
    const close = h('button', { type: 'button', class: 'gm-menu-close', 'aria-label': 'Close' }, '✕');
    const keys = items.map((it) => {
      const b = h(
        'button',
        { type: 'button', class: `gm-menu-key sk-${it.kind ?? 'key'}`, 'aria-label': it.label },
        h('span', { class: 'gm-menu-code' }, it.code),
        h('span', { class: 'gm-menu-word' }, it.word),
      );
      if (it.dimmed) {
        b.setAttribute('aria-disabled', 'true');
        b.setAttribute('aria-description', it.dimmed);
      }
      b.addEventListener('click', () => {
        if (it.dimmed) return announce(it.dimmed);
        this.closeMenu();
        it.pick();
      });
      return b;
    });
    const menu = h(
      'div',
      { class: 'gm-menu', role: 'group', 'aria-label': title },
      h('p', { class: 'gm-menu-title' }, title, close),
      h('div', { class: 'gm-menu-keys' }, ...keys),
    );
    close.addEventListener('click', () => this.closeMenu());
    this.menu = menu;
    this.el.append(menu);
    const outside = (e: Event) => {
      if (!this.menu || this.menu.contains(e.target as Node)) return;
      this.closeMenu();
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && this.closeMenu();
    // Next tick, so the tap that opened it doesn't close it.
    setTimeout(() => {
      document.addEventListener('pointerdown', outside, true);
      document.addEventListener('keydown', esc);
    });
    (menu as HTMLElement & { cleanup?: () => void }).cleanup = () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', esc);
    };
    keys.find((k) => !k.hasAttribute('aria-disabled'))?.focus();
  }

  closeMenu(): void {
    const m = this.menu as (HTMLElement & { cleanup?: () => void }) | null;
    if (!m) return;
    m.cleanup?.();
    m.remove();
    this.menu = null;
  }

  /**
   * "Tap which runner was out" (Master Spec §5): a banner over the top of the board and the
   * runners' bases lit; nothing blocks the screen. Resolves with the base, an extra choice, or null.
   */
  pickRunner(prompt: string, bases: (1 | 2 | 3)[], extras: { label: string; value: string }[] = []): Promise<1 | 2 | 3 | string | null> {
    this.closeMenu();
    this.cancelPick();
    return new Promise((resolve) => {
      const bar = h('div', { class: 'gm-pickbar', role: 'group', 'aria-label': prompt }, h('p', { class: 'gm-pick-prompt' }, prompt));
      const done = (v: 1 | 2 | 3 | string | null) => {
        this.picking = null;
        this.pickCancel = null;
        this.bases.forEach((b) => b.classList.remove('gm-pickable'));
        bar.remove();
        resolve(v);
      };
      for (const x of extras) {
        const b = h('button', { type: 'button', class: 'gm-pick-key' }, x.label);
        b.addEventListener('click', () => done(x.value));
        bar.append(b);
      }
      const cancel = h('button', { type: 'button', class: 'gm-pick-key gm-pick-cancel' }, 'Cancel');
      cancel.addEventListener('click', () => done(null));
      bar.append(cancel);
      for (const n of bases) {
        const b = this.bases[n - 1]!;
        b.classList.add('gm-pickable');
        b.setAttribute('aria-label', `${b.getAttribute('aria-label')?.replace(/\. Runner choices\.$/, '') ?? ''}. Out on this play.`);
      }
      this.picking = (base) => done(base);
      this.pickCancel = () => done(null);
      this.el.append(bar);
      announce(prompt);
      this.bases[bases[0]! - 1]?.focus();
    });
  }

  /** First name biggest (Settings, Batter’s Name), or the whole name one size. */
  setNameStyle(firstBig: boolean): void {
    this.el.classList.toggle('gm-first-big', firstBig);
  }

  constructor(onBase: (i: 0 | 1 | 2) => void) {
    const team = (side: 'away' | 'home') => {
      const name = h('span', { class: 'gm-name' });
      // The at-bat lamp: a socket beside each name, lit for the team batting, with AT BAT beside it (Nov 14).
      const atBat = h('span', { class: 'gm-atbat' }, 'At Bat');
      const nameRow = h('div', { class: 'gm-name-row' }, h('span', { class: 'gm-lamp gm-atbat-lamp' }), name, atBat);
      const runs = new BulbText('00', 'gm-runs');
      const lamps = h('span', { class: 'gm-hr-lamps' });
      const hr = h('div', { class: 'gm-hr' }, h('span', { class: 'gm-cap' }, 'HR'), lamps);
      const box = h('div', { class: `gm-team gm-${side}` }, nameRow, housing(runs, 'gm-runs-housing'), hr);
      return { box, name, runs, hr, lamps };
    };
    this.teams = { away: team('away'), home: team('home') };

    this.clockHousing = housing(this.clock, 'gm-clock-housing');
    this.clockBox = h('div', { class: 'gm-time' }, this.timeCap, this.clockHousing);
    // B, S, O beside the inning, like a broadcast score bug (Steve, Nov 13): a letter, then its lamps.
    const lampSet = (kind: 'ball' | 'strike' | 'out', cap: string) => {
      const lamps = h('span', { class: 'gm-lampset-lamps' });
      const box = h('div', { class: `gm-lampset gm-lampset-${kind}` }, h('span', { class: 'gm-bso' }, cap), lamps);
      return { box, lamps };
    };
    this.lampSets = { ball: lampSet('ball', 'B'), strike: lampSet('strike', 'S'), out: lampSet('out', 'O') };
    const mid = h(
      'div',
      { class: 'gm-mid' },
      h('div', { class: 'gm-mid-clock' }, this.clockBox, h('div', { class: 'gm-inning' }, h('span', { class: 'gm-cap' }, 'Inning'), h('div', { class: 'gm-inning-row' }, housing(this.inning, 'gm-inning-housing')))),
      h('div', { class: 'gm-count' }, this.lampSets.ball.box, this.lampSets.strike.box, this.lampSets.out.box),
    );

    this.bases = BASE_NAMES.map((label, i) => {
      const b = h('button', { type: 'button', class: `gm-base gm-base-${i + 1}`, 'aria-label': `${label}, empty` }, drawBase());
      b.addEventListener('click', () => {
        // Picking which runner was out (FC, DP): the tap answers that question instead.
        if (this.picking) {
          if (b.classList.contains('gm-pickable')) this.picking((i + 1) as 1 | 2 | 3);
          return;
        }
        if (b.classList.contains('on')) onBase(i as 0 | 1 | 2);
      });
      return b;
    });

    // On Deck sits in the bottom-left corner of the bases band (Nov 14), label over name.
    // ON DECK is the banner's last row again (Master Spec §1): label, spot badge, name, position.
    // The same arrangement for On Deck: [4] [ON DECK / #3] NAME POS.
    // The same for On Deck: [4.] ON DECK NAME #3 · 2B.
    this.deck = h('p', { class: 'gm-deck' }, this.deckSpot, this.deckLabel, this.deckName, h('span', { class: 'gm-numpos' }, this.deckJersey, this.deckSep, this.deckPos));

    this.el = h(
      'section',
      { class: 'gm-board', 'aria-label': 'Scoreboard' },
      this.spoken,
      h('div', { class: 'gm-card' }, h('div', { class: 'gm-card-main' }, this.who), this.walkup, this.deck),
      h('div', { class: 'gm-score', 'aria-hidden': 'true' }, this.teams.away.box, mid, this.teams.home.box),
      // A diamond inside the board (Steve, Nov 14): second at the top, third and first to the sides,
      // home plate at the bottom, chalk lines between, and each runner's name beside their base.
      // VoiceOver order: first, second, third.
      h(
        'div',
        { class: 'gm-bases' },
        h('span', { class: 'gm-paths', 'aria-hidden': 'true' }),
        drawPlate(),
        ...this.bases,
        ...this.tags,
      ),
      this.lastLine,
    );
  }

  /** The last play in words, or nothing before the first one. Runs and RBI sentences in gold. */
  setLast(text: string): void {
    // Redo only when the play or the strip's width changed (a hidden tab measures zero).
    const width = String(this.lastTrack.clientWidth);
    if (this.lastText.dataset.text === text && this.lastText.dataset.width === width) return;
    this.lastText.dataset.text = text;
    this.lastText.dataset.width = width;
    // Sentences end at a period followed by a capital, so "Travis Pruitt Jr. scores." stays whole.
    const sentences = text.split(/(?<=\.)\s+(?=[A-Z])/).map((t, i, all) => (i < all.length - 1 ? `${t} ` : t));
    this.lastText.replaceChildren(
      ...sentences.map((t) => (/ scores?[,.]|RBI|-run (homer|inside)|grand slam/.test(t) ? h('span', { class: 'gm-last-run' }, t) : document.createTextNode(t))),
    );
    // Before the first play the strip keeps its space, empty, so the pad never shifts.
    this.lastLine.classList.toggle('gm-lastplay-empty', !text);
    this.scrollLast();
  }

  /** Long plays slide across: wait 1.5 seconds, slide, wait, slide back. Reduce Motion: they shrink to fit instead. */
  private scrollLast(): void {
    const track = this.lastTrack;
    track.classList.remove('gm-last-scroll');
    this.lastText.classList.remove('gm-last-cut');
    this.lastText.style.removeProperty('--fit');
    const over = this.lastText.scrollWidth - track.clientWidth;
    // A play that fits sits still.
    if (over <= 1) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Shrink a little (never under 85%), then cut with an ellipsis (Steve, Nov 24).
      this.lastText.style.setProperty('--fit', Math.max(0.85, track.clientWidth / this.lastText.scrollWidth).toFixed(3));
      if (this.lastText.scrollWidth > track.clientWidth + 1) this.lastText.classList.add('gm-last-cut');
      return;
    }
    const slide = Math.max(2, over / 40);
    const total = slide * 2 + 3;
    // Slide until the last letter clears the right fade: the 6-point buffer, plus 12 past the edge.
    track.style.setProperty('--last-dist', `${-Math.ceil(over + 6 + 12)}px`);
    track.style.setProperty('--last-time', `${total.toFixed(2)}s`);
    track.style.setProperty('--last-hold', String(Math.round((1.5 / total) * 100)));
    track.classList.add('gm-last-scroll');
  }

  /** Just the clock, once a second: minutes and seconds, then 0:00 under LAST INN. */
  setClock(time: string | null): void {
    this.clockBox.hidden = time === null;
    const last = time === 'LAST';
    this.clockBox.classList.toggle('gm-time-up', last);
    setText(this.timeCap, last ? 'Last Inn' : 'Time');
    if (last) this.clock.set('0:00');
    else if (time) this.clock.set(time);
  }

  update(v: BoardView, teamColor: string): void {
    setText(this.spoken, v.spoken);
    setText(this.spot, v.top.spot ? `${v.top.spot}.` : '');
    // A player's name splits into first and the rest ("Travis" "Pruitt Jr."); a line like "Final" stays whole.
    const words = v.top.spot ? v.top.name.trim().split(/\s+/) : [v.top.name];
    setText(this.first, words[0] ?? '');
    setText(this.rest, words.slice(1).join(' '));
    setText(this.pos, v.top.pos);
    setText(this.jersey, v.top.jersey ? `#${v.top.jersey}` : '');
    this.numSep.hidden = !v.top.jersey || !v.top.pos;
    // Before the first trip both lines are the season's: one SEASON label, on the first line.
    setText(this.todayLabel, v.top.firstTrip ? 'Season' : 'Today');
    this.atBatLabel.hidden = !v.top.spot;
    this.tag.hidden = !v.top.spot;
    this.detail.hidden = !v.top.today && !v.top.season;
    // Each line whole when it fits; else shorter, then nothing, so it never trails off.
    setText(this.todayText, v.top.today);
    setAttr(this.todayText, 'data-full', v.top.today || null);
    if (this.todayText.scrollWidth > this.todayText.clientWidth + 1) setText(this.todayText, v.top.todayShort);
    if (this.todayText.scrollWidth > this.todayText.clientWidth + 1) setText(this.todayText, '');
    this.el.style.setProperty('--team', teamColor);

    for (const side of ['away', 'home'] as const) {
      const t = v[side];
      const box = this.teams[side];
      setText(box.name, t.abbr);
      box.box.classList.toggle('us', t.us);
      // The at-bat lamp lights, with AT BAT beside the name: a lamp and words, not color alone.
      box.box.classList.toggle('batting', (side === 'away') === (v.half === 'top') && !v.final);
      box.runs.set(String(t.runs));
      box.hr.hidden = t.hrLamps === 0;
      lampsTo(box.lamps, t.hrLamps, t.hrUsed, 'gm-hrlamp');
    }

    this.inning.set(`${v.final ? ' ' : v.half === 'top' ? '▲' : '▼'}${String(v.inning).padStart(2, ' ')}`);
    this.setClock(v.time);

    this.lampSets.ball.box.hidden = !v.count.show;
    this.lampSets.strike.box.hidden = !v.count.show;
    if (v.count.show) {
      lampsTo(this.lampSets.ball.lamps, v.count.ballLamps, v.count.balls, 'gm-ball');
      lampsTo(this.lampSets.strike.lamps, v.count.strikeLamps, v.count.strikes, 'gm-strike');
    }
    lampsTo(this.lampSets.out.lamps, 2, v.outs, 'gm-out');

    v.bases.forEach((b, i) => {
      const btn = this.bases[i]!;
      btn.classList.toggle('on', b.occupied);
      // The runner's name beside the base: first name and last initial, so it fits.
      setText(this.tags[i]!, b.occupied ? `${shortName(b.name)}${b.jersey ? ` #${b.jersey}` : ''}` : '');
      setAttr(btn, 'aria-disabled', b.occupied ? null : 'true');
      setAttr(
        btn,
        'aria-label',
        b.occupied ? `${BASE_NAMES[i]}, ${b.name}${b.tiebreak ? ', tiebreak runner' : ''}. Runner choices.` : `${BASE_NAMES[i]}, empty`,
      );
    });

    this.deck.hidden = !v.next.label;
    setText(this.deckLabel, v.next.label);
    setText(this.deckSpot, v.next.spot ? `${v.next.spot}.` : '');
    setText(this.deckName, v.next.name);
    setText(this.deckPos, v.next.pos);
    setText(this.deckJersey, v.next.jersey ? `#${v.next.jersey}` : '');
    this.deckSep.hidden = !v.next.jersey || !v.next.pos;
    // Names come through whole (Steve, Nov 13): a long one shrinks to fit before it would be cut off.
    fitName(this.nameLine, this.batter);
    // On Deck never drops under 12 points.
    fitText(this.deck, this.deckName, 0.8);
  }
}

/**
 * The batter's name, whole on any screen (Steve, Dec 5: "TRAVIS PRUITT JF" sideways): shrink to the
 * floor; if it still doesn't fit, the number and position move to the next line so the name has the
 * whole width; past that, the name wraps rather than being cut off.
 */
function fitName(line: HTMLElement, name: HTMLElement): void {
  const fits = () => name.scrollWidth <= name.clientWidth + 1;
  line.classList.remove('gm-name-tight', 'gm-name-wrap');
  fitText(line, name, 0.6);
  if (fits()) return;
  line.classList.add('gm-name-tight');
  fitText(line, name, 0.6);
  if (fits()) return;
  line.classList.add('gm-name-wrap');
}

/** Shrink a line's text (through --fit) until `name` shows whole, down to `min`. */
function fitText(line: HTMLElement, name: HTMLElement, min: number): void {
  line.style.setProperty('--fit', '1');
  const need = name.scrollWidth;
  const have = name.clientWidth;
  if (!need || !have || need <= have + 1) return;
  line.style.setProperty('--fit', Math.max(min, (have / need) * 0.98).toFixed(3));
}

function lampsTo(box: HTMLElement, n: number, lit: number, cls: string): void {
  if (box.childElementCount !== n) box.replaceChildren(...Array.from({ length: n }, () => h('span', { class: `gm-lamp ${cls}` })));
  [...box.children].forEach((l, i) => l.classList.toggle('on', i < lit));
}

/** "Becca Lindqvist" → "Becca L."; one name stays as it is. */
function shortName(name: string): string {
  // "Travis Pruitt Jr." is Travis P.: a Jr., Sr., or numeral isn't the last name.
  const parts = name.trim().split(/\s+/).filter((w, i) => i === 0 || !/^(jr|sr|ii|iii|iv)\.?$/i.test(w));
  return parts.length > 1 ? `${parts[0]} ${parts.at(-1)![0]}.` : name;
}
