# ScoreKept handoff

This branch is the shared desk for everyone working on ScoreKept: Steve, the Head Architect chat, the specialist chats, and the coding bot. It holds plans and reports only, never app code. It never merges into `main` and never goes live.

**Start here:** [BOARD.md](BOARD.md), the one living page: what's ready to build, what's being built, what's waiting on Steve, and what shipped.

## Who writes what

| Who | Writes | Never |
| --- | --- | --- |
| **Steve** | Says yes or no, in any chat. His yes is what makes an order Ready. | |
| **Head Architect** | `BOARD.md` and `orders/`. Each order records Steve's yes, with the date. | Writes to `main` or any other branch |
| **Coding bot** | `reports/`, and the **Status** line of an order it built | Builds an order that isn't marked Ready |
| **Specialists** (design and accessibility, writer, release checks) | `notes/`, if they have write access; otherwise their Project doc, and the Head Architect folds it in | Writes orders |

## The loop

1. Steve and the Head Architect settle what's next. Steve says yes.
2. The Head Architect writes the order in `orders/YYYY-MM-DD-topic.md`, marks it **Ready**, and adds it to the board.
3. Steve tells the bot: **"Run the board."** That message is his go.
4. The bot reads `BOARD.md` and every Ready order, builds, tests, and pushes to `main` under CLAUDE.md's rules.
5. The bot writes `reports/YYYY-MM-DD-topic.md` (its usual end-of-batch report) and sets the order's Status to **Done** with the commit and version. Questions for Steve go at the top of the report.
6. The Head Architect reads the report, checks it against `main`, and refreshes the board.

## The decision desk

Open questions for Steve go on the decision desk (https://claude.ai/artifact/3j353WfszDUkrG3zTpFF2H), one round at a time: pictures, sound samples, the suggested answer, and a checklist of things to try on the iPhone. His answers save there. The Head Architect reads them, records each yes on an order, and refreshes the round. Bot reports list their questions as usual; the Head Architect copies them onto the desk.

## Order statuses

- **Ready:** Steve said yes to everything in it. Build it.
- **Held:** written down, not approved. Don't build. If it looks ready, ask Steve.
- **Building:** the bot has started.
- **Done:** shipped; the Status line carries the commit and version.
- **Dropped:** Steve said no. Kept for the record.

## Rules that still apply

- `CLAUDE.md` on `main` is the final word. If an order conflicts with it or with MASTER_SPEC, the bot lists the conflict in its report and waits for Steve.
- An order is input, not approval. Only Steve's yes, recorded on the order, makes it Ready.
- This branch is public, like the repo: no real player names, personal email addresses, webhooks, or anything else that stays on the device.

## Reading it from a chat

- Board: https://github.com/bullington-steve/dugout-scorekeeping-app/blob/handoff/BOARD.md
- Raw text (easiest for a chat to fetch): https://raw.githubusercontent.com/bullington-steve/dugout-scorekeeping-app/handoff/BOARD.md
- From the bot's clone: `git fetch origin handoff && git show origin/handoff:BOARD.md`
