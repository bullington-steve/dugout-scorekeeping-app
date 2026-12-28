# Report: Trophy Case mockup

**Order:** [orders/2026-12-27-trophy-case-mockup.md](../orders/2026-12-27-trophy-case-mockup.md)
**Mockup page:** https://claude.ai/artifact/SvzS8qgqGBUB2BXaL7ZRXG
**Pictures:** `mockups/2026-12-27-trophy-case/` on `mockups` (`20e2c0b`), 34 PNGs.
**Live:** nothing. Mockup only: `main` is unchanged.

## Questions for Steve (also on the page)

1. **The list:** keep, move, or cut any feat, and add any you're missing? The data check below flags three team feats that Dugout Mode can't always see. Should reaching on an error count for On Base Every Trip? (yes / no)
2. **Tier shapes:** A (cups of rising size and a diamond crest) or B (a medal, a plaque, a cup, and a diamond crest)? **Steve, Dec 28: Shapes B.**
3. **The case:** shelves (a) or checklist rows (b)? **Steve, Dec 28: Checklist Rows (b).** (With rows, wood isn't needed, so question 7 is only bronze and silver.)
4. **A season points leaderboard of players** on the wall? (yes / no)
5. **Park sign callouts for Gold and Diamond only?** (yes / no)
6. **League Champions** in the Stats ••• menu next to New Season, or somewhere else?
7. **Bronze and silver as new picture colors,** for the trophy art only (plus wood, if you pick shelves)? (yes / no)
8. *(new)* **DP, TP, and Perfect Inning in Dugout Mode:** count them only in Scorekeeper Mode, or add Double Play and Triple Play quick keys to the other team's half? The keys would be a saved-data change. (Scorekeeper only / add the keys)

## What's on the page

- **Team tab, Trophy Case:**
  - a Trophies view beside the roster, with the season menu;
  - the team's points and season list;
  - the players by points;
  - the club wall: League Champions and Undefeated banners, a Club Records board, and the Diamond log.
  - Both arrangements, (a) shelves and (b) rows, with both shape sets, in light and Dark Mode.
  - iPhone sideways, with room for the Dynamic Island, and iPad sideways in three columns.
- **A player's trophies** on the player card: checked feats show the date and opponent, and the rest are dimmed with "Not yet this season".
- **The callout:** the board's sign reads "GRAND SLAM · BECCA LINDQVIST" for about two seconds, then goes back to the Last play.
- **Saved to Season:** a New Trophies list, plus one "New trophies:" line in the Recap text and the Discord post.
- **League Champions:** Mark League Champions… in the iPhone's own ••• menu, then a confirming sheet (Cancel and Done) showing the banner.
- **Shapes A and B:**
  - at list size (ink-only interface icons with the tier's name) and wall size (drawn art in the finishes);
  - the new colors: bronze #a8683a and its edge #6e3f1f, silver #b9bfc6 and its edge #6f7781, and wood #7a5232 and #4e341f;
  - a red-green color-blindness simulation, which shows bronze and gold need their shapes and names.

## Per-feat data check

Our batting is saved play by play in both modes. The other team's half in Dugout Mode is quick taps (+1 Run, +1 Out, hit, error, homer).

| Feat | Saved today? | Notes |
| --- | --- | --- |
| Single, Double, Triple, Home Run, Walk, Sac Fly | Yes | Each plate appearance's result |
| Run, RBI, Three-RBI Game | Yes | Runs and RBI credit are saved with the play |
| Two-Hit, Three-Hit, Multi-Homer Game | Yes | Per game |
| On Base Every Trip | Mostly | No hit-by-pitch key (scored as a walk today, so it still counts); errors are Steve's call |
| Walk-Off Hit, Walk-Off Win | Yes | Replay knows the walk-off and the play that ended it |
| Grand Slam | Yes | A home run with the bases loaded before the play |
| Inside-the-Park Home Run | Yes | The home run's inside-the-park mark (`ip`) |
| Hitting for the Cycle | Yes | 1B, 2B, 3B, HR in one game |
| Win, Comeback Win, Run-Rule Win, Shutout | Yes | The final, the score after each play, and the run-rule end |
| 10-Run Inning | Yes | The line score |
| Three-Game Win Streak | Yes | The season's games in order |
| Undefeated Season | Yes, with a caveat | Seasons have no end mark, so it reads "so far" until League Champions is marked or a new season starts |
| Double Play, Triple Play (our defense) | Scorekeeper Mode only | Dugout Mode records +1 Out taps, not the play (question 8) |
| Perfect Inning | Scorekeeper Mode only | Dugout Mode has no walk key for their half, so a walk that doesn't score is invisible (question 8) |
| League Champions | New | A saved field on the season: schema 8, a migration, and an old-backup test |
| Club records, Diamond log | Yes | Across every saved season |

## What the build would touch

- **CLAUDE.md Decisions:**
  - the Nov 22 Rare Plays removal, since rare plays return as trophies on the Team wall and the Book footer stays as it is;
  - new lines for the season reset, no "first" trophies, the four tiers, banners not pennants, League Champions marked by the scorer, and no scorekeeper shelf.
- **MASTER_SPEC:**
  - §14 (scorekeeper rewards and the Rare Plays history);
  - the Team tab, which gets a Trophies view beside the roster (new);
  - the player card;
  - Saved to Season;
  - the Recap and Discord text;
  - the Game board's sign;
  - the Stats ••• menu.
- **House style:** bronze, silver, and wood would go in the PICTURE set only, with Steve's yes.
- **Saved data:** League Champions only, plus DP and TP quick keys if question 8 says so.

## Saved data

None for the mockup.

## Game day

Nothing.
