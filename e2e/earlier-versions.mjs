// Data folders as v0.3.3 itself wrote them, each started on by this version: `e2e/fixtures/earlier-versions/<name>/` is
// a data folder that the program of v0.3.3 made when it was driven by its own script of that name (the README beside them
// says how). A copy of each is opened here. Before anything else is shown this version says that documents were made by an
// earlier version, with Convert and Quit, and nothing is written; Convert converts them (`src/lib/home/shaping.ts`,
// `src/lib/project/model/earlier/`): every word that a document held is in it afterwards, nothing in it is of a shape that
// is no longer read, the document as it was is among its earlier versions, it opens with its text shown and nothing said,
// and at the start after that nothing is asked and nothing written.
// GLAUKOPIS_EARLIER_DATA names another folder of such data folders; arguments name those to go through, all where none is.
// Screenshots in e2e/output/earlier-versions-<name>-<what>.png.

import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as Y from 'yjs';
import { App, sleep } from './harness.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const from = process.env.GLAUKOPIS_EARLIER_DATA ?? join(here, 'fixtures', 'earlier-versions');

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const ASKING = '[data-shaping="asking"]';
const toasts = (app) =>
  app.exec(
    `return [...document.querySelectorAll('.toaster .toast')].map((t) => t.textContent.replace(/\\s+/g, ' ').trim())`,
  );
const history = (app, id) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke('project_history', { id: arguments[0] })`, id);
const listed = (app) => app.execAsync(`return await window.__TAURI_INTERNALS__.invoke('project_list')`);

/** A document as the disk keeps it, read here. */
function docOf({ state, updates }) {
  const doc = new Y.Doc();
  if (state) Y.applyUpdate(doc, Buffer.from(state, 'base64'));
  for (const update of updates) {
    try {
      Y.applyUpdate(doc, Buffer.from(update, 'base64'));
    } catch {
      // A change that cannot be applied is left, as when the document is opened.
    }
  }
  return doc;
}

/** Every text of every element of a document, the names and what is under them, gone through. */
function eachIn(doc, show) {
  const walk = (part) => {
    show(part);
    if (part instanceof Y.XmlElement || part instanceof Y.XmlFragment) part.toArray().forEach(walk);
  };
  for (const node of doc.getMap('nodes').values())
    if (node instanceof Y.Map)
      for (const name of ['title', 'body']) {
        const text = node.get(name);
        if (text instanceof Y.XmlFragment) walk(text);
      }
}

/** How often each word stands in a document. */
function wordsOf(doc) {
  const letters = [];
  eachIn(doc, (part) => {
    if (part instanceof Y.XmlText)
      for (const { insert } of part.toDelta()) if (typeof insert === 'string') letters.push(insert);
  });
  const count = new Map();
  for (const word of letters.join(' ').match(/[\p{L}\p{N}]{2,}/gu) ?? []) count.set(word, (count.get(word) ?? 0) + 1);
  return count;
}

/** What this version does not read: blocks that are no more, a caption inside its image, and what was said of the numbers of lines. */
const GONE = ['table_caption', 'refmark', 'rich', 'blockquote', 'verse', 'verse_line', 'script', 'passage', 'bullet_list', 'ordered_list', 'list_item'];
const SAID = { paragraph: ['numbering', 'every', 'side', 'only', 'from'], linemark: ['counted', 'hidden', 'shown'], figure: ['numbered', 'label'], tabular: ['numbered', 'label'] };
function oldShapesIn(doc) {
  const found = new Set();
  eachIn(doc, (part) => {
    if (!(part instanceof Y.XmlElement)) return;
    const name = part.nodeName;
    if (GONE.includes(name)) found.add(name);
    if (name === 'figure' && part.length > 0) found.add('a caption in its image');
    for (const said of SAID[name] ?? []) if ((part.getAttribute(said) ?? null) !== null) found.add(`${name}.${said}`);
  });
  return [...found];
}

/** The data folders to go through: those named, or all that there are. */
const wanted = process.argv.slice(2);
const names = existsSync(from)
  ? readdirSync(from)
      .filter((name) => statSync(join(from, name)).isDirectory() && existsSync(join(from, name, 'projects')))
      .filter((name) => !wanted.length || wanted.includes(name))
      .sort()
  : [];
check('there are data folders of an earlier version to go through', names.length > 0, from);

for (const name of names) {
  console.log(`\n── ${name} ──`);
  const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-'));
  cpSync(join(from, name), dataDir, { recursive: true });
  let app;
  try {
    app = await App.launch({ dataDir });
    await app.waitFor(`${ASKING}, [data-projects-pane], .project`, 20000);
    const all = await listed(app);
    if (!all.length) {
      check(`${name}: with no document nothing is asked`, !(await app.exists(ASKING)));
      continue;
    }
    const before = new Map();
    for (const { id } of all) before.set(id, await app.projectLoad(id));
    const were = new Map([...before].map(([id, loaded]) => [id, docOf(loaded)]));
    // A document with nothing in it yet is of no version.
    const holds = [...were.values()].some((doc) => doc.getMap('nodes').size > 0 || doc.getMap('maps').size > 0);
    const asks = await app.exists(ASKING);
    check(`${name}: it asks before anything is converted, where a document holds something`, asks === holds, `asks: ${asks}, holds: ${holds}`);
    if (!asks) continue;
    const old = [...were].filter(([, doc]) => oldShapesIn(doc).length).length;
    console.log(`      ${all.length} document(s), ${old} with something that is no longer read: ${[...new Set([...were.values()].flatMap(oldShapesIn))].join(', ') || 'nothing'}`);
    await sleep(800);
    await app.screenshot(`earlier-versions-${name}-asked`);
    await app.click(`${ASKING} [data-shaping-convert]`);
    await app.waitFor('[data-projects-pane], .project', 30000);
    await sleep(1500);
    const said = await toasts(app);
    check(`${name}: once converted nothing is said`, !(await app.exists('[data-shaping]')) && said.length === 0, said.join(' | '));

    for (const { id, name: called } of all) {
      const loaded = await app.projectLoad(id);
      const now = docOf(loaded);
      const [was, is] = [wordsOf(were.get(id)), wordsOf(now)];
      const lost = [...was].filter(([word, count]) => (is.get(word) ?? 0) < count).map(([word]) => word);
      check(`${name}, “${called}”: every word is there (${[...was.values()].reduce((a, b) => a + b, 0)})`, lost.length === 0, lost.slice(0, 12).join(' '));
      const left = oldShapesIn(now);
      check(`${name}, “${called}”: nothing in it is of a shape that is no longer read`, left.length === 0, left.join(', '));
      const versions = await history(app, id);
      check(`${name}, “${called}”: as it was, it is among its earlier versions`, Array.isArray(versions) && versions.length >= 1, JSON.stringify(versions).slice(0, 80));

      // Opened, it shows its text, and nothing is said.
      await app.home();
      await sleep(300);
      await app.go(`#/project/${encodeURIComponent(id)}`);
      const opened = await app.waitFor('.project', 15000).then(() => true, () => false);
      check(`${name}, “${called}”: it opens`, opened, (await toasts(app)).join(' | '));
      if (!opened) continue;
      await app.view('text').catch(() => {});
      await sleep(1200);
      const shown = await app.exec(`return document.body.textContent ?? ''`);
      // The longest words of it, which no label of the window has.
      const some = [...was.keys()].filter((word) => word.length > 6).sort((a, b) => b.length - a.length).slice(0, 5);
      const missing = some.filter((word) => !shown.includes(word));
      check(`${name}, “${called}”: its text is shown`, some.length === 0 || missing.length < some.length, `not seen: ${missing.join(' ')}`);
      const told = await toasts(app);
      check(`${name}, “${called}”: nothing is said as it is opened`, told.length === 0, told.join(' | '));
      await app.screenshot(`earlier-versions-${name}-${id.slice(0, 8)}`);
    }
    const errors = await app.pageErrors();
    check(`${name}: no errors in the page`, errors.length === 0, errors.slice(0, 3).join(' | '));
    await app.home();
    await sleep(800);
    const after = new Map();
    for (const { id } of all) after.set(id, await app.projectLoad(id));
    await app.quit();
    app = null;

    // ---- the start after: nothing more ----
    app = await App.launch({ dataDir });
    await app.waitFor('[data-projects-pane], .project', 20000);
    await sleep(1500);
    check(`${name}: the next start asks nothing`, !(await app.exists('[data-shaping]')));
    let same = true;
    for (const { id } of all) {
      const again = await app.projectLoad(id);
      const doc = docOf(again);
      const [was, is] = [wordsOf(docOf(after.get(id))), wordsOf(doc)];
      if ([...was].some(([word, count]) => is.get(word) !== count) || oldShapesIn(doc).length) same = false;
    }
    check(`${name}: and the documents are as they were left`, same);
  } catch (error) {
    console.log(`FAIL  ${name}: the script stopped:`, error?.message ?? error);
    checks.push({ name: `${name}: ran to the end`, ok: false });
    await app?.screenshot(`earlier-versions-${name}-stopped`).catch(() => {});
  } finally {
    await app?.close().catch(() => {});
    if (!process.env.GLAUKOPIS_E2E_KEEP) {
      rmSync(dataDir, { recursive: true, force: true });
      rmSync(`${dataDir}-config`, { recursive: true, force: true });
    }
  }
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
