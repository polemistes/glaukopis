// The folders of Snippets in the list at the left (record 0159), where the
// page had a column of boxes: Snippets stands unfolded from the start, its
// first folder Unsorted under it; a press on Snippets shows all snippets,
// on a folder that folder, on a stack the stack alone, each marked in the
// list; the page has no column of its own. Folders are made from the menu
// of Snippets' row; a stack dragged from the page onto a folder goes into
// it and stands under it in the list; a folder's stacks are folded away by
// its arrow, and by a press on its name. The keys of the list go through the folders: Alt+Up moves a
// folder up, the left arrow goes to Snippets, a letter begins a new name,
// Delete deletes an empty folder. An element of a document dragged onto a
// folder is moved into it. Snippets folds as a folder does: its arrow folds
// it while the application runs, and Unfolded at start in its menu says how
// it stands when the application is opened again (here first ticked by the
// harness); untucked, it is folded then, and unfolds again by its arrow.
// No errors in the page. Screenshots in e2e/output/snippets-folders-<n>-<what>.png.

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
async function until(probe, ok, ms = 8000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(150);
    got = await probe();
  }
  return got;
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-snippets-folders-'));

const LIST = '[data-projects-pane]';
const SNIPPETS = `${LIST} [data-snippets-row]`;
const FOLDERS = `${LIST} [data-snippets-folders] [data-row-kind="folder"]`;
const STACKS = `${LIST} [data-snippets-folders] [data-box-stack]`;
const NAMING = `${LIST} [data-snippets-folders] [data-naming]`;
const TEXT = '.text-view';

/** The folders under Snippets, in their order: id, name, count, whether shown. */
const folders = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${FOLDERS}')).map((r) => ({ id: r.dataset.boxRow, name: r.querySelector('.name').textContent.trim(), count: r.querySelector('.count').textContent.trim(), on: r.hasAttribute('data-current') }))`,
  );
/** The rows under Snippets as they stand: a folder by its name, a stack by '  ' and its name. */
const rowsUnder = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${LIST} [data-snippets-folders] [data-row]')).map((r) => (r.hasAttribute('data-box-stack') ? '  ' : '') + r.querySelector('.name, .words').textContent.trim())`,
  );
const folderRow = (app, name) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${FOLDERS}')).find((r) => r.querySelector('.name').textContent.trim() === arguments[0]) ?? null`,
    name,
  );
/** The row that has the focus in the list, by its key. */
const focusedRow = (app) => app.exec(`return document.activeElement?.closest?.('[data-row]')?.dataset.row ?? null`);
const read = (app) => app.exec(`return window.__glaukopisNotebook?.read() ?? null`);

async function menuItems(app) {
  await app.waitFor('.menu [role="menuitem"]', 3000);
  await sleep(150);
  return app.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((m) => m.textContent.trim())`);
}
/** A folder made from the menu of Snippets' row, named in place. */
async function newFolder(app, name) {
  await app.rightClick(SNIPPETS);
  await menuItems(app);
  await app.clickText('.menu [role="menuitem"]', 'New folder');
  await app.waitFor(NAMING, 3000);
  await app.keys(name);
  await app.press('Enter');
  await until(() => folders(app), (f) => f.some((x) => x.name === name));
}
/** Gives the focus to a row of the list, as a click on it would. */
async function focusRow(app, row) {
  await app.exec(`arguments[0].focus(); return null;`, row);
  await sleep(150);
}

// ---- Run 1 ----
let app = await App.launch({ dataDir, keepData: true, width: 1360, height: 880 });
let owls = null;
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');

  // Unfolded from the start, with the first folder under it.
  let shown = await until(() => folders(app), (f) => f.length === 1, 10000);
  check('Snippets stands unfolded in the list from the start, Unsorted under it', shown.length === 1 && shown[0].name === 'Unsorted', JSON.stringify(shown));
  check(
    'the folder stands under the row of Snippets, set in',
    await app.exec(
      `const s = document.querySelector('${SNIPPETS}'), f = document.querySelector('${FOLDERS}');
       return f.dataset.rowParent === s.dataset.row && f.getBoundingClientRect().left + parseFloat(getComputedStyle(f).paddingLeft) > s.getBoundingClientRect().left + parseFloat(getComputedStyle(s).paddingLeft);`,
    ),
  );

  // A press on Snippets shows all snippets, beside the list; no column on the page.
  await app.click(SNIPPETS);
  await app.waitFor('[data-notebook]', 8000);
  await until(() => app.exec(`return !!window.__glaukopisNotebook`), Boolean);
  check('a press on Snippets shows its page, all snippets, Snippets marked', await app.exec(`return document.querySelector('${SNIPPETS}').classList.contains('current')`));
  check('the page has no column of boxes', !(await app.exists('[data-box-column]')) && !(await app.exists('[data-notebook] nav')));

  // Folders made from the menu of Snippets' row.
  await newFolder(app, 'Owls');
  await newFolder(app, 'Herons');
  shown = await folders(app);
  check('folders are made from the menu of Snippets, named in place, in the order made', shown.map((f) => f.name).join(',') === 'Unsorted,Owls,Herons', JSON.stringify(shown));
  check('the folder made last is shown, marked in the list', shown.find((f) => f.name === 'Herons')?.on === true);
  owls = shown.find((f) => f.name === 'Owls')?.id ?? null;
  await app.screenshot('snippets-folders-1-made');

  // A stack in Unsorted, dragged from the page onto the folder Owls.
  const made = await app.exec(
    `const nb = window.__glaukopisNotebook;
     const owls = nb.makeSnippets(3, 'Owl', 'Owls hunt by night');
     nb.makeSnippets(1, 'Loose', 'Loose words');
     return { stack: nb.stack(owls, 'Barn owls') };`,
  );
  await app.click(await folderRow(app, 'Unsorted'));
  await app.waitFor(`[data-shown-as-choice]`, 5000);
  check('a press on a folder shows it', (await folders(app)).find((f) => f.name === 'Unsorted')?.on === true);
  await app.click('[data-shown-as-choice] [role="radio"][aria-label="List"]');
  await app.waitFor(`[data-notes] [data-stack-row="${made.stack}"]`, 5000);
  shown = await until(() => folders(app), (f) => f[0]?.count === '4');
  check('a folder says how many snippets it holds, those in its stacks too', shown[0]?.count === '4', JSON.stringify(shown));
  // What a folder holds stands under it once it is unfolded: its stacks, then its loose snippets (record 0176).
  // The press on its name unfolded it, as a press on a folder of documents does (the addendum of 2026-12-08 to record 0159).
  const arrow = async (name) => app.click(await app.exec(`return arguments[0].querySelector('.fold')`, await folderRow(app, name)));
  await until(() => rowsUnder(app), (r) => r.includes('  Barn owls'));
  check('a press on the name of a folder unfolds it: the stack stands under it in the list, the loose snippet after it', (await rowsUnder(app)).join('|') === 'Unsorted|  Barn owls|Loose 1|Owls|Herons', (await rowsUnder(app)).join('|'));
  await app.click(await app.exec(`return arguments[0].querySelector('.name')`, await folderRow(app, 'Unsorted')));
  await until(() => rowsUnder(app), (r) => !r.includes('  Barn owls'));
  check('another press on its name folds it again, the folder still shown', (await rowsUnder(app)).join('|') === 'Unsorted|Owls|Herons' && (await folders(app)).find((f) => f.name === 'Unsorted')?.on === true, (await rowsUnder(app)).join('|'));
  await arrow('Unsorted');
  await until(() => rowsUnder(app), (r) => r.includes('  Barn owls'));
  check('and its arrow unfolds it as before', (await rowsUnder(app)).includes('Loose 1'));
  await app.drag(`[data-notes] [data-stack-row="${made.stack}"]`, await folderRow(app, 'Owls'));
  shown = await until(() => folders(app), (f) => f.find((x) => x.name === 'Owls')?.count === '3');
  check('a stack dragged onto a folder goes into it', shown.find((x) => x.name === 'Owls')?.count === '3' && shown[0].count === '1', JSON.stringify(shown));
  await arrow('Unsorted');
  await arrow('Owls');
  await until(() => rowsUnder(app), (r) => r.includes('  Barn owls'));
  check('and stands under it in the list', (await rowsUnder(app)).join('|') === 'Unsorted|Owls|  Barn owls|Herons', (await rowsUnder(app)).join('|'));

  // A press on the stack opens it alone, marked in the list.
  await app.click(`${STACKS}[data-box-stack="${made.stack}"]`);
  await app.waitFor('[data-stack-view]', 5000);
  check(
    // Shown at the right of the page; the folder pressed before still says what is not faint (records 0175, 0176).
    'a press on a stack shows it at the right, the stack marked in the list',
    await app.exists(`${STACKS}[data-box-stack="${made.stack}"][data-current]`),
  );
  await app.screenshot('snippets-folders-2-stack');

  // The arrow of a folder folds its stacks away.
  await app.click(await app.exec(`return arguments[0].querySelector('.fold')`, await folderRow(app, 'Owls')));
  await until(() => rowsUnder(app), (r) => r.length === 3);
  check('the arrow of a folder folds its stacks away', (await rowsUnder(app)).join('|') === 'Unsorted|Owls|Herons', (await rowsUnder(app)).join('|'));
  await app.click(await app.exec(`return arguments[0].querySelector('.fold')`, await folderRow(app, 'Owls')));
  await until(() => rowsUnder(app), (r) => r.length === 4);
  check('and shows them again', (await rowsUnder(app)).includes('  Barn owls'));

  // The keys of the list.
  await focusRow(app, await folderRow(app, 'Herons'));
  await app.keys(['Alt', 'ArrowUp']);
  shown = await until(() => folders(app), (f) => f[1]?.name === 'Herons');
  check('Alt+Up moves a folder up among the others', shown.map((f) => f.name).join(',') === 'Unsorted,Herons,Owls', shown.map((f) => f.name).join(','));
  await focusRow(app, await folderRow(app, 'Herons'));
  await app.keys(['Alt', 'ArrowUp']);
  await sleep(300);
  check('the first folder stays first', (await folders(app)).map((f) => f.name).join(',') === 'Unsorted,Herons,Owls');
  await focusRow(app, await folderRow(app, 'Herons'));
  await app.press('ArrowLeft');
  check('the left arrow goes from a folder to Snippets', (await until(() => focusedRow(app), (k) => k === 's:snippets')) === 's:snippets');
  await focusRow(app, await folderRow(app, 'Herons'));
  await app.press('Enter');
  await sleep(300);
  check('Enter shows the folder', (await folders(app)).find((f) => f.name === 'Herons')?.on === true);
  await app.press('Delete');
  shown = await until(() => folders(app), (f) => !f.some((x) => x.name === 'Herons'));
  check('Delete deletes an empty folder without asking', !shown.some((x) => x.name === 'Herons') && !(await app.exists('dialog[open]')), JSON.stringify(shown));
  await focusRow(app, await folderRow(app, 'Owls'));
  await app.keys('N');
  await app.waitFor(NAMING, 3000);
  await app.keys('ight birds');
  await app.press('Enter');
  shown = await until(() => folders(app), (f) => f.some((x) => x.name === 'Night birds'));
  check('a letter typed on a folder begins its new name', shown.some((x) => x.name === 'Night birds') && !shown.some((x) => x.name === 'Owls'), JSON.stringify(shown));
  await app.screenshot('snippets-folders-3-keys');

  // An element of a document dragged onto a folder: moved into it.
  await app.keys(['Control', '1']);
  await app.beginProject();
  await app.type('dialog input', 'Dusk');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor(`${TEXT} [data-section]`, 8000);
  await app.view('text');
  await app.newElementUnder();
  await app.keys('Hunting at dusk');
  await app.press('Enter');
  await sleep(600);
  await app.press('Escape');
  await sleep(300);
  const dusk = await until(
    () => app.exec(`return Array.from(document.querySelectorAll('${TEXT} [data-section]')).find((s) => s.querySelector('[data-part="title"]')?.textContent.trim() === 'Hunting at dusk')?.dataset.section ?? null`),
    Boolean,
  );
  check('an element of the document is written', !!dusk);
  check('the folders stand in the list beside a document too', (await folders(app)).length === 2);
  await app.drag(`${TEXT} [data-section="${dusk}"] .grip`, await folderRow(app, 'Night birds'));
  shown = await until(() => folders(app), (f) => f.find((x) => x.name === 'Night birds')?.count === '4');
  check('an element dragged onto a folder is moved into it', shown.find((x) => x.name === 'Night birds')?.count === '4', JSON.stringify(shown));
  check(
    'and is gone from the document',
    !(await until(
      () => app.exec(`return Array.from(document.querySelectorAll('${TEXT} [data-section]')).some((s) => s.dataset.section === arguments[0])`, dusk),
      (there) => !there,
    )),
  );
  await app.click(await folderRow(app, 'Night birds'));
  await app.waitFor('[data-notebook]', 8000);
  await until(() => app.exec(`return !!window.__glaukopisNotebook`), Boolean);
  const after = await until(() => read(app), (r) => r?.snippets.some((s) => s.name === 'Hunting at dusk'));
  check('it lies in that folder', after?.snippets.find((s) => s.name === 'Hunting at dusk')?.box === owls, JSON.stringify(after?.snippets.map((s) => [s.name, s.box])));
  await app.screenshot('snippets-folders-4-copied');

  // Snippets folded away by its arrow.
  await app.click(`${SNIPPETS} [data-snippets-fold]`);
  await until(() => folders(app), (f) => f.length === 0);
  check('the arrow of Snippets folds its folders away', (await folders(app)).length === 0);
  await app.rightClick(SNIPPETS);
  await menuItems(app);
  const atStart = await app.exec(`return !!Array.from(document.querySelectorAll('.menu [role="menuitem"]')).find((m) => m.textContent.trim() === 'Unfolded at start')?.querySelector('svg.lucide-check')`);
  check('the menu of Snippets has Unfolded at start, ticked', atStart);
  await app.clickText('.menu [role="menuitem"]', 'Unfolded at start');
  await sleep(300);
  check('taking it off leaves the folders as they were put', (await folders(app)).length === 0);

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
  await sleep(800);
  await app.quit();
} catch (error) {
  console.error(error);
  await app.screenshot('snippets-folders-failure').catch(() => {});
  checks.push({ name: 'the first run completed', ok: false });
  await app.close().catch(() => {});
}

// ---- Run 2: the same data folder ----
app = await App.launch({ dataDir, keepData: true, width: 1360, height: 880 });
try {
  await app.installErrorHook();
  await app.waitFor(SNIPPETS, 15000);
  await sleep(1000);
  check('not unfolded at start, Snippets is folded when the application is opened again', (await folders(app)).length === 0);
  await app.click(`${SNIPPETS} [data-snippets-fold]`);
  const shown = await until(() => folders(app), (f) => f.length === 2);
  check('and unfolds again, the folders as they were left', shown.map((f) => `${f.name}:${f.count}`).join(',') === 'Unsorted:1,Night birds:4', JSON.stringify(shown));
  await app.screenshot('snippets-folders-5-again');
  const errors = await app.pageErrors();
  check('no errors in the page after opening again', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('snippets-folders-failure-again').catch(() => {});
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
