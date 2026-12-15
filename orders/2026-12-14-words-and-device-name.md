# Order: the writer's Dec 14 fixes, and "iPhone" or "iPad" by device

**Status:** Done, `a354f12`, version 2026.12.15-1 (Steve's yes, Dec 14). Report: [reports/2026-12-14-words-and-device-name.md](../reports/2026-12-14-words-and-device-name.md).
**Written by:** Head Architect, Dec 14. **Source:** the Project doc `claude/writer-2026-12-14.md` (N4–N8; N1–N3 and N9 went into the weather order).
**Saved data:** none. **App version bump:** yes, with Help, README if it quotes any of these lines, and What's New.

Build this after the weather order, so the Help Privacy lines that both orders touch end up with the device word.

## 1. The writer's fixes, word for word

| # | Where | Now | Becomes |
|---|---|---|---|
| N4 | `src/content/help.ts:17` (Privacy) | "A backup someone else sends you can only fill in names and games, never do anything. Deleting ScoreKept…" | "A backup holds only names, games, settings, and sounds, never anything that runs. Restoring one replaces everything ScoreKept has, so save your own first. Deleting ScoreKept…" |
| N5 | `src/ui/team/tools.ts:41` (Depth Chart) | "Positions tagged Only 1 or None need a backup." | "A position tagged Only 1 or None needs someone else who can play it." |
| N6 | `src/ui/welcome/tours.ts:35` (tour, Game) | "Score the game here: the scoreboard on top, the scoring buttons under it." | "Score the game here, with the scoreboard and the scoring buttons." |
| N7 | `src/content/help.ts:104` (the sideways paragraph) | the whole paragraph, about 110 words | "Turn your iPhone or iPad sideways and every tab uses the width. Scout and Team show the list on the left and the chosen team or player on the right; tap another to swap. They do the same on an iPad held upright." |
| N8 | `src/content/help.ts:164` | "…all with one pen…" | "…all in one ink…" |
| N8 | `src/content/help.ts:145` | "A heavy pencil slash across the corner…" | "A heavy slash across the corner…" |

Line numbers are from `8f957da`. Find the text if they've moved.

## 2. "iPhone" or "iPad", by device

About 22 lines a teammate can see say "this iPhone" or "your iPhone" and are wrong on an iPad. Examples:
- `src/ui/backup.ts:37` and `:79` (No backup yet, the restore warning);
- `src/ui/game/screen.ts:342`;
- `src/ui/settings.ts:494` and `:497`;
- `src/ui/share/share.ts:164`;
- `src/ui/shell.ts:154` and `:216`;
- `src/ui/sound/walkup.ts:64`;
- `src/ui/welcome/welcome.ts:353`;
- `src/content/help.ts`.

- Add one helper (for example `deviceName()` returning `iPhone` or `iPad`, from the layout code's existing device check) and use it in every such line, so an iPad reads "this iPad". Apple's style names the device rather than saying "device".
- Leave lines that are about the iPhone itself, like the install guide's iPhone steps or "close the app on your iPhone" in What's New. Leave older What's New entries as written (Steve, Dec 6).
- Help is one text for both, so where a Help line can't use the helper, write "your iPhone or iPad".
- Add a test that renders the restore warning and the backup reminder in an iPad-sized window and finds "iPad", not "iPhone".

## Report

`reports/2026-12-14-words-and-device-name.md` on `handoff`, listing every line changed for part 2. What a teammate would notice on game day: on an iPad, the app says iPad.
