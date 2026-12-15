/*
 * "iPhone" or "iPad", by device (Dec 14): words that name the device in hand say "this iPad" on
 * an iPad. Here an iPad-sized window stands in for the iPad; an iPhone-sized one still says iPhone.
 */
import { expect, test, type Page } from '@playwright/test';
import { makeBackup } from '../../src/store/backup.ts';
import { emptyData, newTeam } from '../../src/store/model.ts';
import { freshApp, key, startGame } from '../helpers/app.ts';

async function restoreWarning(page: Page) {
  const data = emptyData();
  data.teams.push(newTeam('t1', 'Harbor Hawks'));
  data.activeTeamId = 't1';
  await freshApp(page);
  await key(page, 'Restore from Backup').click();
  await page.locator('#restore-file').setInputFiles({ name: 'scorekept-backup-2026-12-01.json', mimeType: 'application/json', buffer: Buffer.from(makeBackup(data, [], new Date()).text) });
  return page.getByRole('dialog', { name: 'Replace Everything?' });
}

async function backupReminder(page: Page) {
  await freshApp(page);
  await startGame(page);
  await page.getByRole('tab', { name: 'Stats', exact: true }).click();
  return page.getByRole('complementary', { name: 'Backup Reminder' });
}

test.describe('on an iPad', () => {
  test.use({ viewport: { width: 820, height: 1180 } });

  test('the restore warning says iPad', async ({ page }) => {
    const warning = await restoreWarning(page);
    await expect(warning).toContainText('Restoring replaces everything on this iPad with this backup.');
    await expect(warning).not.toContainText('iPhone');
  });

  test('the backup reminder says iPad', async ({ page }) => {
    const reminder = await backupReminder(page);
    await expect(reminder).toContainText('if this iPad is lost or reset');
    await expect(reminder).not.toContainText('iPhone');
  });
});

test.describe('on an iPhone', () => {
  test.use({ viewport: { width: 393, height: 759 } });

  test('the restore warning and the backup reminder say iPhone', async ({ page }) => {
    await expect(await restoreWarning(page)).toContainText('on this iPhone with this backup');
    await expect(await backupReminder(page)).toContainText('if this iPhone is lost or reset');
  });
});
