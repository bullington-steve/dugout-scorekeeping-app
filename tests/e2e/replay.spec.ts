import { expect, test, type Page } from '@playwright/test';
import { contrastProblems, sideScroll, tapTargetProblems, wordProblems } from '../helpers/checks.ts';
import { freshApp, key, testStyle } from '../helpers/app.ts';

// Game Replay as the handheld (Dec 20): round 3's thirteen lights, the readout ticking up run by run,
// SLOW · FAST on the case, Handheld beeps, REPLAY printed on the case, and H1 sideways with Back and
// Next lined up.

const LEDS = ['home', 'b1', 'b2', 'b3', 'p1', 'p2', 'p3', 'lf', 'cf', 'rf', 's3', 'mid', 's1'];

async function openReplay(page: Page, opts: { pack?: string; muted?: boolean } = {}) {
  await freshApp(page);
  if (opts.pack || opts.muted) {
    await page.evaluate(({ pack, muted }) => {
      const d = JSON.parse(localStorage.getItem('scorekept:data')!);
      if (pack) d.prefs.audio = { ...(d.prefs.audio ?? {}), pack };
      if (muted) d.prefs.sound = false;
      localStorage.setItem('scorekept:data', JSON.stringify(d));
    }, opts);
    await page.reload();
  }
  await key(page, 'Look Around with Sample Data').click();
  await page.getByRole('tab', { name: 'Book' }).click();
  await page.getByRole('button', { name: 'Watch Replay' }).click();
  const d = page.getByRole('dialog', { name: 'Game Replay' });
  await expect(d.locator('.hh')).toBeVisible();
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => Number.isFinite(Number(a.effect?.getComputedTiming().endTime))).map((a) => a.finished.catch(() => null))));
  return d;
}

/** Watch the lights for a while: every LED that lit, and every readout label seen. */
async function watch(page: Page, ms: number) {
  return page.evaluate(async (ms) => {
    const lit = new Set<string>();
    const labels: string[] = [];
    const end = performance.now() + ms;
    while (performance.now() < end) {
      for (const el of document.querySelectorAll<SVGGElement>('.hh-led')) lit.add(el.dataset.led ?? '?');
      const l = document.querySelector('.hh-readout')?.getAttribute('aria-label') ?? '';
      if (labels.at(-1) !== l) labels.push(l);
      await new Promise((r) => setTimeout(r, 15));
    }
    return { lit: [...lit], labels };
  }, ms);
}

test('REPLAY is printed on the case; VoiceOver reads the sheet as Game Replay; the ✕ sits on the 16-point margin', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 759 });
  const d = await openReplay(page);
  await expect(d.locator('.hh-model')).toHaveText('Replay');
  await expect(d.locator('.hh-model')).toHaveCSS('text-transform', 'uppercase');
  const x = await d.getByRole('button', { name: 'Close' }).boundingBox();
  expect(393 - (x!.x + x!.width)).toBeCloseTo(16, 0);
  // The play's words stay under the case, in the athletic face.
  await expect(d.locator('.rp-words')).toHaveCSS('font-family', /Barlow Condensed/);
  const caseBox = await d.locator('.hh').boundingBox();
  const wordsBox = await d.locator('.rp-words').boundingBox();
  expect(wordsBox!.y).toBeGreaterThan(caseBox!.y + caseBox!.height - 1);
});

test('only the thirteen lights can ever light, and nothing else is drawn lit', async ({ page }) => {
  const d = await openReplay(page);
  await d.getByRole('switch', { name: 'Fast Replay' }).click();
  await d.getByRole('combobox', { name: 'Jump to a Half-Inning' }).selectOption({ label: 'Bottom of the third' });
  await d.getByRole('button', { name: 'Play', exact: true }).click();
  const seen = await watch(page, 6000);
  expect(seen.lit.length).toBeGreaterThan(3);
  for (const k of seen.lit) expect(LEDS).toContain(k);
  // Unlit lights aren't drawn at all: never more than a handful at once.
  expect(await d.locator('.hh-led').count()).toBeLessThanOrEqual(5);
  await d.getByRole('button', { name: 'Pause', exact: true }).click();
});

test('the readout ticks up run by run: a two-run homer shows the score one run higher before the final', async ({ page }) => {
  const d = await openReplay(page);
  // Find a home run with a runner on in the sample game, then watch it play.
  const target = await page.evaluate(() => [...document.querySelectorAll<HTMLOptionElement>('#rp-pick option')].map((o) => o.value));
  expect(target.length).toBeGreaterThan(2);
  await d.getByRole('switch', { name: 'Fast Replay' }).click();
  // Step play by play until the words say a two-run homer.
  let found = false;
  for (let i = 0; i < 120 && !found; i++) {
    await d.getByRole('button', { name: 'Next', exact: true }).click();
    const words = (await d.locator('.rp-words').textContent()) ?? '';
    if (/two-run homer|two-run home run/i.test(words)) {
      found = true;
      // Back, then Next again, watching the readout as it plays.
      await d.getByRole('button', { name: 'Back', exact: true }).click();
      await d.getByRole('button', { name: 'Next', exact: true }).click();
      const seen = await watch(page, 3500);
      const scores = seen.labels.map((l) => l.match(/(\d+), \S+ (\d+)/)!.slice(1).map(Number));
      const totals = scores.map(([a, b]) => a! + b!);
      const first = totals[0]!;
      expect(totals).toContain(first + 1);
      expect(totals.at(-1)).toBe(first + 2);
    }
  }
  expect(found, 'the sample game has a two-run homer').toBe(true);
});

test('SLOW · FAST is a switch that changes the step speed and is remembered on this device', async ({ page }) => {
  const d = await openReplay(page);
  const sw = d.getByRole('switch', { name: 'Fast Replay' });
  await expect(sw).toHaveAttribute('aria-checked', 'false');
  const slow = Number(await d.locator('.hh').getAttribute('data-step-ms'));
  await sw.click();
  await expect(sw).toHaveAttribute('aria-checked', 'true');
  const fast = Number(await d.locator('.hh').getAttribute('data-step-ms'));
  expect(fast).toBeLessThan(slow);
  expect((await sw.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  // Remembered on this device only, outside the saved store.
  expect(await page.evaluate(() => localStorage.getItem('scorekept:replay-speed'))).toBe('fast');
  expect(await page.evaluate(() => localStorage.getItem('scorekept:data'))).not.toContain('replay-speed');
  await d.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: 'Watch Replay' }).click();
  await expect(page.getByRole('dialog', { name: 'Game Replay' }).getByRole('switch', { name: 'Fast Replay' })).toHaveAttribute('aria-checked', 'true');
});

test('beeps play only with the Handheld pack', async ({ page }) => {
  let d = await openReplay(page, { pack: 'handheld' });
  await d.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(d.locator('.hh')).toHaveAttribute('data-beep', /^hh-/);
  // Classic Ballpark: Replay is silent.
  d = await openReplay(page, { pack: 'classic' });
  await d.getByRole('button', { name: 'Next', exact: true }).click();
  await page.waitForTimeout(1500);
  await expect(d.locator('.hh')).not.toHaveAttribute('data-beep', /.*/);
});

test('the speaker button mutes the Handheld beeps too', async ({ page }) => {
  const d = await openReplay(page, { pack: 'handheld', muted: true });
  await d.getByRole('button', { name: 'Next', exact: true }).click();
  await page.waitForTimeout(1500);
  await expect(d.locator('.hh')).not.toHaveAttribute('data-beep', /.*/);
});

test.describe('Reduce Motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('no blinking and no stepping: Next shows the end of the play at once', async ({ page }) => {
    const d = await openReplay(page);
    await d.getByRole('combobox', { name: 'Jump to a Half-Inning' }).selectOption({ label: 'Bottom of the third' });
    for (let i = 0; i < 4; i++) {
      await d.getByRole('button', { name: 'Next', exact: true }).click();
      // Never the pitch lane or a blinking ball: only bases at the end of a play.
      const lit = await d.locator('.hh-led').evaluateAll((els) => els.map((e) => (e as SVGGElement).dataset.led));
      for (const k of lit) expect(['b1', 'b2', 'b3']).toContain(k);
      await expect(d.locator('.hh-blink')).toHaveCount(0);
    }
  });
});

// ---- Fit, taps, and the sideways keys ---------------------------------------------------------

type Shape = { name: string; w: number; h: number; safe: { top: number; bottom: number; left: number; right: number } };
const SHAPES: Shape[] = [
  { name: 'iPhone upright', w: 393, h: 852, safe: { top: 59, bottom: 34, left: 0, right: 0 } },
  { name: 'iPhone sideways', w: 852, h: 393, safe: { top: 0, bottom: 21, left: 59, right: 59 } },
  { name: 'iPad upright', w: 820, h: 1180, safe: { top: 24, bottom: 20, left: 0, right: 0 } },
  { name: 'iPad sideways', w: 1180, h: 820, safe: { top: 24, bottom: 20, left: 0, right: 0 } },
];
const iPadUA = 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

for (const colorScheme of ['light', 'dark'] as const) {
  for (const shape of SHAPES) {
    test.describe(`Replay, ${shape.name}, ${colorScheme}`, () => {
      test.use({ colorScheme, viewport: { width: shape.w, height: shape.h }, ...(shape.name.startsWith('iPad') ? { userAgent: iPadUA } : {}) });

      test('the handheld fits with no scrolling, clear of the Island and Home indicator, with 44-point taps, 12-point text, and 7:1', async ({ page }) => {
        const d = await openReplay(page);
        await testStyle(page, `:root { --safe-top: ${shape.safe.top}px !important; --safe-bottom: ${shape.safe.bottom}px !important; --safe-left: ${shape.safe.left}px !important; --safe-right: ${shape.safe.right}px !important; }`);
        await page.evaluate(() => window.dispatchEvent(new Event('resize')));
        await d.getByRole('combobox', { name: 'Jump to a Half-Inning' }).selectOption({ label: 'Bottom of the third' });
        await page.waitForTimeout(400);
        const m = await page.evaluate((safe) => {
          const top = safe.top, bottom = innerHeight - safe.bottom, left = safe.left, right = innerWidth - safe.right;
          const out: string[] = [];
          const small: string[] = [];
          const sheet = document.querySelector<HTMLElement>('.rp-sheet')!;
          for (const el of sheet.querySelectorAll<HTMLElement>('button, p, span, select, .hh, .hh-field')) {
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height || getComputedStyle(el).display === 'none') continue;
            if (r.top < top - 0.5 || r.bottom > bottom + 0.5 || r.left < left - 0.5 || r.right > right + 0.5) out.push(`${el.className || el.tagName}: ${Math.round(r.left)},${Math.round(r.top)}–${Math.round(r.right)},${Math.round(r.bottom)}`);
            if (el.textContent?.trim() && el.children.length === 0 && parseFloat(getComputedStyle(el).fontSize) < 12) small.push(`${el.textContent.trim()}: ${getComputedStyle(el).fontSize}`);
          }
          const body = sheet.querySelector<HTMLElement>('.sh-body')!;
          return { out, small, bodyScroll: body.scrollHeight - body.clientHeight, page: document.documentElement.scrollHeight - innerHeight };
        }, shape.safe);
        expect(m.out).toEqual([]);
        expect(m.small).toEqual([]);
        expect(m.bodyScroll).toBeLessThanOrEqual(0);
        expect(await sideScroll(page)).toBe(0);
        expect(await tapTargetProblems(page)).toEqual([]);
        expect(await contrastProblems(page)).toEqual([]);
        expect(wordProblems(await d.innerText())).toEqual([]);
        // Every key on the case is at least 44 points.
        for (const name of ['Back', 'Play', 'Next']) {
          const b = (await d.getByRole('button', { name, exact: true }).boundingBox())!;
          expect(Math.min(b.width, b.height), name).toBeGreaterThanOrEqual(44);
        }
        if (shape.w > shape.h) {
          // H1 sideways: Back and Next are a mirrored pair at the same height, on opposite grips.
          const back = (await d.getByRole('button', { name: 'Back', exact: true }).boundingBox())!;
          const next = (await d.getByRole('button', { name: 'Next', exact: true }).boundingBox())!;
          const field = (await d.locator('.hh-window').boundingBox())!;
          expect(Math.abs(back.y + back.height / 2 - (next.y + next.height / 2))).toBeLessThanOrEqual(1);
          expect(back.x + back.width).toBeLessThan(field.x);
          expect(next.x).toBeGreaterThan(field.x + field.width);
          // Mirrored: the same distance from the field on each side.
          expect(Math.abs(field.x - (back.x + back.width) - (next.x - (field.x + field.width)))).toBeLessThanOrEqual(2);
          // Play · Pause sits under Next, across from the speaker grille.
          const play = (await d.getByRole('button', { name: 'Play', exact: true }).boundingBox())!;
          expect(play.y).toBeGreaterThan(next.y + next.height);
        }
        await page.screenshot({ path: `test-results/replay-${shape.name.replace(' ', '-')}-${colorScheme}.png` });
      });
    });
  }
}
