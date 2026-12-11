// A small WebDriver client for driving the real application off-screen.
//
// The application runs under Xvfb (a virtual X display), so nothing appears on
// the desktop and no input reaches other windows. WebKitWebDriver, which ships
// with WebKitGTK, drives the webview from inside.
//
// Usage: see e2e/run.mjs.

import { spawn } from 'node:child_process';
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
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const here = dirname(fileURLToPath(import.meta.url));
export const root = resolve(here, '..');

/** Whether Help is offered in the window: the switch of `src/lib/help/help-ui.svelte.ts`, read from the source, for the scripts that count the places of the row. */
export const helpOffered = /HELP_OFFERED: boolean = true/.test(
  readFileSync(join(root, 'src/lib/help/help-ui.svelte.ts'), 'utf8'),
);
export const outputDir = join(here, 'output');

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

export class App {
  /**
   * @param {{ binary?: string, dataDir?: string, width?: number, height?: number, env?: Record<string,string>, keepData?: boolean, args?: string[], sessionBus?: boolean, onDisplay?: (display: string) => unknown, place?: boolean }} options
   *
   * `args` are given to the program, as `--snippet` for the window of a snippet (record 0109).
   * `sessionBus: true` starts a session bus of the run's own at the address the program is given.
   * `onDisplay(display)` is awaited once the X display is there, before the program starts.
   * `place: false` leaves the first window where the program put it, at the size it gave it.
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
    // data is stands (ADR 0084): a folder of the run beside the data, so that
    // no script reads or writes the one of the computer it runs on.
    app.configDir = `${app.dataDir}-config`;
    mkdirSync(app.configDir, { recursive: true });
    // The scripts were written when a new document opened on its text: so it
    // does for them, where the settings say nothing yet. `newProjectView:
    // null` leaves the settings as the application makes them.
    // And when the favourites stood unfolded in the list at the start: so
    // they do, unless `unfolded: false` leaves them folded, as the
    // application starts with them.
    const settingsFile = join(app.dataDir, 'settings.json');
    const view = options.newProjectView === undefined ? 'text' : options.newProjectView;
    const first = {
      ...(view ? { newProjectView: view } : {}),
      ...(options.unfolded === false ? {} : { favouritesUnfolded: true }),
    };
    if (Object.keys(first).length && !existsSync(settingsFile))
      writeFileSync(settingsFile, JSON.stringify(first));
    const width = options.width ?? 1360;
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
   * there as documents (docs/plans/the-inbox-and-surfaces.md, stage 4).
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

  /** To the start screen, where no document is open (record 0063): the document open is let go. */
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
  // ---- the path over a side (record 0063): the crumbs ----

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

  // ---- a side's bar (record 0064): the views, the menus of kinds and marks, Insert ----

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

  /** Which view the side that has the focus shows, as its bar says: "diagram", "text" or "timeline". */
  async viewShown() {
    return this.exec(`return ${this.bar}?.querySelector('[role="radio"][aria-checked="true"]')?.dataset.view ?? null`);
  }

  /** Opens a menu of the bar of the side that has the focus, by its button (`data-insert`, `data-marks` …), and chooses in it. */
  async barMenu(button, item) {
    await this.click(await this.exec(`return ${this.bar}?.querySelector('[${button}]') ?? null`));
    await this.waitFor('.menu');
    await sleep(150);
    if (item) await this.clickText('.menu [role="menuitem"]', item);
  }

  /** Chooses in Insert: "Citation", "Note", "Comment", "Image", "Table…", "Inline number…" … */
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

  /**
   * Opens the menu of the element in view, by a right click on its name, the
   * last crumb of the path, which the text does not show over its text
   * (record 0181); else on its node in the diagram; and chooses in it where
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
    if (item) await this.clickText('.menu [role="menuitem"]', item);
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
    if (item) await this.clickText('.menu [role="menuitem"]', item);
  }

  /** Opens Line numbering from here, by its item in the right-click menu of the text where the cursor is. */
  async lineNumberingFromHere() {
    await this.textMenuAtCursor();
    await this.clickText('.menu [role="menuitem"]', 'Line numbering from here…');
  }

  /** Opens Numbering of this line, by its item in the right-click menu of the text where the cursor is. */
  async numberingOfThisLine() {
    await this.textMenuAtCursor();
    await this.clickText('.menu [role="menuitem"]', 'Numbering of this line…');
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
       const drawn = (n) => !!n.parentElement?.closest('.run-line, .line-number, .line-margin, .linemark');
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
    await sleep(150);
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
    await this.clickText('.menu [role="menuitem"]', 'Share…');
  }

  /** Closes the menu that is open by Escape, given to the menu where the text took the cursor from it. */
  async closeMenu() {
    if (!(await this.exists('.menu'))) return;
    await this.exec(`document.querySelector('.menu')?.focus()`);
    await this.press('Escape');
    await this.waitGone('.menu', 3000);
    await sleep(150);
  }

  /** Makes a new element under the one in view, from its menu, and leaves its name being written: the keys write it. */
  async newElementUnder() {
    await this.thisElement('Add child element');
    await sleep(300);
  }

  // ---- the panes beside the sides: the typesetting pane and the document pane (record 0064) ----

  /**
   * Presses the Typesetting button of the active side: in its bar where it
   * has one, else by its key. It opens the pane for that side, turns the pane
   * to it, or closes it. Says whether the pane is open after.
   */
  async typeset() {
    const button = await this.exec(
      `const side = document.querySelector('[data-side-key].focused') ?? document.querySelector('[data-side-key]');
       return side?.querySelector('[data-typeset]') ?? null;`,
    );
    if (button) await this.click(button);
    else await this.keys(['Control', 't']);
    await sleep(400);
    return this.exists('.side.typesetting .preview');
  }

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
   * What the document of the element in view is, by the name of its
   * template: as the Document type tab marks it where that is open, else as
   * the Look column names it where that is open, else as the tab marks it,
   * opened for the asking and closed again.
   */
  async whatIs() {
    const chosen = `return document.querySelector('dialog[open] .chooser .template.chosen .name')?.textContent.trim() ?? null`;
    const open = await this.exec(chosen);
    if (open !== null) return open;
    const look = await this.exec(`return document.querySelector('.side .look .whole .type-line .name')?.textContent.trim() ?? null`);
    if (look !== null) return look;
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

  // ---- Document properties: the details, the type, the language and the checklist of an element's document ----

  /** Opens Document properties for the element in view by Ctrl+Shift+D, at a part of the window named as it names it. */
  async openAbout(section) {
    await this.keys(['Control', 'Shift', 'd']);
    await this.waitForText('dialog[open] h2', 'Document properties', 5000);
    await sleep(200);
    if (section) await this.documentSection(section);
  }

  /** Turns to a part of Document properties: "Details", "Document type", "Language", "Checklist". */
  async documentSection(section) {
    await this.clickText('dialog[open] .window nav button', section);
    await this.waitForText('dialog[open] .window .settings h3', section, 3000);
    await sleep(150);
  }

  /**
   * Chooses in a chooser of Document properties, found by the words of its
   * label ("Layout", "Reference style", "Language of the text"), the value
   * given: written as it is chosen. Says whether the chooser offered it.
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

  // ---- the look of a document, the Look column of the typesetting pane (ADR 0042, 0064) ----

  /**
   * Opens the Look column of the typesetting pane by Ctrl+Shift+A, which
   * opens the pane for the active side where it is closed, and goes to a
   * part named as its chips name it.
   */
  async openLook(section) {
    if (!(await this.exists('.side .look'))) await this.keys(['Control', 'Shift', 'a']);
    await this.waitFor('.side .look', 5000);
    await this.waitFor('.side .look .chips, .side .look .finds', 15000);
    await sleep(200);
    if (section) await this.lookSection(section);
  }

  /**
   * Goes to a part of the look by its chip: "Page", "Type", "Paragraphs",
   * "Notes and citations", "Document type"… Every part is on the panel at once;
   * the rows are looked for in this part first after it (see `lookRow`).
   */
  async lookSection(section) {
    await this.exec(`const q = document.querySelector('.side .look .search input'); if (q.value) { q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); }`);
    await this.waitFor('.side .look .chips', 3000);
    // A part of what the document does not have is shown by Show everything (record 0140).
    const chipped = `return Array.from(document.querySelectorAll('.side .look .chips button')).some((b) => b.textContent.trim() === arguments[0])`;
    if (!(await this.exec(chipped, section))) {
      await this.lookEverything(true);
      await this.waitUntil(chipped.replace('arguments[0]', JSON.stringify(section)), 3000, `the chip ${section}`);
    }
    await this.clickText('.side .look .chips button', section);
    this.lookPart = await this.exec(
      `return Array.from(document.querySelectorAll('.side .look .chips button')).find((b) => b.textContent.trim() === arguments[0])?.dataset.section ?? null`,
      section,
    );
    // Until the part stands at the top of the panel, under the chips; pressed
    // once more where the panel had not begun to move, as a hand would.
    const there = `const f = document.querySelector('.side .look .through');
       const p = f?.querySelector('.part[data-part="${this.lookPart}"]');
       if (!f || !p) return false;
       const d = p.getBoundingClientRect().top - f.getBoundingClientRect().top - f.querySelector('.chips').offsetHeight;
       return Math.abs(d) < 40 || f.scrollTop + f.clientHeight >= f.scrollHeight - 2;`;
    const arrived = await this.waitUntil(there, 4000, 'the part to be brought into view').then(() => true, () => false);
    if (!arrived) {
      await this.clickText('.side .look .chips button', section);
      await this.waitUntil(there, 6000, 'the part to be brought into view').catch(() => {});
    }
    await sleep(150);
  }

  /** Ticks or unticks Show everything at the foot of the look (record 0140). */
  async lookEverything(on) {
    await this.exec(
      `const box = document.querySelector('.side .look [data-everything]');
       if (!box) throw new Error('no Show everything in the look');
       if (box.checked !== arguments[0]) box.click();`,
      on,
    );
    await sleep(150);
  }

  /** The parts of the look shown, by the names of their chips' sections. */
  async lookParts() {
    return this.exec(`return Array.from(document.querySelectorAll('.side .look .chips button')).map((b) => b.dataset.section)`);
  }

  /**
   * A row of the look, found by the words of its label, as a script finds it
   * in the page: an expression. In the part last gone to first, then
   * anywhere in the panel: the first rows, the parts and what is found.
   */
  lookRow(label) {
    const named = `(r) => r.querySelector('.what')?.firstChild?.textContent.trim() === ${JSON.stringify(label)}`;
    const scoped = this.lookPart
      ? `Array.from(document.querySelectorAll('.side .look .part[data-part="${this.lookPart}"] .row')).find(${named}) ?? `
      : '';
    return `(${scoped}Array.from(document.querySelectorAll('.side .look .row')).find(${named}))`;
  }

  /** Chooses in a chooser of the look, found by the words of its label, the value given. Says whether it was offered. */
  async lookChoose(label, value) {
    return this.exec(
      `const row = ${this.lookRow(label)};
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

  /** What a chooser of the look holds. */
  async lookChosen(label) {
    return this.exec(`return ${this.lookRow(label)}?.querySelector('select')?.value ?? null`);
  }

  /** Writes into the field of a row of the look, in place of what it holds, as typing does. */
  async lookWrite(label, value) {
    await this.exec(
      `const i = ${this.lookRow(label)}?.querySelector('input, textarea');
       if (!i) throw new Error('no field labelled ' + arguments[0]);
       if (i.type === 'checkbox') { if (i.checked !== arguments[1]) i.click(); return; }
       i.value = arguments[1];
       i.dispatchEvent(new Event('input', { bubbles: true }));
       i.dispatchEvent(new Event('change', { bubbles: true }));`,
      label,
      value,
    );
  }

  /**
   * The top of the look: what the document is, how many changes it has over
   * its type, and that line in words ("2 changes here"); and
   * whether a type is being edited there.
   */
  async lookTop() {
    return this.exec(
      `const w = document.querySelector('.side .look .whole');
       return { what: w?.querySelector('.type-line .name')?.textContent.trim() ?? '',
                line: w?.querySelector('.state-line .count')?.textContent.replace(/\\s+/g, ' ').trim() ?? '',
                changes: Number(w?.querySelector('.state-line')?.dataset.changes ?? 0),
                editing: document.querySelector('.side .look [data-editing] span')?.textContent.trim() ?? '' };`,
    );
  }

  /**
   * Adds a part to the document of the look, as the writer does (record
   * 0182): opens Look at Parts, presses Add a part and chooses the kind
   * named in its list, which has every part. The element stands last under
   * the element in view of Look.
   */
  async addPart(name) {
    await this.openLook('Parts');
    const place = `Array.from(document.querySelectorAll('.side .look .place')).find((p) => p.querySelector('.place-head strong')?.textContent.trim() === ${JSON.stringify(name)})`;
    const before = await this.exec(`return ${place}?.querySelectorAll('.element').length ?? 0`);
    await this.click('.side .look [data-add-part]');
    await this.waitFor('[role="menu"] [role="menuitem"]', 3000);
    const item = await this.exec(
      `return Array.from(document.querySelectorAll('[role="menu"] [role="menuitem"]')).find((i) => i.querySelector('.label .truncate')?.textContent.trim() === arguments[0]) ?? null`,
      name,
    );
    if (!item) throw new Error(`Add a part does not offer ${name}`);
    await this.click(item);
    await this.waitUntil(`return (${place}?.querySelectorAll('.element').length ?? 0) > ${before}`, 5000, `the part ${name} to be added`);
    await sleep(200);
  }

  async pageErrors() {
    const all = await this.exec(`return (window.__glaukopisErrors || []).slice();`);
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

  /** The handles of the windows of the application, as the driver sees them (record 0085). */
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
