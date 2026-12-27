import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { contrastProblems, sideScroll, tapTargetProblems, wordProblems } from '../helpers/checks.ts';
import { freshApp, key, restoreFile } from '../helpers/app.ts';

const welcome = (page: Page) => page.getByRole('dialog', { name: 'Welcome to ScoreKept' });
const setup = (page: Page) => page.getByRole('dialog', { name: 'Setup' });
const next = (page: Page) => setup(page).getByRole('button', { name: 'Next', exact: true }).click();
/** With Reduce Motion PLAY BALL! still waits for its tap (Nov 25). */
const playBall = (page: Page) => page.getByRole('button', { name: 'PLAY BALL!' }).click();

async function checks(page: Page): Promise<void> {
  expect(await contrastProblems(page)).toEqual([]);
  expect(await tapTargetProblems(page)).toEqual([]);
  expect(wordProblems(await page.locator('body').innerText())).toEqual([]);
  expect(await sideScroll(page)).toBe(0);
}

test('first launch: PLAY BALL!, then the welcome screen', async ({ page }) => {
  await freshApp(page, { welcome: true });
  const play = page.getByRole('button', { name: 'PLAY BALL!' });
  await expect(play).toBeVisible();
  await play.click();
  // The bases round, the numbers flip, and the welcome slides in.
  await expect(page.locator('.wl-base-home.on')).toHaveCount(1, { timeout: 6000 });
  await expect(welcome(page)).toBeVisible({ timeout: 8000 });
  await expect(welcome(page).getByText('Your dugout scorebook.')).toBeVisible();
});

test.describe('with Reduce Motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('setup end to end, then the basics tour, then the team', async ({ page }) => {
    await freshApp(page, { welcome: true });
    // Reduce Motion: PLAY BALL! stands still; the tap goes straight to the welcome (Nov 25).
    await page.getByRole('button', { name: 'PLAY BALL!' }).click();
    await expect(welcome(page)).toBeVisible();
    await welcome(page).getByRole('button', { name: 'Set Up My Team' }).click();
    // Someone new answers two questions first (Dec 20).
    await expect(setup(page).getByRole('heading', { name: 'What Are You Setting Up?' })).toBeVisible();
    await expect(setup(page).locator('.wl-step-count')).toHaveText('Step 1 of 9');
    await setup(page).getByRole('radio', { name: /^Your Team/ }).click();
    await next(page);
    await setup(page).getByRole('radio', { name: /^I Coach/ }).click();
    await next(page);
    await expect(setup(page).getByRole('heading', { name: 'Name Your Team' })).toBeVisible();
    await setup(page).getByLabel('Team Name').fill('Thunder');
    await setup(page).getByLabel('Short Name').fill('thu');
    await expect(setup(page).locator('.tm-bug')).toContainText('THU');
    await next(page);
    await setup(page).getByRole('radio', { name: 'Maroon' }).first().click();
    await next(page);
    await setup(page).getByRole('button', { name: /^Scorekeeper Mode/ }).click();
    await next(page);
    await expect(setup(page).getByLabel('Rule Set')).toBeVisible();
    await next(page);
    await setup(page).getByRole('button', { name: 'Blue Pen' }).click();
    await next(page);
    // Return adds the next player.
    await setup(page).getByLabel('Name', { exact: true }).fill('Sam');
    await setup(page).getByLabel('Name', { exact: true }).press('Enter');
    await setup(page).getByLabel('Name', { exact: true }).nth(1).fill('Pat');
    await next(page);
    await expect(setup(page).getByRole('heading', { name: 'Ready to Play Ball' })).toBeVisible();
    await expect(setup(page).locator('.wl-summary')).toContainText('Thunder · 2 players');
    await expect(setup(page).locator('.wl-summary')).toContainText('Scorekeeper Mode');
    await expect(setup(page).locator('.wl-summary')).toContainText('blue pen');
    await setup(page).getByRole('button', { name: 'Go to My Team' }).click();

    // The basics tour runs, switching tabs itself, and skips what isn't on screen yet.
    const card = page.locator('.tr-card');
    // The count counts only the cards that show (Nov 25).
    await expect(card).toContainText(/The Basics · 1 of [1-9]$|The Basics · 1 of [1-9]\D/);
    const total = Number((await card.locator('.tr-count').textContent())!.match(/of (\d+)/)![1]);
    for (let i = 0; i < 12 && (await card.count()); i++) {
      if (i === total - 1) await expect(card.locator('.tr-count')).toHaveText(`The Basics · ${total} of ${total}`);
      const button = card.getByRole('button', { name: /^(Next|Done)$/ });
      await button.click();
    }
    await expect(card).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Thunder' })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Sam/ })).toBeVisible();
    // Finished tours get a ✓.
    await page.getByRole('tab', { name: 'Game' }).click();
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('button', { name: /^Tutorials/ }).click();
    await expect(page.getByRole('button', { name: /^The Basics ✓/ })).toBeVisible();
    // A finished setup doesn't come back on the next launch.
    await page.reload();
    await expect(welcome(page)).toHaveCount(0);
  });

  test('Look Around with Sample Data First, and Skip Setup', async ({ page }) => {
    await freshApp(page, { welcome: true });
    await playBall(page);
    await welcome(page).getByRole('button', { name: 'Look Around with Sample Data First' }).click();
    await expect(page.getByRole('region', { name: 'Scoreboard' })).toBeVisible();
    await page.reload();
    await expect(welcome(page)).toHaveCount(0);

    await freshApp(page, { welcome: true });
    await playBall(page);
    await welcome(page).getByRole('button', { name: 'Set Up My Team' }).click();
    await setup(page).getByRole('button', { name: 'Skip Setup' }).click();
    await expect(page.getByRole('tab', { name: 'Team' })).toHaveAttribute('aria-selected', 'true');
    await page.reload();
    await expect(welcome(page)).toHaveCount(0);
  });

  test('Run the Welcome Setup Again from Settings', async ({ page }) => {
    await freshApp(page);
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('button', { name: /^Run the Welcome Setup Again/ }).click();
    await expect(welcome(page)).toBeVisible();
    await welcome(page).getByRole('button', { name: 'Close' }).click();
    await expect(welcome(page)).toHaveCount(0);
  });
});

test.describe('in Safari on iPhone', () => {
  test.use({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1', reducedMotion: 'reduce' });

  test('the Add to Home Screen guide comes first, once', async ({ page }) => {
    await freshApp(page, { welcome: true });
    const guide = page.getByRole('dialog', { name: 'Add ScoreKept to Your Home Screen' });
    await expect(guide).toBeVisible();
    // iOS 26 (Safari 26): the More button, •••, beside the address bar (Nov 25).
    await expect(guide).toContainText('Tap ••• beside the address bar.');
    await expect(guide.locator('.hs-draw')).toHaveCount(4);
    await checks(page);
    await guide.getByRole('button', { name: 'Close' }).click();
    await playBall(page);
    await expect(welcome(page)).toBeVisible();
    await welcome(page).getByRole('button', { name: 'Set Up My Team' }).click();
    await setup(page).getByRole('button', { name: 'Skip Setup' }).click();
    await page.reload();
    await expect(guide).toHaveCount(0);
    await page.getByRole('tab', { name: 'Game' }).click();
    // It's in Settings for later.
    await page.getByRole('button', { name: 'Settings' }).click();
    await expect(page.getByRole('button', { name: /^Add to Home Screen/ })).toBeVisible();
  });
});

test('the weekly backup reminder: on Team, never on Game, and Not Now hides it', async ({ page }) => {
  await freshApp(page);
  await key(page, 'Restore from Backup').click();
  const fixture = readFileSync(new URL('../fixtures/v1-backup-made-up.json', import.meta.url), 'utf8');
  await restoreFile(page, 'scorekept-backup-2026-10-08.json', fixture);
  await page.getByRole('dialog', { name: 'Backup & Restore' }).getByRole('button', { name: 'Close' }).click();
  const nudge = page.getByRole('complementary', { name: 'Backup Reminder' });
  await expect(nudge).toBeHidden();
  await page.getByRole('tab', { name: 'Team' }).click();
  await expect(nudge).toBeVisible();
  await nudge.getByRole('button', { name: 'Not Now' }).click();
  await expect(nudge).toBeHidden();
  await page.getByRole('tab', { name: 'Stats' }).click();
  await expect(nudge).toBeHidden();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} appearance`, () => {
    test.use({ colorScheme, reducedMotion: 'reduce' });

    test('welcome, every setup step, and the tour card: contrast, taps, words', async ({ page }) => {
      await freshApp(page, { welcome: true });
      // The still PLAY BALL! screen passes too, then the welcome.
      await checks(page);
      await playBall(page);
      await checks(page);
      await page.screenshot({ path: `test-results/welcome-${colorScheme}.png` });
      await welcome(page).getByRole('button', { name: 'Set Up My Team' }).click();
      for (let step = 0; step < 9; step++) {
        if (step < 2) await setup(page).getByRole('radio').first().click();
        await checks(page);
        if (step === 0) await page.screenshot({ path: `test-results/setup-${colorScheme}.png` });
        if (step < 8) await next(page);
      }
      await setup(page).getByRole('button', { name: 'Go to My Team' }).click();
      await expect(page.locator('.tr-card')).toBeVisible();
      // The tour just switched tabs: let the tab's gold pill finish fading in.
      await page.waitForTimeout(400);
      await checks(page);
      await page.screenshot({ path: `test-results/tour-${colorScheme}.png` });
    });
  });
}

test('the intro: PLAY BALL! screen passes the checks', async ({ page }) => {
  await freshApp(page, { welcome: true });
  await expect(page.getByRole('button', { name: 'PLAY BALL!' })).toBeVisible();
  expect(await tapTargetProblems(page)).toEqual([]);
  expect(await contrastProblems(page)).toEqual([]);
  await page.screenshot({ path: 'test-results/intro.png' });
});

test.describe('the install steps follow the iPhone’s release (Nov 25)', () => {
  const ua = (v: string) => `Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${v} Mobile/15E148 Safari/604.1`;
  for (const [version, first, drawings] of [
    ['27.1', 'Tap ≡ at the left of the address bar.', 4],
    ['26.1', 'Tap ••• beside the address bar.', 4],
    ['18.6', 'Tap Share in Safari’s toolbar.', 3],
  ] as const) {
    test.describe(`Safari ${version}`, () => {
      test.use({ userAgent: ua(version), reducedMotion: 'reduce' });
      test(`step 1 is “${first}”, with a drawing per step`, async ({ page }) => {
        await freshApp(page, { welcome: true });
        const guide = page.getByRole('dialog', { name: 'Add ScoreKept to Your Home Screen' });
        await expect(guide.locator('.hs-step').first()).toContainText(first);
        await expect(guide.locator('.hs-draw')).toHaveCount(drawings);
        await expect(guide).toContainText('Add to Home Screen');
        if (version !== '18.6') await expect(guide).toContainText('Open as Web App');
        await checks(page);
      });
    });
  }
});

// ---- "What are you setting up?" (Dec 20) ---------------------------------------------------------

async function toQuestions(page: Page): Promise<void> {
  await freshApp(page, { welcome: true });
  await playBall(page);
  await welcome(page).getByRole('button', { name: 'Set Up My Team' }).click();
}

const saved = (page: Page) =>
  page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('scorekept:data')!) as {
      defaults: { mode: string; ruleSetId: string };
      prefs: { bigKeys?: boolean };
      teams: { name: string; league: { ruleSetId: string }; players: { name: string }[] }[];
    };
    return { mode: d.defaults.mode, bigKeys: d.prefs.bigKeys === true, rules: d.teams[0]?.league.ruleSetId, team: d.teams[0]?.name, players: d.teams[0]?.players.map((p) => p.name) };
  });

test.describe('the first two questions', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const [job, mode, bigKeys] of [
    ['I Play', 'dugout', true],
    ['I Coach', 'dugout', false],
    ['I Keep the Book', 'scorekeeper', false],
  ] as const) {
    test(`${job} sets ${mode === 'dugout' ? 'Dugout Mode' : 'Scorekeeper Mode'}${bigKeys ? ' with Larger Keys' : ''}`, async ({ page }) => {
      await toQuestions(page);
      await setup(page).getByRole('radio', { name: /^Your Team/ }).click();
      await next(page);
      await expect(setup(page).getByRole('heading', { name: 'What’s Your Job on Game Night?' })).toBeVisible();
      await setup(page).getByRole('radio', { name: new RegExp(`^${job}`) }).click();
      await expect(setup(page).getByRole('radio', { name: new RegExp(`^${job}`) })).toHaveAttribute('aria-checked', 'true');
      await next(page);
      const s = await saved(page);
      expect(s.mode).toBe(mode);
      expect(s.bigKeys).toBe(bigKeys);
      // The How Do You Score? step shows the mode already picked.
      await next(page);
      await next(page);
      await expect(setup(page).getByRole('button', { name: mode === 'dugout' ? /^Dugout Mode/ : /^Scorekeeper Mode/ })).toHaveAttribute('aria-pressed', 'true');
    });
  }

  test('A Kids’ Team starts on the closest kid-friendly rules and says so', async ({ page }) => {
    await toQuestions(page);
    await setup(page).getByRole('radio', { name: /^A Kids’ Team/ }).click();
    await next(page);
    expect((await saved(page)).rules).toBe('basic');
    for (let i = 0; i < 4; i++) await next(page);
    await expect(setup(page).getByRole('heading', { name: 'League Rules' })).toBeVisible();
    await expect(setup(page).getByLabel('Rule Set')).toHaveValue('basic');
    await expect(setup(page).locator('.wl-kids')).toContainText('Basic Slowpitch');
  });

  test('A Pickup Game skips the season steps and goes straight to the coin toss', async ({ page }) => {
    await toQuestions(page);
    await setup(page).getByRole('radio', { name: /^A Pickup Game/ }).click();
    // Three steps now: the two questions and who's playing; then the game.
    await expect(setup(page).locator('.wl-step-count')).toHaveText('Step 1 of 3');
    await next(page);
    await setup(page).getByRole('radio', { name: /^I Play/ }).click();
    await next(page);
    await expect(setup(page).getByRole('heading', { name: 'Add Your Players' })).toBeVisible();
    await setup(page).getByLabel('Name', { exact: true }).fill('Sam Ortiz');
    await setup(page).getByRole('button', { name: 'Start the Game' }).click();
    await expect(setup(page)).toHaveCount(0);
    await expect(page.getByRole('dialog', { name: 'New Game' })).toBeVisible();
    // No tour on the way to a pickup game.
    await expect(page.locator('.tr-card')).toHaveCount(0);
    const s = await saved(page);
    expect(s.team).toBe('Pickup');
    expect(s.players).toEqual(['Sam Ortiz']);
  });

  test('Skip Setup still works from the first question', async ({ page }) => {
    await toQuestions(page);
    await setup(page).getByRole('button', { name: 'Skip Setup' }).click();
    await expect(setup(page)).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'My Team' })).toBeVisible();
  });

  test('someone with a team already never sees the questions', async ({ page }) => {
    await toQuestions(page);
    await setup(page).getByRole('button', { name: 'Skip Setup' }).click();
    await expect(setup(page)).toHaveCount(0);
    await page.evaluate(() => {
      const d = JSON.parse(localStorage.getItem('scorekept:data')!) as { teams: { players: unknown[] }[] };
      d.teams[0]!.players.push({ id: 'p1', name: 'Sam Ortiz', number: '7', positions: [6] });
      localStorage.setItem('scorekept:data', JSON.stringify(d));
    });
    await page.reload();
    await page.getByRole('button', { name: 'Settings' }).click();
    const all = page.getByRole('dialog').getByRole('button', { name: 'All Settings' });
    if (await all.count()) await all.click();
    await page.getByRole('button', { name: 'Run the Welcome Setup Again' }).click();
    await welcome(page).getByRole('button', { name: 'Set Up My Team' }).click();
    await expect(setup(page).getByRole('heading', { name: 'Name Your Team' })).toBeVisible();
    await expect(setup(page).locator('.wl-step-count')).toHaveText('Step 1 of 7');
  });
});
