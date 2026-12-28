# Report: "What are you setting up?", Player of the Game, Scorer's Notes, and the Dec 20 answers

**Order:** [orders/2026-12-20-setup-question-and-book-touches.md](../orders/2026-12-20-setup-question-and-book-touches.md)
**Version:** 2026.12.27-1, commit `2577eb2` on `main`
**Live:** yes. GitHub's run on `2577eb2` passed every job (unit tests and build, Chromium, WebKit, Publish to GitHub Pages). Close the app fully and reopen it to get it.
**Pictures:** `mockups/2026-12-27-setup-and-book/` on `mockups` (`d672a84`): both questions, the Scorekeeper section empty and filled, and the notes sheet, in light and Dark Mode.

## Questions for Steve

1. "Larger keys" didn't exist yet, so I added **Larger Keys** (Settings, Games): the words on the scoring keys about 15% bigger. I Play turns it on. Keep it? (yes / no)
2. The Book has no edit mode, so the quiet **Add Player of the Game** and **Add Scorer's Notes** sit in the Scorekeeper section until each is filled in. OK? (yes / hide them on finished games)
3. Kids' rules: Basic Slowpitch stands in. Send a kids' league rulebook for a real preset? (yes, I'll send one / Basic Slowpitch is fine)
4. A pickup game names the team "Pickup" (PICKUP on the board). OK? (yes / another name)

## What's built

- **Two first questions, for someone new only** (anyone with a team already never sees them; Skip Setup still works from any step):
  - **What Are You Setting Up?** Your Team, A Pickup Game, A Kids' Team.
  - **What's Your Job on Game Night?** I Play, I Coach, I Keep the Book.
  - Each is an Apple-style checklist: 44-point rows in the athletic face, a short line under each, and a ✓ on the pick.
- **What the answers set:**
  - I Coach: Dugout Mode.
  - I Keep the Book: Scorekeeper Mode.
  - I Play: Dugout Mode with Larger Keys.
  - A Kids' Team: Basic Slowpitch, with a line on League Rules saying it's the closest set ScoreKept has.
  - A Pickup Game: skips the team name, colors, scoring mode, rules, ink, and summary steps. It asks who's playing, and **Start the Game** opens New Game with no tour.
- **Larger Keys:** the codes and words on the scoring keys 15% bigger. The board and tools are unchanged, and the Game screen still fits an iPhone 16 with 12 points to spare.
- **Player of the Game and Scorer's Notes** in the Book's Scorekeeper section, under the times and the weather. Each has a printed label with the value in the hand, and shows only once filled in.
  - Player of the Game: the iPhone's own menu with both lineups (subs included); None clears it. It shows the Book's name ("Becca", "Cody W." on a tie).
  - Scorer's Notes: up to 120 characters in a small sheet in the iPhone's font, saved as you type; delete the words to take it out.
  - Plain text only: markup shows as text.
  - A character the hand lacks becomes the nearest it has (an em dash its dash, ø and ł their plain letters), so there's never a missing-glyph box.
  - The app never fills either line, and the Recap's Stars of the Game are unchanged.
- **The Dec 20 answers are on record:**
  - CLAUDE.md Decisions: the repo stays public, with GitHub Pro the switch.
  - BACKLOG: Compare Styles later; the nearest park later; logos after the rename; the name still open, with the seven names out; the domain right after the name, and the rename and address move as one order.
  - Protecting `main` and turning on secret scanning: Steve does these in GitHub's settings.

## What a kids' preset would need

A league's rulebook from Steve, then: 6 innings; a 4-ball, 3-strike count from 0–0; a per-inning run limit (often 5, open in the last inning); a mercy rule; coach-pitch options (no walks, a pitch limit per batter); no home run limit.

## Tests

- `tests/e2e/welcome.spec.ts` covers:
  - each job's mode and keys;
  - the kids' rules;
  - the pickup path to New Game;
  - Skip Setup;
  - no questions for someone with a team;
  - every setup step's contrast, taps, and words in both appearances.
- `tests/e2e/book-touches.spec.ts` covers:
  - both lines hidden until filled in;
  - either lineup, and clearing;
  - the hand for values and the iPhone's font for typing;
  - the 120-character limit;
  - markup shown as text, and the fallback characters;
  - a backup round trip through the file;
  - contrast, the 12-point floor, and 44-point taps in both appearances.
- `tests/e2e/game.spec.ts`: Larger Keys fits 393 × 759 in both appearances, with nothing spilling out of a key at 393, 320, and 260.
- Unit tests:
  - the schema 6 backup restores with both fields empty;
  - both fields and Larger Keys ride along in a backup;
  - a first-version import comes in empty;
  - the hand's character list and fallback.
- **Full suite before the push:** 522 unit tests and 777 browser tests passed in Chromium and WebKit (1 skipped), then GitHub's own run passed.

## Saved data

Schema 7, migration 6. It adds nothing, so older games simply have neither field. New fields: `playerOfGame` and `scorerNotes` on a game, and `prefs.bigKeys`. All are in backups.

## What's left

A kids' preset (needs a source), and the writer's polish on the question words if wanted.

## Game day

Two new handwritten lines in the Book, when the scorer fills them in. A new scorer who answers I Play gets larger key words.
