# Order: build Game Replay as the handheld (round 3)

**Status:** Done, Dec 27: 2026.12.27-1, commit `ad21933` on `main`, live, pictures on `mockups` in `mockups/2026-12-27-replay-handheld/` (`d672a84`), [report](../reports/2026-12-20-handheld-replay.md). Was: Ready. Steve's answers on the decision desk, Dec 20 (round 2026-12-20):
- lights: round 3;
- score: tick up as runs score;
- switch: keep;
- beeps: yes, with the Handheld pack;
- title: REPLAY on the case;
- sideways: "H1 with the buttons swapped so the reverse & forward line up."

**Written by:** Head Architect, Dec 20.
**Built from:** [round 3 order](2026-12-17-handheld-mockup-3.md), its report and page (`mockups/2026-12-17-handheld-3/`), and round 2 for the case details.
**Saved data:** none. The SLOW · FAST setting is remembered on this device only, outside the saved store and outside backups. If you find it has to live in the store, stop and list it.
**App version bump:** yes, with README (and its Replay screenshot if there is one), Help (Game Replay), What's New, MASTER_SPEC, and a Decisions line in CLAUDE.md.

## Build exactly round 3, with these picks

1. **Only the real lights:** 4 base LEDs, a 3-step pitch lane, and 6 fielding spots, nothing else lit. No trails, no dim sockets, no fielder rings. Off LEDs are not drawn. The printed playfield and the white figures stay still. The play table from the round 3 report decides which spot each play uses.
2. **The readout ticks up:** each play starts at the score before it, and a run is added the moment that runner's blip reaches home. The final score shows only after the last run of that play.
3. **SLOW · FAST switch on the case:** a real two-position control, 44 points tall, read by VoiceOver as a switch, remembered on this device.
4. **Beeps:** when Handheld is the chosen sound pack, a short tick per LED step and the pack's cue at the end of each play. Any other pack plays nothing in Replay. The speaker button mutes everything.
5. **REPLAY printed on the case** in the slanted label style. VoiceOver reads the sheet as "Game Replay." The red ✕ stays on the 16-point margin.
6. **Sideways is H1, with one change.** Back and Next must line up: put them as a mirrored pair at the same height on opposite grips (Back on the left, Next on the right). Play / Pause goes to the spot that leaves the pair symmetrical. Put before-and-after screenshots of this in the report, and say where Play / Pause landed.
7. **iPad:** H1 sideways, as in the round 3 page. Upright iPad uses the upright case.
8. **The play's words** stay under the case in the athletic face, so reading and VoiceOver never depend on the lights.

## Rules kept

- **Own design.** No copy of any real unit's case outline, field shape, ribbed border, key layout, wordmark, or name. No Mattel anything.
- **Colors** (case tan, brown print, LED red, key blue and red, smoked window) live only inside the handheld, as named `PICTURE` tokens.
- **Accessibility:** 7:1 for text a teammate reads, 12 points minimum, 44-point taps, the red-green check.
- **Reduce Motion:** no blinking and no stepping, just the end of each play.
- **Fit:** fits with no scrolling on an iPhone 16 upright and sideways, and on an iPad both ways.

## Tests

- Only the 13 LEDs can ever light.
- The readout ticks run by run on a two-run homer.
- The switch changes the step speed and is remembered.
- Beeps fire only with the Handheld pack.
- Reduce Motion shows end positions.
- Back and Next sit at the same height sideways.
- Every tap target is at least 44 points.
- The fit checks above.
- Every existing Replay test still passes.

## Report

`reports/2026-12-20-handheld-replay.md`, with screenshots on the `mockups` branch. Only Steve can confirm on his iPhone: the blink speed feels right, the beeps aren't harsh, and the sideways keys sit well under his thumbs. What a teammate would notice on game day: nothing during a game; Watch Replay in the Book looks like a pocket ballgame.
