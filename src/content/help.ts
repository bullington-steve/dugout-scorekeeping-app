/*
 * Help & How to Score. Fixed text written in advance (no generated
 * content). Grows phase by phase; see docs/SPEC.md §11 for the full list.
 */
export interface HelpSection {
  title: string;
  paragraphs: string[];
  /** Further reading, opened in Safari (linked, never copied). */
  link?: { label: string; href: string };
}

/** Privacy (beta, Nov 15): what stays on the device, and the only times the app goes online. */
export const PRIVACY: string[] = [
  'Everything you score stays on your iPhone or iPad: your team, games, stats, sounds, and settings. There’s no account, no sign-in, no ads, and no tracking. ScoreKept doesn’t collect anything about you or your team.',
  'It goes online only when you use one of these. Weather: only with Weather at First Pitch on. At the coin toss, ScoreKept asks where the field is, rounds it to about a kilometer, and asks Open-Meteo for the weather. Discord: a poll or recap you post goes to your channel. The links stay on this device and are never in a backup. Directions: Apple Maps opens with the park’s name when you tap it.',
  'Backups are files you save yourself, in Files or iCloud Drive or wherever you choose. Send Feedback puts your note (and, if you leave it on, the error log) in an email to ScoreKeptApp@gmail.com or on the clipboard; nothing is sent until you tap Send yourself.',
  'Updates come from the same web address the app was installed from, and the app loads only its own files: nothing from anywhere else can run inside it. It also runs only on its own page: put inside another website, it shows one line and a link and starts nothing. A backup holds only names, games, settings, and sounds, never anything that runs. Restoring one replaces everything ScoreKept has, so save your own first. Deleting ScoreKept from the Home Screen deletes everything it kept.',
];

/** About (Nov 16): who made what, in plain words. Keep in step with the README's Credits. */
export const CREDITS: { title: string; lines: string[] }[] = [
  {
    title: 'Fonts',
    lines: [
      'Alfa Slab One, by The Alfa Slab One Project Authors (SIL Open Font License 1.1), for the ScoreKept name.',
      'Barlow Condensed, by The Barlow Project Authors (SIL Open Font License 1.1), for buttons, labels, and the scoreboard’s words.',
      'The Book’s handwriting is a real scorekeeper’s hand, made into a font, with Kalam by Indian Type Foundry (SIL Open Font License 1.1) for the few characters it doesn’t have.',
    ],
  },
  {
    title: 'Music',
    lines: [
      'Out of the box, their strikeouts get Three Strikes and our wins get The National Game finale; Settings, Sounds & Walk-Up Songs lets you pick the wah-wah, Victory Fanfare, or anything else for each moment.',
      'The Organ plays public-domain music from the original sheet music (IMSLP, the Library of Congress, the Levy Sheet Music Collection, and OpenScore), traditional ballpark tunes, and originals written for ScoreKept. Each tune names its composer in the Organ.',
    ],
  },
  {
    title: 'Weather',
    lines: ['Weather data by Open-Meteo.com (CC BY 4.0).'],
  },
];

/** Known Issues (beta, Nov 15): what testers might run into, said plainly. Keep current. */
export const KNOWN_ISSUES: string[] = [
  'Your scores live on one iPhone or iPad. There’s no syncing between devices yet; to move to another one, save a backup and restore it there.',
  'Weather needs a signal and location turned on for ScoreKept. Without either, the Book has no weather line for that game.',
  'When ScoreKept plays a sound, music playing in another app pauses. Start your music again after the game, or turn game sounds off with the speaker on the Game tab.',
  'Built for slowpitch. Steals and wild pitches can be turned on in the rules, under Running Between Pitches. A pitch counter comes later.',
  'In Dugout Mode, the other team’s half-innings are kept as totals, so their page in the Book has no boxes for those innings.',
  'After an update, close the app fully and reopen it to pick it up.',
];

export const HELP: HelpSection[] = [
  {
    title: 'Looking Around First',
    paragraphs: [
      'On a new iPhone or iPad, tap PLAY BALL! (with Reduce Motion on, the screen stands still and the tap goes straight on), then Look Around with Sample Data First on the welcome screen. The made-up Diamond Dogs have six games played, tonight’s game in the fourth inning, and two more on the schedule. Score a few plays to try it.',
      'When you’re ready for your own team, tap Clear on the Sample season line under any tab’s title. Hide tucks the line away until you close ScoreKept.',
      'Settings is the gear at the top right of every tab. During a game, the gear on Game opens that game’s settings first (mode, count, clock, End Game Now), with All Settings as the first row.',
    ],
  },
  {
    title: 'Setting Up Your Team',
    paragraphs: [
      'On the Team tab, tap Edit Team for your team’s name, short name, and colors. One grid shows all 18 colors; tap Primary or Secondary above it to pick which one you’re choosing. The board at the top stays in view and shows them as you pick, and the Big League Colors menu fills in a city’s look in one tap. Everything saves as you go; tap ✕ when you’re finished.',
      'Your team’s mark is a felt pennant in your colors: the first color is the felt, the second runs down the staff and outlines the letters. Where there’s less room, a small patch with two sleeve stripes stands in. The teams you play are saved too: set their colors in Game Settings, Opponent Colors, and their pennant shows on the recap and in Scout. Both are trimmed in a thin outline, your second color when it shows against what’s behind it, otherwise cream on dark grounds and navy on the cream page.',
      'The Team tab is your roster card: one row per player, with the jersey number in its block.',
      'More than one team? Tap your team’s name or pennant on the Team tab to switch, or choose Add Team… at the bottom of that menu. Each team keeps its own roster, colors, games, and schedule.',
      'Tap + Add Player for each player: name, number, up to three positions, and which side they bat from. Reserves go under + Add Reserve; add a phone number and the Text button beside their name sends them a message. With two or more seasons, tap Change under Season and Schedule to switch.',
      'Add the season’s games with + Add a Game. The next one shows as Up Next on the Game tab, with Start This Game.',
    ],
  },
  {
    title: 'Starting a Game',
    paragraphs: [
      'Tap New Game on the Game tab. First check Who’s Here, then tap players into the batting order. Drag ☰ to move someone, or tap a name for Move Up, Move Down, and Take Out of the Order.',
      'Auto-Fill builds an order from everyone here, and Same as Last Game copies the last one. Each player’s position picker dims positions already taken.',
      'Suggest Order builds the order in the style picked in the menu beside it, and your team remembers the last one. A strong bat is anyone rated 4 or 5 stars, or, without stars, the top third by OPS. Stars stand in for numbers until a player has batted.',
      'Spread (the first choice): a strong bat every third spot, counting from the last batter back to the top, with your best strong bat leading off. The best on-base hitter left bats right before each strong bat, so the big hitters come up with runners on. Left- and right-handed batters alternate only when two hitters are otherwise even.',
      'Traditional: your two best on-base hitters bat first and second, your two best power hitters third and fourth, then everyone else by OPS.',
      'Best First: straight down by OPS. Over a season it gives your best hitters the most trips to the plate.',
      'Under the order, a check warns you when a stretch of batters has no strong bat, in any style. When your league caps runs in an inning, the note says Spread suits it, since a stacked order wastes runs past the cap.',
      'Game Details holds the opponent, the park, Dugout Mode or Scorekeeper Mode, and your league’s rules. Each team remembers the rules it last played by, so a Summer team and a Fall team each start on their own. In Scorekeeper Mode, type their batting order one name per row (+ Add Batter for more), or paste a whole list into the first row. Blank rows are skipped; leave them all blank to use Batter 1, Batter 2, and so on. The pregame checklist shows anything still missing.',
      'At the coin toss, tap We’re Visitors or We’re Home. The game and its clock start then. When time runs out, the clock reads 0:00 and its label says Last Inn.',
    ],
  },
  {
    title: 'Subs and Late Arrivals',
    paragraphs: [
      'During a game, tap Lineups. Sub swaps a player in from the bench (or a new player) in the same spot. Add a Late Arrival puts someone at the bottom of the order.',
    ],
  },
  {
    title: 'The Scoring Buttons',
    paragraphs: [
      'Solid green buttons are for a batter who reaches base. Cream buttons outlined in red pen are for a batter who’s out. Each shows the code you’d write in the book over a plain word: GO over Grounder, K over Swinging. Ball, Strike, and Foul are cream with a navy outline. Undo, Lineups, and Defense are the plain buttons in their own row, and Undo names what it will take back. Every key keeps its place. A key that can’t be used yet is dimmed, like Sac Fly with nobody on third; tap it to hear why. With Increase Contrast on (Settings, Accessibility, Display & Text Size), a dimmed key is a plain muted fill.',
      'The top of the scoreboard shows the batter: their spot in the order (3.), AT BAT, their name, then their jersey number and position (#9 · 1B). Under it is one line: SEASON (.329 AVG · 2 HR · 5 RBI) before their first trip to the plate today, then TODAY (hits for at-bats and each trip, like 1-for-2 · Foul Out, 2B). On Deck is the banner’s last row. The round music button plays the batter’s walk-up. The inning’s arrow is in the bulbs: up for the top, down for the bottom. Settings, Scoreboard Names, First Name Big sets the first name larger.',
      'The Last Play strip along the bottom of the scoreboard says what you just scored, with runs and RBI in gold. A long play slides across so you can read it all.',
      'The tabs stay put while you scroll: along the bottom when your iPhone or iPad is upright, down the left side when it’s sideways. Every tab is always one tap away. The tab you’re on sits in a navy capsule with a gold icon and label.',
      'With Balls and Strikes on, tap Ball, Strike, or Foul for each pitch; the B, S, and O lamps beside the inning keep the count. Ball turns green and says Walk when it would be ball four. Strike and Foul turn red and say Out when they’d end the at-bat. Strike on the out pitch records a swinging strikeout; tap K Looking instead for a called one. BB stays for an intentional walk.',
      'With Hit Location on, the field opens after a ball in play. Tap where the ball went, then Save. Skip records the play without a spot.',
      'In Dugout Mode, the other team’s half uses quick buttons: +1 Run, +1 Out, + Hit, + Our Error, and + Their HR.',
      'The Game screen sizes itself to your iPhone or iPad. Upright, the buttons grow to fill the screen; turn it sideways and the scoreboard sits on the left with the buttons on the right. On an iPad, Last Plays under the buttons lists the last four; held sideways, the scoreboard runs the full height on the left with bigger bases.',
      'Turn your iPhone or iPad sideways and every tab uses the width. Scout and Team show the list on the left and the chosen team or player on the right; tap another to swap. They do the same on an iPad held upright.',
    ],
  },
  {
    title: 'Moving Runners',
    paragraphs: [
      'Hits and walks move runners on their own. For anything else, tap a lit base: a small menu opens on the scoreboard.',
      'Right after a play: +1 Advance, Score (with the RBI to the batter, or without), Out, and −1 Move Back for a runner who went one base too far. Between pitches, the menu follows the game’s rules: in slowpitch, just Out (Left Early, where your league calls that) and a courtesy runner. Where the rules allow stealing, SB, CS, and PO appear, and WP and PB where runners advance on wild pitches; set these in the rules under Running Between Pitches. CR puts in a courtesy runner, and More has the full list. Undo takes back each one by itself.',
      'A ground out moves forced runners up one base, and a walk or hit pushes everyone forced. Tap a runner afterward to change anything.',
      'With more than one runner on, a fielder’s choice or double play asks you to tap the runner who was out; the runners’ bases get a gold ring. Tap Cancel, or any other key, to back out.',
    ],
  },
  {
    title: 'Fixing Mistakes',
    paragraphs: ['Undo takes back the last tap. Tap it again to go back further.', 'For a play further back, tap its box in the Book to Edit Play.'],
  },
  {
    title: 'The Defense Card',
    paragraphs: [
      'During a game, tap Defense. Players run down the side and innings across. Tap a box to pick a position or Sit; if someone already has that position, the two trade places. An inning you haven’t set copies the one before it.',
      'A red ! over an inning means it’s missing a pitcher, a catcher, or an infielder. The last column counts each player’s innings in the field and on the bench.',
      'Tap a name to pin that player in place; your pitcher and catcher start pinned. Auto-Rotate fills the innings not played yet: nobody sits twice until everyone has sat once, Sits First players sit first and Sits Last players last, and players go back to their main position when they can. Innings already played never change.',
      'Plan for sets how many innings Auto-Rotate fills; later innings show “if needed.” Reset clears the innings not played yet. Whiteboard draws the card the dugout way, innings 1 and 5, 2 and 6, and 3 and 7 sharing a column, with Share Picture to send it.',
    ],
  },
  {
    title: 'Depth Chart and Dues',
    paragraphs: [
      'On the Team tab, under Team Tools, Depth Chart lists who can play each position from the positions on each player’s card, main position first. A position with one option or none is outlined in red. Reserves are listed under each position separately.',
      'Dues splits the league fee across everyone on the roster who pays, rounded up to the cent. Tap a name for Paid in Full, an amount paid so far, or Doesn’t Pay for anyone the team covers. The top shows what’s collected and what’s left to go.',
    ],
  },
  {
    title: 'Ending a Game',
    paragraphs: [
      'ScoreKept ends the game by your league’s rules: the last inning, the run rule, a walk-off, or the time limit. Then tap Save to Season.',
      'To end early, tap the gear on the Game tab, then End Game Now.',
    ],
  },
  {
    title: 'The Book',
    paragraphs: [
      'Every at-bat goes in its box: the path around the bases in your Book ink, outs circled in red with which out it was, runs in yellow highlighter, and a thin line toward where the ball went. A run also gets a small solid ◆ in the box’s bottom-left corner, so you can spot runs without the highlighter’s color. Along the top are the pitches in small printed boxes: a dot for a ball, a slash for a strike, a dash for a foul. Short strokes in the top-right corner count the RBI. A heavy slash across the corner after a box marks where a half-inning ended, so you can see where the next inning picks up.',
      'The Book writes first names, the way a scorer does. When two players share a first name, both get an initial (Cody W. and Cody M.). For last names instead, go to Settings, Book, Book Names. The names column takes at most a quarter of the width, and the innings share the rest, so each box has room for big marks. Swipe the page sideways for other innings; the inning being played is underlined in gold. When an inning bats around, it gets a second full column, and its number stays at the left beside the names while you swipe through it. Tap the zoom button (a magnifier with a plus) for Page (every inning played across the screen), Normal, or Close-up (bigger boxes that follow the batter at the plate); the Book remembers your pick on this device. As you scroll down, the inning numbers stay at the top and the names at the left. The scoreboard above the page fills its width; when extra innings won’t all fit, swipe it sideways and the team names stay put.',
      'Under each name, in your handwriting, is what a scorekeeper jots down: the jersey number, where the player played, each move with its inning (SS→P (5) means they went to pitcher in the 5th), and for a sub, the inning they came in. Names are sized by how many letters they have, so names of one length always match, and a long trail of moves wraps to a second line rather than being cut off. The left column is the batting order: 1., 2., and so on.',
      'The Scorekeeper section at the bottom shows, written in by hand, when the first pitch was thrown, when the game ended, and how long it took. With Weather at First Pitch on (Settings, Book), a Weather line under the times shows the temperature, the sky, and the wind at first pitch, and the Recap picture adds the temperature and sky beside the park.',
      'Two more lines are yours to fill in, under the times: Player of the Game and Scorer’s Notes. Tap Add Player of the Game to pick anyone from either lineup, or Add Scorer’s Notes for a short line, up to 120 characters, like “Windy” or “Anderson enters after injury.” Both are written in the Book’s hand. Tap a line to change it; pick None, or delete the words, to take it out. ScoreKept never fills them in for you.',
      'Watch Replay, above the play-by-play, plays the game back on a pocket ballgame: red lights for the runners on the bases, the pitch coming in, and the ball going out to a spot on the field, with the score ticking up one run at a time as each runner reaches home. Play runs it, Back and Next step through, the SLOW · FAST switch sets the pace (your iPhone or iPad remembers it), and the menu jumps to any half-inning. The play’s words stay under the handheld. With the Handheld sound pack chosen, each light ticks and each play ends on its beep; other packs keep Replay quiet.',
      'Tap any box or play-by-play line to Edit Play: change the result, move the ball, change where each runner ended and who gets the RBI, or Delete This Play (tap twice). Everything after it is re-scored, on saved games too, and the stats follow.',
      'Use Visitors and Home above the page to switch teams, the Game menu for another game (LIVE marks the one being scored), the pencil at the top to choose Pencil, Black Pen, or Blue Pen, and the share icon beside it to share the game. During a game, the Book opens with the inning being played fully in view (even after batting around), and the batter at the plate has a gold ribbon down their row and a gold box on their at-bat, with their row brought into view; swipe the page sideways for the others, and the names stay put.',
    ],
  },
  {
    // Our own words, compared with the standard paper method (Nov 23). The Little League page
    // is copyrighted: it's linked as further reading, never copied.
    title: 'How ScoreKept Scores',
    paragraphs: [
      'The Book follows the paper method most scorers learn, with a few changes on purpose. Fielders are numbered by position, not jersey: 1 pitcher, 2 catcher, 3 first base, 4 second base, 5 third base, 6 shortstop, 7 left field, 8 center field, and 9 right field.',
      'Softball adds fielders. With four outfielders, ScoreKept numbers left-center 10 and right-center 11, and a short fielder is 12. Some scorebooks use 10 for a short fielder or the fourth outfielder, so check the positions in the lineup when you compare books.',
      'A ground out names the fielders in order: 6-3 is shortstop to first, and 3U is first base unassisted. F, L, and P are a fly ball, a line drive, and a pop-up, with the fielder who caught it (F7, L8, P4). K is a strikeout swinging and a backward K (ꓘ) is a called third strike. FC is a fielder’s choice, E an error, and SF a sacrifice fly.',
      'On paper, a run means filling in the diamond. ScoreKept shades it with yellow highlighter and adds a small solid diamond in the corner, so a run never depends on color alone.',
      'Like a paper book, each box has small printed squares for the pitches along the top, marked by hand: a dot for a ball, a slash for a strike, and a dash for a foul.',
      'What the book prints stays clean: the grid, the faint diamond, and the pitch squares. What the scorer writes is in the scorer’s own hand, all in one ink: the out number looped in red, the runner’s path traced along the printed bases, the highlighter for a run, RBI strokes, and the slash that ends a half-inning.',
      'ITP marks an inside-the-park home run. ScoreKept doesn’t write IP, since a baseball scorer reads that as an illegal pitch.',
      'A correct book balances: every batter and any tiebreak runner ends a half-inning scored, put out, or left on base. ScoreKept checks every finished game this way, the same proof a paper scorer uses, and notes any half-inning that doesn’t add up at the bottom of the Book.',
    ],
    link: { label: 'Scorekeeping 101, from Little League University', href: 'https://www.littleleague.org/university/articles/scorekeeping-101/' },
  },
  {
    title: 'Stats and Scout',
    paragraphs: [
      'Stats is the back of your team’s baseball card. Tap the season in the navy band to pick another, or All Seasons. The calendar at the top opens the schedule, and ••• holds New Season and Export Batting or Export Games, a spreadsheet file (CSV) that any spreadsheet app opens. A name that starts with =, +, -, or @ exports as plain text, never a formula. In the schedule, Add to Calendar puts every game still to play in Calendar; a single scheduled game has its own Add to Calendar. Overview has the stat line (G, W, L, RS for runs scored, RA for runs allowed), the team’s AVG, OBP, SLG, and OPS under it, the team leaders (tap a name for the player’s card), and every game with View and Delete. Batting has four tables; tap a column’s name to sort by it. Charts shows where every ball went; tap near one to see the play, move it, or View Game. Lineups shows each player’s batting spot and positions, game by game; tap a date to open that game. Innings shows each player’s innings in the field next to a fair share.',
      'Tap any name for the player card: the name on a navy band with the jersey number, one row of headline numbers for the season (AB, AVG, HR, RBI, R, and OPS) and, once there are two seasons, the career, then every season in a table with OBP and OPS, the last three games (tap one to open it in the Book), recent form over the last 5 or 10 games when that’s shorter than the season so far, innings at each position, and a spray chart with its key under it (rings count the bases, a red circle is an out, E is an error; balls hit to the same spot sit side by side so none hides). Share Card sends the whole card as a picture through the share sheet.',
      'Scout lists every team you’ve played, each with its patch, on one clipboard sheet. Tap one for its clipboard: where they hit the ball, as a team and hitter by hitter, with the coach’s read written in by hand. On the chart a hit is a dot with one ring per base (four for a home run), an out is a red circle, and an error is an E.',
    ],
  },
  {
    title: 'Sounds and Walk-Ups',
    paragraphs: [
      'The music notes at the top of the Game tab open the Organ. Charge!, Stretch, and Walk-Up (for the batter at the plate) play in one tap. Below them, tap a menu, then tap a tune to play it; tap it again to stop. The player along the bottom opens Now Playing, with the time left and what’s up next.',
      'Stretch plays Take Me Out to the Ball Game anytime; after that, the stretch won’t play by itself again that game. The Organ plays even with game sounds off. Settings, at the foot of its menus (the gear when your iPhone is sideways), has every sound setting.',
      'The speaker next to it turns game sounds on and off: sound waves when on, slashed when off. Sounds play even with your iPhone or iPad set to Silent, so the speaker is the one way to quiet ScoreKept. The first sound pauses music in another app.',
      'Each play gets its sound, then the next batter’s walk-up, then anything special, like taking the lead. Balls, strikes, and fouls are quiet unless they end the at-bat. Scoring the next play or tapping Undo fades whatever is playing.',
      'Pick each player’s walk-up on their card: one of eight originals, any organ tune, or their own song file, with where to start and how long to play. The round ♪ button on the scoreboard plays it anytime. On a player’s birthday, their first at-bat is Happy Birthday.',
      'Settings, Sounds & Walk-Up Songs has the sound pack (Classic Ballpark, Little League, Big League, Handheld for square-wave beeps from a pocket ballgame, or Quiet), Big Speaker Mode (the spinning swirl and a big echo, for a Bluetooth speaker at the field), the echo (from Off to Big Stadium), the crowd, key clicks (leather, turf, clay, or aluminum), the PA announcer, umpire calls (ball four and strike three only, never every pitch), music between innings, and a tune for each moment. Export as MIDI Files saves every Organ tune as a MIDI file, all in one zip, to open in any music app.',
    ],
  },
  {
    title: 'Sharing and Discord',
    paragraphs: [
      'Tap Share on the Book (or Share Recap after Save to Season) for the Recap picture, with the final, the line score, and the Stars of the Game, or the Scorecard, with your Book page. Share Picture and Share Text are separate buttons because the share sheet drops the text when both go together. Copy Text works anywhere.',
      'In Settings, Discord (the row says Connected once a link is saved), paste a webhook link for your polls channel and one for game updates (in Discord: the channel’s settings, Integrations, Webhooks, New Webhook, Copy Webhook URL), then tap Send Test under each one. It posts one short line and tells you how it went: posted, a link Discord doesn’t recognize, Discord saying no, or no signal. The links stay on this device and are never in a backup.',
      'Every post goes out under your team’s name. A post that can’t reach Discord for lack of signal waits on this device and goes when you’re back online or open ScoreKept again; Settings, Discord shows how many are waiting, with Send Now and Discard. A link Discord doesn’t recognize isn’t retried.',
      'Turn on Live Score in Settings, Discord for one scoreboard message in your game channel: the first pitch posts it, and every half-inning updates that same message, with Final and the time at the end. No post for every play. Post Lineup in the Lineups sheet sends the batting order and positions to the game channel; it asks once per game, since it names your players.',
      'Who’s In? Poll on the Up Next card posts a real Discord poll that closes at game time. Votes stay in Discord. Without a Discord link, it copies the poll text instead.',
    ],
  },
  {
    title: 'Lights',
    paragraphs: [
      'In Scorekeeper Mode, the Game scoreboard’s frame flashes for your home run and a walk-off, and glows for a win. Reduce Motion keeps it still.',
    ],
  },
  {
    title: 'Tutorials and Feedback',
    paragraphs: [
      'Settings, Tutorials has short walk-throughs: The Basics, Starting a Game, Scoring a Game, and Stats and the Book. Each one lights up the real buttons and switches tabs for you. Skip anytime; finished ones get a ✓.',
      'Setup on a new iPhone or iPad starts with two questions. What are you setting up: Your Team, A Pickup Game (who’s playing, then straight to the coin toss), or A Kids’ Team (Basic Slowpitch, the closest rules ScoreKept has for kids). And your job on game night: I Play (Dugout Mode with Larger Keys), I Coach (Dugout Mode), or I Keep the Book (Scorekeeper Mode). Change any of it later in Settings; Larger Keys is under Games.',
      'To see the welcome screen and setup again, tap Settings, Run the Welcome Setup Again.',
      'Something off, or an idea? Settings, Send Feedback: write a note and tap Email It, which opens Mail addressed to ScoreKeptApp@gmail.com, or tap Copy and paste it in a text or Discord. It adds the app’s version for you, and if something has gone wrong on this device, a short error log you can turn off.',
    ],
  },
  {
    title: 'No Signal at the Field',
    paragraphs: [
      'After you’ve opened ScoreKept once with a connection, it keeps a full copy on your iPhone or iPad and opens with no signal. A small Offline note shows at the top while you’re offline; everything still works and saves. A new version arrives the next time you close the app fully and reopen it; until then, the one you have open keeps working.',
      'With a connection, it checks for a newer version each time it opens. Close the app fully and reopen it to pick up an update.',
      'During a game the screen stays on, so it doesn’t lock between pitches. Turn it off in Settings, New Game Defaults.',
    ],
  },
  {
    title: 'Keeping Your Data Safe',
    paragraphs: [
      'Everything stays on your iPhone or iPad. Save a backup often from Settings, Backup & Restore, and keep it in Files or iCloud Drive. The Safety Check there shows your last backup, whether your iPhone or iPad is protecting the app’s storage, and whether it works offline.',
      'If a week goes by without a backup, a reminder shows on the Book, Stats, Scout, and Team tabs. It never shows on Game.',
      'Keep ScoreKept on your Home Screen. In a Safari tab, Safari can clear a website’s data after about a week without a visit; on the Home Screen it’s kept. In a Safari tab, Settings has Add to Home Screen, with a drawing for each step, matched to your iPhone’s iOS version.',
      'Deleting the ScoreKept icon from the Home Screen deletes its data. Back up first. When the icon changes, your iPhone or iPad keeps the old one until you remove ScoreKept and add it again from Safari, so back up, re-add, then restore.',
    ],
  },
  { title: 'Privacy', paragraphs: PRIVACY },
  { title: 'Known Issues', paragraphs: KNOWN_ISSUES },
];
