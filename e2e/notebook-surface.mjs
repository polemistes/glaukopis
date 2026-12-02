// The one surface of Snippets (the plan of the surface anew, part 3): three
// snippets written on the page wait in New, the pile of the first folder,
// Unsorted, on a new installation shown as its surface; a second folder made
// from the + on Snippets' row stands beside it, both frames seen together,
// the one that receives marked with the inbox; Spread out places what waits
// in a frame; a card dragged from one frame into the other is in that folder,
// as the list at the left says; a press on a folder in the list brings its
// frame into view, a press on Snippets all of them; a snippet collected
// appears in New of the folder that receives and nothing else moves; a frame
// moved by its head takes what is in it along; the menu of a frame's head is
// the folder's; New snippet here on the ground of a frame puts a snippet
// there in that folder, opened beside the surface; two presses on a card open
// it beside; and no errors in the page. Screenshots in
// e2e/output/notebook-surface-<n>-<what>.png.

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
    await sleep(150);
    got = await probe();
  }
  return got;
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-notebook-surface-'));
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-notebook-surface-desk-'));
const SURFACE = '[data-surface]';
const FOLDERS = '[data-projects-pane] [data-snippets-folders] [data-row-kind="folder"]';

/** The frames on the surface: id, name, where (as the surface lays it out), whether it receives or was brought into view. */
const frames = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${SURFACE} [data-frame]')).map((f) => {
       const m = /translate\\(([-\\d.]+)px(?:, ([-\\d.]+)px)?\\)/.exec(f.style.transform);
       const r = f.getBoundingClientRect();
       return { id: f.dataset.frame, name: f.querySelector('.name').textContent.trim(), x: Number(m[1]), y: Number(m[2] ?? 0),
         receives: !!f.querySelector('[data-frame-receives]'), shown: f.classList.contains('shown'),
         screen: { left: r.left, top: r.top, right: r.right, bottom: r.bottom } };
     })`,
  );
/** Every card, stack, pile and frame where the surface lays it out: what must not move by itself. */
const places = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${SURFACE} [data-card], ${SURFACE} [data-stack], ${SURFACE} [data-frame]')).map((k) =>
       (k.dataset.card ?? k.dataset.stack ?? 'frame ' + k.dataset.frame) + ' ' + k.style.transform).sort()`,
  );
/** The lines of New in a frame, by the frame's name. */
const waiting = (app, frame) =>
  app.exec(
    `const f = Array.from(document.querySelectorAll('${SURFACE} [data-frame]')).find((x) => x.querySelector('.name').textContent.trim() === arguments[0]);
     if (!f) return null;
     const r = f.getBoundingClientRect();
     const pile = Array.from(document.querySelectorAll('${SURFACE} [data-pile]')).find((p) => {
       const b = p.getBoundingClientRect();
       return b.left >= r.left - 1 && b.top >= r.top - 1 && b.right <= r.right + 1 && b.bottom <= r.bottom + 1;
     });
     return pile ? { name: pile.querySelector('.name').textContent.trim(), lines: Array.from(pile.querySelectorAll('[data-stack-line] .words')).map((w) => w.textContent.trim()) } : null;`,
    frame,
  );
/** The cards in a frame, by the frame's name. */
const cardsIn = (app, frame) =>
  app.exec(
    `const f = Array.from(document.querySelectorAll('${SURFACE} [data-frame]')).find((x) => x.querySelector('.name').textContent.trim() === arguments[0]);
     const r = f.getBoundingClientRect();
     return Array.from(document.querySelectorAll('${SURFACE} [data-card]')).filter((c) => {
       const b = c.getBoundingClientRect();
       return b.left >= r.left - 1 && b.top >= r.top - 1 && b.right <= r.right + 1 && b.bottom <= r.bottom + 1;
     }).map((c) => ({ id: c.dataset.card, name: c.getAttribute('aria-label'), transform: c.style.transform }));`,
    frame,
  );
/** The folders in the list at the left: name and count. */
const folders = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${FOLDERS}')).map((r) => ({ name: r.querySelector('.name').textContent.trim(), count: r.querySelector('.count')?.textContent.trim() }))`,
  );
const folderRow = (app, name) => app.findByText(`${FOLDERS} .name`, name);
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
  await sleep(300);
}
/** The right button at a point of the window. */
const rightClickAt = (app, x, y) =>
  app.exec(
    `const x = arguments[0], y = arguments[1];
     const common = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, screenX: x, screenY: y, view: window };
     const under = document.elementFromPoint(x, y);
     under.dispatchEvent(new PointerEvent('pointerdown', { ...common, button: 2, buttons: 2, pointerType: 'mouse', isPrimary: true }));
     under.dispatchEvent(new MouseEvent('contextmenu', { ...common, button: 2, buttons: 2 }));
     under.dispatchEvent(new PointerEvent('pointerup', { ...common, button: 2, buttons: 0, pointerType: 'mouse', isPrimary: true }));`,
    x,
    y,
  );
/** Makes a snippet on the page with a name and words, from the button given. */
async function makeNote(app, button, name, words) {
  await app.click(button);
  await app.waitFor('[data-note-editor] [data-note-text] .ProseMirror', 5000);
  await app.waitUntil(`return !!document.activeElement?.closest?.('[data-note-text]')`, 3000, 'the cursor in the new snippet');
  await app.keys(words);
  await app.click('[data-note-name]');
  await app.keys(['Control', 'a']);
  await app.keys(name);
  await app.press('Enter');
  await sleep(300);
}
/** Drags from the middle of an element to a point of the window. */
async function dragTo(app, from, x, y) {
  const r = await app.exec(`const r = arguments[0].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }`, from);
  await app.drag(from, { dx: Math.round(x - r.x), dy: Math.round(y - r.y) });
  await sleep(500);
}
const showAll = async (app) => {
  await app.click('[data-projects-pane] [data-snippets-row]');
  await sleep(700);
};

const app = await App.launch({ dataDir, keepData: true, width: 1440, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.keys(['Control', '3']);
  await app.waitFor('[data-notebook-empty]', 8000);

  // ---- three snippets, waiting in New ----
  await makeNote(app, await app.findByText('[data-notebook-empty] button', 'New snippet'), 'Owls', 'The owl is hers.');
  await makeNote(app, '[data-new-note]', 'Athens', 'Her city.');
  await makeNote(app, '[data-new-note]', 'Olive', 'Her tree.');
  await app.press('Escape');
  await sleep(300);
  check('Snippets is shown as its surface on a new installation', await app.exists(SURFACE));
  let pile = await until(() => waiting(app, 'Unsorted'), (p) => p?.lines.length === 3);
  check('what was written waits in New, the pile of the first folder', pile?.name === 'New' && pile.lines.length === 3, JSON.stringify(pile));

  // ---- a second folder, both frames in view ----
  await app.click('[data-projects-pane] [data-new-box]');
  await app.waitFor('[data-snippets-folders] [data-naming]', 3000);
  await app.keys('Greek');
  await app.press('Enter');
  await sleep(400);
  await showAll(app);
  let fs = await until(() => frames(app), (f) => f.length === 2);
  const box = await app.exec(`const r = document.querySelector('${SURFACE}').getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }`);
  const inside = (f) => f.screen.left >= box.left - 1 && f.screen.right <= box.right + 1 && f.screen.top >= box.top - 1 && f.screen.bottom <= box.bottom + 1;
  check(
    'a press on Snippets shows both folders as frames side by side, all in view',
    fs.length === 2 && fs[0].name === 'Unsorted' && fs[1].name === 'Greek' && fs[0].y === fs[1].y && fs.every(inside),
    JSON.stringify(fs.map((f) => [f.name, f.x, f.y])),
  );
  check('the frame of the folder that receives is marked with the inbox, as its row in the list is', fs[0].receives && !fs[1].receives);
  await app.screenshot('notebook-surface-1-frames');

  // ---- Spread out in a frame ----
  await app.click(`${SURFACE} [data-spread-out]`);
  await sleep(600);
  let inUnsorted = await cardsIn(app, 'Unsorted');
  check('Spread out places what waits in the frame', inUnsorted.length === 3 && !(await waiting(app, 'Unsorted')), JSON.stringify(inUnsorted));

  // ---- from one frame into the other ----
  fs = await frames(app);
  const greek = fs.find((f) => f.name === 'Greek');
  const owl = await app.exec(`return Array.from(document.querySelectorAll('${SURFACE} [data-card]')).find((c) => c.getAttribute('aria-label') === 'Owls')`);
  await dragTo(app, owl, (greek.screen.left + greek.screen.right) / 2, greek.screen.top + 120);
  const inGreek = await cardsIn(app, 'Greek');
  const counted = await until(() => folders(app), (f) => f.find((x) => x.name === 'Greek')?.count === '1');
  check(
    'a card dragged from one frame into the other is in that folder, as the list at the left says',
    inGreek.some((c) => c.name === 'Owls') && counted.find((x) => x.name === 'Greek')?.count === '1' && counted[0].count === '2',
    `${JSON.stringify(inGreek)} / ${JSON.stringify(counted)}`,
  );
  await app.screenshot('notebook-surface-2-moved-into-the-other');

  // ---- the list moves the view ----
  await app.click(await folderRow(app, 'Greek'));
  await sleep(800);
  fs = await frames(app);
  const g = fs.find((f) => f.name === 'Greek');
  const width = (f) => f.screen.right - f.screen.left;
  check('a press on a folder in the list brings its frame into view, fitted, and marks it', inside(g) && g.shown && width(g) > (box.right - box.left) * 0.6, JSON.stringify(g));
  await app.screenshot('notebook-surface-3-folder-in-view');
  await showAll(app);
  fs = await frames(app);
  check('a press on Snippets shows all of them again', fs.every(inside), JSON.stringify(fs.map((f) => f.screen)));

  // ---- a snippet collected: in New of the folder that receives, nothing else moves ----
  const before = await places(app);
  const file = join(desk, 'Collected.txt');
  writeFileSync(file, 'Collected words\n');
  await app.execAsync(`return await window.__glaukopisNotebook.addFiles([arguments[0]])`, file);
  pile = await until(() => waiting(app, 'Unsorted'), (p) => p?.lines.length === 1, 8000);
  const after = await places(app);
  check(
    'a snippet collected appears in New of the folder that receives, and nothing else moves',
    pile?.lines.length === 1 && JSON.stringify(after) === JSON.stringify(before),
    `${JSON.stringify(pile)} / ${before.length} → ${after.length}`,
  );
  await app.screenshot('notebook-surface-4-collected');
  await app.press('Escape');
  await sleep(300);

  // ---- a frame moved by its head, with what is in it ----
  const owlBefore = (await cardsIn(app, 'Greek')).find((c) => c.name === 'Owls');
  const head = await app.el(`${SURFACE} [data-frame-head="${g.id}"]`);
  await app.drag({ 'element-6066-11e4-a52e-4f735466cecf': head }, { dx: 0, dy: 120 });
  await sleep(500);
  const owlAfter = (await cardsIn(app, 'Greek')).find((c) => c.name === 'Owls');
  const fy = (await frames(app)).find((f) => f.name === 'Greek');
  const ty = (t) => Number(/, ([-\d.]+)px/.exec(t)?.[1] ?? 0);
  check(
    'a frame moved by its head takes what is in it along',
    !!owlAfter && Math.abs(ty(owlAfter.transform) - ty(owlBefore.transform) - (fy.y - g.y)) < 1 && fy.y - g.y > 50,
    `${owlBefore.transform} → ${owlAfter?.transform}, the frame by ${fy.y - g.y}`,
  );
  const unsortedNow = (await frames(app)).find((f) => f.name === 'Unsorted');
  check('and the other frame stays where it was', unsortedNow.x === fs[0].x && unsortedNow.y === fs[0].y);

  // ---- the menu of a frame's head is the folder's ----
  await app.rightClick({ 'element-6066-11e4-a52e-4f735466cecf': head });
  const items = await menuItems(app);
  check(
    'the menu of a frame’s head is the folder’s: Rename, Snippets from outside come here, Delete',
    ['Rename', 'Snippets from outside come here', 'Delete'].every((w) => items.some((i) => i.startsWith(w))),
    items.join(' | '),
  );
  await choose(app, 'Snippets from outside come here');
  fs = await until(() => frames(app), (f) => f.find((x) => x.name === 'Greek')?.receives);
  check('made the folder that receives from there, its frame is marked so', fs.find((f) => f.name === 'Greek').receives && !fs.find((f) => f.name === 'Unsorted').receives);
  await app.screenshot('notebook-surface-5-receives');

  // ---- New snippet here, in a frame ----
  const gr = fs.find((f) => f.name === 'Greek');
  const x = Math.round(gr.screen.right - 20);
  const y = Math.round(gr.screen.bottom - 15);
  await rightClickAt(app, x, y);
  const ground = await menuItems(app);
  check('the menu of a frame’s ground offers New snippet here', ground.some((i) => i.startsWith('New snippet here')), ground.join(' | '));
  await choose(app, 'New snippet here');
  await app.waitFor('[data-note-beside] [data-note-editor]', 5000).catch(() => {});
  const made = await until(() => folders(app), (f) => f.find((x) => x.name === 'Greek')?.count === '2');
  check(
    'it is a snippet of that folder, opened beside the surface',
    made.find((x) => x.name === 'Greek')?.count === '2' && (await app.exists('[data-note-beside] [data-note-editor]')),
    JSON.stringify(made),
  );
  await app.click('[data-note-beside] [data-close-note]');
  await sleep(300);

  // ---- two presses open a card beside ----
  const athens = await app.exec(`return Array.from(document.querySelectorAll('${SURFACE} [data-card]')).find((c) => c.getAttribute('aria-label') === 'Athens')`);
  await app.exec(`arguments[0].dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))`, athens);
  await app.waitFor('[data-note-beside] [data-note-name]', 5000).catch(() => {});
  check('two presses on a card open its snippet beside the surface', (await app.exec(`return document.querySelector('[data-note-beside] [data-note-name]')?.value ?? document.querySelector('[data-note-beside] [data-note-name]')?.textContent ?? ''`)).includes('Athens'));
  await app.screenshot('notebook-surface-6-opened');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (e) {
  console.error(e);
  await app.screenshot('notebook-surface-failed').catch(() => {});
  checks.push({ name: 'the script ran through', ok: false });
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(failed.length ? `\n${failed.length} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
