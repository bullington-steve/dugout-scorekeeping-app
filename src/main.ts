// First: stop here if another page has framed this one (src/frame-guard.ts).
import './frame-guard.ts';
import './styles/tokens.css';
import './styles/base.css';
import './styles/app.css';
import './ui/game/game.css';
import './ui/book/book.css';
import './ui/stats/stats.css';
import './ui/welcome/welcome.css';
import './ui/sound/sound.css';
import { App } from './app/app.ts';
import { watchErrors } from './app/errorlog.ts';
import { requestPersistence, Store, type KV } from './store/storage.ts';
import { mountApp } from './ui/shell.ts';

// No pinch-zoom (Nov 12: "the screen is what it is"). Safari ignores user-scalable=no,
// so stop its pinch gesture itself; text size still follows Dynamic Type.
for (const type of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(type, (e) => e.preventDefault(), { passive: false });

/** localStorage, or a stand-in that reports every save as failed if it's unavailable. */
function storage(): KV {
  try {
    const probe = '__scorekept_probe__';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
    return localStorage;
  } catch {
    return {
      getItem: () => null,
      setItem: () => {
        throw new Error('storage unavailable');
      },
      removeItem: () => undefined,
      key: () => null,
      length: 0,
    };
  }
}

const kv = storage();
// The error log for Send Feedback: first, so a problem while the app starts is kept too.
watchErrors(window, kv);

const root = document.getElementById('app');
if (root) {
  const app = new App(new Store(kv));
  mountApp(root, app);
  void requestPersistence();
}
