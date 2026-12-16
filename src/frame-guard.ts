/*
 * Never run inside another site's frame (Dec 15, hardening). A page that framed
 * ScoreKept could draw over it and catch taps meant for it. A meta Content
 * Security Policy can't say frame-ancestors, so the app checks for itself.
 *
 * This is the first module each page imports. When framed it tries to take the
 * whole window; when that's blocked it shows one line and a link, then throws,
 * which stops every later import and the page's own code: nothing is drawn and
 * no saved data is read.
 */
import './styles/tokens.css';
import './styles/base.css';
import './styles/frame-guard.css';

/** True when this page is inside someone else's frame. */
export function isFramed(win: Window = window): boolean {
  try {
    return win.top !== win.self;
  } catch {
    return true; // reading top across origins can throw: that's a frame too
  }
}

function refuse(): never {
  try {
    window.top!.location.href = window.location.href;
  } catch {
    // Blocked (a sandboxed frame, or a browser that wants a tap first): stay here.
  }
  const box = document.createElement('div');
  box.className = 'fg-box';
  box.setAttribute('role', 'alert');
  const line = document.createElement('p');
  line.className = 'fg-line';
  line.textContent = 'ScoreKept opens only on its own page.';
  const link = document.createElement('a');
  link.className = 'fg-link';
  link.href = window.location.href;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'Open ScoreKept';
  box.append(line, link);
  document.body.replaceChildren(box);
  throw new Error('ScoreKept was opened inside a frame; it stopped before starting.');
}

if (isFramed()) refuse();
