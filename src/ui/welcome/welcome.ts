/*
 * First launch (SPEC §12): the intro (PLAY BALL!), the welcome screen, and
 * setup. Each is a full-screen layer over the app; the app underneath is
 * already running, so leaving at any point lands somewhere real.
 */
import type { App } from '../../app/app.ts';
import { BUILT_IN_RULE_SETS } from '../../engine/rules.ts';
import { defaultAbbr, newId, type Player } from '../../store/model.ts';
import { APP_VERSION } from '../../version.ts';
import { announce } from '../announce.ts';
import { openBackup } from '../backup.ts';
import { INK_NAMES } from '../book/book.ts';
import { selectField, switchRow, textField } from '../controls.ts';
import { h, setAttr } from '../dom.ts';
import { icon } from '../icons.ts';
import { BulbText } from '../game/bulbs.ts';
import { drawBase } from '../game/board.ts';
import { goTo } from '../nav.ts';
import { openNewGame } from '../newgame.ts';
import { deviceName, reduceMotion } from '../platform.ts';
import { loadSample } from '../sample.ts';
import { colorGroups, scorebugPreview } from '../team/editteam.ts';
import { POSITION_OPTIONS } from '../team/player.ts';
import { startTour } from './tours.ts';
import { prepareIntroSounds } from './sounds.ts';

/** The app behind a full-screen layer is out of reach: no taps, and VoiceOver skips it. */
export function coverApp(covered: boolean): void {
  const app = document.getElementById('app');
  if (!app) return;
  app.inert = covered;
  if (covered) app.setAttribute('aria-hidden', 'true');
  else app.removeAttribute('aria-hidden');
}

function layer(cls: string, label: string, ...children: Node[]): HTMLElement {
  const el = h('div', { class: `wl-layer ${cls}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': label }, ...children);
  document.body.append(el);
  document.documentElement.classList.add('sheet-open');
  coverApp(true);
  return el;
}

function closeLayer(el: HTMLElement): void {
  el.remove();
  if (!document.querySelector('.wl-layer')) coverApp(false);
  if (!document.querySelector('.wl-layer, .sh-layer')) document.documentElement.classList.remove('sheet-open');
}

/** The app's own Home Screen icon, the Board Green diamond (Nov 25: it replaces the old book mark). */
function appIcon(): HTMLElement {
  return h('img', { class: 'wl-icon', src: `${import.meta.env.BASE_URL}icons/icon-192.png`, alt: '', width: '104', height: '104', 'aria-hidden': 'true' });
}

// ---- intro -----------------------------------------------------------------------------------

/**
 * PLAY BALL!: a tap (so iOS will play sound), the bat and the crowd, the runner rounding a little
 * scoreboard's bases, then the welcome. With Reduce Motion the same screen stands still, and the
 * tap plays the bat crack and goes straight to the welcome (Nov 25).
 */
export function playIntro(app: App, then: () => void): void {
  const still = reduceMotion();
  const sounds = prepareIntroSounds();
  // A little board in the painted-sign frame: the real bases, and R and H in bulbs (Nov 25).
  const base = (name: string) => h('span', { class: `gm-base wl-base wl-base-${name}`, 'aria-hidden': 'true' }, drawBase());
  const bases = { first: base('first'), second: base('second'), third: base('third'), home: base('home') };
  const runs = new BulbText('0', 'wl-bulbs');
  const hits = new BulbText('0', 'wl-bulbs');
  runs.set('4');
  hits.set('6');
  const board = h(
    'div',
    { class: 'wl-mini', 'aria-hidden': 'true' },
    h('div', { class: 'wl-diamond' }, bases.second, bases.third, bases.first, bases.home),
    h(
      'div',
      { class: 'wl-count' },
      h('span', { class: 'wl-count-label' }, 'R'),
      h('span', { class: 'gm-housing' }, runs.el),
      h('span', { class: 'wl-count-label' }, 'H'),
      h('span', { class: 'gm-housing' }, hits.el),
    ),
  );
  const play = h('button', { type: 'button', class: 'wl-play' }, 'PLAY BALL!');
  const mark = appIcon();
  const el = layer('wl-intro', 'ScoreKept', h('div', { class: 'wl-intro-top' }, mark, h('h1', { class: 'sk-wordmark wl-name' }, 'ScoreKept')), h('div', { class: 'wl-intro-side' }, board, play));
  play.focus();

  const leave = () => {
    el.classList.add('wl-leaving');
    setTimeout(
      () => {
        closeLayer(el);
        then();
      },
      still ? 0 : 350,
    );
  };
  play.addEventListener('click', async () => {
    play.disabled = true;
    (await sounds).play();
    if (still) {
      // No motion: the bat crack, then the welcome.
      leave();
      return;
    }
    mark.classList.add('wl-hop');
    const order = [bases.first, bases.second, bases.third, bases.home];
    order.forEach((b, i) => {
      setTimeout(() => {
        for (const o of order) o.classList.remove('on');
        b.classList.add('on');
        if (i === 0) hits.set('7');
        if (i === 3) runs.set('5');
      }, 300 + i * 800);
    });
    setTimeout(() => {
      for (const o of order) o.classList.remove('on');
    }, 300 + 4 * 800);
    setTimeout(leave, 300 + 4 * 800 + 700);
  });
  void app;
}

// ---- welcome ---------------------------------------------------------------------------------

export function openWelcome(app: App, opts: { again?: boolean } = {}): void {
  // One plain line instead of pills that looked tappable (Nov 25).
  const features = 'Live Scoring · The Book · Season Stats · Spray Charts · Walk-Up Songs · Defense Card';
  const setUp = h('button', { type: 'button', class: 'sk-key sk-primary wl-big' }, 'Set Up My Team');
  const look = h('button', { type: 'button', class: 'sk-key wl-big', hidden: !app.isEmpty }, 'Look Around with Sample Data First');
  // Tool buttons, not underlined links (Nov 25).
  const restore = h('button', { type: 'button', class: 'sk-key wl-big' }, 'Restore from Backup');
  const later = h('button', { type: 'button', class: 'sk-key wl-big', hidden: !opts.again }, 'Close');
  const note = h('p', { class: 'wl-note' }, 'Setup takes about a minute, or do it later. Change anything anytime in Settings ', h('span', { class: 'wl-gear', role: 'img', 'aria-label': 'Settings' }, icon('gear', 18)), '.');
  const el = layer(
    'wl-welcome',
    'Welcome to ScoreKept',
    h(
      'div',
      { class: 'wl-welcome-inner' },
      appIcon(),
      h('h1', { class: 'sk-wordmark wl-name' }, 'ScoreKept'),
      h('p', { class: 'wl-headline' }, 'Your dugout scorebook.'),
      h('p', { class: 'wl-features' }, features),
      h('div', { class: 'wl-actions' }, setUp, look, note, restore, later),
      h('p', { class: 'wl-version' }, `Version ${APP_VERSION}`),
    ),
  );
  const finish = () => {
    app.commit((d) => (d.onboarded = true));
    closeLayer(el);
  };
  setUp.addEventListener('click', () => {
    closeLayer(el);
    openSetup(app);
  });
  look.addEventListener('click', async () => {
    finish();
    goTo('game');
    await loadSample(app);
  });
  restore.addEventListener('click', () => {
    finish();
    openBackup(app);
  });
  later.addEventListener('click', () => closeLayer(el));
  setUp.focus();
}

// ---- setup -----------------------------------------------------------------------------------

interface Step {
  title: string;
  body: () => Node[];
  /** Runs when leaving the step forward; false keeps you on it. */
  leave?: () => boolean;
  /** Left out of this setup (a pickup game skips the season's steps). */
  skip?: () => boolean;
}

type Setting = 'team' | 'pickup' | 'kids';
type Job = 'play' | 'coach' | 'book';

/** The rule set A Kids' Team starts on (Dec 20): the closest the app has; no kids' preset yet. */
export const KIDS_RULE_SET_ID = 'basic';

/**
 * One question, its answers as an Apple-style checklist (Dec 20): ruled 44-point rows in the
 * athletic face, a ✓ on the pick, a short line under each in the iPhone's font.
 */
function choiceList<T extends string>(question: string, options: { value: T; label: string; note: string }[], value: T | null, onPick: (v: T) => void): HTMLElement {
  const list = h('div', { class: 'wl-choices', role: 'radiogroup', 'aria-label': question });
  for (const o of options) {
    const b = h(
      'button',
      { type: 'button', role: 'radio', class: 'wl-choice', 'aria-checked': String(o.value === value) },
      h('span', { class: 'wl-choice-text' }, h('span', { class: 'wl-choice-name' }, o.label), h('span', { class: 'wl-choice-note' }, o.note)),
      h('span', { class: 'wl-choice-check', 'aria-hidden': 'true' }, '✓'),
    );
    b.addEventListener('click', () => {
      for (const x of list.children) setAttr(x, 'aria-checked', String(x === b));
      onPick(o.value);
    });
    list.append(b);
  }
  return list;
}

export function openSetup(app: App): void {
  // The two questions are for someone new (Dec 20): anyone with a team already never sees them.
  const fresh = app.isEmpty;
  const answers: { setting: Setting | null; job: Job | null } = { setting: null, job: null };
  const pickup = () => answers.setting === 'pickup';
  const team = app.ensureTeam();
  if (team.name === 'My Team' && !team.players.length) app.updateTeam((t) => ((t.name = ''), (t.abbr = '')));
  const preview = scorebugPreview(app);
  const start = { action: 'team' as 'team' | 'game' };

  // Players typed in this setup (added to the roster when you move on).
  const draft: { name: string; number: string; pos: string }[] = [{ name: '', number: '', pos: '' }];

  const allSteps: Step[] = [
    {
      title: 'What Are You Setting Up?',
      skip: () => !fresh,
      body: () => [
        choiceList<Setting>(
          'What Are You Setting Up?',
          [
            { value: 'team', label: 'Your Team', note: 'A roster and a season of games.' },
            { value: 'pickup', label: 'A Pickup Game', note: 'Add who’s playing and go straight to the game.' },
            { value: 'kids', label: 'A Kids’ Team', note: 'A roster and a season, on kid-friendly rules.' },
          ],
          answers.setting,
          (v) => {
            answers.setting = v;
            show(false);
          },
        ),
      ],
      leave: () => {
        if (answers.setting === 'kids') {
          const set = BUILT_IN_RULE_SETS.find((r) => r.id === KIDS_RULE_SET_ID);
          if (set) app.setLeague(set.id, set.rules);
        }
        if (answers.setting === 'pickup')
          app.updateTeam((t) => {
            if (!t.name) t.name = 'Pickup';
            if (!t.abbr) t.abbr = 'PICKUP';
          });
        return true;
      },
    },
    {
      title: 'What’s Your Job on Game Night?',
      skip: () => !fresh,
      body: () => [
        choiceList<Job>(
          'What’s Your Job on Game Night?',
          [
            { value: 'play', label: 'I Play', note: 'Dugout Mode with larger keys, quick to tap between at-bats.' },
            { value: 'coach', label: 'I Coach', note: 'Dugout Mode: your at-bats play by play, theirs in a few taps.' },
            { value: 'book', label: 'I Keep the Book', note: 'Scorekeeper Mode: every play for both teams.' },
          ],
          answers.job,
          (v) => (answers.job = v),
        ),
        h('p', { class: 'sk-row-note' }, 'Change it anytime in Settings.'),
      ],
      leave: () => {
        const job = answers.job;
        if (job)
          app.commit((d) => {
            d.defaults.mode = job === 'book' ? 'scorekeeper' : 'dugout';
            d.prefs.bigKeys = job === 'play';
          });
        return true;
      },
    },
    {
      title: 'Name Your Team',
      skip: pickup,
      body: () => [
        preview.el,
        textField('Team Name', app.team?.name ?? '', (v) => {
          app.updateTeam((t) => (t.name = v.trim()));
          preview.draw();
        }, { autocapitalize: 'words', placeholder: 'Diamond Dogs' }),
        textField('Short Name', app.team?.abbr ?? '', (v) => {
          app.updateTeam((t) => (t.abbr = v.trim().toUpperCase().slice(0, 6)));
          preview.draw();
        }, { maxlength: '6', autocapitalize: 'characters', placeholder: 'DOGS' }),
        h('p', { class: 'sk-row-note' }, 'Up to six letters, for the scoreboard. You can change it later in Settings.'),
      ],
      leave: () => {
        app.updateTeam((t) => {
          if (!t.name) t.name = 'My Team';
          if (!t.abbr) t.abbr = defaultAbbr(t.name) || 'US';
        });
        return true;
      },
    },
    { title: 'Pick Your Colors', skip: pickup, body: () => [h('p', { class: 'sk-row-note' }, 'Close to your uniforms is perfect.'), preview.el, ...colorGroups(app, preview.draw, true)] },
    {
      title: 'How Do You Score?',
      skip: pickup,
      body: () => {
        const card = (mode: 'dugout' | 'scorekeeper', name: string, text: string) => {
          const b = h('button', { type: 'button', class: 'wl-mode', 'aria-pressed': String(app.data.defaults.mode === mode) }, h('span', { class: 'wl-mode-name' }, name), h('span', { class: 'wl-mode-text' }, text));
          b.addEventListener('click', () => {
            app.commit((d) => (d.defaults.mode = mode));
            for (const o of b.parentElement!.children) setAttr(o, 'aria-pressed', String(o === b));
          });
          return b;
        };
        return [
          h(
            'div',
            { class: 'wl-modes' },
            card('dugout', 'Dugout Mode', 'Score your team’s at-bats play by play. The other team’s half is a few quick taps: runs, outs, and hits.'),
            card('scorekeeper', 'Scorekeeper Mode', 'Score every play for both teams, like the official book.'),
          ),
          switchRow('Hit Location', app.data.defaults.hitLocation, (v) => app.commit((d) => (d.defaults.hitLocation = v)), 'Tap the field where each ball went. It powers spray charts and fielding stats.'),
        ];
      },
    },
    {
      title: 'League Rules',
      skip: pickup,
      body: () => [
        ...(answers.setting === 'kids'
          ? [h('p', { class: 'sk-row-note wl-kids' }, 'For a kids’ team: Basic Slowpitch, the closest set ScoreKept has. Four balls and three strikes, no time limit, and the game goes until someone wins.')]
          : []),
        selectField(
          'Rule Set',
          BUILT_IN_RULE_SETS.map((r) => ({ value: r.id, label: r.name })),
          app.data.defaults.ruleSetId,
          (id) => {
            const set = BUILT_IN_RULE_SETS.find((r) => r.id === id);
            if (set) app.setLeague(id, set.rules);
          },
        ),
        h('p', { class: 'sk-row-note' }, 'Innings, the time limit, the run rule, home runs, and the count. Each team keeps its own. Change any of it in Settings, New Game Defaults, or for one game in Game Settings.'),
      ],
    },
    {
      title: 'Your Book Ink',
      skip: pickup,
      body: () => {
        const sample = h('p', { class: 'wl-ink-sample' }, '6-3  F8  1B  Jess Kowalczyk');
        const pick = (v: 'pencil' | 'black' | 'blue') => {
          const b = h('button', { type: 'button', class: 'sk-seg', 'aria-pressed': String((app.data.prefs.bookInk ?? 'pencil') === v) }, INK_NAMES[v]);
          b.addEventListener('click', () => {
            app.commit((d) => (d.prefs.bookInk = v));
            document.documentElement.dataset.ink = v;
            for (const o of b.parentElement!.children) setAttr(o, 'aria-pressed', String(o === b));
          });
          return b;
        };
        return [
          h('div', { class: 'sk-segmented', role: 'group', 'aria-label': 'Book Ink' }, pick('pencil'), pick('black'), pick('blue')),
          h('div', { class: 'wl-ink-page' }, sample),
          h('p', { class: 'sk-row-note' }, 'The Book is written in the scorekeeper’s own hand. Outs stay in red pen and runs in highlighter. Change it anytime with ✎ on the Book.'),
        ];
      },
    },
    {
      title: 'Add Your Players',
      body: () => {
        const list = h('div', { class: 'wl-players' });
        const row = (p: (typeof draft)[number], i: number) => {
          const name = textField('Name', p.name, (v) => (p.name = v), { autocapitalize: 'words', enterkeyhint: 'next', placeholder: i === 0 ? 'Jess Kowalczyk' : '' });
          const input = name.querySelector('input')!;
          input.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            if (i === draft.length - 1) addRow();
            (list.children[i + 1]?.querySelector('input') as HTMLInputElement | null)?.focus();
          });
          return h(
            'div',
            { class: 'wl-player' },
            name,
            textField('No.', p.number, (v) => (p.number = v), { inputmode: 'numeric', maxlength: '3' }),
            selectField('Position', POSITION_OPTIONS, p.pos, (v) => (p.pos = v)),
          );
        };
        const addRow = () => {
          draft.push({ name: '', number: '', pos: '' });
          list.append(row(draft[draft.length - 1]!, draft.length - 1));
        };
        list.append(...draft.map(row));
        const more = h('button', { type: 'button', class: 'sk-key' }, '+ Add Player');
        more.addEventListener('click', () => {
          addRow();
          (list.lastElementChild?.querySelector('input') as HTMLInputElement | null)?.focus();
        });
        const have = app.team?.players.length ?? 0;
        return [
          h('p', { class: 'sk-row-note' }, pickup() ? 'Who’s playing? Name, number, and position. Press Return for the next player. You can add more at the coin toss.' : have ? `${have} already on the roster. Add anyone else here, or later on the Team tab.` : 'Name, number, and main position. Press Return to add the next player. Add the rest anytime on the Team tab.'),
          list,
          more,
          switchRow('Walk-Up Songs and Ballpark Sounds', app.data.prefs.sound !== false, (v) => app.commit((d) => (d.prefs.sound = v)), 'The ballpark organ, game sounds, and each player’s walk-up. Turn them off anytime with the speaker on the Game tab.'),
        ];
      },
      leave: () => {
        const add: Player[] = draft
          .filter((p) => p.name.trim())
          .map((p) => ({
            id: newId(),
            name: p.name.trim(),
            number: p.number.trim(),
            positions: p.pos ? [p.pos === 'EH' ? 'EH' : (Number(p.pos) as Player['positions'][number])] : [],
          }));
        if (add.length) app.updateTeam((t) => t.players.push(...add));
        draft.splice(0, draft.length, { name: '', number: '', pos: '' });
        if (app.data.prefs.sound === null) app.commit((d) => (d.prefs.sound = true));
        return true;
      },
    },
    {
      title: 'Ready to Play Ball',
      skip: pickup,
      body: () => {
        const t = app.team;
        const n = t?.players.filter((p) => !p.reserve).length ?? 0;
        const rules = BUILT_IN_RULE_SETS.find((r) => r.id === app.data.defaults.ruleSetId)?.name ?? 'Your own rules';
        const startGame = h('button', { type: 'button', class: 'sk-key sk-primary wl-big' }, 'Start a Game');
        const myTeam = h('button', { type: 'button', class: 'sk-key wl-big' }, 'Go to My Team');
        startGame.addEventListener('click', () => {
          start.action = 'game';
          done();
        });
        myTeam.addEventListener('click', () => {
          start.action = 'team';
          done();
        });
        return [
          preview.el,
          h(
            'ul',
            { class: 'wl-summary' },
            h('li', {}, `${t?.name ?? 'Your team'} · ${n} ${n === 1 ? 'player' : 'players'}`),
            h('li', {}, app.data.defaults.mode === 'dugout' ? 'Dugout Mode' : 'Scorekeeper Mode'),
            h('li', {}, rules),
            h('li', {}, `The Book in ${INK_NAMES[app.data.prefs.bookInk ?? 'pencil'].toLowerCase()}`),
          ),
          startGame,
          myTeam,
          h('p', { class: 'wl-tip' }, h('strong', {}, 'Tip: '), `Keep ScoreKept on your Home Screen, and save a backup after every game (Settings, Backup & Restore). Your season lives only on this ${deviceName()}.`),
        ];
      },
    },
  ];

  // A pickup game ends on Add Your Players, its Next saying Start the Game.
  const steps = () => allSteps.filter((s) => !s.skip?.());
  let at = 0;
  const title = h('h2', { class: 'wl-step-title', tabindex: '-1' });
  const count = h('p', { class: 'wl-step-count' });
  const bar = h('div', { class: 'wl-progress', role: 'progressbar', 'aria-valuemin': '1' }, h('span', { class: 'wl-progress-fill' }));
  const back = h('button', { type: 'button', class: 'sk-key wl-nav' }, 'Back');
  const next = h('button', { type: 'button', class: 'sk-key sk-primary wl-nav' }, 'Next');
  const skip = h('button', { type: 'button', class: 'sk-key wl-skip' }, 'Skip Setup');
  const body = h('div', { class: 'wl-step-body' });
  const el = layer('wl-setup', 'Setup', h('div', { class: 'wl-setup-top' }, h('div', { class: 'wl-setup-nav' }, back, h('div', { class: 'wl-setup-mid' }, count, bar), next), skip), h('div', { class: 'wl-step' }, title, body));

  /** Draw the step; `fresh` false only redraws the count (an answer changed how many steps there are). */
  function show(fresh = true): void {
    const list = steps();
    const s = list[at]!;
    const last = at === list.length - 1;
    count.textContent = `Step ${at + 1} of ${list.length}`;
    bar.setAttribute('aria-valuemax', String(list.length));
    bar.setAttribute('aria-valuenow', String(at + 1));
    (bar.firstElementChild as HTMLElement).style.width = `${((at + 1) / list.length) * 100}%`;
    const startNow = last && pickup();
    next.hidden = last && !startNow;
    next.textContent = startNow ? 'Start the Game' : 'Next';
    if (!fresh) return;
    title.textContent = s.title;
    back.style.visibility = at === 0 ? 'hidden' : 'visible';
    body.replaceChildren(...s.body());
    body.scrollTop = 0;
    title.focus({ preventScroll: true });
  }
  back.addEventListener('click', () => {
    if (at > 0) at -= 1;
    show();
  });
  next.addEventListener('click', () => {
    const list = steps();
    if (list[at]!.leave?.() === false) return;
    if (at === list.length - 1 && pickup()) {
      // A pickup game: no season steps and no tour, straight to the coin toss (Dec 20).
      start.action = 'game';
      finish(false, true);
      return;
    }
    if (at < list.length - 1) at += 1;
    show();
  });
  skip.addEventListener('click', () => {
    const list = steps();
    list[at]!.leave?.();
    allSteps.find((s) => s.title === 'Name Your Team')!.leave?.();
    finish(false);
  });

  function finish(tour: boolean, goNow = false): void {
    app.commit((d) => (d.onboarded = true));
    closeLayer(el);
    const go = () => {
      if (start.action === 'game') {
        goTo('game');
        openNewGame(app);
      } else goTo('team');
    };
    if (tour) startTour(app, 'basics', go);
    else if (goNow) go();
    else {
      goTo('team');
      announce('Setup skipped. Your team is on the Team tab.');
    }
  }
  function done(): void {
    finish(true);
  }
  show();
}
