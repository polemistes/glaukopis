// A small WebDriver client for driving the real application off-screen.
//
// The application runs under Xvfb (a virtual X display), so nothing appears on
// the desktop and no input reaches other windows. WebKitWebDriver, which ships
// with WebKitGTK, drives the webview from inside.
//
// Usage: see e2e/run.mjs.

import { execFileSync, spawn } from 'node:child_process';
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  rmSync,
  existsSync,
  readdirSync,
  readFileSync,
} from 'node:fs';
import { createServer } from 'node:net';
import { homedir, tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const here = dirname(fileURLToPath(import.meta.url));
export const root = resolve(here, '..');

/** Whether Help is offered in the window: the switch of `src/lib/shell/help-ui.svelte.ts`, read from the source, for the scripts that count the places of the row. */
export const helpOffered = /HELP_OFFERED: boolean = true/.test(
  readFileSync(join(root, 'src/lib/shell/help-ui.svelte.ts'), 'utf8'),
);
export const outputDir = join(here, 'output');

/** What the system has found out about its fonts lies here, and is asked for by the programs of a script too, which is quicker. */
const caches = process.env.XDG_CACHE_HOME ?? join(homedir(), '.cache');

// Nothing that a script starts has the home folder of the one whose computer it is: the program looks there for a
// library of Zotero, for what Firefox was told and for fonts. It has an empty one, which goes with the script.
process.env.HOME = mkdtempSync(join(tmpdir(), 'glaukopis-home-'));
process.on('exit', () => rmSync(process.env.HOME, { recursive: true, force: true }));

const ELEMENT = 'element-6066-11e4-a52e-4f735466cecf';

export const Key = {
  Enter: '',
  Tab: '',
  Escape: '',
  Backspace: '',
  Delete: '',
  ArrowLeft: '',
  ArrowUp: '',
  ArrowRight: '',
  ArrowDown: '',
  Home: '',
  End: '',
  Control: '',
  Shift: '',
  Alt: '',
  F2: '',
  F6: '\uE036',
  F10: '\uE03A',
  PageUp: '\uE00E',
  PageDown: '\uE00F',
  Space: ' ',
};

/** A port that nothing listens on: two drivers that took the same would share one session. */
export function freePort() {
  return new Promise((done, fail) => {
    const server = createServer();
    server.on('error', fail);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => done(port));
    });
  });
}

/** A display that no X server has. */
function freeDisplay() {
  for (;;) {
    const n = 90 + Math.floor(Math.random() * 400);
    if (!existsSync(`/tmp/.X${n}-lock`) && !existsSync(`/tmp/.X11-unix/X${n}`)) return `:${n}`;
  }
}

function waitForLine(child, pattern, ms, what) {
  return new Promise((resolvePromise, reject) => {
    const timer = setTimeout(() => reject(new Error(`${what} did not start within ${ms} ms`)), ms);
    const onData = (chunk) => {
      if (pattern.test(String(chunk))) {
        clearTimeout(timer);
        resolvePromise();
      }
    };
    child.stdout?.on('data', onData);
    child.stderr?.on('data', onData);
    child.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`${what} exited with ${code}`));
    });
  });
}

/** Whether a process is there and not only waiting to be reaped. */
function alive(pid) {
  try {
    return !/\) Z /.test(readFileSync(`/proc/${pid}/stat`, 'utf8'));
  } catch {
    return false;
  }
}

/**
 * The panel beside the pages (`src/lib/pages/panel/`): how it is found, what
 * is taken of the pages, what can be done with that, and its settings. It is
 * written here and nowhere else, so that a script says what it wants of the
 * panel, and not where that stands in it.
 *
 *     await app.panel.read()              what is taken, as the panel tells it
 *     await app.panel.do('delete')        an action (`doing/actions.ts`)
 *     await app.panel.more('size')        a setting (`everything/settings.ts`)
 *     await app.panel.choose('tone', 'grey')
 *     await app.panel.applies('Only here')
 *
 * Every setting is said by its id. Where none is said it is the one that
 * `to(id)` went to last, for what is taken now; or else the one asked for
 * first of such a thing: the size of a text, how wide an image is.
 */
class Panel {
  constructor(app) {
    this.app = app;
  }
  /** Where it is, and what is in it. */
  at = '[data-panel-of]';
  within = (what) => `${this.at} ${what}`;
  setting = (id) => this.within(`[data-setting="${id}"]`);
  action = (id) => this.within(`[data-action="${id}"]`);
  /** What `to` went to, and of which thing. */
  #to = null;

  shown() {
    return this.app.exists(this.at);
  }
  /** Shows it, where it is not shown. */
  async open() {
    if (await this.shown()) return;
    await this.app.click('[data-pages-panel="off"]');
    await this.app.waitFor(this.at);
    await sleep(400);
  }
  async close() {
    if (await this.shown()) await this.app.click(this.within('[data-panel-close]'));
    await this.app.waitGone(this.at);
    await sleep(300);
  }

  // ---- what is taken ----

  /** Whether nothing is taken, asked of the pages and the panel as they are: the panel is not shown for it. */
  nothing() {
    return this.app.exec(
      `const at = document.querySelector('${this.at}');
       return !document.querySelector('[data-taken]') && (!at || at.dataset.panelOf === 'document');`,
    );
  }
  /**
   * What is taken, as the panel tells it; nothing where nothing is, and the
   * panel is of the document. `facts` are what is told of it, and then the
   * settings that are open, each by its name and its value; `row`, `value`,
   * `fixed` and `said` are of the one setting that is looked at.
   */
  async read(id = null) {
    await this.open();
    // Where another thing is taken than that a setting of which was gone to, it is looked at anew.
    if (this.#to && this.#to.path !== (await this.#path())) this.#to = null;
    const to = id ?? this.#to?.id ?? null;
    return this.app.exec(
      `const at = document.querySelector('${this.at}');
       if (!at) return null;
       const name = at.querySelector('[data-taken-name]').textContent.trim();
       const steps = [...at.querySelectorAll('[data-step]')].map((e) => e.textContent.trim());
       const taken = at.dataset.panelOf !== 'document' || !!document.querySelector('[data-taken]');
       if (!taken) return null;
       const rows = [...at.querySelectorAll('[data-setting]')];
       const nameOf = (row) => {
         const own = row.querySelector(':scope > .name')?.cloneNode(true);
         own?.querySelectorAll('.done, small').forEach((e) => e.remove());
         return own?.textContent.trim() ?? '';
       };
       ${Panel.VALUE}
       const has = (id) => rows.find((row) => row.dataset.setting === id);
       const first = { line: 'spaces', space: 'space', cell: 'columnWidth', table: 'hungWidth', page: 'pageWidth', element: 'number' }[at.dataset.panelOf];
       const row = (arguments[0] && has(arguments[0]))
         || (at.dataset.panelOf === 'margin' && rows.find((one) => nameOf(one) === name))
         || has(first) || has('size') || has('hungWidth') || has('boxWidth') || has('shrink') || null;
       return {
         is: at.dataset.panelOf, name,
         path: [...steps, name].join(' > '),
         facts: [
           ...[...at.querySelectorAll('[data-fact]')].map((e) => e.querySelector('[data-contains-now]') ? 'Contains ' + e.querySelector('[data-contains-now]').textContent.trim() : e.textContent.trim()),
           ...rows.map((one) => nameOf(one) + ' ' + valueOf(one)),
         ],
         settings: rows.map((one) => one.dataset.setting),
         holds: at.querySelector('[data-holds] span')?.textContent.trim() ?? null,
         on: row?.dataset.setting ?? null,
         row: row ? nameOf(row) + ' ' + valueOf(row) : '',
         value: row ? valueOf(row) : '',
         fixed: row?.querySelector('[data-pin]')?.getAttribute('aria-label') === 'Fixed',
         said: !!row?.dataset.said,
       };`,
      to,
    );
  }
  /**
   * All that it has: what it is of, also where that is the document, the way
   * in, where what is said applies, the settings that are open, with the value
   * that is said by each (`raw`), and the groups, each with what it says that
   * it is set to where it is closed.
   */
  async whole() {
    if (!(await this.shown())) return null;
    return this.app.exec(
      `const at = document.querySelector('${this.at}');
       ${Panel.VALUE}
       const words = (of) => of?.textContent.trim() ?? null;
       return {
         is: at.dataset.panelOf, name: words(at.querySelector('[data-taken-name]')),
         path: [...at.querySelectorAll('[data-step]')].map(words),
         holds: words(at.querySelector('[data-holds] span')),
         rows: [...at.querySelectorAll('[data-setting]')].map((row) => {
           const field = row.querySelector('.field input, .field select');
           return {
             id: row.dataset.setting, said: !!row.dataset.said,
             name: row.querySelector('.name')?.firstChild?.textContent.trim() ?? '',
             holds: words(row.querySelector('.name small')),
             value: valueOf(row),
             raw: field ? (field.type === 'checkbox' ? field.checked : field.value) : words(row.querySelector('.field')),
           };
         }),
         groups: [...at.querySelectorAll('[data-group-head]')].map((g) => [words(g.querySelector('.what')), words(g.querySelector('.now')) ?? '']),
       };`,
    );
  }
  /** The way in to what is taken, and its name, by which it is known again. */
  #path() {
    return this.app.exec(
      `return [...document.querySelectorAll('${this.at} :is([data-step], [data-taken-name])')].map((e) => e.textContent.trim()).join(' > ')`,
    );
  }
  /** Written into the page: what the field of a row says. */
  static VALUE = `const valueOf = (row) => {
    const field = row.querySelector(':scope > .field') ?? row;
    const check = field.querySelector('input[type=checkbox]');
    if (check) return check.checked ? 'On' : 'Off';
    const radio = field.querySelector('[role=radio][aria-checked=true]');
    if (radio) return radio.getAttribute('aria-label') ?? radio.textContent.trim();
    const select = field.querySelector('select');
    if (select) return select.selectedOptions[0]?.textContent.trim() ?? '';
    const input = field.querySelector('input');
    if (input) return input.value;
    return (field.querySelector('.told, .shown') ?? field).textContent.trim();
  };`;

  /** Takes a step of the way in: 'page', 'box', 'table', by what it is. */
  async step(is) {
    await this.open();
    await this.app.click(this.within(`button[data-step="${is}"]`));
    await sleep(250);
  }

  // ---- the search ----

  /**
   * Writes in the search, and gives what was found: each by what it is
   * ("setting widows", "action delete"), its name, what it is of, and whether
   * it can be gone to. Nothing written ends it.
   */
  async find(what) {
    await this.open();
    await this.app.click(this.within('[data-find]'));
    await this.app.keys(['Control', 'a']);
    if (what) await this.app.keys(what);
    else await this.app.press('Delete');
    await sleep(250);
    return this.app.exec(
      `return [...document.querySelectorAll('${this.within('[data-found]')}')].map((b) => ({ is: b.dataset.found, name: b.querySelector('.name').textContent.trim(), of: b.querySelector('.of').textContent.trim(), can: !b.disabled }));`,
    );
  }
  /** Goes to one that was found, by what it is. */
  async found(is) {
    await this.app.click(this.within(`[data-found="${is}"]`));
    await sleep(400);
  }

  // ---- all that lies on the page ----

  /** The layers, from front to back, each by its box, its name and its first words. */
  async layers() {
    await this.open();
    return this.app.exec(
      `return [...document.querySelectorAll('${this.within('[data-layer]')}')].map((b) => ({ box: b.dataset.layer, name: b.querySelector('.name').textContent.trim(), words: b.querySelector('.words')?.textContent.trim() ?? '', taken: b.getAttribute('aria-current') === 'true' }));`,
    );
  }
  /** Takes a box of the page by its line there. */
  async layer(box) {
    await this.open();
    await this.app.click(this.within(`[data-layer="${box}"]`));
    await sleep(250);
  }

  // ---- what can be done with it ----

  /** Whether an action can be done now; null where what is taken has none such. */
  async can(id) {
    await this.open();
    return this.app.exec(
      `const b = document.querySelector(arguments[0]); return b ? !b.disabled : null;`,
      this.action(id),
    );
  }
  async do(id) {
    await this.open();
    await this.app.waitFor(`${this.action(id)}:not(:disabled)`);
    await this.app.click(this.action(id));
  }

  // ---- where what is said applies ----

  /** The places that it can be, by their names; where it can be one alone there is nothing to choose. */
  async places() {
    await this.open();
    const alone = await this.app.exec(
      `const at = document.querySelector(arguments[0]); return at?.disabled ? at.textContent.trim() : null;`,
      this.within('[data-holds]'),
    );
    if (alone) return [alone];
    const menu = '.menu [role^="menuitem"]';
    await this.app.click(this.within('[data-holds]'));
    await this.app.waitFor(menu);
    const all = await this.app.exec(
      `return [...document.querySelectorAll('${menu}')].map((i) => i.textContent.trim())`,
    );
    await this.app.press('Escape');
    await sleep(150);
    return all;
  }
  /** Chooses one of them, by its name. */
  async applies(name) {
    await this.open();
    const menu = '.menu [role^="menuitem"]';
    await this.app.click(this.within('[data-holds]'));
    await this.app.waitFor(menu);
    await this.app.clickText(menu, name);
    await sleep(250);
  }

  // ---- its settings ----

  /** Opens a group of settings, where it is closed. */
  async group(id) {
    await this.open();
    const head = this.within(`[data-group-head="${id}"]`);
    if ((await this.app.attr(head, 'aria-expanded')) !== 'true') await this.app.click(head);
    await this.app.waitFor(this.within(`[data-group="${id}"]`));
  }
  /** Closes a group again. */
  async fold(id) {
    const head = this.within(`[data-group-head="${id}"]`);
    if ((await this.app.attr(head, 'aria-expanded')) === 'true') await this.app.click(head);
    await sleep(120);
  }
  /** Goes to a setting: the group it stands in is opened, and what is said after this is of it. Gives where it is. */
  async to(id) {
    await this.open();
    this.#to = { id, path: await this.#path() };
    const at = this.setting(id);
    if (!(await this.app.exists(at)))
      for (const head of await this.app.exec(
        `return [...document.querySelectorAll('${this.within('[data-group-head][aria-expanded="false"]')}')].map((h) => h.dataset.groupHead)`,
      )) {
        await this.app.click(this.within(`[data-group-head="${head}"]`));
        await sleep(60);
        if (await this.app.exists(at)) break;
        await this.app.click(this.within(`[data-group-head="${head}"]`));
      }
    await this.app.waitFor(at);
    return at;
  }
  /** Where the setting is that was said, or that is looked at. */
  async #row(id) {
    if (id) return this.to(id);
    const { on } = (await this.read()) ?? {};
    if (!on) throw new Error('Nothing in the panel is looked at');
    return this.setting(on);
  }
  async value(id) {
    const row = await this.#row(id);
    return this.app.exec(
      `${Panel.VALUE} return valueOf(document.querySelector(arguments[0]));`,
      row,
    );
  }
  /** Asks for less, or for more. */
  async less(id) {
    await this.app.click(`${await this.#row(id)} .field [data-less]`);
  }
  async more(id) {
    await this.app.click(`${await this.#row(id)} .field [data-more]`);
  }
  /** Fixes it as it is, or lets go of that. */
  async pin(id) {
    await this.app.click(`${await this.#row(id)} [data-pin]`);
  }
  /** Takes away what is said of it. */
  async reset(id) {
    await this.app.click(`${await this.#row(id)} [data-let-go]`);
  }
  /** Writes in its field, and Enter. */
  async write(text, id) {
    await this.app.click(`${await this.#row(id)} .field input`);
    await this.app.keys(['Control', 'a']);
    await this.app.keys(text);
    await this.app.press('Enter');
  }
  /** Says a setting, whatever its field is: what is written, the value of what is chosen, or a switch that is turned. */
  async say(id, value) {
    const row = await this.to(id);
    await this.app.exec(
      `const f = document.querySelector(arguments[0]).querySelector('.field input, .field select');
       if (f.type === 'checkbox') return void f.click();
       f.focus(); f.value = arguments[1];
       f.dispatchEvent(new Event('input', { bubbles: true }));
       f.dispatchEvent(new Event('change', { bubbles: true }));
       f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));`,
      row,
      value,
    );
  }
  /** Chooses in its list, or among its icons, by the value or by the name of it. */
  async choose(id, wanted) {
    const row = await this.to(id);
    await this.app.exec(
      `const row = document.querySelector(arguments[0]);
       const s = row.querySelector('select');
       if (!s) {
         const one = [...row.querySelectorAll('[role=radio]')].find((r) => r.getAttribute('aria-label') === arguments[1]);
         return void one.click();
       }
       const one = [...s.options].find((o) => o.value === arguments[1]) ?? [...s.options].find((o) => o.textContent.trim() === arguments[1]);
       s.value = one.value;
       s.dispatchEvent(new Event('change', { bubbles: true }));`,
      row,
      wanted,
    );
  }
  /** What can be chosen in its list, by the names. */
  async options(id) {
    const row = await this.to(id);
    return this.app.exec(
      `return [...document.querySelector(arguments[0]).querySelectorAll('option')].map((o) => o.textContent.trim())`,
      row,
    );
  }
  /** The forms that a number, or a sign, is chosen from. */
  async signs(id = 'number') {
    await this.app.click(`${await this.to(id)} [aria-haspopup="dialog"]`);
    await this.app.waitFor('.popover [data-sign]');
    const all = await this.app.exec(
      `return [...document.querySelectorAll('.popover [data-sign]')].map((b) => b.textContent.trim())`,
    );
    await this.app.press('Escape');
    await sleep(150);
    return all;
  }
  /** Chooses one of them, by what is read there: "I", "None". */
  async sign(told, id = 'number') {
    await this.app.click(`${await this.to(id)} [aria-haspopup="dialog"]`);
    await this.app.waitFor('.popover [data-sign]');
    await this.app.exec(
      `[...document.querySelectorAll('.popover [data-sign]')].find((b) => b.textContent.trim() === arguments[0]).click()`,
      told,
    );
  }
  /** Opens the list of fonts of a setting. */
  async fonts(id = 'font') {
    await this.app.click(`${await this.to(id)} [aria-haspopup="dialog"]`);
    await this.app.waitFor('[data-font-find]');
  }
  /** Turns its switch. */
  async turn(id) {
    await this.app.click(`${await this.to(id)} input[type=checkbox]`);
  }
}

export class App {
  /** The panel beside the pages. */
  panel = new Panel(this);

  /**
   * @param {{ binary?: string, dataDir?: string, width?: number, height?: number, env?: Record<string,string>, keepData?: boolean, args?: string[], sessionBus?: boolean, onDisplay?: (display: string) => unknown, place?: boolean, panel?: boolean }} options
   *
   * `args` are given to the program, as `--snippet` for the window of a snippet.
   * `sessionBus: true` starts a session bus of the run's own at the address the program is given.
   * `onDisplay(display)` is awaited once the X display is there, before the program starts.
   * `place: false` leaves the first window where the program put it, at the size it gave it.
   * `panel: true` has the panel beside the pages open from the start, in a window that is so much wider than `width`.
   */
  static async launch(options = {}) {
    const app = new App();
    // Another program than the one that was built here, as the one of a package: GLAUKOPIS_E2E_BINARY.
    app.binary =
      options.binary ??
      process.env.GLAUKOPIS_E2E_BINARY ??
      join(root, 'target', 'debug', 'glaukopis');
    if (!existsSync(app.binary))
      throw new Error(`No application at ${app.binary}. Build it first.`);
    app.ownsData = !options.dataDir && !options.keepData;
    app.dataDir = options.dataDir ?? mkdtempSync(join(tmpdir(), 'glaukopis-e2e-'));
    // The settings place of the system, where the file that says where the
    // data is stands: a folder of the run beside the data, so that
    // no script reads or writes the one of the computer it runs on.
    app.configDir = `${app.dataDir}-config`;
    const home = join(app.configDir, 'home');
    mkdirSync(home, { recursive: true });
    // The scripts were written when a new document opened on its text: so it
    // does for them, where the settings say nothing yet. `newProjectView:
    // null` leaves the settings as the application makes them.
    // And when the favourites stood unfolded in the list at the start: so
    // they do, unless `unfolded: false` leaves them folded, as the
    // application starts with them.
    const settingsFile = join(app.dataDir, 'settings.json');
    const view = options.newProjectView === undefined ? 'text' : options.newProjectView;
    // The panel stands beside the pages where a script says that it uses it
    // (`panel: true`, see `App.panel`); for the others the pages have all of
    // the room, as when they were written.
    const first = {
      ...(view ? { newProjectView: view } : {}),
      ...(options.unfolded === false ? {} : { favouritesUnfolded: true }),
      arrangement: { pagesPanel: options.panel === true },
    };
    if (Object.keys(first).length && !existsSync(settingsFile))
      writeFileSync(settingsFile, JSON.stringify(first));
    // With the panel beside the pages the window is as much wider: the pages have the room that they would have without it.
    const width = (options.width ?? 1360) + (options.panel ? 341 : 0);
    const height = options.height ?? 880;
    app.log = [];

    // A private X display.
    const display = freeDisplay();
    app.display = display;
    app.xvfb = spawn(
      'Xvfb',
      // -noreset: the server keeps what was set on it (monitors set by
      // RandR, a background) when its last client leaves, as between a
      // script's setting and the program's start.
      [display, '-screen', '0', `${width}x${height}x24`, '-nolisten', 'tcp', '-noreset'],
      {
        stdio: 'ignore',
      },
    );
    await sleep(500);
    // What a script sets on the display before the program starts (`onDisplay`): monitors, a background.
    if (options.onDisplay)
      try {
        await options.onDisplay(display);
      } catch (error) {
        app.xvfb.kill('SIGTERM');
        throw error;
      }

    // A session bus of the run's own, for a script that needs one: the
    // program's address is its, and nothing of the computer answers there.
    app.busAddress = `unix:path=${app.dataDir}-bus`;
    if (options.sessionBus) {
      // With no folders of services in its configuration, so that nothing
      // asked for there is started by it (the computer's own portal, which
      // would reach the computer's screen), and nothing of the computer's
      // session in its environment.
      const config = `${app.dataDir}-bus.conf`;
      writeFileSync(
        config,
        `<busconfig><type>session</type><listen>${app.busAddress}</listen><auth>EXTERNAL</auth>` +
          `<policy context="default"><allow send_destination="*" eavesdrop="true"/>` +
          `<allow eavesdrop="true"/><allow own="*"/></policy></busconfig>\n`,
      );
      app.bus = spawn('dbus-daemon', [`--config-file=${config}`, '--nofork'], {
        stdio: 'ignore',
        env: { PATH: process.env.PATH ?? '/usr/bin:/bin' },
      });
      for (let i = 0; i < 50 && !existsSync(`${app.dataDir}-bus`); i++) await sleep(100);
    }

    const port = await freePort();
    const env = {
      ...process.env,
      DISPLAY: display,
      GDK_BACKEND: 'x11',
      WAYLAND_DISPLAY: '',
      // The session the program is in is the X display of the run, and no
      // other: never the Wayland session of the computer it runs on, whose
      // screen the cut (and anything else that asks the session) would
      // reach. Nor the computer's session bus, behind which its desktop's
      // portal answers: the program gets an address of its own where
      // nothing listens, unless a script starts a bus there
      // (`options.sessionBus`).
      XDG_SESSION_TYPE: 'x11',
      DBUS_SESSION_BUS_ADDRESS: app.busAddress,
      TAURI_WEBVIEW_AUTOMATION: 'true',
      TAURI_AUTOMATION: 'true',
      WEBKIT_DISABLE_DMABUF_RENDERER: '1',
      WEBKIT_DISABLE_COMPOSITING_MODE: '1',
      LIBGL_ALWAYS_SOFTWARE: '1',
      GLAUKOPIS_DATA_DIR: app.dataDir,
      XDG_CONFIG_HOME: app.configDir,
      // A home folder of its own, which lasts as long as its data.
      HOME: home,
      XDG_DATA_HOME: join(home, '.local', 'share'),
      XDG_CACHE_HOME: caches,
      GLAUKOPIS_LOG: process.env.GLAUKOPIS_LOG ?? 'info',
      // The hooks the scripts reach the page by, which a working window has not.
      GLAUKOPIS_E2E: '1',
      // The scripts find what they press by its English words, whatever the
      // language of the computer they run on; a script may ask for another.
      GLAUKOPIS_LANGUAGE: 'en',
      NO_AT_BRIDGE: '1',
      ...options.env,
    };
    app.driver = spawn('WebKitWebDriver', [`--port=${port}`, '--host=127.0.0.1'], {
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    app.driver.stderr.on('data', (d) => app.log.push(String(d)));
    app.driver.stdout.on('data', (d) => app.log.push(String(d)));
    app.base = `http://127.0.0.1:${port}`;

    // Wait for the driver to answer.
    for (let i = 0; i < 50; i++) {
      try {
        const r = await fetch(`${app.base}/status`);
        if (r.ok) break;
      } catch {
        await sleep(100);
      }
    }

    try {
      const created = await app.raw('POST', '/session', {
        capabilities: {
          alwaysMatch: {
            'webkitgtk:browserOptions': { binary: app.binary, args: options.args ?? [] },
          },
        },
      });
      app.session = created.sessionId;
      // A window that places itself (`place: false`) is left where it is.
      if (options.place !== false)
        await app
          .raw('POST', `/session/${app.session}/window/rect`, { x: 0, y: 0, width, height })
          .catch(() => {});
      await app.waitFor('#app > *', 15000);
    } catch (error) {
      // What was started for it is not left behind.
      await app.close();
      throw error;
    }
    return app;
  }

  async raw(method, path, body) {
    const response = await fetch(this.base + path, {
      method,
      headers: { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok || json.value?.error) {
      const v = json.value ?? {};
      const error = new Error(
        `${method} ${path}: ${v.error ?? response.status} ${v.message ?? ''}`,
      );
      error.webdriver = v.error;
      throw error;
    }
    return json.value;
  }

  cmd(method, path, body) {
    return this.raw(method, `/session/${this.session}${path}`, body);
  }

  /** Runs JavaScript in the page. The script may `return` a value. */
  exec(script, ...args) {
    return this.cmd('POST', '/execute/sync', { script, args });
  }

  /** Runs an async function body in the page; `await` is allowed, `return` gives the result. */
  /**
   * A document as it is on disk, with its state and changes in base64, as a
   * script can carry them: `project_load` gives bytes (see `api/projects.ts`).
   */
  async projectLoad(id) {
    return this.execAsync(
      `const bytes = new Uint8Array(await window.__TAURI_INTERNALS__.invoke('project_load', { id: arguments[0] }));
       const view = new DataView(bytes.buffer);
       let at = 0;
       const number = () => { const n = view.getUint32(at, true); at += 4; return n; };
       const part = () => { const n = number(); at += n; return bytes.subarray(at - n, at); };
       const base64 = (b) => { let s = ''; for (const c of b) s += String.fromCharCode(c); return btoa(s); };
       const info = JSON.parse(new TextDecoder().decode(part()));
       const state = part();
       const updates = Array.from({ length: number() }, part).map(base64);
       return { info, state: state.length ? base64(state) : null, updates };`,
      id,
    );
  }

  /**
   * The documents in the Inbox and in the folders in it, as the list of
   * documents has them: id, name and folder. What comes from outside is put
   * there as documents.
   */
  async inInbox() {
    return this.execAsync(
      `const invoke = window.__TAURI_INTERNALS__.invoke;
       const folders = await invoke('folders_list');
       const within = new Set(['inbox']);
       for (let grew = true; grew; ) {
         grew = false;
         for (const f of folders) if (f.parent && within.has(f.parent) && !within.has(f.id)) { within.add(f.id); grew = true; }
       }
       return (await invoke('project_list')).filter((p) => within.has(p.folder)).map((p) => ({ id: p.id, name: p.name, folder: p.folder }));`,
    );
  }

  /**
   * What a document holds, read by the page's hook: its elements from the
   * top, in the order of its tree, each with its depth, name, words, the
   * pictures its text shows (`pictures`, by hash, `alts`, and `read`, the
   * words read in each), its sources, when it was made, how its words first
   * read and what is known of it.
   */
  async readDocument(id) {
    return this.execAsync(`return await window.__glaukopisTakingIn.read(arguments[0]);`, id);
  }

  /**
   * Everything that was taken in: the elements of every document of the
   * Inbox, each with the document it stands in (`document`, `documentName`,
   * `folder`).
   */
  async takenIn() {
    const out = [];
    for (const d of await this.inInbox())
      for (const e of await this.readDocument(d.id)) out.push({ ...e, document: d.id, documentName: d.name, folder: d.folder });
    return out;
  }

  /** Adds a change, given in base64, to the log of a document, as the application does. */
  async projectAppend(id, update64) {
    return this.execAsync(
      `const update = Uint8Array.from(atob(arguments[1]), (c) => c.charCodeAt(0));
       const head = new TextEncoder().encode(JSON.stringify({ id: arguments[0], here: true, time: null }));
       const body = new Uint8Array(4 + head.length + update.length);
       new DataView(body.buffer).setUint32(0, head.length, true);
       body.set(head, 4);
       body.set(update, 4 + head.length);
       return await window.__TAURI_INTERNALS__.invoke('project_append', body);`,
      id,
      update64,
    );
  }

  async execAsync(body, ...args) {
    const script = `
      const done = arguments[arguments.length - 1];
      const args = Array.prototype.slice.call(arguments, 0, arguments.length - 1);
      (async function() { ${body} }).apply(null, args).then(
        (value) => done({ ok: true, value }),
        (error) => done({ ok: false, error: (error && (error.message || JSON.stringify(error))) || String(error) }),
      );`;
    const result = await this.cmd('POST', '/execute/async', { script, args });
    if (!result.ok) throw new Error(`in page: ${result.error}`);
    return result.value;
  }

  async find(selector) {
    const value = await this.cmd('POST', '/element', { using: 'css selector', value: selector });
    return value[ELEMENT];
  }

  async findAll(selector) {
    const value = await this.cmd('POST', '/elements', { using: 'css selector', value: selector });
    return value.map((v) => v[ELEMENT]);
  }

  /** Finds the first element matching `selector` whose text contains `text`. */
  async findByText(selector, text) {
    const value = await this.exec(
      `const t = arguments[1];
       return Array.from(document.querySelectorAll(arguments[0]))
         .find((e) => (e.textContent || '').replace(/\\s+/g, ' ').trim().includes(t)) || null;`,
      selector,
      text,
    );
    if (!value) throw new Error(`no ${selector} containing "${text}"`);
    return value[ELEMENT];
  }

  async exists(selector) {
    return (await this.findAll(selector)).length > 0;
  }

  async count(selector) {
    return (await this.findAll(selector)).length;
  }

  async waitFor(selector, ms = 5000) {
    const start = Date.now();
    for (;;) {
      const found = await this.findAll(selector).catch(() => []);
      if (found.length) return found[0];
      if (Date.now() - start > ms) throw new Error(`timed out waiting for ${selector}`);
      await sleep(80);
    }
  }

  async waitForText(selector, text, ms = 5000) {
    const start = Date.now();
    for (;;) {
      try {
        return await this.findByText(selector, text);
      } catch (e) {
        if (Date.now() - start > ms)
          throw new Error(`timed out waiting for ${selector} containing "${text}"`);
        await sleep(80);
      }
    }
  }

  async waitGone(selector, ms = 5000) {
    const start = Date.now();
    while ((await this.findAll(selector)).length) {
      if (Date.now() - start > ms) throw new Error(`timed out waiting for ${selector} to go`);
      await sleep(80);
    }
  }

  async waitUntil(script, ms = 5000, what = 'condition') {
    const start = Date.now();
    for (;;) {
      if (await this.exec(script)) return;
      if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
      await sleep(80);
    }
  }

  async el(target) {
    // An element as a script in the page returns it.
    if (target && typeof target === 'object' && ELEMENT in target) return target[ELEMENT];
    return typeof target === 'string' && !/^[0-9a-f-]{20,}|^node-/.test(target)
      ? this.find(target)
      : target;
  }

  async click(target) {
    const id = await this.el(target);
    // An empty text in the text view takes no room until it is pressed: it
    // is pressed where a hand would press it, in the gap under the name,
    // halfway to what follows (the letters of a name reach a little under it).
    const gap = await this.exec(
      `const el = arguments[0];
       if (!el.matches?.('.body.closed')) return null;
       const section = el.closest('[data-section]');
       const h = section?.querySelector(':scope > .content > .heading')?.getBoundingClientRect();
       if (!h) return null;
       const next = section.nextElementSibling?.matches('[data-section]')
         ? section.nextElementSibling.getBoundingClientRect().top
         : h.bottom + 24;
       return { x: Math.round(h.left + 40), y: Math.round((h.bottom + next) / 2) };`,
      { [ELEMENT]: id },
    );
    if (gap) {
      await this.cmd('POST', '/actions', {
        actions: [
          {
            type: 'pointer',
            id: 'mouse',
            parameters: { pointerType: 'mouse' },
            actions: [
              { type: 'pointerMove', origin: 'viewport', x: gap.x, y: gap.y },
              { type: 'pointerDown', button: 0 },
              { type: 'pointerUp', button: 0 },
            ],
          },
        ],
      });
      await this.cmd('DELETE', '/actions');
      return;
    }
    // Where something stands over the middle of the element, as a bar that
    // stays at the top of what it scrolls, the element is brought to the
    // middle of what scrolls it first, as a hand would scroll before pressing.
    await this.exec(
      `const el = arguments[0];
       if (!el?.getBoundingClientRect) return;
       const r = el.getBoundingClientRect();
       const over = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
       if (!over || !(over === el || el.contains(over))) el.scrollIntoView({ block: 'center', inline: 'nearest' });`,
      { [ELEMENT]: id },
    );
    await this.cmd('POST', `/element/${id}/click`, {});
  }

  async clickText(selector, text) {
    await this.click(await this.waitForText(selector, text));
  }

  async doubleClick(target) {
    const id = await this.el(target);
    await this.cmd('POST', '/actions', {
      actions: [
        {
          type: 'pointer',
          id: 'mouse',
          parameters: { pointerType: 'mouse' },
          actions: [
            { type: 'pointerMove', origin: { [ELEMENT]: id }, x: 0, y: 0 },
            { type: 'pointerDown', button: 0 },
            { type: 'pointerUp', button: 0 },
            { type: 'pointerDown', button: 0 },
            { type: 'pointerUp', button: 0 },
          ],
        },
      ],
    });
    await this.cmd('DELETE', '/actions');
  }

  /**
   * Right-clicks the middle of an element. The events are those the page
   * sees of a right-click, sent in the page: a right-click sent as an action
   * of WebDriver leaves the keyboard of WebKitWebDriver without Shift and
   * without the letters that are not on an American keyboard ("Aø: B" is
   * typed "a; b" ever after).
   */
  async rightClick(target) {
    const id = await this.el(target);
    await this.exec(
      `const box = arguments[0].getBoundingClientRect();
       const x = box.left + box.width / 2, y = box.top + box.height / 2;
       const common = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, screenX: x, screenY: y, view: window };
       // Each goes to what is under the pointer then, as the events of a real
       // click do: what is pressed may be replaced by another (text drawn
       // without an editor is given one). The menu comes when the button is
       // pressed, as with GTK.
       const send = (event) => (document.elementFromPoint(x, y) ?? arguments[0]).dispatchEvent(event);
       send(new PointerEvent('pointerdown', { ...common, button: 2, buttons: 2, pointerType: 'mouse', isPrimary: true }));
       send(new MouseEvent('mousedown', { ...common, button: 2, buttons: 2 }));
       send(new MouseEvent('contextmenu', { ...common, button: 2, buttons: 2 }));
       send(new PointerEvent('pointerup', { ...common, button: 2, buttons: 0, pointerType: 'mouse', isPrimary: true }));
       send(new MouseEvent('mouseup', { ...common, button: 2, buttons: 0 }));`,
      { [ELEMENT]: id },
    );
  }

  async hover(target, dx = 0, dy = 0) {
    const id = await this.el(target);
    await this.cmd('POST', '/actions', {
      actions: [
        {
          type: 'pointer',
          id: 'mouse',
          parameters: { pointerType: 'mouse' },
          actions: [{ type: 'pointerMove', origin: { [ELEMENT]: id }, x: dx, y: dy, duration: 50 }],
        },
      ],
    });
  }

  /** Drags from the middle of one element by an offset, or to another element. */
  async drag(from, to, options = {}) {
    const a = await this.el(from);
    const steps = [
      {
        type: 'pointerMove',
        origin: { [ELEMENT]: a },
        x: options.fromX ?? 0,
        y: options.fromY ?? 0,
      },
      { type: 'pointerDown', button: 0 },
      { type: 'pause', duration: 60 },
    ];
    if (typeof to === 'object' && to !== null && 'dx' in to) {
      const n = 6;
      for (let i = 1; i <= n; i++) {
        steps.push({
          type: 'pointerMove',
          origin: 'pointer',
          x: Math.round(to.dx / n),
          y: Math.round(to.dy / n),
          duration: 30,
        });
      }
    } else {
      const b = await this.el(to);
      steps.push({ type: 'pointerMove', origin: { [ELEMENT]: b }, x: 3, y: 3, duration: 120 });
      steps.push({ type: 'pointerMove', origin: { [ELEMENT]: b }, x: 0, y: 0, duration: 60 });
    }
    steps.push({ type: 'pause', duration: 60 }, { type: 'pointerUp', button: 0 });
    const sources = [
      { type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: steps },
    ];
    // Keys held through the drag (`options.keys: ['Shift']`): pressed in the
    // first tick, let go a tick after the pointer is up.
    if (options.keys?.length) {
      steps.push({ type: 'pause', duration: 30 });
      const held = options.keys.map((k) => Key[k] ?? k);
      const keyActions = [
        ...held.map((k) => ({ type: 'keyDown', value: k })),
        ...Array.from({ length: Math.max(steps.length - held.length - held.length, 0) }, () => ({
          type: 'pause',
          duration: 0,
        })),
        ...held.map((k) => ({ type: 'keyUp', value: k })),
      ];
      sources.push({ type: 'key', id: 'keyboard', actions: keyActions });
    }
    await this.cmd('POST', '/actions', { actions: sources });
    await this.cmd('DELETE', '/actions');
  }

  /** Types into an element (focusing it). */
  async type(target, text) {
    const id = await this.el(target);
    await this.cmd('POST', `/element/${id}/value`, { text });
  }

  /** Sends keys to whatever has the focus. `chord` presses keys together: keys(['Control', 'z']). */
  async keys(input) {
    const actions = [];
    if (Array.isArray(input)) {
      const mapped = input.map((k) => Key[k] ?? k);
      for (const k of mapped) actions.push({ type: 'keyDown', value: k });
      for (const k of mapped.reverse()) actions.push({ type: 'keyUp', value: k });
    } else {
      for (const ch of Array.from(input)) {
        actions.push({ type: 'keyDown', value: ch }, { type: 'keyUp', value: ch });
      }
    }
    await this.cmd('POST', '/actions', { actions: [{ type: 'key', id: 'keyboard', actions }] });
    await this.cmd('DELETE', '/actions');
  }

  async press(name) {
    await this.keys([name]);
  }

  async text(target) {
    const id = await this.el(target);
    return this.cmd('GET', `/element/${id}/text`);
  }

  async attr(target, name) {
    const id = await this.el(target);
    return this.cmd('GET', `/element/${id}/attribute/${name}`);
  }

  async go(hash) {
    await this.exec(`location.hash = arguments[0];`, hash);
    await sleep(150);
  }

  /** Shows one of the three lists of the pane at the left, by its name: Documents, References or Files. */
  async list(name) {
    const one = `[data-list-names] [role="radio"][aria-label="${name}"]`;
    // On a busy computer the lists may not be there yet, as where the window was opened just now.
    await this.click(await this.waitFor(one, 10000));
    await this.waitFor(`${one}[aria-checked="true"]`);
    await sleep(200);
  }

  /** To the start screen, where no document is open: the document open is let go. */
  async home() {
    // A dialog over the view, such as the settings, is closed first, as Ctrl+1 used to close it.
    if (await this.exists('dialog[open]')) {
      await this.press('Escape');
      await this.waitGone('dialog[open]', 3000).catch(() => {});
    }
    await this.go('#/');
    await this.waitFor('[data-start]', 10000);
  }

  /** Begins a document from the start screen: Begin a document on the welcome, or New document. The dialog that asks its name is then open. */
  async beginProject() {
    if (!(await this.exists('[data-start]'))) await this.home();
    await this.waitFor('[data-start-new], [data-start] .welcome h2', 10000);
    if (await this.exists('[data-start-new]')) await this.click('[data-start-new]');
    else await this.clickText('[data-start] .welcome button', 'Begin a document');
    await this.waitFor('dialog input');
  }

  /** Opens the document of that name, as a click on it in the list does: at its top, where it was left. */
  async openProject(name, ms = 10000) {
    const id = await this.execAsync(
      `const name = arguments[0];
       const list = await window.__TAURI_INTERNALS__.invoke('project_list');
       return (list.find((p) => p.name === name) ?? list.find((p) => p.name.includes(name)))?.id ?? null;`,
      name,
    );
    if (!id) throw new Error(`no document named ${name}`);
    // From within a document, to the start screen first, so that the document is let go and opened anew.
    if ((await this.exec('return location.hash')).startsWith('#/project/')) {
      await this.home();
      await sleep(300);
    }
    await this.go(`#/project/${encodeURIComponent(id)}`);
    await this.waitFor('.project', ms);
  }

  async setTheme(theme) {
    await this.exec(`document.documentElement.dataset.theme = arguments[0];`, theme);
  }

  async screenshot(name) {
    mkdirSync(outputDir, { recursive: true });
    const data = await this.cmd('GET', '/screenshot');
    const path = join(outputDir, name.endsWith('.png') ? name : `${name}.png`);
    writeFileSync(path, Buffer.from(data, 'base64'));
    return path;
  }

  /** Messages the page wrote to the console as errors, collected by a hook installed at launch. */
  /** Each different message once, with how often it came. */
  // ---- the path over a side: the crumbs ----

  /** The path of the side that has the focus, else of the first, as a script finds it in the page: an expression. */
  get path() {
    return `(document.querySelector('.top .cell.active [data-path]') ?? document.querySelector('.top [data-path]'))`;
  }

  /** The name of the element in view, as the last crumb of the path says it. */
  async inView() {
    return this.exec(`return ${this.path}?.querySelector('[data-crumb-last] .name')?.textContent.trim() ?? null`);
  }

  /** Goes up from the element in view by the crumb of its parent; says whether there was one. */
  async up() {
    const crumb = await this.exec(`return ${this.path}?.querySelector('[data-up]') ?? null`);
    if (!crumb) return false;
    const was = await this.inView();
    await this.click(crumb);
    await this.waitUntil(`return ${this.path}?.querySelector('[data-crumb-last] .name')?.textContent.trim() !== ${JSON.stringify(was)}`, 5000, 'up');
    await sleep(150);
    return true;
  }

  /** The names of the elements beside the one in view, or under the document where it is in view. */
  async mapNames() {
    return this.exec(`return JSON.parse(${this.path}?.dataset.siblings ?? '[]')`);
  }

  /**
   * Unfolds, in the list, the document of the side that has the focus and the
   * way down to the element in view, that element too, so that the elements
   * beside the way and under it stand there: nothing in the list unfolds of
   * itself.
   */
  async unfoldWay() {
    await this.execAsync(
      `const p = ${this.path}; const id = p?.dataset.project;
       const pane = document.querySelector('[data-projects-pane]');
       if (!p || !pane) return;
       const drawn = () => new Promise((done) => setTimeout(done, 80));
       const unfold = async (row) => {
         if (!row || !row.hasAttribute('data-row-holds') || row.hasAttribute('data-row-open')) return;
         row.querySelector('.fold')?.click();
         await drawn();
       };
       await unfold(pane.querySelector('.row.project[data-row="p:' + id + '"]'));
       for (const crumb of p.querySelectorAll('[data-crumb="element"]')) {
         const name = crumb.querySelector('.name')?.textContent.trim();
         await unfold(
           Array.from(pane.querySelectorAll('.row.element')).find(
             (r) => r.dataset.row.startsWith('e:' + id + '/') && r.querySelector('.name')?.textContent.trim() === name,
           ),
         );
       }`,
    );
  }

  /**
   * Enters the element of this name: by its row in the list, under the
   * document of the side, unfolded down to the element in view; else by a
   * crumb of the path.
   */
  async openMap(name) {
    const find = `const p = ${this.path}; const id = p?.dataset.project;
       const rows = Array.from(document.querySelectorAll('[data-projects-pane] .row.element')).filter((r) => r.dataset.row.startsWith('e:' + id + '/'));
       return rows.find((r) => r.querySelector('.name')?.textContent.trim() === arguments[0])
         ?? Array.from(p?.querySelectorAll('[data-crumb="element"]') ?? []).find((c) => c.querySelector('.name')?.textContent.trim() === arguments[0])
         ?? null;`;
    if (!(await this.exists('[data-projects-pane]'))) {
      await this.click('[data-projects-button]');
      await this.waitFor('[data-projects-pane] .row', 5000);
      await sleep(200);
    }
    await this.unfoldWay();
    const target = await this.exec(find, name);
    if (!target) throw new Error(`no element named ${name} in the list or the path`);
    await this.click(target);
    await this.waitUntil(`return ${this.path}?.querySelector('[data-crumb-last] .name')?.textContent.trim() === ${JSON.stringify(name)}`, 5000, `${name} in view`).catch(() => {});
    await sleep(300);
  }

  // ---- a side's bar: the views, the menus of kinds and marks, Insert ----

  /** The side that has the focus, else the only one, as a script finds it in the page: an expression. */
  get side() {
    return `(document.querySelector('.pane.focused') ?? document.querySelector('.pane'))`;
  }

  /** The bar of the side that has the focus: an expression. */
  get bar() {
    return `${this.side}?.querySelector('[data-bar]')`;
  }

  /** Shows the element in view of the side that has the focus as "diagram", "text" or "timeline", by the button in its bar. */
  async view(name) {
    const button = `${this.bar}?.querySelector('[data-view="${name}"]')`;
    await this.waitUntil(`return !!${button}`, 8000, `the button of the ${name} in the bar`);
    if (await this.exec(`return ${button}.getAttribute('aria-checked') === 'true'`)) return;
    await this.click(await this.exec(`return ${button}`));
    await this.waitUntil(`return ${button}?.getAttribute('aria-checked') === 'true'`, 5000, `the ${name} shown`);
  }

  /** Which view the side that has the focus shows, as its bar says: "diagram", "text", "pages" or "timeline". */
  async viewShown() {
    return this.exec(`return ${this.bar}?.querySelector('[role="radio"][aria-checked="true"]')?.dataset.view ?? null`);
  }

  /** Opens a menu of the bar of the side that has the focus, by its button (`data-insert`, `data-marks` …), and chooses in it. */
  async barMenu(button, item) {
    await this.click(await this.exec(`return ${this.bar}?.querySelector('[${button}]') ?? null`));
    await this.waitFor('.menu');
    await sleep(150);
    if (item) await this.clickText('.menu [role^="menuitem"]', item);
  }

  /** Chooses in Insert: "Citation", "Note", "Comment", "Image", "Table…", "Number" … */
  async insert(item) {
    await this.barMenu('data-insert', item);
  }

  /** Chooses in Marks: "Small capitals", "Underlined" …; bold and italic are buttons of their own, `[data-mark="strong"]` and `[data-mark="em"]`. */
  async marks(item) {
    await this.barMenu('data-marks', item);
  }

  /** Chooses in Paragraph kind. */
  async paragraphKind(item) {
    await this.barMenu('data-paragraph-kind', item);
  }

  /** Chooses in Words kind. */
  async wordsKind(item) {
    await this.barMenu('data-words-kind', item);
  }

  /** Presses an entry of the menus that are open, the latest first, by the whole of its name; whether there was one. */
  async menuEntry(name) {
    return this.exec(
      `const item = Array.from(document.querySelectorAll('.menu [role^="menuitem"]'))
         .filter((i) => i.offsetParent !== null)
         .reverse()
         .find((i) => (i.querySelector('.label > .truncate') ?? i).textContent.replace(/\\s+/g, ' ').trim() === arguments[0]);
       item?.click();
       return !!item;`,
      name,
    );
  }

  /**
   * Gives a kind to the paragraphs selected, or to the words (`words`), by its name: one that the document has, and else that of
   * another document type, which is brought into the document. `type` is what that is called; the first that has it where none is said.
   */
  async chooseKind(name, { type, words = false } = {}) {
    await this.barMenu(words ? 'data-words-kind' : 'data-paragraph-kind');
    await this.pressKind(name, type);
  }

  /** The same in a menu of kinds that is open already, as the one beside the pages. */
  async pressKind(name, type) {
    if (!(await this.menuEntry(name))) {
      if (!(await this.menuEntry('Other document types'))) throw new Error(`no kind ${name}, and none of other types`);
      await sleep(250);
      const types = type
        ? [type]
        : await this.exec(
            `return Array.from(Array.from(document.querySelectorAll('.menu')).at(-1).querySelectorAll('[role^="menuitem"]')).map((i) => (i.querySelector('.label > .truncate') ?? i).textContent.trim());`,
          );
      let given = false;
      for (const one of types) {
        if (!(await this.menuEntry(one))) throw new Error(`no document type ${one} has kinds that are not here`);
        await sleep(250);
        if ((given = await this.menuEntry(name))) break;
      }
      if (!given) throw new Error(`no kind ${name} in ${types.join(', ')}`);
    }
    await sleep(300);
  }

  /**
   * Opens the menu of the element in view, by a right click on its name, the
   * last crumb of the path, which the text does not show over its text;
   * else on its node in the diagram; and chooses in it where
   * told.
   */
  async thisElement(item) {
    const target = await this.exec(
      `const side = ${this.side};
       return ${this.path}?.querySelector('[data-crumb-last]') ?? side?.querySelector('.diagram .node.root') ?? null;`,
    );
    if (!target) throw new Error('no element in view to open the menu of');
    await this.rightClick(target);
    await this.waitFor('.menu');
    await sleep(150);
    if (item) await this.clickText('.menu [role^="menuitem"]', item);
  }

  /** Has the element in view typeset by itself, by *Typeset from here* in its menu: what is shown and printed from then on is its own pages. */
  async typesetHere() {
    // Over the pages the last crumb has no menu.
    if ((await this.viewShown()) === 'pages') await this.view('text');
    await this.thisElement('Typeset from here');
    await this.waitFor('[data-path] [data-crumb-last] [data-document-sign]', 5000);
    await sleep(300);
  }

  /**
   * Opens the menu of an element of the side that has the focus by its
   * name: a right click on its heading in the text view, else on its box in
   * the diagram; and chooses in it where told.
   */
  async elementMenu(name, item) {
    const target = await this.exec(
      `const side = ${this.side};
       const heading = Array.from(side?.querySelectorAll('.text-view .section .heading') ?? []).find((h) => h.querySelector('.prose')?.textContent.trim() === arguments[0]);
       const node = Array.from(side?.querySelectorAll('.diagram .node') ?? []).find((n) => n.querySelector('.caption .name')?.textContent.trim() === arguments[0]);
       return heading ?? node ?? null;`,
      name,
    );
    if (!target) throw new Error(`no element named ${name} in view to open the menu of`);
    await this.rightClick(target);
    await this.waitFor('.menu');
    await sleep(150);
    if (item) await this.clickText('.menu [role^="menuitem"]', item);
  }

  /** Gives the element in view numberings, as they are kept (`src/lib/api/numberings.ts`), without the window that makes them. */
  async addNumberings(...numberings) {
    await this.exec(`window.__glaukopisNumberings(arguments[0]);`, numberings);
    await sleep(300);
  }

  /** Goes through the menu that is open and the menus within it by the names of their items, and does the last. */
  async chooseInMenu(...names) {
    for (const name of names) {
      await this.exec(
        `const item = Array.from(document.querySelectorAll('.menu [role^="menuitem"]'))
           .filter((i) => i.offsetParent !== null)
           .reverse()
           .find((i) => (i.querySelector('.label > .truncate') ?? i).textContent.replace(/\\s+/g, ' ').trim() === arguments[0]);
         if (!item) throw new Error('no ' + arguments[0] + ' in the menu');
         item.click();`,
        name,
      );
      await sleep(200);
    }
    await sleep(200);
  }

  /** The items of the menu that is open and of those within it, each as it is named: `+` before one that is ticked, and `(off)` after one that is grey. */
  async inMenu() {
    return this.exec(
      `return Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).filter((i) => i.offsetParent !== null).map((i) =>
         (i.getAttribute('aria-checked') === 'true' ? '+' : '') + (i.querySelector('.label > .truncate') ?? i).textContent.replace(/\\s+/g, ' ').trim() +
         (i.disabled || i.getAttribute('aria-disabled') === 'true' ? ' (off)' : ''))`,
    );
  }

  /** Goes through the right-click menu of the text where the cursor is: Numbering, Verse. */
  async textMenu(...names) {
    await this.textMenuAtCursor();
    await this.chooseInMenu(...names);
  }

  /**
   * The numbers along a text, line by line as they stand in it: `-` for one that is not printed, and `!` after one of which
   * something is said by hand. Of one numbering, where it is named by its number in the document.
   */
  async numbersAlong(prose, n = null) {
    return this.exec(
      `return Array.from(document.querySelectorAll(arguments[0] + ' .line-number'))
         .filter((el) => arguments[1] === null || el.dataset.number === String(arguments[1]))
         .map(({ dataset: d }) => ('unshown' in d ? '-' : d.n) + ('set' in d ? '!' : '')).join(' ')`,
      prose,
      n,
    );
  }

  /** Types another number in the place of the one that stands so manieth along a text, by pressing it. */
  async typeNumber(prose, nth, words) {
    const number = await this.exec(`return document.querySelectorAll(arguments[0] + ' .line-number')[arguments[1]]`, prose, nth);
    await this.click(number);
    await this.waitFor('[data-number-field]', 3000);
    await sleep(100);
    if (words) await this.keys(words);
    else await this.press('Backspace');
    await this.press('Enter');
    await this.waitGone('[data-number-field]', 3000);
    await sleep(300);
  }

  /** Opens the right-click menu of the text where the cursor is, as a right press there does. */
  async textMenuAtCursor() {
    const at = await this.exec(
      `const s = getSelection();
       if (!s.rangeCount) return null;
       const range = s.getRangeAt(0);
       const middle = (b) => Math.round((b.top + b.bottom) / 2);
       // Within what is selected, the press goes on its first line, inside it.
       if (!range.collapsed) {
         const r = range.getClientRects()[0] ?? range.getBoundingClientRect();
         if (r && r.height) return { x: Math.round(r.left + 2), y: middle(r) };
       }
       // A cursor: the press goes just after the character before it, or just
       // before the one after, so that it lands on the cursor's own line. The
       // selection may stand on the paragraph itself, between its children,
       // as it does after a window closes: the text beside that place is taken.
       const drawn = (n) => !!n.parentElement?.closest('.line-number, .line-margin, .linemark');
       const lastText = (n) => { if (!n) return null; if (n.nodeType === 3) return drawn(n) ? null : n; const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let t = null, x; while ((x = w.nextNode())) if (!drawn(x)) t = x; return t; };
       const firstText = (n) => { if (!n) return null; if (n.nodeType === 3) return drawn(n) ? null : n; const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let x; while ((x = w.nextNode())) if (!drawn(x)) return x; return null; };
       let node = s.focusNode, offset = s.focusOffset;
       if (node && node.nodeType !== 3) {
         const t = lastText(node.childNodes[offset - 1]);
         if (t) { node = t; offset = t.length; }
         else { const u = firstText(node.childNodes[offset]); if (u) { node = u; offset = 0; } else node = null; }
       }
       if (node && node.length) {
         const probe = document.createRange();
         if (offset > 0) { probe.setStart(node, offset - 1); probe.setEnd(node, offset); const b = probe.getBoundingClientRect(); return { x: Math.round(b.right - 1), y: middle(b) }; }
         probe.setStart(node, 0); probe.setEnd(node, 1); const b = probe.getBoundingClientRect(); return { x: Math.round(b.left + 1), y: middle(b) };
       }
       const el = s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement;
       const p = el.closest('p')?.getBoundingClientRect();
       return p ? { x: Math.round(p.left + 4), y: Math.round(p.top + 6) } : null;`,
    );
    if (!at) throw new Error('no cursor in a text');
    await this.exec(
      `const x = arguments[0], y = arguments[1];
       const common = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, screenX: x, screenY: y, view: window };
       const send = (event) => document.elementFromPoint(x, y)?.dispatchEvent(event);
       send(new PointerEvent('pointerdown', { ...common, button: 2, buttons: 2, pointerType: 'mouse', isPrimary: true }));
       send(new MouseEvent('mousedown', { ...common, button: 2, buttons: 2 }));
       send(new MouseEvent('contextmenu', { ...common, button: 2, buttons: 2 }));
       send(new PointerEvent('pointerup', { ...common, button: 2, buttons: 0, pointerType: 'mouse', isPrimary: true }));
       send(new MouseEvent('mouseup', { ...common, button: 2, buttons: 0 }));`,
      at.x,
      at.y,
    );
    await this.waitFor('.menu', 3000);
    // The pointer rests on some item of it, which is taken for pointed at a moment later, and closes a menu that another opened.
    await sleep(450);
  }

  /** Opens the window of the sharing of the document of the side that has the focus, by Share… in its menu in the list. */
  async shareWindow() {
    if (!(await this.exists('[data-projects-pane]'))) {
      await this.click('[data-projects-button]');
      await this.waitFor('[data-projects-pane] .row.project', 5000);
      await sleep(200);
    }
    const id = await this.exec(`return ${this.path}?.dataset.project ?? null`);
    const row = await this.exec(
      `return document.querySelector('[data-projects-pane] .row.project[data-row="p:' + arguments[0] + '"]') ?? document.querySelector('[data-projects-pane] .row.project[data-current]')`,
      id,
    );
    await this.rightClick(row);
    await this.waitFor('.menu');
    await sleep(150);
    await this.clickText('.menu [role^="menuitem"]', 'Share…');
  }

  /** Closes the menu that is open by Escape, given to the menu where the text took the cursor from it. */
  async closeMenu() {
    if (!(await this.exists('.menu'))) return;
    // A menu within a menu is closed by itself first.
    for (let open = 0; open < 3 && (await this.exists('.menu')); open++) {
      await this.exec(`[...document.querySelectorAll('.menu')].at(-1)?.focus()`);
      await this.press('Escape');
      await sleep(150);
    }
    await this.waitGone('.menu', 3000);
    await sleep(150);
  }

  /** Makes a new element under the one in view, from its menu, and leaves its name being written: the keys write it. */
  async newElementUnder() {
    await this.thisElement('Add child element');
    await sleep(300);
  }

  /**
   * Gives the document a part, an element of its own last under the element
   * in view and named as the part is: "Title block", "Abstract" … Made by
   * the menus, in the text or in the diagram: the element set as the part by
   * Set as in its menu.
   */
  async addPart(name) {
    await this.newElementUnder();
    await this.keys(name);
    await this.press('Enter');
    await sleep(400);
    await this.press('Escape');
    await sleep(300);
    await this.elementMenu(name, 'Set as');
    await sleep(250);
    await this.choosePart(name);
    await sleep(400);
  }

  /**
   * Chooses in the menu Set as, or Insert › Part, that is open, under the menu
   * it was opened from; a part that the document's type does not list is
   * looked for under More….
   */
  async choosePart(name) {
    const find = `const menus = document.querySelectorAll('.menu');
       return Array.from(menus[menus.length - 1].querySelectorAll('[role^="menuitem"]')).find((i) => i.querySelector('.label .truncate')?.textContent.trim() === arguments[0]) ?? null`;
    let item = await this.exec(find, name);
    if (!item) {
      const more = await this.exec(find, 'More…');
      if (more) {
        await this.click(more);
        await sleep(250);
        item = await this.exec(find, name);
      }
    }
    if (!item) throw new Error(`the menu does not offer ${name}`);
    await this.click(item);
  }

  /** What an element is set as, by what is ticked in its menu Set as; the menu is closed again. */
  async setAs(name) {
    await this.elementMenu(name, 'Set as');
    await sleep(250);
    const ticked = await this.exec(
      `const menus = document.querySelectorAll('.menu');
       return Array.from(menus[menus.length - 1].querySelectorAll('[role^="menuitem"]')).find((i) => i.querySelector('.check svg'))?.querySelector('.label .truncate')?.textContent.trim() ?? null`,
    );
    for (let n = 0; n < 3 && (await this.exists('.menu')); n++) await this.press('Escape');
    await sleep(150);
    return ticked;
  }

  /** Puts a part into the document from the text the cursor is in, by Insert › Part: it stands where such a part belongs beside that text. */
  async insertPart(name) {
    await this.insert('Part');
    await sleep(300);
    await this.choosePart(name);
    await sleep(500);
  }

  // ---- the document as a file: what is printed is read in what Export… makes ----

  /**
   * Makes a file of the document of the side that has the focus, as Export…
   * does once it has been told where: "docx", "odt", "latex", "markdown",
   * "pdf" … Gives what the making says of it: its `path`, in a folder of its own in
   * the folder of the data, and its `warnings`, what there is to remark.
   */
  async exportAs(target) {
    const folder = join(this.dataDir, 'exported');
    mkdirSync(folder, { recursive: true });
    const path = join(folder, `exported.${{ latex: 'tex', markdown: 'md' }[target] ?? target}`);
    return this.execAsync(`return await window.__glaukopisExport.to(arguments[0], arguments[1]);`, path, target);
  }

  /** The words of its pages, page by page, read in its PDF with poppler's `pdftotext`; or those of another PDF, by its path, as of all that follow here. */
  async pages(file) {
    const path = file ?? (await this.exportAs('pdf')).path;
    const read = execFileSync('pdftotext', ['-layout', path, '-'], { encoding: 'utf8', maxBuffer: 1 << 26 });
    return read.split('\f').slice(0, -1);
  }

  /** All that is printed as one text: the words of its pages as they are read, with one space between them and no lines. */
  async printed(file) {
    return (await this.pages(file)).join(' ').replace(/\s+/g, ' ').trim();
  }

  /** Every word on its pages in the order it is read, with the page it stands on, the first being 1, and its place there in points from the top left. */
  async wordsOnPages(file) {
    const path = file ?? (await this.exportAs('pdf')).path;
    const read = execFileSync('pdftotext', ['-bbox', path, '-'], { encoding: 'utf8', maxBuffer: 1 << 26 });
    return read.split('<page ').slice(1).flatMap((page, i) =>
      [...page.matchAll(/<word xMin="([^"]+)" yMin="([^"]+)" xMax="([^"]+)" yMax="([^"]+)">([^<]*)</g)].map(([, left, top, right, bottom, word]) => ({
        page: i + 1,
        word,
        left: Number(left),
        top: Number(top),
        right: Number(right),
        bottom: Number(bottom),
      })),
    );
  }

  /**
   * Its pages as poppler's `pdftohtml` reads them, each with its size in
   * points and its pieces: words that stand together on a line and look
   * alike, with their place, the size, the family and the colour of their
   * letters, and the links among them, where each leads: to the number of a
   * page or to an address.
   */
  async piecesOnPages(file) {
    const path = file ?? (await this.exportAs('pdf')).path;
    // As far as it goes.
    const zoom = 3;
    const read = execFileSync('pdftohtml', ['-xml', '-i', '-stdout', '-zoom', String(zoom), path], { encoding: 'utf8', maxBuffer: 1 << 28 });
    const plain = (words) =>
      words
        .replace(/<[^>]*>/g, '')
        .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&');
    const fonts = new Map(
      [...read.matchAll(/<fontspec id="(\d+)" size="([^"]+)" family="([^"]+)" color="([^"]+)"/g)].map(([, id, size, family, colour]) => [
        id,
        { size: Number(size) / zoom, family: family.replace(/^[A-Z]{6}\+/, ''), colour },
      ]),
    );
    return read.split(/<page /).slice(1).map((page) => ({
      width: Number(/width="([^"]+)"/.exec(page)[1]) / zoom,
      height: Number(/height="([^"]+)"/.exec(page)[1]) / zoom,
      pieces: [...page.matchAll(/<text top="([^"]+)" left="([^"]+)" width="([^"]+)" height="([^"]+)" font="(\d+)">(.*?)<\/text>/gs)].map(
        ([, top, left, width, height, font, words]) => ({
          words: plain(words),
          left: Number(left) / zoom,
          top: Number(top) / zoom,
          right: (Number(left) + Number(width)) / zoom,
          bottom: (Number(top) + Number(height)) / zoom,
          ...fonts.get(font),
          bold: /<b>/.test(words),
          italic: /<i>/.test(words),
          links: [...words.matchAll(/<a href="([^"]+)">(.*?)<\/a>/gs)].map(([, to, of]) => ({
            words: plain(of).trim(),
            to: /#(\d+)$/.test(to) && !/^https?:/.test(to) ? Number(/#(\d+)$/.exec(to)[1]) : plain(to),
          })),
        }),
      ),
    }));
  }

  /** Its pages drawn by poppler, two dots to a point. Each gives the colour of a place on it, in points from the top left, as "#rrggbb". */
  async coloursOnPages(file) {
    const path = file ?? (await this.exportAs('pdf')).path;
    const folder = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-pages-'));
    try {
      execFileSync('pdftoppm', ['-r', '144', path, join(folder, 'page')]);
      return readdirSync(folder).sort().map((name) => {
        const read = readFileSync(join(folder, name));
        const [head, width] = /^P6\s+(\d+)\s+\d+\s+255\s/.exec(read.subarray(0, 40).toString('latin1'));
        return (x, y) => {
          const at = head.length + 3 * (Math.round(y * 2) * Number(width) + Math.round(x * 2));
          return `#${read.subarray(at, at + 3).toString('hex')}`;
        };
      });
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }

  // ---- the document pane beside the sides ----

  /** The key of each tab of the document pane, which opens the pane at it. */
  static TAB_KEYS = { references: 'r', images: 'p', comments: 'm', found: 't', history: 'h', changes: 'e' };

  /** Opens the document pane at a tab ("references", "images", "comments", "found", "history", "changes"), where it is not shown. */
  async documentPane(tab = 'references') {
    const tabButton = `[data-document-pane] .side-tabs [data-kind="${tab}"]`;
    if (await this.exists(`${tabButton}[aria-selected="true"]`)) return;
    if (await this.exists(tabButton)) await this.click(tabButton);
    else await this.keys(['Control', 'Shift', App.TAB_KEYS[tab]]);
    await this.waitFor(`${tabButton}[aria-selected="true"]`, 5000);
    await sleep(200);
  }

  // ---- what you are writing: the Document type tab of Document properties ----

  /**
   * Has the types made for one journal, publisher or style guide offered in
   * the window, which they are not for now (`src/lib/document/publication-types.svelte.ts`):
   * for a script of what they do, once the window is there. A window loaded
   * again, and another window, has them no longer.
   */
  async offerPublicationTypes() {
    await this.exec(`window.__glaukopisPublicationTypes.offered = true;`);
  }

  /**
   * What the document of the element in view is, by the name of its
   * template: as the Document type tab marks it, opened for the asking and
   * closed again where it is not open.
   */
  async whatIs() {
    const chosen = `return document.querySelector('dialog[open] .chooser .template.chosen .name')?.textContent.trim() ?? null`;
    const open = await this.exec(chosen);
    if (open !== null) return open;
    if (await this.exists('dialog[open]')) return '';
    await this.openChooser();
    await this.waitFor('dialog[open] .chooser .template.chosen', 5000).catch(() => {});
    const named = (await this.exec(chosen)) ?? '';
    await this.closeChooser();
    return named;
  }

  /** Opens Document properties for the element in view at its Document type tab, where that is not open. */
  async openChooser() {
    if (!(await this.exists('dialog[open] .chooser'))) {
      if (!(await this.exists('dialog[open] .window nav'))) await this.openAbout();
      await this.documentSection('Document type');
      await this.waitFor('dialog[open] .chooser .templates', 5000);
      await sleep(200);
    }
  }

  /** The entry of the chooser named so, as a script finds it in the page: an expression. */
  chooserEntry(name) {
    return `Array.from(document.querySelectorAll('dialog[open] .chooser .template')).find((e) => e.querySelector('.name')?.textContent.trim() === ${JSON.stringify(name)})`;
  }

  /**
   * Chooses what the document is, by the name the chooser gives it, in the
   * Document type tab of Document properties (the second step is opened
   * where it is in there), waits until it is the one chosen, and closes the
   * window unless told not to. Says whether the chooser offered it.
   */
  async chooseWhat(name, { close = true } = {}) {
    await this.openChooser();
    const found = await this.exec(
      `const e = ${this.chooserEntry(name)};
       if (!e) return false;
       const step = e.closest('details');
       if (step && !step.open) step.open = true;
       e.scrollIntoView({ block: 'center' });
       return true;`,
    );
    if (!found) return false;
    await sleep(150);
    await this.click(await this.exec(`return ${this.chooserEntry(name)}.querySelector('.choose')`));
    await this.waitUntil(
      `return document.querySelector('dialog[open] .chooser .template.chosen .name')?.textContent.trim() === ${JSON.stringify(name)}`,
      8000,
      'the Document type tab to mark what the document is',
    );
    if (close) await this.closeChooser();
    return true;
  }

  /** Closes Document properties from its Document type tab, which writes as it is chosen: its details are left as they were. */
  async closeChooser() {
    await this.clickText('dialog[open] footer button', 'Cancel');
    await this.waitGone('dialog[open] .chooser', 5000);
    await sleep(150);
  }

  // ---- the reference style: the tab of its own in Document properties ----

  /**
   * The reference style the element in view says itself, by its id, as the
   * list of the Reference style tab holds it: empty where it says none, and
   * that of the type or of an element over it holds. The tab is opened for
   * the asking and closed again where it is not open.
   */
  async styleChosen() {
    const open = await this.exists('dialog[open] select[data-style]');
    if (!open) await this.openAbout('Reference style');
    const id = await this.exec(`return document.querySelector('dialog[open] select[data-style]')?.value ?? null`);
    if (!open) await this.closeAbout();
    return id;
  }

  /**
   * Chooses a reference style in that tab by its id, as one in the list is
   * chosen, or none of the element's own by an empty one, and closes the
   * window unless told not to. Says whether the list had it.
   */
  async chooseStyle(id, { close = true } = {}) {
    if (!(await this.exists('dialog[open] select[data-style]'))) await this.openAbout('Reference style');
    const offered = await this.exec(
      `const s = document.querySelector('dialog[open] select[data-style]');
       if (!Array.from(s.options).some((o) => o.value === arguments[0])) return false;
       s.value = arguments[0];
       s.dispatchEvent(new Event('change', { bubbles: true }));
       return true;`,
      id,
    );
    await sleep(300);
    if (close) await this.closeAbout();
    return offered;
  }

  // ---- Document properties: the details, the type, the reference style, the language and the checklist of an element's document ----

  /** Opens the properties of what the element in view is typeset from by Ctrl+Shift+D, at a part of the window named as it names it. */
  async openAbout(section) {
    await this.keys(['Control', 'Shift', 'd']);
    await this.waitFor('dialog[open] .window nav', 5000);
    await sleep(200);
    if (section) await this.documentSection(section);
  }

  /** Turns to a part of Document properties: "Details", "Document type", "Numbering", "Reference style", "Language", "Checklist". */
  async documentSection(section) {
    await this.clickText('dialog[open] .window nav button', section);
    await this.waitForText('dialog[open] .window .settings h3', section, 3000);
    await sleep(150);
  }

  /**
   * Chooses in a chooser of Document properties, found by the words of its
   * label ("Language of the text"), the value given: written as it is
   * chosen. Says whether the chooser offered it.
   */
  async documentChoose(label, value) {
    return this.exec(
      `const row = Array.from(document.querySelectorAll('dialog[open] .window label.row'))
         .find((r) => r.querySelector('.what')?.firstChild?.textContent.trim() === arguments[0]);
       const s = row?.querySelector('select');
       if (!s) throw new Error('no chooser labelled ' + arguments[0]);
       const offered = Array.from(s.options).some((o) => o.value === arguments[1]);
       if (!offered) {
         const o = document.createElement('option');
         o.value = arguments[1];
         o.textContent = arguments[1];
         s.append(o);
       }
       s.value = arguments[1];
       s.dispatchEvent(new Event('change', { bubbles: true }));
       return offered;`,
      label,
      value,
    );
  }

  /** What a chooser of Document properties holds, found as `documentChoose` finds it. */
  async documentChosen(label) {
    return this.exec(
      `const row = Array.from(document.querySelectorAll('dialog[open] .window label.row'))
         .find((r) => r.querySelector('.what')?.firstChild?.textContent.trim() === arguments[0]);
       return row?.querySelector('select')?.value ?? null;`,
      label,
    );
  }

  /** Closes Document properties: saved, which writes the details, or left. */
  async closeAbout(save = false) {
    await this.clickText('dialog[open] footer button', save ? 'Save' : 'Cancel');
    await this.waitGone('dialog[open] .window nav', 5000);
    await sleep(150);
  }

  /** What went wrong in the page. That a size is told in the next frame is said as an error by the browser, and is none. */
  async pageErrors() {
    const all = (await this.exec(`return (window.__glaukopisErrors || []).slice();`)).filter((m) => !m.includes('ResizeObserver loop'));
    const counts = new Map();
    for (const m of all) counts.set(m, (counts.get(m) ?? 0) + 1);
    return [...counts].map(([m, n]) => (n > 1 ? `${m} (×${n})` : m));
  }

  async installErrorHook() {
    await this.exec(`
      if (!window.__glaukopisErrors) {
        window.__glaukopisErrors = [];
        const push = (m) => window.__glaukopisErrors.push(String(m).slice(0, 600));
        window.addEventListener('error', (e) => push('error: ' + e.message + ' @' + e.filename + ':' + e.lineno));
        window.addEventListener('unhandledrejection', (e) =>
          push('rejection: ' + ((e.reason && (e.reason.message || JSON.stringify(e.reason))) || e.reason)));
        const original = console.error;
        console.error = function (...a) {
          push('console.error: ' + a.map((x) => (x && x.message) || (typeof x === 'object' ? JSON.stringify(x) : String(x))).join(' '));
          original.apply(console, a);
        };
      }`);
  }

  /** The handles of the windows of the application, as the driver sees them. */
  windows() {
    return this.cmd('GET', '/window/handles');
  }

  /** The handle of the window the driver works in now. */
  currentWindow() {
    return this.cmd('GET', '/window');
  }

  /** Works in another window from here on: every method reaches that window, until switched again. */
  switchTo(handle) {
    return this.cmd('POST', '/window', { handle });
  }

  /** Waits until there are `count` windows, and gives their handles. */
  async waitForWindows(count, ms = 10000) {
    const until = Date.now() + ms;
    let handles = await this.windows();
    while (handles.length !== count && Date.now() < until) {
      await sleep(200);
      handles = await this.windows();
    }
    if (handles.length !== count) throw new Error(`${handles.length} windows, not ${count}`);
    return handles;
  }

  /** The processes of the application the driver started: the driver's children. */
  appPids() {
    const pids = [];
    const pid = this.driver?.pid;
    if (!pid) return pids;
    try {
      for (const task of readdirSync(`/proc/${pid}/task`)) {
        const children = readFileSync(`/proc/${pid}/task/${task}/children`, 'utf8');
        pids.push(...children.split(' ').filter(Boolean).map(Number));
      }
    } catch {
      // The driver is gone.
    }
    return pids;
  }

  /**
   * What each process of the application holds now: the driver's children
   * and all that descend from them, each with its name (the task, for a
   * child of `glaukopis-isolated`, as `typeset-serve`) and its RSS, PSS and
   * anonymous memory in kilobytes, as `/proc/<pid>/smaps_rollup` has them.
   * A process gone between the listing and the reading is passed over.
   * Linux only. `[{ pid, name, rss, pss, anonymous }]`, the first first.
   */
  memory() {
    const children = (pid) => {
      const found = [];
      try {
        for (const task of readdirSync(`/proc/${pid}/task`)) {
          const listed = readFileSync(`/proc/${pid}/task/${task}/children`, 'utf8');
          found.push(...listed.split(' ').filter(Boolean).map(Number));
        }
      } catch {
        // Gone.
      }
      return found;
    };
    const all = [];
    const waiting = this.appPids();
    while (waiting.length) {
      const pid = waiting.shift();
      if (all.includes(pid)) continue;
      all.push(pid);
      waiting.push(...children(pid));
    }
    const out = [];
    for (const pid of all) {
      try {
        let name = readFileSync(`/proc/${pid}/comm`, 'utf8').trim();
        const args = readFileSync(`/proc/${pid}/cmdline`, 'utf8').split('\0');
        const flag = args.indexOf('--glaukopis-isolated');
        if (flag >= 0 && args[flag + 1]) name = args[flag + 1];
        const rollup = readFileSync(`/proc/${pid}/smaps_rollup`, 'utf8');
        const kb = (field) => Number(new RegExp(`^${field}:\\s+(\\d+) kB`, 'm').exec(rollup)?.[1] ?? 0);
        out.push({ pid, name, rss: kb('Rss'), pss: kb('Pss'), anonymous: kb('Anonymous') });
      } catch {
        // Gone between the listing and the reading.
      }
    }
    return out;
  }

  /**
   * Closes the window as the user does, through its close request, so that
   * what is done before it closes is done (the documents saved, the settings
   * written with the place and the window's size), waits until the
   * application has ended, and then ends the rest as `close` does. `close`
   * alone ends the driver, which takes the application with it without
   * asking the window.
   */
  async quit(ms = 30000) {
    const pids = this.appPids();
    await this.exec(
      `window.__TAURI_INTERNALS__.invoke('plugin:window|close', { label: 'main' }).catch(() => {}); return null;`,
    ).catch(() => {});
    const until = Date.now() + ms;
    let ended = false;
    while (Date.now() < until) {
      // Where its processes are not known, the page that no longer answers says it.
      const gone = pids.length
        ? !pids.some(alive)
        : await Promise.race([this.exec('return 1').then(() => false, () => true), sleep(1000).then(() => false)]);
      if (gone) {
        ended = true;
        break;
      }
      await sleep(150);
    }
    this.session = null;
    await this.close();
    if (!ended) throw new Error(`the application did not end within ${ms} ms of its window being closed`);
  }

  async close() {
    try {
      if (this.session) await this.raw('DELETE', `/session/${this.session}`);
    } catch {}
    this.driver?.kill('SIGTERM');
    this.xvfb?.kill('SIGTERM');
    this.bus?.kill('SIGTERM');
    await sleep(200);
    if (this.dataDir) {
      rmSync(`${this.dataDir}-bus`, { force: true });
      rmSync(`${this.dataDir}-bus.conf`, { force: true });
    }
    if (this.ownsData && this.dataDir && !process.env.GLAUKOPIS_E2E_KEEP) {
      rmSync(this.dataDir, { recursive: true, force: true });
      rmSync(this.configDir, { recursive: true, force: true });
    }
  }
}

export { sleep };
