# Order: the Handheld sound pack

**Status:** Done, `a354f12`, version 2026.12.15-1 (Steve's yes, Dec 14). Report: [reports/2026-12-14-handheld-sounds.md](../reports/2026-12-14-handheld-sounds.md). The Hammond-only rule read as no conflict (in the report).
**Written by:** Head Architect, Dec 14.
**Not in this order:** Game Replay dressed as a handheld, and a home-run blip on the board. Both are ideas only and need a mockup and Steve's yes.
**Saved data:** a new value for `prefs.audio.pack`. If CLAUDE.md's saved-data rule applies (it changes what can be saved), go through `schemaVersion` with a migration and a backup test. In any case, add a test that a backup with the Handheld pack restores, and that an unknown pack falls back to Classic Ballpark.
**App version bump:** yes, with Help (Sounds), README, and What's New.

## What it is

A fifth pack in Sounds, **Handheld**, after Big League and before Quiet:
- About line, in the house voice: "Square-wave beeps from a pocket ballgame: a chirp for a hit, a buzz for an out, a little run around the bases for a homer."
- Every moment in `MOMENTS` gets its own short tune made live in Web Audio, like everything else (`src/sound/tunes.ts`, `src/sound/engine.ts`): no recordings, nothing new to credit.

## The sound

- **One voice:** a square wave (pulse width about 50%; try 25% for the brighter cues), no Leslie, no echo, no crowd, and a small-speaker filter: high-pass around 300 Hz and low-pass around 4 kHz, so it sounds like a tiny plastic speaker. It plays at about the organ's loudness, never louder. Square waves are harsh, so check it on an iPhone speaker.
- **Short:** most cues under one second, the home run and the win under three.
- **Moments,** as a starting point (the bot writes the notes):
  - Hit: a rising two-note chirp. Walk: four even blips.
  - Run: a quick up-arpeggio. Home Run: four rising arpeggios, one per base, ending on a held note.
  - Take the Lead and Tie: short fanfares in beeps. Rally: a repeating rising pattern, three times.
  - Strikeout: a falling three-note buzz. Big Out: a low double buzz. Side Retired: a short "game over" cadence, down then up.
  - Win: a longer beeped fanfare. Other Outs: none, like the other packs.
- **Original notes only.** Write new figures. Don't copy the beep patterns of any real handheld game (Mattel's included), and use no product or company names anywhere in the app.
- **The Hammond-only rule (Nov 12)** is about the organ's voice choice. This pack's beeps are their own instrument inside one pack, not an organ voice. If MASTER_SPEC reads otherwise, list the conflict in the report and wait.

## Also

- Walk-ups, the Organ, Between Innings, the Stretch, the PA voice, and umpire calls are unchanged with the Handheld pack.
- A moment someone picked by hand keeps its pick, as with every pack.
- Each Handheld tune appears in the moment pickers for the other packs too, so someone can use just the home-run beeps with Classic Ballpark.
- MIDI export: include the Handheld tunes if export covers every tune; otherwise skip them and say so.
- Tests: the pack exists with a tune for every moment except Other Outs; no Handheld tune runs past its limit; it plays through the small-speaker path (no reverb send); and it can be picked and saved.

## Report

`reports/2026-12-14-handheld-sounds.md` on `handoff`. Only Steve can confirm on his iPhone: how it sounds through the speaker and through Silent, and whether any cue is too harsh. What a teammate would notice on game day: beeps instead of the organ, only if the scorer picks Handheld.
