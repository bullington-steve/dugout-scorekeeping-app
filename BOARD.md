# ScoreKept board

The living page for ScoreKept work. The Head Architect keeps it current; the bot's reports feed it. How it works: [README.md](README.md).

**Last refreshed:** Dec 27, 2026, by the Head Architect. **Live version:** 2026.12.17-1 (`ecf1c49`). **Season:** off-season, so fixes go live as soon as tests pass (CLAUDE.md, Dec 5).

## Ready for the bot

Steve said yes on the decision desk (Dec 20 round). Build in this order, then report.

1. [Game Replay as the handheld](orders/2026-12-20-handheld-replay.md): round 3's real lights, the readout ticking up run by run, SLOW · FAST, Handheld beeps, REPLAY on the case, H1 sideways with Back and Next lined up.
2. [Discord](orders/2026-12-20-discord.md): Send Test, keep and retry failed posts, posts under the team's name, a live score in one message, Post Lineup.
3. [Setup question and Book touches](orders/2026-12-20-setup-question-and-book-touches.md): "What are you setting up?" for new users, Player of the Game and Scorer's Notes in the Book, and the Dec 20 answers on record.
4. [Trophy Case mockup](orders/2026-12-27-trophy-case-mockup.md) (mockup only, nothing live): season trophies for players and the team in four weighted tiers, all-time club banners, League Champions marked by the scorer. Steve's yes, Dec 27.

## Building now

Nothing.

## Held (needs Steve's yes before building)

Steve answers on the [decision desk](https://claude.ai/artifact/3j353WfszDUkrG3zTpFF2H). The Head Architect reads the answers from there and turns each yes into an order. State of the app, Dec 20: https://claude.ai/artifact/JCbh8xcuQKeEGEMfmCKz56

- **The new name and the address** (Steve, Dec 20: "Something else, still TBD"). Dec 27 review: https://claude.ai/artifact/AWGGvmXV8gVirnsqqS7s9Q. Seasons are tied to the address, not the name, so the open pick is B (a name-free home domain now, move once in January, rename later as a plain update) or C (wait for the name, then domain and rename together). Either way the move keeps the old GitHub address running with a Move to New Address screen, from a new repo, since a custom domain on this repo would forward the old address and strand installed seasons.
- **Later, by Steve's Dec 20 answers:** Compare Styles for Suggest Order; nearest saved park first; team logos as pins (after the rename); Discord season stats post and threads.

## Waiting on Steve

Things only Steve can do on his iPhone or in person. Building doesn't wait on these.

- [ ] **GitHub sign-in:** two-factor sign-in (passkey or authenticator app), a strong unique password, recovery codes saved. A must before strangers install, since whoever controls the account controls every installed copy's next update.
- [ ] **Protect `main` and turn on GitHub's security alerts** (Steve's yes, Dec 20; settings only, the bot can't change them). Repo **Settings**, **Rules**, **Rulesets**, **New branch ruleset**: target `main`, turn on **Restrict deletions** and **Block force pushes**, and nothing that requires pull requests (the bot pushes straight to `main`). Then **Settings**, **Code security**: turn on Dependabot alerts and secret scanning with push protection.
- [ ] **Delete `scout-mockup`:** fully merged; the bot's access can't delete branches. The repo's **Branches** page, then the trash can beside it.
- [ ] **Web address:** buy the domain right after the name (Steve's yes, Dec 20), with two-factor sign-in, auto-renew, and the registrar lock.
- [ ] **Install guide** on his iPhone 16: does each drawn step match what Safari shows?
- [ ] **Taps land right** on the Game keys (Show Where Taps Land helps).
- [ ] **Offline:** close the app, turn on Airplane Mode, open it.
- [ ] **With the new security lock** (shipped Dec 14): the app installs, opens offline, plays sounds, shares a picture, and a Discord post goes through. (Weather comes back with the next order; check it then.)
- [ ] **Update while open** (shipped Dec 9): with the app open, wait for a push to go live, then open the Book and check the handwriting still shows.
- [ ] **Sound:** organ, PA voice, the intro's bat and cheer, sound through Silent.
- [ ] **VoiceOver:** about ten minutes, before any claim about blind scorekeepers.
- [ ] **Backup round trip:** save a backup, remove the Home Screen app, add it again, restore.
- [ ] **The new Organ** (shipped Dec 17): one tap plays fast enough mid-inning, the mini player is easy to reach, sideways looks right.
- [ ] **Weather** (shipped Dec 15): at your first real coin toss the explanation shows once and iOS's prompt follows; the weather shows in the Book and on the Recap; iOS doesn't ask again on later launches; and the Settings path in the "Location is off" note is right (or tell the Head Architect where iOS puts it).
- [ ] **Handheld sounds** (shipped Dec 15): pick Handheld in Sounds and listen through the speaker and with Silent on: as loud as the organ, not louder, and no cue too harsh (Strikeout and Big Out are the rough ones).
- [ ] **iPad words** (if an iPad is handy): the restore warning and backup reminder say iPad.
- [ ] **Sideways and iPad** (shipped Dec 9): turn the iPhone sideways on each tab; check the iPad if one's handy.
- [ ] **Highlighter sheet** scan (HANDWRITING.md, Sheet G).
- [ ] **New name** (Steve, Dec 20: ScoreKept is out, too close to the App Store's "ScoreKeep - Baseball Scoring" in the same category; "Dugout" names are out too, since "Dugout: Baseball Scorekeeper" exists). Inning Ink is out too (Steve, Dec 20: Inkpitch, an offline baseball and softball scorebook, holds the "ink" angle). New direction: the ballpark and an app you can count on. Press Box, Grandstand, Backstop (a baseball pitch-tracking app, a softball fitness app) and Pennant are taken; Ballyard and Twilight League are on the decision desk. Before buying: registrar check for the .com and .app, USPTO search, App Store search. Then the rename and the domain move ship as one order, so users move once.
- [ ] **A real or practice game night,** start to finish (spring at the latest).

## Up next (ideas, not approved)

Pulled from BACKLOG when Steve picks the next batch. Nothing here gets built until it becomes an order.

- Protect `main` (no force-push or delete) and turn on GitHub's secret scanning and dependency alerts. Settings only, so Steve or the Head Architect in a browser; offered Dec 15, not picked.

- Test upkeep: the two WebKit welcome-screen tests that time out now and then.
- The game "fits iPhone 16" tests that fail under a heavy load and pass at `--workers=2`: make them steady.

## Recently shipped

| Date | Version | What |
| --- | --- | --- |
| Dec 17 | 2026.12.17-1 | The Organ without the wheel: tap list, quick tiles, mini player, green with the amber Now Playing screen |
| Dec 15 | 2026.12.15-1 | Weather at first pitch in the Book and Recap (asks once), the Handheld sound pack, iPhone or iPad by device, the writer's Dec 14 fixes, CSV guard |
| Dec 14 | 2026.12.14-1 | Security at the Gate: a Content Security Policy, backups that show only text with a 250 MB limit, the owner's name kept out of the code |
| Dec 9 | 2026.12.09-2 | Handoff branch in CLAUDE.md; an app left open keeps its offline copy when a new version lands; BACKLOG duplicates removed |
| Dec 9 | 2026.12.09-1 | Sideways and iPad cleanup: iPad Game fills the screen, Organ beside its wheel, Stats one row each, compact Team header, flush Book, split views on iPad upright |
| Dec 7 | 2026.12.07-2 | The writer's words batch: Help, tours, settings notes, errors, install note; Depth Chart word tags |
| Dec 7 | 2026.12.07-1 | Sideways layouts on every tab |

## Specialists

Each specialist reads this board before a review and saves findings to its Project doc (or `notes/` here). Roles and starters: the Project doc `claude/team-roles-and-starters.md`.
