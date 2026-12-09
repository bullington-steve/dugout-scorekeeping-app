# ScoreKept board

The living page for ScoreKept work. The Head Architect keeps it current; the bot's reports feed it. How it works: [README.md](README.md).

**Last refreshed:** Dec 9, 2026, by the Head Architect. **Live version:** 2026.12.09-1 (`3938559`). **Season:** off-season, so fixes go live as soon as tests pass (CLAUDE.md, Dec 5).

## Ready for the bot

Steve said yes. Build in this order, then report.

1. [Handoff setup](orders/2026-12-09-handoff-setup.md): record this branch in CLAUDE.md, finish the carry-overs, tidy `scout-mockup`.

## Building now

Nothing.

## Held (needs Steve's yes before building)

- **Compare Styles for Suggest Order:** simulated runs per game for each batting order style. Needs a mockup first (BACKLOG, Waiting on Steve).

## Waiting on Steve

Things only Steve can do on his iPhone or in person. Building doesn't wait on these.

- [ ] **Install guide** on his iPhone 16: does each drawn step match what Safari shows?
- [ ] **Taps land right** on the Game keys (Show Where Taps Land helps).
- [ ] **Offline:** close the app, turn on Airplane Mode, open it.
- [ ] **Sound:** organ, PA voice, the intro's bat and cheer, sound through Silent.
- [ ] **VoiceOver:** about ten minutes, before any claim about blind scorekeepers.
- [ ] **Backup round trip:** save a backup, remove the Home Screen app, add it again, restore.
- [ ] **Sideways and iPad** (shipped Dec 9): turn the iPhone sideways on each tab; check the iPad if one's handy.
- [ ] **Highlighter sheet** scan (HANDWRITING.md, Sheet G).
- [ ] **Trademark search** for the name ScoreKept.
- [ ] **A real or practice game night,** start to finish (spring at the latest).

## Up next (ideas, not approved)

Pulled from BACKLOG when Steve picks the next batch. Nothing here gets built until it becomes an order.

- Test upkeep: the two WebKit welcome-screen tests that time out now and then.
- The game "fits iPhone 16" tests that fail under a heavy load and pass at `--workers=2`: make them steady.

## Recently shipped

| Date | Version | What |
| --- | --- | --- |
| Dec 9 | 2026.12.09-1 | Sideways and iPad cleanup: iPad Game fills the screen, Organ beside its wheel, Stats one row each, compact Team header, flush Book, split views on iPad upright |
| Dec 7 | 2026.12.07-2 | The writer's words batch: Help, tours, settings notes, errors, install note; Depth Chart word tags |
| Dec 7 | 2026.12.07-1 | Sideways layouts on every tab |

## Specialists

Each specialist reads this board before a review and saves findings to its Project doc (or `notes/` here). Roles and starters: the Project doc `claude/team-roles-and-starters.md`.
