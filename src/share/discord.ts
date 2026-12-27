/*
 * Discord (SPEC §15): two webhook links, one for the Who's In? poll and one
 * for game updates. They're kept on this device only, in their own key, so a
 * backup can never carry them. Posting goes straight from the iPhone to
 * Discord; nothing passes through anyone else.
 *
 * Dec 20 (the Discord order): every post goes out under the team's name; a
 * post that fails for lack of signal waits on this device and is sent when
 * the app is back online or opened again, oldest first (a bad link or a
 * refusal is never retried); Live Score keeps one scoreboard message per game
 * and edits it each half-inning. The waiting posts and the live message ids
 * are device-only too, never in a backup. Poll votes are never read back:
 * that would need a server.
 */
const KEY = 'scorekept:discord';
export const QUEUE_KEY = 'scorekept:discord-queue';
export const LIVE_KEY = 'scorekept:discord-live';

export interface DiscordLinks {
  polls?: string;
  game?: string;
  /** Live Score: one scoreboard message in Game Updates, edited each half-inning (off by default). */
  live?: boolean;
}

export function discordLinks(): DiscordLinks {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as DiscordLinks;
  } catch {
    return {};
  }
}

export function saveDiscordLinks(l: DiscordLinks): void {
  try {
    const clean: DiscordLinks = {};
    if (l.polls?.trim()) clean.polls = l.polls.trim();
    if (l.game?.trim()) clean.game = l.game.trim();
    if (l.live) clean.live = true;
    localStorage.setItem(KEY, JSON.stringify(clean));
  } catch {
    // Storage unavailable: nothing to keep.
  }
}

/** A Discord webhook link, as Discord's channel settings give it. */
export function isWebhook(url: string): boolean {
  return /^https:\/\/(canary\.|ptb\.)?(discord|discordapp)\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(url.trim());
}

export type FailKind = 'bad-link' | 'refused' | 'offline';
export type PostResult = { ok: true; id?: string } | { ok: false; why: string; kind: FailKind };

export const WHY: Record<FailKind, string> = {
  'bad-link': 'Discord didn’t recognize that link. Copy it again from the channel’s Integrations, Webhooks.',
  refused: 'Discord said no. Try again in a minute.',
  offline: 'No signal. It’ll post when you’re back online.',
};

/** The name a post goes out under: the team's, or ScoreKept. Discord refuses a few words in names. */
export function postName(team: string | undefined): string {
  const name = (team ?? '').trim().slice(0, 80);
  return !name || /discord|clyde/i.test(name) || /^(everyone|here)$/i.test(name) ? 'ScoreKept' : name;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface Sent {
  result: PostResult;
  status: number;
  data?: { id?: string; code?: number; retry_after?: number };
}

/** One request to a webhook, backing off and trying again on Discord's rate limit (429). */
async function send(url: string, method: 'POST' | 'PATCH', body: BodyInit, json: boolean): Promise<Sent> {
  for (let attempt = 0; ; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, { method, body, ...(json ? { headers: { 'Content-Type': 'application/json' } } : {}) });
    } catch {
      return { result: { ok: false, why: WHY.offline, kind: 'offline' }, status: 0 };
    }
    let data: Sent['data'];
    try {
      data = (await res.json()) as Sent['data'];
    } catch {
      data = undefined;
    }
    if (res.status === 429 && attempt < 2) {
      const after = Number(data?.retry_after ?? res.headers.get('Retry-After') ?? 1);
      await wait(Math.min(10_000, Math.max(250, after * 1000)));
      continue;
    }
    if (res.ok) return { result: { ok: true, id: data?.id }, status: res.status, data };
    // A deleted message (10008) isn't a bad link; the caller posts a fresh one.
    if ((res.status === 404 || res.status === 401) && data?.code !== 10008) return { result: { ok: false, why: WHY['bad-link'], kind: 'bad-link' }, status: res.status, data };
    return { result: { ok: false, why: `Discord said no (${res.status}). Try again in a minute.`, kind: 'refused' }, status: res.status, data };
  }
}

function payload(content: string, name: string, extra: object = {}): string {
  return JSON.stringify({ content, username: postName(name), allowed_mentions: { parse: [] }, ...extra });
}

async function postJson(url: string, body: string): Promise<PostResult> {
  return (await send(url, 'POST', body, true)).result;
}

async function postForm(url: string, body: string, png: Blob, fileName: string): Promise<PostResult> {
  const form = new FormData();
  form.append('payload_json', body);
  form.append('files[0]', png, fileName);
  return (await send(url, 'POST', form, false)).result;
}

/** Send Test: one short message, "Test from Diamond Dogs. ScoreKept can post here." Never queued. */
export function postTest(url: string, team: string | undefined): Promise<PostResult> {
  return postJson(url, payload(`Test from ${postName(team)}. ScoreKept can post here.`, team ?? ''));
}

// ---- Waiting posts ---------------------------------------------------------------------------

export interface Waiting {
  id: string;
  kind: 'recap' | 'poll' | 'lineup' | 'live';
  target: 'polls' | 'game';
  body: string;
  /** A recap's picture, as a data URL. Dropped if the device can't hold it (the text still goes). */
  png?: string;
  fileName?: string;
  /** For a live score: the game, so only the latest update waits. */
  gameId?: string;
  at: number;
}

export function waitingPosts(): Waiting[] {
  try {
    const list = JSON.parse(localStorage.getItem(QUEUE_KEY) ?? '[]') as Waiting[];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function saveWaiting(list: Waiting[]): void {
  try {
    if (list.length) localStorage.setItem(QUEUE_KEY, JSON.stringify(list));
    else localStorage.removeItem(QUEUE_KEY);
  } catch {
    // Too big to keep with its picture: keep the words.
    try {
      localStorage.setItem(QUEUE_KEY, JSON.stringify(list.map(({ png: _png, ...w }) => w)));
    } catch {
      // Storage unavailable: nothing more to do.
    }
  }
  for (const fn of listeners) fn();
}

const listeners = new Set<() => void>();
/** Called whenever the waiting posts change (Settings, Discord shows the count). */
export function onWaitingChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function enqueue(w: Omit<Waiting, 'id' | 'at'>, now = Date.now()): void {
  // A waiting live score keeps only the latest update for its game.
  const list = waitingPosts().filter((x) => !(w.kind === 'live' && x.kind === 'live' && x.gameId === w.gameId));
  list.push({ ...w, id: `${now}-${Math.random().toString(36).slice(2, 8)}`, at: now });
  saveWaiting(list);
}

export function discardWaiting(): void {
  saveWaiting([]);
}

/** A waiting picture back to a file. Decoded here: the security policy keeps fetch to Discord and the weather. */
function dataUrlBlob(url: string): Blob {
  const [head, b64 = ''] = url.split(',');
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: /data:([^;]+)/.exec(head ?? '')?.[1] ?? 'image/png' });
}

/** Send one post now. Lack of signal keeps it waiting; anything else is final. */
async function deliver(w: Omit<Waiting, 'id' | 'at'>): Promise<PostResult> {
  const links = discordLinks();
  const url = w.target === 'polls' ? links.polls : links.game;
  if (!url) return { ok: false, why: 'No Discord link for this channel. Add one in Settings, Discord.', kind: 'bad-link' };
  if (w.kind === 'live') return deliverLive(url, w.gameId ?? '', w.body);
  if (w.png) return postForm(url, w.body, dataUrlBlob(w.png), w.fileName ?? 'scorekept.png');
  return postJson(url, w.body);
}

/** Post, or keep it waiting on this device when there's no signal. */
async function postOrKeep(w: Omit<Waiting, 'id' | 'at'>): Promise<PostResult> {
  const res = await deliver(w);
  if (!res.ok && res.kind === 'offline') enqueue(w);
  return res;
}

let sending = false;
/** Try the waiting posts, oldest first. Stops at the first one that still can't reach Discord. */
export async function sendWaiting(): Promise<{ sent: number; left: number }> {
  if (sending) return { sent: 0, left: waitingPosts().length };
  sending = true;
  let sent = 0;
  try {
    for (const w of waitingPosts()) {
      const res = await deliver(w);
      if (!res.ok && res.kind === 'offline') break;
      // Sent, or refused for good (a bad link or a refusal isn't retried): either way it's done.
      saveWaiting(waitingPosts().filter((x) => x.id !== w.id));
      if (res.ok) sent += 1;
    }
  } finally {
    sending = false;
  }
  return { sent, left: waitingPosts().length };
}

// ---- The posts ---------------------------------------------------------------------------------

export function postText(target: 'polls' | 'game', content: string, team: string | undefined, kind: Waiting['kind'] = 'recap'): Promise<PostResult> {
  return postOrKeep({ kind, target, body: payload(content, team ?? '') });
}

/** A picture with text, as one message (the recap). */
export async function postPicture(content: string, png: Blob, fileName: string, team: string | undefined): Promise<PostResult> {
  const body = payload(content, team ?? '');
  const links = discordLinks();
  if (!links.game) return { ok: false, why: 'No Discord link for Game Updates. Add one in Settings, Discord.', kind: 'bad-link' };
  const res = await postForm(links.game, body, png, fileName);
  if (!res.ok && res.kind === 'offline') enqueue({ kind: 'recap', target: 'game', body, png: await blobUrl(png), fileName });
  return res;
}

function blobUrl(b: Blob): Promise<string> {
  return new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => resolve('');
    r.readAsDataURL(b);
  });
}

/**
 * A real Discord poll: "Who's in? Sat, Nov 14 at 6:30 PM vs Harbor City
 * Anchors", In or Out, open until game time (at least an hour). Votes can't
 * be read back into the app.
 */
export function postPoll(question: string, closesAt: number, team: string | undefined, now = Date.now()): Promise<PostResult> {
  const hours = Math.min(768, Math.max(1, Math.ceil((closesAt - now) / 3_600_000)));
  const poll = {
    question: { text: question.slice(0, 300) },
    answers: [{ poll_media: { text: 'In', emoji: { name: '✅' } } }, { poll_media: { text: 'Out', emoji: { name: '❌' } } }],
    duration: hours,
    allow_multiselect: false,
  };
  return postOrKeep({ kind: 'poll', target: 'polls', body: JSON.stringify({ username: postName(team), poll }) });
}

// ---- Live Score: one message per game, edited in place -------------------------------------------

function liveIds(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(LIVE_KEY) ?? '{}') as Record<string, string>;
  } catch {
    return {};
  }
}

function saveLiveId(gameId: string, id: string): void {
  try {
    const all = liveIds();
    delete all[gameId];
    // Keep the last twenty games' messages.
    const kept = Object.entries(all).slice(-19);
    localStorage.setItem(LIVE_KEY, JSON.stringify(Object.fromEntries([...kept, [gameId, id]])));
  } catch {
    // Storage unavailable: the next update posts a fresh message.
  }
}

async function deliverLive(url: string, gameId: string, body: string): Promise<PostResult> {
  const id = liveIds()[gameId];
  if (id) {
    const edit = await send(`${url}/messages/${id}`, 'PATCH', body, true);
    // Edited, or failed for a reason other than the message being gone.
    if (edit.result.ok || !(edit.status === 404 && edit.data?.code === 10008)) return edit.result;
  }
  // The first pitch, or the message was deleted: post a fresh one and keep its id.
  const sent = await send(`${url}?wait=true`, 'POST', body, true);
  if (sent.result.ok && sent.data?.id) saveLiveId(gameId, sent.data.id);
  return sent.result;
}

/** This game already has a scoreboard message (or one waiting to go). */
export function hasLiveMessage(gameId: string): boolean {
  return !!liveIds()[gameId] || waitingPosts().some((w) => w.kind === 'live' && w.gameId === gameId);
}

/** Post or edit the game's scoreboard message in Game Updates. */
export function postLive(gameId: string, content: string, team: string | undefined): Promise<PostResult> {
  return postOrKeep({ kind: 'live', target: 'game', gameId, body: payload(content, team ?? '') });
}

/** Polls already posted, by schedule entry (device only). */
export function pollPosted(id: string): boolean {
  try {
    return (JSON.parse(localStorage.getItem('scorekept:polls') ?? '[]') as string[]).includes(id);
  } catch {
    return false;
  }
}

export function markPollPosted(id: string): void {
  try {
    const list = JSON.parse(localStorage.getItem('scorekept:polls') ?? '[]') as string[];
    localStorage.setItem('scorekept:polls', JSON.stringify([...new Set([...list, id])].slice(-50)));
  } catch {
    // Only a convenience.
  }
}
