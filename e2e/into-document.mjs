// One rule for every drag between documents (stage 1 of
// docs/plans/the-inbox-and-surfaces.md; src/lib/home/into-document.ts): it
// moves, and Ctrl copies. A document dragged by its row in the list at the
// left onto the row of another is asked about first, and left alone where
// the answer is Cancel; with Move it is an element of the other, with its
// text and all that stood in it, and is in the trash; Ctrl+Z in the list
// brings it back and takes the element away. With Ctrl held it is copied,
// with nothing asked, and stays a document. Dropped on the row of an
// element it goes under that element. An element dragged by its row onto
// the row of another document is moved there, and copied with Ctrl. Between
// two documents side by side an element dragged from one to the other is
// moved, and the line over the side says so before it is let go. (A shared
// document, which is not moved, is tried in
// src/lib/home/into-document.test.ts: it needs a server.) No errors in the
// page. Screenshots in e2e/output/into-document-<n>-<what>.png.

import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const invoke = (app, cmd, args) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, cmd, args);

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

const LIST = '[data-projects-pane] .list';
const TEXT = '.text-view';
const documentRow = (name) =>
  `Array.from(document.querySelectorAll('${LIST} .row.project')).find((r) => r.querySelector('.name')?.textContent.trim() === ${JSON.stringify(name)})`;
const rowOf = (app, name) => app.exec(`return ${documentRow(name)} ?? null`);
/** The documents of the list, by name, in their order. */
const documents = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('${LIST} .row.project .name')).map((n) => n.textContent.trim())`);
/** The row of an element under a document unfolded in the list, by its name. */
const elementRow = (app, of, name) =>
  app.exec(
    `const p = ${documentRow(of)}; const tree = p?.nextElementSibling;
     if (!tree?.classList.contains('tree')) return null;
     return Array.from(tree.querySelectorAll('.row.element')).find((r) => r.querySelector('.name')?.textContent.trim() === arguments[0]) ?? null;`,
    name,
  );
/** Unfolds a document in the list, where it is folded. */
async function unfold(app, name) {
  const open = await app.exec(`return ${documentRow(name)}?.hasAttribute('data-row-open') ?? false`);
  if (open) return;
  await app.click(await app.exec(`return ${documentRow(name)}.querySelector('.fold')`));
  await until(() => app.exec(`return ${documentRow(name)}?.hasAttribute('data-row-open') ?? false`), Boolean);
  await sleep(500);
}
/** Unfolds every element under a document unfolded in the list, so that all its rows show. */
async function unfoldAll(app, name) {
  for (let i = 0; i < 20; i++) {
    const fold = await app.exec(
      `const tree = ${documentRow(name)}?.nextElementSibling;
       if (!tree?.classList.contains('tree')) return null;
       return Array.from(tree.querySelectorAll('.row.element[data-row-holds]:not([data-row-open]) .fold'))[0] ?? null;`,
    );
    if (!fold) return;
    await app.click(fold);
    await sleep(200);
  }
}
/** The names of the rows under a document unfolded in the list, all unfolded, each `-` deep by its depth. */
const rowsUnder = async (app, name) => {
  await unfoldAll(app, name);
  return rowsShown(app, name);
};
const rowsShown = (app, name) =>
  app.exec(
    `const p = ${documentRow(name)}; const tree = p?.nextElementSibling;
     if (!tree?.classList.contains('tree')) return null;
     const base = parseFloat(tree.querySelector('.row.element')?.style.paddingLeft ?? '0');
     return Array.from(tree.querySelectorAll('.row.element')).map((r) => '-'.repeat(Math.round((parseFloat(r.style.paddingLeft) - base) / 14)) + r.querySelector('.name').textContent.trim());`,
  );
const dialogTitle = (app) =>
  app.exec(`return document.querySelector('dialog[open] h2, dialog[open] .title, [role="alertdialog"] h2')?.textContent.trim() ?? null`);

/** Writes an element with that name under the top of the document in view, in its text. */
async function addElement(app, name) {
  await app.view('text');
  await app.newElementUnder();
  await app.keys(name);
  await app.press('Enter');
  await sleep(500);
  await app.press('Escape');
  await sleep(300);
}

const app = await App.launch({ width: 1360, height: 880 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');

  // Three documents, made by the commands, then each given an element through the interface.
  for (const name of ['Book', 'Letters', 'Notes', 'Left', 'Right']) await invoke(app, 'project_create', { name, id: null, folder: null });
  await app.exec('location.reload();');
  await app.waitFor(`${LIST} .row.project`, 10000);
  await sleep(400);
  for (const [name, element] of [
    ['Book', 'Chapter'],
    ['Letters', 'A letter'],
    ['Notes', 'A note'],
    ['Left', 'Goes'],
    ['Right', 'Stays'],
  ]) {
    await app.openProject(name);
    await addElement(app, element);
  }
  await app.home();
  await sleep(600);
  check('the documents stand in the list', (await documents(app)).join() === 'Book,Left,Letters,Notes,Right', JSON.stringify(await documents(app)));

  // ---- a whole document onto another: asked first ----
  await app.drag(await rowOf(app, 'Letters'), await rowOf(app, 'Book'));
  await app.waitFor('dialog[open]', 5000);
  const asked = await app.exec(`return document.querySelector('dialog[open]')?.textContent ?? ''`);
  check('a document dropped on another is asked about first, by both names', asked.includes('Move “Letters” into “Book”?') && asked.includes('trash'), asked.slice(0, 200));
  await app.screenshot('into-document-1-asked');
  await app.clickText('dialog[open] button', 'Cancel');
  await app.waitGone('dialog[open]', 3000);
  await sleep(300);
  check('with Cancel nothing is moved', (await documents(app)).join() === 'Book,Left,Letters,Notes,Right', (await documents(app)).join());

  await app.drag(await rowOf(app, 'Letters'), await rowOf(app, 'Book'));
  await app.waitFor('dialog[open]', 5000);
  await app.clickText('dialog[open] button', 'Move');
  await until(() => documents(app), (d) => !d.includes('Letters'));
  check('with Move it is no document of its own any more', (await documents(app)).join() === 'Book,Left,Notes,Right', (await documents(app)).join());
  await unfold(app, 'Book');
  let under = await until(() => rowsUnder(app, 'Book'), (r) => r?.includes('Letters'));
  check('it is an element of the other, after what stood there, with what stood in it under it', JSON.stringify(under) === JSON.stringify(['Chapter', 'Letters', '-A letter']), JSON.stringify(under));
  const trash = await invoke(app, 'project_trash');
  check('the document is in the trash', trash.some((e) => e.info.name === 'Letters'), JSON.stringify(trash.map((e) => e.info.name)));
  await app.screenshot('into-document-2-moved');

  // ---- Ctrl+Z in the list takes it back ----
  await app.click(await rowOf(app, 'Notes'));
  await sleep(500);
  await app.home();
  await sleep(400);
  await app.exec(`${documentRow('Notes')}.focus()`);
  await app.keys(['Control', 'z']);
  await until(() => documents(app), (d) => d.includes('Letters'));
  check('Ctrl+Z in the list brings the document back', (await documents(app)).includes('Letters'), (await documents(app)).join());
  under = await until(() => rowsUnder(app, 'Book'), (r) => r && !r.includes('Letters'));
  check('and takes the element away', JSON.stringify(under) === JSON.stringify(['Chapter']), JSON.stringify(under));

  // ---- with Ctrl: copied, nothing asked ----
  await app.drag(await rowOf(app, 'Letters'), await rowOf(app, 'Book'), { keys: ['Control'] });
  under = await until(() => rowsUnder(app, 'Book'), (r) => r?.includes('Letters'));
  check('with Ctrl a document is copied into the other, with nothing asked', JSON.stringify(under) === JSON.stringify(['Chapter', 'Letters', '-A letter']) && !(await app.exists('dialog[open]')), JSON.stringify(under));
  check('and stays a document', (await documents(app)).includes('Letters'), (await documents(app)).join());

  // ---- onto the row of an element: under it ----
  await app.drag(await rowOf(app, 'Notes'), await elementRow(app, 'Book', 'Chapter'));
  await app.waitFor('dialog[open]', 5000);
  await app.clickText('dialog[open] button', 'Move');
  under = await until(() => rowsUnder(app, 'Book'), (r) => r?.includes('-Notes'));
  check('a document dropped on the row of an element goes under that element', JSON.stringify(under) === JSON.stringify(['Chapter', '-Notes', '--A note', 'Letters', '-A letter']), JSON.stringify(under));
  await app.screenshot('into-document-3-under-an-element');

  // ---- an element by its row, onto another document ----
  await unfold(app, 'Letters');
  await until(() => elementRow(app, 'Letters', 'A letter'), Boolean);
  await app.drag(await elementRow(app, 'Letters', 'A letter'), await rowOf(app, 'Book'), { keys: ['Control'] });
  under = await until(() => rowsUnder(app, 'Book'), (r) => r?.at(-1) === 'A letter');
  check('an element dragged by its row with Ctrl is copied to the end of the other document', under?.at(-1) === 'A letter', JSON.stringify(under));
  check('and stays where it stood', !!(await elementRow(app, 'Letters', 'A letter')));
  await app.drag(await elementRow(app, 'Letters', 'A letter'), await elementRow(app, 'Book', 'Chapter'));
  under = await until(() => rowsUnder(app, 'Book'), (r) => r?.filter((x) => x.endsWith('A letter')).length === 3);
  check('without Ctrl it is moved, under the element whose row took it', under?.includes('-A letter'), JSON.stringify(under));
  const left = await until(() => rowsUnder(app, 'Letters'), (r) => r !== null && !r.includes('A letter'));
  check('and is gone from its document', !(left ?? []).includes('A letter'), JSON.stringify(left));
  await app.screenshot('into-document-4-elements');

  // ---- two documents side by side: an element dragged from one to the other ----
  /** The names of the elements a side shows in its text, the side by its place. */
  const inSide = (n) =>
    app.exec(
      `return Array.from(document.querySelectorAll('.panes > .pane')[arguments[0]]?.querySelectorAll('${TEXT} [data-section] [data-part="title"]') ?? []).map((t) => t.textContent.trim())`,
      n,
    );
  const gripIn = (n, name) =>
    app.exec(
      `const pane = document.querySelectorAll('.panes > .pane')[arguments[0]];
       return Array.from(pane?.querySelectorAll('${TEXT} [data-section]') ?? []).find((s) => s.querySelector('[data-part="title"]')?.textContent.trim() === arguments[1])?.querySelector('.grip') ?? null;`,
      n,
      name,
    );
  await app.click(await rowOf(app, 'Left'));
  await app.waitFor(`${TEXT} [data-section]`, 8000);
  await app.rightClick(await rowOf(app, 'Right'));
  await app.waitFor('.menu');
  await app.clickText('.menu [role^="menuitem"]', 'Open beside');
  await until(() => app.count('.panes > .pane'), (n) => n === 2);
  await until(() => inSide(1), (names) => names.includes('Stays'));
  check('two documents stand side by side', (await inSide(0)).includes('Goes') && (await inSide(1)).includes('Stays'), `${await inSide(0)} | ${await inSide(1)}`);
  await app.drag(await gripIn(0, 'Goes'), await gripIn(1, 'Stays'));
  await until(() => inSide(1), (names) => names.includes('Goes'));
  check('an element dragged from one side to the other is moved there', (await inSide(1)).includes('Goes'), (await inSide(1)).join());
  check('and gone from the document it came from', !(await inSide(0)).includes('Goes'), (await inSide(0)).join());
  await app.drag(await gripIn(1, 'Goes'), await gripIn(0, 'Left') ?? '.panes > .pane .text-view', { keys: ['Control'] });
  await until(() => inSide(0), (names) => names.includes('Goes'));
  check('with Ctrl it is copied: in both', (await inSide(0)).includes('Goes') && (await inSide(1)).includes('Goes'), `${await inSide(0)} | ${await inSide(1)}`);
  await app.screenshot('into-document-5-side-by-side');

  const errors = await app.pageErrors();
  check('no errors in the page', !errors.length, JSON.stringify(errors).slice(0, 400));
} catch (error) {
  console.error(error);
  check('ran to the end', false, String(error?.message ?? error));
  await app.screenshot('into-document-failed').catch(() => {});
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
