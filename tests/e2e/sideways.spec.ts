/*
 * Sideways layouts (Dec 5): iPhone 16 sideways (852 × 393) and an iPad sideways (1180 × 820).
 * A compact title bar on every tab; on the iPhone the Game keys fill the height and the Book's grid is
 * the page; Stats side by side; Scout and Team as split views; the batter's name always whole.
 */
import { expect, test, type Page } from '@playwright/test';
import { contrastProblems, tapTargetProblems } from '../helpers/checks.ts';
import { freshApp, key } from '../helpers/app.ts';

const PHONE = { width: 852, height: 393 };
const IPAD = { width: 1180, height: 820 };

async function sample(page: Page, size: { width: number; height: number }): Promise<void> {
  await page.setViewportSize(size);
  await freshApp(page);
  await key(page, 'Look Around with Sample Data').click();
}

const tab = (page: Page, name: string) => page.getByRole('tab', { name }).click();

for (const [device, size] of [['iPhone', PHONE], ['iPad', IPAD]] as const) {
  test(`sideways ${device}: a compact title bar on every tab, the sample line inside it`, async ({ page }) => {
    await sample(page, size);
    for (const name of ['Book', 'Stats', 'Scout', 'Team']) {
      await tab(page, name);
      const got = await page.evaluate(() => {
        const panel = [...document.querySelectorAll<HTMLElement>('[role=tabpanel]')].find((p) => !p.hidden && p.offsetParent !== null)!;
        const head = panel.querySelector('.sk-header')!;
        const title = head.querySelector('.sk-screen-title')!;
        return { headH: head.getBoundingClientRect().height, titlePx: parseFloat(getComputedStyle(title).fontSize), sampleInHead: !!head.querySelector(':scope > .sk-sample'), sampleOutside: !!panel.querySelector('.sk-screen > .sk-sample, :scope > * > .sk-sample') };
      });
      expect(got.headH, name).toBeLessThanOrEqual(50);
      expect(got.titlePx, name).toBeLessThanOrEqual(21);
      expect(got.sampleInHead, name).toBe(true);
      expect(got.sampleOutside, name).toBe(false);
    }
  });

  test(`sideways ${device}: Stats puts the record beside Team Leaders, the footnote under the leaders`, async ({ page }) => {
    await sample(page, size);
    await tab(page, 'Stats');
    const got = await page.evaluate(() => {
      const r = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const card = r('.st-cardback');
      return { summary: r('.st-summary'), leaders: r('.st-leaders'), foot: r('.st-lead-col .st-foot'), card, band: r('.st-band'), sections: r('.st-top .st-sections') };
    });
    expect(got.leaders.left).toBeGreaterThanOrEqual(got.summary.right - 1);
    expect(got.foot.top).toBeGreaterThanOrEqual(got.leaders.bottom - 1);
    // No empty gap under the record: the summary fills its column to the card's bottom.
    expect(Math.abs(got.summary.bottom - got.card.bottom)).toBeLessThanOrEqual(2);
    // The band and the section switch share one row.
    expect(Math.abs(got.band.top + got.band.height / 2 - (got.sections.top + got.sections.height / 2))).toBeLessThanOrEqual(4);
  });

  for (const [screen, rowSel] of [['Scout', '.sc-team'], ['Team', '.tm-player']] as const) {
    test(`sideways ${device}: ${screen} is a split view, first row chosen, no ✕, tapping swaps, the gear at the top right`, async ({ page }) => {
      await sample(page, size);
      await tab(page, screen);
      const pane = page.locator('.sk-split-pane:visible');
      await expect(pane).toBeVisible();
      const rows = page.locator(`.sk-split-list:visible ${rowSel}`);
      await expect(rows.first()).toHaveAttribute('aria-current', 'true');
      await expect(pane.locator('.sh-close')).toHaveCount(0);
      await expect(page.getByRole('dialog')).toHaveCount(0);
      const firstTitle = await pane.locator('.sh-title').innerText();
      await rows.nth(1).click();
      await expect(rows.nth(1)).toHaveAttribute('aria-current', 'true');
      await expect(rows.first()).not.toHaveAttribute('aria-current', 'true');
      await expect(pane.locator('.sh-title')).not.toHaveText(firstTitle);
      await expect(page.getByRole('dialog')).toHaveCount(0);
      // The gear sits at the top right of the whole screen, above the pane, not in the list column.
      const geo = await page.evaluate(() => {
        const g = [...document.querySelectorAll<HTMLElement>('button[aria-label="Settings"]')].find((b) => b.getBoundingClientRect().width > 0)!.getBoundingClientRect();
        const p = [...document.querySelectorAll<HTMLElement>('.sk-split-pane')].find((x) => x.getBoundingClientRect().width > 0)!.getBoundingClientRect();
        return { gearLeft: g.left, gearBottom: g.bottom, paneLeft: p.left, paneTop: p.top, w: innerWidth };
      });
      expect(geo.gearLeft).toBeGreaterThan(geo.paneLeft);
      expect(geo.gearBottom).toBeLessThanOrEqual(geo.paneTop + 1);
      expect(await tapTargetProblems(page)).toEqual([]);
      for (const scheme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme: scheme });
        expect(await contrastProblems(page), scheme).toEqual([]);
      }
    });
  }
}

test('sideways iPhone: the Game keys fill the height beside the board, nothing scrolls, every key 44 points', async ({ page }) => {
  await sample(page, PHONE);
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => document.scrollingElement!.scrollHeight - innerHeight)).toBeLessThanOrEqual(1);
  const got = await page.evaluate(() => {
    const r = (s: string) => document.querySelector(s)!.getBoundingClientRect();
    const keys = [...document.querySelectorAll<HTMLElement>('.gm-scoring .gm-key')].filter((k) => k.getBoundingClientRect().width > 0).map((k) => k.getBoundingClientRect());
    return { scroll: document.scrollingElement!.scrollHeight - innerHeight, pad: r('.gm-scoring'), strip: r('.gm-strip'), board: r('.gm-board'), minKey: Math.min(...keys.map((k) => Math.min(k.width, k.height))), h: innerHeight };
  });
  expect(got.scroll).toBeLessThanOrEqual(1);
  // The keys reach the bottom of the strip under the board: no empty band under either column.
  expect(Math.abs(got.pad.bottom - got.strip.bottom)).toBeLessThanOrEqual(2);
  expect(got.h - got.pad.bottom).toBeLessThanOrEqual(36);
  expect(got.minKey).toBeGreaterThanOrEqual(44);
  expect(await tapTargetProblems(page)).toEqual([]);
});

test('sideways iPad (Dec 9): the board fills the height on the left, Last Plays fills under the keys, every key 44 points', async ({ page }) => {
  await sample(page, IPAD);
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => document.scrollingElement!.scrollHeight - innerHeight)).toBeLessThanOrEqual(1);
  await expect(page.locator('.gm-last')).toBeVisible();
  await expect(page.locator('.gm-last li').first()).toBeVisible();
  const got = await page.evaluate(() => {
    const r = (s: string) => document.querySelector(s)!.getBoundingClientRect();
    const keys = [...document.querySelectorAll<HTMLElement>('.gm-scoring .gm-key')].filter((k) => k.getBoundingClientRect().width > 0).map((k) => k.getBoundingClientRect());
    return { board: r('.gm-board'), strip: r('.gm-strip'), pad: r('.gm-pad'), last: r('.gm-last'), h: innerHeight, minKey: Math.min(...keys.map((k) => Math.min(k.width, k.height))) };
  });
  // The board and the strip under it run to the foot of the screen; Last Plays sits under the keys and ends there too.
  expect(got.h - got.strip.bottom).toBeLessThanOrEqual(40);
  expect(got.strip.top - got.board.bottom).toBeLessThanOrEqual(16);
  expect(got.last.top).toBeGreaterThanOrEqual(got.pad.bottom - 1);
  expect(Math.abs(got.last.bottom - got.strip.bottom)).toBeLessThanOrEqual(4);
  expect(got.board.height).toBeGreaterThan(got.h * 0.6);
  expect(got.minKey).toBeGreaterThanOrEqual(44);
  expect(await tapTargetProblems(page)).toEqual([]);
});

test('the Organ on iPhone sideways (Dec 17): the menus on the left, the tiles and tunes on the right, the gear beside the ✕, the mini player under the tunes', async ({ page }) => {
  await sample(page, PHONE);
  await page.getByRole('button', { name: 'Organ' }).click();
  await page.waitForTimeout(400);
  const got = await page.evaluate(() => {
    const r = (s: string) => document.querySelector(s)!.getBoundingClientRect();
    const rows = [...document.querySelectorAll('.om-side .om-menu-row')].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0);
    return { side: r('.om-side'), main: r('.om-main'), quick: r('.om-quick'), tunes: r('.om-main .om-rows'), gear: r('.om-gear'), close: r('.om-sheet .sh-close'), mini: r('.om-mini'), rows, w: innerWidth, h: innerHeight, scroll: document.documentElement.scrollHeight - innerHeight };
  });
  const on = (b: DOMRect) => b.top >= -0.5 && b.left >= -0.5 && b.bottom <= got.h + 0.5 && b.right <= got.w + 0.5;
  for (const [k, b] of Object.entries({ quick: got.quick, gear: got.gear, close: got.close, mini: got.mini })) expect(on(b as DOMRect), k).toBe(true);
  // All seven menus on screen at 44 points, no Settings row (the gear has it).
  expect(got.rows).toHaveLength(7);
  for (const r of got.rows) {
    expect(r.height).toBeGreaterThanOrEqual(44);
    expect(on(r as DOMRect)).toBe(true);
  }
  expect(got.side.right).toBeLessThanOrEqual(got.main.left + 0.5);
  expect(got.tunes.top).toBeGreaterThanOrEqual(got.quick.bottom - 0.5);
  expect(got.gear.right).toBeLessThanOrEqual(got.close.left + 0.5);
  expect(got.mini.left).toBeGreaterThanOrEqual(got.main.left - 0.5);
  expect(got.scroll).toBeLessThanOrEqual(0);
});

test('sideways iPad (Dec 9): the Book’s innings widen so the grid ends flush with the card', async ({ page }) => {
  await sample(page, IPAD);
  await tab(page, 'Book');
  await page.waitForTimeout(400);
  const got = await page.evaluate(() => ({ grid: document.querySelector('.bk-grid')!.getBoundingClientRect().right, wrap: document.querySelector('.bk-grid-wrap')!.getBoundingClientRect(), client: (document.querySelector('.bk-grid-wrap') as HTMLElement).clientWidth }));
  expect(Math.abs(got.wrap.left + got.client - got.grid)).toBeLessThanOrEqual(2);
});

for (const [device, size] of [['iPhone', PHONE], ['iPad', IPAD]] as const) {
  test(`sideways ${device} (Dec 9): Stats shows the record on one row and the rates on one row`, async ({ page }) => {
    await sample(page, size);
    await tab(page, 'Stats');
    const rows = await page.evaluate(() => [...document.querySelectorAll('.st-summary > .st-rec')].map((r) => new Set([...r.querySelectorAll('.st-rec-cell')].map((c) => Math.round(c.getBoundingClientRect().top))).size));
    expect(rows).toEqual([1, 1]);
  });
}

for (const screen of ['Scout', 'Team'] as const) {
  test(`iPad upright (Dec 9): ${screen} is a split view with the first row chosen and no ✕`, async ({ page }) => {
    await sample(page, { width: 820, height: 1180 });
    await tab(page, screen);
    const pane = page.locator('.sk-split-pane:visible');
    await expect(pane).toBeVisible();
    await expect(page.locator(`.sk-split-list:visible ${screen === 'Scout' ? '.sc-team' : '.tm-player'}`).first()).toHaveAttribute('aria-current', 'true');
    await expect(pane.locator('.sh-close')).toHaveCount(0);
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
}

test('sideways iPhone: the Book opens on the grid, with one top row and a score plate; the iPad keeps the line score', async ({ page }) => {
  await sample(page, PHONE);
  await tab(page, 'Book');
  await page.evaluate(() => window.scrollTo(0, 0));
  const plate = page.locator('.bk-score-plate');
  await expect(plate).toBeVisible();
  await expect(plate).toHaveAttribute('aria-label', /Poudre River Rats 3, Diamond Dogs 10\. Bottom of inning 4\./);
  await expect(page.locator('.bk-screen > .bk-board')).toBeHidden();
  const got = await page.evaluate(() => {
    const r = (s: string) => document.querySelector(s)!.getBoundingClientRect();
    return { picker: r('.bk-toprow .bk-picker'), plate: r('.bk-score-plate'), which: r('.bk-toprow .bk-which'), grid: r('.bk-page'), w: innerWidth };
  });
  // One row: the game menu, the plate, and Visitors / Home side by side, all on screen.
  expect(Math.abs(got.picker.top - got.which.top)).toBeLessThanOrEqual(6);
  expect(got.which.right).toBeLessThanOrEqual(got.w);
  expect(got.grid.top).toBeLessThan(150);
  expect(await tapTargetProblems(page)).toEqual([]);
  expect(await contrastProblems(page)).toEqual([]);
  await page.setViewportSize(IPAD);
  await page.waitForTimeout(300);
  await expect(page.locator('.bk-screen > .bk-board')).toBeVisible();
  await expect(plate).toBeHidden();
});

for (const size of [PHONE, { width: 667, height: 375 }, { width: 393, height: 852 }]) {
  test(`the batter's longest name is never cut off at ${size.width} × ${size.height} (Dec 5)`, async ({ page }) => {
    await page.setViewportSize(size);
    await freshApp(page);
    await key(page, 'Look Around with Sample Data').click();
    // The longest sample name, made a little longer, on the batter at the plate.
    // The sample loads in a moment; then the app saves as the page goes away, so the changed data goes
    // in just before the app starts again.
    await expect(page.locator('.gm-batter')).toContainText('Becca');
    await page.waitForTimeout(300);
    const data = await page.evaluate(() => {
      const d = JSON.parse(localStorage.getItem('scorekept:data')!);
      for (const t of d.teams) for (const p of t.players) if (p.name === 'Becca Lindqvist') p.name = 'Travis Pruittman Jr.';
      return JSON.stringify(d);
    });
    await page.addInitScript((d) => localStorage.setItem('scorekept:data', d), data);
    await page.reload();
    await expect(page.locator('.gm-batter')).toContainText('Pruittman');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const got = await page.locator('.gm-batter').evaluate((n) => ({ need: n.scrollWidth, have: n.clientWidth, px: parseFloat(getComputedStyle(n).fontSize), h: n.getBoundingClientRect().height }));
    expect(got.need).toBeLessThanOrEqual(got.have + 1);
    expect(got.px).toBeGreaterThanOrEqual(12);
  });
}
