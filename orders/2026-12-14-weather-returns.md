# Order: weather returns, in the Book and on the Recap picture

**Status:** Ready. Steve's yes, Dec 14 (Head Architect chat: "yes A, it seems like something that should be in for futureproofing. would like to have the permissions asks at a minimum, but an explanation on the screen about what it's needed for should suffice").
**Written by:** Head Architect, Dec 14.
**Replaces:** the Nov 14 "weather off" (MASTER_SPEC, Weather; BACKLOG, Gameday data). The live Game board still shows no weather.
**Saved data:** a new preference for the weather choice (step 1). That goes through `schemaVersion` with a migration and a test that a backup from before still restores. `game.weather` (`tempF`, `sky`, `windMph`, `at`) already exists and is unchanged.
**App version bump:** yes, with README, Help, What's New, and a Decisions line in CLAUDE.md.

## Where it shows (no new boxes)

1. **The Book's Scorekeeper section**, on its own line under the times, styled like the times line: a printed label with the values in the handwriting. "Weather 68° · Clear · Wind 6 mph" (`weatherLine()` in `src/app/weather.ts`). No weather saved for that game: no line, and no empty label.
2. **The Recap picture**, on the existing date · park line (`src/ui/share/pictures.ts`), temperature and sky only: "Sun, Jun 7 · Rolland Moore #3 · 68° Clear". If the line no longer fits the picture's width, drop the sky before the park. Share Text adds the same words where it names the date and park, if it does.
3. **Never the live Game board** (Steve, Nov 14).

## How it asks (as few asks as possible)

1. **One explanation, once.** At the coin toss of the first real game (never the sample), before iOS's own prompt, show a ScoreKept sheet in the house's alert layout:
   - Title: **Weather for the Book**
   - Body: "ScoreKept can write the weather at first pitch into the Book and onto the Recap picture. Once a game, it asks where the field is, rounds that to about a kilometer, and sends only that to Open-Meteo for the weather."
   - **Allow Location** (the primary action) and **Not Now** (a tool button). A line under them: "Change it anytime in Settings, Book."

   (Writer's polish, Dec 14, `claude/writer-2026-12-14.md` Step 3; Steve's yes the same day.)
2. **Allow Location** calls the iPhone's location then, so iOS shows its own prompt right after our explanation. **Not Now** saves "off" and never asks again on its own.
3. **Settings, Book: a Weather at First Pitch switch** with the note "Writes the weather at first pitch in the Book and on the Recap picture. Once a game, ScoreKept asks where the field is and rounds it to about a kilometer." Turning it on asks iOS the same way. If iOS says no, the switch turns itself off and the note reads: "Location is off for ScoreKept. Turn it on in Settings, Privacy & Security, Location Services." (The path is unconfirmed: say in the report that Steve checks it on his iPhone 16.) Don't ask again.
4. **Ask iOS only when there's a reason:** only for a real game, only when the choice is "on", and at most once per game, at the coin toss. Check `navigator.permissions.query({ name: 'geolocation' })` first where it's supported, and never call the location API when it reports "denied". Keep the old rules: no high accuracy, a 15-second limit, two decimals, and nothing with no signal. If the weather can't be had at the coin toss, retry quietly through the first inning only (no location prompt beyond the first), then give up for that game.
5. **Existing data:** a game that already has weather keeps it, and the Book shows it.

## Words to fix to match (the writer's Dec 14 wording, Steve's yes)

- **Help, Privacy, the Weather sentence:** "Weather: only with Weather at First Pitch on. At the coin toss, ScoreKept asks where the field is, rounds it to about a kilometer, and asks Open-Meteo for the weather."
- **Help, Known Issues** (help.ts:46): "Weather needs a signal and location turned on for ScoreKept. Without either, the Book has no weather line for that game."
- **Help, Privacy, iPhone-only lines** (help.ts:14–15): "Everything you score stays on your iPhone or iPad…" and "The links stay on this device…". (If the words order's device word lands first, use it here instead.)
- **About:** the Open-Meteo credit stays. **README, Privacy**, **MASTER_SPEC** (Weather, Privacy), and **BACKLOG** (Gameday data: weather built; Stats by conditions stays an idea) to match.
- **What's New:** "Weather is back in the Book: the conditions at first pitch, in the Scorekeeper section and on the Recap picture. ScoreKept asks before it looks." The Dec 14 entry ("…talks only to the weather and your Discord channels") becomes true again, so leave it.

## Tests

- **Replaces** "a game never asks for location or calls a weather service" with:
  - the sample season never asks or fetches;
  - nothing asks before **Allow Location** is tapped;
  - **Not Now** means no location call and no weather request, then or in later games;
  - with permission "denied", no location call is made at all;
  - a game with weather shows the Book line and the Recap line;
  - offline, or with no weather, shows neither line and no empty label.
- The Content Security Policy is unchanged (Open-Meteo is already allowed), and the every-tab policy test still passes.
- Contrast, the 12-point floor, and 44-point taps on the new sheet and the Settings row, in both appearances. The Recap picture still fits.

## Report

`reports/2026-12-14-weather-returns.md` on `handoff`. In it: the new saved key and its migration, the final explanation words, and what only Steve can check on his iPhone: the explanation appears once, iOS's prompt follows, the weather shows up in the Book after a real game's coin toss, and whether iOS asks again on later launches. What a teammate would notice on game day: one explanation sheet, once, at the first coin toss, then the weather in the Book.
