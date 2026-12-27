// Snippets converted into the Inbox at the first start (stage 5 of
// docs/plans/the-inbox-and-surfaces.md; src/lib/notebook/converting.ts), on
// a copy of a data folder written by the last version that had Snippets
// (e2e/fixtures/snippets-data: three folders, the first without a name and
// Owls receiving; a stack of three, loose snippets, a picture and a text
// file taken in; the window left on the page of Snippets). Before anything
// else is shown the window asks, saying how many things there are and what
// is not kept; Quit leaves the program with nothing made, and it asks again
// at the next start; Convert makes the folders of Snippets folders of the
// Inbox, the first the Inbox itself, each snippet a document and the stack
// a document with its snippets as elements, the folder that received still
// receiving; a picture is shown in its document; the tree of Snippets on
// the disk is byte for byte as it was; and at the start after, nothing is
// asked and nothing made twice. No errors in the page. Screenshots in
// e2e/output/converting-<n>-<what>.png.

import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';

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
  let got = await probe().catch(() => null);
  while (!ok(got) && Date.now() < end) {
    await sleep(150);
    got = await probe().catch(() => null);
  }
  return got;
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-converting-'));
cpSync(join(root, 'e2e', 'fixtures', 'snippets-data'), dataDir, { recursive: true });
const digest = (file) => createHash('sha256').update(readFileSync(join(dataDir, 'snippets', file))).digest('hex');
const before = digest('state.bin');
const documentsOnDisk = () =>
  existsSync(join(dataDir, 'projects'))
    ? readdirSync(join(dataDir, 'projects'), { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith('.')).length
    : 0;

const LIST = '[data-projects-pane] .list';
const ASKING = '[data-converting="asking"]';
/** What the list shows: each folder and each document with the folder it stands in. */
const shown = (app) =>
  app.exec(
    `const name = (key) => key ? document.querySelector('${LIST} [data-row="' + key + '"] .name')?.textContent.trim() ?? null : null;
     return Array.from(document.querySelectorAll('${LIST} .row.folder[data-folder], ${LIST} .row.project')).map((r) => ({
       kind: r.classList.contains('folder') ? 'folder' : 'document',
       name: r.querySelector('.name').textContent.trim(),
       in: name(r.dataset.rowParent),
       receives: r.hasAttribute('data-receives'),
     }));`,
  );
/** Unfolds every folder of the list that is folded. */
async function unfoldFolders(app) {
  for (let i = 0; i < 12; i++) {
    const folded = await app.exec(`return document.querySelector('${LIST} .row.folder[data-folder][data-row-holds]:not([data-row-open])') ?? null`);
    if (!folded) return;
    await app.click(folded);
    await sleep(250);
  }
}

let app = await App.launch({ width: 1360, height: 880, dataDir });
try {
  // ---- asked first, and Quit leaves with nothing made ----
  await app.waitFor(ASKING, 20000);
  const asked = await app.exec(`return document.querySelector('${ASKING}')?.textContent ?? ''`);
  check('the window asks before it shows anything else, saying how many things there are', asked.includes('7 snippets and stacks') && !(await app.exists('[data-projects-pane]')), asked.slice(0, 160));
  check('and what is not kept', /tags/.test(asked) && /starting texts/.test(asked), asked.slice(-200));
  await app.screenshot('converting-1-asked');
  // The program goes as the button is pressed: the press may get no answer.
  await app.click(`${ASKING} [data-converting-quit]`).catch(() => {});
  const gone = await until(async () => !app.appPids().some((pid) => { try { process.kill(pid, 0); return true; } catch { return false; } }), Boolean, 15000);
  check('Quit leaves the program', gone === true);
  check('with nothing made', documentsOnDisk() === 0, String(documentsOnDisk()));
  await app.close().catch(() => {});

  // ---- asked again, and Convert ----
  app = await App.launch({ width: 1360, height: 880, dataDir });
  await app.installErrorHook();
  await app.waitFor(ASKING, 20000);
  check('it asks again at the next start', true);
  await app.click(`${ASKING} [data-converting-convert]`);
  await app.waitFor(`${LIST} .row.folder[data-folder="inbox"]`, 30000);
  await app.installErrorHook();
  await until(() => invoke(app, 'project_list'), (list) => list?.length === 7, 20000);
  const list = await invoke(app, 'project_list');
  check('each snippet and the stack is a document', list.length === 7, list.map((p) => p.name).join(' | '));
  await sleep(600);
  await unfoldFolders(app);
  const rows = await until(() => shown(app), (r) => r?.filter((x) => x.kind === 'document').length === 7);
  const folders = rows.filter((r) => r.kind === 'folder').map((r) => `${r.in ?? ''}/${r.name}`);
  check('the folders of Snippets are folders of the Inbox, the first the Inbox itself', folders.join() === '/Inbox,Inbox/Letters,Inbox/Owls', folders.join());
  check('the folder that received still receives', rows.find((r) => r.receives)?.name === 'Owls', JSON.stringify(rows.filter((r) => r.receives)));
  const where = (name) => rows.find((r) => r.kind === 'document' && r.name === name)?.in ?? null;
  check('what lay in the first folder lies in the Inbox', where('Barn owls') === 'Inbox' && where('Loose 1') === 'Inbox', `${where('Barn owls')} ${where('Loose 1')}`);
  check('and what lay in a folder lies in the folder of its name', where('Night bird 1') === 'Owls' && where('Night bird 2') === 'Owls' && where('To Bentley 1') === 'Letters', JSON.stringify(rows.filter((r) => r.kind === 'document')));
  await app.screenshot('converting-2-converted');

  // The stack: a document with its snippets as elements.
  const stack = list.find((p) => p.name === 'Barn owls');
  await app.go(`#/project/${encodeURIComponent(stack.id)}`);
  await app.waitFor('.project', 10000);
  await app.view('text');
  const sections = await until(
    () => app.exec(`return Array.from(document.querySelectorAll('.text-view [data-section] [data-part="title"]')).map((t) => t.textContent.trim())`),
    (names) => names?.length >= 3,
  );
  check('a stack is a document with its snippets as elements, in their order', ['Owl 1', 'Owl 2', 'Owl 3'].every((n) => sections.includes(n)), sections.join(' | '));
  const words = await app.exec(`return document.querySelector('.text-view')?.textContent ?? ''`);
  check('with their words', words.includes('Owls hunt by night 1') && words.includes('Owls hunt by night 3'), words.slice(0, 200));
  await app.screenshot('converting-3-a-stack');

  // The picture: a document whose text shows it.
  const picture = list.find((p) => !['Barn owls', 'Loose 1', 'Night bird 1', 'Night bird 2', 'To Bentley 1'].includes(p.name) && p.words === 0) ?? list.find((p) => /^\d{4}-/.test(p.name));
  await app.home();
  await sleep(300);
  await app.go(`#/project/${encodeURIComponent(picture.id)}`);
  await app.waitFor('.project', 10000);
  await app.view('text');
  const drawn = await until(
    () => app.exec(`const img = document.querySelector('.text-view figure img, .text-view img'); return img ? img.complete && img.naturalWidth > 0 : false`),
    Boolean,
    10000,
  );
  check('a picture taken in is shown in its document', drawn === true, picture.name);
  await app.screenshot('converting-4-a-picture');

  check('the tree of Snippets on the disk is as it was, byte for byte', digest('state.bin') === before);
  const errors = await app.pageErrors();
  check('no errors in the page', !errors.length, JSON.stringify(errors).slice(0, 400));
  await app.home();
  await sleep(1500);
  await app.quit();
  await app.close().catch(() => {});

  // ---- the start after: nothing asked, nothing made twice ----
  app = await App.launch({ width: 1360, height: 880, dataDir });
  await app.installErrorHook();
  await app.waitFor(`${LIST} .row.folder[data-folder="inbox"]`, 20000);
  check('at the start after, nothing is asked', !(await app.exists('[data-converting]')));
  check('and nothing is made twice', (await invoke(app, 'project_list')).length === 7 && documentsOnDisk() === 7, String(documentsOnDisk()));
  check('the tree of Snippets is still as it was', digest('state.bin') === before);
  const after = await app.pageErrors();
  check('no errors in the page then', !after.length, JSON.stringify(after).slice(0, 400));
} catch (error) {
  console.error(error);
  check('ran to the end', false, String(error?.message ?? error));
  await app.screenshot('converting-failed').catch(() => {});
} finally {
  app.ownsData = false;
  await app.close().catch(() => {});
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(`${dataDir}-config`, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
