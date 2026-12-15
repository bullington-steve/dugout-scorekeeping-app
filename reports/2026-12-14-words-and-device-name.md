# Report: the writer's Dec 14 fixes, and "iPhone" or "iPad" by device

**Order:** [orders/2026-12-14-words-and-device-name.md](../orders/2026-12-14-words-and-device-name.md)
**Version:** 2026.12.15-1 · **Commit:** `a354f12` on `main` · **Live:** yes, GitHub's test-and-deploy run passed and published it
**Tests:** 499 unit tests passed (1 skipped); 671 screen tests passed in Chromium and WebKit, including the new weather, device-word, and Handheld tests

## Questions for Steve

None.

## 1. The writer's fixes, word for word

| # | Where | Now reads |
|---|---|---|
| N4 | `src/content/help.ts`, Privacy | "A backup holds only names, games, settings, and sounds, never anything that runs. Restoring one replaces everything ScoreKept has, so save your own first. Deleting ScoreKept…" |
| N5 | `src/ui/team/tools.ts:41`, Depth Chart | "A position tagged Only 1 or None needs someone else who can play it." |
| N6 | `src/ui/welcome/tours.ts:35`, the Game tour card | "Score the game here, with the scoreboard and the scoring buttons." |
| N7 | `src/content/help.ts`, the sideways paragraph | "Turn your iPhone or iPad sideways and every tab uses the width. Scout and Team show the list on the left and the chosen team or player on the right; tap another to swap. They do the same on an iPad held upright." |
| N8 | `src/content/help.ts`, How ScoreKept Scores | "…all in one ink…" |
| N8 | `src/content/help.ts`, the Book's marks | "A heavy slash across the corner…" |

## 2. "iPhone" or "iPad", by device

**The helper:** `deviceName()` in `src/ui/platform.ts`. It returns "iPad" when the device reports itself as one (iPadOS's own report, the same check `isIPad()` already used). When the device says nothing (a computer, or a test browser), it falls back to the layout code's size rule: a short side of 600 points or more means iPad. Otherwise it returns "iPhone".

**Lines that now use it (12):**

| File | Line |
|---|---|
| `src/ui/backup.ts` | "No backup yet on this iPad." |
| `src/ui/backup.ts` | "…Restoring replaces everything on this iPad with this backup." (the restore warning) |
| `src/ui/shell.ts` | "This iPad is out of space… free up space in Settings, General, iPad Storage." |
| `src/ui/shell.ts` | "Your season isn't backed up yet. A backup keeps it safe if this iPad is lost or reset." (the backup reminder) |
| `src/ui/game/screen.ts` | "A backup keeps this season safe if anything happens to this iPad." |
| `src/ui/settings.ts` | Keep Screen On: "This iPad keeps the screen on by itself." |
| `src/ui/settings.ts` | Keep Screen On: "This iPad needs a tiny silent video playing to stay on…" |
| `src/ui/settings.ts` | Send Feedback: "3 noted on this iPad, the latest…" |
| `src/ui/settings.ts` | Send Feedback: "No problems noted on this iPad…" |
| `src/ui/sound/walkup.ts` | "Song.mp3 is saved on this iPad and goes in your backups." |
| `src/ui/share/share.ts` | Discord: "These links stay on this iPad…" |
| `src/ui/welcome/welcome.ts` | the welcome tip: "Your season lives only on this iPad." |

**Help** is one text for both devices, so it says "your iPhone or iPad" or "this device" (in `src/content/help.ts`):
- Privacy: "stays on your iPhone or iPad"; "The links stay on this device" (also in the Discord paragraph).
- Known Issues: "Your scores live on one iPhone or iPad. There's no syncing between devices yet."
- The tab bar ("when your iPhone or iPad is upright") and the sideways paragraph (N7).
- The Book zoom: "remembers your pick on this device".
- Add to Calendar: "puts every game still to play in Calendar".
- Sounds: "with your iPhone or iPad set to Silent".
- Share: "because the share sheet drops the text when both go together".
- Send Feedback: "if something has gone wrong on this device".
- Offline: "a full copy on your iPhone or iPad".
- Backups: "Everything stays on your iPhone or iPad… whether your iPhone or iPad is protecting the app's storage".
- The icon: "your iPhone or iPad keeps the old one".

**Left as written, per the order:**
- The install guide's iPhone steps and "matched to your iPhone's iOS version".
- Every older What's New entry.
- "iPhone Settings, Accessibility, Spoken Content" in the PA announcer note, which names the Settings app's path.
- "as it sounds best from iPhone" in Big Speaker Mode.

**Test:** `tests/e2e/device-words.spec.ts`. In an 820 × 1180 window, the restore warning and the backup reminder say "iPad" and not "iPhone". At 393 × 759 they say "iPhone". Both browsers.

## Saved data

None.

## What a teammate would notice on game day

On an iPad, the app says iPad.
