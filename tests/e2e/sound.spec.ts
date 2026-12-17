import { expect, test, type Page } from '@playwright/test';
import { contrastProblems, sideScroll, tapTargetProblems, wordProblems } from '../helpers/checks.ts';
import { freshApp, key, startGame } from '../helpers/app.ts';

async function sample(page: Page): Promise<void> {
  await freshApp(page);
  await key(page, 'Look Around with Sample Data').click();
  await expect(page.getByRole('region', { name: 'Scoreboard' })).toBeVisible();
}

async function checks(page: Page): Promise<void> {
  expect(await contrastProblems(page)).toEqual([]);
  expect(await tapTargetProblems(page)).toEqual([]);
  expect(wordProblems(await page.locator('body').innerText())).toEqual([]);
  expect(await sideScroll(page)).toBe(0);
}

test('the speaker turns game sounds off and on, and remembers', async ({ page }) => {
  await sample(page);
  const speaker = page.getByRole('button', { name: 'Sound', exact: true });
  await expect(speaker).toHaveAttribute('aria-pressed', 'true');
  await speaker.click();
  await expect(speaker).toHaveAttribute('aria-pressed', 'false');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Sound', exact: true })).toHaveAttribute('aria-pressed', 'false');
});

test('♪ Walk-Up plays our batter’s song and reads Stop while it plays', async ({ page }) => {
  await sample(page);
  // Tonight the Diamond Dogs are batting. The round ♪ is 44 points.
  const walkup = page.getByRole('button', { name: 'Walk-Up', exact: true });
  await expect(walkup).toBeVisible();
  const box = (await walkup.boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  await walkup.click();
  await expect(page.getByRole('button', { name: 'Stop Walk-Up' })).toHaveText('■');
  await page.getByRole('button', { name: 'Stop Walk-Up' }).click();
  await expect(walkup).toBeVisible();
});

test('Sounds & Walk-Up Songs: the pack sets each moment, and a pick sticks', async ({ page }) => {
  await freshApp(page);
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: /^Sounds & Walk-Up Songs/ }).click();
  const s = page.getByRole('dialog', { name: 'Sounds & Walk-Up Songs' });
  await expect(s.getByRole('button', { name: /^Strikeout/ })).toContainText('Strikeout');
  await s.getByLabel('Sound Pack').selectOption('little');
  await expect(s.getByRole('button', { name: /^Strikeout/ })).toContainText('No Sound');
  await s.getByRole('button', { name: /^Win/ }).click();
  await page.getByRole('dialog', { name: 'Win' }).getByRole('button', { name: /^Hallelujah Chorus/ }).click();
  await expect(s.getByRole('button', { name: /^Win/ })).toContainText('Hallelujah Chorus');
});

test('the Handheld pack: picked in Sounds, every moment a beep, and saved (Dec 14)', async ({ page }) => {
  await freshApp(page);
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: /^Sounds & Walk-Up Songs/ }).click();
  const s = page.getByRole('dialog', { name: 'Sounds & Walk-Up Songs' });
  await expect(s.getByLabel('Sound Pack').locator('option')).toHaveText(['Classic Ballpark', 'Little League', 'Big League', 'Handheld', 'Quiet']);
  await s.getByLabel('Sound Pack').selectOption('handheld');
  await expect(s).toContainText('Square-wave beeps from a pocket ballgame');
  await expect(s.getByRole('button', { name: /^Home Run/ })).toContainText('Handheld Home Run');
  await expect(s.getByRole('button', { name: /^Other Outs/ })).toContainText('No Sound');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('scorekept:data')!).prefs.audio.pack)).toBe('handheld');
  // The beeps are in every pack's pickers, so one can go with Classic Ballpark.
  await s.getByLabel('Sound Pack').selectOption('classic');
  await s.getByRole('button', { name: /^Home Run/ }).click();
  await page.getByRole('dialog', { name: 'Home Run' }).getByRole('button', { name: /^Handheld Home Run/ }).click();
  await expect(s.getByRole('button', { name: /^Home Run/ })).toContainText('Handheld Home Run');
});

test('Edit Player has a walk-up song', async ({ page }) => {
  await sample(page);
  await page.getByRole('tab', { name: 'Team' }).click();
  await page.getByRole('button', { name: /^Jess Kowalczyk/ }).click();
  await page.getByRole('button', { name: 'Edit Player' }).click();
  const ed = page.getByRole('dialog', { name: 'Edit Player' });
  await ed.getByLabel('Song', { exact: true }).selectOption('wu-heat');
  await expect(ed.getByText('Plays Bring the Heat.')).toBeVisible();
  await ed.getByRole('button', { name: 'Done' }).click();
  const close = page.getByRole('button', { name: 'Close' });
  if (await close.count()) await close.last().click();
  await page.getByRole('button', { name: /^Jess Kowalczyk/ }).click();
  await page.getByRole('button', { name: 'Edit Player' }).click();
  await expect(page.getByRole('dialog', { name: 'Edit Player' }).getByLabel('Song', { exact: true })).toHaveValue('wu-heat');
});

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} appearance`, () => {
    test.use({ colorScheme });

    test('the Organ pad, Sounds settings, and the Game header: contrast, taps, words', async ({ page }) => {
      await sample(page);
      await checks(page);
      await page.getByRole('button', { name: 'Organ', exact: true }).click();
      await page.getByRole('dialog', { name: 'Organ' }).getByRole('button', { name: 'Charge!', exact: true }).click();
      await checks(page);
      await page.screenshot({ path: `test-results/organ-${colorScheme}.png` });
      await page.getByRole('dialog', { name: 'Organ' }).getByRole('button', { name: 'Close' }).click();
      await page.getByRole('button', { name: 'Settings' }).click();
      await page.getByRole('dialog').getByRole('button', { name: 'All Settings' }).click();
      await page.getByRole('button', { name: /^Sounds & Walk-Up Songs/ }).click();
      await checks(page);
    });
  });
}

test('sound plays through Silent, but only once something plays (other apps’ music isn’t paused by a tap)', async ({ page }) => {
  // A stand-in for Safari's audio session (iPhone, Safari 16.4 and later).
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' }, configurable: true });
  });
  await sample(page);
  const type = () => page.evaluate(() => (navigator as Navigator & { audioSession: { type: string } }).audioSession.type);
  await page.getByRole('tab', { name: 'Book' }).click();
  await page.getByRole('tab', { name: 'Game' }).click();
  expect(await type()).toBe('auto');
  await page.getByRole('button', { name: 'Walk-Up', exact: true }).click();
  await expect.poll(type).toBe('playback');
});

test('Organ Tunes, Export as MIDI Files: one zip with a .mid for every Organ tune (Nov 24)', async ({ page }) => {
  await freshApp(page);
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByRole('button', { name: /^Sounds & Walk-Up Songs/ }).click();
  const s = page.getByRole('dialog', { name: 'Sounds & Walk-Up Songs' });
  const row = s.getByRole('button', { name: /^Export as MIDI Files/ });
  await expect(row).toContainText(/\d+ Tunes/);
  const [file] = await Promise.all([page.waitForEvent('download'), row.click()]);
  expect(file.suggestedFilename()).toMatch(/^scorekept-organ-tunes-\d{4}-\d{2}-\d{2}\.zip$/);
  const bytes = (await import('node:fs')).readFileSync(await file.path());
  // A zip: the local-file signature first, the end record last.
  expect(bytes.readUInt32LE(0)).toBe(0x04034b50);
  expect(bytes.readUInt32LE(bytes.length - 22)).toBe(0x06054b50);
  const count = bytes.readUInt16LE(bytes.length - 12);
  expect(String(count)).toBe((await row.textContent())!.match(/(\d+) Tunes/)![1]);
});
