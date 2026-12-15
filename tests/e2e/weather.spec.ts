/*
 * Weather at First Pitch (Dec 14): ScoreKept explains once at the first real coin toss, asks iOS
 * only after Allow Location, never when location is already off, and never for the sample. The
 * weather is written in the Book's Scorekeeper section and on the Recap, never on the live board.
 */
import { test, expect, type Page, type BrowserContext } from '@playwright/test';
import { freshApp, key, startGame } from '../helpers/app.ts';
import { contrastProblems, tapTargetProblems } from '../helpers/checks.ts';

// Service workers off so Playwright's stand-in for Open-Meteo sees every request in WebKit too.
test.use({ serviceWorkers: 'block' });

const FIELD = { latitude: 40.5853, longitude: -105.0844 };

/** Count location asks and weather requests; answer Open-Meteo with a fixed 68° and clear sky. */
async function watch(page: Page, context: BrowserContext, opts: { permission?: 'granted' | 'denied' | 'prompt'; offline?: boolean } = {}) {
  if (opts.permission === 'granted') {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation(FIELD);
  }
  await page.addInitScript((perm) => {
    const w = window as unknown as { __asked: number };
    w.__asked = 0;
    const geo = navigator.geolocation;
    if (geo) {
      const real = geo.getCurrentPosition.bind(geo);
      geo.getCurrentPosition = (ok, err, o) => {
        w.__asked++;
        if (perm === 'denied') err?.({ code: 1, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3, message: 'denied' } as GeolocationPositionError);
        else real(ok, err, o);
      };
    }
    if (perm === 'denied' && navigator.permissions) {
      const q = navigator.permissions.query.bind(navigator.permissions);
      navigator.permissions.query = (d) => (d.name === 'geolocation' ? Promise.resolve({ state: 'denied' } as PermissionStatus) : q(d));
    }
  }, opts.permission ?? 'prompt');
  const seen = { requests: 0, urls: [] as string[] };
  await page.route('https://api.open-meteo.com/**', async (route) => {
    seen.requests++;
    seen.urls.push(route.request().url());
    if (opts.offline) return route.abort('internetdisconnected');
    await route.fulfill({
      status: 200,
      headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' },
      body: JSON.stringify({ current: { temperature_2m: 68.2, weather_code: 0, wind_speed_10m: 6.4 } }),
    });
  });
  return seen;
}

const asked = (page: Page) => page.evaluate(() => (window as unknown as { __asked?: number }).__asked ?? 0);

/** Every step of New Game up to the coin toss, then the toss, leaving any sheet open. */
async function toss(page: Page): Promise<void> {
  await key(page, 'New Game').click();
  const sheet = page.getByRole('dialog', { name: 'New Game' });
  const next = () => sheet.getByRole('button', { name: 'Next', exact: true }).click();
  const fillIns = sheet.getByRole('button', { name: 'Start With Ten Fill-In Players' });
  if (await fillIns.isVisible()) await fillIns.click();
  await next();
  await sheet.getByRole('button', { name: 'Auto-Fill' }).click();
  await next();
  await sheet.getByLabel('Opponent').fill('Oak Hollow Sluggers');
  const count = sheet.getByRole('switch', { name: 'Balls and Strikes', exact: true });
  if ((await count.getAttribute('aria-checked')) === 'true') await count.click();
  await next();
  await sheet.getByRole('button', { name: 'We’re Visitors (Bat First)' }).click();
}

const explain = (page: Page) => page.getByRole('dialog', { name: 'Weather for the Book' });

test('the sample season never asks for location or fetches weather', async ({ page, context }) => {
  const seen = await watch(page, context, { permission: 'granted' });
  await freshApp(page, { weather: 'ask' });
  await key(page, 'Look Around with Sample Data').click();
  await page.getByRole('tab', { name: 'Book' }).click();
  await page.getByRole('tab', { name: 'Game' }).click();
  await page.waitForTimeout(800);
  await expect(explain(page)).toHaveCount(0);
  expect(await asked(page)).toBe(0);
  expect(seen.requests).toBe(0);
});

test('the first real coin toss explains once; nothing asks before Allow Location; Not Now asks nothing', async ({ page, context }) => {
  const seen = await watch(page, context, { permission: 'granted' });
  await freshApp(page, { weather: 'ask' });
  await toss(page);
  const sheet = explain(page);
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText('rounds that to about a kilometer, and sends only that to Open-Meteo');
  await expect(sheet).toContainText('Change it anytime in Settings, Book.');
  // Nothing has asked yet.
  expect(await asked(page)).toBe(0);
  expect(seen.requests).toBe(0);
  // The sheet passes contrast and the 44-point taps.
  expect(await contrastProblems(page)).toEqual([]);
  expect(await tapTargetProblems(page)).toEqual([]);
  await sheet.getByRole('button', { name: 'Not Now' }).click();
  await expect(sheet).toHaveCount(0);
  await key(page, 'Single').click();
  await page.waitForTimeout(800);
  expect(await asked(page)).toBe(0);
  expect(seen.requests).toBe(0);
  // Saved as off: the next game doesn't explain again.
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('scorekept:data')!).prefs.weather)).toBe('off');
});

test('Allow Location writes the weather in the Book and on the Recap, never on the board', async ({ page, context }) => {
  const seen = await watch(page, context, { permission: 'granted' });
  await freshApp(page, { weather: 'ask' });
  await toss(page);
  await explain(page).getByRole('button', { name: 'Allow Location' }).click();
  await expect(explain(page)).toHaveCount(0);
  await expect.poll(() => seen.requests).toBe(1);
  // About a kilometer: two decimals, never the exact spot.
  expect(seen.urls[0]).toContain('latitude=40.59');
  expect(seen.urls[0]).toContain('longitude=-105.08');
  expect(seen.urls[0]).not.toContain('40.5853');
  await expect(page.locator('.gm-board')).not.toContainText('68°');
  await page.getByRole('tab', { name: 'Book' }).click();
  const line = page.locator('.bk-weather');
  await expect(line).toHaveText('Weather 68° · Clear · Wind 6 mph');
  await expect(line.locator('.bk-hand')).toHaveText('68° · Clear · Wind 6 mph');
  const size = await line.evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  expect(size).toBeGreaterThanOrEqual(12);
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  const share = page.getByRole('dialog', { name: 'Share Recap' });
  await expect(share.getByRole('img')).toHaveAttribute('alt', /Weather at first pitch: 68° Clear\.$/);
  await share.getByText('The Text').click();
  await expect(share.locator('.sr-text')).toContainText('· 68° Clear');
});

test('with location already off for ScoreKept, no location call is made', async ({ page, context }) => {
  const seen = await watch(page, context, { permission: 'denied' });
  await freshApp(page, { weather: 'on' });
  await startGame(page);
  await page.waitForTimeout(800);
  expect(await asked(page)).toBe(0);
  expect(seen.requests).toBe(0);
  await page.getByRole('tab', { name: 'Book' }).click();
  await expect(page.locator('.bk-weather')).toHaveCount(0);
});

test('offline or with no weather, the Book and the Recap show no weather and no empty label', async ({ page, context }) => {
  const seen = await watch(page, context, { permission: 'granted', offline: true });
  await freshApp(page, { weather: 'on' });
  await startGame(page);
  await expect.poll(() => seen.requests).toBeGreaterThanOrEqual(1);
  await page.getByRole('tab', { name: 'Book' }).click();
  await expect(page.locator('.bk-weather')).toHaveCount(0);
  await expect(page.locator('.bk-times')).not.toContainText('Weather');
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  const share = page.getByRole('dialog', { name: 'Share Recap' });
  await expect(share.getByRole('img')).not.toHaveAttribute('alt', /Weather/);
  await share.getByText('The Text').click();
  await expect(share.locator('.sr-text')).not.toContainText('°');
});

test('Settings, Book: Weather at First Pitch, its note, and iOS saying no', async ({ page, context }) => {
  await watch(page, context, { permission: 'denied' });
  await freshApp(page, { weather: 'on' });
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  const all = page.getByRole('button', { name: 'All Settings' });
  if (await all.isVisible()) await all.click();
  const sheet = page.getByRole('dialog', { name: 'Settings' });
  const sw = sheet.getByRole('switch', { name: 'Weather at First Pitch' });
  await expect(sw).toBeVisible();
  // iOS already says no: the switch shows off and says where to turn location on.
  await expect(sw).toHaveAttribute('aria-checked', 'false');
  await expect(sheet).toContainText('Location is off for ScoreKept. Turn it on in Settings, Privacy & Security, Location Services.');
  expect((await sw.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await contrastProblems(page)).toEqual([]);
  expect(await tapTargetProblems(page)).toEqual([]);
});

test('Settings, Book: turning the switch on with location allowed saves on', async ({ page, context }) => {
  await watch(page, context, { permission: 'granted' });
  await freshApp(page, { weather: 'off' });
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  const all = page.getByRole('button', { name: 'All Settings' });
  if (await all.isVisible()) await all.click();
  const sheet = page.getByRole('dialog', { name: 'Settings' });
  const sw = sheet.getByRole('switch', { name: 'Weather at First Pitch' });
  await expect(sw).toHaveAttribute('aria-checked', 'false');
  await expect(sheet).toContainText('Writes the weather at first pitch in the Book and on the Recap picture.');
  await sw.click();
  await expect(sw).toHaveAttribute('aria-checked', 'true');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('scorekept:data')!).prefs.weather)).toBe('on');
});
