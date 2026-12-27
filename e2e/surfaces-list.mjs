// The surfaces as things of their own in the list at the left
// (docs/plans/the-inbox-and-surfaces.md, stage 2): the row Surfaces stands
// first, above the Inbox, folded at the start. New surface, from the + at
// the head of the list, from the menu of the row and from the row's own +,
// names the surface at once in its row and shows it in the window; the
// surfaces stand by name, the one shown marked. A press on a surface shows
// it. The keys of the list walk through these rows: F2 renames in the row,
// which the surface shown follows, a letter begins a new name, Delete
// deletes after asking and leaves the view where the surface was shown,
// Ctrl+Z brings it back. A deleted surface is listed under Deleted
// surfaces in the menu of the row, and brought back from there. A surface
// is no document: none of them stands among the documents, and each is
// kept in surfaces/ of the data folder and not in projects/. Started
// again, the application shows the surface it was left at, the row folded
// over it, and unfolded the surfaces as they were left. No errors in the
// page. Screenshots in e2e/output/surfaces-list-<n>-<what>.png.

import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** Waits, at most `ms`, until `probe` gives what `ok` takes; gives the last it gave. */
async function until(probe, ok, ms = 8000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(150);
    got = await probe();
  }
  return got;
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-surfaces-list-'));

const LIST = '[data-projects-pane]';
const SURFACES = `${LIST} [data-surfaces-row]`;
const ROWS = `${LIST} [data-surface-row]`;
const NAMING = `${LIST} [data-surfaces] [data-naming]`;
// The surface as it is shown: its page says its name to what reads the window.
const PAGE = '[data-surface-cards]';

/** The surfaces under their row, top to bottom: id, name, whether marked as shown. */
const surfaces = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${ROWS}')).map((r) => ({ id: r.dataset.surfaceRow, name: r.querySelector('.name').textContent.trim(), on: r.hasAttribute('data-current') }))`,
  );
const names = async (app) => (await surfaces(app)).map((s) => s.name).join('|');
const rowOf = (app, name) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${ROWS}')).find((r) => r.querySelector('.name').textContent.trim() === arguments[0]) ?? null`,
    name,
  );
/** The name the surface shown in the window says; nothing where none is shown. */
const shownName = (app) => app.exec(`return document.querySelector('${PAGE}')?.getAttribute('aria-label') ?? null`);
const hash = (app) => app.exec(`return location.hash`);
/** The row that has the focus in the list, by its key. */
const focusedRow = (app) => app.exec(`return document.activeElement?.closest?.('[data-row]')?.dataset.row ?? null`);
/** The folders of surfaces on disk: those kept, by id. */
const onDisk = () => (existsSync(join(dataDir, 'surfaces')) ? readdirSync(join(dataDir, 'surfaces')).filter((n) => !n.startsWith('.')) : []);

async function menuItems(app) {
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  await sleep(150);
  return app.exec(`return Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).map((m) => m.textContent.trim())`);
}
/** Names what is being named in the row, and waits for it to stand among the surfaces. */
async function nameIt(app, name) {
  await app.waitFor(NAMING, 3000);
  await app.keys(name);
  await app.press('Enter');
  await until(() => surfaces(app), (s) => s.some((x) => x.name === name));
}
/** Gives the focus to a row of the list, an element or what selects it, as the keys would come to it. */
async function focusRow(app, row) {
  await app.exec(`(typeof arguments[0] === 'string' ? document.querySelector(arguments[0]) : arguments[0]).focus(); return null;`, row);
  await sleep(150);
}

let letters = null;

// ---- Run 1 ----
let app = await App.launch({ dataDir, keepData: true, width: 1360, height: 880 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.waitFor(SURFACES, 10000);

  // First in the list, above the Inbox, and folded at the start.
  const first = await app.exec(
    `const rows = Array.from(document.querySelectorAll('${LIST} [data-row]'));
     return { first: rows[0]?.dataset.row, second: rows[1]?.dataset.row, name: rows[0]?.querySelector('.name')?.textContent.trim() };`,
  );
  check('the row Surfaces stands first in the list, above the Inbox', first.first === 'h:surfaces' && first.second === 'f:inbox' && first.name === 'Surfaces', JSON.stringify(first));
  check('it is folded at the start, with nothing under it', (await surfaces(app)).length === 0 && (await app.attr(SURFACES, 'aria-expanded')) === 'false');

  // New surface from the + at the head of the list: named at once in its row, and shown.
  await app.click('[data-projects-new]');
  const offered = await menuItems(app);
  check('the menu at the head of the list offers New surface', offered.includes('New surface'), offered.join(', '));
  await app.clickText('.menu [role^="menuitem"]', 'New surface');
  await app.waitFor(NAMING, 3000);
  check('the row unfolds and the new surface is named at once, in its row', await app.exec(`return document.activeElement === document.querySelector('${NAMING}')`));
  await app.screenshot('surfaces-list-1-naming');
  await nameIt(app, 'Letters to sort');
  await app.waitFor(PAGE, 8000);
  let shown = await until(() => shownName(app), (n) => n === 'Letters to sort');
  let rows = await surfaces(app);
  letters = rows[0]?.id ?? null;
  check('the new surface is shown in the window, by its name', shown === 'Letters to sort', String(shown));
  check('its row stands under Surfaces, marked as the one shown', rows.length === 1 && rows[0].on, JSON.stringify(rows));
  check('the place of the window is the surface', (await hash(app)) === `#/surface/${letters}`, await hash(app));
  check('nothing lies on it yet', await app.exists(`${PAGE} [data-surface-empty]`));

  // A second from the menu of the row, a third from the row's own +: they stand by name.
  await app.rightClick(SURFACES);
  const ofRow = await menuItems(app);
  check('the menu of the row offers New surface, those deleted, folding and Unfolded at start', ['New surface', '0 deleted surfaces', 'Fold', 'Unfolded at start'].every((label) => ofRow.includes(label)), ofRow.join(', '));
  await app.clickText('.menu [role^="menuitem"]', 'New surface');
  await nameIt(app, 'The order of part two');
  await until(() => shownName(app), (n) => n === 'The order of part two');
  check('a second is made from the menu of the row, and shown in its turn', (await shownName(app)) === 'The order of part two');
  await app.hover(SURFACES);
  await app.click(`${SURFACES} [data-new-surface]`);
  await nameIt(app, 'An overview');
  await until(() => shownName(app), (n) => n === 'An overview');
  check('the surfaces stand by name', (await names(app)) === 'An overview|Letters to sort|The order of part two', await names(app));
  rows = await surfaces(app);
  check('only the one shown is marked', rows.filter((s) => s.on).map((s) => s.name).join() === 'An overview', JSON.stringify(rows));
  await app.screenshot('surfaces-list-2-three');

  // A press on a surface shows it.
  await app.click(await rowOf(app, 'Letters to sort'));
  shown = await until(() => shownName(app), (n) => n === 'Letters to sort');
  rows = await surfaces(app);
  check('a press on a surface shows it in the window', shown === 'Letters to sort' && (await hash(app)) === `#/surface/${letters}`, `${shown} ${await hash(app)}`);
  check('and marks its row', rows.find((s) => s.on)?.name === 'Letters to sort', JSON.stringify(rows));

  // No document: none of them among the documents, and kept in a folder of their own.
  check('no surface stands among the documents', (await app.count(`${LIST} [data-project]`)) === 0);
  await until(async () => onDisk(), (kept) => kept.length === 3);
  const kept = onDisk();
  check('each is kept in surfaces/ of the data folder, under its id', kept.length === 3 && kept.includes(letters), kept.join(', '));
  const projects = readdirSync(join(dataDir, 'projects')).filter((n) => !n.startsWith('.') && n !== 'folders.json');
  check('and nothing of them in projects/', projects.length === 0, projects.join(', '));

  // The keys of the list walk through these rows as through the others.
  await focusRow(app, SURFACES);
  await app.press('ArrowDown');
  check('the arrow down goes from the row to the first surface', (await focusedRow(app)) === `su:${rows[0].id}`, String(await focusedRow(app)));
  await app.press('ArrowDown');
  await app.press('ArrowDown');
  check('and on through them', (await focusedRow(app)) === `su:${rows[2].id}`, String(await focusedRow(app)));
  await app.press('ArrowDown');
  check('and from the last to the row of the Inbox', (await focusedRow(app)) === 'f:inbox', String(await focusedRow(app)));
  await app.press('ArrowUp');
  await app.press('ArrowLeft');
  check('the arrow left goes from a surface to the row Surfaces', (await focusedRow(app)) === 'h:surfaces', String(await focusedRow(app)));
  await app.press('ArrowDown');
  await app.press('ArrowDown');
  await app.press('Enter');
  await sleep(300);
  check('Enter on a surface shows it', (await hash(app)) === `#/surface/${letters}`);

  // F2 renames in the row; the surface shown follows, and the order.
  await app.press('F2');
  await app.waitFor(NAMING, 3000);
  check('F2 names the surface in its row, its name selected', (await app.exec(`const i = document.querySelector('${NAMING}'); return i.value + '|' + (i.selectionEnd - i.selectionStart)`)) === 'Letters to sort|15');
  await app.keys('Zoology letters');
  await app.press('Enter');
  await until(() => names(app), (n) => n.endsWith('Zoology letters'));
  check('the renamed surface stands by its new name', (await names(app)) === 'An overview|The order of part two|Zoology letters', await names(app));
  shown = await until(() => shownName(app), (n) => n === 'Zoology letters');
  check('and the surface shown says its new name: its top element was renamed', shown === 'Zoology letters', String(shown));
  check('the row renamed keeps the focus, for the keys to go on from', (await focusedRow(app)) === `su:${letters}`, String(await focusedRow(app)));
  await app.waitForText('.toast', 'is now called', 5000);
  // A letter begins a new name; Escape leaves it as it was.
  await app.keys('Q');
  await app.waitFor(NAMING, 3000);
  check('a letter typed on the row begins a new name with it', (await app.exec(`return document.querySelector('${NAMING}').value`)) === 'Q');
  await app.press('Escape');
  await app.waitGone(NAMING, 3000);
  check('and Escape leaves the name as it was', (await names(app)).endsWith('Zoology letters'));
  // Renamed from the menu of the row.
  await app.rightClick(await rowOf(app, 'An overview'));
  const ofSurface = await menuItems(app);
  check('the menu of a surface offers Rename and Delete', ofSurface.some((m) => m.startsWith('Rename')) && ofSurface.some((m) => m.startsWith('Delete')), ofSurface.join(', '));
  await app.clickText('.menu [role^="menuitem"]', 'Rename');
  await app.waitFor(NAMING, 3000);
  await app.keys('Birds, an overview');
  await app.press('Enter');
  await until(() => names(app), (n) => n.startsWith('Birds, an overview'));
  check('a surface is renamed from its menu too', (await names(app)) === 'Birds, an overview|The order of part two|Zoology letters', await names(app));

  // Delete, by the key, asks first; the view of the surface shown is left.
  await focusRow(app, await rowOf(app, 'Zoology letters'));
  await app.press('Delete');
  await app.waitForText('dialog[open] h2, dialog[open] h3', 'Delete “Zoology letters”?', 5000);
  await sleep(400);
  await app.screenshot('surfaces-list-3-asked');
  await app.clickText('dialog[open] footer button', 'Delete surface');
  await until(() => names(app), (n) => !n.includes('Zoology'));
  check('Delete on a surface deletes it once that is confirmed', (await names(app)) === 'Birds, an overview|The order of part two', await names(app));
  await app.waitForText('h2', 'Welcome to Glaukopis', 8000);
  check('the view of the surface that was shown is left for the start screen', !(await app.exists(PAGE)));
  await until(async () => onDisk(), (now) => !now.includes(letters));
  check('it is in the trash of the surfaces on disk', !onDisk().includes(letters) && readdirSync(join(dataDir, 'surfaces', '.trash')).some((n) => n.endsWith(letters)));

  // Brought back by undo, from the list.
  await focusRow(app, await rowOf(app, 'The order of part two'));
  await app.keys(['Control', 'z']);
  await until(() => names(app), (n) => n.includes('Zoology'));
  check('Ctrl+Z in the list brings it back', (await names(app)) === 'Birds, an overview|The order of part two|Zoology letters', await names(app));

  // Deleted from the menu, and brought back as a deleted document is.
  await app.rightClick(await rowOf(app, 'The order of part two'));
  await menuItems(app);
  await app.clickText('.menu [role^="menuitem"]', 'Delete');
  await app.clickText('dialog[open] footer button', 'Delete surface');
  await until(() => names(app), (n) => !n.includes('part two'));
  check('a surface is deleted from its menu', (await names(app)) === 'Birds, an overview|Zoology letters', await names(app));
  await app.rightClick(SURFACES);
  const after = await menuItems(app);
  check('the menu of the row says that one is deleted', after.includes('1 deleted surface'), after.join(', '));
  await app.clickText('.menu [role^="menuitem"]', '1 deleted surface');
  await app.waitForText('dialog[open]', 'Deleted surfaces', 5000);
  const listed = await until(() => app.exec(`return document.querySelector('dialog[open] li .name')?.textContent.trim() ?? null`), (name) => name === 'The order of part two');
  check('the deleted surface is listed, by its name', listed === 'The order of part two', String(listed));
  await sleep(400);
  await app.screenshot('surfaces-list-4-deleted');
  await app.clickText('dialog[open] li button', 'Bring back');
  await until(() => names(app), (n) => n.includes('part two'));
  check('and brought back from there, as a deleted document is', (await names(app)) === 'Birds, an overview|The order of part two|Zoology letters', await names(app));
  await app.waitGone('dialog[open]', 5000);

  // Left showing a surface, for the next start.
  await app.click(await rowOf(app, 'Zoology letters'));
  await until(() => shownName(app), (n) => n === 'Zoology letters');
  await app.screenshot('surfaces-list-5-shown');
  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
  await sleep(1200);
  await app.quit();
} catch (error) {
  console.error(error);
  await app.screenshot('surfaces-list-failure').catch(() => {});
  checks.push({ name: 'the first run completed', ok: false });
  await app.close().catch(() => {});
}

// What is kept of the surface left shown: its name beside its document.
try {
  const info = JSON.parse(readFileSync(join(dataDir, 'surfaces', letters, 'project.json'), 'utf8'));
  check('the name of a renamed surface is kept beside its document', info.name === 'Zoology letters', info.name);
  check('and its document is on disk', existsSync(join(dataDir, 'surfaces', letters, 'state.bin')));
} catch (error) {
  check('what is kept of the surface can be read', false, String(error));
}

// ---- Run 2: the same data folder ----
app = await App.launch({ dataDir, keepData: true, width: 1360, height: 880 });
try {
  await app.installErrorHook();
  await app.waitFor(SURFACES, 15000);
  const shown = await until(() => shownName(app), (n) => n === 'Zoology letters', 15000);
  check('started again, the application shows the surface it was left at', shown === 'Zoology letters' && (await hash(app)) === `#/surface/${letters}`, `${shown} ${await hash(app)}`);
  check('the row is folded at the start, and marked over the surface shown', (await surfaces(app)).length === 0 && (await app.exec(`return document.querySelector('${SURFACES}').classList.contains('shown')`)));
  await app.click(SURFACES);
  const rows = await until(() => surfaces(app), (s) => s.length === 3);
  check('unfolded, the surfaces are there as they were left', rows.map((s) => s.name).join('|') === 'Birds, an overview|The order of part two|Zoology letters', JSON.stringify(rows));
  check('the one shown marked', rows.find((s) => s.on)?.name === 'Zoology letters');
  await app.click(await rowOf(app, 'Birds, an overview'));
  check('another is shown by a press, with the name it was given', (await until(() => shownName(app), (n) => n === 'Birds, an overview')) === 'Birds, an overview');
  await app.screenshot('surfaces-list-6-again');
  const errors = await app.pageErrors();
  check('no errors in the page after starting again', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('surfaces-list-failure-again').catch(() => {});
  checks.push({ name: 'the second run completed', ok: false });
} finally {
  await app.close().catch(() => {});
  if (!process.env.GLAUKOPIS_E2E_KEEP) {
    rmSync(dataDir, { recursive: true, force: true });
    rmSync(`${dataDir}-config`, { recursive: true, force: true });
  }
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
