# Order: "What are you setting up?", Player of the Game, Scorer's Notes, and the Dec 20 answers on record

**Status:** Done, Dec 27: 2026.12.27-1, commit `2577eb2` on `main`, live, pictures on `mockups` in `mockups/2026-12-27-setup-and-book/` (`d672a84`), [report](../reports/2026-12-20-setup-and-book-touches.md). Was: Ready. Steve's answers on the decision desk, Dec 20 (round 2026-12-20):
- setup-q: "Before strangers install";
- potg: "Yes";
- the bookkeeping answers in part 3.

**Written by:** Head Architect, Dec 20, from BACKLOG (Phase 13, item 8; Personal touches).
**Saved data:** Player of the Game and Scorer's Notes are new fields on a game: `schemaVersion` with a migration and a test that a backup from before still restores. The setup answers set existing settings only; if they need a new key, the same rule applies.
**App version bump:** yes, with Help, the tours if they mention setup, What's New, README, MASTER_SPEC, and Decisions lines.

## 1. "What are you setting up?" as the first setup question

- **For new users only,** at the start of setup in the welcome flow. Anyone with a team already never sees it. **Skip Setup** still works.
- **Question 1:** "What are you setting up?"
  - **Your Team**
  - **A Pickup Game**
  - **A Kids' Team**
- **Question 2:** "What's your job on game night?"
  - **I Play**
  - **I Coach**
  - **I Keep the Book**
- **What the answers set:**
  - I Coach sets Dugout Mode.
  - I Keep the Book sets Scorekeeper Mode.
  - I Play sets Dugout Mode with the larger keys.
  - A Kids' Team picks the most kid-friendly rule set the app has. If none fits, use the closest one, and list in the report what a kids' preset would need.
  - A Pickup Game skips the season setup and goes straight to a game.
- **Look:** the onboarding's own style, with one native-feeling choice list per question, 44-point rows, and the athletic face. Put screenshots of both questions in the report on the `mockups` branch, in Dark Mode and light.
- **Words** follow the house style; the writer may polish them later.

## 2. Player of the Game and Scorer's Notes in the Book

- **Where:** two lines in the Book's Scorekeeper section, under the times (and under the weather line when there is one).
  - Printed labels: "Player of the Game" and "Scorer's Notes".
  - The values are written in the handwriting, like the times.
  - Each line appears only once something is filled in, plus a quiet "Add" in the Book's edit mode.
- **Player of the Game:** picked from that game's lineup for either team, in an iPhone picker. Tap again to clear. It shows the Book's name for the player ("Cody", or "Cody W." on a tie).
- **Scorer's Notes:** typed text, up to 120 characters, for things like "Windy" or "Anderson enters after injury". The field uses the iPhone's font; the Book shows it in the handwriting.
  - If the handwriting lacks a character, fall back to the nearest one it has. Never show a missing-glyph box.
  - Show it as plain text only (the text-only rule from Dec 14).
- **Nothing generated.** The app never fills either line on its own. The Recap keeps its Stars of the Game unchanged.
- **Backups and import** carry both fields. A first-version backup imports with them empty.

## 3. Put the Dec 20 answers on record

Record these in BACKLOG, and in CLAUDE.md Decisions where they decide something:

| Answer | Where |
| --- | --- |
| The repo stays public for now; GitHub Pro is the switch if that changes | Decisions |
| Compare Styles for Suggest Order: later | BACKLOG |
| Nearest saved park first: later | BACKLOG |
| Team logos as enamel pins: after the rename, designed with the new wordmark | BACKLOG |
| The new name is still open: ScoreKept, Inning Ink, Box Book, Backstop, Press Box, Grandstand, and Pennant are out (App Store neighbors); the domain gets bought right after the name, and the rename and the address move ship as one order | BACKLOG, Going public |
| Protect `main` and turn on secret scanning: yes, Steve does it in GitHub's settings (the bot can't) | BACKLOG, Going public |

## Tests

- The setup question shows only for a new user. Each answer sets the right mode and rules. Skip Setup still works.
- Player of the Game and Scorer's Notes save, show in the Book in the handwriting, survive a backup round trip and an old backup, and never appear when empty.
- Markup typed into Scorer's Notes shows as text.
- Contrast, the 12-point floor, and 44-point taps on both new pieces, in both appearances.

## Report

`reports/2026-12-20-setup-and-book-touches.md`. What a teammate would notice on game day: two new handwritten lines in the Book, when the scorer fills them in.
