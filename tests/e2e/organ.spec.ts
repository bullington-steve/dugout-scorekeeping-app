import { expect, test, type Page } from '@playwright/test';
import { contrastProblems, sideScroll, tapTargetProblems, wordProblems } from '../helpers/checks.ts';
import { freshApp, key, startGame, testStyle } from '../helpers/app.ts';

// The Organ without the wheel (Dec 17): the board green, cream tiles, menus as rows, a tap plays,
// a mini player that opens Now Playing (the amber screen).

async function sample(page: Page): Promise<void> {
  await freshApp(page);
  await key(page, 'Look Around with Sample Data').click();
  await expect(page.getByRole('region', { name: 'Scoreboard' })).toBeVisible();
}

async function openOrgan(page: Page) {
  await page.getByRole('button', { name: 'Organ', exact: true }).click();
  const organ = page.getByRole('dialog', { name: 'Organ' });
  await expect(organ.locator('.om')).toBeVisible();
  // Let the sheet finish sliding in, so a tap lands where it's aimed.
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => Number.isFinite(Number(a.effect?.getComputedTiming().endTime))).map((a) => a.finished.catch(() => null))));
  return organ;
}

test('one tap on a tune plays it, a second tap stops it, and Back returns to the menus', async ({ page }) => {
  await sample(page);
  const organ = await openOrgan(page);
  // Menus are buttons with their tune counts for VoiceOver.
  await organ.getByRole('button', { name: /^Between Innings, \d+ tunes$/ }).click();
  await expect(organ.getByRole('heading', { name: 'Between Innings' })).toBeVisible();
  const tune = organ.getByRole('button', { name: /^Take Me Out to the Ball Game, / });
  await expect(tune).toHaveAttribute('aria-pressed', 'false');
  await tune.click();
  await expect(tune).toHaveAttribute('aria-pressed', 'true');
  await expect(organ.locator('.om-mini-name')).toHaveText('Take Me Out to the Ball Game');
  await tune.click();
  await expect(tune).toHaveAttribute('aria-pressed', 'false');
  await organ.getByRole('button', { name: /Organ$/ }).click();
  await expect(organ.getByRole('button', { name: /^Rally, \d+ tunes$/ })).toBeVisible();
});

test('the quick tiles play in one tap: Charge!, the Stretch, and the batter’s walk-up', async ({ page }) => {
  await sample(page);
  const organ = await openOrgan(page);
  await organ.getByRole('button', { name: 'Charge!', exact: true }).click();
  await expect(organ.locator('.om-mini-name')).toHaveText('Charge!');
  await organ.getByRole('button', { name: 'Stretch: Take Me Out to the Ball Game' }).click();
  await expect(organ.locator('.om-mini-name')).toHaveText('Take Me Out to the Ball Game');
  const walk = organ.getByRole('button', { name: /^Walk-Up: #\d+ / });
  await walk.click();
  await expect(organ.locator('.om-mini-name')).toHaveText(/^Walk-Up · #\d+ /);
});

test('the mini player opens Now Playing: the name, a progress bar with time left, Back, Pause, Next, and Up Next', async ({ page }) => {
  await sample(page);
  const organ = await openOrgan(page);
  // Nothing played yet: the mini player says so, its keys dimmed with a reason.
  await expect(organ.locator('.om-mini-name')).toHaveText('Not Playing');
  await expect(organ.locator('.om-mini').getByRole('button', { name: 'Play', exact: true })).toHaveAttribute('aria-disabled', 'true');
  await expect(organ.locator('.om-mini').getByRole('button', { name: 'Play', exact: true })).toHaveAttribute('aria-description', /^Dimmed: /);
  await organ.getByRole('button', { name: /^Rally, / }).click();
  await organ.getByRole('button', { name: /^Funiculì, Funiculà, / }).click();
  await organ.getByRole('button', { name: /^Now Playing: Funiculì, Funiculà, \d+:\d\d left$/ }).click();
  const now = page.getByRole('dialog', { name: 'Now Playing' });
  await expect(now.locator('.om-now-name')).toHaveText('Funiculì, Funiculà');
  const bar = now.getByRole('progressbar');
  await expect(bar).toHaveAttribute('aria-valuetext', /^\d+:\d\d left$/);
  for (const name of ['Back', 'Pause', 'Next']) await expect(now.getByRole('button', { name, exact: true })).toBeVisible();
  await expect(now.locator('.om-upnext-v')).toHaveText('Here We Go');
  await expect(now.locator('.om-times span').last()).toHaveText(/^−\d+:\d\d$/);
  // No scrubbing: the bar is a progress bar, not a slider.
  await expect(now.getByRole('slider')).toHaveCount(0);
  await now.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(now.locator('.om-now-name')).toHaveText('Here We Go');
  await now.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect(now.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  await now.getByRole('button', { name: 'Close' }).click();
  await expect(organ.locator('.om-mini-name')).toHaveText('Not Playing');
});

test('the Stretch: due in the middle of the inning two before the last, and once it plays it’s marked played (never twice)', async ({ page }) => {
  await sample(page);
  const organ = await openOrgan(page);
  await organ.getByRole('button', { name: 'Charge!', exact: true }).click();
  await organ.getByRole('button', { name: /^Now Playing: / }).click();
  const now = page.getByRole('dialog', { name: 'Now Playing' });
  // The sample plays seven innings: the Stretch is due in the middle of the 5th.
  await expect(now.locator('.om-due')).toHaveText('Stretch due: middle of the 5th');
  await now.getByRole('button', { name: 'Close' }).click();
  await organ.getByRole('button', { name: 'Stretch: Take Me Out to the Ball Game' }).click();
  await organ.getByRole('button', { name: /^Now Playing: / }).click();
  // Played by hand counts: the automatic one won't play again this game (the director's tests cover the timing).
  await expect(now.locator('.om-due')).toHaveText('Stretch played this game');
});

test('the Walk-Up tile always names the batter: “#12 Jordan Pike”, then the last name, then the number', async ({ page }) => {
  await sample(page);
  const organ = await openOrgan(page);
  const line = organ.locator('.om-walk .om-tile-line');
  const fits = () => line.evaluate((l) => l.scrollWidth <= l.clientWidth + 0.5);
  const full = await organ.locator('.om-walk').getAttribute('aria-label');
  expect(full).toMatch(/^Walk-Up: #\d+ \S+ \S+/);
  await expect(line).toHaveText(/^#\d+/);
  expect(await fits()).toBe(true);
  // The largest text squeezes the tile: it shortens, and still names the batter.
  await testStyle(page, '.om-walk .om-tile-line { font-size: calc(30 * var(--u)) !important; }');
  await page.setViewportSize({ width: 320, height: 700 });
  await expect(line).toHaveText(/^#\d+/);
  expect(await fits()).toBe(true);
  await expect(organ.locator('.om-walk .om-tile-name')).toHaveText('Walk-Up');
});

test('with no game in progress the Walk-Up tile reads Walk-Ups and opens that menu', async ({ page }) => {
  await freshApp(page);
  const organ = await openOrgan(page);
  const walk = organ.getByRole('button', { name: 'Walk-Ups', exact: true });
  await walk.click();
  await expect(organ.getByRole('heading', { name: 'Walk-Ups' })).toBeVisible();
});

test('Settings at the foot of the menus, and the gear sideways, open the sound settings', async ({ page }) => {
  await sample(page);
  let organ = await openOrgan(page);
  await organ.getByRole('button', { name: 'Settings', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Sounds & Walk-Up Songs' })).toBeVisible();
  await page.getByRole('dialog', { name: 'Sounds & Walk-Up Songs' }).getByRole('button', { name: 'Close' }).click();
  await organ.getByRole('button', { name: 'Close' }).click();
  await page.setViewportSize({ width: 852, height: 393 });
  organ = await openOrgan(page);
  await expect(organ.getByRole('button', { name: 'Settings', exact: true })).toHaveCount(0);
  await organ.getByRole('button', { name: 'Organ Settings' }).click();
  await expect(page.getByRole('dialog', { name: 'Sounds & Walk-Up Songs' })).toBeVisible();
});

// ---- Fit: iPhone 16 upright and sideways, iPad upright and sideways, both appearances ----

type Shape = { name: string; w: number; h: number; safe: { top: number; bottom: number; left: number; right: number } };
const SHAPES: Shape[] = [
  { name: 'iPhone upright', w: 393, h: 852, safe: { top: 59, bottom: 34, left: 0, right: 0 } },
  { name: 'iPhone sideways', w: 852, h: 393, safe: { top: 0, bottom: 21, left: 59, right: 59 } },
  { name: 'iPad upright', w: 820, h: 1180, safe: { top: 24, bottom: 20, left: 0, right: 0 } },
  { name: 'iPad sideways', w: 1180, h: 820, safe: { top: 24, bottom: 20, left: 0, right: 0 } },
];
const iPadUA = 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

async function safeAreas(page: Page, s: Shape['safe']): Promise<void> {
  await testStyle(page, `:root { --safe-top: ${s.top}px !important; --safe-bottom: ${s.bottom}px !important; --safe-left: ${s.left}px !important; --safe-right: ${s.right}px !important; }`);
  await page.evaluate(() => window.dispatchEvent(new Event('resize')));
}

/** Everything the Organ draws, checked against the safe areas, the 12-point floor, and the page's scroll. */
async function fit(page: Page, s: Shape['safe']) {
  return page.evaluate((safe) => {
    const top = safe.top, bottom = innerHeight - safe.bottom, left = safe.left, right = innerWidth - safe.right;
    const out: string[] = [];
    const small: string[] = [];
    for (const d of document.querySelectorAll<HTMLElement>('.sh-full')) {
      for (const el of d.querySelectorAll<HTMLElement>('button, p, h2, span')) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        // Inside a scrolling list, only what's in view counts.
        const box = el.closest('.om-scroll')?.getBoundingClientRect();
        if (box && (r.bottom <= box.top || r.top >= box.bottom)) continue;
        // A list scrolls under the Home indicator, as iOS lists do; its sides still stay clear of the Island.
        const vert = box ? false : r.top < top - 0.5 || r.bottom > bottom + 0.5;
        if (vert || r.left < left - 0.5 || r.right > right + 0.5) out.push(`${el.className || el.tagName}: ${Math.round(r.left)},${Math.round(r.top)}–${Math.round(r.right)},${Math.round(r.bottom)}`);
        if (el.textContent?.trim() && el.children.length === 0 && parseFloat(getComputedStyle(el).fontSize) < 12) small.push(`${el.textContent.trim()}: ${getComputedStyle(el).fontSize}`);
      }
    }
    return { out, small, scroll: document.documentElement.scrollHeight - innerHeight };
  }, s);
}

for (const colorScheme of ['light', 'dark'] as const) {
  for (const shape of SHAPES) {
    test.describe(`${shape.name}, ${colorScheme}`, () => {
      test.use({ colorScheme, viewport: { width: shape.w, height: shape.h }, ...(shape.name.startsWith('iPad') ? { userAgent: iPadUA } : {}) });

      test(`the Organ fits: nothing under the Island or the Home indicator, 44-point taps, 12-point text, 7:1 (amber on green too), no page scroll`, async ({ page }) => {
        await sample(page);
        await safeAreas(page, shape.safe);
        const organ = await openOrgan(page);
        await organ.getByRole('button', { name: 'Charge!', exact: true }).click();
        if (shape.name === 'iPhone upright') await organ.getByRole('button', { name: /^Rally, / }).click();
        await page.waitForTimeout(300);
        const m = await fit(page, shape.safe);
        expect(m.out).toEqual([]);
        expect(m.small).toEqual([]);
        expect(m.scroll).toBeLessThanOrEqual(0);
        expect(await sideScroll(page)).toBe(0);
        expect(await contrastProblems(page)).toEqual([]);
        expect(await tapTargetProblems(page)).toEqual([]);
        expect(wordProblems(await organ.innerText())).toEqual([]);
        await page.screenshot({ path: `test-results/organ-${shape.name.replace(' ', '-')}-${colorScheme}.png` });
        // Now Playing too (on iPad sideways it's the third column, already on screen).
        if (shape.name !== 'iPad sideways') {
          await organ.getByRole('button', { name: /^Now Playing: / }).click();
          await expect(page.getByRole('dialog', { name: 'Now Playing' })).toBeVisible();
          await page.waitForTimeout(300);
          const n = await fit(page, shape.safe);
          expect(n.out).toEqual([]);
          expect(n.small).toEqual([]);
          expect(await contrastProblems(page)).toEqual([]);
          expect(await tapTargetProblems(page)).toEqual([]);
        } else {
          await expect(organ.locator('.om-third').getByRole('progressbar')).toBeVisible();
          await expect(organ.locator('.om-mini')).toBeHidden();
        }
      });
    });
  }
}

// ---- Nothing hides behind the mini player (Head Architect fix 2) ----

for (const shape of SHAPES.slice(0, 3)) {
  test.describe(`${shape.name}: lists clear the mini player`, () => {
    test.use({ viewport: { width: shape.w, height: shape.h }, ...(shape.name.startsWith('iPad') ? { userAgent: iPadUA } : {}) });

    test('every list’s last row scrolls fully above the mini player', async ({ page }) => {
      await sample(page);
      await safeAreas(page, shape.safe);
      const organ = await openOrgan(page);
      const clear = () =>
        organ.evaluate((o) => {
          const lists = [...o.querySelectorAll<HTMLElement>('.om-scroll')].filter((e) => e.getBoundingClientRect().height > 0);
          const mini = o.querySelector('.om-mini')!.getBoundingClientRect();
          return lists.map((sc) => {
            sc.scrollTop = sc.scrollHeight;
            const rows = [...sc.querySelectorAll<HTMLElement>('.om-row')];
            const last = rows[rows.length - 1]!.getBoundingClientRect();
            return { label: rows[rows.length - 1]!.textContent, gap: mini.top - last.bottom };
          });
        });
      const menus = ['Celebrate', 'Walk-Ups', 'Between Innings'];
      for (const m of menus) {
        if (shape.name === 'iPhone upright') {
          const all = await clear();
          for (const c of all) expect(c.gap, `menus: ${c.label}`).toBeGreaterThanOrEqual(0);
        }
        await organ.getByRole('button', { name: new RegExp(`^${m}, `) }).click();
        await page.waitForTimeout(250);
        for (const c of await clear()) expect(c.gap, `${m}: ${c.label}`).toBeGreaterThanOrEqual(0);
        if (shape.name === 'iPhone upright') await organ.getByRole('button', { name: /Organ$/ }).click();
      }
    });
  });
}

test('Reduce Motion: a menu swaps in with no slide', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await sample(page);
  const organ = await openOrgan(page);
  await organ.getByRole('button', { name: /^Rally, / }).click();
  const anim = await organ.locator('.om-tunes').evaluate((el) => {
    const v = el.closest('.om-push') ?? el;
    return getComputedStyle(v).animationName;
  });
  expect(anim).toBe('none');
});

test('the Organ’s header names the teams like the board', async ({ page }) => {
  await sample(page);
  const organ = await openOrgan(page);
  // The sample game: RAT 3, DOGS 10, in the 4th.
  await expect(organ.locator('.om-live').first()).toHaveText(/4 · RAT 3 DOGS 10/);
  await expect(organ.locator('.om-live').first()).toHaveAttribute('aria-label', /^(Top|Bottom) 4th, RAT 3, DOGS 10$/);
  await expect(organ.locator('.om-live .om-arrow')).toHaveCount(1);
});

test('while the Organ is open the status bar is the Organ’s green, and it goes back on close (Nov 16)', async ({ page }) => {
  await sample(page);
  const colors = () => page.evaluate(() => [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')].map((m) => m.content));
  const before = await colors();
  const organ = await openOrgan(page);
  expect(await colors()).toEqual(before.map(() => '#163b25'));
  await expect(page.locator('html')).toHaveClass(/organ-open/);
  await organ.getByRole('button', { name: 'Close' }).click();
  expect(await colors()).toEqual(before);
  await expect(page.locator('html')).not.toHaveClass(/organ-open/);
});

test('a newly started game shows its live score in the Organ’s header, and it follows each run (Nov 16)', async ({ page }) => {
  await freshApp(page);
  await startGame(page);
  let organ = await openOrgan(page);
  await expect(organ.locator('.om-live').first()).toHaveText(/^1 · \S+ 0 \S+ 0$/);
  await organ.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: /^Home Run(,|$)/ }).click();
  const over = page.getByRole('dialog', { name: 'Home Run' }).getByRole('button', { name: 'Over the Fence' });
  if (await over.count()) await over.click();
  const skip = page.getByRole('button', { name: 'Skip' });
  if (await skip.count()) await skip.click();
  organ = await openOrgan(page);
  await expect(organ.locator('.om-live').first()).toHaveText(/^1 · \S+ (1 \S+ 0|0 \S+ 1)$/);
});
