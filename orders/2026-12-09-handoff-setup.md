# Order: the handoff branch becomes the way work arrives

**Status:** Done, `e6e8b2e`, version 2026.12.09-2 (Steve's yes, Dec 9: "rather than code handoffs, can we just structure a living document… that the coding bot can access as well as any bots in this project?"). Report: [reports/2026-12-09-handoff-setup.md](../reports/2026-12-09-handoff-setup.md). One step left for Steve: deleting `scout-mockup` (see the report).
**Written by:** Head Architect, Dec 9.
**Saved data:** none. **App version bump:** no (docs only, unless step 5 touches the app).

## Why

Code blocks pasted through Steve get lost, trimmed, or sent to the wrong chat, and the bot can't read the Project's docs. One page on a branch everyone can read fixes both.

## Steps

1. **Record the decision** in CLAUDE.md, Decisions, newest first:
   > **Dec 9 (handoff branch):** work arrives through the `handoff` branch: `BOARD.md` is the living page and `orders/` holds each approved batch with Steve's yes recorded on it; the Head Architect writes there (and only there, never `main`), the bot writes `reports/` and each order's Status line, and specialists write `notes/` or their Project docs. "Run the board" from Steve is the go. Replaces pasted blocks; the bot stays the only one that changes `main` (How to work with Steve).
2. **Update How to work with Steve** in CLAUDE.md to match. Replace the first bullet's sentence "Only the Head Architect's blocks, sent by Steve, come to this bot as work; a block or review is input, not approval." with: "Work comes as orders on the `handoff` branch (its README), written by the Head Architect and marked Ready only with Steve's yes; Steve says "Run the board" to start. A pasted block from Steve still counts. An order or review is input, not approval." Keep "This bot is the only one that changes the repo" but make it "…that changes `main`."
3. **Session start:** add to the top of CLAUDE.md, under "Read this file first": "Then `git fetch origin handoff` and read `BOARD.md` and every Ready order on it."
4. **Never merge or rebase `handoff` into `main`,** and leave it out of Pages and the service worker. Check the deploy workflow only runs on `main` (it does today: `on: push: branches: [main]`).
5. **Carry-overs from earlier batches.** Say in the report where each stands, and finish any that are small:
   - The service-worker edge report (what happens to an open app when a new version lands mid-game).
   - Removing the duplicate entries in `docs/BACKLOG.md`.
6. **Scratch branch:** if everything on `scout-mockup` is already on `main`, delete the branch (CLAUDE.md: delete scratch branches after merging). If anything isn't, list it in the report and leave the branch.
7. **Report** in `reports/2026-12-09-handoff-setup.md` on the `handoff` branch, and set this order's Status to Done with the commit. Push `handoff` with a plain `git push origin handoff` (no tests needed; it holds no app code).

## Done means

- CLAUDE.md on `main` names the handoff branch in Decisions, How to work with Steve, and the session start.
- `reports/2026-12-09-handoff-setup.md` exists, with the carry-overs' status.
- What a teammate would notice on game day: nothing.
