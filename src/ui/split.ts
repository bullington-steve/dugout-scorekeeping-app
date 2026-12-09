/*
 * Sideways split views (Dec 5): with the iPhone or iPad sideways, Scout and Team show their
 * list on the left and the chosen item on the right, under the screen's own header (so the gear stays
 * at the top right of the whole screen), the way Apple's split views work. The first row is chosen
 * when the screen opens, so the right side is never empty; tapping another row swaps it; there's no ✕.
 */
import { currentLayout } from './layout.ts';
import { h } from './dom.ts';

/** iPhone sideways, or iPad sideways (or a computer): the layouts with room for a split view. */
export function isSideways(): boolean {
  const l = currentLayout();
  return l === 'phone-wide' || l === 'wide';
}

/**
 * Room for a split view (Dec 9): any screen held sideways, or an iPad held upright, where a single
 * column of rows leaves most of the screen empty.
 */
export function hasSplitRoom(): boolean {
  return isSideways() || currentLayout() === 'tablet';
}

export interface Split {
  el: HTMLElement;
  list: HTMLElement;
  pane: HTMLElement;
}

/** A list column and a detail pane, labeled for VoiceOver. */
export function splitView(label: string, list: Node[]): Split {
  const listEl = h('div', { class: 'sk-split-list' }, ...list);
  const pane = h('div', { class: 'sk-split-pane', role: 'region', 'aria-label': label });
  return { el: h('div', { class: 'sk-split' }, listEl, pane), list: listEl, pane };
}

/** Mark one row as chosen (a shaded row with a navy edge, `aria-current`), the rest not. */
export function markChosen(rows: readonly HTMLElement[], chosen: HTMLElement | undefined): void {
  for (const r of rows) {
    const on = r === chosen;
    r.classList.toggle('is-chosen', on);
    if (on) r.setAttribute('aria-current', 'true');
    else r.removeAttribute('aria-current');
  }
}
