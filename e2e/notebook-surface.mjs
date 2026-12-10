// The one surface of Snippets filled from the list at the left
// (docs/plans/the-surface-filled-from-the-list.md): nothing called New on it,
// and the line of an empty surface; a folder unfolded in the list shows its
// snippets; a snippet's row dragged onto the surface lies there, is still in
// its folder, and its row is marked; its card dragged onto another folder's
// row is in that folder and lies on the surface no more; Remove from surface
// takes a card off and deletes nothing; Spread out on the surface, on a
// folder and on a stack, places what they hold, seen in the view after; a
// surface left looking at empty ground shows all when Snippets is shown
// again; an element of a document dragged from the list lies on the surface as
// a copy, the document unchanged, and with Ctrl is moved; a document dragged
// from the list lies on the surface as one stack with its name, holding what
// the document holds, the document unchanged, with Ctrl held too; and no errors
// in the page. Screenshots in e2e/output/notebook-surface-<n>-<what>.png.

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

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-notebook-surface-'));
const SURFACE = '[data-surface]';
const PANE = '[data-projects-pane]';
const LIST = `${PANE} [data-snippets-folders]`;
const FOLDERS = `${LIST} [data-row-kind="folder"]`;

/** What the tree holds, as the page reads it. */
const read = (app) => app.exec(`return window.__glaukopisNotebook.read()`);
/** A snippet or a stack by its name: its id, folder (by name), the stack it is in, and where it lies. */
async function thing(app, name) {
  const r = await read(app);
  const s = r.snippets.find((x) => x.name === name) ?? r.stacks.find((x) => x.name === name);
  if (!s) return null;
  const box = r.boxes.find((b) => b.id === s.box);
  return { id: s.id, box: box?.name || 'Unsorted', in: s.in, at: s.at, snippets: s.snippets, stacks: s.stacks };
}
/** How many snippets and stacks have this name. */
const howMany = async (app, name) => {
  const r = await read(app);
  return r.snippets.filter((x) => x.name === name).length + r.stacks.filter((x) => x.name === name).length;
};
const card = (app, id) => app.exec(`return document.querySelector('${SURFACE} [data-card="${id}"], ${SURFACE} [data-stack="${id}"]')`);
/** Whether a card or a stack is drawn within the surface as it is seen. */
const inView = (app, id) =>
  app.exec(
    `const k = document.querySelector('${SURFACE} [data-card="${id}"], ${SURFACE} [data-stack="${id}"]');
     if (!k) return false;
     const r = k.getBoundingClientRect(), s = document.querySelector('${SURFACE}').getBoundingClientRect();
     return r.right > s.left && r.left < s.right && r.bottom > s.top && r.top < s.bottom;`,
  );
const folderRow = (app, name) => app.findByText(`${FOLDERS} .name`, name);
/** The rows under a folder or a stack in the list: the words of each, and whether it is marked. */
const rowsUnder = (app, key) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${LIST} [data-row-parent="${key}"]')).map((r) =>
       r.querySelector('.words').textContent.trim() + (r.querySelector('[data-lies-on]') ? ' ↗' : ''))`,
  );
const row = (app, key) => app.exec(`return document.querySelector('${PANE} [data-row="${key}"]')`);
/** The rows of a document's elements in the list, by their names. */
const elementRows = (app, project) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${PANE} [data-row^="e:${project}/"]')).map((r) => r.querySelector('.name').textContent.trim())`,
  );
const elementRow = (app, project, name) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${PANE} [data-row^="e:${project}/"]')).find((r) => r.querySelector('.name').textContent.trim() === arguments[0]) ?? null`,
    name,
  );
/** Drags something to a point of the window, with keys held where given. */
async function dragTo(app, from, x, y, keys) {
  const at = await app.exec(
    `const r = arguments[0].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }`,
    from,
  );
  await app.drag(from, { dx: Math.round(x - at.x), dy: Math.round(y - at.y) }, keys ? { keys } : {});
  await sleep(900);
}
/** A point of the surface, from its top left corner. */
const surfacePoint = (app, dx, dy) =>
  app.exec(`const r = document.querySelector('${SURFACE}').getBoundingClientRect(); return { x: r.left + arguments[0], y: r.top + arguments[1] }`, dx, dy);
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
  await sleep(600);
}
const showSnippets = async (app) => {
  await app.click(`${PANE} [data-snippets-row]`);
  await app.waitFor(SURFACE, 8000);
  await sleep(600);
};

const app = await App.launch({ dataDir, keepData: true, width: 1440, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');

  // ---- a document, Wrath: Anger with Fury under it, and Grief ----
  await app.beginProject();
  await app.type('dialog input', 'Wrath');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.click('.diagram .node.root');
  const add = async (where, name) => {
    await app.keys(where === 'under' ? ['Alt', 'Shift', 'Enter'] : ['Alt', 'Enter']);
    await app.waitFor('.diagram .node.renaming .prose', 3000);
    await sleep(120);
    await app.keys(name);
    await app.press('Enter');
    await app.waitGone('.diagram .node.renaming', 3000);
    await sleep(80);
  };
  await add('under', 'Anger');
  await add('under', 'Fury');
  await app.clickText('.diagram .node .caption .name', 'Anger');
  await sleep(150);
  await add('after', 'Grief');
  await sleep(800);
  const project = await app.execAsync(
    `return (await window.__TAURI_INTERNALS__.invoke('project_list')).find((p) => p.name === 'Wrath')?.id ?? null`,
  );

  // ---- Snippets: a folder Greek, three snippets in Unsorted and two in Greek ----
  await app.keys(['Control', '3']);
  await app.waitFor('[data-notebook-empty]', 8000);
  await app.click(`${PANE} [data-new-box]`);
  await app.waitFor(`${LIST} [data-naming]`, 3000);
  await app.keys('Greek');
  await app.press('Enter');
  await sleep(400);
  const greek = (await read(app)).boxes.find((b) => b.name === 'Greek').id;
  await app.exec(`window.__glaukopisNotebook.makeSnippets(3, 'Note')`);
  await app.exec(`window.__glaukopisNotebook.makeSnippets(2, 'Hymn', '', arguments[0])`, greek);
  await showSnippets(app);

  check('nothing waits on the surface: there is no New', !(await app.exists('[data-pile]')));
  const empty = await app.exec(`return document.querySelector('${SURFACE} [data-surface-empty]')?.textContent.trim() ?? null`);
  check('an empty surface says where things come from', empty === 'Drag snippets and stacks here from the list.', empty);
  await app.screenshot('notebook-surface-1-empty');

  // ---- a folder unfolded shows its snippets ----
  check('folded at first, the folders show nothing under them', (await rowsUnder(app, 'sf:first')).length === 0 && (await rowsUnder(app, `sf:${greek}`)).length === 0);
  await app.click(`${FOLDERS}[data-box-row="${greek}"] .fold`);
  await sleep(400);
  let under = await rowsUnder(app, `sf:${greek}`);
  check('a folder unfolded shows its snippets, the newest first', under.join() === 'Hymn 2,Hymn 1', under.join(', '));

  // ---- a row dragged onto the surface ----
  const hymn = await thing(app, 'Hymn 1');
  let to = await surfacePoint(app, 260, 200);
  await dragTo(app, await row(app, `sn:${hymn.id}`), to.x, to.y);
  const lying = await until(() => thing(app, 'Hymn 1'), (x) => !!x.at);
  check('a snippet’s row dragged onto the surface lies there', !!lying.at && !!(await card(app, hymn.id)), JSON.stringify(lying));
  check('and is still in its folder', lying.box === 'Greek' && lying.in === null);
  under = await until(() => rowsUnder(app, `sf:${greek}`), (u) => u.includes('Hymn 1 ↗'));
  check('and its row in the list is marked', under.join() === 'Hymn 2,Hymn 1 ↗', under.join(', '));
  await app.screenshot('notebook-surface-2-dragged-out');

  // ---- its card dragged onto another folder's row ----
  await app.drag(await card(app, hymn.id), await folderRow(app, 'Unsorted'));
  await sleep(600);
  const put = await thing(app, 'Hymn 1');
  check('its card dragged onto another folder’s row is in that folder', put.box === 'Unsorted' && put.in === null, JSON.stringify(put));
  check('and lies on the surface no more', put.at === null && !(await card(app, hymn.id)));
  under = await rowsUnder(app, `sf:${greek}`);
  check('and stands no more under the folder it left', under.join() === 'Hymn 2', under.join(', '));

  // ---- Remove from surface ----
  const two = await thing(app, 'Hymn 2');
  to = await surfacePoint(app, 300, 220);
  await dragTo(app, await row(app, `sn:${two.id}`), to.x, to.y);
  await until(() => thing(app, 'Hymn 2'), (x) => !!x.at);
  await app.rightClick(await card(app, two.id));
  const items = await menuItems(app);
  check('the menu of a card on the surface offers Remove from surface', items.includes('Remove from surface'), items.join(' | '));
  await choose(app, 'Remove from surface');
  const removed = await thing(app, 'Hymn 2');
  check('Remove from surface takes the card off and deletes nothing, where it is kept unchanged', !!removed && removed.at === null && removed.box === 'Greek' && !(await card(app, two.id)), JSON.stringify(removed));

  // ---- Spread out on the surface: a folder, and a stack ----
  await app.rightClick(await folderRow(app, 'Greek'));
  check('a folder’s menu in the list offers Spread out on the surface', (await menuItems(app)).includes('Spread out on the surface'));
  await choose(app, 'Spread out on the surface');
  const spread = await until(() => thing(app, 'Hymn 2'), (x) => !!x.at);
  check('Spread out on a folder places what it holds', !!spread.at);
  check('and it is seen in the view', await until(() => inView(app, two.id), (v) => v));
  const notes = (await read(app)).snippets.filter((s) => s.name === 'Note 1' || s.name === 'Note 2').map((s) => s.id);
  const pages = await app.exec(`return window.__glaukopisNotebook.stack(arguments[0], 'Pages')`, notes);
  await app.click(`${FOLDERS}[data-box-row="first"] .fold`);
  await sleep(400);
  await app.rightClick(await row(app, `ss:${pages}`));
  check('a stack’s row offers Spread out on the surface alone', JSON.stringify(await menuItems(app)) === JSON.stringify(['Spread out on the surface']));
  await choose(app, 'Spread out on the surface');
  const note1 = await until(() => thing(app, 'Note 1'), (x) => !!x.at);
  const note2 = await thing(app, 'Note 2');
  check('Spread out on a stack places what it holds, which stays in the stack', !!note1.at && !!note2.at && note1.in === pages && note2.in === pages, JSON.stringify([note1, note2]));
  check('and it is seen in the view', (await until(() => inView(app, note1.id), (v) => v)) && (await inView(app, note2.id)));
  await app.screenshot('notebook-surface-3-spread');

  // ---- left looking at empty ground, shown again: all of it ----
  // The ground dragged from near its lower right corner, far up and to the left, three times.
  const corner = await app.exec(`const r = document.querySelector('${SURFACE}').getBoundingClientRect(); return { x: Math.round(r.width / 2 - 40), y: Math.round(r.height / 2 - 60) }`);
  for (let i = 0; i < 3; i++) {
    await app.drag(SURFACE, { dx: -900, dy: -600 }, { fromX: corner.x, fromY: corner.y });
    await sleep(300);
  }
  await sleep(800);
  const offAll = !(await inView(app, note1.id)) && !(await inView(app, two.id));
  await app.keys(['Control', '1']);
  await sleep(800);
  await showSnippets(app);
  check('a surface left looking at empty ground shows all when Snippets is shown again', offAll && (await until(() => inView(app, note1.id), (v) => v)), `${offAll}`);

  // ---- elements of a document, from the list ----
  await app.click(`${PANE} [data-row="p:${project}"] .fold`);
  const els = await until(() => elementRows(app, project), (e) => e.length >= 2, 8000);
  check('the document’s elements stand in the list under its row', els.includes('Anger') && els.includes('Grief'), els.join(', '));
  to = await surfacePoint(app, 120, 520);
  await dragTo(app, await elementRow(app, project, 'Anger'), to.x, to.y);
  const anger = await until(() => thing(app, 'Anger'), (x) => !!x?.at, 8000);
  check('an element dragged from the list lies on the surface as a copy', !!anger?.at && !!(await card(app, anger.id)), JSON.stringify(anger));
  check('and the document still holds it', (await until(() => elementRows(app, project), (e) => e.includes('Anger'))).includes('Anger'));
  to = await surfacePoint(app, 420, 520);
  await dragTo(app, await elementRow(app, project, 'Grief'), to.x, to.y, ['Control']);
  const grief = await until(() => thing(app, 'Grief'), (x) => !!x?.at, 8000);
  const after = await until(() => elementRows(app, project), (e) => !e.includes('Grief'), 8000);
  check('with Ctrl it is moved: on the surface, and gone from the document', !!grief?.at && !after.includes('Grief'), after.join(', '));
  await app.screenshot('notebook-surface-4-elements');

  // ---- a whole document, copied with Ctrl held too ----
  const before = await elementRows(app, project);
  to = await surfacePoint(app, 700, 520);
  await dragTo(app, await row(app, `p:${project}`), to.x, to.y, ['Control']);
  const wrath = await until(() => thing(app, 'Wrath'), (x) => !!x?.at, 8000);
  const held = wrath ? [...wrath.snippets, ...wrath.stacks] : [];
  const r = await read(app);
  const names = held.map((id) => r.snippets.find((x) => x.id === id)?.name ?? r.stacks.find((x) => x.id === id)?.name);
  check('a document dragged onto the surface lies there as one stack with its name, holding what it holds', !!wrath?.at && names.join() === 'Anger', JSON.stringify(names));
  const now = await elementRows(app, project);
  check('copied with Ctrl held too: the document unchanged', JSON.stringify(now) === JSON.stringify(before) && (await howMany(app, 'Anger')) === 2, now.join(', '));
  await app.screenshot('notebook-surface-5-project');

  check('still, nothing called New anywhere', !(await app.exists('[data-pile]')));
  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (e) {
  console.error(e);
  await app.screenshot('notebook-surface-failed').catch(() => {});
  checks.push({ name: 'the script ran through', ok: false });
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(failed.length ? `\n${failed.length} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
