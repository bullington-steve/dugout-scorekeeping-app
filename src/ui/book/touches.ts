import type { App } from '../../app/app.ts';
import { bookNames, bookPage } from '../../app/book.ts';
import type { SavedGame } from '../../store/model.ts';
import { textField } from '../controls.ts';
import { h } from '../dom.ts';
import { openSheet } from '../sheet.ts';
import { handText } from './handchars.ts';

/** Scorer's Notes keep to one short line in the Book (Dec 20). */
export const NOTES_MAX = 120;

/**
 * Player of the Game and Scorer's Notes (Dec 20): two lines in the Book's Scorekeeper section,
 * printed labels with the values in the hand. Each shows only once the scorer fills it in; until
 * then a quiet Add. Nothing here is ever filled in by the app.
 */
export function scorerTouches(app: App, game: SavedGame): HTMLElement[] {
  const team = app.team;
  if (!team) return [];
  const name = (k: string) => app.playerName(k);
  // Either lineup, subs included, each named the Book's way on its own page ("Cody", "Cody W.").
  const sides = (['us', 'them'] as const).map((side) => {
    const keys: string[] = [];
    for (const r of bookPage(game, side).rows) for (const k of r.players) if (!keys.includes(k)) keys.push(k);
    const full = new Map<string, string>();
    if (side === 'us') for (const p of team.players) full.set(p.id, p.name);
    for (const k of keys) full.set(k, name(k));
    return { side, keys, labels: bookNames(full, team.bookNames ?? 'first') };
  });
  const potg = game.playerOfGame;
  const potgLabel = potg ? (sides.find((s) => s.keys.includes(potg))?.labels.get(potg) ?? name(potg)) : '';

  // The iPhone's own picker, laid unseen over the line (or the Add), so a tap opens it at once.
  const picker = () => {
    const pick = h(
      'select',
      { class: 'sk-row-native', 'aria-label': 'Player of the Game' },
      h('option', { value: '', selected: !potg }, potg ? 'None (Clear)' : 'None'),
      ...sides
        .filter((s) => s.keys.length)
        .map((s) =>
          h(
            'optgroup',
            { label: s.side === 'us' ? team.name : game.opponent || 'Opponent' },
            ...s.keys.map((k) => h('option', { value: k, selected: k === potg }, name(k))),
          ),
        ),
    );
    pick.addEventListener('change', () =>
      app.editGame(game.id, (g) => {
        if (pick.value) g.playerOfGame = pick.value;
        else delete g.playerOfGame;
      }),
    );
    return pick;
  };
  const editNotes = () => {
    let text = game.scorerNotes ?? '';
    const left = h('p', { class: 'sk-row-note bk-notes-left', 'aria-live': 'polite' });
    const count = () => (left.textContent = `${NOTES_MAX - [...text].length} characters left`);
    const field = textField('Scorer’s Notes', text, (v) => {
      text = v;
      count();
      app.editGame(game.id, (g) => {
        const t = v.replace(/\s+/g, ' ').trim().slice(0, NOTES_MAX);
        if (t) g.scorerNotes = t;
        else delete g.scorerNotes;
      });
    }, { maxlength: String(NOTES_MAX), autocapitalize: 'sentences', enterkeyhint: 'done', placeholder: 'Windy' });
    count();
    const input = field.querySelector('input')!;
    const sheet = openSheet({
      title: 'Scorer’s Notes',
      body: [field, left, h('p', { class: 'sk-row-note' }, 'A line for the Book, written in the scorekeeper’s hand. Delete the words to take it out.')],
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') sheet.close();
    });
    input.focus();
  };

  const out: HTMLElement[] = [];
  if (potg)
    out.push(
      h(
        'div',
        { class: 'bk-times bk-touch bk-potg' },
        h('span', { 'aria-hidden': 'true' }, 'Player of the Game '),
        h('span', { class: 'bk-hand', 'aria-hidden': 'true' }, handText(potgLabel)),
        // VoiceOver hears "Player of the Game", the pick, and that it's a menu.
        picker(),
      ),
    );
  if (game.scorerNotes) {
    const b = h(
      'button',
      { type: 'button', class: 'bk-times bk-touch bk-notes', 'aria-label': `Scorer’s Notes: ${game.scorerNotes}. Edit.` },
      'Scorer’s Notes ',
      // Plain text only (Dec 14): textContent, never markup.
      h('span', { class: 'bk-hand' }, handText(game.scorerNotes)),
    );
    b.addEventListener('click', editNotes);
    out.push(b);
  }
  const adds: HTMLElement[] = [];
  if (!potg) adds.push(h('span', { class: 'bk-add' }, 'Add Player of the Game', picker()));
  if (!game.scorerNotes) {
    const b = h('button', { type: 'button', class: 'bk-add' }, 'Add Scorer’s Notes');
    b.addEventListener('click', editNotes);
    adds.push(b);
  }
  if (adds.length) out.push(h('div', { class: 'bk-adds' }, ...adds));
  return out;
}
