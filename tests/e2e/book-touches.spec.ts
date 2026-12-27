import { expect, test, type Page } from '@playwright/test';
import { contrastProblems, tapTargetProblems, wordProblems } from '../helpers/checks.ts';
import { freshApp, key, startGame } from '../helpers/app.ts';

// Player of the Game and Scorer's Notes (Dec 20): two lines in the Book's Scorekeeper section,
// printed labels with the values in the hand, shown only once the scorer fills them in.

const footer = (page: Page) => page.locator('.bk-footer');
const savedGame = (page: Page) =>
  page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('scorekept:data')!) as { teams: { currentGameId: string; games: { id: string; playerOfGame?: string; scorerNotes?: string }[] }[] };
    const t = d.teams[0]!;
    return t.games.find((g) => g.id === t.currentGameId)!;
  });

async function book(page: Page): Promise<void> {
  await freshApp(page);
  await startGame(page, { opponent: 'Horsetooth Hackers', mode: 'Scorekeeper Mode' });
  await key(page, 'Fly Out').click();
  await page.getByRole('tab', { name: 'Book' }).click();
  await expect(footer(page)).toBeVisible();
}

async function writeNotes(page: Page, text: string): Promise<void> {
  const add = footer(page).getByRole('button', { name: 'Add Scorer’s Notes' });
  if (await add.count()) await add.click();
  else await footer(page).locator('.bk-notes').click();
  const sheet = page.getByRole('dialog', { name: 'Scorer’s Notes' });
  await sheet.getByRole('textbox', { name: 'Scorer’s Notes' }).fill(text);
  await sheet.getByRole('button', { name: 'Close' }).click();
  await expect(sheet).toHaveCount(0);
}

test('neither line shows until it’s filled in; the quiet Adds sit there instead', async ({ page }) => {
  await book(page);
  await expect(footer(page).locator('.bk-potg')).toHaveCount(0);
  await expect(footer(page).locator('.bk-notes')).toHaveCount(0);
  await expect(footer(page).getByText('Add Player of the Game')).toBeVisible();
  await expect(footer(page).getByRole('button', { name: 'Add Scorer’s Notes' })).toBeVisible();
  // The app never fills either one in.
  const g = await savedGame(page);
  expect(g.playerOfGame).toBeUndefined();
  expect(g.scorerNotes).toBeUndefined();
});

test('Player of the Game: picked from either lineup in the iPhone’s menu, the Book’s name in the hand, and cleared again', async ({ page }) => {
  await book(page);
  const pick = footer(page).getByRole('combobox', { name: 'Player of the Game' });
  // Both teams' lineups are in the menu, each under its team.
  await expect(pick.locator('optgroup')).toHaveCount(2);
  await expect(pick.locator('optgroup').nth(1)).toHaveAttribute('label', 'Horsetooth Hackers');
  const first = await pick.locator('optgroup').first().locator('option').first().getAttribute('value');
  const fullName = (await pick.locator('optgroup').first().locator('option').first().textContent())!;
  await pick.selectOption(first!);
  const line = footer(page).locator('.bk-potg');
  await expect(line).toContainText('Player of the Game');
  // The Book's name for the player (fill-ins all share "Player", so the tie keeps the number).
  expect(fullName.startsWith((await line.locator('.bk-hand').textContent())!)).toBe(true);
  expect(await line.locator('.bk-hand').evaluate((el) => getComputedStyle(el).fontFamily)).toContain('ScoreKept Hand');
  expect((await savedGame(page)).playerOfGame).toBe(first);
  // An opponent's batter can be picked too.
  const theirs = await footer(page).getByRole('combobox', { name: 'Player of the Game' }).locator('optgroup').nth(1).locator('option').first().getAttribute('value');
  await footer(page).getByRole('combobox', { name: 'Player of the Game' }).selectOption(theirs!);
  expect((await savedGame(page)).playerOfGame).toBe(theirs);
  // Tap again to clear: the line goes and the Add comes back.
  await footer(page).getByRole('combobox', { name: 'Player of the Game' }).selectOption('');
  await expect(footer(page).locator('.bk-potg')).toHaveCount(0);
  await expect(footer(page).getByText('Add Player of the Game')).toBeVisible();
  expect((await savedGame(page)).playerOfGame).toBeUndefined();
});

test('Scorer’s Notes: typed in the iPhone’s font, shown in the hand, 120 characters at most, and taken out by deleting the words', async ({ page }) => {
  await book(page);
  await writeNotes(page, 'Windy, rain delay in the 4th');
  const line = footer(page).locator('.bk-notes');
  await expect(line).toContainText('Scorer’s Notes');
  await expect(line.locator('.bk-hand')).toHaveText('Windy, rain delay in the 4th');
  expect(await line.locator('.bk-hand').evaluate((el) => getComputedStyle(el).fontFamily)).toContain('ScoreKept Hand');
  expect((await savedGame(page)).scorerNotes).toBe('Windy, rain delay in the 4th');
  // The field keeps to 120 characters.
  await line.click();
  const field = page.getByRole('dialog', { name: 'Scorer’s Notes' }).getByRole('textbox', { name: 'Scorer’s Notes' });
  await expect(field).toHaveAttribute('maxlength', '120');
  expect(await field.evaluate((el) => getComputedStyle(el).fontFamily)).not.toContain('ScoreKept Hand');
  await field.fill('x'.repeat(130));
  await expect(field).toHaveValue('x'.repeat(120));
  await field.fill('');
  await page.getByRole('dialog', { name: 'Scorer’s Notes' }).getByRole('button', { name: 'Close' }).click();
  await expect(footer(page).locator('.bk-notes')).toHaveCount(0);
  expect((await savedGame(page)).scorerNotes).toBeUndefined();
});

test('markup typed into Scorer’s Notes shows as text, and a character the hand lacks falls back to the nearest one', async ({ page }) => {
  await book(page);
  const dialogs: string[] = [];
  page.on('dialog', (d) => {
    dialogs.push(d.message());
    void d.dismiss();
  });
  await writeNotes(page, '<img src=x onerror=alert(1)><b>Bold</b>');
  const hand = footer(page).locator('.bk-notes .bk-hand');
  await expect(hand).toHaveText('<img src=x onerror=alert(1)><b>Bold</b>');
  await expect(footer(page).locator('.bk-notes img, .bk-notes b')).toHaveCount(0);
  expect(dialogs).toEqual([]);
  // An em dash and a letter the hand doesn't have (ø, ł) come out as its dash and plain letters.
  await writeNotes(page, 'Søren — Michał subs in');
  await expect(hand).toHaveText('Soren – Michal subs in');
  // Saved as typed: only the Book's drawing swaps.
  expect((await savedGame(page)).scorerNotes).toBe('Søren — Michał subs in');
});

test('both lines survive a reload and a backup round trip', async ({ page }) => {
  await book(page);
  const pick = footer(page).getByRole('combobox', { name: 'Player of the Game' });
  const first = await pick.locator('optgroup').first().locator('option').first().getAttribute('value');
  await pick.selectOption(first!);
  await writeNotes(page, 'Anderson enters after injury');
  const before = await savedGame(page);
  // Through Save Backup and Restore from Backup, as a file.
  await page.getByRole('tab', { name: 'Game' }).click();
  await page.getByRole('button', { name: 'Settings' }).click();
  const all = page.getByRole('dialog').getByRole('button', { name: 'All Settings' });
  if (await all.count()) await all.click();
  await page.getByRole('button', { name: /^Backup & Restore/ }).click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save Backup' }).click()]);
  const file = await download.path();
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await freshApp(page);
  await page.getByRole('button', { name: 'Settings' }).click();
  if (await all.count()) await all.click();
  await page.getByRole('button', { name: /^Backup & Restore/ }).click();
  await page.locator('input[type=file]').setInputFiles(file);
  await page.getByRole('dialog', { name: 'Replace Everything?' }).getByRole('button', { name: 'Restore This Backup' }).click();
  await expect.poll(async () => (await savedGame(page).catch(() => null))?.scorerNotes).toBe('Anderson enters after injury');
  expect((await savedGame(page)).playerOfGame).toBe(before.playerOfGame);
  await page.reload();
  await page.getByRole('tab', { name: 'Book' }).click();
  await expect(footer(page).locator('.bk-notes .bk-hand')).toHaveText('Anderson enters after injury');
  await expect(footer(page).locator('.bk-potg')).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} appearance`, () => {
    test.use({ colorScheme });
    test('both lines and both Adds pass contrast, the 12-point floor, and 44-point taps', async ({ page }) => {
      await book(page);
      await footer(page).scrollIntoViewIfNeeded();
      expect(await tapTargetProblems(page)).toEqual([]);
      expect(await contrastProblems(page)).toEqual([]);
      const pick = footer(page).getByRole('combobox', { name: 'Player of the Game' });
      await pick.selectOption((await pick.locator('optgroup').first().locator('option').first().getAttribute('value'))!);
      await writeNotes(page, 'Windy');
      await footer(page).scrollIntoViewIfNeeded();
      expect(await tapTargetProblems(page)).toEqual([]);
      expect(await contrastProblems(page)).toEqual([]);
      expect(wordProblems(await footer(page).innerText())).toEqual([]);
      for (const box of await footer(page).locator('.bk-potg, .bk-notes').all()) expect((await box.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await footer(page).screenshot({ path: `test-results/book-touches-${colorScheme}.png` });
    });
  });
}
