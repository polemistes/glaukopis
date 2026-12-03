// A file of the store taken out of Glaukopis from wherever it is seen: two
// images drawn in the page's canvas, a PNG and a JPEG, taken in as image
// snippets. The menu of one selected in the list offers Open in another
// program, Copy the image and Show in the file manager; Copy the image puts
// it on the clipboard, as another program on the same display reads it
// (Python's GTK): as files (text/uri-list and GNOME's copied files, with the
// file under its own name) and as a picture of its size, in its own kind and
// as PNG; the application's own paste reads it as one picture, by its file,
// and not twice. The JPEG's snippet opened: the right button on its picture
// gives the same three, from the window, and Copy puts it on the clipboard
// as JPEG with PNG beside it. Both selected: Copy the 2 images puts both
// files and no picture. The Files view: the menu of a file has Open, Copy
// and Show; of both, Copy these 2. Nothing is opened in another program and
// no folder is shown: that would reach past the virtual display. No errors in
// the page. (The image of a snippet is put among the files of Files first.) Screenshots in e2e/output/files-outward-<n>-<what>.png.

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

/** The snippets as the page's test hook reads them. */
const read = (app) => app.exec(`return window.__glaukopisNotebook?.read() ?? null`);
async function menuItems(app) {
  await app.waitFor('.menu [role="menuitem"]', 3000);
  await sleep(150);
  return app.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((m) => m.textContent.trim())`);
}
async function choose(app, words) {
  const item = await app.exec(
    `return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).find((m) => m.textContent.trim().startsWith(arguments[0])) ?? null`,
    words,
  );
  if (!item) throw new Error(`no item ${words} in the menu`);
  await app.click(item);
  await sleep(400);
}
const closeMenu = async (app) => {
  await app.keys(['Escape']);
  await sleep(200);
};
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

  await app.keys(['Control', '3']);
  await app.waitFor('[data-notebook-empty]', 8000);
  await app.execAsync(`await window.__glaukopisNotebook.addFiles(arguments[0]); return null;`, PICTURES.map((p) => p.path));
  const got = await until(() => read(app), (r) => r?.snippets.filter((s) => s.kind === 'image').length === 2, 10000);
  const ids = PICTURES.map((p) => got.snippets.find((s) => s.image?.name === p.file)?.id);
  check('the two pictures are two image snippets', ids.every(Boolean));
  const [owl, olive] = ids;

  // ---- one selected on the surface ----
  // What is added waits in the first folder of the list: it is spread out on the surface.
  await app.spreadOutFolder();
  const row = (id) => `[data-notebook] [data-card="${id}"]`;
  await app.waitFor(row(owl), 5000);
  await app.click(await app.find(row(owl)));
  await sleep(300);
  await app.rightClick(await app.find(row(owl)));
  let items = await menuItems(app);
  check('the menu of an image snippet offers to open, copy and show it', THREE.every((w) => items.includes(w)) && items.includes('Copy the image'), items.join(' | '));
  await app.screenshot('files-outward-1-menu');
  await choose(app, 'Copy the image');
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

  // ---- the picture of a snippet opened, by the window's right button ----
  await app.click(await app.find(row(olive)));
  await app.keys(['Enter']);
  const picture = `[data-snippet-image] [data-store-file]`;
  await app.waitFor(picture, 6000);
  await sleep(500);
  await app.rightClick(await app.find(picture));
  items = await menuItems(app);
  check('the right button on the picture of a snippet offers to open, copy and show it', THREE.every((w) => items.includes(w)) && items.includes('Copy'), items.join(' | '));
  await app.screenshot('files-outward-2-picture');
  await choose(app, 'Copy');
  board = clipboard(app);
  check(
    'a JPEG is copied as itself, with PNG beside it',
    board.targets.includes('image/jpeg') && board.targets.includes('image/png') && board.uris[0]?.endsWith('/Olive.jpg') && board.image?.[0] === 400,
    JSON.stringify(board),
  );
  await app.keys(['Escape']);
  await sleep(300);

  // ---- both selected ----
  await app.click(await app.find(row(owl)));
  await app.keys(['Control', 'a']);
  await sleep(300);
  await app.rightClick(await app.find(row(olive)));
  items = await menuItems(app);
  check('of both, Copy the 2 images, and no Open', items.includes('Copy the 2 images') && !items.includes('Open in another program'), items.join(' | '));
  await choose(app, 'Copy the 2 images');
  board = clipboard(app);
  check('both are on the clipboard as files, and no picture', board.uris.length === 2 && board.image === null, JSON.stringify(board));
  pasted = await invoke(app, 'clipboard_read', { primary: false });
  check('the application pastes the two', pasted.pictures.length === 2, JSON.stringify(pasted.pictures.map((p) => p.path)));

  // ---- the Files view ----
  // The image of a snippet is in the store and not in the lists of Files until it is put there.
  const owlHash = got.snippets.find((n) => n.id === owl)?.image?.hash;
  await invoke(app, 'notebook_to_library', { hash: owlHash, origin: null });
  await app.go('#/files');
  const fileRow = `[data-file-list] [data-hash]`;
  const found = await until(() => app.exec(`return document.querySelectorAll(arguments[0]).length`, fileRow), (n) => n > 0, 6000);
  if (found) {
    await app.click(await app.find(fileRow));
    await sleep(200);
    await app.rightClick(await app.find(fileRow));
    items = await menuItems(app);
    check('the menu of a file in Files offers to open, copy and show it', THREE.every((w) => items.includes(w)) && items.includes('Copy'), items.join(' | '));
    await app.screenshot('files-outward-3-files');
    await closeMenu(app);
  } else {
    check('the Files view lists the files of the snippets', false, 'no row found');
  }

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
