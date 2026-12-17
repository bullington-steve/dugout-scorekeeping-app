# Order: mockup of the Organ without the wheel, laid out like Apple's Music app

**Status:** Done, Dec 17: mockup published (https://claude.ai/artifact/SJRYGJqfwA4Dja7C7nucj3), pictures on `mockups` (`765e270`), [report](../reports/2026-12-17-organ-music-style-mockup.md). Waiting on Steve's five answers. Was: Ready (mockup only). Steve, Dec 17 (Head Architect chat): "Removing the wheel and going back to just a modern Apple Music looking layout might be the overall best option considering that we have your account for things being both vertical and horizontal." **Build nothing live.** This would replace the Organ's Nov 16–17 decisions (its own skin, the wheel, rows picked only with the wheel, full screen), so building it needs Steve's pick and a new yes after the mockup.
**Written by:** Head Architect, Dec 17. **Replaces, if chosen:** the O1, O2, and O3 sideways takes in [round 2](2026-12-15-handheld-mockup-2.md). The handheld Replay questions from round 2 are separate and still open.

## Why

A wheel only works at one size and one shape. Upright it fills the bottom of the screen; sideways it gets about 330 points and fights the menu. A tap-first layout in the style of Apple's Music app works the same upright, sideways, and on an iPad. It's faster in a dugout (one tap, no spinning), and it follows the house rule to match Apple's own apps.

## What stays

- **Everything the Organ does:** every menu and tune, Now Playing (time left, Up Next), the automatic Stretch and the **Stretch** button, walk-ups, the live score, the Organ's settings, and the speaker button as the one mute.
- **The sound engine:** no change. No saved-data change.
- **ScoreKept's look:** the athletic face, the button system's roles, the color jobs, the 16-point margins, 44-point taps, 7:1 contrast. No Apple product names anywhere, the Music app included (Nov 16).
- **Full screen:** the ✕ on the 16-point margin, and the status bar color following the top of the screen.

## The layout

Upright, top to bottom (like Music's Library, then Now Playing):

1. **Header:** a large title, **Organ**, with the live score small beside or under it ("▼4 · SAN 3 DOGS 5") and the ✕.
2. **Quick row:** two or three large tiles for what a scorer reaches for mid-inning: **Charge!**, **Stretch** (Take Me Out), and **Walk-Up** for the batter at the plate (named: "Walk-Up · #12 Jordan Pike"). One tap plays.
3. **The menus:** Rally, Celebrate, Pregame, Between Innings, Drama, Send-Offs, Walk-Ups, and Settings.
   - Show two ways: **(a)** ruled list rows with a chevron, like Music's Library list; **(b)** a grid of category tiles, like Music's Browse.
   - Tapping a category pushes its tune list (title, a short line, length) with a back button. Tapping a tune plays it.
4. **A mini player** floating above the bottom edge, like Music's, with the tune's name, time left, play or pause, and next. Tapping it opens the **Now Playing** sheet:
   - the tune's name big;
   - a progress bar (no scrubbing, as decided Nov 16);
   - play or pause, back, and next;
   - Up Next;
   - and "Stretch due: middle of the 5th".

**Sideways, iPhone:** the categories down the left as a sidebar, the chosen category's tunes on the right, the quick row across the top of the right side, and the mini player along the bottom of the right side. Nothing scrolls except the tune list. Nothing under the Dynamic Island or the Home indicator, on either side.

**iPad, upright and sideways:** the same split as iPhone sideways, with room for Now Playing as a third column when sideways.

## Two skins to compare

- **Skin A, like the other tabs:** cream paper by day and navy by night, tiles and rows in the button roles, the quick row as primary tiles. It reads as part of the app.
- **Skin B, the ballpark organ:** the board green behind everything, with the Organ's amber screen kept as the Now Playing panel and the mini player (amber digits for the time left), tiles in cream. It keeps the Organ feeling like its own instrument, the way the scoreboard is its own object.

Show both in Dark Mode and light. Skin B's green and amber look the same in both, like the scoreboard; only the sheet around it follows the appearance.

## Screens

Sample season, a game in progress, a tune playing:
- iPhone 16 upright (393 × 852) and sideways (852 × 393): the main screen, a category's tune list, and the Now Playing sheet;
- iPad sideways (1180 × 820) and upright (820 × 1180): the main screen;
- today's Organ upright and sideways beside the new ones.

Commit the PNGs to the `mockups` branch in `mockups/2026-12-17-organ-music/`, and publish the usual mockup page.

## Questions to put on the page for Steve

1. Drop the wheel for this layout: yes or no?
2. Skin A (like the other tabs) or Skin B (the green organ with the amber screen)?
3. The menus as list rows or as a tile grid?
4. The quick row: Charge!, Stretch, and Walk-Up, or a different three?
5. Keep the iPod-style Organ as a choice in Settings, or remove it completely? (The Head Architect suggests removing it: one Organ to test and explain.)

## Report

`reports/2026-12-17-organ-music-style-mockup.md` with the link and the questions. List every Organ decision in CLAUDE.md that this would replace, so the Decisions line can be written once Steve picks. What a teammate would notice on game day: nothing.
