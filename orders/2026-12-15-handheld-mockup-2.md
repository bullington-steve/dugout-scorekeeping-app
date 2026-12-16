# Order: handheld Replay, mockup round 2 (more retro, more real), and sideways takes for it and the Organ

**Status:** Done, Dec 16: mockup published (https://claude.ai/artifact/TrBpyKgykqWMN54TMQf4BT), pictures on `mockups` (`f30aaa2`), [report](../reports/2026-12-15-handheld-mockup-2.md). Waiting on Steve's six answers. Was: Ready (mockup only). Steve's answers, Dec 15 (Head Architect chat: "Tan yes. No on the hr blips in the score board. More design & retro authenticity on the handheld too"). **Build nothing live.** The real change needs Steve's pick and a new yes after this round.
**Also Steve, Dec 15:** "Biggest issue with this & the organ is the don't look great sideways. Alternate takes have to be considered."
**Written by:** Head Architect, Dec 15. **Follows:** [the round 1 order](2026-12-14-handheld-mockup.md) and [its report](../reports/2026-12-14-handheld-mockup.md).

## Settled

- **Tan case.** Cream is dropped.
- **No home-run blip on the Game board.** Record it in BACKLOG's Drop list: "Home-run blip on the Game board: no (Steve, Dec 15)."
- **The starting point is take A,** the whole Replay sheet as the handheld. Steve didn't pick between A and B in so many words; his ask for more handheld points to A. Keep one small B frame on the page so he can still say "B" if he means it.

## What "more retro authenticity" means here

Steve likes the late-1970s pocket LED ballgames. Round 1 read as a modern screen in a tan frame. Round 2 should read as a molded toy you could pick up, while staying our own design: no copied outline, layout, logo, printed graphics, or name.

### The case

- **Molded tan plastic:** a raised rim with a soft highlight on top and a shadow below, rounded corners, and a faint sprayed-plastic texture (one cheap noise layer, no grunge filter). It's slightly darker at the edges, like a thick shell.
- **A recessed faceplate** for the screen area, a step lower than the rim. One thin parting-line seam where the two halves of the shell meet.
- **Printed labels on the plastic:** small caps, a heavy italic slant, in the case's dark brown (or the key colors). They name the readout boxes (DOGS, SAN, INN, OUTS) and the keys. Use the athletic face (Barlow Condensed, heavy italic) or letters drawn as shapes. **No new font file** (house style: four fonts). If a fifth font seems truly needed, list it as a conflict in the report and wait.
- **A speaker grille:** a group of horizontal slots in the lower case, molded in, not printed. It's where the Handheld beeps would come from.
- **A slide switch** on the case, labeled **SLOW · FAST**, that sets Replay's speed. It's a real control:
  - 44 points tall;
  - a two-position switch for VoiceOver;
  - remembered on this device (no saved-data change);
  - and the closest a real handheld gets to a feature you'd use.

  Our own idea, not any real unit's switch.
- **Keys:** chunky square plastic keys standing proud of the case, with a molded top edge and a darker skirt. They drop 2 points when pressed, like our lipped keys, and the press follows Reduce Motion. Blue for **BACK** and **NEXT**, red for **PLAY / PAUSE**, the labels printed on the case above each key and on the key too. Keep the 7:1 text contrast from round 1.
- **The ✕ and the title:** the ✕ stays our red ✕ on the 16-point margin, and the title row stays. Show one take where the title is printed on the case like a model name ("REPLAY" in the slanted label style), still read as "Game Replay" by VoiceOver.

### The display

- **A smoked red window over the readout:** seven-segment digits drawn as segments (not a font), with the unlit segments faintly visible behind the smoked plastic. Add a little glare across the window, one soft diagonal highlight, no blur stacks.
- **A dark screen panel for the field,** under its own clear window with the same glare. Fielder positions and the base paths are printed on the panel in muted colors, like a silkscreen under the LEDs.
- **Fixed LED spots, the big one.** Real handhelds had LEDs only in fixed places. Put a small set of round LED sockets along the base paths (home to first to second to third to home, three or four between bases) and along a few ball lanes (left, center, right, up the middle, and the two lines).
  - Unlit sockets show faintly, as dark red dots.
  - A runner is a lit socket on a base. Moving runners hop socket to socket, never sliding.
  - The ball runs out its lane as a moving lit dot, then stops at the socket nearest where it landed. Show where the real landing spot maps to a lane.
  - Each lit LED gets a small hard glow, one layer.
- **Blink:** a moving blip blinks as it steps, about 8 steps a second; a runner standing on a base stays lit. Reduce Motion: no blinking and no steps, just the play's end positions.
- **The play's words** stay under the case, outside the toy, in the athletic face, so reading and VoiceOver are unchanged.

### Sound

If the Handheld pack is the chosen pack, Replay plays a short tick per LED step and the pack's cue at the end of each play (Hit, Strikeout, and so on). The speaker button stays the one mute. Put it on the page as a note and a question; no sound mockup.

## Sideways: real alternate takes, for the handheld and the Organ

Steve's biggest complaint about both devices is how they look sideways. A web app on iPhone can't lock itself upright, so each needs a sideways design of its own, not the upright one squeezed. Make the iPhone sideways (852 × 393, about 330 points of usable height) the main canvas for this part, with each take also shown on an iPad sideways (1180 × 820). Show **today** first, then at least three takes for each device, side by side, so Steve can compare.

**Handheld Replay, sideways:**
- **H1, a wide handheld.** The case turns into a landscape toy, like the wide pocket games of the same era:
  - the field window in the middle, full height;
  - the readout in a strip along the top of the case;
  - BACK on the left grip, PLAY / PAUSE and NEXT on the right grip;
  - the SLOW · FAST switch on the top edge;
  - the play's words in a band under the case, or in a printed panel on the right grip.
- **H2, the toy and its card.** The upright-style case sits on the left at full height (field and readout). The right side is a printed paper "instruction card" in our own app style: the play's words, the inning picker, and the keys.
- **H3, the faceplate only.** No case outline. The dark field panel and the smoked readout run edge to edge; the chunky keys sit in the bottom corners; the words sit in a slim strip.
- A fourth take if the bot sees a better one.

**The Organ, sideways** (today: the menu on the left, the whole wheel on the right, Stretch in the top row, since Dec 9):
- **O1, a wide player.** The device itself turns into a landscape body, one frame wrapping both: the amber screen on the left at full height, the wheel on the right sized to the height, Stretch and ✕ on the frame. This is today's arrangement, but drawn as one object instead of two halves.
- **O2, the console.** Sideways becomes the organist's console:
  - the amber screen and menu across the top;
  - a row of big console stop tabs or preset keys below it, for Charge!, the Stretch, the walk-up, and the moments, tapped directly;
  - the wheel gone in this orientation.

  It's a different real object for a different shape of screen. List what the tabs hold and where the rest of the menu goes.
- **O3, the screen grows.** The amber screen fills the width, with the menu rows in two columns. A compact wheel sits in the bottom-right corner, small but still spinnable (the spin rules of Nov 17 still apply, so say what size keeps it responsive).
- A fourth take if the bot sees a better one.

**For every take:**
- nothing under the notch, the Dynamic Island, or the Home indicator, on either side the iPhone is turned;
- every key and the ✕ at least 44 points;
- text at least 12 points;
- the Game screen's no-scroll spirit: the whole device fits with no scrolling.

Say which take you'd pick for each and why, in one line each.

## Screens

At 393 × 852, 2×, sample season:
- Dark Mode and light (the case looks the same in both, like the scoreboard; only the sheet around it follows the appearance);
- the iPhone sideways (852 × 393), where the case and the keys must fit with no scrolling;
- one iPad (sideways, 1180 × 820).

Show a play in motion as a strip of four frames (ball off the bat, ball in its lane, runners hopping, the end). Next to it, one still from round 1, so Steve can see the difference.

Commit the PNGs (including the Organ's sideways takes) to the `mockups` branch in `mockups/2026-12-15-handheld-2/`, and publish the usual mockup page.

## Rules kept

- No copying any real unit's case outline, key layout, faceplate art, racetrack outline, wordmark, or name.
- New colors (case tan, brown print, LED red and unlit red, key blue and red, smoked window) only inside the handheld, as `PICTURE` tokens if built.
- Labels at least 12 points; 7:1 for text a teammate reads, 4.5:1 for big bold labels; 44-point taps; a red-green simulation check (the LEDs are red on dark, so shape and position carry the meaning).
- Depth from shapes and a few gradients, not stacked blur and shadow filters.

## Questions to put on the page for Steve

1. This look, or round 1's?
2. The slide switch for SLOW · FAST: keep it?
3. Handheld beeps during Replay when the Handheld pack is on: yes or no?
4. The title on the case as REPLAY, or today's title bar?
5. Handheld sideways: H1, H2, H3, or another?
6. Organ sideways: O1, O2, O3, or another?

## Report

`reports/2026-12-15-handheld-mockup-2.md` with the link, the questions, and anything that broke a house rule or needed a judgment call. What a teammate would notice on game day: nothing.
