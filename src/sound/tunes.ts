/*
 * Every tune the ballpark organ knows (SPEC §13). Public-domain melodies are
 * played as written; each says where its notes came from. "From the sheet"
 * means the sheet music was supplied and the notes were read off it. "From
 * memory" means it still needs checking against a sheet (BACKLOG). Originals
 * were written for ScoreKept and copy no one's hook.
 *
 * The format is in notes.ts. Groups are the Organ pad's albums.
 */

export type TuneGroup = 'rally' | 'celebrate' | 'pregame' | 'between' | 'drama' | 'sendoff' | 'walkup' | 'game';
export type Style = 'waltz' | 'polka' | 'march' | 'shuffle' | 'hold' | 'stab' | 'none';
export type CrowdKind = 'cheer' | 'roar' | 'groan';

export interface Tune {
  id: string;
  name: string;
  /** Who wrote it, with the year when known: the Organ shows it under the title on Now Playing
   *  (Nov 12: "make sure we're crediting artists"). ScoreKept's own tunes say ScoreKept Organ. */
  artist: string;
  group: TuneGroup;
  bpm: number;
  /** Beats per bar. */
  beats: number;
  melody: string;
  chords?: string;
  style?: Style;
  /** Move the left hand up or down by octaves (1 = up one), so low chords still carry on an iPhone speaker. */
  chordOctave?: number;
  /** Beats before the first full bar (a pickup). */
  pickup?: number;
  drums?: string;
  crowd?: CrowdKind;
  /** A deeper wobble, for the strikeout taunt. */
  wah?: boolean;
  /** Where the notes came from. */
  source: string;
  /** For a tune read from sheet music: who published it, where, and when (Nov 16: better attribution). */
  published?: string;
  /** The library or archive that holds the scan it was read from. */
  library?: string;
  /** A recorded sound shipped with the app instead of notes for the organ (built for Stadium
   *  Sounds, on hold until their sources are confirmed). Its melody is one rest as long as the
   *  file, so lengths and lists treat it like any tune. */
  file?: string;
  /** The Handheld pack's beeper (Dec 14): a square wave through a tiny speaker, in place of the organ. */
  instrument?: 'handheld';
  /** The beeper's pulse width: 0.5 for a plain square, 0.25 for the brighter cues. */
  pulse?: number;
}

export const TUNES: Tune[] = [
  // ---- From supplied sheet music, Nov 16: four more ballpark songs, each with its publisher and the
  // library that holds the scan. Only the original melody and plain chords are used; the organ's
  // voicing is ScoreKept's own. ----
  {
    id: 'over-the-fence',
    name: 'Over the Fence Is Out!',
    artist: 'J. P. Skelly, 1895',
    group: 'celebrate',
    bpm: 168,
    beats: 3,
    style: 'waltz',
    melody: 'A4 C5 D5 | C5 r A4 | G4 F4 D4 | D5:3 | D5 E5:1.5 D5:0.5 | Bb4:2 E4 | F4 r:2 | [A4,C5,F5] r:2',
    chords: 'Dm F7 Bb C7 C7 C7 F F',
    published: 'Petrie Music Co., Chicago and New York, 1895',
    library: 'Library of Congress, Music Division',
    source: 'From the sheet: the last eight bars of the chorus, where the title is sung, melody note for note. Plays on every HR Out. Words and music by J. P. Skelly.',
  },
  {
    id: 'three-strikes',
    name: 'Three Strikes Two-Step',
    artist: 'A. W. Bauer, 1902',
    group: 'celebrate',
    bpm: 126,
    beats: 2,
    style: 'march',
    melody: 'C5:0.6667 C5:0.3333 Db5:0.3333 Eb5:0.3333 C5:0.3333 | C5:0.6667 C5:0.3333 Db5:0.3333 Eb5:0.3333 C5:0.3333 | C5:0.6667 C5:0.3333 C5:0.6667 C5:0.3333 | C5:0.6667 r:0.3333 C5:1 | C5:0.6667 C5:0.3333 D5:0.6667 D5:0.3333 | C5:0.3333 F5:0.3333 G5:0.3333 [C5,F5,A5]:1',
    chords: 'F C7 C7 C7 F F',
    published: 'Bauer Bros. Music Co., Oshkosh, Wisconsin, 1902; arranged by Chas. F. Bauer',
    library: 'Lester S. Levy Sheet Music Collection, Johns Hopkins University',
    source: 'From the sheet: the four-bar introduction and the start of the first strain, up to its three-note run home, melody note for note. For a strikeout. Dedicated to John Philip Sousa\u2019s Base Ball Team; Bauer played trombone in Sousa\u2019s band.',
  },
  {
    id: 'tiger-rag',
    name: 'Tiger Rag',
    artist: 'Original Dixieland Jass Band (Nick LaRocca), 1917',
    group: 'rally',
    bpm: 240,
    beats: 4,
    style: 'march',
    melody: 'r Bb4:2 Bb4 | Bb4:2 D5:0.5 r:1.5 | r Bb4:2 Bb4 | Bb4:2 D5:0.5 r:1.5 | r A4:2 A4 | A4:2 C5:0.5 r:1.5 | Bb4 D4 Eb4 E4 | F4:0.5 F4:0.5 F#4 G4 A4 | [D4,F4,Bb4]:2 r:2',
    chords: 'Bb Bb Bb Bb F7 F7 F7 F7 Bb',
    published: 'Leo Feist, New York, 1917',
    library: 'IMSLP',
    source: 'From the sheet: the first eight bars of the last strain, the famous call and the break after it, melody only. Only the 1917 tune is used; the later words are not.',
  },
  {
    id: 'national-game',
    name: 'The National Game',
    artist: 'John Philip Sousa, 1925',
    group: 'pregame',
    bpm: 132,
    beats: 2,
    style: 'march',
    melody: 'F5 C5:0.6667 F5:0.3333 | E5:0.3333 D5:0.3333 C5:0.3333 E5:0.3333 D5:0.3333 C5:0.3333 | Eb5 C5:0.6667 Eb5:0.3333 | D5:0.3333 C5:0.3333 Bb4:0.3333 D5:0.3333 C5:0.3333 Bb4:0.3333 | Db5 Bb4:0.6667 Db5:0.3333 | C5:0.3333 Bb4:0.3333 A4:0.3333 C5:0.3333 Bb4:0.3333 A4:0.3333 | Bb4:0.3333 C5:0.3333 D5:0.3333 C5:0.6667 Bb4:0.3333 | F5:0.3333 r:0.3333 F4:0.3333 E4:0.6667 F4:0.3333' +
      ' | A4:0.3333 G4:0.3333 A4:0.3333 G4:0.3333 r:0.3333 A4:0.3333 | C5:0.3333 r:0.3333 A4:0.3333 G4:0.3333 r:0.3333 A4:0.3333 | F4:0.3333 r:0.6667 D4 | D4:0.3333 r:0.3333 F4:0.3333 E4:0.6667 F4:0.3333 | C5:0.3333 B4:0.3333 C5:0.3333 Bb4:0.6667 C5:0.3333 | A4:0.3333 r:0.3333 C5:0.3333 G4:0.3333 r:0.3333 A4:0.3333 | F4:2 | F4:0.3333 r:0.3333 F4:0.3333 Bb4:0.6667 D5:0.3333 | Eb5:2 | D5:0.3333 r:0.3333 F4:0.3333 Bb4:0.6667 D5:0.3333 | Eb5:2 | D5:0.3333 r:0.3333 F4:0.3333 D5:0.3333 r:0.3333 Bb4:0.3333 | A4:0.3333 r:0.3333 C5:0.3333 A4:0.3333 r:0.3333 F4:0.3333 | G4 G4 | F4:0.6667 r:0.3333 F5:0.6667 r:0.3333 | [D4,F4,Bb4,D5] r',
    chords: 'F C7 F7 Bb Bbm F7 Bb F7 F F Bb C7 F F F Bb Eb Bb Eb Bb F7 C7 F Bb',
    published: 'Sam Fox Publishing Co., Cleveland, 1925',
    library: 'IMSLP (Masters Music reprint of the band parts); checked against the United States Marine Band’s edition',
    source: 'From the sheet: the introduction and the first strain, from the solo cornet part at concert pitch, ending on the home chord, for pregame. Written for baseball\u2019s 50th anniversary.',
  },
  {
    id: 'national-game-win',
    name: 'The National Game (Finale)',
    artist: 'John Philip Sousa, 1925',
    group: 'celebrate',
    bpm: 126,
    beats: 2,
    style: 'march',
    melody: 'Eb4:2 | G4 F4 | Eb4 Eb5 | D5 C5 | Bb4 C5:0.6667 Bb4:0.3333 | Ab4 Bb4:0.6667 Ab4:0.3333 | G4:2 | F4:2 | Eb4:2 | G4 F4 | Eb4 Eb5 | D5 C5 | Bb4 C5:0.6667 Ab4:0.3333 | G4 Eb4 | F4:2 | [G4,Bb4,Eb5] r',
    chords: 'Eb Eb Eb Bb7 Bb7 Bb7 Eb Bb7 Eb Eb Eb Bb7 Ab Eb Bb7 Eb',
    published: 'Sam Fox Publishing Co., Cleveland, 1925',
    library: 'IMSLP (Masters Music reprint of the band parts)',
    source: 'From the sheet: the last 16 bars of the final strain, from the cornet part at concert pitch, for a win.',
  },
  // ---- Between Innings ----
  {
    id: 'take-me-out',
    name: 'Take Me Out to the Ball Game',
    artist: 'Albert Von Tilzer and Jack Norworth, 1908',
    group: 'between',
    bpm: 160,
    beats: 3,
    style: 'waltz',
    melody:
      'D4:2 D5 | B4 A4 F#4 | A4:3 | E4:3 | D4:2 D5 | B4 A4 F#4 | A4:5 r | B4 A#4 B4 | F#4 G4 A4 | B4:2 G4 | E4:3 | B4:2 B4 | B4 C#5 D5 | E5 C#5 B4 | A4 F#4 E4 | D4:2 D5 | B4 A4 F#4 | A4:3 | E4:2 E4 | D4:2 E4 | F#4 G4 A4 | B4:4 B4 C#5 | D5:3 | D5:3 | D5 C#5 B4 | A4 G#4 A4 | B4:3 | C#5:3 | D5:3 | r [F#4,A4,D5] r',
    chords: 'D D A7 A7 D D E7 A7 B7 B7 Em Em E7 E7 A7 A7 D D A7 A7 D D G A7 G G#dim D E7 Em A7 D D',
    published: 'York Music Co., New York, 1908',
    library: 'IMSLP',
    source: 'From the sheet: the chorus once, straight in, melody note for note; chords simplified from the piano part. Music by Albert Von Tilzer, words by Jack Norworth.',
  },
  {
    id: 'baseball-polka',
    name: 'The Base Ball Polka',
    artist: 'J. R. Blodgett, 1858',
    group: 'between',
    bpm: 112,
    beats: 2,
    style: 'polka',
    melody:
      'C4:0.25 B3:0.25 C4:0.25 D4:0.25 E4:0.25 D#4:0.25 E4:0.25 F4:0.25 | G4:0.5 C4:0.25 C4:0.25 C4:0.5 C4:0.5 | ' +
      'A4:0.5 A4:0.5 Bb4:0.5 A4:0.5 | A4:0.5 G4:0.5 G4:0.25 F#4:0.25 G4:0.5 | C4:0.5 C4:0.5 E4:0.5 D4:0.5 | D4:0.5 C4:0.5 C4:0.25 B3:0.25 C4:0.5 | ' +
      'A4:0.5 A4:0.5 Bb4:0.5 A4:0.5 | A4:0.5 G4:0.5 G4:0.25 F#4:0.25 G4:0.5 | E5:0.25 D5:0.25 C5:0.25 Bb4:0.25 A4:0.25 Bb4:0.25 D4:0.25 E4:0.25 | ' +
      'F4:0.5 F4:0.25 E4:0.25 C4:0.125 D4:0.125 E4:0.125 F4:0.125 F#4:0.125 G4:0.125 G#4:0.125 A4:0.125 | ' +
      'A4:0.5 A4:0.5 Bb4:0.5 A4:0.5 | A4:0.5 G4:0.5 G4:0.25 F#4:0.25 G4:0.5 | C4:0.5 C4:0.5 E4:0.5 D4:0.5 | D4:0.5 C4:0.5 C4:0.25 B3:0.25 C4:0.5 | ' +
      'A4:0.5 A4:0.5 Bb4:0.5 A4:0.5 | A4:0.5 G4:0.5 G4:0.25 F#4:0.25 G4:0.5 | E5:0.25 D5:0.25 C5:0.25 Bb4:0.25 A4:0.25 Bb4:0.25 D4:0.25 E4:0.25 | F4:0.5 F4:0.25 E4:0.25 F4:0.5 r:0.5',
    chords: 'C7 C7 F C7 C7 F F C7 C7 F F C7 C7 F F C7 C7 F',
    source: 'From the sheet: "Base Ball Polka," J. R. Blodgett, 1858 (Levy Sheet Music Collection), introduction and first strain to Fine. Grace notes left off. Played an octave below the sheet (Nov 13): its high E is thin from an iPhone speaker.',
  },
  {
    id: 'tally-one',
    name: 'Tally One for Me',
    artist: 'John T. Rutledge, 1877',
    group: 'between',
    bpm: 168,
    beats: 3,
    style: 'waltz',
    pickup: 1,
    melody: 'G4 | C5:2 C5 | E5:2 G4 | A4:2 A4 | C5:2 A4 | G4:2 G4 | C5:2 E5 | D5:5 G4 | C5:2 C5 | E5:2 G4 | A4:2 A4 | F5:2 A4 | G4:2 C5 | E5:2 D5 | C5:5 r',
    chords: 'C C F F C C G7 G7 C C F F C G7 C C',
    source: 'From the sheet: "Tally One for Me," song and chorus, John T. Rutledge, 1877 (Levy Sheet Music Collection), the waltz chorus.',
  },
  {
    id: 'soul-groove',
    name: 'Soul Organ Groove',
    artist: 'ScoreKept Organ',
    group: 'between',
    bpm: 104,
    beats: 4,
    style: 'shuffle',
    drums: 'k.h.s.h.k.k.s.h.',
    melody: 'F4:0.5 Ab4:0.5 A4:0.5 C5:1 Eb5:0.5 C5:1 | A4:0.5 C5:0.5 F5:1 Eb5:0.5 C5:0.5 A4:1 | Bb4:0.5 Db5:0.5 D5:0.5 F5:1 Ab5:0.5 F5:1 | D5:0.5 F5:0.5 Bb5:1 Ab5:0.5 F5:0.5 D5:1 | F4:0.5 Ab4:0.5 A4:0.5 C5:1 Eb5:0.5 C5:1 | C5:0.5 Eb5:0.5 F5:3',
    chords: 'F7 F7 Bb7 Bb7 F7 F7',
    source: 'Original, written for ScoreKept.',
  },
  {
    id: 'irish-washerwoman',
    name: 'The Irish Washerwoman',
    artist: 'Traditional',
    group: 'between',
    bpm: 132,
    beats: 3,
    style: 'stab',
    melody:
      'D5:0.5 | B4:0.5 G4:0.5 G4:0.5 D4:0.5 G4:0.5 G4:0.5 | B4:0.5 G4:0.5 B4:0.5 D5:0.5 C5:0.5 B4:0.5 | C5:0.5 A4:0.5 A4:0.5 E4:0.5 A4:0.5 A4:0.5 | C5:0.5 A4:0.5 C5:0.5 E5:0.5 D5:0.5 C5:0.5 | ' +
      'B4:0.5 G4:0.5 G4:0.5 D4:0.5 G4:0.5 G4:0.5 | B4:0.5 G4:0.5 B4:0.5 D5:0.5 C5:0.5 B4:0.5 | C5:0.5 B4:0.5 C5:0.5 A4:0.5 D5:0.5 C5:0.5 | B4:0.5 G4:0.5 G4:2',
    chords: 'G G Am D G G D G',
    pickup: 0.5,
    source: 'From memory (traditional); check against a sheet.',
  },

  {
    id: 'home-run-galop',
    name: 'Home Run Galop',
    artist: 'Edward M. Read, 1903',
    group: 'celebrate',
    bpm: 126,
    beats: 2,
    style: 'polka',
    melody:
      'F5:0.5 E5:0.5 D5:0.5 C5:0.5 | D5:0.5 A4:0.5 C5 | A5:0.75 C5:0.25 A5:0.75 C5:0.25 | Bb5:1.5 r:0.5 | G5:0.5 E5:0.5 D5:0.5 C5:0.5 | D5:0.5 G4:0.5 C5 | G5:0.75 C5:0.25 G5:0.75 C5:0.25 | A5:1.5 r:0.5 | ' +
      'F5:0.5 E5:0.5 D5:0.5 C5:0.5 | D5:0.5 A4:0.5 C5 | A5:0.75 C5:0.25 A5:0.75 C5:0.25 | F5:1.5 r:0.5 | D5:0.5 G5:0.5 F5 | G5:0.5 Bb5:0.5 E5 | G5:0.5 F5:0.25 E5:0.25 D5:0.5 G5:0.5 | C5:1.5 r:0.5 | ' +
      'F5:0.5 E5:0.5 D5:0.5 C5:0.5 | D5:0.5 A4:0.5 C5 | A5:0.75 C5:0.25 A5:0.75 C5:0.25 | Bb5:1.5 r:0.5 | G5:0.5 E5:0.5 D5:0.5 C5:0.5 | D5:0.5 G4:0.5 C5 | G5:0.75 C5:0.25 G5:0.75 C5:0.25 | A5:1.5 r:0.5 | ' +
      'D5:0.5 E5:0.5 F#5:0.5 G5:0.5 | G5 D5 | C5:0.5 D5:0.5 E5:0.5 G5:0.5 | F5 C5 | D5 F5:0.5 r:0.5 | C5 A5:0.5 r:0.5 | G5:0.5 C5:0.5 D5:0.5 E5:0.5 | F5:0.5 r:0.5 [A4,F5]',
    chords: 'F F F C7 C7 C7 C7 F F F C7 F Bb C7 G7 C F F F C7 C7 C7 C7 F D7 Gm C7 F Bb F C7 F',
    source: 'From the sheet: "Home Run Galop," Edward M. Read, from Favorite Pastimes, W. H. Willis & Co., 1903 (Library of Congress), the first strain note for note, 32 bars. Chords simplified from the piano part. The Trio is on the sheet for later.',
  },
  {
    id: 'funiculi',
    name: 'Funiculì, Funiculà',
    artist: 'Luigi Denza and Peppino Turco, 1880',
    group: 'rally',
    bpm: 150,
    beats: 3,
    style: 'waltz',
    melody:
      'D5:1.5 C5:0.5 r | D5:1.5 C5:0.5 r | Eb5 D5:0.5 C5 Eb5:0.5 | D5:2 r | D5:1.5 C5:0.5 r | D5:1.5 C5:0.5 r | Eb5 D5:0.5 C5 Eb5:0.5 | Bb4:0.5 r:0.5 G4:0.5 G4 G4:0.5 | ' +
      'G4 F4:0.5 F4 F4:0.5 | F4 F4:0.5 F4 F4:0.5 | G4 G4:0.5 G4 G4:0.5 | Eb5:3 | F5 Eb5:0.5 C5 Eb5:0.5 | Bb4:0.5 r:0.5 G4:0.5 G4 Ab4:0.5 | Bb4 Ab4:0.5 G4 F4:0.5 | Eb4:1.5 r:1.5',
    chords: 'Bb7 Eb Bb7 Eb Bb7 Eb Bb7 Eb F7 Bb7 G7 Cm Ab Eb Bb7 Eb',
    source: 'From the sheet: "Funiculì-Funiculà," Luigi Denza, words by Peppino Turco, 1880 (G. Ricordi vocal score, IMSLP), the refrain, voice line note for note in E-flat. Chords simplified from the piano part.',
  },
  // ---- Rally ----
  {
    id: 'here-we-go',
    name: 'Here We Go',
    artist: 'ScoreKept Organ',
    group: 'rally',
    bpm: 118,
    beats: 4,
    style: 'stab',
    drums: 'k.c.k.c.',
    melody: 'G4:0.5 C5:0.5 E5:1 r:0.5 E5:0.5 G5:1 | G4:0.5 C5:0.5 E5:1 r:0.5 G5:0.5 C6:1',
    chords: 'C F',
    source: 'Original, written for ScoreKept.',
  },
  {
    id: 'clap-rally',
    name: 'Clap-Along Rally',
    artist: 'ScoreKept Organ',
    group: 'rally',
    bpm: 126,
    beats: 4,
    style: 'none',
    drums: 'k.c.k.cc',
    melody: 'G4:0.5 G#4:0.5 A4:0.5 A#4:0.5 B4:0.5 C5:1.5 | r:2 C5:0.5 D5:0.5 E5:1',
    source: 'Original, written for ScoreKept.',
  },
  {
    id: 'charge',
    name: 'Charge!',
    artist: 'Traditional',
    group: 'rally',
    bpm: 132,
    beats: 4,
    style: 'none',
    melody: 'G4:0.67 C5:0.66 E5:0.67 G5:1.5 E5:0.5 [C5,E5,G5]:2.5',
    crowd: 'cheer',
    source: 'Traditional stadium fanfare (author unknown; kept by request).',
  },
  {
    id: 'william-tell',
    name: 'William Tell Galop',
    artist: 'Gioachino Rossini, 1829',
    group: 'rally',
    bpm: 150,
    beats: 2,
    style: 'polka',
    drums: 'k.c.',
    melody:
      'G4:0.25 G4:0.25 G4:0.5 G4:0.25 G4:0.25 G4:0.5 | G4:0.25 G4:0.25 C5:0.5 D5:0.5 E5:0.5 | G4:0.25 G4:0.25 G4:0.5 G4:0.25 G4:0.25 G4:0.5 | G4:0.25 G4:0.25 E5:0.5 D5:0.5 B4:0.5 | G4:2',
    chords: 'C C G7 G7 C',
    source: 'From memory (Rossini, 1829); check against a sheet.',
  },
  {
    id: 'cavalry',
    name: 'Cavalry Charge',
    artist: 'Traditional',
    group: 'rally',
    bpm: 120,
    beats: 4,
    style: 'none',
    melody: 'G4:0.33 G4:0.33 G4:0.34 C5:0.33 C5:0.33 C5:0.34 E5:0.33 E5:0.33 E5:0.34 C5:0.5 E5:0.5 G5:2.5',
    source: 'From memory (traditional bugle call).',
  },

  // ---- Celebrate ----
  {
    id: 'hallelujah',
    name: 'Hallelujah Chorus',
    artist: 'George Frideric Handel, 1741',
    group: 'celebrate',
    bpm: 92,
    beats: 4,
    style: 'stab',
    melody: 'D5:1 A4:0.75 B4:0.25 A4:1 r:1 | D5:1 A4:0.75 B4:0.25 A4:1 r:1 | D5:0.5 A4:0.375 B4:0.125 A4:0.5 D5:0.5 A4:0.375 B4:0.125 A4:0.5 D5:0.5 A4:0.375 B4:0.125 | A4:2 r:2',
    chords: 'D D D A',
    source: 'From memory (Handel, 1741), the opening; check against a sheet.',
  },
  {
    id: 'ode-to-joy',
    name: 'Ode to Joy',
    artist: 'Ludwig van Beethoven, 1824',
    group: 'celebrate',
    bpm: 120,
    beats: 4,
    style: 'march',
    melody: 'F#4 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | F#4:1.5 E4:0.5 E4:2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | E4:1.5 D4:0.5 D4:2',
    chords: 'D A D A D A D D',
    source: 'From memory (Beethoven, 1824); a well-known tune.',
  },
  {
    id: 'victory',
    name: 'Victory Fanfare',
    artist: 'ScoreKept Organ',
    group: 'celebrate',
    bpm: 112,
    beats: 4,
    style: 'none',
    melody: '[C5,E5]:0.5 [E5,G5]:0.5 [G5,C6]:1 [E5,G5]:0.5 [G5,C6]:2.5',
    crowd: 'cheer',
    source: 'Original, written for ScoreKept.',
  },
  {
    id: 'overture-1812',
    name: '1812 Overture Finale',
    artist: 'Pyotr Ilyich Tchaikovsky, 1880',
    group: 'celebrate',
    bpm: 150,
    beats: 4,
    style: 'stab',
    melody:
      '[G4,Bb4,Eb5,G5,Bb5]:0.5 Bb4:0.25 Bb4:0.25 Eb5:0.5 F5:0.5 G5:0.5 F5:0.5 Eb5:0.5 F5:0.5 | G5:0.5 r:0.5 Eb5:0.5 r:0.5 [G4,Bb4,Eb5]:2 | ' +
      'r:0.5 Bb4:0.25 Bb4:0.25 Eb5:0.5 F5:0.5 G5:0.5 F5:0.5 Eb5:0.5 F5:0.5 | G5:0.5 r:0.5 Eb5:0.5 r:0.5 [G4,Bb4,Eb5]:2 | ' +
      'r:0.5 C5:0.25 C5:0.25 F5:0.5 G5:0.5 F5:0.5 Eb5:0.5 D5:0.5 Eb5:0.5 | F5:0.5 Eb5:0.5 D5:0.5 Eb5:0.5 [Ab4,C5,F5]:2 | ' +
      'r:0.5 C5:0.25 C5:0.25 F5:0.5 G5:0.5 F5:0.5 Eb5:0.5 D5:0.5 Eb5:0.5 | F5:0.5 Eb5:0.5 D5:0.5 Eb5:0.5 [G4,Bb4,Eb5]:2 | [Eb4,G4,Bb4,Eb5,G5]:4',
    chords: 'Eb Eb Eb Eb Bb7 Bb7 Bb7 Eb Eb',
    crowd: 'roar',
    source: 'From the sheet: Tchaikovsky, 1812 Overture, Op. 49 (1880), the piano version, the Allegro vivace finale theme (bars 379\u2013386) note for note in E-flat, with a closing chord added for the cannons. Chords simplified from the left hand.',
  },
  {
    id: 'take-the-lead',
    name: 'Take the Lead',
    artist: 'ScoreKept Organ',
    group: 'celebrate',
    bpm: 120,
    beats: 4,
    style: 'none',
    melody: 'E5:0.5 F5:0.5 G5:1 G5:0.5 A5:0.5 B5:0.5 [E5,G5,C6]:2.5',
    crowd: 'cheer',
    source: 'Original, written for ScoreKept.',
  },
  {
    id: 'hat-dance',
    name: 'Mexican Hat Dance',
    artist: 'Traditional',
    group: 'celebrate',
    bpm: 132,
    beats: 3,
    style: 'waltz',
    drums: 'k.c.c.',
    melody: 'G4:0.5 C5:1 G4:0.5 C5:1 | G4:0.5 C5:0.5 D5:0.5 E5:1.5 | G4:0.5 B4:1 G4:0.5 B4:1 | G4:0.5 B4:0.5 C5:0.5 D5:1.5',
    chords: 'C C G7 G7',
    source: 'From memory (traditional); check against a sheet.',
  },
  {
    id: 'happy-birthday',
    name: 'Happy Birthday to You',
    artist: 'Mildred J. Hill and Patty Hill',
    group: 'celebrate',
    bpm: 110,
    beats: 3,
    style: 'waltz',
    pickup: 1,
    melody: 'G4:0.75 G4:0.25 | A4 G4 C5 | B4:2 G4:0.75 G4:0.25 | A4 G4 D5 | C5:2 G4:0.75 G4:0.25 | G5 E5 C5 | B4 A4 F5:0.75 F5:0.25 | E5 C5 D5 | C5:3',
    chords: 'C G7 G7 C C F G7 C',
    source: 'From memory (public domain in the US since 2016); a well-known tune.',
  },

  // ---- Pregame ----
  {
    id: 'star-spangled-banner',
    name: 'The Star-Spangled Banner',
    artist: 'John Stafford Smith, words by Francis Scott Key, 1814',
    group: 'pregame',
    bpm: 84,
    beats: 3,
    pickup: 1,
    style: 'hold',
    melody:
      'F4:0.75 D4:0.25 | Bb3 D4 F4 | Bb4:2 D5:0.75 C5:0.25 | Bb4 D4 E4 | F4:2 F4:0.5 F4:0.5 | D5:1.5 C5:0.5 Bb4 | A4:2 G4:0.5 A4:0.5 | Bb4 Bb4 F4 | D4 Bb3 F4:0.75 D4:0.25 | ' +
      'Bb3 D4 F4 | Bb4:2 D5:0.75 C5:0.25 | Bb4 D4 E4 | F4:2 F4:0.5 F4:0.5 | D5:1.5 C5:0.5 Bb4 | A4:2 G4:0.5 A4:0.5 | Bb4 Bb4 F4 | D4 Bb3 D5:0.75 D5:0.25 | ' +
      'D5 Eb5 F5 | F5:2 Eb5:0.5 D5:0.5 | C5 D5 Eb5 | Eb5:2 Eb5 | D5:1.5 C5:0.5 Bb4 | A4:2 G4:0.5 A4:0.5 | Bb4 D4 E4 | F4:2 F4 | ' +
      'Bb4 Bb4 Bb4:0.5 A4:0.5 | G4 G4 G4 | C5:0.5 D5:0.5 Eb5:0.5 D5:0.5 C5:0.5 Bb4:0.5 | Bb4 A4 F4:0.5 F4:0.5 | Bb4:1.5 C5:0.5 D5:0.5 Eb5:0.5 | F5:2 Bb4:0.5 C5:0.5 | D5:1.5 Eb5:0.5 C5 | Bb4:3',
    chords: 'Bb Bb C7 F Bb F Bb Bb Bb Bb C7 F Bb F Bb Bb Bb F7 F7 F7 Bb F C7 F Bb Eb Cm F Bb Eb F7 Bb',
    source: 'From the sheet: "The Star-Spangled Banner" lead sheet in B-flat (arranged by Samuel Stokes, samuelstokesmusic.com), the melody only, note for note; the melody is public domain (John Stafford Smith, words by Francis Scott Key, 1814). Chords are our own simple ones, not the arrangement\u2019s.',
  },
  {
    id: 'reveille',
    name: 'Reveille',
    artist: 'Traditional',
    group: 'pregame',
    bpm: 112,
    beats: 2,
    style: 'none',
    pickup: 0.5,
    melody: 'G4:0.5 | C5:0.25 E5:0.25 C5:0.5 G4:0.5 | C5:0.25 E5:0.25 C5:0.5 G4:0.5 | C5:0.25 E5:0.25 C5:0.5 E5:0.5 C5:0.5 | G4:1.5',
    source: 'From memory (traditional bugle call).',
  },

  // ---- Drama ----
  {
    id: 'toccata',
    name: 'Toccata in D Minor',
    artist: 'Johann Sebastian Bach',
    group: 'drama',
    bpm: 60,
    beats: 4,
    style: 'none',
    melody: 'A5:0.125 G5:0.125 A5:1.75 r:0.25 G5:0.125 F5:0.125 E5:0.125 D5:0.125 C#5:0.5 D5:1.5 r:1 | A4:0.125 G4:0.125 A4:1.75 r:0.25 E4:0.5 F4:0.5 C#4:0.5 D4:2',
    source: 'From memory (Bach), the opening bars.',
  },
  {
    id: 'bullfighter',
    name: 'Bullfighter',
    artist: 'ScoreKept Organ',
    group: 'drama',
    bpm: 108,
    beats: 3,
    style: 'stab',
    melody: 'A4:0.5 Bb4:0.5 C#5:0.5 D5:0.5 E5:1 | F5:0.5 E5:0.5 D5:0.5 C#5:0.5 D5:1 | A4:0.5 Bb4:0.5 C#5:0.5 D5:0.5 E5:0.5 F5:0.5 | E5:3',
    chords: 'Dm Dm Dm A7',
    source: 'Original, written for ScoreKept.',
  },

  // ---- Send-Offs ----
  {
    id: 'so-long',
    name: 'So Long',
    artist: 'ScoreKept Organ',
    group: 'sendoff',
    bpm: 100,
    beats: 4,
    style: 'stab',
    melody: 'G5:0.5 E5:0.5 C5:0.5 G4:0.5 A4:0.5 B4:0.5 C5:1 | [E4,G4,C5]:4',
    chords: 'C C',
    source: 'Original, written for ScoreKept.',
  },
  {
    id: 'three-blind-mice',
    name: 'Three Blind Mice',
    artist: 'Traditional',
    group: 'sendoff',
    bpm: 132,
    beats: 3,
    style: 'waltz',
    melody: 'E4 D4 C4 | E4 D4 C4 | G4 F4:0.5 F4:0.5 E4 | G4 F4:0.5 F4:0.5 E4',
    chords: 'C C C C',
    source: 'From memory (traditional).',
  },
  {
    id: 'shave-haircut',
    name: 'Shave and a Haircut',
    artist: 'Traditional',
    group: 'sendoff',
    bpm: 140,
    beats: 4,
    style: 'none',
    melody: 'C5:1 G4:0.5 G4:0.5 A4:1 G4:1 | r:1 B4:1 C5:2',
    source: 'Traditional.',
  },

  // ---- Walk-ups from the classics (public domain; docs/ORGAN_TUNES.md) ----
  {
    id: 'wu-mars',
    name: 'Mars, the Bringer of War',
    artist: 'Gustav Holst, 1914\u20131916',
    group: 'walkup',
    bpm: 168,
    beats: 5,
    style: 'hold',
    // An octave above the score (Nov 13): G2 is below what an iPhone speaker can play.
    melody: Array.from({ length: 8 }, () => '[G3,G4]:0.333 [G3,G4]:0.333 [G3,G4]:0.334 [G3,G4] [G3,G4] [G3,G4]:0.5 [G3,G4]:0.5 [G3,G4]').join(' | '),
    chords: '. . G G G D Db Db',
    chordOctave: 1,
    source: 'From the score: Holst, The Planets, I. Mars (OpenScore edition, public domain), the opening: the strings\u2019 col legno rhythm on G in 5/4, note for note, under the bassoons\u2019 theme (G, then D, then D-flat) held as chords. Voicing simplified for organ, and an octave above the score so it carries on an iPhone speaker.',
  },
  {
    id: 'wu-rex',
    name: 'Rex Tremendae',
    artist: 'Wolfgang Amadeus Mozart, Requiem, 1791',
    group: 'walkup',
    bpm: 66,
    beats: 4,
    style: 'none',
    melody:
      '[G4,D5,G5]:1 G5:0.375 F5:0.125 Eb5:0.375 D5:0.125 C5:0.375 Bb4:0.125 A4:0.375 G4:0.125 F4:0.375 Eb4:0.125 D4:0.375 C4:0.125 | ' +
      'r:1 [D4,G4,Bb4,G5]:1 F5:0.375 Eb5:0.125 D5:0.375 C5:0.125 Bb4:0.375 A4:0.125 G4:0.375 F4:0.125 | ' +
      'r:1 [Eb4,G4,Bb4,G5]:1 Eb5:0.375 D5:0.125 C5:0.375 Bb4:0.125 A4:0.375 G4:0.125 F4:0.375 Eb4:0.125 | ' +
      'r:1 [C4,G4,A4,Eb5]:1 D5:0.375 C5:0.125 Bb4:0.375 A4:0.125 G4:0.375 F#4:0.125 Eb4:0.375 D4:0.125 | [D4,F#4,A4,D5]:3 r:1',
    source: 'From the sheet: Mozart, Requiem, "Rex tremendae majestatis" (SATB with piano), the opening: the descending dotted runs from the piano part and the choir\u2019s three big opening chords (G minor, E-flat, C minor), ending on the D major chord. Voicing simplified for organ, with the chords\u2019 lowest notes an octave up so they carry on an iPhone speaker.',
  },
  // ---- Walk-ups (originals: organ over kick and clap) ----
  {
    id: 'wu-charge-up',
    name: 'Charge Up',
    artist: 'ScoreKept Organ',
    group: 'walkup',
    bpm: 128,
    beats: 4,
    style: 'stab',
    drums: 'k.c.k.c.',
    melody: 'C5:0.5 E5:0.5 G5:1 C5:0.5 E5:0.5 G5:1 | A5:0.5 G5:0.5 E5:0.5 G5:0.5 C6:2 | C5:0.5 E5:0.5 G5:1 C5:0.5 E5:0.5 G5:1 | A5:0.5 B5:0.5 C6:3',
    chords: 'C F C G',
    source: 'Original, written for ScoreKept.',
  },
  {
    id: 'wu-stomp-clap',
    name: 'Stomp & Clap',
    artist: 'ScoreKept Organ',
    group: 'walkup',
    bpm: 96,
    beats: 4,
    style: 'none',
    drums: 'k.k.c...k.k.c...',
    melody: 'r:1 G4:0.5 Bb4:0.5 C5:2 | r:1 G4:0.5 Bb4:0.5 C5:0.5 Eb5:0.5 C5:1 | r:1 G4:0.5 Bb4:0.5 C5:2',
    source: 'Original, written for ScoreKept.',
  },
  {
    id: 'wu-boogie',
    name: 'Ballpark Boogie',
    artist: 'ScoreKept Organ',
    group: 'walkup',
    bpm: 132,
    beats: 4,
    style: 'none',
    drums: 'k.h.s.h.',
    melody: 'C4:0.5 E4:0.5 G4:0.5 A4:0.5 Bb4:0.5 A4:0.5 G4:0.5 E4:0.5 | C4:0.5 E4:0.5 G4:0.5 A4:0.5 Bb4:0.5 A4:0.5 G4:0.5 E4:0.5 | F4:0.5 A4:0.5 C5:0.5 D5:0.5 Eb5:0.5 D5:0.5 C5:0.5 A4:0.5 | [C5,E5,G5]:2',
    source: 'Original, written for ScoreKept.',
  },
  {
    id: 'wu-heat',
    name: 'Bring the Heat',
    artist: 'ScoreKept Organ',
    group: 'walkup',
    bpm: 120,
    beats: 4,
    style: 'stab',
    drums: 'k..ck.c.',
    melody: 'A4:0.5 C5:0.5 E5:0.5 A5:1 G5:0.5 E5:1 | A4:0.5 C5:0.5 E5:0.5 A5:1 B5:0.5 C6:1 | B5:0.5 A5:0.5 G5:0.5 E5:0.5 A5:2',
    chords: 'Am Am E7',
    source: 'Original, written for ScoreKept.',
  },
  {
    id: 'wu-bounce',
    name: 'Rally Bounce',
    artist: 'ScoreKept Organ',
    group: 'walkup',
    bpm: 124,
    beats: 4,
    style: 'stab',
    drums: 'k.c.k.c.',
    melody: 'E5:0.5 E5:0.5 r:0.5 E5:0.5 G5:0.5 E5:0.5 D5:0.5 C5:0.5 | D5:0.5 D5:0.5 r:0.5 D5:0.5 F5:0.5 D5:0.5 C5:0.5 B4:0.5 | E5:0.5 E5:0.5 r:0.5 E5:0.5 G5:0.5 A5:0.5 G5:1 | C6:2',
    chords: 'C G C C',
    source: 'Original, written for ScoreKept.',
  },
  {
    id: 'wu-big-league',
    name: 'Big League',
    artist: 'ScoreKept Organ',
    group: 'walkup',
    bpm: 108,
    beats: 4,
    style: 'march',
    drums: 'k...s...',
    melody: 'C5:1 G4:0.5 C5:0.5 E5:1 C5:0.5 E5:0.5 | G5:2 E5:1 C5:1 | D5:1 B4:0.5 D5:0.5 F5:1 D5:0.5 F5:0.5 | [C5,E5,G5,C6]:3',
    chords: 'C C G7 C',
    source: 'Original, written for ScoreKept.',
  },
  {
    id: 'wu-funk',
    name: 'Hot Corner Funk',
    artist: 'ScoreKept Organ',
    group: 'walkup',
    bpm: 100,
    beats: 4,
    style: 'none',
    drums: 'k..k..s.k.k...s.',
    melody: 'E4:0.25 r:0.25 E4:0.25 G4:0.25 A4:0.5 Bb4:0.25 B4:0.25 E5:1 r:1 | E4:0.25 r:0.25 E4:0.25 G4:0.25 A4:0.5 Bb4:0.25 B4:0.25 D5:0.5 E5:0.5 G5:1 | E5:0.5 D5:0.5 B4:0.5 A4:0.5 E5:2',
    source: 'Original, written for ScoreKept.',
  },
  {
    id: 'wu-swing',
    name: 'Dugout Swing',
    artist: 'ScoreKept Organ',
    group: 'walkup',
    bpm: 140,
    beats: 4,
    style: 'shuffle',
    drums: 'k.h.s.h.',
    melody: 'C5:0.67 D5:0.33 E5:0.67 G5:0.33 A5:1 G5:1 | E5:0.67 G5:0.33 A5:0.67 G5:0.33 E5:1 C5:1 | D5:0.67 E5:0.33 F5:0.67 A5:0.33 G5:2 | [E5,G5,C6]:2',
    chords: 'C C G7 C',
    source: 'Original, written for ScoreKept.',
  },

  // ---- Game sounds ----
  { id: 'g-hit', name: 'Hit', artist: 'ScoreKept Organ', group: 'game', bpm: 120, beats: 4, melody: '[C5,E5,G5]:0.5 [D5,G5,B5]:1.2', source: 'Original.' },
  { id: 'g-walk', name: 'Walk', artist: 'ScoreKept Organ', group: 'game', bpm: 132, beats: 4, melody: 'G4:0.33 B4:0.33 D5:0.34 G5:1.5', source: 'Original.' },
  { id: 'g-run', name: 'Run Scores', artist: 'ScoreKept Organ', group: 'game', bpm: 132, beats: 4, melody: 'C5:0.33 E5:0.33 G5:0.34 C6:0.5 G5:0.25 [C5,E5,G5,C6]:1.6', crowd: 'cheer', source: 'Original.' },
  { id: 'g-strikeout', name: 'Strikeout', artist: 'ScoreKept Organ', group: 'game', bpm: 100, beats: 4, wah: true, melody: 'G4:0.9 F#4:0.9 F4:0.9 E4:2', source: 'Original.' },
  { id: 'g-big-out', name: 'Big Out', artist: 'ScoreKept Organ', group: 'game', bpm: 120, beats: 4, melody: '[G4,C5]:0.5 [G4,C5]:0.5 [C5,E5,G5]:2', crowd: 'cheer', source: 'Original.' },
  { id: 'g-sound-on', name: 'Sound On', artist: 'ScoreKept Organ', group: 'game', bpm: 160, beats: 2, melody: 'G4:0.25 C5:0.25 E5:0.25 [C5,E5,G5]:0.9', source: 'Original. The speaker button’s confirmation, as in the first version.' },
  { id: 'g-tie', name: 'Tie Game', artist: 'ScoreKept Organ', group: 'game', bpm: 112, beats: 4, melody: 'G4:0.5 G4:0.5 G4:0.5 [C5,E5]:2', source: 'Original.' },

  // ---- The Handheld pack (Dec 14): square-wave beeps from a pocket ballgame, one voice, through a
  // tiny speaker. Original figures, written for ScoreKept; no real game's beeps are copied. ----
  { id: 'hh-hit', name: 'Handheld Hit', artist: 'ScoreKept Handheld', group: 'game', instrument: 'handheld', pulse: 0.25, bpm: 240, beats: 4, melody: 'E6:0.5 B6:1', source: 'Original: a rising two-note chirp.' },
  { id: 'hh-walk', name: 'Handheld Walk', artist: 'ScoreKept Handheld', group: 'game', instrument: 'handheld', bpm: 240, beats: 4, melody: 'A5:0.4 r:0.2 A5:0.4 r:0.2 A5:0.4 r:0.2 A5:0.4', source: 'Original: four even blips, one per ball.' },
  { id: 'hh-run', name: 'Handheld Run Scores', artist: 'ScoreKept Handheld', group: 'game', instrument: 'handheld', pulse: 0.25, bpm: 240, beats: 4, melody: 'C6:0.33 E6:0.33 G6:0.34 C7:1', source: 'Original: a quick run up the chord.' },
  { id: 'hh-homerun', name: 'Handheld Home Run', artist: 'ScoreKept Handheld', group: 'game', instrument: 'handheld', pulse: 0.25, bpm: 240, beats: 4, melody: 'C5:0.33 E5:0.33 G5:0.34 r:0.25 D5:0.33 F#5:0.33 A5:0.34 r:0.25 E5:0.33 G#5:0.33 B5:0.34 r:0.25 F5:0.33 A5:0.33 C6:0.34 r:0.25 F6:2.5', source: 'Original: four rising runs, one for each base, and a held note at home.' },
  { id: 'hh-lead', name: 'Handheld Take the Lead', artist: 'ScoreKept Handheld', group: 'game', instrument: 'handheld', bpm: 240, beats: 4, melody: 'G5:0.5 G5:0.5 C6:0.5 r:0.25 G5:0.5 C6:1.5', source: 'Original: a short fanfare in beeps.' },
  { id: 'hh-tie', name: 'Handheld Tie Game', artist: 'ScoreKept Handheld', group: 'game', instrument: 'handheld', bpm: 240, beats: 4, melody: 'E5:0.5 E5:0.5 r:0.25 G5:0.5 G5:1', source: 'Original: two pairs of beeps, level.' },
  { id: 'hh-rally', name: 'Handheld Rally', artist: 'ScoreKept Handheld', group: 'game', instrument: 'handheld', bpm: 240, beats: 4, melody: 'C5:0.33 E5:0.33 G5:0.34 r:0.33 D5:0.33 F5:0.33 A5:0.34 r:0.33 E5:0.33 G5:0.33 B5:0.34', source: 'Original: a rising figure, three times, each a step higher.' },
  { id: 'hh-strikeout', name: 'Handheld Strikeout', artist: 'ScoreKept Handheld', group: 'game', instrument: 'handheld', bpm: 200, beats: 4, melody: 'G4:0.6 Eb4:0.6 B3:1.2', source: 'Original: a falling three-note buzz.' },
  { id: 'hh-bigout', name: 'Handheld Big Out', artist: 'ScoreKept Handheld', group: 'game', instrument: 'handheld', bpm: 240, beats: 4, melody: 'C4:0.5 r:0.25 C4:1', source: 'Original: a low double buzz.' },
  { id: 'hh-side', name: 'Handheld Side Retired', artist: 'ScoreKept Handheld', group: 'game', instrument: 'handheld', bpm: 240, beats: 4, melody: 'G5:0.5 E5:0.5 C5:0.5 r:0.25 G5:0.5 C6:1.25', source: 'Original: a short cadence, down and then up.' },
  { id: 'hh-win', name: 'Handheld Win', artist: 'ScoreKept Handheld', group: 'game', instrument: 'handheld', pulse: 0.25, bpm: 240, beats: 4, melody: 'C5:0.5 E5:0.5 G5:0.5 C6:1 r:0.5 A5:0.5 C6:0.5 D6:0.5 E6:1 r:0.5 D6:0.5 E6:0.5 G6:2.5', source: 'Original: a longer fanfare in beeps, ending on a held note.' },
];

const BY_ID = new Map(TUNES.map((t) => [t.id, t]));

export function tuneById(id: string): Tune | undefined {
  return BY_ID.get(id);
}

/** The Organ pad's albums, in order. */
export const ALBUMS: { group: TuneGroup; name: string }[] = [
  { group: 'rally', name: 'Rally' },
  { group: 'celebrate', name: 'Celebrate' },
  { group: 'pregame', name: 'Pregame' },
  { group: 'between', name: 'Between Innings' },
  { group: 'drama', name: 'Drama' },
  { group: 'sendoff', name: 'Send-Offs' },
  { group: 'walkup', name: 'Walk-Ups' },
];
