/*
 * Never inside another site's frame (Dec 15, hardening): a framed ScoreKept tries to
 * take the whole window and, when it can't, shows one line and a link and starts
 * nothing: no tab bar, no saved-data read. Opened normally, it starts as before.
 * Must fail: with the `import './frame-guard.ts'` line taken out of src/main.ts, the
 * framed tests below fail (the tab bar draws in the frame and saved data is read).
 */
import { expect, test, type Page } from '@playwright/test';
import { freshApp } from '../helpers/app.ts';

test.use({ serviceWorkers: 'block' });

const APP = 'http://localhost:4173/';
// Another origin on this machine, so the frame is cross-origin.
const FRAMER = 'http://127.0.0.1:4173/__framer.html';

/** A page on another site that frames `src`, with the given sandbox (or none). */
async function framer(page: Page, src: string, sandbox: string | null) {
  // Chromium treats a page made by the test as public and won't let it frame this machine
  // without the local-network permission (WebKit has no such check).
  if (page.context().browser()?.browserType().name() === 'chromium') await page.context().grantPermissions(['local-network-access']);
  await page.route(FRAMER, (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><title>Framer</title><iframe id="f" src="${src}" ${sandbox === null ? '' : `sandbox="${sandbox}"`} style="width:390px;height:700px"></iframe>`,
    }),
  );
  // Count every saved-data read inside the frame, from its first script on.
  await page.addInitScript(() => {
    if (window.top === window.self) return;
    const w = window as unknown as { __reads: number };
    w.__reads = 0;
    const get = Storage.prototype.getItem;
    Storage.prototype.getItem = function (this: Storage, k: string) {
      w.__reads++;
      return get.call(this, k);
    };
  });
  await page.goto(FRAMER);
}

for (const [path, name] of [
  ['', 'the app'],
  ['sounds.html', 'the sound library'],
] as const) {
  test(`${name} in a frame that can't be escaped shows one line and a link, and starts nothing`, async ({ page }) => {
    await framer(page, APP + path, 'allow-scripts allow-same-origin');
    const f = page.frameLocator('#f');
    await expect(f.getByText('ScoreKept opens only on its own page.')).toBeVisible();
    const link = f.getByRole('link', { name: 'Open ScoreKept' });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('target', '_blank');
    expect(await link.getAttribute('href')).toBe(APP + path);
    await expect(f.getByRole('navigation')).toHaveCount(0);
    await expect(f.locator('.og-row')).toHaveCount(0);
    const frame = page.frame({ url: (u) => u.href.startsWith(APP) })!;
    expect(await frame.evaluate(() => (window as unknown as { __reads: number }).__reads)).toBe(0);
    // The framing page stays where it was: the sandbox kept the app from taking the window.
    expect(page.url()).toBe(FRAMER);
  });
}

test('the app framed by another site never runs inside the frame', async ({ page }) => {
  await framer(page, APP, null);
  // Either the app took the whole window, or the frame shows the line; never the app in a frame.
  await expect
    .poll(async () => {
      if (page.url().startsWith(APP)) return 'took the window';
      const f = page.frame({ url: (u) => u.href.startsWith(APP) });
      if (!f) return 'loading';
      if (await f.locator('nav').count()) return 'app in frame';
      return (await f.getByText('ScoreKept opens only on its own page.').count()) ? 'refused' : 'loading';
    })
    .toMatch(/took the window|refused/);
});

test('opened normally, the app starts as before', async ({ page }) => {
  await freshApp(page);
  await expect(page.getByRole('navigation').first()).toBeVisible();
  await expect(page.getByText('ScoreKept opens only on its own page.')).toHaveCount(0);
});
