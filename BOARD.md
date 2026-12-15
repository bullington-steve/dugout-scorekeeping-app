# ScoreKept board

The living page for ScoreKept work. The Head Architect keeps it current; the bot's reports feed it. How it works: [README.md](README.md).

**Last refreshed:** Dec 15, 2026, by the Head Architect. **Live version:** 2026.12.15-1 (`a354f12`). **Season:** off-season, so fixes go live as soon as tests pass (CLAUDE.md, Dec 5).

## Ready for the bot

Steve said yes. Build in this order, then report.

Nothing. Waiting on Steve's picks for the handheld mockup.

## Building now

Nothing.

## Held (needs Steve's yes before building)

- **Handheld Replay and the home-run blip:** [mockup](https://claude.ai/artifact/44hHedX3bkpaAaeoEHrG88). Steve picks: Replay A, B, or neither; the blip yes or no, Handheld pack only or always; a tan or cream case. Head Architect suggests A, tan, and the blip with the Handheld pack only.
- **Compare Styles for Suggest Order:** simulated runs per game for each batting order style. Needs a mockup first (BACKLOG, Waiting on Steve).

## Waiting on Steve

Things only Steve can do on his iPhone or in person. Building doesn't wait on these.

- [ ] **GitHub sign-in:** two-factor sign-in (passkey or authenticator app), a strong unique password, recovery codes saved. A must before strangers install, since whoever controls the account controls every installed copy's next update.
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
