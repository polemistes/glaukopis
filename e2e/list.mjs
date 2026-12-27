// The list of documents at the left is the one tree: it is
// shown from the start; its head begins, joins and opens documents and has
// the deleted ones; a folder folds and is not entered; a document is opened,
// opened beside and marked; the keys of the tree move things and undo; up
// from the top of a document comes to its row; the start screen shows the
// documents last opened; an open document is renamed and deleted from the
// list, its sides closing first.

import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const invoke = (app, cmd, args) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, cmd, args);

async function until(fn, ms = 5000) {
  const start = Date.now();
  for (;;) {
    if (await fn()) return true;
    if (Date.now() - start > ms) return false;
    await sleep(80);
  }
}

const LIST = '[data-projects-pane] .list';
const row = (kind, name) =>
  `Array.from(document.querySelectorAll('${LIST} .row.${kind}')).find((r) => r.querySelector('.name')?.textContent.trim() === ${JSON.stringify(name)})`;
const rowEl = (app, kind, name) => app.exec(`return ${row(kind, name)} ?? null`);
const hasRow = (app, kind, name) => app.exec(`return !!${row(kind, name)}`);
/** The folder a document's row stands under, by the folder's name; null at the top. */
const folderOfRow = (app, name) =>
  app.exec(
    `const r = ${row('project', name)}; const parent = r?.dataset.rowParent;
     if (!parent) return null;
     return document.querySelector('${LIST} [data-row="' + parent + '"] .name')?.textContent.trim() ?? null;`,
  );
/** The labels of the menu that is open. */
const menuLabels = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).map((m) => m.querySelector('.label')?.textContent.trim() ?? m.textContent.trim())`);
const selectedRow = (app) =>
  app.exec(`return document.querySelector('${LIST} [data-row][aria-selected="true"]')?.dataset.row ?? null`);
const projectId = async (app, name) => (await invoke(app, 'project_list')).find((p) => p.name === name)?.id;

const app = await App.launch({ width: 1360, height: 880 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');

  // ---- nothing yet ----
  check('the list is shown from the start', await app.exists('[data-projects-pane]'));
  check('the start screen welcomes, with the ways to begin', await app.exists('[data-start] .welcome h2'));
  check('there is no map of the documents any more', !(await app.exists('[data-owl-map]')) && !(await app.exists('[data-owl]')));
  await app.screenshot('list-1-welcome');

  // Two folders and three documents, made by the commands, then read anew.
  const greek = await invoke(app, 'folder_create', { name: 'Greek', parent: null, id: null });
  await invoke(app, 'folder_create', { name: 'Roman', parent: null, id: null });
  await invoke(app, 'project_create', { name: 'Iliad', id: null, folder: greek.id });
  await invoke(app, 'project_create', { name: 'Odyssey', id: null, folder: greek.id });
  await invoke(app, 'project_create', { name: 'Notes', id: null, folder: null });
  await app.exec('location.reload();');
  await app.waitFor(`${LIST} .row.project`, 10000);
  await sleep(400);

  check('the start screen offers a new document, and no document was opened yet', (await app.exists('[data-start-new]')) && !(await app.exists('[data-start-recent]')));
  check('the list begins with the folders and the documents in none, with no owl row', (await app.exec(`return document.querySelector('${LIST} .row:not(.surfaces):not(.snippets)')?.classList.contains('folder')`)) === true);
  check('the folders are folded at the start', !(await hasRow(app, 'project', 'Iliad')) && (await hasRow(app, 'project', 'Notes')));

  // ---- a folder unfolded at the start, as its menu says ----
  await app.rightClick(await rowEl(app, 'folder', 'Greek'));
  await app.waitFor('.menu');
  await app.clickText('.menu [role^="menuitem"]', 'Unfolded at start');
  await until(async () => (await invoke(app, 'folders_list')).some((f) => f.name === 'Greek' && f.open));
  await app.exec('location.reload();');
  await app.waitFor(`${LIST} .row.project`, 10000);
  await sleep(400);
  check('a folder said to be unfolded at the start is, and the others are folded', (await hasRow(app, 'project', 'Iliad')) && (await folderOfRow(app, 'Iliad')) === 'Greek' && (await hasRow(app, 'project', 'Odyssey')));
  await app.rightClick(await rowEl(app, 'folder', 'Greek'));
  await app.waitFor('.menu');
  check('its menu says so', await app.exec(`return !![...document.querySelectorAll('.menu [role^="menuitem"]')].find((b) => b.textContent.includes('Unfolded at start'))?.querySelector('.check svg')`));
  await app.press('Escape');
  await sleep(150);
  check('a document stands under its folder', (await folderOfRow(app, 'Iliad')) === 'Greek' && (await folderOfRow(app, 'Notes')) === null);

  // ---- the head ----
  await app.click('[data-projects-new]');
  await app.waitFor('.menu');
  const plus = await menuLabels(app);
  check(
    'the plus of the head makes, joins and opens documents',
    ['New document…', 'New folder', 'Join a shared document…', 'Import a document…', 'Import a Glaukopis file…', 'Import an Org file…'].every((l) => plus.includes(l)),
    JSON.stringify(plus),
  );
  await app.press('Escape');
  await app.click('[data-projects-more]');
  await app.waitFor('.menu');
  const more = await menuLabels(app);
  check('the ⋯ of the head has the deleted documents and the document of all the documents', more.some((l) => /deleted documents/i.test(l)) && more.includes('A document of all the documents…'), JSON.stringify(more));
  await app.press('Escape');
  await sleep(150);

  // ---- a folder: folded, not entered ----
  await app.rightClick(await rowEl(app, 'folder', 'Greek'));
  await app.waitFor('.menu');
  const folderMenu = await menuLabels(app);
  check('a folder is folded, made in, renamed, moved and deleted, and not entered', folderMenu[0] === 'Fold' && !folderMenu.includes('Enter') && folderMenu.includes('New document here'), JSON.stringify(folderMenu));
  await app.press('Escape');
  await sleep(150);
  await app.click(await rowEl(app, 'folder', 'Greek'));
  await sleep(200);
  check('a click folds a folder', !(await hasRow(app, 'project', 'Iliad')));
  await app.doubleClick(await rowEl(app, 'folder', 'Greek'));
  await sleep(300);
  check('a double click does not enter it: it folds and unfolds, and nothing opens', ['', '#/'].includes(await app.exec('return location.hash')));
  if (!(await hasRow(app, 'project', 'Iliad'))) await app.click(await rowEl(app, 'folder', 'Greek'));
  await until(() => hasRow(app, 'project', 'Iliad'));

  // ---- a document's menu, while none is open ----
  await app.rightClick(await rowEl(app, 'project', 'Notes'));
  await app.waitFor('.menu');
  const closedMenu = await menuLabels(app);
  check('a document is opened from its menu, and nothing is closed while nothing is shown', closedMenu[0] === 'Open' && !closedMenu.includes('Close') && !closedMenu.includes('Open beside'), JSON.stringify(closedMenu));
  await app.press('Escape');
  await sleep(150);

  // ---- moving by the keys, and undoing in the list ----
  await app.click(await rowEl(app, 'project', 'Notes'));
  await app.waitFor('.project', 10000);
  await sleep(500);
  check('a click opens a document, and the list marks it', (await app.exec(`return ${row('project', 'Notes')}?.hasAttribute('data-current')`)) === true);
  await app.screenshot('list-2-open');

  // A document that is shown is not moved from the list: Odyssey, which is not, is.
  // From Iliad, which takes the focus, the arrow down comes to Odyssey.
  await app.exec(`${row('project', 'Iliad')}.focus()`);
  await sleep(100);
  await app.keys(['ArrowDown']);
  await sleep(150);
  const odyssey = await projectId(app, 'Odyssey');
  check('the arrows go from row to row', (await selectedRow(app)) === `p:${odyssey}`, String(await selectedRow(app)));
  await app.keys(['Alt', 'ArrowLeft']);
  await until(async () => (await folderOfRow(app, 'Odyssey')) === null);
  check('Alt+Left takes a document out of its folder', (await folderOfRow(app, 'Odyssey')) === null, String(await folderOfRow(app, 'Odyssey')));
  await app.exec(`${row('project', 'Odyssey')}.focus()`);
  await app.keys(['Control', 'z']);
  await until(async () => (await folderOfRow(app, 'Odyssey')) === 'Greek');
  check('Ctrl+Z in the list undoes it', (await folderOfRow(app, 'Odyssey')) === 'Greek', String(await folderOfRow(app, 'Odyssey')));
  await app.exec(`${row('project', 'Odyssey')}.focus()`);
  await app.keys(['Control', 'Shift', 'z']);
  await until(async () => (await folderOfRow(app, 'Odyssey')) === null);
  check('and Ctrl+Shift+Z does it again', (await folderOfRow(app, 'Odyssey')) === null);
  await app.exec(`${row('project', 'Odyssey')}.focus()`);
  await app.keys(['Control', 'z']);
  await until(async () => (await folderOfRow(app, 'Odyssey')) === 'Greek');
  await app.exec(`${row('project', 'Odyssey')}.focus()`);
  await app.keys(['Control', 'y']);
  await until(async () => (await folderOfRow(app, 'Odyssey')) === null);
  check('as Ctrl+Y does', (await folderOfRow(app, 'Odyssey')) === null);

  // ---- dragging into a folder ----
  await app.drag(await rowEl(app, 'project', 'Odyssey'), await rowEl(app, 'folder', 'Roman'));
  await until(async () => (await folderOfRow(app, 'Odyssey')) === 'Roman');
  check('a document dragged onto a folder goes into it', (await folderOfRow(app, 'Odyssey')) === 'Roman', String(await folderOfRow(app, 'Odyssey')));

  // ---- the menu of a document shown, and of another ----
  await app.rightClick(await rowEl(app, 'project', 'Notes'));
  await app.waitFor('.menu');
  const shownMenu = await menuLabels(app);
  check('the document that is shown is not opened again: it is open now', /^Open\s*It is open now$/.test(shownMenu[0] ?? ''), JSON.stringify(shownMenu));
  await app.press('Escape');
  await sleep(150);
  await app.rightClick(await rowEl(app, 'project', 'Iliad'));
  await app.waitFor('.menu');
  const otherMenu = await menuLabels(app);
  check('another is opened, or opened beside', otherMenu[0] === 'Open' && otherMenu[1] === 'Open beside', JSON.stringify(otherMenu));
  await app.clickText('.menu [role^="menuitem"]', 'Open beside');
  await until(() => app.exec(`return document.querySelectorAll('.pane').length === 2`), 10000);
  await sleep(800);
  check(
    'opened beside, both documents are marked in the list, the one with the focus most',
    (await app.exec(`return ${row('project', 'Iliad')}?.hasAttribute('data-current')`)) === true &&
      (await app.exec(`return ${row('project', 'Notes')}?.classList.contains('shown')`)) === true,
  );
  await app.screenshot('list-3-beside');

  // ---- opening into the active side, and closing either ----
  // The documents of the sides, in their order.
  const sideProjects = () =>
    app.exec(`return Array.from(document.querySelectorAll('.top .cell [data-path]')).map((p) => p.querySelector('[data-crumb="project"] .name')?.textContent.trim() ?? '')`);
  // Iliad has the focus, in the second side: Odyssey, opened from the list, takes its place; Notes stays.
  await app.click(await rowEl(app, 'project', 'Odyssey'));
  await until(async () => (await sideProjects()).includes('Odyssey'), 10000);
  await sleep(500);
  check('a document opened from the list goes into the active side, and the other stays as it was', JSON.stringify(await sideProjects()) === JSON.stringify(['Notes', 'Odyssey']), JSON.stringify(await sideProjects()));
  // Close on the document of the side without the focus closes that side.
  await app.rightClick(await rowEl(app, 'project', 'Notes'));
  await app.waitFor('.menu');
  await app.clickText('.menu [role^="menuitem"]', 'Close');
  await until(async () => (await app.count('.pane')) === 1, 5000);
  check('Close in the list closes the side of either document', JSON.stringify(await sideProjects()) === JSON.stringify(['Odyssey']), JSON.stringify(await sideProjects()));
  // Notes again beside, for what follows.
  await app.rightClick(await rowEl(app, 'project', 'Notes'));
  await app.waitFor('.menu');
  await app.clickText('.menu [role^="menuitem"]', 'Open beside');
  await until(async () => (await app.count('.pane')) === 2, 10000);
  await sleep(500);

  // ---- up from the top of a document ----
  // The first side, Odyssey, at its top: Alt+Shift+Up comes to its row in the list.
  await app.click('.pane:first-of-type .pane-body');
  await sleep(300);
  await app.exec(`document.activeElement?.blur?.()`);
  await app.keys(['Alt', 'Shift', 'ArrowUp']);
  const first = await projectId(app, 'Odyssey');
  await until(async () => (await selectedRow(app)) === `p:${first}`);
  check('up from the top of a document comes to its row in the list', (await selectedRow(app)) === `p:${first}`, String(await selectedRow(app)));
  check('and the row has the focus', (await app.exec(`return document.activeElement?.dataset?.row ?? null`)) === `p:${first}`);

  // The list hidden, up from the top shows it again.
  await app.keys(['Control', 'Shift', 'l']);
  await app.waitGone('[data-projects-pane]', 3000);
  await app.click('.pane:first-of-type .pane-body');
  await sleep(200);
  await app.exec(`document.activeElement?.blur?.()`);
  await app.keys(['Alt', 'Shift', 'ArrowUp']);
  await app.waitFor('[data-projects-pane]', 3000);
  check('up from the top shows the list where it was hidden', await app.exists('[data-projects-pane]'));

  // ---- the start screen, after documents were opened ----
  await app.home();
  await sleep(400);
  const recent = await app.exec(`return Array.from(document.querySelectorAll('[data-start-recent] [data-start-project] .name')).map((n) => n.textContent.trim())`);
  check('the start screen shows the documents last opened, newest first', JSON.stringify(recent) === JSON.stringify(['Notes', 'Odyssey', 'Iliad']), JSON.stringify(recent));
  check('with no document marked in the list', !(await app.exists(`${LIST} [data-current]`)));
  await app.screenshot('list-4-start');
  await app.click('[data-start-project]');
  await app.waitFor('.project', 10000);
  check('a click on one opens it', (await app.exec('return location.hash')).includes('/project/'));

  // ---- the house goes back to the document shown last ----
  await app.click('[data-place="start"]');
  await app.waitFor('[data-start]', 8000);
  await sleep(300);
  await app.click('[data-place="start"]');
  await app.waitFor('.project', 8000);
  check('the house goes back to the document shown last', (await app.exec('return location.hash')).includes('/project/'));

  // ---- an open document is renamed and deleted from the list ----
  // Notes is open, from the start screen. The field of the dialog holds the old name: it is emptied first.
  const nameIn = async (name) => {
    await app.waitFor('dialog input');
    await app.exec(`const i = document.querySelector('dialog input'); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true }));`);
    await app.type('dialog input', name);
    await app.clickText('dialog footer button', 'Rename');
  };
  const menuState = () =>
    app.exec(`return Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).map((m) => [m.querySelector('.label')?.textContent.trim() ?? m.textContent.trim(), !!(m.disabled || m.getAttribute('aria-disabled') === 'true')])`);
  await sleep(500);
  await app.rightClick(await rowEl(app, 'project', 'Notes'));
  await app.waitFor('.menu');
  // The labels carry their ellipsis and hint: "Rename…", "Open  It is open now".
  const openState = await menuState();
  const stateOf = (word) => openState.find(([l]) => l.startsWith(word))?.[1];
  check('the menu of the open document renames and deletes it, and does not open it again', stateOf('Open') === true && stateOf('Rename') === false && stateOf('Delete') === false, JSON.stringify(openState));
  await app.clickText('.menu [role^="menuitem"]', 'Rename');
  await nameIn('Notebook');
  await until(() => hasRow(app, 'project', 'Notebook'));
  check('the open document is renamed in the list', await hasRow(app, 'project', 'Notebook'));
  await until(async () => (await sideProjects())[0] === 'Notebook');
  check('and in its own element, as the path shows', (await sideProjects())[0] === 'Notebook', JSON.stringify(await sideProjects()));
  check('and the window is named after it', (await app.exec('return document.title')) === 'Glaukopis – Notebook', await app.exec('return document.title'));
  await app.screenshot('list-5-renamed-open');
  // The list names it as its own element does, also where that is undone in the document.
  await app.exec(`document.activeElement?.blur();`);
  await app.keys(['Control', 'z']);
  await until(() => hasRow(app, 'project', 'Notes'), 2000);
  check('what is undone in the document is undone in the list at once', await hasRow(app, 'project', 'Notes'));
  await app.keys(['Control', 'Shift', 'z']);
  await until(() => hasRow(app, 'project', 'Notebook'), 2000);
  check('and done again', await hasRow(app, 'project', 'Notebook'));

  // A document that is not open is renamed in its element too: the name holds when it is opened.
  await app.rightClick(await rowEl(app, 'project', 'Iliad'));
  await app.waitFor('.menu');
  await app.clickText('.menu [role^="menuitem"]', 'Rename');
  await nameIn('The Iliad');
  await until(() => hasRow(app, 'project', 'The Iliad'));
  // The list has the new name a moment before the dialog that asked for it is gone, and a row under a dialog takes no click.
  await app.waitGone('dialog[open]', 5000);
  await app.click(await rowEl(app, 'project', 'The Iliad'));
  await until(async () => (await sideProjects())[0] === 'The Iliad', 10000);
  await sleep(500);
  check('a document renamed while closed opens under its new name', (await sideProjects())[0] === 'The Iliad', JSON.stringify(await sideProjects()));

  // Deleting the open document closes its side first; with no side left, the window shows the start screen.
  await app.rightClick(await rowEl(app, 'project', 'The Iliad'));
  await app.waitFor('.menu');
  await app.clickText('.menu [role^="menuitem"]', 'Delete');
  await app.waitForText('dialog h2', 'Delete');
  await sleep(250);
  await app.clickText('dialog footer button', 'Delete document');
  await until(async () => !(await hasRow(app, 'project', 'The Iliad')), 10000);
  check('the open document is deleted from the list', !(await hasRow(app, 'project', 'The Iliad')));
  await until(() => app.exists('[data-start]'), 5000);
  check('its side closed first, and the window shows the start screen', (await app.exists('[data-start]')) && (await app.count('.pane')) === 0);
  const trash = await invoke(app, 'project_trash');
  check('it is in the trash', trash.some((e) => e.info.name === 'The Iliad'), JSON.stringify(trash.map((e) => e.info.name)));
  await app.screenshot('list-6-deleted-open');

  const errors = await app.pageErrors();
  check('no errors in the page', !errors.length, JSON.stringify(errors).slice(0, 400));
} catch (error) {
  console.error(error);
  check('ran to the end', false, String(error?.message ?? error));
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
