// A file of the store taken out of Glaukopis from wherever it is seen: two
// images drawn in the page's canvas, a PNG and a JPEG, taken into Files. The
// menu of one selected in the list of Files offers Open in another program,
// Copy and Show in the file manager; Copy puts it on the clipboard, as
// another program on the same display reads it (Python's GTK): as files
// (text/uri-list and GNOME's copied files, with the file under its own
// name) and as a picture of its size, in its own kind and as PNG; the
// application's own paste reads it as one picture, by its file, and not
// twice. The JPEG selected: the right button on its picture in the pane
// gives the same three, from the window, and Copy puts it on the clipboard
// as JPEG with PNG beside it. Both selected: Copy these 2 puts both files
// and no picture. Nothing is opened in another program and no folder is
// shown: that would reach past the virtual display. No errors in the page.
// Screenshots in e2e/output/files-outward-<n>-<what>.png.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** Waits, at most `ms`, until `probe` gives what `ok` takes; gives the last it gave. */
async function until(probe, ok, ms = 6000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(200);
    got = await probe();
  }
  return got;
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-outward-desk-'));
const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-outward-'));

const PICTURES = [
  { file: 'Owl.png', width: 320, height: 200, type: 'image/png', colour: '#3a6' },
  { file: 'Olive.jpg', width: 400, height: 260, type: 'image/jpeg', colour: '#a63' },
];

/** The clipboard as another program on the application's display reads it. */
const READ_CLIPBOARD = `
import json, gi
gi.require_version('Gtk', '3.0')
gi.require_version('Gdk', '3.0')
from gi.repository import Gtk, Gdk
cb = Gtk.Clipboard.get(Gdk.SELECTION_CLIPBOARD)
ok, targets = cb.wait_for_targets()
out = {'targets': [t.name() for t in targets] if ok else []}
out['uris'] = cb.wait_for_uris() or []
image = cb.wait_for_image()
out['image'] = [image.get_width(), image.get_height()] if image else None
gnome = cb.wait_for_contents(Gdk.Atom.intern('x-special/gnome-copied-files', False))
out['gnome'] = gnome.get_data().decode() if gnome and gnome.get_length() > 0 else None
print(json.dumps(out))
`;
function clipboard(app) {
  const out = execFileSync('python3', ['-I', '-c', READ_CLIPBOARD], {
    encoding: 'utf8',
    env: { ...process.env, DISPLAY: app.display, WAYLAND_DISPLAY: '', GDK_BACKEND: 'x11' },
    timeout: 20000,
  });
  return JSON.parse(out);
}

async function menuItems(app) {
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  await sleep(150);
  // Without the keys, which stand after the name in the menu of the list.
  return app.exec(`return Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).map((m) => m.textContent.trim().split(/\\s{2,}/)[0])`);
}
async function choose(app, words) {
  const item = await app.exec(
    `return Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).find((m) => m.textContent.trim().startsWith(arguments[0])) ?? null`,
    words,
  );
  if (!item) throw new Error(`no item ${words} in the menu`);
  await app.click(item);
  await sleep(400);
}
const messages = (app) => app.exec(`return Array.from(document.querySelectorAll('.toast .message')).map((m) => m.textContent.trim())`);
const invoke = (app, command, args = {}) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1])`, command, args);
const THREE = ['Open in another program', 'Show in the file manager'];

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');

  for (const p of PICTURES) {
    const url = await app.exec(
      `const [width, height, type, colour] = arguments;
       const canvas = document.createElement('canvas');
       canvas.width = width;
       canvas.height = height;
       const g = canvas.getContext('2d');
       g.fillStyle = colour;
       g.fillRect(0, 0, width, height);
       return canvas.toDataURL(type, 0.9);`,
      p.width,
      p.height,
      p.type,
      p.colour,
    );
    p.path = join(desk, p.file);
    writeFileSync(p.path, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
  }

  // ---- the two pictures, files of the library ----
  const taken = await invoke(app, 'files_take_in', { paths: PICTURES.map((p) => p.path), folder: null, structure: false, ticket: null });
  const hashes = PICTURES.map((p) => taken.files.find((f) => f.name === p.file)?.hash);
  check('the two pictures are taken into Files', hashes.every(Boolean), JSON.stringify(taken.files?.map((f) => f.name)));
  const [owl, olive] = hashes;
  await app.go('#/files');
  const row = (hash) => `[data-file-list] [data-hash="${hash}"]`;
  await app.waitFor(row(owl), 8000);

  // ---- one selected in the list ----
  await app.click(await app.find(row(owl)));
  await sleep(300);
  await app.rightClick(await app.find(row(owl)));
  let items = await menuItems(app);
  check('the menu of a file in Files offers to open, copy and show it', THREE.every((w) => items.includes(w)) && items.includes('Copy'), items.join(' | '));
  await app.screenshot('files-outward-1-menu');
  await choose(app, 'Copy');
  const copied = await until(() => messages(app), (m) => m.some((w) => w === 'Copied'), 4000);
  check('it says Copied', copied.includes('Copied'), copied.join(' | '));
  let board = clipboard(app);
  check(
    'another program reads it as a file under its own name',
    board.targets.includes('text/uri-list') && board.uris.length === 1 && board.uris[0].endsWith('/Owl.png') && /^copy\nfile:\/\/.*\/Owl\.png$/.test(board.gnome ?? ''),
    JSON.stringify(board),
  );
  check('and as a picture of its size', board.image?.[0] === 320 && board.image?.[1] === 200, JSON.stringify(board.image));
  let pasted = await invoke(app, 'clipboard_read', { primary: false });
  check(
    'the application pastes it as one picture, by its file',
    pasted.pictures.length === 1 && pasted.pictures[0].path?.endsWith('/Owl.png'),
    JSON.stringify(pasted.pictures.map((p) => p.path ?? p.mime)),
  );

  // ---- the picture of a file in its pane, by the window's right button ----
  await app.click(await app.find(row(olive)));
  const picture = `[data-preview] [data-store-file="${olive}"]`;
  await app.waitFor(picture, 6000);
  await sleep(500);
  await app.rightClick(await app.find(picture));
  items = await menuItems(app);
  check('the right button on the picture in the pane offers to open, copy and show it', THREE.every((w) => items.includes(w)) && items.includes('Copy'), items.join(' | '));
  await app.screenshot('files-outward-2-picture');
  await choose(app, 'Copy');
  board = clipboard(app);
  check(
    'a JPEG is copied as itself, with PNG beside it',
    board.targets.includes('image/jpeg') && board.targets.includes('image/png') && board.uris[0]?.endsWith('/Olive.jpg') && board.image?.[0] === 400,
    JSON.stringify(board),
  );

  // ---- both selected ----
  await app.click(await app.find(row(owl)));
  await app.keys(['Control', 'a']);
  await sleep(300);
  await app.rightClick(await app.find(row(olive)));
  items = await menuItems(app);
  check('of both, Copy these 2, and no Open', items.includes('Copy these 2') && !items.includes('Open in another program'), items.join(' | '));
  await app.screenshot('files-outward-3-both');
  await choose(app, 'Copy these 2');
  board = clipboard(app);
  check('both are on the clipboard as files, and no picture', board.uris.length === 2 && board.image === null, JSON.stringify(board));
  pasted = await invoke(app, 'clipboard_read', { primary: false });
  check('the application pastes the two', pasted.pictures.length === 2, JSON.stringify(pasted.pictures.map((p) => p.path)));

  // ---- by the key ----
  await app.click(await app.find(row(olive)));
  await app.keys(['Control', 'c']);
  await sleep(800);
  board = clipboard(app);
  check('Ctrl+C copies the file chosen, as Copy does', board.uris.length === 1, JSON.stringify(board));

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error));
  await app.screenshot('files-outward-failed').catch(() => {});
} finally {
  await app.close().catch(() => {});
  rmSync(desk, { recursive: true, force: true });
  rmSync(dataDir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
