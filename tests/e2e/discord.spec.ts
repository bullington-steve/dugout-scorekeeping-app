import { expect, test, type Page, type Route } from '@playwright/test';
import { makeBackup } from '../../src/store/backup.ts';
import { contrastProblems, tapTargetProblems, wordProblems } from '../helpers/checks.ts';
import { freshApp, key, startGame } from '../helpers/app.ts';

// Discord (Dec 20): Send Test, posts that wait for a signal, posts under the team's name, one live
// scoreboard message edited in place, and Post Lineup. Discord is faked: nothing is ever posted.

const HOOK = 'https://discord.com/api/webhooks/123456789/abcDEF-ghi';
test.use({ serviceWorkers: 'block' });

type Mode = 'ok' | 'offline' | 'bad' | 'gone';
interface Seen {
  calls: { method: string; url: string; body: string; type: string }[];
  mode: Mode;
  /** Answer edits of an existing message as deleted (Discord's code 10008). */
  editGone: boolean;
}

async function fakeDiscord(page: Page): Promise<Seen> {
  const seen: Seen = { calls: [], mode: 'ok', editGone: false };
  let n = 0;
  await page.route('https://discord.com/**', async (route: Route) => {
    const req = route.request();
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, PATCH', 'Access-Control-Allow-Headers': 'content-type' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    if (seen.mode === 'offline') return route.abort('internetdisconnected');
    seen.calls.push({ method: req.method(), url: req.url(), body: req.postData() ?? '', type: req.headers()['content-type'] ?? '' });
    if (seen.mode === 'bad') return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: JSON.stringify({ code: 10015, message: 'Unknown Webhook' }) });
    if (req.method() === 'PATCH' && seen.editGone) return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: JSON.stringify({ code: 10008, message: 'Unknown Message' }) });
    if (req.url().includes('wait=true') || req.method() === 'PATCH') return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ id: `m${++n}` }) });
    await route.fulfill({ status: 204, headers: cors });
  });
  return seen;
}

async function withLinks(page: Page, links: object): Promise<void> {
  await page.evaluate((l) => localStorage.setItem('scorekept:discord', JSON.stringify(l)), links);
  await page.reload();
}

async function openDiscordSettings(page: Page) {
  await page.getByRole('button', { name: 'Settings' }).click();
  const all = page.getByRole('dialog').getByRole('button', { name: 'All Settings' });
  if (await all.count()) await all.click();
  await page.getByRole('button', { name: /^Discord/ }).click();
  return page.getByRole('dialog', { name: 'Discord' });
}

/** The name a post went out under: from JSON, or a picture post's payload_json. */
function nameOf(call: Seen['calls'][number]): string | undefined {
  if (call.type.includes('json')) return (JSON.parse(call.body) as { username?: string }).username;
  return /"username":"([^"]+)"/.exec(call.body)?.[1];
}

test('Send Test posts one short message under the team’s name and says how it went', async ({ page }) => {
  const seen = await fakeDiscord(page);
  await freshApp(page);
  await key(page, 'Look Around with Sample Data').click();
  const d = await openDiscordSettings(page);
  const test = d.getByRole('button', { name: 'Send Test to Game Updates Channel' });
  // Not a webhook link: caught before anything is sent.
  await d.getByRole('textbox', { name: 'Game Updates Channel' }).fill('https://example.com/not-a-hook');
  await test.click();
  await expect(d.locator('.dc-test-status').nth(1)).toContainText('doesn’t look like a Discord webhook link');
  await d.getByRole('textbox', { name: 'Game Updates Channel' }).fill(HOOK);
  await test.click();
  await expect(d.locator('.dc-test-status').nth(1)).toHaveText('Posted. Look for it in the channel.');
  const body = JSON.parse(seen.calls[0]!.body) as { content: string; username: string; allowed_mentions: { parse: string[] } };
  expect(body.content).toBe('Test from Diamond Dogs. ScoreKept can post here.');
  expect(body.username).toBe('Diamond Dogs');
  expect(body.allowed_mentions.parse).toEqual([]);
  // A bad link and no signal, in plain words.
  seen.mode = 'bad';
  await test.click();
  await expect(d.locator('.dc-test-status').nth(1)).toContainText('didn’t recognize that link');
  seen.mode = 'offline';
  await test.click();
  await expect(d.locator('.dc-test-status').nth(1)).toHaveText('No signal. Try again when you’re connected.');
  // A test is never kept to send later.
  expect(await page.evaluate(() => localStorage.getItem('scorekept:discord-queue'))).toBeNull();
  expect(await tapTargetProblems(page)).toEqual([]);
  expect(await contrastProblems(page)).toEqual([]);
  expect(wordProblems(await d.innerText())).toEqual([]);
});

test('a recap posted with no signal waits on the device, shows in Settings, and goes when back online', async ({ page }) => {
  const seen = await fakeDiscord(page);
  await freshApp(page);
  await withLinks(page, { game: HOOK });
  await key(page, 'Look Around with Sample Data').click();
  await page.getByRole('tab', { name: 'Book' }).click();
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  const share = page.getByRole('dialog', { name: 'Share Recap' });
  seen.mode = 'offline';
  await share.getByRole('button', { name: 'Post to Discord' }).click();
  await expect(share.getByRole('status')).toHaveText('No signal. It’ll post when you’re back online.');
  const queued = await page.evaluate(() => JSON.parse(localStorage.getItem('scorekept:discord-queue') ?? '[]') as { kind: string }[]);
  expect(queued.map((w) => w.kind)).toEqual(['recap']);
  await share.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('tab', { name: 'Game' }).click();
  const d = await openDiscordSettings(page);
  await expect(d.locator('.dc-waiting-line')).toHaveText('1 post waiting to send');
  // Back online: it goes, picture and all, under the team's name.
  seen.mode = 'ok';
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(d.locator('.dc-waiting')).toBeHidden();
  expect(seen.calls).toHaveLength(1);
  expect(seen.calls[0]!.type).toContain('multipart/form-data');
  expect(nameOf(seen.calls[0]!)).toBe('Diamond Dogs');
  expect(await page.evaluate(() => localStorage.getItem('scorekept:discord-queue'))).toBeNull();
});

test('Send Now and Discard handle a waiting post; a bad link is never kept to retry', async ({ page }) => {
  const seen = await fakeDiscord(page);
  await freshApp(page);
  await withLinks(page, { game: HOOK });
  await key(page, 'Look Around with Sample Data').click();
  await page.getByRole('tab', { name: 'Book' }).click();
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  const share = page.getByRole('dialog', { name: 'Share Recap' });
  // A bad link: the error shows as before, and nothing waits.
  seen.mode = 'bad';
  await share.getByRole('button', { name: 'Post to Discord' }).click();
  await expect(share.getByRole('status')).toContainText('didn’t recognize that link');
  expect(await page.evaluate(() => localStorage.getItem('scorekept:discord-queue'))).toBeNull();
  // No signal twice: two wait; Discard drops them.
  seen.mode = 'offline';
  await share.getByRole('button', { name: 'Post to Discord' }).click();
  await expect(share.getByRole('status')).toContainText('No signal');
  await share.getByRole('button', { name: 'Post to Discord' }).click();
  await share.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('tab', { name: 'Game' }).click();
  const d = await openDiscordSettings(page);
  await expect(d.locator('.dc-waiting-line')).toHaveText('2 posts waiting to send');
  // Still no signal: Send Now keeps them.
  await d.getByRole('button', { name: 'Send Now' }).click();
  await expect(d.locator('.dc-waiting-line')).toContainText('2 posts waiting to send. Still no signal');
  await d.getByRole('button', { name: 'Discard' }).click();
  await expect(d.locator('.dc-waiting')).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem('scorekept:discord-queue'))).toBeNull();
});

test('Live Score: the first pitch posts one message, each half-inning edits it, and the final says Final', async ({ page }) => {
  const seen = await fakeDiscord(page);
  await freshApp(page);
  await withLinks(page, { game: HOOK, live: true });
  await startGame(page, { opponent: 'Horsetooth Hackers' });
  // Nothing before the first pitch.
  expect(seen.calls).toHaveLength(0);
  await key(page, 'Fly Out').click();
  await expect.poll(() => seen.calls.length).toBe(1);
  expect(seen.calls[0]!.method).toBe('POST');
  expect(seen.calls[0]!.url).toContain('wait=true');
  const first = JSON.parse(seen.calls[0]!.body) as { content: string; username: string };
  // A new team here is My Team; posts go out under its name.
  expect(first.username).toBe('My Team');
  expect(first.content).toContain('**My Team at Horsetooth Hackers**');
  expect(first.content).toMatch(/Top of the first: \S+ 0, \S+ 0/);
  expect(first.content).toContain('```');
  // More plays in the same half: no more posts.
  await key(page, 'Fly Out').click();
  await page.waitForTimeout(300);
  expect(seen.calls).toHaveLength(1);
  // The third out ends the half: the same message is edited, never a new post.
  await key(page, 'Fly Out').click();
  await expect.poll(() => seen.calls.length).toBe(2);
  expect(seen.calls[1]!.method).toBe('PATCH');
  expect(seen.calls[1]!.url).toBe(`${HOOK}/messages/m1`);
  expect((JSON.parse(seen.calls[1]!.body) as { content: string }).content).toContain('Bottom of the first');
  // The final edit says Final and the time.
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'End Game Now' }).click();
  await page.getByRole('dialog', { name: 'End Game Now?' }).getByRole('button', { name: 'End Game' }).click();
  await expect.poll(() => seen.calls.length).toBe(3);
  expect(seen.calls[2]!.method).toBe('PATCH');
  expect((JSON.parse(seen.calls[2]!.body) as { content: string }).content).toMatch(/Final, \d{1,2}:\d{2}/);
  // The message id and any waiting posts stay on this device, out of every backup.
  const data = await page.evaluate(() => ({ doc: localStorage.getItem('scorekept:data')!, live: localStorage.getItem('scorekept:discord-live') }));
  expect(data.live).toContain('m1');
  const backup = makeBackup(JSON.parse(data.doc), [], new Date()).text;
  expect(backup).not.toContain('m1');
  expect(backup).not.toContain('webhooks');
  expect(backup).not.toContain('discord-queue');
  expect(backup).not.toContain('discord-live');
});

test('Live Score: a deleted message is replaced with a fresh one, and the game carries on', async ({ page }) => {
  const seen = await fakeDiscord(page);
  await freshApp(page);
  await withLinks(page, { game: HOOK, live: true });
  await startGame(page);
  await key(page, 'Fly Out').click();
  await expect.poll(() => seen.calls.length).toBe(1);
  seen.editGone = true;
  for (let i = 0; i < 2; i++) await key(page, 'Fly Out').click();
  // The edit finds the message gone, so a fresh one is posted.
  await expect.poll(() => seen.calls.length).toBe(3);
  expect(seen.calls[1]!.method).toBe('PATCH');
  expect(seen.calls[2]!.method).toBe('POST');
  expect(seen.calls[2]!.url).toContain('wait=true');
  expect(await page.evaluate(() => localStorage.getItem('scorekept:discord-live'))).toContain('m2');
});

test('Live Score off (the default): no scoreboard message', async ({ page }) => {
  const seen = await fakeDiscord(page);
  await freshApp(page);
  await withLinks(page, { game: HOOK });
  await startGame(page);
  for (let i = 0; i < 3; i++) await key(page, 'Fly Out').click();
  await page.waitForTimeout(400);
  expect(seen.calls).toHaveLength(0);
  // The switch lives in Settings, Discord, off by default.
  const d = await openDiscordSettings(page);
  await expect(d.getByRole('switch', { name: 'Live Score' })).toHaveAttribute('aria-checked', 'false');
});

test('Post Lineup: the batting order with full names, #numbers, and positions, after one confirmation per game', async ({ page }) => {
  const seen = await fakeDiscord(page);
  await freshApp(page);
  await withLinks(page, { game: HOOK });
  await startGame(page, { opponent: 'Horsetooth Hackers' });
  await page.getByRole('button', { name: 'Lineups' }).click();
  const sheet = page.getByRole('dialog', { name: 'Lineups' });
  await sheet.getByRole('button', { name: 'Post Lineup' }).click();
  const ask = page.getByRole('dialog', { name: 'Post Lineup?' });
  await expect(ask).toContainText('full names');
  await ask.getByRole('button', { name: 'Post Lineup' }).click();
  await expect(sheet.getByRole('status')).toHaveText('Lineup posted to your game channel.');
  const body = JSON.parse(seen.calls[0]!.body) as { content: string; username: string };
  expect(body.username).toBe('My Team');
  const lines = body.content.split('\n');
  expect(lines[0]).toMatch(/^\*\*My Team lineup\*\* vs Horsetooth Hackers, /);
  expect(lines[1]).toMatch(/^1\. Player \d+( #\d+)?(, [A-Z0-9]{1,3})?$/);
  expect(lines.length).toBeGreaterThanOrEqual(10);
  // The second time for this game, no question.
  await sheet.getByRole('button', { name: 'Post Lineup' }).click();
  await expect.poll(() => seen.calls.length).toBe(2);
  await expect(page.getByRole('dialog', { name: 'Post Lineup?' })).toHaveCount(0);
});

test('Post Lineup is hidden with no Game Updates link', async ({ page }) => {
  await freshApp(page);
  await startGame(page);
  await page.getByRole('button', { name: 'Lineups' }).click();
  await expect(page.getByRole('dialog', { name: 'Lineups' }).getByRole('button', { name: 'Post Lineup' })).toBeHidden();
});

test('a rate limit from Discord (429) backs off and tries again', async ({ page }) => {
  let calls = 0;
  await page.route('https://discord.com/**', async (route: Route) => {
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, PATCH', 'Access-Control-Allow-Headers': 'content-type' };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    calls += 1;
    if (calls === 1) return route.fulfill({ status: 429, headers: cors, contentType: 'application/json', body: JSON.stringify({ retry_after: 0.3 }) });
    await route.fulfill({ status: 204, headers: cors });
  });
  await freshApp(page);
  await withLinks(page, { game: HOOK });
  await key(page, 'Look Around with Sample Data').click();
  const d = await openDiscordSettings(page);
  await d.getByRole('button', { name: 'Send Test to Game Updates Channel' }).click();
  await expect(d.locator('.dc-test-status').nth(1)).toHaveText('Posted. Look for it in the channel.');
  expect(calls).toBe(2);
});
