// Every document on the computer brought into the shape of this version at
// the first start (`src/lib/home/shaping.ts`), opened or not, asked first. A
// document is made and a change of the shape an earlier version wrote, maps
// with a centre each, is written into its log, as the application writes
// changes; the application is closed and started anew as though it had never
// gone through its documents. Before it shows anything else it says that a
// document was made by an earlier version, with Convert and Quit, and nothing
// is written; Quit ends the program with nothing written and the pass not
// marked done; started again it asks again, and Convert converts: the change
// is in the log, the document as it was is among its earlier versions,
// nothing is said after, and the document's tree is under it in the list
// without its being opened. At the start after that nothing is asked and
// nothing written. A first start with nothing old asks nothing.
// Screenshots in e2e/output/projects-shaped-<n>-<what>.png.

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as Y from 'yjs';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** Waits, at most `ms`, until `probe` gives what `ok` takes; gives the last it gave. */
async function until(probe, ok, ms = 10000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(200);
    got = await probe();
  }
  return got;
}

/** A document as an earlier version wrote it: a map with its centre and a child, no element of the document. */
function oldShape() {
  const doc = new Y.Doc();
  doc.transact(() => {
    const map = new Y.Map();
    map.set('name', 'Wrath');
    map.set('root', 'c1');
    map.set('order', 'a0');
    doc.getMap('maps').set('m1', map);
    const node = (id, parent, order, name) => {
      const n = new Y.Map();
      n.set('map', 'm1');
      n.set('parent', parent);
      n.set('order', order);
      const title = new Y.XmlFragment();
      n.set('title', title);
      n.set('body', new Y.XmlFragment());
      doc.getMap('nodes').set(id, n);
      // A name is one line, `title`, in every version: anything else in it no editor shows, and such a document is left as it is.
      const line = new Y.XmlElement('title');
      line.insert(0, [new Y.XmlText(name)]);
      title.insert(0, [line]);
    };
    node('c1', null, 'a0', 'Wrath');
    node('c2', 'c1', 'a0', 'Achilles sulks');
  });
  return Buffer.from(Y.encodeStateAsUpdate(doc)).toString('base64');
}

/** Whether a process is still there. */
function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}
const ASKING = '[data-shaping="asking"]';
const said = (app) => app.exec(`return document.querySelector('${ASKING} .message')?.textContent.replace(/\\s+/g, ' ').trim() ?? null`);
const MESSAGE = 'A document was made by an earlier version of Glaukopis. It is converted to this version now, and kept as it was among its earlier versions.';

const toasts = (app) =>
  app.exec(
    `return [...document.querySelectorAll('.toaster .toast')].map((t) => t.textContent.replace(/\\s+/g, ' ').trim())`,
  );
const history = (app, id) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke('project_history', { id: arguments[0] })`, id);

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-'));
const settingsFile = join(dataDir, 'settings.json');
let app;
try {
  // ---- a first start, with nothing old ----
  app = await App.launch({ dataDir });
  await app.waitFor('[data-projects-pane]', 15000);
  await sleep(1500);
  check('a first start with no document asks nothing and says nothing', !(await app.exists('[data-shaping]')) && (await toasts(app)).length === 0, (await toasts(app)).join(' | '));
  const info = await app.execAsync(
    `return await window.__TAURI_INTERNALS__.invoke('project_create', { name: 'Wrath', id: null, folder: null })`,
  );
  await app.projectAppend(info.id, oldShape());
  const before = await app.projectLoad(info.id);
  await app.quit();
  app = null;

  // ---- as though it had never gone through its documents ----
  const forget = () => {
    const settings = JSON.parse(readFileSync(settingsFile, 'utf8'));
    const was = settings.projectsShaped;
    delete settings.projectsShaped;
    writeFileSync(settingsFile, JSON.stringify(settings));
    return was;
  };
  check('the pass was marked done at the first start', forget() === 2);

  // ---- asked first, and Quit: the program ends with nothing written ----
  app = await App.launch({ dataDir });
  await app.waitFor(ASKING, 15000);
  check('it says that a document is of an earlier version, before anything is converted', (await said(app)) === MESSAGE, await said(app));
  const buttons = await app.exec(`return [...document.querySelectorAll('${ASKING} footer button')].map((b) => b.textContent.trim())`);
  check('with Quit and Convert', buttons.join() === 'Quit,Convert', buttons.join());
  check('and nothing else of the window is shown', !(await app.exists('[data-projects-pane]')) && !(await app.exists('.text-view')));
  let now = await app.projectLoad(info.id);
  check('nothing is written while it asks', now.updates.length === before.updates.length && now.state === before.state && (await history(app, info.id)).length === 0);
  // The question rises into place as the window is shown.
  await sleep(1500);
  await app.screenshot('projects-shaped-1-asked');
  await app.press('Escape');
  await sleep(300);
  check('Escape leaves the question standing', await app.exists(ASKING));
  const pids = app.appPids();
  await app.exec(`document.querySelector('${ASKING} [data-shaping-quit]').click(); return null;`).catch(() => {});
  const gone = await until(() => pids.length > 0 && !pids.some(alive), (g) => g, 15000);
  check('Quit ends the program', gone, pids.join());
  app.session = null;
  await app.close();
  app = null;
  const kept = JSON.parse(readFileSync(settingsFile, 'utf8'));
  check('and the pass is not marked done', kept.projectsShaped === undefined, JSON.stringify(kept.projectsShaped));

  // ---- started again it asks again, and Convert converts ----
  app = await App.launch({ dataDir });
  await app.waitFor(ASKING, 15000);
  now = await app.projectLoad(info.id);
  check('after Quit the document is as it was', now.updates.length === before.updates.length && now.state === before.state && (await history(app, info.id)).length === 0);
  await app.click(`${ASKING} [data-shaping-convert]`);
  await app.waitFor('[data-projects-pane]', 15000);
  await sleep(1200);
  check('once converted the window goes on, and nothing more is said', !(await app.exists('[data-shaping]')) && (await toasts(app)).length === 0, (await toasts(app)).join(' | '));
  await app.screenshot('projects-shaped-2-converted');
  const after = await app.projectLoad(info.id);
  check('the change is written into its log', after.updates.length === before.updates.length + 1, `${before.updates.length} → ${after.updates.length}`);
  const doc = new Y.Doc();
  if (after.state) Y.applyUpdate(doc, Buffer.from(after.state, 'base64'));
  for (const u of after.updates) Y.applyUpdate(doc, Buffer.from(u, 'base64'));
  check('it is one tree with the element of the document', doc.getMap('maps').size === 0 && doc.getMap('nodes').has('project'), [...doc.getMap('nodes').keys()].join(','));
  const versions = await history(app, info.id);
  check('the document as it was is among its earlier versions', Array.isArray(versions) && versions.length === 1, JSON.stringify(versions));
  check('the document was not opened', !(await app.exists('.text-view .section')));

  // Its tree in the list, read from the disk without its being opened.
  await app.exec(
    `document.querySelector('[data-projects-pane] .row.project[data-row="p:' + arguments[0] + '"] .fold')?.click(); return null;`,
    info.id,
  );
  // The map's centre under the document, and what stood under it under that.
  await until(
    () => app.exec(`return document.querySelectorAll('[data-projects-pane] .row.element').length`),
    (n) => n > 0,
  );
  await app.exec(
    `document.querySelector('[data-projects-pane] .row.element[data-row-holds]:not([data-row-open]) .fold')?.click(); return null;`,
  );
  const list = await until(
    () => app.exec(`return document.querySelector('[data-projects-pane]')?.textContent ?? ''`),
    (t) => t.includes('Achilles sulks'),
  );
  check('its tree is under it in the list', list.includes('Achilles sulks'), list.replace(/\s+/g, ' ').slice(0, 200));
  await app.screenshot('projects-shaped-3-list');
  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
  await app.quit();
  app = null;

  // ---- the start after: nothing more ----
  app = await App.launch({ dataDir });
  await app.waitFor('[data-projects-pane]', 15000);
  await sleep(1500);
  check('the next start asks nothing and says nothing', !(await app.exists('[data-shaping]')) && (await toasts(app)).length === 0, (await toasts(app)).join(' | '));
  const again = await app.projectLoad(info.id);
  check('and writes nothing', again.updates.length === after.updates.length && again.state === after.state);
} catch (error) {
  console.log('FAIL  the script stopped:', error?.message ?? error);
  checks.push({ name: 'the script ran to the end', ok: false });
  await app?.screenshot('projects-shaped-stopped').catch(() => {});
} finally {
  await app?.close().catch(() => {});
  if (!process.env.GLAUKOPIS_E2E_KEEP) {
    rmSync(dataDir, { recursive: true, force: true });
    rmSync(`${dataDir}-config`, { recursive: true, force: true });
  }
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
