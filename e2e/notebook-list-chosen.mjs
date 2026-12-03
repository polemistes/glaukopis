// Several snippets chosen in the list at the left and put on the surface
// together, and a folder dragged onto the surface
// (`src/lib/home/SnippetsRows.svelte`, `src/lib/surface/dropping.ts`): a
// press chooses one row, Ctrl and a press one more, Shift and a press all
// from the one pressed last, and Shift with the arrow down the same by the
// keys; what is chosen is marked; dragged by one of them, all of them lie on
// the surface in lines, none over another, each still in its folder, and the
// one not chosen does not; a folder dragged by its row onto the surface has
// what it holds and has no place laid out there, what lay there already
// staying where it lay, its stack as a stack, in the order the list shows
// them; the first folder is dragged so too, and stays first; a folder let
// go over a stack lies on the ground, nothing of it going into the stack;
// laying out a folder is one step of undo; and no errors in the page.
// Screenshots in e2e/output/notebook-list-chosen-<n>-<what>.png.

import { mkdtempSync, rmSync } from 'node:fs';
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

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-notebook-list-chosen-'));
const SURFACE = '[data-surface]';
const PANE = '[data-projects-pane]';
const LIST = `${PANE} [data-snippets-folders]`;
const FOLDERS = `${LIST} [data-row-kind="folder"]`;
/** The usual size of a card on the surface. */
const CARD = { width: 240, height: 150 };

const read = (app) => app.exec(`return window.__glaukopisNotebook.read()`);
/** The snippets and stacks of these names, by name: id, folder, stack and place. */
async function things(app, names) {
  const r = await read(app);
  return Object.fromEntries(
    names.map((name) => {
      const s = r.snippets.find((x) => x.name === name) ?? r.stacks.find((x) => x.name === name);
      return [name, s ? { id: s.id, box: s.box, in: s.in, at: s.at } : null];
    }),
  );
}
const row = (app, key) => app.exec(`return document.querySelector('${PANE} [data-row="${key}"]')`);
/** The names of the rows chosen in the list, top to bottom. */
const chosen = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('${LIST} [data-chosen]')).map((r) => r.querySelector('.words').textContent.trim())`);
/** A row pressed with keys held, as the page sees such a press. */
const pressWith = (app, key, mods) =>
  app.exec(
    `const el = document.querySelector('${PANE} [data-row="' + arguments[0] + '"]');
     const box = el.getBoundingClientRect();
     const common = { bubbles: true, cancelable: true, composed: true, clientX: box.left + box.width / 2, clientY: box.top + box.height / 2, view: window, ...arguments[1] };
     el.dispatchEvent(new PointerEvent('pointerdown', { ...common, button: 0, buttons: 1, pointerType: 'mouse', isPrimary: true }));
     el.focus();
     window.dispatchEvent(new PointerEvent('pointerup', { ...common, button: 0, buttons: 0, pointerType: 'mouse', isPrimary: true }));
     el.dispatchEvent(new MouseEvent('click', { ...common, button: 0 }));
     return null;`,
    key,
    mods,
  );
/** Drags something to a point of the window. */
async function dragTo(app, from, x, y) {
  const at = await app.exec(
    `const r = arguments[0].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }`,
    from,
  );
  await app.drag(from, { dx: Math.round(x - at.x), dy: Math.round(y - at.y) });
  await sleep(900);
}
const surfacePoint = (app, dx, dy) =>
  app.exec(`const r = document.querySelector('${SURFACE}').getBoundingClientRect(); return { x: r.left + arguments[0], y: r.top + arguments[1] }`, dx, dy);
/** Whether none of these places lies over another, each a card of the usual size. */
const apart = (places) =>
  places.every((a, i) => places.every((b, j) => i === j || Math.abs(a.x - b.x) >= CARD.width || Math.abs(a.y - b.y) >= CARD.height));
const same = (a, b) => !!a && !!b && a.x === b.x && a.y === b.y;

const app = await App.launch({ dataDir, keepData: true, width: 1440, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');

  // ---- Snippets: Greek with five hymns; Unsorted with a stack of two notes and a third loose; Latin with two odes ----
  await app.keys(['Control', '3']);
  await app.waitFor('[data-notebook-empty]', 8000);
  const folder = async (name) => {
    await app.click(`${PANE} [data-new-box]`);
    await app.waitFor(`${LIST} [data-naming]`, 3000);
    await app.keys(name);
    await app.press('Enter');
    await sleep(400);
    return (await read(app)).boxes.find((b) => b.name === name).id;
  };
  const greek = await folder('Greek');
  const latin = await folder('Latin');
  await app.exec(`window.__glaukopisNotebook.makeSnippets(5, 'Hymn', '', arguments[0])`, greek);
  await app.exec(`window.__glaukopisNotebook.makeSnippets(2, 'Ode', '', arguments[0])`, latin);
  const notes = await app.exec(`return window.__glaukopisNotebook.makeSnippets(3, 'Note')`);
  const pages = await app.exec(`return window.__glaukopisNotebook.stack(arguments[0], 'Pages')`, notes.slice(0, 2));
  await app.click(`${PANE} [data-snippets-row]`);
  await app.waitFor(SURFACE, 8000);
  await sleep(600);
  await app.click(`${FOLDERS}[data-box-row="${greek}"] .fold`);
  await sleep(400);
  const HYMNS = ['Hymn 1', 'Hymn 2', 'Hymn 3', 'Hymn 4', 'Hymn 5'];
  let hymns = await things(app, HYMNS);
  const key = (name) => `sn:${hymns[name].id}`;

  // ---- chosen by presses ----
  await app.click(await row(app, key('Hymn 5')));
  await sleep(300);
  check('a row pressed is chosen alone', (await chosen(app)).join() === 'Hymn 5', (await chosen(app)).join());
  await pressWith(app, key('Hymn 3'), { ctrlKey: true });
  check('Ctrl and a press chooses one more', (await until(() => chosen(app), (c) => c.length === 2)).join() === 'Hymn 5,Hymn 3', (await chosen(app)).join());
  await pressWith(app, key('Hymn 1'), { shiftKey: true });
  check('Shift and a press chooses all from the one pressed last', (await until(() => chosen(app), (c) => c.length === 3)).join() === 'Hymn 3,Hymn 2,Hymn 1', (await chosen(app)).join());
  await pressWith(app, key('Hymn 5'), { ctrlKey: true });
  const four = await until(() => chosen(app), (c) => c.length === 4);
  check('and Ctrl one more again: four chosen, marked', four.join() === 'Hymn 5,Hymn 3,Hymn 2,Hymn 1', four.join());
  await app.screenshot('notebook-list-chosen-1-chosen');

  // ---- dragged together onto the surface ----
  let to = await surfacePoint(app, 80, 90);
  await dragTo(app, await row(app, key('Hymn 2')), to.x, to.y);
  hymns = await until(() => things(app, HYMNS), (h) => ['Hymn 1', 'Hymn 2', 'Hymn 3', 'Hymn 5'].every((n) => h[n].at));
  const lying = ['Hymn 5', 'Hymn 3', 'Hymn 2', 'Hymn 1'].map((n) => hymns[n].at);
  check('dragged by one of them, all that is chosen lies on the surface', lying.every(Boolean), JSON.stringify(lying));
  check('in a line, none over another', lying.every(Boolean) && apart(lying) && lying.every((p) => p.y === lying[0].y), JSON.stringify(lying));
  check('the one not chosen does not', hymns['Hymn 4'].at === null);
  check('and each is still in its folder', HYMNS.every((n) => hymns[n].box === greek && hymns[n].in === null));
  await app.screenshot('notebook-list-chosen-2-dragged');

  // ---- chosen by the keys ----
  await app.click(await row(app, key('Hymn 4')));
  await sleep(300);
  await app.keys(['Shift', 'ArrowDown']);
  await sleep(200);
  await app.keys(['Shift', 'ArrowDown']);
  const byKeys = await until(() => chosen(app), (c) => c.length === 3);
  check('Shift and the arrow down chooses from the row chosen to the one gone to', byKeys.join() === 'Hymn 4,Hymn 3,Hymn 2', byKeys.join());
  await app.press('ArrowUp');
  check('an arrow alone chooses the row gone to alone', (await until(() => chosen(app), (c) => c.length === 1)).join() === 'Hymn 3', (await chosen(app)).join());

  // ---- a folder dragged onto the surface ----
  const before = hymns;
  to = await surfacePoint(app, 80, 330);
  await dragTo(app, await row(app, `sf:${greek}`), to.x, to.y);
  hymns = await until(() => things(app, HYMNS), (h) => !!h['Hymn 4'].at);
  check('a folder dragged onto the surface has what it holds and had no place laid out there', !!hymns['Hymn 4'].at, JSON.stringify(hymns['Hymn 4']));
  check('what lay there already stays where it lay', ['Hymn 1', 'Hymn 2', 'Hymn 3', 'Hymn 5'].every((n) => same(hymns[n].at, before[n].at)));
  check('and it is all still in the folder', HYMNS.every((n) => hymns[n].box === greek && hymns[n].in === null));
  check('the folder stands where it stood among the folders', (await read(app)).boxes.map((b) => b.name || 'Unsorted').join() === 'Unsorted,Greek,Latin', (await read(app)).boxes.map((b) => b.name).join());

  // ---- the first folder, with a stack in it ----
  to = await surfacePoint(app, 80, 520);
  await dragTo(app, await row(app, 'sf:first'), to.x, to.y);
  let first = await until(() => things(app, ['Pages', 'Note 1', 'Note 2', 'Note 3']), (f) => !!f['Pages'].at && !!f['Note 3'].at);
  check('the first folder dragged onto the surface is laid out too, its stack as a stack', !!first['Pages'].at && !!first['Note 3'].at && first['Note 1'].in === pages && first['Note 1'].at === null && first['Note 2'].in === pages, JSON.stringify(first));
  check('and stays first', (await read(app)).boxes[0].id === 'first');
  check('in the order the list shows them: the stack, then the snippet beside it', first['Pages'].at.y === first['Note 3'].at.y && first['Note 3'].at.x > first['Pages'].at.x, JSON.stringify([first['Pages'].at, first['Note 3'].at]));
  await app.screenshot('notebook-list-chosen-3-folders');

  // ---- a folder let go over a stack lies on the ground ----
  const stack = await app.exec(`const r = document.querySelector('${SURFACE} [data-stack="${pages}"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }`);
  await dragTo(app, await row(app, `sf:${latin}`), stack.x, stack.y);
  const odes = await until(() => things(app, ['Ode 1', 'Ode 2']), (o) => !!o['Ode 1'].at && !!o['Ode 2'].at);
  check('a folder let go over a stack is laid out on the ground: nothing of it goes into the stack', !!odes['Ode 1'].at && !!odes['Ode 2'].at && odes['Ode 1'].in === null && odes['Ode 2'].in === null && odes['Ode 1'].box === latin, JSON.stringify(odes));
  check('the newest first, as the list has them', odes['Ode 2'].at.x < odes['Ode 1'].at.x && odes['Ode 2'].at.y === odes['Ode 1'].at.y, JSON.stringify([odes['Ode 2'].at, odes['Ode 1'].at]));
  const shown = await app.exec(`return document.querySelectorAll('${SURFACE} [data-card]').length`);
  check('everything laid out is drawn on the surface', shown >= 8, `${shown}`);
  await app.screenshot('notebook-list-chosen-4-over-a-stack');

  // ---- one step of undo takes a folder's laying out back ----
  await app.click(SURFACE);
  await app.keys(['Control', 'z']);
  const undone = await until(() => things(app, ['Ode 1', 'Ode 2']), (o) => !o['Ode 1'].at && !o['Ode 2'].at);
  check('laying out a folder is one step of undo', !undone['Ode 1'].at && !undone['Ode 2'].at, JSON.stringify(undone));

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (e) {
  console.error(e);
  await app.screenshot('notebook-list-chosen-failed').catch(() => {});
  checks.push({ name: 'the script ran through', ok: false });
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(failed.length ? `\n${failed.length} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
