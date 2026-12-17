# ScoreKept board

The living page for ScoreKept work. The Head Architect keeps it current; the bot's reports feed it. How it works: [README.md](README.md).

**Last refreshed:** Dec 17, 2026, by the Head Architect. **Live version:** 2026.12.15-1 (`a354f12`). **Season:** off-season, so fixes go live as soon as tests pass (CLAUDE.md, Dec 5).

## Ready for the bot

Steve said yes. Build in this order, then report.

1. [The Organ without the wheel](orders/2026-12-17-organ-without-wheel.md): Skin B (green with the amber Now Playing screen), menus as list rows, Charge! / Stretch / Walk-Up tiles, a mini player; one layout upright, sideways, and on iPad. Plus three fixes: a real gear, nothing hidden behind the mini player, and the batter always named on Walk-Up.

## Building now

Nothing.

## Held (needs Steve's yes before building)

- **Handheld Replay, round 2 picks** ([mockup](https://claude.ai/artifact/TrBpyKgykqWMN54TMQf4BT)): this look or round 1's; keep SLOW · FAST; beeps in Replay; REPLAY on the case or the title bar; sideways H1, H2, or H3. Head Architect suggests round 2, keep the switch, beeps yes, REPLAY on the case, and H1 with narrower grips and a bigger field; also fewer LED dots and fainter fielder rings. (The Organ part of round 2 is replaced by the Dec 17 build.)
- **Compare Styles for Suggest Order:** simulated runs per game for each batting order style. Needs a mockup first (BACKLOG, Waiting on Steve).

## Waiting on Steve

Things only Steve can do on his iPhone or in person. Building doesn't wait on these.

- [ ] **GitHub sign-in:** two-factor sign-in (passkey or authenticator app), a strong unique password, recovery codes saved. A must before strangers install, since whoever controls the account controls every installed copy's next update.
- [ ] **Private repo?** Steve wants the code out of public view. Free GitHub can't publish Pages from a private repo, so going private on the free plan takes the app offline. Choices: GitHub Pro ($4/month; private, same address, nothing moves), or a private code repo plus a public repo holding only the built app at the same address (free, more setup). Either way the built app's code stays readable by anyone who opens the site; going private hides the docs and history. If private, the specialist chats need GitHub access to read this board.
- [ ] **Delete `scout-mockup`:** fully merged; the bot's access can't delete branches. The repo's **Branches** page, then the trash can beside it.
- [ ] **Web address:** stays on github.io for now (Dec 11). Decide on a paid domain before inviting strangers, not after.
- [ ] **Install guide** on his iPhone 16: does each drawn step match what Safari shows?
- [ ] **Taps land right** on the Game keys (Show Where Taps Land helps).
- [ ] **Offline:** close the app, turn on Airplane Mode, open it.
- [ ] **With the new security lock** (shipped Dec 14): the app installs, opens offline, plays sounds, shares a picture, and a Discord post goes through. (Weather comes back with the next order; check it then.)
- [ ] **Update while open** (shipped Dec 9): with the app open, wait for a push to go live, then open the Book and check the handwriting still shows.
- [ ] **Sound:** organ, PA voice, the intro's bat and cheer, sound through Silent.
- [ ] **VoiceOver:** about ten minutes, before any claim about blind scorekeepers.
- [ ] **Backup round trip:** save a backup, remove the Home Screen app, add it again, restore.
- [ ] **Weather** (shipped Dec 15): at your first real coin toss the explanation shows once and iOS's prompt follows; the weather shows in the Book and on the Recap; iOS doesn't ask again on later launches; and the Settings path in the "Location is off" note is right (or tell the Head Architect where iOS puts it).
- [ ] **Handheld sounds** (shipped Dec 15): pick Handheld in Sounds and listen through the speaker and with Silent on: as loud as the organ, not louder, and no cue too harsh (Strikeout and Big Out are the rough ones).
- [ ] **iPad words** (if an iPad is handy): the restore warning and backup reminder say iPad.
- [ ] **Sideways and iPad** (shipped Dec 9): turn the iPhone sideways on each tab; check the iPad if one's handy.
- [ ] **Highlighter sheet** scan (HANDWRITING.md, Sheet G).
- [ ] **Trademark search** for the name ScoreKept.
- [ ] **A real or practice game night,** start to finish (spring at the latest).

## Up next (ideas, not approved)

Pulled from BACKLOG when Steve picks the next batch. Nothing here gets built until it becomes an order.

- Protect `main` (no force-push or delete) and turn on GitHub's secret scanning and dependency alerts. Settings only, so Steve or the Head Architect in a browser; offered Dec 15, not picked.

- Test upkeep: the two WebKit welcome-screen tests that time out now and then.
- The game "fits iPhone 16" tests that fail under a heavy load and pass at `--workers=2`: make them steady.

## Recently shipped

| Date | Version | What |
| --- | --- | --- |
| Dec 15 | 2026.12.15-1 | Weather at first pitch in the Book and Recap (asks once), the Handheld sound pack, iPhone or iPad by device, the writer's Dec 14 fixes, CSV guard |
| Dec 14 | 2026.12.14-1 | Security at the Gate: a Content Security Policy, backups that show only text with a 250 MB limit, the owner's name kept out of the code |
| Dec 9 | 2026.12.09-2 | Handoff branch in CLAUDE.md; an app left open keeps its offline copy when a new version lands; BACKLOG duplicates removed |
| Dec 9 | 2026.12.09-1 | Sideways and iPad cleanup: iPad Game fills the screen, Organ beside its wheel, Stats one row each, compact Team header, flush Book, split views on iPad upright |
| Dec 7 | 2026.12.07-2 | The writer's words batch: Help, tours, settings notes, errors, install note; Depth Chart word tags |
| Dec 7 | 2026.12.07-1 | Sideways layouts on every tab |

## Specialists

Each specialist reads this board before a review and saves findings to its Project doc (or `notes/` here). Roles and starters: the Project doc `claude/team-roles-and-starters.md`.
