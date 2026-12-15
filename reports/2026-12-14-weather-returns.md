# Report: weather returns, in the Book and on the Recap picture

**Order:** [orders/2026-12-14-weather-returns.md](../orders/2026-12-14-weather-returns.md)
**Version:** 2026.12.15-1 · **Commit:** `a354f12` on `main` · **Live:** yes, GitHub's test-and-deploy run passed and published it
**Tests:** 499 unit tests passed (1 skipped); 671 screen tests passed in Chromium and WebKit, including the new weather, device-word, and Handheld tests

## Questions for Steve

None. Only checks on the iPhone, at the bottom.

## What changed

### Where the weather shows

- **The Book's Scorekeeper section:** its own line under the times. "Weather" is printed and "68° · Clear · Wind 6 mph" is in the handwriting (`weatherLine()`), styled like the times line (`.bk-weather` in `src/ui/book/book.ts`). A game with no saved weather has no line and no label.
- **The Recap picture:** on the date · park line, temperature and sky only: "Sun, Jun 7 · Rolland Moore #3 · 68° Clear". When the line is wider than the picture (1080 wide, less 48 a side), the sky drops first ("· 68°"), then the park ("Sun, Jun 7 · 68°") (`placeLine` in `src/share/recap.ts`).
- **Share Text** says the same words on its date line. The picture's VoiceOver description ends with "Weather at first pitch: 68° Clear."
- **The live Game board:** no weather, as before (tested).

### How it asks

- **Saved data:** a new preference, `prefs.weather` ('ask', 'on', or 'off'). Schema 5 to 6, with migration 5 setting 'ask'. A schema 5 backup restores with 'ask', and a game's saved weather stays with it (tested). `game.weather` is unchanged.
- **The explanation, once:** at the coin toss of the first real game (never the sample), with the choice still 'ask', ScoreKept's sheet opens in the alert layout (`src/ui/weather.ts`):
  - Title **Weather for the Book**
  - "ScoreKept can write the weather at first pitch into the Book and onto the Recap picture. Once a game, it asks where the field is, rounds that to about a kilometer, and sends only that to Open-Meteo for the weather."
  - **Allow Location** (primary) and **Not Now** (tool), then "Change it anytime in Settings, Book."
  - Allow Location saves 'on' and asks iOS right then, so iOS's prompt follows our explanation. Not Now, or the ✕, saves 'off', and ScoreKept doesn't ask again on its own.
- **Settings, Book, Weather at First Pitch:** a switch with the note "Writes the weather at first pitch in the Book and on the Recap picture. Once a game, ScoreKept asks where the field is and rounds it to about a kilometer." Turning it on asks iOS. If iOS says no (now or already), the switch turns itself off and the note reads "Location is off for ScoreKept. Turn it on in Settings, Privacy & Security, Location Services."
- **Asking rules:**
  - Only for a real game with the choice 'on', at the coin toss.
  - `navigator.permissions` is checked first. When it says denied, the location API isn't called at all.
  - No high accuracy, a 15-second limit, two decimals, and nothing with no signal.
  - A miss retries quietly every 30 seconds through the first inning, and only if permission is already granted, so iOS never prompts a second time. Then it gives up for that game.

### Words

- Help, Privacy: "Weather: only with Weather at First Pitch on. At the coin toss, ScoreKept asks where the field is, rounds it to about a kilometer, and asks Open-Meteo for the weather."
- Help, Privacy: "Everything you score stays on your iPhone or iPad…" and "The links stay on this device…"
- Help, Known Issues: "Weather needs a signal and location turned on for ScoreKept. Without either, the Book has no weather line for that game."
- Help, the Book's Scorekeeper section paragraph names the Weather line and the Recap.
- Also updated: README (Privacy and the Book), MASTER_SPEC (Weather at First Pitch, Privacy, the box score line), BACKLOG (Gameday data: built; Stats by conditions stays an idea), and a CLAUDE.md Decisions line.
- What's New, 2026.12.15-1: "Weather is back in the Book: the conditions at first pitch, in the Scorekeeper section and on the Recap picture. ScoreKept asks before it looks."
- The Open-Meteo credit in About stays. The Content Security Policy is unchanged; Open-Meteo was already allowed, and the every-tab policy test passes.

### Tests

- **New file, `tests/e2e/weather.spec.ts`,** in Chromium and WebKit. Open-Meteo is faked, and every location call is counted. It replaces "a game never asks for location or calls a weather service." It checks:
  - The sample season never asks or fetches.
  - The first real coin toss shows the explanation, and nothing asks before Allow Location.
  - Not Now makes no location call and no request, and saves 'off'.
  - Allow Location rounds to two decimals and writes the Book line and the Recap words, never the board.
  - With permission denied, no location call is made.
  - Offline, there's no Book line, no "Weather" label, and no weather on the Recap.
  - The Settings switch shows the denied note, and turning it on saves.
  - The sheet and the switch row pass contrast and 44-point taps, and the Book line is at least 12 points.
- **Unit tests:** the schema 5 backup restores with 'ask' and keeps a game's weather; 'off' survives a backup; the Recap line drops the sky, then the park (`tests/unit/recap.test.ts`).
- **Existing tests:** they start games with the weather set to 'off', so the coin toss doesn't stop for the sheet (`freshApp` in `tests/helpers/app.ts`).

## Only Steve can check, on his iPhone 16

1. At the first real game's coin toss, the explanation appears once, and iOS's own location prompt follows when you tap Allow Location.
2. After the coin toss, the weather shows in the Book's Scorekeeper section, then on the Recap picture.
3. Whether iOS asks again on later launches. It shouldn't: ScoreKept only asks iOS when permission isn't already decided.
4. The Settings path in the note: "Settings, Privacy & Security, Location Services". It's unconfirmed for a Home Screen web app. If iOS lists it under Safari Websites instead, tell me and I'll change the words.

## Saved data

`prefs.weather` (new, schema 6). Nothing else.

## What a teammate would notice on game day

One explanation sheet, once, at the first coin toss, then the weather written in the Book.
