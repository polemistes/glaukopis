// The Inbox on the phone, seen on a computer of the same home and the
// other way about (docs/plans/the-inbox-on-the-phone.md): the real server,
// the application as a computer and `glaukopis --phone`, each in a folder of
// the run. The phone joins the computer's home, and after each step both
// make rounds until the other has what was done.
//
// 1. folders: Letters made on the phone (its menu, New folder) is a folder
//    of the computer's Inbox; Recipes made on the computer comes to the
//    phone; Letters renamed on the phone (a long press, Rename) and Recipes
//    renamed on the computer are so on the other;
// 2. documents: two texts written on the phone (New snippet, Done), chosen
//    together by a long press and a tap and moved by Move to… into Letters,
//    are in Letters on the computer and no longer in the Inbox on the
//    phone; one renamed on the phone is renamed on the computer, and one
//    renamed on the computer is renamed on the phone;
// 3. the folder that receives: Letters chosen on the phone (Receive here)
//    is the one the computer puts the next thing in (a file added there),
//    which comes to the phone in Letters; Recipes chosen on the computer
//    is marked on the phone, and what the phone collects next goes there;
// 4. a text edited on the phone is so on the computer, and edited on the
//    computer is so on the phone when the document is opened again;
// 5. a document of one picture opened on the phone, a second picture added
//    (the first moves into a part, so that the two are alike): on the
//    computer two parts, each a picture, the new one byte for byte; one
//    deleted on the phone, one left on the computer;
// 6. the server ended: a document made on the phone is coloured as not yet
//    on the server; the server back and a round made, it is not;
// 7. deleting: a document deleted on the phone (asked first) is in the
//    computer's trash; Letters deleted on the phone is gone on the computer
//    and what was in it lies in the Inbox; Recipes deleted on the computer
//    is gone on the phone;
// 8. a document moved out of the Inbox on the computer leaves the phone,
//    its folder on the phone's disk with it.
// No errors in either page. Screenshots of the phone at the main steps in
// e2e/output/phone-inbox-<n>-<what>.png.

import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, freePort, root, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${String(detail).replace(/\s*\n\s*/g, ' / ').slice(0, 600)})` : ''}`);
}

async function until(what, fn, ms = 15000) {
  const start = Date.now();
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(250);
  }
}

const invoke = (app, command, args = {}) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, command, args);

async function lastSame(app) {
  const status = await invoke(app, 'sync_status');
  return status.last ? Date.parse(status.last) : 0;
}

async function settle(app, since, what) {
  await invoke(app, 'sync_now');
  await until(what, async () => (await lastSame(app)) > since, 30000);
}

// ---- the server ----
const binary = join(root, 'target', 'debug', 'glaukopis-server');
if (!existsSync(binary)) throw new Error(`No server at ${binary}. Build it first: cargo build -p glaukopis-server`);
const serverData = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-server-'));
const port = await freePort();
const address = `127.0.0.1:${port}`;
const serverLog = [];

function startServer() {
  const child = spawn(binary, ['--listen', address, '--data', serverData, '--password', 'sesame'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stderr.on('data', (d) => serverLog.push(String(d)));
  child.stdout.on('data', (d) => serverLog.push(String(d)));
  return child;
}

async function serverAnswers() {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(`http://${address}/api/info`)).ok) return;
    } catch {
      await sleep(100);
    }
  }
  throw new Error(`the server did not answer:\n${serverLog.join('')}`);
}

async function endServer() {
  const ended = new Promise((done) => server.once('exit', done));
  server.kill();
  await ended;
}

let server = startServer();
await serverAnswers();

// Two pictures of one dot, of two colours.
const DOT = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);
const BLUE = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNQcDjwHwADxAIgBsmKTQAAAABJRU5ErkJggg==',
  'base64',
);
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');

/** A long press, as a finger makes one: down, held most of a second, and up, where it was. */
async function hold(app, selector) {
  const id = await app.find(selector);
  await app.cmd('POST', '/actions', {
    actions: [{
      type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' },
      actions: [
        { type: 'pointerMove', origin: { 'element-6066-11e4-a52e-4f735466cecf': id }, x: 0, y: 0 },
        { type: 'pointerDown', button: 0 },
        { type: 'pause', duration: 800 },
        { type: 'pointerUp', button: 0 },
      ],
    }],
  });
  await app.cmd('DELETE', '/actions');
}

/** Rounds on both, until `probe` gives something: what it gave, or null after a minute. */
async function bothUntil(desk, phone, what, probe, ms = 60000) {
  let last = null;
  return until(what, async () => {
    try {
      await invoke(phone, 'sync_now').catch(() => {});
      await invoke(desk, 'sync_now').catch(() => {});
      return await probe();
    } catch (error) {
      if (String(error) !== last) console.log(`      (${what}: ${(last = String(error))})`);
      return null;
    }
  }, ms).catch(() => null);
}

const foldersOf = (app) => invoke(app, 'folders_list');
const folderNamed = async (app, name) => (await foldersOf(app)).find((f) => f.name === name) ?? null;
const documentsOf = (app) => invoke(app, 'project_list');
const documentOf = async (app, id) => (await documentsOf(app)).find((p) => p.id === id) ?? null;

/** The rows the phone shows in the folder it shows: folders as `f:<id>`, documents as `d:<id>`. */
const rowsOnPhone = (phone) =>
  phone.exec(`return Array.from(document.querySelectorAll('[data-phone-row]')).map((r) => r.dataset.phoneRow)`);
/** The folder the phone shows. */
const shownOnPhone = (phone) => phone.exec(`return document.querySelector('[data-phone-inbox]')?.dataset.folder ?? null`);

/** Gives a name in the phone's dialog of a name, what was in it replaced. */
async function giveName(phone, name) {
  await phone.waitFor('[data-phone-name-field]', 5000);
  await phone.exec(`const f = document.querySelector('[data-phone-name-field]'); f.focus(); f.select();`);
  await phone.type('[data-phone-name-field]', name);
  await phone.click('[data-phone-name-give]');
  await phone.waitGone('[data-phone-name-field]', 5000);
}

/** Chooses in the menu of the row at the top of the phone while something is chosen. */
async function chosenMenu(phone, item) {
  await phone.click('[data-phone-chosen-more]');
  await phone.waitFor('.menu', 3000);
  await phone.clickText('.menu [role^="menuitem"]', item);
}

/** To a folder of the phone's Inbox: up to the Inbox by the path, then into the folder by its row. */
async function phoneTo(phone, folder) {
  if (await phone.exists('[data-phone-path-step="inbox"]')) await phone.click('[data-phone-path-step="inbox"]');
  await phone.waitFor('[data-phone-inbox][data-folder="inbox"]', 5000);
  if (folder === 'inbox') return;
  await phone.waitFor(`[data-phone-row="f:${folder}"]`, 8000);
  await phone.click(`[data-phone-row="f:${folder}"]`);
  await phone.waitFor(`[data-phone-inbox][data-folder="${folder}"]`, 5000);
}

/** A text written on the phone, as New snippet and Done write one; the id of the document made of it. */
async function writeOnPhone(phone, words) {
  const before = new Set((await documentsOf(phone)).map((p) => p.id));
  await phone.click('[data-phone-write]');
  await phone.waitFor('[data-phone-write-place] .ProseMirror', 8000);
  await phone.click('[data-phone-write-place] .ProseMirror');
  await phone.keys(words);
  await sleep(500);
  await phone.click('[data-phone-done]');
  await phone.waitFor('[data-phone-inbox]', 8000);
  const made = await until(`the document of ${words}`, async () =>
    (await documentsOf(phone)).find((p) => !before.has(p.id) && (p.description ?? '').includes(words)), 15000);
  return made.id;
}

const LIST = '[data-projects-pane] .list';

/** The computer's page read anew, so that its list has what was made through its commands. */
async function reloadDesk(desk) {
  await desk.exec('location.reload();');
  await sleep(500);
  await desk.waitFor(`${LIST} .row.folder[data-folder="inbox"]`, 15000);
  await sleep(500);
}

const phoneData = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-phone-'));

let desk;
let phone;
try {
  desk = await App.launch({ width: 1280, height: 860 });
  phone = await App.launch({ args: ['--phone'], dataDir: phoneData, keepData: true, width: 412, height: 915 });
  await desk.installErrorHook();
  await phone.installErrorHook();
  await phone.waitUntil(`return !!window.__glaukopisPhone`, 15000, 'the hooks of the page');
  await invoke(desk, 'sync_start', { server: address, name: 'Desk', password: 'sesame' });
  const { code } = await invoke(desk, 'sync_code');
  await invoke(phone, 'sync_join', { server: address, code, name: 'Phone' });
  await settle(desk, 0, 'the computer to settle');
  await settle(phone, 0, 'the phone to settle');
  await phone.waitFor('[data-phone-inbox]', 8000);

  // ---- 1. folders ----
  await phone.click('[data-phone-inbox-more]');
  await phone.waitFor('.menu', 3000);
  await phone.clickText('.menu [role^="menuitem"]', 'New folder');
  await giveName(phone, 'Letters');
  const letters = await until('Letters on the phone', () => folderNamed(phone, 'Letters'), 8000).catch(() => null);
  check('a folder made on the phone stands in its Inbox', letters?.parent === 'inbox' && (await phone.exists(`[data-phone-row="f:${letters?.id}"]`)), JSON.stringify(letters));
  const lettersOnDesk = await bothUntil(desk, phone, 'Letters on the computer', async () => {
    const f = await folderNamed(desk, 'Letters');
    return f?.parent === 'inbox' ? f : null;
  });
  check('and is a folder of the computer\'s Inbox, the same folder', lettersOnDesk?.id === letters?.id, JSON.stringify(lettersOnDesk));

  const recipes = await invoke(desk, 'folder_create', { name: 'Recipes', parent: 'inbox', id: null });
  const recipesShown = await bothUntil(desk, phone, 'Recipes on the phone', async () => (await phone.exists(`[data-phone-row="f:${recipes.id}"]`)) || null);
  check('a folder made in the computer\'s Inbox comes to the phone', !!recipesShown);
  await phone.screenshot('phone-inbox-1-folders');

  await hold(phone, `[data-phone-row="f:${letters?.id}"]`);
  await phone.waitFor('[data-phone-choosing]', 5000);
  await chosenMenu(phone, 'Rename');
  await giveName(phone, 'Letters of 1820');
  const renamedOnDesk = await bothUntil(desk, phone, 'the new name on the computer', async () =>
    (await foldersOf(desk)).find((f) => f.id === letters?.id && f.name === 'Letters of 1820') ?? null);
  check('a folder renamed on the phone is renamed on the computer', !!renamedOnDesk);
  await invoke(desk, 'folder_rename', { id: recipes.id, name: 'Kitchen' });
  const renamedOnPhone = await bothUntil(desk, phone, 'the new name on the phone', async () =>
    (await phone.exec(`return document.querySelector('[data-phone-row="f:${recipes.id}"] [data-phone-folder-name]')?.textContent.trim() ?? ''`)) === 'Kitchen' || null);
  check('a folder renamed on the computer is renamed on the phone', !!renamedOnPhone);

  // ---- 2. documents chosen together and moved; renamed ----
  const first = await writeOnPhone(phone, 'The first letter');
  const second = await writeOnPhone(phone, 'The second letter');
  await hold(phone, `[data-phone-row="d:${first}"]`);
  await phone.waitFor('[data-phone-choosing]', 5000);
  await phone.click(`[data-phone-row="d:${second}"]`);
  check('a long press and a tap choose two documents', (await phone.text('[data-phone-chosen-count]')).includes('2'), await phone.text('[data-phone-chosen-count]'));
  await phone.screenshot('phone-inbox-2-chosen');
  await phone.click('[data-phone-move]');
  await phone.waitFor('[data-phone-move-sheet]', 5000);
  const offered = await phone.exec(`return Array.from(document.querySelectorAll('[data-phone-move-to]')).map((b) => b.dataset.phoneMoveTo + (b.dataset.here ? '*' : ''))`);
  check('Move to… offers the Inbox and its folders, the one they are in marked', offered.includes('inbox*') && offered.includes(letters?.id) && offered.includes(recipes.id) && offered.length === 3, offered.join(', '));
  await phone.screenshot('phone-inbox-3-move-to');
  await phone.click(`[data-phone-move-to="${letters?.id}"]`);
  await phone.waitGone('[data-phone-choosing]', 5000).catch(() => {});
  const leftInbox = await until('both gone from the Inbox shown', async () => {
    const rows = await rowsOnPhone(phone);
    return !rows.includes(`d:${first}`) && !rows.includes(`d:${second}`);
  }, 5000).catch(() => false);
  check('both leave the Inbox on the phone', leftInbox, JSON.stringify(await rowsOnPhone(phone)));
  const movedOnDesk = await bothUntil(desk, phone, 'both in Letters on the computer', async () => {
    const a = await documentOf(desk, first);
    const b = await documentOf(desk, second);
    return a?.folder === letters?.id && b?.folder === letters?.id ? [a, b] : null;
  });
  check('and are in Letters on the computer', !!movedOnDesk, JSON.stringify([await documentOf(desk, first), await documentOf(desk, second)]));

  await phoneTo(phone, letters?.id);
  const path = await phone.exec(`return Array.from(document.querySelectorAll('[data-phone-path] .step')).map((s) => s.textContent.trim())`);
  check('in Letters on the phone, the path shows the way from the Inbox', path.join(' > ') === 'Inbox > Letters of 1820', path.join(' > '));
  await hold(phone, `[data-phone-row="d:${first}"]`);
  await phone.waitFor('[data-phone-choosing]', 5000);
  await chosenMenu(phone, 'Rename');
  await giveName(phone, 'To Porson');
  const deskName = await bothUntil(desk, phone, 'the document renamed on the computer', async () => (await documentOf(desk, first))?.name === 'To Porson' || null);
  check('a document renamed on the phone is renamed on the computer', !!deskName, (await documentOf(desk, first))?.name);
  await invoke(desk, 'project_rename', { id: second, name: 'To Bentley' });
  const phoneName = await bothUntil(desk, phone, 'the document renamed on the phone', async () =>
    (await phone.exec(`return document.querySelector('[data-phone-row="d:${second}"] [data-phone-document-name]')?.textContent.trim() ?? ''`)) === 'To Bentley' || null);
  check('a document renamed on the computer is renamed on the phone', !!phoneName);
  await phone.screenshot('phone-inbox-4-in-letters');

  // ---- 3. the folder that receives ----
  await phoneTo(phone, 'inbox');
  await hold(phone, `[data-phone-row="f:${letters?.id}"]`);
  await phone.waitFor('[data-phone-choosing]', 5000);
  await chosenMenu(phone, 'Receive here');
  check('Receive here on the phone marks the folder', !!(await phone.waitFor(`[data-phone-row="f:${letters?.id}"] [data-phone-receives]`, 5000).catch(() => null)));
  const deskReceives = await bothUntil(desk, phone, 'the computer receiving in Letters', async () =>
    (await desk.execAsync(`return window.__glaukopisTakingIn.receiving()`)) === letters?.id || null);
  check('the computer\'s folder that receives is the one chosen on the phone', !!deskReceives, await desk.execAsync(`return window.__glaukopisTakingIn.receiving()`));
  const file = join(mkdtempSync(join(tmpdir(), 'glaukopis-e2e-files-')), 'from-the-desk.txt');
  writeFileSync(file, 'Added on the computer\n');
  const deskBefore = new Set((await documentsOf(desk)).map((p) => p.id));
  await desk.execAsync(`return await window.__glaukopisTakingIn.addFiles([arguments[0]])`, file);
  const added = await until('the file a document on the computer', async () =>
    (await documentsOf(desk)).find((p) => !deskBefore.has(p.id) && (p.description ?? '').includes('Added on the computer')), 15000).catch(() => null);
  check('the next thing the computer takes in goes into that folder', added?.folder === letters?.id, JSON.stringify(added));
  const addedOnPhone = await bothUntil(desk, phone, 'the computer\'s document on the phone', async () => {
    const p = await documentOf(phone, added?.id);
    return p?.folder === letters?.id ? p : null;
  });
  check('and comes to the phone in that folder', !!addedOnPhone);

  await reloadDesk(desk);
  await desk.rightClick(`${LIST} .row.folder[data-folder="${recipes.id}"]`);
  await desk.waitFor('.menu', 3000);
  await desk.clickText('.menu [role^="menuitem"]', 'Receive here');
  const marked = await bothUntil(desk, phone, 'Kitchen marked on the phone', async () =>
    (await phone.exists(`[data-phone-row="f:${recipes.id}"] [data-phone-receives]`)) && !(await phone.exists(`[data-phone-row="f:${letters?.id}"] [data-phone-receives]`)) ? true : null);
  check('a folder chosen to receive on the computer is marked on the phone', !!marked);
  await phone.screenshot('phone-inbox-5-receives');
  const phoneBefore = new Set((await documentsOf(phone)).map((p) => p.id));
  await phone.execAsync(`return await window.__glaukopisPhone.collect([{ name: 'dot.png', content: arguments[0] }]);`, DOT.toString('base64'));
  const pictureDocument = await until('the picture a document on the phone', async () =>
    (await documentsOf(phone)).find((p) => !phoneBefore.has(p.id) && p.pictures?.length === 1), 15000).catch(() => null);
  check('and what the phone collects next goes there', pictureDocument?.folder === recipes.id, JSON.stringify(pictureDocument));

  // ---- 4. a text edited, on the phone and on the computer ----
  await phoneTo(phone, letters?.id);
  await phone.click(`[data-phone-row="d:${first}"]`);
  await phone.waitFor('[data-phone-texts] .ProseMirror', 10000);
  await phone.click('[data-phone-texts] .ProseMirror');
  await phone.exec(`const e = document.querySelector('[data-phone-texts] .ProseMirror'); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r);`);
  await phone.keys(', written again on the phone');
  await sleep(1500);
  await phone.screenshot('phone-inbox-6-edited');
  const editedOnDesk = await bothUntil(desk, phone, 'the edit on the computer', async () => {
    const top = (await desk.readDocument(first)).find((e) => e.depth === 0);
    return top?.words.includes('written again on the phone') ? top : null;
  });
  check('a text edited on the phone is so on the computer', !!editedOnDesk, JSON.stringify(editedOnDesk?.words));
  await phone.exec(`window.__glaukopisPhone.back()`);
  await phone.waitFor('[data-phone-inbox]', 8000);

  await desk.openProject('To Porson');
  await desk.view('text');
  // The text of the document's top, pressed: an editor is given to it, and the cursor put at its end.
  const deskBody = '.text-view .section.level-0 .body';
  await desk.waitFor(deskBody, 10000);
  await desk.click(deskBody);
  await desk.waitUntil(`return !!document.querySelector('${deskBody} [contenteditable="true"]')`, 5000, 'the editor of the text on the computer');
  await sleep(300);
  await desk.press('End');
  await desk.keys(' and on the computer');
  await sleep(1500);
  const editedOnPhone = await bothUntil(desk, phone, 'the computer\'s edit on the phone', async () => {
    await phone.click(`[data-phone-row="d:${first}"]`);
    await phone.waitFor('[data-phone-texts] .ProseMirror', 10000);
    await sleep(300);
    const words = await phone.text('[data-phone-texts]');
    await phone.exec(`window.__glaukopisPhone.back()`);
    await phone.waitFor('[data-phone-inbox]', 8000);
    return words.includes('and on the computer') && words.includes('written again on the phone') ? words : null;
  });
  check('a text edited on the computer is so on the phone, the phone\'s words kept', !!editedOnPhone, editedOnPhone ?? `on the computer: ${JSON.stringify((await desk.readDocument(first))[0]?.words)}`);
  await desk.home();

  // ---- 5. a picture added to a document of one picture, and one deleted ----
  await phoneTo(phone, recipes.id);
  await phone.click(`[data-phone-row="d:${pictureDocument?.id}"]`);
  await phone.waitFor('[data-phone-pictures-grid]', 10000);
  check('a document of one picture opens as its pictures', (await phone.count('[data-phone-picture]')) === 1);
  await phone.execAsync(`return await window.__glaukopisPhone.collect([{ name: 'blue.png', content: arguments[0] }], true, arguments[1]);`, BLUE.toString('base64'), pictureDocument?.id);
  await phone.waitUntil(`return document.querySelectorAll('[data-phone-picture]').length === 2`, 15000, 'two pictures').catch(() => {});
  check('a picture added stands beside the first', (await phone.count('[data-phone-picture]')) === 2);
  await phone.screenshot('phone-inbox-7-two-pictures');
  const twoOnDesk = await bothUntil(desk, phone, 'two pictures on the computer', async () => {
    const all = await desk.readDocument(pictureDocument?.id);
    const parts = all.filter((e) => e.depth === 1 && e.pictures.length === 1);
    return all[0]?.pictures.length === 0 && parts.length === 2 ? parts : null;
  });
  check('on the computer the document holds two parts, each a picture, its top none', !!twoOnDesk, JSON.stringify(await desk.readDocument(pictureDocument?.id).catch(() => null)));
  const blueOnDesk = twoOnDesk ? await bothUntil(desk, phone, 'the new picture\'s file on the computer', async () => {
    const path = await invoke(desk, 'file_path', { hash: twoOnDesk[1].pictures[0] }).catch(() => null);
    return path && existsSync(path) ? path : null;
  }) : null;
  check('the picture added is on the computer byte for byte', !!blueOnDesk && sha(readFileSync(blueOnDesk)) === sha(BLUE), String(blueOnDesk));
  await phone.click('[data-phone-picture]');
  await phone.waitFor('[data-phone-picture-looking]', 5000);
  await phone.click('[data-phone-picture-delete]');
  await phone.waitUntil(`return document.querySelectorAll('[data-phone-picture]').length === 1`, 8000, 'one picture').catch(() => {});
  check('a picture deleted on the phone leaves one', (await phone.count('[data-phone-picture]')) === 1);
  const oneOnDesk = await bothUntil(desk, phone, 'one picture on the computer', async () => {
    const all = await desk.readDocument(pictureDocument?.id);
    const shown = all.flatMap((e) => e.pictures);
    return shown.length === 1 ? shown : null;
  });
  check('and on the computer the document holds one picture', !!oneOnDesk, JSON.stringify(oneOnDesk));
  await phone.exec(`window.__glaukopisPhone.back()`);
  await phone.waitFor('[data-phone-inbox]', 8000);

  // ---- 6. coloured until the server has it ----
  await endServer();
  await phone.execAsync(`await window.__TAURI_INTERNALS__.invoke('sync_now').catch(() => {})`);
  const unsentBefore = new Set((await documentsOf(phone)).map((p) => p.id));
  await phone.execAsync(`return await window.__glaukopisPhone.collect([{ name: 'away.png', content: arguments[0] }]);`, BLUE.toString('base64'));
  const away = await until('the document made with the server away', async () =>
    (await documentsOf(phone)).find((p) => !unsentBefore.has(p.id) && p.pictures?.length === 1), 15000).catch(() => null);
  await phoneTo(phone, recipes.id);
  const coloured = await until('the document coloured', async () =>
    phone.exists(`[data-phone-row="d:${away?.id}"] [data-unsent]`), 15000).catch(() => false);
  check('a document made on the phone with the server away is coloured', coloured);
  check('one sent before is not', !(await phone.exists(`[data-phone-row="d:${pictureDocument?.id}"] [data-unsent]`)));
  await sleep(500);
  console.log(`      (the phone shows ${await shownOnPhone(phone)}, coloured: ${await phone.exists(`[data-phone-row="d:${away?.id}"] [data-unsent]`)})`);
  await phone.screenshot('phone-inbox-8-not-yet-on-the-server');
  server = startServer();
  await serverAnswers();
  const sent = await bothUntil(desk, phone, 'the colour gone', async () =>
    !(await phone.exists(`[data-phone-row="d:${away?.id}"] [data-unsent]`)) && (await documentOf(desk, away?.id)) ? true : null);
  check('the server back and a round made, it is not coloured, and is on the computer', !!sent);
  await phone.screenshot('phone-inbox-9-on-the-server');

  // ---- 7. deleting ----
  await phoneTo(phone, letters?.id);
  await hold(phone, `[data-phone-row="d:${second}"]`);
  await phone.waitFor('[data-phone-choosing]', 5000);
  await phone.click('[data-phone-delete]');
  await phone.waitFor('dialog[open]', 5000);
  await phone.clickText('dialog[open] button', 'Delete document');
  await phone.waitGone(`[data-phone-row="d:${second}"]`, 8000).catch(() => {});
  check('a document deleted on the phone leaves it', !(await documentOf(phone, second)));
  const trashed = await bothUntil(desk, phone, 'the document in the computer\'s trash', async () => {
    const trash = await invoke(desk, 'project_trash');
    return trash.some((t) => t.info.id === second) && !(await documentOf(desk, second)) ? trash : null;
  });
  check('and is in the computer\'s trash', !!trashed);

  await phoneTo(phone, 'inbox');
  const inLetters = (await documentsOf(phone)).filter((p) => p.folder === letters?.id).map((p) => p.id);
  await hold(phone, `[data-phone-row="f:${letters?.id}"]`);
  await phone.waitFor('[data-phone-choosing]', 5000);
  await phone.click('[data-phone-delete]');
  await phone.waitFor('dialog[open]', 5000);
  await phone.screenshot('phone-inbox-10-delete-folder');
  await phone.clickText('dialog[open] button', 'Delete folder');
  await phone.waitGone(`[data-phone-row="f:${letters?.id}"]`, 8000).catch(() => {});
  const upOnPhone = (await documentsOf(phone)).filter((p) => inLetters.includes(p.id));
  check('a folder deleted on the phone is gone, what was in it moved up into the Inbox', !(await folderNamed(phone, 'Letters of 1820')) && inLetters.length >= 2 && upOnPhone.length === inLetters.length && upOnPhone.every((p) => p.folder === 'inbox'), JSON.stringify(upOnPhone.map((p) => p.folder)));
  const upOnDesk = await bothUntil(desk, phone, 'the folder gone on the computer', async () => {
    const gone = !(await foldersOf(desk)).some((f) => f.id === letters?.id);
    const docs = (await documentsOf(desk)).filter((p) => inLetters.includes(p.id));
    return gone && docs.length === inLetters.length && docs.every((p) => p.folder === 'inbox') ? docs : null;
  });
  check('it is gone on the computer, and what was in it lies in the Inbox there', !!upOnDesk);

  await reloadDesk(desk);
  await desk.rightClick(`${LIST} .row.folder[data-folder="${recipes.id}"]`);
  await desk.waitFor('.menu', 3000);
  await desk.clickText('.menu [role^="menuitem"]', 'Delete');
  await desk.waitFor('dialog[open]', 5000);
  await desk.clickText('dialog[open] button', 'Delete folder');
  const kitchenGone = await bothUntil(desk, phone, 'Kitchen gone on the phone', async () =>
    !(await foldersOf(phone)).some((f) => f.id === recipes.id) && !(await phone.exists(`[data-phone-row="f:${recipes.id}"]`)) ? true : null);
  check('a folder deleted on the computer is gone on the phone', !!kitchenGone);
  await phone.screenshot('phone-inbox-11-after-deleting');

  // ---- 8. moved out of the Inbox on the computer ----
  const outside = await invoke(desk, 'folder_create', { name: 'Kept', parent: null, id: null });
  await invoke(desk, 'project_move_to_folder', { id: first, folder: outside.id });
  const leftPhone = await bothUntil(desk, phone, 'the document gone from the phone', async () =>
    !(await documentOf(phone, first)) && !(await phone.exists(`[data-phone-row="d:${first}"]`)) ? true : null);
  check('a document moved out of the Inbox on the computer leaves the phone', !!leftPhone);
  check('its folder on the phone\'s disk with it', !existsSync(join(phoneData, 'projects', first)));
  check('the folder outside the Inbox never comes to the phone', !(await foldersOf(phone)).some((f) => f.id === outside.id));
  check('the document is still the computer\'s, where it was moved', (await documentOf(desk, first))?.folder === outside.id);
  await phone.screenshot('phone-inbox-12-moved-out');

  const deskErrors = await desk.pageErrors();
  const phoneErrors = await phone.pageErrors();
  check('no errors in the phone\'s page', phoneErrors.length === 0, phoneErrors.join(' | '));
  check('no errors in the computer\'s page', deskErrors.length === 0, deskErrors.join(' | '));
} catch (error) {
  check('the script ran to its end', false, error.stack ?? String(error));
  await phone?.screenshot('phone-inbox-x-failed').catch(() => {});
  await desk?.screenshot('phone-inbox-x-failed-computer').catch(() => {});
} finally {
  await phone?.close().catch(() => {});
  await desk?.close().catch(() => {});
  server.kill();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
