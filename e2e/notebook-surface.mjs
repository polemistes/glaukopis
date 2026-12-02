// The one surface of Snippets filled from the list at the left
// (docs/plans/the-surface-filled-from-the-list.md): a folder unfolded in the
// list shows its snippets; a snippet's row dragged onto the surface lies
// there, is still in its folder, and its row is marked; its card dragged onto
// another folder's row is in that folder and lies on the surface no more; and
// no errors in the page. Screenshots in e2e/output/notebook-surface-<n>-<what>.png.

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
const LIST = '[data-projects-pane] [data-snippets-folders]';
const FOLDERS = `${LIST} [data-row-kind="folder"]`;

/** What the tree holds, as the page reads it. */
const read = (app) => app.exec(`return window.__glaukopisNotebook.read()`);
/** A snippet or a stack by its name: its id, folder (by name), the stack it is in, and where it lies. */
async function thing(app, name) {
  const r = await read(app);
  const s = r.snippets.find((x) => x.name === name) ?? r.stacks.find((x) => x.name === name);
  if (!s) return null;
  const box = r.boxes.find((b) => b.id === s.box);
  return { id: s.id, box: box?.name || 'Unsorted', in: s.in, at: s.at };
}
const card = (app, id) => app.exec(`return document.querySelector('${SURFACE} [data-card="${id}"]')`);
const folderRow = (app, name) => app.findByText(`${FOLDERS} .name`, name);
/** The rows under a folder in the list: the words of each snippet or stack, and whether it is marked. */
const rowsUnder = (app, folderId) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${LIST} [data-row-parent="sf:${folderId}"]')).map((r) =>
       r.querySelector('.words').textContent.trim() + (r.querySelector('[data-lies-on]') ? ' ↗' : ''))`,
  );
const row = (app, key) => app.exec(`return document.querySelector('${LIST} [data-row="${key}"]')`);
/** Drags something to a point of the window. */
async function dragTo(app, from, x, y) {
  const at = await app.exec(
    `const r = arguments[0].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }`,
    from,
  );
  await app.drag(from, { dx: Math.round(x - at.x), dy: Math.round(y - at.y) });
  await sleep(600);
}
/** A point of the surface, from its top left corner. */
const surfacePoint = (app, dx, dy) =>
  app.exec(`const r = document.querySelector('${SURFACE}').getBoundingClientRect(); return { x: r.left + arguments[0], y: r.top + arguments[1] }`, dx, dy);

const app = await App.launch({ dataDir, keepData: true, width: 1440, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.keys(['Control', '3']);
  await app.waitFor('[data-notebook-empty]', 8000);

  // ---- a folder Greek, three snippets in Unsorted and two in Greek ----
  await app.click('[data-projects-pane] [data-new-box]');
  await app.waitFor(`${LIST} [data-naming]`, 3000);
  await app.keys('Greek');
  await app.press('Enter');
  await sleep(400);
  const greek = (await read(app)).boxes.find((b) => b.name === 'Greek').id;
  await app.exec(`window.__glaukopisNotebook.makeSnippets(3, 'Note')`);
  await app.exec(`window.__glaukopisNotebook.makeSnippets(2, 'Hymn', '', arguments[0])`, greek);
  await app.click('[data-projects-pane] [data-snippets-row]');
  await app.waitFor(SURFACE, 8000);
  await sleep(500);

  // ---- a folder unfolded shows its snippets ----
  check('folded at first, the folders show nothing under them', (await rowsUnder(app, 'first')).length === 0 && (await rowsUnder(app, greek)).length === 0);
  await app.click(`${FOLDERS}[data-box-row="${greek}"] .fold`);
  await sleep(400);
  let under = await rowsUnder(app, greek);
  check('a folder unfolded shows its snippets, the newest first', under.join() === 'Hymn 2,Hymn 1', under.join(', '));
  await app.screenshot('notebook-surface-1-unfolded');

  // ---- a row dragged onto the surface ----
  const hymn = await thing(app, 'Hymn 1');
  const to = await surfacePoint(app, 260, 200);
  await dragTo(app, await row(app, `sn:${hymn.id}`), to.x, to.y);
  const lying = await until(() => thing(app, 'Hymn 1'), (x) => !!x.at);
  check('a snippet’s row dragged onto the surface lies there', !!lying.at && !!(await card(app, hymn.id)), JSON.stringify(lying));
  check('and is still in its folder', lying.box === 'Greek' && lying.in === null);
  under = await until(() => rowsUnder(app, greek), (u) => u.includes('Hymn 1 ↗'));
  check('and its row in the list is marked', under.join() === 'Hymn 2,Hymn 1 ↗', under.join(', '));
  await app.screenshot('notebook-surface-2-dragged-out');

  // ---- its card dragged onto another folder's row ----
  await app.drag(await card(app, hymn.id), await folderRow(app, 'Unsorted'));
  await sleep(600);
  const put = await thing(app, 'Hymn 1');
  check('its card dragged onto another folder’s row is in that folder', put.box === 'Unsorted' && put.in === null, JSON.stringify(put));
  check('and lies on the surface no more', put.at === null && !(await card(app, hymn.id)));
  under = await rowsUnder(app, greek);
  check('and stands no more under the folder it left', under.join() === 'Hymn 2', under.join(', '));
  await app.screenshot('notebook-surface-3-put-away');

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
