# Report: the Handheld sound pack

**Order:** [orders/2026-12-14-handheld-sounds.md](../orders/2026-12-14-handheld-sounds.md)
**Version:** 2026.12.15-1 · **Commit:** `a354f12` on `main` · **Live:** yes, GitHub's test-and-deploy run passed and published it
**Tests:** 499 unit tests passed (1 skipped); 671 screen tests passed in Chromium and WebKit, including the new weather, device-word, and Handheld tests

## Questions for Steve

None to build on. Listen on the iPhone (bottom).

## The Hammond-only rule

MASTER_SPEC's Nov 12 rule ("Organ Voice: Ballpark Hammond only") is about the organ's voice choice, and that's unchanged: the Organ, walk-ups, Between Innings, the Stretch, and every organ tune still play on the Hammond. One line read wider: §13 said "All built-in sounds are synthesized live… as a ballpark organ." With Steve's yes to this pack, it now says the Handheld pack's beeps are their own small instrument. I didn't read that as a conflict to stop on. If Steve does, the pack is easy to hold back.

## What changed

- **The pack:** **Handheld**, fifth, after Big League and before Quiet. Its about line: "Square-wave beeps from a pocket ballgame: a chirp for a hit, a buzz for an out, a little run around the bases for a homer."
- **Eleven original tunes,** one per moment except Other Outs (none, like the other packs). All new figures; no real game's beeps are copied, and no product or company name appears (a test checks the names).

| Moment | Tune | Length | The figure |
|---|---|---|---|
| Hit | Handheld Hit | 0.4 s | a rising two-note chirp |
| Walk | Handheld Walk | 0.55 s | four even blips |
| Run Scores | Handheld Run Scores | 0.5 s | a quick run up the chord |
| Home Run | Handheld Home Run | 1.9 s (2.2 with its ring-out) | four rising runs, one per base, a held note at home |
| Take the Lead | Handheld Take the Lead | 0.9 s | a short fanfare |
| Tie Game | Handheld Tie Game | 0.7 s | two level pairs |
| Rally | Handheld Rally | 0.9 s | a rising figure three times, a step higher each |
| Strikeout | Handheld Strikeout | 0.7 s | a falling three-note buzz |
| Big Out | Handheld Big Out | 0.45 s | a low double buzz |
| Side Retired | Handheld Side Retired | 0.9 s | down, then up |
| Win | Handheld Win | 2.4 s (2.7 with its ring-out) | a longer fanfare, ending on a held note |

- **The sound** (`playHandheld` in `src/sound/engine.ts`):
  - One pulse-wave voice: a square, or a 25% pulse for the brighter cues (Hit, Run Scores, Home Run, Win).
  - A crisp on and off.
  - It goes through a tiny-speaker path, high-pass 300 Hz then low-pass 4 kHz, that joins at the final limiter. So no cabinet, no Leslie, no echo, no crowd, no vibrato.
  - The beep level is 0.12 against the organ's 0.3 per note, since a square wave carries much more energy. That should land it at about the organ's loudness; Steve's ear decides.
- **Everywhere else:**
  - The Handheld tunes are in every pack's moment pickers, so the home-run beeps can go with Classic Ballpark. They're not in the Organ's albums.
  - A moment picked by hand keeps its pick.
  - Walk-ups, the Organ, Between Innings, the Stretch, the PA voice, and umpire calls are unchanged.
- **MIDI export** covers every tune, so it includes the eleven, on General MIDI's square lead (program 81).
- **Saved data:** `prefs.audio.pack` can now be 'handheld'. It rides this release's schema 6, and no migration is needed, since an older save can't hold it. A pack this version doesn't know now plays Classic Ballpark. (Before, the Sounds menu could show a blank for one.)
- **Help** (Sounds lists the five packs), **README** (Sounds), **MASTER_SPEC** (Handheld sound pack, §13), and **What's New**.

## Tests

- **`tests/unit/sound/handheld.test.ts`:**
  - The pack's place and about line.
  - A Handheld tune for every moment but Other Outs.
  - Lengths: every cue under 1 second except the home run and the win, which are under 3.
  - No chords, drums, crowd, or wah.
  - No product names.
  - It can be picked and survives a backup, and an unknown pack falls back to Classic Ballpark.
  - A hand pick sticks.
  - A stand-in for Web Audio traces every path from a beep to the speakers: none passes the reverb, a delay, or the Leslie's panner, and each passes the two speaker filters.
- **`tests/e2e/sound.spec.ts`:** pick Handheld in Sounds; the five packs are in order; Home Run shows Handheld Home Run and Other Outs shows No Sound; it's saved; and the beep can be picked under Classic Ballpark.

## Only Steve can check, on his iPhone 16

How it sounds through the speaker and through Silent, whether it's as loud as the organ (not louder), and whether any cue is too harsh. The Strikeout and Big Out buzzes are the low, rough ones.

## What a teammate would notice on game day

Beeps instead of the organ, only if the scorer picks Handheld.
