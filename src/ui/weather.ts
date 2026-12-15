/*
 * Weather at First Pitch (Dec 14). The weather goes in the Book and on the Recap picture, never
 * on the live board. ScoreKept explains once, at the first real coin toss, before iOS asks for
 * location; Not Now means it never asks on its own again (Settings, Book turns it back on).
 * It asks iOS only for a real game, only when the choice is on, and only at the coin toss, never
 * when iOS already says no; with no answer it tries again quietly through the first inning.
 */
import type { App } from '../app/app.ts';
import { replay } from '../engine/replay.ts';
import { fetchWeather } from '../app/weather.ts';
import type { AppData, SavedGame } from '../store/model.ts';
import { h } from './dom.ts';
import { openSheet } from './sheet.ts';

export type WeatherChoice = 'ask' | 'on' | 'off';

export function weatherChoice(data: AppData): WeatherChoice {
  const w = data.prefs.weather;
  return w === 'on' || w === 'off' ? w : 'ask';
}

/** What iOS says about location for ScoreKept, where it will say (Safari 16 and later). */
export async function locationState(): Promise<'granted' | 'denied' | 'prompt' | 'unknown'> {
  try {
    const p = await navigator.permissions?.query({ name: 'geolocation' as PermissionName });
    return p?.state ?? 'unknown';
  } catch {
    return 'unknown';
  }
}

export const EXPLAIN_TITLE = 'Weather for the Book';
export const EXPLAIN_BODY =
  'ScoreKept can write the weather at first pitch into the Book and onto the Recap picture. Once a game, it asks where the field is, rounds that to about a kilometer, and sends only that to Open-Meteo for the weather.';
export const SWITCH_NOTE =
  'Writes the weather at first pitch in the Book and on the Recap picture. Once a game, ScoreKept asks where the field is and rounds it to about a kilometer.';
export const DENIED_NOTE = 'Location is off for ScoreKept. Turn it on in Settings, Privacy & Security, Location Services.';

/** The one explanation, in the house's alert layout. True for Allow Location; closing it counts as Not Now. */
export function explainWeather(): Promise<boolean> {
  return new Promise((resolve) => {
    let answered = false;
    const allow = h('button', { type: 'button', class: 'sk-key sk-primary sh-choice' }, 'Allow Location');
    const later = h('button', { type: 'button', class: 'sk-key sh-choice' }, 'Not Now');
    const sheet = openSheet({
      title: EXPLAIN_TITLE,
      className: 'wx-sheet',
      body: [h('p', { class: 'sh-message' }, EXPLAIN_BODY), h('div', { class: 'sh-choices' }, allow, later), h('p', { class: 'sk-row-note' }, 'Change it anytime in Settings, Book.')],
      onClose: () => {
        if (!answered) resolve(false);
      },
    });
    const pick = (yes: boolean) => {
      answered = true;
      resolve(yes);
      sheet.close();
    };
    allow.addEventListener('click', () => pick(true));
    later.addEventListener('click', () => pick(false));
  });
}

/** Ask iOS for location once, for the Settings switch. */
export function askLocation(): Promise<'granted' | 'denied' | 'unknown'> {
  if (!('geolocation' in navigator)) return Promise.resolve('denied');
  return new Promise((resolve) => {
    const late = setTimeout(() => resolve('unknown'), 16_000);
    navigator.geolocation.getCurrentPosition(
      () => {
        clearTimeout(late);
        resolve('granted');
      },
      (e) => {
        clearTimeout(late);
        resolve(e.code === e.PERMISSION_DENIED ? 'denied' : 'unknown');
      },
      { enableHighAccuracy: false, timeout: 15_000, maximumAge: 30 * 60_000 },
    );
  });
}

const RETRY_MS = 30_000;
let retry: ReturnType<typeof setTimeout> | null = null;

function findGame(app: App, id: string): SavedGame | null {
  for (const t of app.data.teams) {
    const g = t.games.find((x) => x.id === id);
    if (g) return g;
  }
  return null;
}

/** Still worth trying: the game is on, has no weather yet, and is in its first inning. */
function stillEarly(app: App, id: string): boolean {
  const g = findGame(app, id);
  if (!g || g.weather || g.saved) return false;
  const s = replay(g);
  return !s.final && s.inning <= 1;
}

async function tryWeather(app: App, id: string, first: boolean): Promise<void> {
  if (!stillEarly(app, id) || weatherChoice(app.data) !== 'on') return;
  const state = await locationState();
  // Never call the location API when iOS already says no; after the first try, only when it says yes.
  if (state === 'denied' || (!first && state !== 'granted')) return;
  const w = await fetchWeather();
  if (w === 'denied') {
    app.commit((d) => (d.prefs.weather = 'off'));
    return;
  }
  if (w) {
    app.commit(() => {
      const g = findGame(app, id);
      if (g && !g.weather) g.weather = w;
    });
    return;
  }
  if (retry) clearTimeout(retry);
  retry = setTimeout(() => void tryWeather(app, id, false), RETRY_MS);
}

/** At the coin toss of a real game: explain once if needed, then fetch the weather. */
export async function weatherAtToss(app: App, gameId: string): Promise<void> {
  if (app.data.sample) return;
  let choice = weatherChoice(app.data);
  if (choice === 'off') return;
  if (choice === 'ask') {
    const yes = await explainWeather();
    choice = yes ? 'on' : 'off';
    app.commit((d) => (d.prefs.weather = choice));
    if (!yes) return;
  }
  await tryWeather(app, gameId, true);
}
