// The Inbox as a folder of the list at the left (stage 4 of
// docs/plans/the-inbox-and-surfaces.md; src/lib/projects/changes/inbox.ts,
// src/lib/home/into-folder.ts): it is there from the start, with nothing
// made, and the welcome of an empty list is still shown; its menu makes a
// document and a folder in it and has no Rename, Move or Delete, and F2 and
// Delete do nothing to it; it receives until a folder in it is chosen by
// Receive here, which is marked in its row and is so again when the page is
// read anew; a document dragged onto it lies in it; an element dragged by
// its row onto a folder becomes a document of its own there, moved out of
// its document, and Ctrl+Z in the list puts it back; with Ctrl it is copied.
// No errors in the page. Screenshots in e2e/output/inbox-<n>-<what>.png.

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
// The folders of the list, not those of Snippets while Snippets stands above them.
const FOLDER = `${LIST} .row.folder[data-folder]`;
const INBOX = `${FOLDER}[data-folder="inbox"]`;
const row = (kind, name) =>
  `Array.from(document.querySelectorAll('${LIST} .row.${kind}${kind === 'folder' ? '[data-folder]' : ''}')).find((r) => r.querySelector('.name')?.textContent.trim() === ${JSON.stringify(name)})`;
const rowOf = (app, kind, name) => app.exec(`return ${row(kind, name)} ?? null`);
/** The folder a row stands under, by the folder's id; null at the top. */
const holderOf = (app, kind, name) =>
  app.exec(`return ${row(kind, name)}?.dataset.rowParent?.slice(2) ?? null`);
const menuLabels = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).map((m) => m.querySelector('.label')?.textContent.trim() ?? m.textContent.trim())`);
/** The folder whose row is marked as the one that receives, by its name. */
const receives = (app) =>
  app.exec(`return document.querySelector('${FOLDER}[data-receives] .name')?.textContent.trim() ?? null`);
const documents = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('${LIST} .row.project .name')).map((n) => n.textContent.trim())`);
/** The row of an element under a document unfolded in the list, by its name. */
const elementRow = (app, of, name) =>
  app.exec(
    `const p = ${row('project', of)}; const tree = p?.nextElementSibling;
     if (!tree?.classList.contains('tree')) return null;
     return Array.from(tree.querySelectorAll('.row.element')).find((r) => r.querySelector('.name')?.textContent.trim() === arguments[0]) ?? null;`,
    name,
  );
async function unfold(app, name) {
  const open = await app.exec(`return ${row('project', name)}?.hasAttribute('data-row-open') ?? false`);
  if (open) return;
  await app.click(await app.exec(`return ${row('project', name)}.querySelector('.fold')`));
  await until(() => app.exec(`return ${row('project', name)}?.hasAttribute('data-row-open') ?? false`), Boolean);
  await sleep(500);
}

const app = await App.launch({ width: 1360, height: 880 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');

  // ---- there from the start ----
  await app.waitFor(INBOX, 8000);
  const named = await app.exec(`return document.querySelector('${INBOX} .name')?.textContent.trim() ?? null`);
  check('the Inbox stands in the list with nothing made', named === 'Inbox', String(named));
  check('and the welcome of an empty list is still shown', await app.exists('[data-start] .welcome h2'));
  check('it receives', (await receives(app)) === 'Inbox', String(await receives(app)));
  await app.rightClick(INBOX);
  await app.waitFor('.menu');
  let menu = await menuLabels(app);
  check('its menu makes a document and a folder in it, and says that it receives', ['New document here', 'New folder here', 'Receive here'].every((l) => menu.includes(l)), JSON.stringify(menu));
  check('and has no Rename, Move or Delete', !menu.some((l) => /Rename|Move|Delete|Out of/.test(l)), JSON.stringify(menu));
  await app.press('Escape');
  await sleep(200);
  await app.exec(`document.querySelector('${INBOX}').focus()`);
  await app.press('F2');
  await sleep(300);
  check('F2 does not rename it', !(await app.exec(`return ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)`)) && !(await app.exists('dialog[open]')));
  await app.press('Delete');
  await sleep(400);
  check('Delete does not delete it', (await app.exists(INBOX)) && !(await app.exists('dialog[open]')));
  await app.screenshot('inbox-1-from-the-start');

  // ---- a folder in it that receives ----
  await invoke(app, 'folder_create', { name: 'From the phone', parent: 'inbox', id: null });
  await invoke(app, 'folder_create', { name: 'Greek', parent: null, id: null });
  for (const name of ['Notes', 'Letters']) await invoke(app, 'project_create', { name, id: null, folder: null });
  await app.exec('location.reload();');
  await app.waitFor(`${LIST} .row.project`, 10000);
  await sleep(400);
  const order = await app.exec(`return Array.from(document.querySelectorAll('${FOLDER} .name')).map((n) => n.textContent.trim())`);
  check('the Inbox stands first of the folders, the folder in it under it', order.join() === 'Inbox,From the phone,Greek', order.join());
  await app.rightClick(await rowOf(app, 'folder', 'Greek'));
  await app.waitFor('.menu');
  menu = await menuLabels(app);
  check('a folder outside the Inbox is not offered to receive', !menu.includes('Receive here') && menu.includes('Rename'), JSON.stringify(menu));
  await app.press('Escape');
  await sleep(200);
  await app.rightClick(await rowOf(app, 'folder', 'From the phone'));
  await app.waitFor('.menu');
  await app.clickText('.menu [role^="menuitem"]', 'Receive here');
  check('Receive here makes a folder in the Inbox the one that receives', (await until(() => receives(app), (r) => r === 'From the phone')) === 'From the phone');
  await app.screenshot('inbox-2-a-folder-receives');
  await sleep(1200);
  await app.exec('location.reload();');
  await app.waitFor(`${LIST} .row.project`, 10000);
  check('and it still is when the page is read anew', (await until(() => receives(app), (r) => r === 'From the phone')) === 'From the phone', String(await receives(app)));

  // ---- a document dragged into the Inbox ----
  await app.drag(await rowOf(app, 'project', 'Notes'), INBOX);
  check('a document dragged onto the Inbox lies in it', (await until(() => holderOf(app, 'project', 'Notes'), (h) => h === 'inbox')) === 'inbox');

  // ---- an element dropped on a folder: a document of its own ----
  await app.openProject('Letters');
  await app.view('text');
  for (const name of ['To Porson', 'To Bentley']) {
    await app.newElementUnder();
    await app.keys(name);
    await app.press('Enter');
    await sleep(500);
    await app.press('Escape');
    await sleep(300);
  }
  await app.home();
  await sleep(500);
  await unfold(app, 'Letters');
  await until(() => elementRow(app, 'Letters', 'To Porson'), Boolean);
  await app.drag(await elementRow(app, 'Letters', 'To Porson'), await rowOf(app, 'folder', 'From the phone'));
  await until(() => documents(app), (d) => d.includes('To Porson'));
  check('an element dragged onto a folder is a document of its own', (await documents(app)).includes('To Porson'), (await documents(app)).join());
  check('in that folder', (await holderOf(app, 'project', 'To Porson')) !== null && (await holderOf(app, 'project', 'To Porson')) !== 'inbox', String(await holderOf(app, 'project', 'To Porson')));
  check('and is moved out of its document', (await until(() => elementRow(app, 'Letters', 'To Porson'), (r) => !r)) === null);
  await app.screenshot('inbox-3-a-document-of-an-element');

  await app.exec(`${row('project', 'Letters')}.focus()`);
  await app.keys(['Control', 'z']);
  await until(() => documents(app), (d) => !d.includes('To Porson'));
  check('Ctrl+Z in the list takes the document away', !(await documents(app)).includes('To Porson'), (await documents(app)).join());
  check('and puts the element back', !!(await until(() => elementRow(app, 'Letters', 'To Porson'), Boolean)));

  await app.drag(await elementRow(app, 'Letters', 'To Bentley'), INBOX, { keys: ['Control'] });
  await until(() => documents(app), (d) => d.includes('To Bentley'));
  check('with Ctrl the element is copied: a document in the Inbox', (await holderOf(app, 'project', 'To Bentley')) === 'inbox', String(await holderOf(app, 'project', 'To Bentley')));
  check('and still in its document', !!(await elementRow(app, 'Letters', 'To Bentley')));
  await app.screenshot('inbox-4-copied');

  const errors = await app.pageErrors();
  check('no errors in the page', !errors.length, JSON.stringify(errors).slice(0, 400));
} catch (error) {
  console.error(error);
  check('ran to the end', false, String(error?.message ?? error));
  await app.screenshot('inbox-failed').catch(() => {});
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
