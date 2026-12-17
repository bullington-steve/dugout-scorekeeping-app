# Report: the Organ without the wheel (Skin B)

**Order:** [orders/2026-12-17-organ-without-wheel.md](../orders/2026-12-17-organ-without-wheel.md)
**Version:** 2026.12.17-1, commit `ecf1c49` on `main`
**Live:** yes. GitHub's run on `ecf1c49` passed every job (unit tests and build, Chromium, WebKit, Publish to GitHub Pages).
**Pictures:** before and after on `mockups`, in `mockups/2026-12-17-organ-built/` (`2b552c7`).

## What's built

- **The wheel is gone,** not kept as a choice. Its code, styles, `--cw-*` tokens, the haptic tick (`src/ui/haptics.ts`), and its click sound are removed. The sound engine, walk-ups, the automatic Stretch and its timing, the Organ's settings, the speaker as the one mute, and the green status bar are unchanged.
- **Skin B:** board green behind everything, cream tiles with a lip, and the amber screen for the mini player and Now Playing. It's the same in both appearances, using new `--om-*` tokens in the fixed set, all pointing at the locked palette.
- **Upright:**
  - the large title **Organ** with the live score under it (VoiceOver reads it in words) and the ✕ on the 16-point margin;
  - the quick row: **Charge!**, **Stretch** (Take Me Out), and **Walk-Up**;
  - MENUS, then the seven menus and Settings as rows, each with a count and a chevron;
  - a menu pushes its tune list (number, title, credit, length) under **‹ Organ**;
  - a tap plays, and a second tap on the playing tune stops it; the playing row shows bars and a gold name, never color alone.
- **Mini player:** the name, time left and Up Next, Pause / Play, and Next, with a thin progress line. With nothing played it reads Not Playing, and its keys are dimmed with the reason given to VoiceOver. It opens **Now Playing**: the amber screen, the name, a progress bar with no scrubbing (VoiceOver reads time left), Back, Pause, Next, Up Next, and "Stretch due: middle of the 5th" (or "Stretch played this game").
- **iPhone sideways:**
  - the seven menus at 44 points down the left;
  - the tiles, then the chosen menu's tunes, on the right;
  - the app's own gear beside the ✕ (fix 1);
  - the mini player under the tunes;
  - Now Playing with the screen on the left and the controls on the right.
- **iPad:** the same split. Sideways, Now Playing is a third column and the mini player steps aside.
- **Fix 2:** every list scrolls until its last row clears the mini player (tested).
- **Fix 3:** the Walk-Up tile names the batter at the plate, "#12 Jordan Pike", then "#12 Pike", then "#12", checked against the tile's real width. With no game it reads Walk-Ups and opens that menu.

## Saved data

None. The old Organ saved nothing (no last menu or wheel position), so there was nothing to leave ignored. Still schema 6, no new keys.

## Tests

- New `tests/e2e/organ.spec.ts`, in Chromium and WebKit:
  - a tap plays and stops, and Back returns to the menus;
  - the three tiles play;
  - the mini player opens Now Playing (named buttons, a progress bar with time left, no slider);
  - the Stretch is due in the right inning and is marked played once it plays;
  - the Walk-Up names, including under the largest text at 320 points;
  - Walk-Ups with no game;
  - Settings and the sideways gear.
- **Fit:** iPhone upright (393 × 852 with the Island and Home indicator as safe areas), iPhone sideways (59 on both sides, 21 at the bottom), and iPad upright and sideways, each in both appearances. Each checks nothing under a safe area, 44-point taps, 12-point text, 7:1 contrast (amber on green included), and no page scroll, for both the Organ and Now Playing.
- **Clearance:** the last row of every list clears the mini player, upright, sideways, and on iPad. Reduce Motion gives a plain swap.
- The sideways test was rewritten for the new layout, and the wheel's tests were removed. `--safe-left` and `--safe-right` were added beside `--safe-top` and `--safe-bottom` so the tests can stand in for the Island sideways.
- **Full run:** unit 508 passed, 1 skipped. Browsers 697 passed, 1 skipped, in Chromium and WebKit. The CSP, frame guard, contrast, and parity checks all pass.

## Docs

- What's New: "The Organist Takes Requests".
- Help: the Organ section is two short paragraphs.
- README: the summary, a new Organ screenshot, and a line for Steve to check.
- MASTER_SPEC: "Organ without the wheel"; the old Organ entries are marked as replaced.
- BACKLOG: the Built line.
- CLAUDE.md: the Dec 17 Decisions line, replacing the Organ parts of Nov 16, Nov 17, and Dec 9.

## Only Steve can confirm, on his iPhone

- One tap plays fast enough mid-inning.
- The mini player is easy to reach.
- Sideways looks right.

**Game day:** the scorer's Organ is a tap list instead of a wheel.
