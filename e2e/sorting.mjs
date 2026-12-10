// Sorting, the same in every list (record 0160): the menu of Sort says what
// the list is sorted by and then, under a line, which way, in words that fit
// it, in Snippets, the list of documents, the references and the files.
// Snippets is the newest first where nothing was chosen, then the oldest
// first, by name from A to Z and from Z to A, and choosing what is chosen
// already leaves it as it is; the documents of the list by name from A to Z
// where nothing was chosen, from Z to A, and by date changed, the newest
// first and the oldest first; the references by an author from A to Z and by
// the date added, the newest first; the files by name from A to Z and by
// size, the largest first. No errors in the page. Screenshots in
// e2e/output/sorting-<n>-<what>.png.

import { App, sleep } from './harness.mjs';

const invoke = (app, cmd, args) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, cmd, args);

/**
 * The names of the documents by the date each was changed as the core keeps it,
 * the newest first or the oldest; those of one time by name either way, as
 * the list has them.
 */
async function byDateChanged(app, newestFirst = true) {
  const way = newestFirst ? -1 : 1;
  const list = await invoke(app, 'project_list');
  return list
    .sort((a, b) => way * (a.modified < b.modified ? -1 : a.modified > b.modified ? 1 : 0) || a.name.localeCompare(b.name))
    .map((p) => p.name);
}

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

/** The menu open now: its items as they stand, each its words and whether ticked, a line as '—'. */
async function menu(app) {
  await app.waitFor('.menu [role="menuitem"]', 3000);
  await sleep(200);
  return app.exec(
    `return Array.from(document.querySelectorAll('.menu [role="menuitem"], .menu [role="separator"]')).map((m) =>
       m.getAttribute('role') === 'separator' ? '—' : (m.querySelector('svg.lucide-check') ? '✓ ' : '') + m.textContent.trim())`,
  );
}
/** Opens a menu of Sort by its button, and reads it. */
async function openSort(app, button) {
  await app.click(button);
  return menu(app);
}
/** Chooses an item of the menu open now. */
async function choose(app, item) {
  await app.clickText('.menu [role="menuitem"]', item);
  await app.waitGone('.menu', 3000).catch(() => {});
  await sleep(300);
}
/** Closes the menu open now. */
async function closeMenu(app) {
  await app.press('Escape');
  await app.waitGone('.menu', 3000).catch(() => {});
  await sleep(200);
}
const same = (a, b) => a.join(' | ') === b.join(' | ');

const app = await App.launch({ width: 1360, height: 880 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');

  // ---- Snippets ----
  await app.keys(['Control', '3']);
  await app.waitFor('[data-notebook]', 8000);
  await until(() => app.exec(`return !!window.__glaukopisNotebook`), Boolean);
  // Made one after another, so that each was collected after the one before.
  for (const name of ['Beta', 'Alpha', 'Gamma']) {
    await app.exec(`window.__glaukopisNotebook.makeSnippets(1, arguments[0], 'Words of ' + arguments[0]); return null;`, name);
    await sleep(50);
  }
  await app.click('[data-projects-pane] [data-snippets-row]');
  // The page opens as its surface: its list is sorted (record 0160).
  await app.waitFor('[data-shown-as-choice]', 5000);
  await app.click('[data-shown-as-choice] [role="radio"][aria-label="List"]');
  const names = () =>
    app.exec(`return Array.from(document.querySelectorAll('[data-notes] [role="option"] .title')).map((t) => t.textContent.trim())`);
  let listed = await until(names, (n) => n.length === 3);
  check('Snippets is the newest first where nothing was chosen', same(listed, ['Gamma 1', 'Alpha 1', 'Beta 1']), listed.join(' | '));
  let items = await openSort(app, '[data-notebook-sort]');
  check(
    'its menu says what it is sorted by, and under a line which way',
    same(items, ['✓ By date collected', 'By name', '—', '✓ Newest first', 'Oldest first']),
    items.join(' | '),
  );
  await app.screenshot('sorting-1-snippets-menu');
  await choose(app, 'Oldest first');
  listed = await until(names, (n) => n[0] === 'Beta 1');
  check('Oldest first', same(listed, ['Beta 1', 'Alpha 1', 'Gamma 1']), listed.join(' | '));
  await openSort(app, '[data-notebook-sort]');
  await choose(app, 'By name');
  listed = await until(names, (n) => n[0] === 'Alpha 1');
  check('by name, from A to Z', same(listed, ['Alpha 1', 'Beta 1', 'Gamma 1']), listed.join(' | '));
  items = await openSort(app, '[data-notebook-sort]');
  check('by name, the ways are A to Z and Z to A', same(items, ['By date collected', '✓ By name', '—', '✓ A to Z', 'Z to A']), items.join(' | '));
  await choose(app, 'Z to A');
  listed = await until(names, (n) => n[0] === 'Gamma 1');
  check('Z to A', same(listed, ['Gamma 1', 'Beta 1', 'Alpha 1']), listed.join(' | '));
  await openSort(app, '[data-notebook-sort]');
  await choose(app, 'By name');
  listed = await names();
  check('choosing By name again leaves it as it is', same(listed, ['Gamma 1', 'Beta 1', 'Alpha 1']), listed.join(' | '));

  // ---- the documents of the list ----
  for (const name of ['Beta', 'Alpha', 'Gamma']) {
    await app.beginProject();
    await app.type('dialog input', name);
    await app.clickText('dialog footer button', 'Create');
    await app.waitFor('.text-view [data-section], .diagram .node', 10000);
    await sleep(1200);
  }
  const projectNames = () =>
    app.exec(`return Array.from(document.querySelectorAll('[data-projects-pane] .row.project[data-project] .name')).map((n) => n.textContent.trim())`);
  let projects = await until(projectNames, (p) => p.length === 3);
  check('the documents stand by name, from A to Z, where nothing was chosen', same(projects, ['Alpha', 'Beta', 'Gamma']), projects.join(' | '));
  items = await openSort(app, '[data-projects-sort]');
  check('the menu of the list says what they are sorted by, and which way', same(items, ['✓ By name', 'By date changed', '—', '✓ A to Z', 'Z to A']), items.join(' | '));
  await app.screenshot('sorting-2-projects-menu');
  await choose(app, 'Z to A');
  projects = await until(projectNames, (p) => p[0] === 'Gamma');
  check('Z to A', same(projects, ['Gamma', 'Beta', 'Alpha']), projects.join(' | '));
  await openSort(app, '[data-projects-sort]');
  await choose(app, 'By date changed');
  // A document's date changed is written each time it is saved, which may be
  // after the next was made: the order is read against the dates the core
  // keeps, once they have stopped changing.
  let expected = await byDateChanged(app);
  for (let i = 0; i < 8; i++) {
    await sleep(1500);
    const again = await byDateChanged(app);
    if (same(again, expected)) break;
    expected = again;
  }
  const newest = await until(projectNames, (p) => same(p, expected));
  items = await openSort(app, '[data-projects-sort]');
  check('by date changed, the newest first, the ways Newest first and Oldest first', same(items, ['By name', '✓ By date changed', '—', '✓ Newest first', 'Oldest first']), items.join(' | '));
  check('the document changed last stands first', same(newest, expected), `${newest.join(' | ')} / ${expected.join(' | ')}`);
  await choose(app, 'Oldest first');
  const reversed = await byDateChanged(app, false);
  const oldest = await until(projectNames, (p) => same(p, reversed));
  check('Oldest first turns it round', same(oldest, reversed), `${oldest.join(' | ')} / ${reversed.join(' | ')}`);

  // ---- the references ----
  await app.keys(['Control', '2']);
  await app.waitFor('.library', 8000);
  if (!(await app.exists('.library button[aria-label="Sort"]')))
    await app.clickText('[data-library-switch] [role="radio"]', 'References');
  await app.waitFor('.library button[aria-label="Sort"]', 8000);
  items = await openSort(app, '.library button[aria-label="Sort"]');
  check(
    'the menu of the references says what they are sorted by, and which way',
    same(items, ['✓ By author', 'By year', 'By title', 'By date added', 'By date changed', '—', '✓ A to Z', 'Z to A']),
    items.join(' | '),
  );
  await choose(app, 'By date added');
  items = await openSort(app, '.library button[aria-label="Sort"]');
  check('by the date added, the newest first', same(items.slice(-2), ['✓ Newest first', 'Oldest first']), items.join(' | '));
  await closeMenu(app);

  // ---- the files ----
  await app.clickText('[data-library-switch] [role="radio"]', 'Files');
  await app.waitFor('.files-view button[aria-label="Sort"]', 8000);
  items = await openSort(app, '.files-view button[aria-label="Sort"]');
  check('the menu of the files ends with which way: by name, A to Z', items.at(-3) === '—' && same(items.slice(-2), ['✓ A to Z', 'Z to A']), items.join(' | '));
  await choose(app, 'By size');
  items = await openSort(app, '.files-view button[aria-label="Sort"]');
  check('by size, the largest first', same(items.slice(-2), ['✓ Largest first', 'Smallest first']), items.join(' | '));
  await app.screenshot('sorting-3-files-menu');
  await closeMenu(app);

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('sorting-failure').catch(() => {});
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await Promise.race([app.close().catch(() => {}), sleep(5000)]);
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
