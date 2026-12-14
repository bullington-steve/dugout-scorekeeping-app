/*
 * Tiny DOM helpers. Screens are built once and then updated in place:
 * nothing is rebuilt under the finger (LESSONS 15, 16).
 */
type Attrs = Record<string, string | number | boolean | undefined | null>;
type Child = Node | string | null | undefined | false;

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'text') el.textContent = String(v);
    // Through the style object, never a style attribute: the Content Security Policy
    // (index.html, Dec 11) blocks style attributes written as text.
    else if (k === 'style') el.style.cssText = String(v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children) if (c !== null && c !== undefined && c !== false) el.append(c);
  return el;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

export function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: Node[]): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'style') el.style.cssText = String(v);
    else el.setAttribute(k, String(v));
  }
  el.append(...children);
  return el;
}

/** Set text only when it changed. */
export function setText(el: Element, text: string): void {
  if (el.textContent !== text) el.textContent = text;
}

export function setAttr(el: Element, name: string, value: string | null): void {
  if (value === null) {
    if (el.hasAttribute(name)) el.removeAttribute(name);
  } else if (el.getAttribute(name) !== value) el.setAttribute(name, value);
}

export function button(label: string, onClick: (e: MouseEvent) => void, attrs: Attrs = {}): HTMLButtonElement {
  const b = h('button', { type: 'button', ...attrs }, label);
  b.addEventListener('click', onClick);
  return b;
}

/** Dimmed, but still focusable so VoiceOver can read why (aria-disabled, not disabled). */
/** Dim a control (button system): VoiceOver reads "dimmed" and then why ("Sac Fly, dimmed: needs a
 *  runner on third with fewer than two outs"). */
export function setDimmed(el: HTMLElement, why: string | undefined): void {
  setAttr(el, 'aria-disabled', why ? 'true' : null);
  setAttr(el, 'data-why', why ?? null);
  setAttr(el, 'aria-description', why ?? null);
}

export function isDimmed(el: Element): boolean {
  return el.getAttribute('aria-disabled') === 'true';
}
