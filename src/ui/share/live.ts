/*
 * Live Score (Dec 20): with the switch on and a Game Updates link saved, the
 * first pitch posts one scoreboard message to Discord, and every half-inning
 * edits that same message; the final edit says Final and the time. No post
 * per play. The sample season never posts. Waiting posts go out when the app
 * is back online or opened again.
 */
import type { App } from '../../app/app.ts';
import { discordLinks, hasLiveMessage, postLive, sendWaiting, waitingPosts } from '../../share/discord.ts';
import { liveScoreText } from '../../share/gamepost.ts';

export function liveScoreWatcher(app: App): () => void {
  // The last scoreboard sent for each game, this session: "4-bottom", or "final".
  const sent = new Map<string, string>();
  return () => {
    const links = discordLinks();
    if (!links.live || !links.game || app.data.sample) return;
    const g = app.game;
    const team = app.team;
    const s = app.state();
    if (!g || !team || !s) return;
    // The first pitch: anything that happened at the plate.
    if (!g.events.some((e) => e.t === 'pitch' || e.t === 'pa' || e.t === 'quick')) return;
    const at = s.final ? 'final' : `${s.inning}-${s.half}`;
    if (sent.get(g.id) === at) return;
    // A game that was already over before this session posts nothing new; one with a message gets its Final.
    if (s.final && !sent.has(g.id) && !hasLiveMessage(g.id)) {
      sent.set(g.id, at);
      return;
    }
    sent.set(g.id, at);
    const us = { name: team.name, abbr: team.abbr };
    const them = { name: g.opponent, abbr: g.opponentAbbr };
    const teams = g.setup.us === 'away' ? { away: us, home: them } : { away: them, home: us };
    void postLive(g.id, liveScoreText(teams, s), team.name);
  };
}

/** Send any waiting posts now, when the app comes back online, and whenever it's opened again. */
export function sendWaitingWhenOnline(): void {
  const tryNow = () => {
    if (waitingPosts().length && navigator.onLine !== false) void sendWaiting();
  };
  window.addEventListener('online', tryNow);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && tryNow());
  tryNow();
}
