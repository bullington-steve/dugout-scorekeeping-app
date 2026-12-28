# Report: Game Replay as the handheld

**Order:** [orders/2026-12-20-handheld-replay.md](../orders/2026-12-20-handheld-replay.md)
**Version:** 2026.12.27-1, commit `ad21933` on `main` (shipped together with the Discord and setup orders)
**Live:** yes. GitHub's run on `2577eb2` passed every job (unit tests and build, Chromium, WebKit, Publish to GitHub Pages). Close the app fully and reopen it to get it.
**Pictures:** `mockups/2026-12-27-replay-handheld/` on `mockups` (`d672a84`): iPhone upright and sideways in both appearances, sideways in WebKit, and iPad upright and sideways.

## Questions for Steve

1. Held sideways on your iPhone, do Back and Next land under your thumbs at the same height, with Play · Pause under Next? (yes / no; only your iPhone can say)
2. With the Handheld sound pack on, are the beeps the right loudness against the case's look? (yes / louder / softer)

## What's built

- **Round 3's thirteen lights only:** home, the three bases, the three pitch lights, left, center, and right field, and the three shallow spots. No trails, no dim figures. Lit runners keep their light; a moving ball blinks.
- **The readout ticks up** one run at a time as each runner crosses the plate (a two-run homer goes 5, 6, 7), with the inning and outs beside it in seven-segment digits.
- **The SLOW · FAST switch** is kept and remembered on this device (`scorekept:replay-speed`, never in backups).
- **REPLAY** is printed on the case. The sheet's title stays for VoiceOver; the teams and date sit at the top.
- **Beeps only with the Handheld pack,** and never with the speaker muted.
- **Sideways (H1):** Back and Next are a mirrored pair at the same height, under the thumbs; Play · Pause is under Next, across from the grille. Upright, the keys sit in one row under the field.
- **Reduce Motion:** each play jumps straight to its end, and nothing blinks or presses.
- Replaces the old Replay field drawing (MASTER_SPEC, Game Replay as the handheld).

## Tests

- `tests/unit/handheld.test.ts` (6): only the 13 lights, the last frame matches the saved score, the score steps by at most one, the two-run homer's 5-5-6-7, the play table, the sounds.
- `tests/e2e/replay.spec.ts` (17 per browser): REPLAY and the ✕ margin, lights only, the homer ticking, the switch's speed and memory, beeps only with the Handheld pack, the mute, Reduce Motion, fit in four shapes and both appearances, Back and Next mirrored at one height, Play under Next.
- The full suite before the push: 522 unit tests and 777 browser tests passed in Chromium and WebKit (1 skipped), then GitHub's own run passed.

## Saved data

None in the saved game data. One device-only key: `scorekept:replay-speed`.

## What's left

Nothing from this order.

## Game day

A teammate watching the Replay after the game sees the little handheld with the runs ticking up. Nothing changes while scoring.
