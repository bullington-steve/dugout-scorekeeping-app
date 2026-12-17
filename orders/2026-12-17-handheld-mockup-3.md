# Order: handheld Replay, mockup round 3 (only the lights a real one had)

**Status:** Done, Dec 17: mockup published (https://claude.ai/artifact/KgDyc4bgek7LyzFgBDfuD9), pictures on `mockups` (`2b552c7`), [report](../reports/2026-12-17-handheld-mockup-3.md). Waiting on Steve's five answers. Was: Ready (mockup only). Steve, Dec 17 (Head Architect chat): "I'd still like to see the replay looking more old school. Only the functionality that it would have actually had as far as the lights on the board, etc. don't need trailing lines or dim player circles if this didn't have those." He sent a second photo of the 1978 handheld for reference. **Build nothing live.**
**Written by:** Head Architect, Dec 17. **Follows:** [round 2](2026-12-15-handheld-mockup-2.md) and [its report](../reports/2026-12-15-handheld-mockup-2.md). The Organ part of round 2 is settled separately.

## What a real one could show

A late-1970s LED ballgame had a handful of red LEDs set behind a printed playfield, and nothing else lit. When an LED was off you couldn't see it; the printed field was all you saw. Round 3 does only what that hardware could do.

**Remove from round 2:**
- the dotted trails along the base paths and the ball lanes;
- the dim unlit sockets;
- the dashed fielder rings;
- the glow trail behind a moving blip.

**The lights (the only things that ever light):**
- **Four base LEDs,** one on each base. A runner is a lit base, and only that; an occupied base just stays lit.
- **A pitch lane:** three or four LEDs in a short line from the mound to the plate. Each play starts with one blip stepping down it, as the pitch.
- **Fielding spots:** one LED at each of the three outfield spots (left, center, right) and three infield spots (third side, up the middle, first side). The ball goes from the plate to one spot, either in one jump or through one in-between LED at most. It lights there, then goes out.
- **Runners advance one base per step,** each base lighting as the old one goes dark, like a real one stepping. A home run lights the bases in turn back to home.
- **Blink:** the moving blip blinks; standing runners stay lit. Reduce Motion: no blink, just the end of each play.

**Printed, never lit:**
- the green field;
- the dark dirt;
- white base outlines and foul lines;
- simple white fielder figures at their positions (our own drawings, standing still);
- the mound;
- the batter's box.

The printing sits under a clear window with one glare highlight. No glow on anything printed.

**The readout:** the smoked red segment display stays, showing only what a real one tracked: the two scores, the inning (with top or bottom), and outs. Leave out balls and strikes; Replay steps by play, not by pitch.

**Keep from round 2:**
- the molded tan case, seam, and grille;
- the chunky blue and red keys;
- the SLOW · FAST switch;
- REPLAY printed on the case;
- the play's words under the case, so reading and VoiceOver never depend on the lights;
- tick beeps per step when the Handheld pack is on.

## Mapping real plays to so few lights

A real play has more detail than six fielding spots can show. Pick the nearest spot by where the ball went, and put a small table on the page:
- each play type (single, double, triple, home run, groundout, fly out, line out, pop-up, strikeout, walk, error, fielder's choice, double play);
- the spot or spots it uses;
- what the base LEDs do.

A strikeout is the pitch blip, then nothing leaves the plate. A walk is the pitch, then the runners step.

## Own design, not a copy

Steve's photos are for the feel only. Draw our own case outline, playfield shape, figures, and labels:
- no copy of that unit's pentagon field and ribbed track border;
- no copy of its key layout, wordmark, or name;
- no Mattel anything.

Copying how few lights it had is fine; tracing how it looked is not.

## Screens

- iPhone upright, Dark Mode and light;
- H1, the wide handheld sideways, with the field taking more of the height (narrower grips than round 2);
- one iPad sideways.

Show a four-frame strip of one play (pitch, ball to its spot, runners stepping, the end) for a single, a fly out, and a home run, beside round 2's busy field for comparison. Commit the PNGs to the `mockups` branch in `mockups/2026-12-17-handheld-3/`, and publish the usual page.

## Questions to put on the page for Steve

1. This round's field, with only the real lights?
2. Keep the SLOW · FAST switch?
3. Tick beeps in Replay when the Handheld pack is on?
4. REPLAY printed on the case (today's title bar is the other choice)?
5. Sideways: H1 as shown?

## Report

`reports/2026-12-17-handheld-mockup-3.md` with the link, the play table, and the questions. What a teammate would notice on game day: nothing.
