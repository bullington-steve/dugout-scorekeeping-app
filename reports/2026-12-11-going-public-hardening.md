# Report: hardening before strangers

**Order:** [orders/2026-12-11-going-public-hardening.md](../orders/2026-12-11-going-public-hardening.md)
**Version:** 2026.12.14-1 · **Commit:** `43ce9f4` and `8f957da` on `main` · **Live:** yes, GitHub's test-and-deploy run passed and published it
**Tests:** 474 unit tests passed (1 skipped), 651 screen tests passed in Chromium and WebKit (including 10 new security tests)

## Questions for Steve

1. **Guard the CSV export against formulas?** Found while checking: a name that starts with `=`, `+`, `-`, or `@` (from a stranger's backup, say) goes into **Export Batting (CSV)** and **Export Games (CSV)** as is. A spreadsheet app would treat that cell as a formula. The usual fix puts a `'` in front of such a cell, so it shows as text. Not in this order, so not built. Yes or no.

## What changed

### 1. Content Security Policy (on)

A meta tag on `index.html` and `sounds.html`, the final policy line by line:

- `default-src 'self'`
- `script-src 'self'`
- `style-src 'self'` (no `'unsafe-inline'`, see below)
- `img-src 'self' data: blob:`
- `media-src 'self' data: blob:`
- `font-src 'self'`
- `connect-src 'self' https://api.open-meteo.com https://discord.com https://canary.discord.com https://ptb.discord.com https://discordapp.com https://canary.discordapp.com https://ptb.discordapp.com`
- `worker-src 'self'`
- `manifest-src 'self'`
- `object-src 'none'`
- `base-uri 'self'`
- `form-action 'none'`

**Beyond the starting list:** four Discord hosts, `canary.discord.com`, `ptb.discord.com`, `canary.discordapp.com`, and `ptb.discordapp.com`. Why: the app's Discord link check (`src/share/discord.ts`) has always accepted webhook links on those addresses. Without them in the policy, a teammate who pasted one would see posts fail with no message. They're Discord's own test-build addresses for the same webhooks. Nothing else was added.

**`'unsafe-inline'` for styles:** not needed. Three bars (the Stats Innings fair-share bar and the player card's position bars) set their width as a style attribute written as text, which the policy blocks. The element helper (`src/ui/dom.ts`) now sets `style` through the browser's style object, which the policy allows. A test proved it: with that fix taken out, the every-tab test fails on exactly those style errors.

**Developer preview:** `vite.config.ts` loosens styles and allows the live-reload connection for the local preview server only. The published build keeps the policy exactly as listed above, and every test runs against the published build.

**Checked with the policy on:** the sounds and the Organ, Share Picture (both the Recap and the Scorecard), the Defense whiteboard, Help's outside links, and the sounds page. Add to Calendar, CSV, and MIDI export make files through `blob:` downloads or the share sheet, and the policy doesn't restrict those.

### 2. Backups stay text-only

- **Markup test:** a backup whose team, players, opponents, games (opponent, park, scorer), schedule, seasons, parks, and scorer name hold `<img src=x onerror=…>` and `"><script>…`. Every screen shows it as typed and runs nothing: the Game board, Book, Recap (its picture and its text), Stats, Scout, Team, and the player card. No dialog opens, and no element from the markup appears.
- **A photo pointing off the device** (`https://example.com/…`) in the same backup never loads. The test checks that no request leaves for an outside host.
- **Size limit: 250 MB** (`MAX_BACKUP_BYTES`). The biggest realistic backup is a whole team's walk-ups as full songs, about 150 MB. A bigger file gets the plain "That file isn't a ScoreKept backup…" message without being read, so it can't stall the iPhone. The limit has a unit test. The e2e test also covers a web page and a JSON file that isn't a backup, both getting the plain message.
- **Made-up names only** (the sample team's, with markup added).

### 3. The name out of the code

The four comments now end "(Dec 9, from the Head Architect's proposal)". `git grep -n "Steve" -- src` finds nothing. A new check in `tests/unit/source-rules.test.ts` reads every file under `src/`, comments included, and has a test that proves it catches the name.

### 4. BACKLOG, Going public

The address stays on github.io until Steve decides on a domain (paid, so ask first). Moving later means backup, reinstall, and restore. The guided **Move to New Address** idea is listed.

### Tests that had to change

The first full run failed 22 tests in each browser, and none of the failures was an app problem. Those tests add a test-only stylesheet to fake the iPhone's notch and Home indicator, or the largest text size, and the policy refused it, as it should for anything inline. They now use `testStyle()` (`tests/helpers/app.ts`), which adds the styles through a stylesheet object the policy allows, so the policy stays on in every test. No test was loosened or skipped.

### Also

- **What's New** ("Security at the Gate"), **Help → Privacy**, **README → Privacy**, MASTER_SPEC (Hardening), LESSONS 138, and a Dec 11 line in CLAUDE.md's Decisions.

## Saved data

No change. No new keys.

## Only Steve can confirm on his iPhone

With the policy on, check that:
- the app installs;
- it opens offline;
- it plays sounds;
- it shares a picture;
- it loads the weather;
- a Discord post still goes through.

## What's left

Nothing from this order. Question 1 is new.

## What a teammate would notice on game day

Nothing.
