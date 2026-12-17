/*
 * The Organ (SPEC §13), tap first (Dec 17): laid out like a music library. Quick tiles for what
 * a scorer reaches for mid-inning (Charge!, the Stretch, the batter's walk-up), the menus as
 * ruled rows, each menu's tunes (one tap plays), a mini player along the bottom, and Now Playing
 * on the Organ's amber screen. The wheel is gone (Dec 17): one layout works upright,
 * sideways, and on an iPad. Skin B: board green behind everything, the amber screen for Now
 * Playing and the mini player, cream tiles, the same in both appearances like the scoreboard.
 *
 * Upright: the menus, and a menu pushes its tunes with ‹ Organ to go back. iPhone sideways and
 * iPad: the menus down the left, the chosen menu's tunes on the right under the quick tiles;
 * iPad sideways adds Now Playing as a third column in place of the mini player.
 * Plays even when game sounds are off. No one's logo or product name.
 */
import type { App } from '../../app/app.ts';
import { stretchInning } from '../../sound/director.ts';
import { tuneSeconds } from '../../sound/engine.ts';
import { audioPrefs } from '../../sound/settings.ts';
import { ALBUMS, TUNES, tuneById, type Tune } from '../../sound/tunes.ts';
import { h, setText, svg } from '../dom.ts';
import { icon } from '../icons.ts';
import { currentLayout } from '../layout.ts';
import { openSheet } from '../sheet.ts';
import { syncStatusBar } from '../statusbar.ts';
import { fadeAll, nowPlaying, onPlaying, playStretch, playTune, playWalkup, stretchPlayed } from './player.ts';
import { openSounds } from './sounds.ts';

export function lengthText(seconds: number): string {
  const s = Math.round(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Tunes in a menu, in the Organ's order (the Handheld pack's beeps live in Sounds, not here). */
function tunesIn(group: string): Tune[] {
  return TUNES.filter((t) => t.group === group && t.instrument !== 'handheld');
}

const CHARGE = 'charge';
const WALKUPS = ALBUMS.findIndex((a) => a.group === 'walkup');

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]!);
}

/** Drawn marks, not emoji (CLAUDE.md, Words). */
const MARKS = {
  play: ['M7 4.5v15l12-7.5Z'],
  pause: ['M6.5 4.5h4v15h-4Z', 'M13.5 4.5h4v15h-4Z'],
  next: ['M3 5.5v13l8.5-6.5Z', 'M12 5.5v13l8.5-6.5Z'],
  prev: ['M21 5.5v13l-8.5-6.5Z', 'M12 5.5v13l-8.5-6.5Z'],
  note: ['M9 18.5V6.5l11-2.2v12', 'M3.5 18.5a2.75 2.75 0 1 0 5.5 0a2.75 2.75 0 1 0 -5.5 0', 'M14.5 16.3a2.75 2.75 0 1 0 5.5 0a2.75 2.75 0 1 0 -5.5 0'],
  stretch: ['M9.6 5.5a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0', 'M4.4 2.7l4.4 6h6.4l4.4-6', 'M12 8.7v6.6', 'M12 15.3l-3.8 6.5', 'M12 15.3l3.8 6.5'],
  bars: ['M4 13h3v7H4Z', 'M10.5 6h3v14h-3Z', 'M17 10h3v10h-3Z'],
};
/** Line marks (drawn with the icon stroke); the rest are solid shapes. */
const LINED = new Set<keyof typeof MARKS>(['note', 'stretch']);
function mark(name: keyof typeof MARKS, size = 24, filled = !LINED.has(name)): SVGSVGElement {
  return svg(
    'svg',
    { viewBox: '0 0 24 24', width: size, height: size, class: `om-mark${filled ? ' om-fill' : ''}`, 'aria-hidden': 'true', focusable: 'false' },
    ...MARKS[name].map((d) => svg('path', { d })),
  );
}

export function openOrgan(app: App): void {
  /** The chosen menu, and (upright) whether its tunes are pushed over the menus. */
  let album = 0;
  let pushed = false;
  let started = Date.now();
  let lastTune: string | null = null;
  let timer = 0;
  let nowSheet: { close: () => void } | null = null;

  const playing = (): Tune | undefined => tuneById(nowPlaying() ?? '');
  const wide = () => currentLayout() !== 'phone';

  // ---- the live score, the way the board shows it: "▼4 · SAN 3 DOGS 5" ----
  function liveLine(): HTMLElement {
    const el = h('p', { class: 'om-live' });
    const g = app.game;
    const s = g ? app.state() : null;
    const team = app.team;
    if (g && s && team && !s.final) {
      const abbr = (side: 'away' | 'home') => (side === g.setup.us ? team.abbr : g.opponentAbbr) || (side === 'away' ? 'AWAY' : 'HOME');
      const words = `${s.half === 'top' ? 'Top' : 'Bottom'} ${ordinal(s.inning)}, ${abbr('away')} ${s.score.away}, ${abbr('home')} ${s.score.home}`;
      el.setAttribute('aria-label', words);
      el.append(h('i', { class: `om-arrow om-arrow-${s.half}`, 'aria-hidden': 'true' }), h('span', { 'aria-hidden': 'true' }, `${s.inning} · ${abbr('away')} ${s.score.away} ${abbr('home')} ${s.score.home}`));
    }
    if (!audioPrefs(app.data).on) el.append(h('span', { class: 'om-muted' }, icon('speakerOff', 16), h('span', { class: 'sk-visually-hidden' }, 'Game sounds off')));
    return el;
  }

  // ---- the batter for the Walk-Up tile: our next batter while a game is on ----
  function batter(): { id: string; number: string; first: string; last: string } | null {
    const g = app.game;
    const s = g ? app.state() : null;
    const team = app.team;
    if (!g || !s || !team || s.final) return null;
    const order = s.lineups.us;
    const id = order.length ? order[s.nextSlot.us % order.length]?.player : undefined;
    const p = team.players.find((x) => x.id === id);
    if (!p) return null;
    const parts = p.name.trim().split(/\s+/);
    return { id: p.id, number: p.number ? `#${p.number}` : '', first: p.name.trim(), last: parts.length > 1 ? parts[parts.length - 1]! : p.name.trim() };
  }

  // ---- quick tiles ----
  const tile = (cls: string, m: keyof typeof MARKS, name: string, line: HTMLElement | null) =>
    h('button', { type: 'button', class: `om-tile ${cls}` }, mark(m, 22), h('span', { class: 'om-tile-words' }, h('span', { class: 'om-tile-name' }, name), line));
  const charge = tile('om-charge', 'play', 'Charge!', null);
  charge.setAttribute('aria-label', 'Charge!');
  charge.addEventListener('click', () => play(CHARGE));
  const stretch = tile('om-stretch', 'stretch', 'Stretch', h('span', { class: 'om-tile-line' }, 'Take Me Out'));
  stretch.setAttribute('aria-label', 'Stretch: Take Me Out to the Ball Game');
  stretch.addEventListener('click', () => {
    started = Date.now();
    lastTune = 'take-me-out';
    playStretch(app);
  });
  const walkLine = h('span', { class: 'om-tile-line' });
  const walkName = h('span', { class: 'om-tile-name' }, 'Walk-Up');
  const walk = h('button', { type: 'button', class: 'om-tile om-walk' }, mark('note', 22, false), h('span', { class: 'om-tile-words' }, walkName, walkLine));
  walk.addEventListener('click', () => {
    const b = batter();
    if (!b) {
      album = WALKUPS;
      pushed = true;
      draw();
      return;
    }
    started = Date.now();
    void playWalkup(app, b.id);
  });
  /** The Walk-Up tile always names the batter (Dec 17): "#12 Jordan Pike", then "#12 Pike", then "#12". */
  function fitWalk(): void {
    const b = batter();
    if (!b) {
      setText(walkName, 'Walk-Ups');
      setText(walkLine, '');
      walk.setAttribute('aria-label', 'Walk-Ups');
      return;
    }
    setText(walkName, 'Walk-Up');
    walk.setAttribute('aria-label', `Walk-Up: ${b.number} ${b.first}`.replace('  ', ' '));
    const tries = [`${b.number} ${b.first}`, `${b.number} ${b.last}`, b.number || b.last].map((t) => t.trim());
    for (const t of tries) {
      setText(walkLine, t);
      if (walkLine.scrollWidth <= walkLine.clientWidth + 0.5) return;
    }
  }
  const quick = h('div', { class: 'om-quick' }, charge, stretch, walk);

  // ---- menus ----
  const menuRows = ALBUMS.map((a, i) => {
    const b = h(
      'button',
      { type: 'button', class: 'om-row om-menu-row', 'aria-label': `${a.name}, ${tunesIn(a.group).length} tunes` },
      h('span', { class: 'om-row-name' }, a.name),
      h('span', { class: 'om-count', 'aria-hidden': 'true' }, String(tunesIn(a.group).length)),
      h('span', { class: 'om-chev', 'aria-hidden': 'true' }, '›'),
    );
    b.addEventListener('click', () => {
      album = i;
      pushed = true;
      draw(true);
    });
    return b;
  });
  const settingsRow = h('button', { type: 'button', class: 'om-row om-menu-row om-settings-row' }, h('span', { class: 'om-row-name' }, 'Settings'), h('span', { class: 'om-chev', 'aria-hidden': 'true' }, '›'));
  settingsRow.addEventListener('click', () => openSounds(app));
  const gear = h('button', { type: 'button', class: 'om-gear', 'aria-label': 'Organ Settings' }, icon('gear', 24));
  gear.addEventListener('click', () => openSounds(app));
  const menus = h('div', { class: 'om-menus' }, h('h2', { class: 'om-sec' }, 'Menus'), h('div', { class: 'om-rows', role: 'list' }, ...menuRows, settingsRow));

  // ---- a menu's tunes ----
  const back = h('button', { type: 'button', class: 'om-back' }, h('span', { 'aria-hidden': 'true' }, '‹'), ' Organ');
  back.addEventListener('click', () => {
    pushed = false;
    draw(true);
  });
  const albumTitle = h('h2', { class: 'om-album' });
  const tunesLive = h('div', { class: 'om-tunes-live' });
  const tuneRows = h('div', { class: 'om-rows', role: 'list' });
  const tunesView = h('div', { class: 'om-tunes' }, back, albumTitle, tunesLive, tuneRows);

  function drawTunes(): void {
    const a = ALBUMS[album]!;
    setText(albumTitle, a.name);
    const now = nowPlaying();
    tuneRows.replaceChildren(
      ...tunesIn(a.group).map((t, i) => {
        const on = now === t.id;
        const b = h(
          'button',
          { type: 'button', class: `om-row om-tune${on ? ' om-on' : ''}`, 'aria-pressed': String(on), 'aria-label': `${t.name}, ${t.artist}, ${lengthText(tuneSeconds(t))}` },
          h('span', { class: 'om-num', 'aria-hidden': 'true' }, on ? mark('bars', 20) : String(i + 1)),
          h('span', { class: 'om-tune-words', 'aria-hidden': 'true' }, h('span', { class: 'om-tune-name' }, t.name), h('span', { class: 'om-tune-by' }, t.artist)),
          h('span', { class: 'om-len', 'aria-hidden': 'true' }, lengthText(tuneSeconds(t))),
        );
        b.addEventListener('click', () => (nowPlaying() === t.id ? fadeAll(200) : play(t.id)));
        return b;
      }),
    );
  }

  function play(id: string): void {
    started = Date.now();
    lastTune = id;
    void playTune(app, id);
  }

  /** The next or previous tune in the playing tune's menu (or the last one played). */
  function step(d: 1 | -1): void {
    const t = playing() ?? tuneById(lastTune ?? '');
    if (!t) return;
    const list = tunesIn(t.group);
    const i = list.findIndex((x) => x.id === t.id);
    const to = list[(i + d + list.length) % list.length];
    if (to) play(to.id);
  }

  // ---- what's playing, in words ----
  function nowWords(): { name: string; album: string; total: number | null; next: string | null } | null {
    const id = nowPlaying();
    if (!id) return null;
    if (id.startsWith('walkup:')) {
      const p = app.team?.players.find((x) => `walkup:${x.id}` === id);
      return { name: p ? `Walk-Up · ${p.number ? `#${p.number} ` : ''}${p.name}` : 'Walk-Up', album: 'Walk-Ups', total: null, next: null };
    }
    const t = tuneById(id);
    if (!t) return null;
    const list = tunesIn(t.group);
    const after = list[(list.findIndex((x) => x.id === t.id) + 1) % list.length];
    return { name: t.name, album: ALBUMS.find((a) => a.group === t.group)?.name ?? '', total: tuneSeconds(t), next: after && after.id !== t.id ? after.name : null };
  }
  const leftText = (total: number | null) => (total === null ? '' : `${lengthText(Math.max(0, total - (Date.now() - started) / 1000))} left`);
  const share = (total: number | null) => (total ? Math.min(1, (Date.now() - started) / 1000 / total) : 0);

  // ---- the mini player ----
  const miniName = h('span', { class: 'om-mini-name' });
  const miniLine = h('span', { class: 'om-mini-line' });
  const miniFill = h('i', { class: 'om-mini-fill' });
  const miniOpen = h('button', { type: 'button', class: 'om-mini-open' }, h('span', { class: 'om-mini-bars' }, mark('bars', 20)), h('span', { class: 'om-mini-words' }, miniName, miniLine));
  miniOpen.addEventListener('click', () => openNow());
  const miniPause = h('button', { type: 'button', class: 'om-mini-key', 'aria-label': 'Pause' }, mark('pause', 24));
  const live = (el: HTMLElement) => el.getAttribute('aria-disabled') !== 'true';
  miniPause.addEventListener('click', () => live(miniPause) && (nowPlaying() ? fadeAll(200) : lastTune && play(lastTune)));
  const miniNext = h('button', { type: 'button', class: 'om-mini-key', 'aria-label': 'Next' }, mark('next', 24));
  miniNext.addEventListener('click', () => live(miniNext) && step(1));
  const mini = h('div', { class: 'om-mini' }, miniOpen, miniPause, miniNext, h('span', { class: 'om-mini-prog', 'aria-hidden': 'true' }, miniFill));

  /** A dimmed key keeps its place and says why (the button system). */
  function dim(el: HTMLElement, on: boolean, why: string): void {
    if (on) {
      el.setAttribute('aria-disabled', 'true');
      el.setAttribute('aria-description', `Dimmed: ${why}`);
    } else {
      el.removeAttribute('aria-disabled');
      el.removeAttribute('aria-description');
    }
  }

  function drawMini(): void {
    const w = nowWords();
    if (!w) {
      setText(miniName, 'Not Playing');
      setText(miniLine, lastTune ? 'Tap play to hear it again' : 'Tap a tune to play it');
      miniOpen.setAttribute('aria-label', 'Now Playing: nothing');
      miniPause.replaceChildren(mark('play', 24));
      miniPause.setAttribute('aria-label', 'Play');
      dim(miniPause, !lastTune, 'nothing played yet');
      dim(miniNext, !lastTune, 'nothing played yet');
      miniFill.style.width = '0%';
      return;
    }
    setText(miniName, w.name);
    const left = leftText(w.total);
    setText(miniLine, [left, w.next ? `Up Next: ${w.next}` : ''].filter(Boolean).join(' · '));
    miniOpen.setAttribute('aria-label', `Now Playing: ${w.name}${left ? `, ${left}` : ''}`);
    miniPause.replaceChildren(mark('pause', 24));
    miniPause.setAttribute('aria-label', 'Pause');
    dim(miniPause, false, '');
    dim(miniNext, w.total === null, 'a walk-up song has no next tune');
    miniFill.style.width = `${share(w.total) * 100}%`;
  }

  // ---- Now Playing: the amber screen ----
  function nowPanel(): { el: HTMLElement; update: () => void } {
    const kicker = h('p', { class: 'om-now-kicker' });
    const big = h('p', { class: 'om-now-big' });
    const left = h('p', { class: 'om-now-left' });
    const screen = h('div', { class: 'om-screen', 'aria-hidden': 'true' }, kicker, big, left);
    const name = h('p', { class: 'om-now-name' });
    const by = h('p', { class: 'om-now-by' });
    const fill = h('i', { class: 'om-bar-fill' });
    const bar = h('div', { class: 'om-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-label': 'Progress' }, fill);
    const gone = h('span', {});
    const rest = h('span', {});
    const prev = h('button', { type: 'button', class: 'om-ctl', 'aria-label': 'Back' }, mark('prev', 30));
    const pp = h('button', { type: 'button', class: 'om-ctl om-ctl-main', 'aria-label': 'Pause' }, mark('pause', 30));
    const nxt = h('button', { type: 'button', class: 'om-ctl', 'aria-label': 'Next' }, mark('next', 30));
    prev.addEventListener('click', () => step(-1));
    nxt.addEventListener('click', () => step(1));
    pp.addEventListener('click', () => (nowPlaying() ? fadeAll(200) : lastTune && play(lastTune)));
    const upNext = h('p', { class: 'om-upnext-v' });
    const due = h('p', { class: 'om-due' });
    const el = h(
      'div',
      { class: 'om-now' },
      screen,
      h('div', { class: 'om-now-words' }, name, by),
      h('div', { class: 'om-now-time' }, bar, h('p', { class: 'om-times', 'aria-hidden': 'true' }, gone, rest)),
      h('div', { class: 'om-ctls' }, prev, pp, nxt),
      h('div', { class: 'om-upnext' }, h('p', { class: 'om-upnext-k' }, 'Up Next'), upNext),
      due,
    );
    const update = () => {
      const w = nowWords();
      const t = w ? null : tuneById(lastTune ?? '');
      setText(kicker, w ? `Now Playing · ${w.album}` : 'Not Playing');
      setText(big, w?.name ?? t?.name ?? 'Tap a tune');
      setText(name, w?.name ?? 'Not Playing');
      setText(by, w ? (tuneById(nowPlaying() ?? '')?.artist ?? '') : t ? `Last played: ${t.name}` : 'Pick a tune from the menus');
      const total = w?.total ?? null;
      const so = total ? Math.min(total, (Date.now() - started) / 1000) : 0;
      setText(left, total ? leftText(total) : '');
      fill.style.width = `${share(total) * 100}%`;
      bar.setAttribute('aria-valuenow', String(Math.round(share(total) * 100)));
      bar.setAttribute('aria-valuetext', total ? leftText(total) : w ? 'Playing' : 'Not playing');
      setText(gone, total ? lengthText(so) : '');
      setText(rest, total ? `−${lengthText(Math.max(0, total - so))}` : '');
      pp.replaceChildren(mark(w ? 'pause' : 'play', 30));
      pp.setAttribute('aria-label', w ? 'Pause' : 'Play');
      setText(upNext, w?.next ?? '–');
      const g = app.game;
      const s = g ? app.state() : null;
      if (g && s && !s.final) setText(due, stretchPlayed(g.id) ? 'Stretch played this game' : `Stretch due: middle of the ${ordinal(stretchInning(g.setup.rules.innings))}`);
      else setText(due, '');
      due.hidden = !due.textContent;
    };
    update();
    return { el, update };
  }

  let panel: { el: HTMLElement; update: () => void } | null = null;
  let sheetPanel: { el: HTMLElement; update: () => void } | null = null;
  function openNow(): void {
    if (nowSheet) return;
    sheetPanel = nowPanel();
    nowSheet = openSheet({
      title: 'Now Playing',
      full: true,
      className: 'om-now-sheet',
      body: sheetPanel.el,
      cancel: false,
      onClose: () => {
        nowSheet = null;
        sheetPanel = null;
      },
    });
  }

  // ---- layout ----
  const head = h('div', { class: 'om-head' }, h('p', { class: 'om-title', 'aria-hidden': 'true' }, 'Organ'));
  const side = h('div', { class: 'om-side' });
  const main = h('div', { class: 'om-main' });
  const third = h('div', { class: 'om-third' });
  const root = h('div', { class: 'om' }, side, main, third, mini);

  function draw(pushedNow = false): void {
    const layout = currentLayout();
    root.dataset.layout = layout;
    head.replaceChildren(head.firstChild!, liveLine());
    tunesLive.replaceChildren(pushed && !wide() ? liveLine() : '');
    for (const [i, r] of menuRows.entries()) r.classList.toggle('om-chosen', wide() && i === album);
    drawTunes();
    if (!wide()) {
      side.replaceChildren();
      third.replaceChildren();
      const view = pushed ? h('div', { class: 'om-scroll' }, tunesView) : h('div', { class: 'om-scroll' }, head, quick, menus);
      main.replaceChildren(view);
      back.hidden = false;
      if (pushedNow) view.classList.add('om-push');
      mini.hidden = false;
    } else {
      back.hidden = true;
      const gearSpot = layout === 'phone-wide' ? gear : null;
      side.replaceChildren(h('div', { class: 'om-scroll' }, head, menus));
      main.replaceChildren(h('div', { class: 'om-main-top' }, quick, gearSpot), h('div', { class: 'om-scroll' }, tunesView));
      if (layout === 'wide') {
        panel = nowPanel();
        third.replaceChildren(h('h2', { class: 'om-sec' }, 'Now Playing'), panel.el);
        mini.hidden = true;
      } else {
        third.replaceChildren();
        panel = null;
        mini.hidden = false;
      }
    }
    menus.classList.toggle('om-no-settings', layout === 'phone-wide');
    drawMini();
    requestAnimationFrame(fitWalk);
  }

  // Start on the playing tune's menu, if one is playing.
  const t0 = playing();
  if (t0) {
    album = Math.max(0, ALBUMS.findIndex((a) => a.group === t0.group));
    lastTune = t0.id;
  }

  const off = onPlaying((id) => {
    if (id && !id.startsWith('walkup:')) lastTune = id;
    if (id) started = Date.now();
    drawTunes();
    drawMini();
    panel?.update();
    sheetPanel?.update();
  });
  timer = window.setInterval(() => {
    if (!nowPlaying()) return;
    drawMini();
    panel?.update();
    sheetPanel?.update();
  }, 250);
  const onResize = () => draw();

  openSheet({
    title: 'Organ',
    full: true,
    className: 'om-sheet',
    body: root,
    cancel: false,
    onClose: () => {
      statusBar(false);
      off();
      nowSheet?.close();
      window.clearInterval(timer);
      window.removeEventListener('resize', onResize);
    },
  });
  draw();
  statusBar(true);
  window.addEventListener('resize', onResize);
}

/**
 * The iPhone's own clock and battery sit on the Organ's green (Nov 16): while the Organ is open the
 * status bar's color (theme-color) is board green, so iOS draws light text; it goes back to cream
 * (or navy at night) when the Organ closes.
 */
function statusBar(on: boolean): void {
  document.documentElement.classList.toggle('organ-open', on);
  syncStatusBar();
}
