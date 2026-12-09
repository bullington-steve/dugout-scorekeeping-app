# Report: handoff setup

**Order:** [orders/2026-12-09-handoff-setup.md](../orders/2026-12-09-handoff-setup.md)
**Version:** 2026.12.09-2 · **Commit:** `e6e8b2e` on `main` · **Live:** after GitHub's test-and-deploy run finishes
**Tests:** 470 unit tests passed (1 skipped), 641 screen tests passed in Chromium and WebKit; GitHub ran them again before publishing

## Questions for Steve

1. **Delete `scout-mockup` yourself?** It's fully merged into `main`, but this session's GitHub access refuses branch deletes (403). On GitHub: the repo's **Branches** page, then the trash can beside `scout-mockup`. Yes or no.

## What changed

- **CLAUDE.md** names the handoff branch in all three places the order asked for:
  - The session start, under "Read this file first": fetch `handoff` and read `BOARD.md` and every Ready order.
  - How to work with Steve: the order's wording, plus never merging `handoff` into `main`, keeping it out of Pages and the offline copy, and the bot writing only `reports/` and Status lines there.
  - Decisions: the Dec 9 handoff-branch line, word for word from the order.
- **Deploy check:** the workflow still runs only on pushes to `main` (`on: push: branches: [main]`), so `handoff` never goes live. The offline copy lists only files from the `main` build.
- **BACKLOG duplicates removed**, nothing dropped:
  - The first "Next up" list's team logos, realistic board, and setup question now point to the second list. Edge-to-edge and iPad split view are marked built.
  - The repeated "Nov 13" sentence in Sheet music hunt.
  - Funiculì and the anthem with the 1812 finale were each listed twice, once as still wanted, though both are built. The stale entries are gone.
  - "Check from-memory tunes" and "The rest of The Base Ball Polka" repeated Sheet music hunt.
  - "Tunes to add" merged into "New public-domain tunes", with Hava Nagila, La Cucaracha, and Flight of the Bumblebee carried over.
  - The two whole-words entries are now one.
  - The third-copy handwriting note was listed twice.
  - Game Replay is marked built.
  - The stale "Still open from before" line is gone.

## Carry-overs

### Service worker: an app left open when a new version lands (finished)

No earlier report existed, so I traced the code. What happens today:

- **Data:** every play is saved the moment it's scored. A reload or relaunch mid-game picks up the same game, and migrations run on load.
- **When a new version loads:** opening the app asks the network for the page first (4-second limit). So a new version shows up only when the app is opened or reloaded, never on its own while you're scoring.
- **The gap (fixed):** a new offline copy took over at once and deleted the old one. An app still open on the old version then couldn't load files it hadn't fetched yet: the handwriting font before the Book's first opening, and the sample season. GitHub Pages had already removed the old files. The realistic case is a weak signal at the field. The page falls back to the saved copy after 4 seconds, and the update finishes a moment later. Result: the Book in a plain font until a relaunch.
- **Fix (2026.12.09-2):** the newest older copy is kept until the next version. An offline launch opens this version's page by name; the old lookup searched every copy oldest first and would have found the older page.
- **Tests:** four new unit tests in `tests/unit/sw.test.ts`. Three of them fail against the old service worker, so they catch the problem. Written up as LESSONS 137 and in MASTER_SPEC §16.
- **Only Steve can confirm on the iPhone:** with the app open, wait for a push to go live, open the Book, and check the handwriting.

### BACKLOG duplicates (finished)

See above.

### `scout-mockup` (not deleted)

Fully merged: every commit on it is already on `main`. Deleting it was refused (see Questions).

## Saved data

No change. No new keys.

## What's left

Nothing from this order except deleting `scout-mockup`.

## What a teammate would notice on game day

Nothing. If an update lands while the app is open, the handwriting and everything else keep showing until it's closed.
