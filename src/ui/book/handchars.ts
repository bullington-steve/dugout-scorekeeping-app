/*
 * The characters ScoreKept Hand has (from tools/fonts: the source font plus every glyph the font
 * build adds). Scorer's Notes are written in the hand; a character it lacks falls back to the
 * nearest one it has (an accented letter to its plain letter, a long dash to its dash), and
 * anything with no near match comes from the next font in the stack, so there's never a
 * missing-glyph box. A unit test checks this list against the font files.
 */
export const HAND_CHARS = new Set<string>(" !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~\u00a0\u00b0\u00b7\u00c0\u00c1\u00c2\u00c4\u00c7\u00c8\u00c9\u00ca\u00cb\u00cc\u00cd\u00ce\u00cf\u00d1\u00d2\u00d3\u00d4\u00d6\u00d7\u00d9\u00da\u00db\u00dc\u00e0\u00e1\u00e2\u00e4\u00e7\u00e8\u00e9\u00ea\u00eb\u00ec\u00ed\u00ee\u00ef\u00f1\u00f2\u00f3\u00f4\u00f6\u00f9\u00fa\u00fb\u00fc\u2013\u2018\u2019\u201a\u201c\u201d\u201e\u2022\u2026\u2190\u2191\u2192\u2193\u2196\u2197\u2198\u2199\u2298\u22a0\u2460\u2461\u2462\u25c6\u2605\u2606\u2713\u2714\u2715\u2717\u2718\u2764\ua4d8\ud834\udf77\ud834\udf78\ud83d\udeab");

const NEAR: Record<string, string> = {
  '\u2014': '\u2013',
  '\u2015': '\u2013',
  '\u2212': '-',
  '\u00ab': '\u201c',
  '\u00bb': '\u201d',
  '\u2032': '\u2019',
  '\u2033': '\u201d',
  '\u00df': 'ss',
  '\u00f8': 'o',
  '\u00d8': 'O',
  '\u0142': 'l',
  '\u0141': 'L',
  '\u00e6': 'ae',
  '\u00c6': 'AE',
  '\u0153': 'oe',
  '\u0152': 'OE',
};

/** Text for the hand: each character the font lacks swapped for the nearest one it has. */
export function handText(text: string): string {
  let out = '';
  for (const ch of text) {
    if (HAND_CHARS.has(ch)) {
      out += ch;
      continue;
    }
    const near = NEAR[ch];
    if (near) {
      out += near;
      continue;
    }
    // An accented letter the hand doesn't have: the plain letter.
    const base = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    out += base && [...base].every((c) => HAND_CHARS.has(c)) ? base : ch;
  }
  return out;
}
