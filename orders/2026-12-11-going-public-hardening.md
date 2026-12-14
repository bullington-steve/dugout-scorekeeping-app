# Order: hardening before strangers use ScoreKept

**Status:** Done, `43ce9f4` and `8f957da`, version 2026.12.14-1 (Steve's yes, Dec 11: "Put the orders on the board."). Report: [reports/2026-12-11-going-public-hardening.md](../reports/2026-12-11-going-public-hardening.md). One question for Steve in the report (CSV formulas).
**Written by:** Head Architect, Dec 11.
**Saved data:** none expected. If any step would change what's saved, stop and list it in the report. **App version bump:** yes (steps 1 and 2 change the app), with README, Help if it mentions the change, and What's New per CLAUDE.md.

## Why

Steve may let strangers install ScoreKept from its GitHub Pages address. There's no server and no accounts, so the risks are narrow: a page that could be made to load or send things it shouldn't, and a backup file from someone else that carries something unexpected. The Head Architect scanned the public repo on Dec 11: no secrets, no real names, no personal email, no `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval`, or `new Function` in `src/`, and backups already never carry Discord links (`tests/unit/store/backup.test.ts`, `tests/unit/store/import-v1.test.ts`).

## Steps

1. **A Content Security Policy** as a `<meta http-equiv="Content-Security-Policy">` tag in `index.html` (GitHub Pages can't send headers). Start from:
   - `default-src 'self'`
   - `connect-src 'self' https://api.open-meteo.com https://discord.com https://discordapp.com`
   - `img-src 'self' data: blob:`, `media-src 'self' data: blob:`, `font-src 'self'`, `worker-src 'self'`, `manifest-src 'self'`
   - `script-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'none'`
   - `style-src 'self'`, adding `'unsafe-inline'` only if the build or the app truly needs it (say which in the report).

   Then widen only what the app actually uses: the sounds, the Organ, Share Picture, Add to Calendar, CSV and MIDI export, the install guide, Help's outside links (plain links need nothing), and the dev server. Every Chromium and WebKit test must pass with the policy on, plus one new test that fails if the tag goes missing and one that loads every tab with no CSP errors in the console. Don't add any new host without listing it in the report.
2. **Backup import stays text-only.** Add tests that import a backup whose team, player, opponent, park, and note fields hold markup (for example `<img src=x onerror=alert(1)>` and `"><script>`) and check that every screen shows it as plain text and runs nothing (Team, Game board, Book, Stats, the player card, Scout, the recap and Share Picture). A file that isn't a ScoreKept backup, or is far larger than any real one (pick a limit well above the biggest real backup with song files, and say what you picked), gets the existing plain error message, never a freeze. Use made-up names only.
3. **Steve's name out of the app's code** (Dec 6 decision): four CSS comments from the Dec 9 sideways work end "approved by Steve" (`src/styles/app.css`, `src/ui/game/game.css`, `src/ui/sound/sound.css`, `src/ui/stats/stats.css`). Make them read "(Dec 9, from the Head Architect's proposal)". Add a check to the existing name test so `src/` can't carry the name again, if it doesn't already cover comments.
4. **Record in BACKLOG, Going public** (a new short section): the address stays `bullington-steve.github.io/dugout-scorekeeping-app/` for now (Steve, Dec 11). Before strangers are invited, Steve decides whether to buy a domain (paid, so ask first). Moving later means each user saves a backup, installs from the new address, and restores; a later idea is a guided **Move to New Address** step that makes the backup and shows the new link.
5. **Report** in `reports/2026-12-11-going-public-hardening.md` on `handoff`, and set this order's Status to Done with the commit and version.

## Done means

- The policy is on and every test passes in both browsers. The report lists the final policy line by line and any host or allowance added beyond the starting list, with why.
- Markup in an imported backup shows as text everywhere, and an oversized or wrong file gets a plain message.
- `git grep -n "Steve" -- src` finds nothing.
- Only Steve can confirm on his iPhone: the app installs, opens offline, plays sounds, shares a picture, and loads the weather with the policy on.
- What a teammate would notice on game day: nothing.
