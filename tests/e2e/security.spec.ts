/*
 * Hardening before strangers (Dec 11): the Content Security Policy is on every page and
 * nothing the app does trips it, and a backup from someone else can only ever show text.
 */
import { expect, test, type Page } from '@playwright/test';
import { makeBackup } from '../../src/store/backup.ts';
import type { AppData } from '../../src/store/model.ts';
import { freshApp, key, restoreFile } from '../helpers/app.ts';

// Requests to outside hosts are watched below; the offline copy would hide them from WebKit (LESSONS 73).
test.use({ serviceWorkers: 'block' });

/** Every policy violation and console complaint about the policy, from the first script on. */
async function watchPolicy(page: Page): Promise<string[]> {
  const seen: string[] = [];
  page.on('console', (m) => {
    if (/Content Security Policy|Refused to/i.test(m.text())) seen.push(`console: ${m.text()}`);
  });
  await page.exposeFunction('__cspSeen', (s: string) => seen.push(s));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) => {
      (window as unknown as { __cspSeen: (s: string) => void }).__cspSeen(`${e.violatedDirective} blocked ${e.blockedURI}`);
    });
  });
  return seen;
}

const closeAll = async (page: Page) => {
  const c = page.getByRole('button', { name: 'Close', exact: true });
  for (let i = 0; i < 6 && (await c.count()); i++) await c.last().click();
};
const tab = (page: Page, n: string) => page.getByRole('tab', { name: n, exact: true }).click();

test('the policy tag is on both pages, as written', async ({ request }) => {
  for (const path of ['./', './sounds.html']) {
    const html = await (await request.get(path)).text();
    const tag = /<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html);
    expect(tag, `${path} has no Content Security Policy`).not.toBeNull();
    const policy = tag![1]!;
    for (const part of ["default-src 'self'", "script-src 'self'", "style-src 'self';", "object-src 'none'", "base-uri 'self'", "form-action 'none'"]) expect(policy).toContain(part);
    expect(policy).not.toContain('unsafe-inline');
    expect(policy).not.toContain('unsafe-eval');
    expect(policy).not.toContain('*');
  }
});

test('every tab and the main sheets load with no policy errors', async ({ page }) => {
  test.setTimeout(120_000);
  const seen = await watchPolicy(page);
  await freshApp(page, { welcome: true });
  await page.getByRole('button', { name: 'PLAY BALL!' }).click();
  await page.getByRole('button', { name: 'Set Up My Team' }).click();
  await closeAll(page);
  await freshApp(page);
  await key(page, 'Look Around with Sample Data').click();
  await expect(page.getByRole('region', { name: 'Scoreboard' })).toBeVisible();
  await page.getByRole('button', { name: 'Organ', exact: true }).click();
  await closeAll(page);
  await key(page, 'Defense').click();
  await closeAll(page);
  await key(page, 'Lineups').click();
  await closeAll(page);
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'All Settings' }).click();
  await closeAll(page);
  await tab(page, 'Book');
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  const share = page.getByRole('dialog', { name: 'Share Recap' });
  await expect.poll(() => share.getByRole('img').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(1080);
  await share.getByRole('button', { name: 'Scorecard' }).click();
  await expect(share.getByRole('img')).toHaveAttribute('alt', /^Scorecard picture/);
  await closeAll(page);
  await tab(page, 'Stats');
  for (const s of ['Overview', 'Batting', 'Charts', 'Lineups', 'Innings']) await page.getByRole('group', { name: 'Stats Sections' }).getByRole('button', { name: s, exact: true }).click();
  await tab(page, 'Scout');
  await tab(page, 'Team');
  for (const n of [/^Depth Chart/, /^Dues/]) {
    await page.getByRole('button', { name: n }).click();
    await closeAll(page);
  }
  await page.getByRole('button', { name: /^Jess Kowalczyk/ }).click();
  await expect(page.locator('.pc-headline').first()).toBeVisible();
  await closeAll(page);
  await page.goto('./sounds.html');
  await expect(page.locator('#sounds')).not.toBeEmpty();
  expect(seen).toEqual([]);
});

test('the policy bites: a script or an outside picture the app didn’t ship is refused', async ({ page }) => {
  const seen = await watchPolicy(page);
  await freshApp(page);
  await page.evaluate(() => {
    const s = document.createElement('script');
    s.textContent = 'window.__ran = true';
    document.body.append(s);
    const img = document.createElement('img');
    img.src = 'https://example.com/pixel.png';
    document.body.append(img);
  });
  await expect.poll(() => seen.length).toBeGreaterThanOrEqual(2);
  expect(await page.evaluate(() => (window as unknown as { __ran?: boolean }).__ran)).toBeUndefined();
});

// Made-up names with markup in them: shown as typed, never run.
const IMG = '<img src=x onerror="window.__pwned=1">';
const SCRIPT = '"><script>window.__pwned=2</script>';

test('a backup with markup in its names shows it as text everywhere and runs nothing', async ({ page }) => {
  test.setTimeout(120_000);
  const dialogs: string[] = [];
  const outside: string[] = [];
  page.on('dialog', (d) => {
    dialogs.push(d.message());
    void d.dismiss();
  });
  page.on('request', (r) => {
    if (!r.url().startsWith('http://localhost') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) outside.push(r.url());
  });
  await freshApp(page);
  await key(page, 'Look Around with Sample Data').click();
  await expect(page.getByRole('region', { name: 'Scoreboard' })).toBeVisible();
  const data = JSON.parse((await page.evaluate(() => localStorage.getItem('scorekept:data')))!) as AppData;
  const team = data.teams.find((t) => t.id === data.activeTeamId)!;
  team.name = `Dogs ${IMG}`;
  team.players.forEach((p, n) => {
    p.name = `${p.name} ${n % 2 ? IMG : SCRIPT}`;
    // A photo pointing off the device: the policy keeps it from loading.
    if (n === 0) p.photo = 'https://example.com/tracker.png';
  });
  for (const o of team.opponents) o.name = `${o.name} ${SCRIPT}`;
  for (const g of team.games) {
    g.opponent = `${g.opponent} ${IMG}`;
    g.park = `Field ${SCRIPT}`;
    g.scorer = `Scorer ${IMG}`;
  }
  for (const s of team.schedule) {
    s.opponent = `${s.opponent} ${IMG}`;
    s.park = `Field ${SCRIPT}`;
  }
  for (const s of team.seasons) s.name = `${s.name} ${IMG}`;
  data.scorerName = `Scorer ${SCRIPT}`;
  data.parks = data.parks.map((p) => `${p} ${IMG}`);

  await freshApp(page);
  await key(page, 'Restore from Backup').click();
  await restoreFile(page, 'scorekept-backup-2026-12-11.json', makeBackup(data, [], new Date()).text);
  await closeAll(page);

  const literal = async (where: string) => {
    expect(await page.evaluate(() => (window as unknown as { __pwned?: number }).__pwned), where).toBeUndefined();
    expect(await page.locator('#app img[src="x"], #app script').count(), where).toBe(0);
    expect(await page.evaluate(() => document.body.innerText), where).toMatch(/<img src=x onerror|"><script>/);
  };
  await expect(page.getByRole('region', { name: 'Scoreboard' })).toBeVisible();
  await literal('Game board');
  await tab(page, 'Book');
  await literal('Book');
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  const share = page.getByRole('dialog', { name: 'Share Recap' });
  await expect.poll(() => share.getByRole('img').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(1080);
  await share.getByText('The Text').click();
  await expect(share.locator('.sr-text')).toContainText('<img src=x onerror');
  await literal('Recap');
  await closeAll(page);
  await tab(page, 'Stats');
  await literal('Stats');
  await tab(page, 'Scout');
  await literal('Scout');
  await tab(page, 'Team');
  await literal('Team');
  await page.getByRole('button', { name: /^Jess Kowalczyk/ }).click();
  await expect(page.locator('.pc-headline').first()).toBeVisible();
  await literal('Player card');
  expect(dialogs).toEqual([]);
  expect(outside).toEqual([]);
});

test('a file that isn’t a backup gets the plain message (the size limit: tests/unit/store/backup.test.ts)', async ({ page }) => {
  await freshApp(page);
  await key(page, 'Restore from Backup').click();
  const message = page.getByText('That file isn’t a ScoreKept backup. Pick one named scorekept-backup with a date.');
  await page.locator('#restore-file').setInputFiles({ name: 'notes.json', mimeType: 'application/json', buffer: Buffer.from('<html><script>alert(1)</script></html>') });
  await expect(message).toBeVisible();
  await page.locator('#restore-file').setInputFiles({ name: 'other.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":"world"}') });
  await expect(message).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Replace Everything?' })).toHaveCount(0);
});
