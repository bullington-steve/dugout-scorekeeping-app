# Order: build the Organ without the wheel (Skin B, list rows)

**Status:** Done, Dec 17: 2026.12.17-1, commit `ecf1c49` on `main`, pictures on `mockups` (`2b552c7`), [report](../reports/2026-12-17-organ-without-wheel.md). Was: Ready. Steve's yes, Dec 17 (Head Architect chat: "Yea, put it on the board", answering "yes, Skin B with your fixes").
**Written by:** Head Architect, Dec 17.
**Built from:** the mockup ([page](https://claude.ai/artifact/SJRYGJqfwA4Dja7C7nucj3), `mockups/2026-12-17-organ-music/`) and [its report](../reports/2026-12-17-organ-music-style-mockup.md).
**Saved data:** none expected. If anything the old Organ saved (a last menu, a wheel position) is no longer used, leave it ignored rather than deleting it, and say so in the report. If any step would change what's saved, stop and list it.
**App version bump:** yes, with README (and its Organ screenshot), Help (the Organ section, the 200-word block becomes short), What's New, MASTER_SPEC (Organ), and a Decisions line in CLAUDE.md.

## Steve's picks

1. **Drop the wheel.** The iPod-style Organ is removed, not kept as a choice in Settings.
2. **Skin B:** the board green behind everything, the amber screen as the Now Playing panel and the mini player, and cream tiles. It looks the same in both appearances, like the scoreboard; only the status bar and the sheet edge follow the appearance.
3. **Menus as list rows,** with a tune count and a chevron (the mockup's "B list").
4. **The quick row as shown:** **Charge!**, **Stretch** (Take Me Out), and **Walk-Up** for the batter at the plate. Each plays in one tap.

## Build it as in the mockup

- **Upright:**
  - the large title **Organ**, with the live score under it and the ✕ on the 16-point margin;
  - the quick row;
  - MENUS, then Rally, Celebrate, Pregame, Between Innings, Drama, Send-Offs, Walk-Ups, and Settings as rows;
  - a category pushes its tune list (number, title, credit, length), and a tap plays;
  - the mini player floating above the bottom edge (name, time left, Up Next, pause, next, a thin progress line), which opens Now Playing (the amber panel, the name big, a progress bar with no scrubbing, back, pause, next, Up Next, and "Stretch due").
- **iPhone sideways:**
  - the menus down the left;
  - the chosen menu's tunes on the right, under the quick row;
  - the mini player along the bottom of the right side;
  - Settings as a gear beside the ✕ (the mockup's choice, so seven rows fit at 44 points);
  - only the tune list scrolls.
- **iPad:** the same split; sideways, Now Playing is a third column.
- **Everything else the Organ does stays the same:**
  - the automatic Stretch and its timing (Nov 16);
  - walk-ups;
  - the Organ's settings;
  - the live score;
  - the green status bar while it's open;
  - the speaker button as the one mute;
  - the sound engine itself.

## Head Architect's fixes (Steve's yes)

1. **The Settings icon sideways** is the app's own gear, from the icon set at `--icon-stroke`, not the sun-like icon in the mockup.
2. **Nothing hides behind the mini player.** Every list (menus, tunes, Settings) scrolls far enough that its last row sits fully above the mini player, upright and sideways. Add a test like the tab bar's bottom-clearance test.
3. **The Walk-Up tile always names the batter.** Upright it reads "Walk-Up · #12 Jordan Pike". Where space is short (sideways, the largest text), it drops to "#12 Pike", then "#12". It never shows just "Walk-Up" while a batter is up. With no game in progress it reads "Walk-Ups" and opens that menu.

## Tests

- Replace the wheel's tests with:
  - one tap on a tune plays it;
  - Back returns to the menus;
  - the quick tiles play;
  - the mini player opens Now Playing;
  - the Stretch still fires on time, and never twice;
  - VoiceOver names for every row, tile, and button (rows as buttons, Now Playing's progress as a progress bar with time left).
- **Fit:**
  - iPhone 16 upright and sideways, and iPad upright and sideways, with no page scrolling except the lists;
  - 44-point taps everywhere;
  - text at least 12 points and 7:1 contrast, the amber on green included;
  - nothing under the Dynamic Island or the Home indicator on either side.
- Reduce Motion: no slide when a menu pushes; a plain swap.
- The Content Security Policy, frame guard, and every other test still pass.
- Remove the wheel's code, styles, and tests rather than leaving them unused.

## Decisions line for CLAUDE.md

One line for Dec 17 that replaces the Organ parts of these decisions, as the mockup report lists them:
- Nov 16 (Organ) and Nov 16 (Organ live check);
- Nov 17 (Organ follow-up, correction, wheel feel, full screen, frame corners).

It keeps the full screen, the green status bar, no Apple product names, no scrubbing, and the Stretch rules.

## Report

`reports/2026-12-17-organ-without-wheel.md`, with before-and-after screenshots on the `mockups` branch. Only Steve can confirm on his iPhone: one tap plays fast enough mid-inning, the mini player is easy to reach, and sideways looks right. What a teammate would notice on game day: the scorer's Organ is a tap list instead of a wheel.
