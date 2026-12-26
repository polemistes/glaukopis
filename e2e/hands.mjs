// Hands and eyes for one who tries the program as a person does: it is opened once and
// stays open, and each call makes one movement in it and comes back. What is seen is an
// image of the window; what is done is done with the pointer and the keys. The display is
// one of its own, and never that of the computer.
//
//     node e2e/hands.mjs open <name> [width height]      opens it with an empty library of its own, or that of the name
//     node e2e/hands.mjs <name> look [file.png]          an image of the window, and says where it is
//     node e2e/hands.mjs <name> press x y [count] [Shift|Control|Alt …]
//     node e2e/hands.mjs <name> menu x y                 a press with the other button
//     node e2e/hands.mjs <name> move x y                 lets the pointer rest there
//     node e2e/hands.mjs <name> drag x y x2 y2 [Shift|Control|Alt …]
//     node e2e/hands.mjs <name> wheel x y dy             turns the wheel, down where dy is over nought (needs xdotool)
//     node e2e/hands.mjs <name> write "words"            as if they were typed
//     node e2e/hands.mjs <name> key Control+b [key …]    one key with those held, and then the next
//     node e2e/hands.mjs <name> paste file.txt           what is in the file is put on the clipboard, and Ctrl+V pressed
//     node e2e/hands.mjs <name> drop file x y            a file dragged in from outside, let go there
//     node e2e/hands.mjs <name> file path                the next window of the system that asks for a file, to open or to save, gets this
//     node e2e/hands.mjs <name> close                    closes it; its library stays for the next time
//
// `look` after each movement: a person does. All stands in e2e/output/trials/<name>/.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createConnection, createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { App, Key, outputDir, sleep } from './harness.mjs';

const here = fileURLToPath(import.meta.url);
const [first, second, ...rest] = process.argv.slice(2);
const folderOf = (name) => join(outputDir, 'trials', name);
// The name of a socket may not be long.
const doorOf = (name) => join(tmpdir(), `glaukopis-hands-${name}.sock`);

/** Asks the program that is open for a movement, and says what came of it. */
const ask = (name, words) =>
  new Promise((done, fail) => {
    const door = createConnection(doorOf(name));
    let said = '';
    door.on('connect', () => door.write(`${JSON.stringify({ words, from: process.cwd() })}\n`));
    door.on('data', (d) => (said += d));
    door.on('end', () => done(said.trim()));
    door.on('error', () => fail(new Error(`${name} is not open: node e2e/hands.mjs open ${name}`)));
  });

if (first === 'serve') await serve(second, rest);
else if (first === 'open') {
  if (!second || !/^[a-z0-9-]+$/.test(second)) throw new Error('a name of small letters, figures and hyphens');
  if (existsSync(doorOf(second)) && (await ask(second, ['there?']).catch(() => null))) console.log(`${second} is open already`);
  else {
    rmSync(doorOf(second), { force: true });
    mkdirSync(folderOf(second), { recursive: true });
    const log = openSync(join(folderOf(second), 'program.log'), 'a');
    spawn(process.execPath, [here, 'serve', second, ...rest], { detached: true, stdio: ['ignore', log, log] }).unref();
    for (let i = 0; i < 300 && !existsSync(doorOf(second)); i++) await sleep(100);
    if (!existsSync(doorOf(second))) throw new Error(`it did not open: see ${join(folderOf(second), 'program.log')}`);
    console.log(await ask(second, ['look']));
  }
} else if (!first || !second) {
  console.log(readFileSync(here, 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'));
} else console.log(await ask(first, [second, ...rest]));

async function serve(name, [width = '1440', height = '900']) {
  const folder = folderOf(name);
  const dataDir = join(folder, 'library');
  mkdirSync(dataDir, { recursive: true });
  // Its settings are as the program makes them, and not as the scripts have them.
  const settings = join(dataDir, 'settings.json');
  if (!existsSync(settings)) writeFileSync(settings, '{}');
  const app = await App.launch({ width: Number(width), height: Number(height), dataDir, keepData: true, newProjectView: null });
  await app.installErrorHook();
  await sleep(800);
  let looked = 0;
  let clipboard = null;

  const held = (words) => words.map((w) => Key[w] ?? Key[{ Ctrl: 'Control' }[w]] ?? w);
  const pointer = (actions) =>
    app.cmd('POST', '/actions', { actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions }] });
  /** Does something with keys held down. */
  const holding = async (keys, does) => {
    const act = (type) => app.cmd('POST', '/actions', { actions: [{ type: 'key', id: 'held', actions: keys.map((value) => ({ type, value })) }] });
    if (keys.length) await act('keyDown');
    try {
      await does();
    } finally {
      if (keys.length) await act('keyUp');
    }
  };
  const to = (x, y, duration = 60) => ({ type: 'pointerMove', origin: 'viewport', x: Math.round(Number(x)), y: Math.round(Number(y)), duration });
  const down = (button = 0) => ({ type: 'pointerDown', button });
  const up = (button = 0) => ({ type: 'pointerUp', button });

  /**
   * The windows of the system that ask for a file are answered here, and never opened: one that stood open would not
   * be seen in an image of the page, and would keep the page from hearing that a field was left. Where no file was
   * given beforehand, none is chosen.
   */
  const answering = () =>
    app.exec(
      `if (window.__glaukopisHands) return;
       const asked = window.fetch;
       window.__glaukopisHands = { next: null, unanswered: false };
       window.fetch = (address, options) => {
         const of = window.__glaukopisHands;
         const [, what] = /plugin:dialog\\|(open|save)$/.exec(decodeURIComponent(String(address?.url ?? address))) ?? [];
         if (!what) return asked.call(window, address, options);
         const path = of.next;
         of.next = null;
         of.unanswered = !path;
         const many = path && what === 'open' && /"multiple":true/.test(typeof options?.body === 'string' ? options.body : new TextDecoder().decode(options?.body ?? new Uint8Array()));
         return Promise.resolve(new Response(JSON.stringify(many ? [path] : path), { headers: { 'Tauri-Response': 'ok', 'Content-Type': 'application/json' } }));
       };`,
    );
  /** What the one who makes the movements must know, and cannot see in an image of the page. */
  const unseen = async () => {
    const [unanswered, focused] = await app.exec(
      'const of = window.__glaukopisHands; const was = !!of?.unanswered; if (of) of.unanswered = false; return [was, document.hasFocus()];',
    );
    return [
      unanswered && 'the program asked for a file, and was told that none was chosen: give it with `file <path>` before the movement that asks',
      !focused && 'the window has lost the focus, and what is typed may not be used: another window of the system may stand open. Close and open',
    ].filter(Boolean);
  };

  const does = {
    'there?': async () => 'yes',
    async look([file], from) {
      const data = await app.cmd('GET', '/screenshot');
      const path = file ? resolve(from, file) : join(folder, 'looks', `${String(++looked).padStart(4, '0')}.png`);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, Buffer.from(data, 'base64'));
      const errors = await app.pageErrors();
      return path + (errors.length ? `\nthe program tells of an error: ${errors.join(' ‖ ')}` : '');
    },
    async press([x, y, ...more]) {
      const count = /^\d$/.test(more[0] ?? '') ? Number(more.shift()) : 1;
      await holding(held(more), () =>
        pointer([to(x, y), ...Array.from({ length: count }, () => [down(), up(), { type: 'pause', duration: 50 }]).flat()]),
      );
    },
    // Told to the page and not made with the pointer: WebKit's driver goes on
    // holding the other button after a menu, and then no press begins anything.
    async menu([x, y]) {
      await pointer([to(x, y)]);
      await app.exec(
        `const [x, y] = [Number(arguments[0]), Number(arguments[1])];
         const under = document.elementFromPoint(x, y);
         const told = (Kind, type, buttons) =>
           under?.dispatchEvent(new Kind(type, { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, view: window, button: 2, buttons, pointerType: 'mouse', isPrimary: true }));
         told(PointerEvent, 'pointerdown', 2);
         told(MouseEvent, 'mousedown', 2);
         told(MouseEvent, 'contextmenu', 2);
         told(PointerEvent, 'pointerup', 0);
         told(MouseEvent, 'mouseup', 0);`,
        x,
        y,
      );
    },
    move: ([x, y]) => pointer([to(x, y, 150)]),
    async drag([x, y, x2, y2, ...more]) {
      const [a, b, c, d] = [x, y, x2, y2].map(Number);
      const way = Array.from({ length: 8 }, (_, i) => to(a + ((c - a) * (i + 1)) / 8, b + ((d - b) * (i + 1)) / 8, 40));
      await holding(held(more), () => pointer([to(a, b), down(), { type: 'pause', duration: 80 }, ...way, { type: 'pause', duration: 250 }, up()]));
    },
    // A true wheel, turned on the display that the harness made for the program: after one that the driver turns, WebKit
    // goes on as if one were still scrolling, and what became shorter stands above what is seen. A step is some 90 points.
    async wheel([x, y, dy]) {
      if (!app.display) throw new Error('the program has no display of its own');
      const off = await app.exec('return { x: window.screenX, y: window.screenY + (window.outerHeight - window.innerHeight) }');
      const steps = Math.max(1, Math.round(Math.abs(Number(dy)) / 90));
      execFileSync(
        'xdotool',
        ['mousemove', Math.round(off.x + Number(x)), Math.round(off.y + Number(y)), 'click', '--repeat', steps, '--delay', 25, Number(dy) < 0 ? 4 : 5].map(String),
        { env: { ...process.env, DISPLAY: app.display, WAYLAND_DISPLAY: '' } },
      );
      await sleep(300);
    },
    write: ([words]) => app.keys(words.replaceAll('\n', Key.Enter)),
    async key(all) {
      for (const one of all) {
        await app.keys(held(one.split('+').filter(Boolean)));
        await sleep(60);
      }
    },
    async paste([file], from) {
      clipboard?.kill('SIGTERM');
      // Held by a program of its own on the same display, as another window would hold it.
      const holds = `import sys, gi\ngi.require_version('Gtk', '3.0')\nfrom gi.repository import Gtk, Gdk\nc = Gtk.Clipboard.get(Gdk.SELECTION_CLIPBOARD)\nc.set_text(open(sys.argv[1], encoding='utf-8').read(), -1)\nprint('held', flush=True)\nGtk.main()\n`;
      clipboard = spawn('python3', ['-c', holds, resolve(from, file)], {
        env: { ...process.env, DISPLAY: app.display, GDK_BACKEND: 'x11', WAYLAND_DISPLAY: '', DBUS_SESSION_BUS_ADDRESS: app.busAddress, NO_AT_BRIDGE: '1' },
        stdio: ['ignore', 'pipe', 'ignore'],
      });
      await new Promise((ok) => clipboard.stdout.once('data', ok));
      await app.keys(held(['Control', 'v']));
      await sleep(600);
    },
    drop: ([file, x, y], from) =>
      app.execAsync(
        `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
         const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
         await emit('tauri://drag-enter', { paths: [arguments[0]], position });
         await emit('tauri://drag-over', { position });
         await emit('tauri://drag-drop', { paths: [arguments[0]], position });`,
        resolve(from, file),
        Number(x),
        Number(y),
      ),
    async file([path], from) {
      await answering();
      await app.exec('window.__glaukopisHands.next = arguments[0];', resolve(from, path));
      return 'the next window that asks for a file gets it';
    },
    async close() {
      clipboard?.kill('SIGTERM');
      door.close();
      rmSync(doorOf(name), { force: true });
      setTimeout(async () => {
        await app.close();
        process.exit(0);
      }, 50);
      return 'closed';
    },
  };

  const door = createServer((asked) => {
    let said = '';
    asked.on('data', async (d) => {
      said += d;
      if (!said.includes('\n')) return;
      const { words, from } = JSON.parse(said);
      said = '';
      const [what, ...of] = words;
      try {
        if (what !== 'close') await answering();
        if (!does[what]) throw new Error(`there is no ${what}: see the top of e2e/hands.mjs`);
        const came = await does[what](of, from);
        // What moved the pointer remembers what was done before, and after the wheel draws nothing more: it is let go of.
        await app.cmd('DELETE', '/actions').catch(() => {});
        if (what !== 'look' && what !== 'close') await sleep(250);
        const more = what === 'close' ? [] : await unseen();
        asked.end(`${[typeof came === 'string' ? came : 'done', ...more].join('\n')}\n`);
      } catch (error) {
        asked.end(`could not: ${error.message}\n`);
      }
    });
  });
  door.listen(doorOf(name));
  console.log(`${name} is open`);
}
