/*
 * The app shell: banners, five tabs (Game, Book, Stats, Scout, Team) in a
 * floating glass tab bar, and the live region. See docs/SPEC.md §17.
 */
import { liveScoreWatcher, sendWaitingWhenOnline } from './share/live.ts';
import { keepAwake } from './awake.ts';
import { lightsWatcher } from './lights.ts';
import { soundWatcher } from './sound/player.ts';
import { deviceName, inSafariTab, markSeen, seen } from './platform.ts';
import { openHomeScreenGuide } from './welcome/homescreen.ts';
import { openWelcome, playIntro } from './welcome/welcome.ts';
import { startOffline } from './offline.ts';
import { watchSampleStrip } from './sample.ts';
import type { App } from '../app/app.ts';
import { mountAnnouncer } from './announce.ts';
import { openBackup, saveBackup } from './backup.ts';
import { h, setText } from './dom.ts';
import { updateFits, watchFits } from './fits.ts';
import { syncStatusBar, watchStatusBar } from './statusbar.ts';
import { GameScreen } from './game/screen.ts';
import { TeamScreen } from './team/team.ts';
import { tabIcon } from './icons.ts';
import { watchKeyboard, watchLayout } from './layout.ts';
import { mountTapRings, setTapRings } from './taps.ts';

import { BookScreen } from './book/book.ts';
import { ScoutScreen } from './scout/scout.ts';
import { StatsScreen } from './stats/stats.ts';
import { onNavigate, type TabId } from './nav.ts';
const TABS: { id: TabId; label: string; icon: 'game' | 'book' | 'stats' | 'scout' | 'team' }[] = [
  { id: 'game', label: 'Game', icon: 'game' },
  { id: 'book', label: 'Book', icon: 'book' },
  { id: 'stats', label: 'Stats', icon: 'stats' },
  { id: 'scout', label: 'Scout', icon: 'scout' },
  { id: 'team', label: 'Team', icon: 'team' },
];


export function mountApp(root: HTMLElement, app: App): void {
  root.className = 'sk-app';
  root.replaceChildren();

  const banner = h('div', { class: 'sk-banner', role: 'alert', hidden: true });
  const panels = new Map<TabId, HTMLElement>();
  const tabButtons = new Map<TabId, HTMLButtonElement>();
  const game = new GameScreen(app);

  const teamScreen = new TeamScreen(app);
  const book = new BookScreen(app);
  const stats = new StatsScreen(app);
  const scout = new ScoutScreen(app);
  const panelContent: Record<TabId, Node> = {
    game: game.el,
    book: book.el,
    stats: stats.el,
    scout: scout.el,
    team: teamScreen.el,
  };

  // The sample season's strip sits under each title but Game's (Nov 17).
  const sample = watchSampleStrip(app, [book.el, stats.el, scout.el, teamScreen.el]);
  const nudge = backupNudge(app);
  const main = h('main', { class: 'sk-main' }, nudge.el);
  const bar = h('nav', { class: 'sk-tabbar', 'aria-label': 'Sections' }, h('div', { class: 'sk-tablist', role: 'tablist' }));
  for (const t of TABS) {
    const panel = h('section', { id: `tab-${t.id}`, class: 'sk-panel', role: 'tabpanel', 'aria-labelledby': `tabbtn-${t.id}` }, panelContent[t.id]);
    panels.set(t.id, panel);
    main.append(panel);
    const b = h('button', { type: 'button', id: `tabbtn-${t.id}`, class: 'sk-tab', role: 'tab', 'aria-controls': `tab-${t.id}` }, tabIcon(t.icon), h('span', { class: 'sk-tab-label' }, t.label));
    b.addEventListener('click', () => select(t.id));
    tabButtons.set(t.id, b);
    bar.firstElementChild!.append(b);
  }

  let current: TabId = 'game';
  function select(id: TabId): void {
    current = id;
    document.documentElement.dataset.tab = id;
    for (const [tid, panel] of panels) panel.hidden = tid !== id;
    for (const [tid, b] of tabButtons) {
      b.setAttribute('aria-selected', String(tid === id));
      b.tabIndex = tid === id ? 0 : -1;
    }
    try {
      sessionStorage.setItem('scorekept:tab', id);
    } catch {
      // A remembered tab is only a convenience.
    }
    nudge.update(id);
    // The board measures names to fit them, which needs it on screen.
    if (id === 'game') game.update();
    if (id === 'book') book.show();
    if (id === 'stats') stats.update(true);
    if (id === 'scout') scout.update(true);
    updateFits();
    syncStatusBar();
  }
  onNavigate((tab) => select(tab));

  root.append(banner, main, bar);
  startOffline(root);
  mountAnnouncer(root);
  mountTapRings();
  setTapRings(app.data.prefs.tapRings);
  watchLayout(() => update());
  watchKeyboard();
  watchFits(main, () => true);
  watchStatusBar();

  function update(): void {
    keepAwake(!!app.game && app.data.defaults.keepAwake && !app.state()?.final);
    game.update();
    renderBanner(banner, app);
    sample();
    nudge.update(current);
    teamScreen.update();
    book.update(current === 'book');
    stats.update(current === 'stats');
    scout.update(current === 'scout');
    updateFits();
  }

  app.on(update);
  const sounds = soundWatcher(app);
  app.on(sounds);
  sounds();
  const lights = lightsWatcher(app);
  app.on(lights);
  lights();
  const live = liveScoreWatcher(app);
  app.on(live);
  sendWaitingWhenOnline();
  let start: TabId = 'game';
  try {
    const saved = sessionStorage.getItem('scorekept:tab') as TabId | null;
    if (saved && panels.has(saved)) start = saved;
  } catch {
    // Fine: start on Game.
  }
  select(start);
  update();
  firstLaunch(app);
  // The game clock ticks once a second, only while the Game tab is showing.
  setInterval(() => {
    // Also with or without a time limit.
    if (current === 'game' && app.game && !document.hidden) game.tick();
  }, 1000);
}


/** Loud when a save failed; informative when saved data was set aside or is newer. */
function renderBanner(banner: HTMLElement, app: App): void {
  let text = '';
  let action: { label: string; run: () => void } | null = null;
  if (app.saveProblem) {
    text =
      app.saveProblem.error === 'full'
        ? `This ${deviceName()} is out of space, so your last change wasn’t saved. Save a backup now, then free up space in Settings, General, ${deviceName()} Storage.`
        : app.saveProblem.error === 'readonly'
          ? 'Your saved data is from a newer ScoreKept, so this one won’t change it. Close the app fully and reopen it to update.'
          : 'Your last change couldn’t be saved. Save a backup now to keep your season.';
    action = { label: 'Save Backup', run: () => void saveBackup(app) };
  } else if (app.load.status === 'quarantined') {
    text = 'Your saved data couldn’t be read, so it was set aside instead of being lost. You can restore a backup.';
    action = { label: 'Backup & Restore', run: () => openBackup(app) };
  } else if (app.load.status === 'newer') {
    text = 'Your saved data is from a newer ScoreKept. Close the app fully and reopen it to update.';
  }
  banner.hidden = !text;
  if (!text) return;
  const btn = action ? h('button', { type: 'button', class: 'sk-key sk-banner-action' }, action.label) : null;
  if (btn && action) btn.addEventListener('click', action.run);
  banner.replaceChildren(h('p', { class: 'sk-banner-text' }, text), ...(btn ? [btn] : []));
}

/**
 * First launch (SPEC §12): in a Safari tab on iPhone or iPad, the Add to Home
 * Screen guide comes first (once). A device with nothing on it gets the intro
 * and the welcome screen.
 */
function firstLaunch(app: App): void {
  // Only a truly new device: data that was set aside or is from a newer app isn't "fresh".
  const fresh = !app.data.onboarded && app.isEmpty && app.load.status === 'new';
  const welcome = () => playIntro(app, () => openWelcome(app));
  if (inSafariTab() && !seen('homescreen')) {
    markSeen('homescreen');
    openHomeScreenGuide(fresh ? welcome : undefined);
  } else if (fresh) welcome();
}

const WEEK = 7 * 24 * 60 * 60 * 1000;

/**
 * The weekly backup reminder (SPEC §16): on Book, Stats, Scout, and Team,
 * never on Game, when there are games and no backup in a week. Not Now hides
 * it until tomorrow.
 */
function backupNudge(app: App): { el: HTMLElement; update: (tab: TabId) => void } {
  const text = h('p', { class: 'sk-nudge-text' });
  const now = h('button', { type: 'button', class: 'sk-key sk-primary' }, 'Back Up Now');
  const later = h('button', { type: 'button', class: 'sk-key' }, 'Not Now');
  const el = h('aside', { class: 'sk-nudge sk-card', 'aria-label': 'Backup Reminder', hidden: true }, text, h('div', { class: 'sk-nudge-keys' }, now, later));
  let tab: TabId = 'game';
  const snoozed = () => {
    try {
      return Number(localStorage.getItem('scorekept:backup-snooze') ?? 0) > Date.now();
    } catch {
      return false;
    }
  };
  const update = (t: TabId) => {
    tab = t;
    const d = app.data;
    const games = d.teams.reduce((n, x) => n + x.games.length, 0);
    const stale = d.lastBackup === null || Date.now() - d.lastBackup > WEEK;
    const show = tab !== 'game' && !d.sample && games > 0 && stale && !snoozed();
    el.hidden = !show;
    if (show) {
      const days = d.lastBackup ? Math.floor((Date.now() - d.lastBackup) / (24 * 60 * 60 * 1000)) : null;
      text.textContent = days === null ? `Your season isn’t backed up yet. A backup keeps it safe if this ${deviceName()} is lost or reset.` : `Your last backup was ${days} days ago. Save a fresh one to keep this season safe.`;
    }
  };
  now.addEventListener('click', async () => {
    if (await saveBackup(app)) update(tab);
  });
  later.addEventListener('click', () => {
    try {
      localStorage.setItem('scorekept:backup-snooze', String(Date.now() + 24 * 60 * 60 * 1000));
    } catch {
      // Only a convenience.
    }
    update(tab);
  });
  return { el, update };
}
