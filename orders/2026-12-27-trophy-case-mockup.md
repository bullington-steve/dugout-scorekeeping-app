# Order: mockup of the Trophy Case, season trophies for players and the team, all-time club banners

**Status:** Done, Dec 28: mockup page https://claude.ai/artifact/SvzS8qgqGBUB2BXaL7ZRXG, pictures on `mockups` (`20e2c0b`), [report](../reports/2026-12-27-trophy-case-mockup.md). Waiting on Steve's picks. Was: Ready (mockup only). Steve, Dec 27 (Head Architect chat): "season specific trophies that reset would be best. Maybe nothing that says first this or that because we might be getting people midseason … Assigning different feats certain weights and values … a single is just a basic thing but a grand slam or inside the park home run those are more rare like they would be in a video game. We could have both team and player tracking … all time badges or pennants as well for any feats that should be noted over time for the club such as a pennant win." His answers to the three follow-up calls: League Champions marked by the scorer, "Ok"; championships as "Banners for now"; a scorekeeper shelf, "No". **Build nothing live.** The build needs Steve's picks on the mockup page and a new yes.
**Written by:** Head Architect, Dec 27.

## Why

The Team tab is the clubhouse wall, and a clubhouse wall is where a team's trophies and banners hang. A season checklist with weighted feats gives every player something to chase from the first game they play, including anyone who joins in June, and it rewards the rare plays the way a video game does.

## What Steve decided (record these in Decisions when it's built)

- **Season trophies reset each season.** Last season's case stays viewable through the season menu, like old stats.
- **No "first" trophies** (no first hit, first homer). A feat is checked off once per season, the first time it happens that season.
- **Weighted feats in four tiers** with point values, and season point totals for each player and for the team.
- **Players and the team** each have their own season list.
- **All-time club honors never reset** and hang as **banners** (not pennants: the felt pennant is the team's mark, Nov 17).
- **League Champions is marked by the scorer** at season's end, since the app can't know the standings. That's a new saved field when built: `schemaVersion`, a migration, and an old-backup restore test.
- **No scorekeeper shelf.**
- **Rare Plays return as trophies** on the Team wall, which replaces the Nov 22 removal of the Book footer's Rare Plays checklist. The footer stays as it is.

## The starting list (the Head Architect's proposal; Steve adjusts it on the page)

| Tier | Points | Player, each season | Team, each season |
| --- | --- | --- | --- |
| Bronze | 10 | Single, Double, Walk, Run, RBI, Sac Fly | Win, Double Play |
| Silver | 25 | Triple, Home Run, Two-Hit Game, Three-RBI Game | Comeback Win (trailed by 3 or more), Run-Rule Win, Perfect Inning (our defense, three up and three down) |
| Gold | 50 | Three-Hit Game, Multi-Homer Game, Walk-Off Hit, On Base Every Trip (3 or more trips; hits, walks, hit by pitch) | Walk-Off Win, 10-Run Inning, Three-Game Win Streak |
| Diamond | 100 | Grand Slam, Inside-the-Park Home Run, Hitting for the Cycle | Triple Play, Shutout, Undefeated Season |

**All-time club wall:** League Champions banners (one per title, with the year), Undefeated Season banners, a club records board (most home runs in a season, most hits in a season, most runs in a game, each with the player or game and the date), and a log of every Diamond feat with the date, the opponent, and the player.

For each feat, the report says whether today's saved plays already hold what it needs (for example, inside-the-park home runs, the run rule ending a game, an error versus a hit) and names any feat that would need something new. Season trophies are meant to be worked out from saved plays like every other stat, so past seasons fill in by themselves and no saved-data change is needed beyond League Champions.

## What stays

- The house style: the athletic face for labels, the handwriting only for what a scorer or coach writes by hand, the button roles, the color jobs, 44-point taps, 7:1 contrast, the 12-point floor, no em dashes, no emoji.
- **Never color alone:** bronze, silver, gold, and diamond each get a different shape and their name in words, not just a finish. Increase Contrast and the red-green color-blindness check included.
- **No pop-ups, toasts, or banners sliding in** (no Material or console-style unlock alerts). The ballpark announces instead (below).
- Fixed words only, no AI-written text. VoiceOver reads each trophy's name, tier, points, and the game it came from, or "not yet this season."
- Home and visitors stay equals: trophies belong to whichever saved team is on the Team tab. Opponents get none for now.

## Screens to mock up

Sample season (the Diamond Dogs with a well-filled case), iPhone 16 upright (393 × 852) and sideways (852 × 393), light and Dark Mode, plus iPad sideways (1180 × 820) for the Team wall:

1. **Team tab, Trophy Case:** the season menu, the team's season list and point total, the players with their point totals (tap through to a player), and the all-time club wall with banners, the records board, and the Diamond log. Show two arrangements: **(a)** a trophy shelf with each tier on its own shelf, and **(b)** ruled checklist rows grouped by tier, like the rest of the Team tab.
2. **A player's trophies** on the player card: their season list by tier, checked feats with the date and opponent, unchecked ones dimmed with "Not yet this season", and their point total.
3. **The moment it happens:** in Scorekeeper Mode, the park sign on the Game board calls out a Gold or Diamond feat for about two seconds ("GRAND SLAM · BECCA LINDQVIST"). Bronze and Silver are checked quietly. Reduce Motion: the words appear without moving.
4. **After Save to Season:** a "New Trophies" list in the Saved to Season panel, and one line for it in the Recap text and the Discord recap post.
5. **Marking League Champions:** where the scorer marks the title (the Head Architect suggests the season's ••• menu in Stats, next to New Season), and the banner it hangs.

**Two sets of tier shapes to compare:** **(A)** trophy cups of rising size, with a diamond-shaped crest for Diamond; **(B)** a medal, a plaque, a cup, and a diamond crest. At list size, these are interface icons in the one icon set at `--icon-stroke`. On the wall, the case and banners may be drawn art, held to the real-object rule. Bronze and silver finishes are new colors, so put them in the `PICTURE` set for the trophy art only, and list them on the page for Steve's yes.

Commit the PNGs to the `mockups` branch in `mockups/2026-12-27-trophy-case/` and publish the usual mockup page.

## Questions to put on the page for Steve

1. The list: keep, move, or cut any feat, and add any he's missing?
2. Tier shapes A or B?
3. The case as shelves (a) or checklist rows (b)?
4. Show a season points leaderboard of players on the wall, yes or no?
5. Park sign callouts for Gold and Diamond only, yes or no?
6. League Champions in the Stats season menu, or somewhere else?
7. Bronze and silver as new picture colors for the trophies only, yes or no?

## Report

`reports/2026-12-27-trophy-case-mockup.md` with the link, the questions, the per-feat data check above, and every CLAUDE.md or MASTER_SPEC line the build would touch (the Nov 22 Rare Plays removal, §14 scorekeeper rewards, the Team tab). Saved data: none for the mockup. What a teammate would notice on game day: nothing.
