# Order: mockup of Game Replay as a handheld, and a home-run blip

**Status:** Done (mockup only, nothing live): the page https://claude.ai/artifact/44hHedX3bkpaAaeoEHrG88 and `mockups/2026-12-14-handheld/` (`ad7fabb`). Three questions for Steve in [reports/2026-12-14-handheld-mockup.md](../reports/2026-12-14-handheld-mockup.md).
**Written by:** Head Architect, Dec 14.
**Inspiration:** the late-1970s pocket LED baseball games: a tan or cream plastic case, a green field with a chocolate-brown dirt diamond, red LED blips for the ball and runners, a red segmented score readout, and chunky square buttons in blue and red. Steve sent a photo of Mattel Electronics Baseball (1978). It's for looking only.

## The rule

The handheld is its own object, like the Organ. The rest of the app keeps its tab identities and the locked palette.
- New colors (the LED red, the button blue, the case tan) live only inside the handheld, as named `PICTURE` tokens.
- Contrast, the 12-point floor, and 44-point taps still apply.
- Reduce Motion: blips step with no movement.
- **No copying:** no Mattel name or logo, no copy of that unit's case outline, button layout, or printed graphics, and no "Electronics" wordmark. Our own case shape. It should look like the era, not the product.

## What to mock up

Use the sample season and real screenshots at 393 × 852, in Dark Mode and light. Commit the PNGs to the `mockups` branch in `mockups/2026-12-14-handheld/`, and publish the usual mockup page with before and after.

1. **Game Replay as a handheld** (`src/ui/book/replay.ts`, opened from **Watch Replay** in the Book).
   - The field sits inside a plastic case: green field, brown diamond, small white bases, red blips for runners hopping base to base, and a red blip tracing the ball's line.
   - A red segmented readout for the score, inning, and outs.
   - Back, Play or Pause, and Next as chunky square case buttons.
   - The play's words stay under the field in the athletic face, so VoiceOver and reading don't change.
   - Show two takes: **A**, the whole Replay sheet is the handheld (like the Organ's full screen); **B**, the case frames only the field, with the controls left as today's tool buttons.
2. **A home-run blip on the Game board:** after a home run, a red blip runs the four bases on the board's diamond in about two seconds, then the board is normal again. Show it as a short strip of three or four frames. Say whether it plays with every pack or only Handheld; the Head Architect suggests only with the Handheld pack, so the board stays clean for everyone else.
3. **Sounds,** if the Handheld pack has shipped by then: the replay plays a Handheld beep per play, with the speaker button as the one mute. Note it on the page; no sound mockup needed.

## Questions to put on the page for Steve

1. Replay: A, B, or leave it as it is?
2. The home-run blip: yes or no? And with the Handheld pack only, or always?
3. The case color: tan plastic, or our cream?

## Report

`reports/2026-12-14-handheld-mockup.md` with the mockup link and the three questions. What a teammate would notice on game day: nothing.
