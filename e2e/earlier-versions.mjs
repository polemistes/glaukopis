// Data folders as v0.3.3 itself wrote them, each started on by this version: `e2e/fixtures/earlier-versions/<name>/` is
// a data folder that the program of v0.3.3 made when it was driven by its own script of that name (the README beside them
// says how). A copy of each is opened here. Before anything else is shown this version says that documents were made by an
// earlier version, with Convert and Quit, and nothing is written; Convert converts them (`src/lib/home/shaping.ts`,
// `src/lib/project/model/earlier/`): every word that a document held is in it afterwards, nothing in it is of a shape that
// is no longer read, its design says a name of every kind that its texts are of, which the program had for all documents then,
// the document as it was is among its earlier versions, it opens with its text shown and nothing said, and at the start after
// that nothing is asked and nothing written. Every document says the version of its file format then, by which a version
// without the converter knows that it has been converted; and the data folder says that of its own files.
// Where Snippets held anything, it asks for that too, after the documents, and makes a document in the Inbox of each snippet
// and each stack (`src/lib/notebook/converting.ts`; what becomes of folders and images is in `converting.mjs`): each has every
// word that the program reads of it in Snippets, holds nothing of a shape that is no longer read, and opens; and Snippets
// itself is as it was.
// On `tables`, a copy that is made of the version that was kept opens, by *Earlier versions…* in the menu of the list, and is
// brought into shape as it opens (`src/lib/projects/projects.svelte.ts`). On `figures`, a document file is written of the
// document as v0.3.3 left it, by the command that writes such files, and dropped on the start screen: a document is made of it
// (`src/lib/home/project-file.ts`).
// GLAUKOPIS_EARLIER_DATA names another folder of such data folders; arguments name those to go through, all where none is.
// Screenshots in e2e/output/earlier-versions-<name>-<what>.png.

import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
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

/** The version of the file format of a document, as the window has it. */
const FORM = Number(/^export const FORM = (\d+);$/m.exec(readFileSync(join(here, '..', 'src/lib/project/model/form.ts'), 'utf8'))[1]);
const ASKING = '[data-shaping="asking"]';
const OF_SNIPPETS = '[data-converting="asking"]';
const WINDOW = '[data-projects-pane], .project';
/** The folders on which a copy is made of what was kept, and a file of what there was. */
const COPIED = 'tables';
const FILED = 'figures';
const toasts = (app) =>
  app.exec(
    `return [...document.querySelectorAll('.toaster .toast')].map((t) => t.textContent.replace(/\\s+/g, ' ').trim())`,
  );
const history = (app, id) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke('project_history', { id: arguments[0] })`, id);
const listed = (app) => app.execAsync(`return await window.__TAURI_INTERNALS__.invoke('project_list')`);

/** What the program reads of Snippets on the disk, as `App.projectLoad` reads a document: a state and the changes after it. */
const snippetsLoad = (app) =>
  app.execAsync(
    `const bytes = new Uint8Array(await window.__TAURI_INTERNALS__.invoke('snippets_load'));
     const view = new DataView(bytes.buffer);
     let at = 0;
     const number = () => { const n = view.getUint32(at, true); at += 4; return n; };
     const part = () => { const n = number(); at += n; return bytes.subarray(at - n, at); };
     const base64 = (b) => { let s = ''; for (const c of b) s += String.fromCharCode(c); return btoa(s); };
     const state = part();
     const updates = Array.from({ length: number() }, part).map(base64);
     return { state: state.length ? base64(state) : null, updates };`,
  );

/** Writes a document file of a document, given in base64, as the window has the core write one. */
const writeFile = (app, head, state64) =>
  app.execAsync(
    `const state = Uint8Array.from(atob(arguments[1]), (c) => c.charCodeAt(0));
     const head = new TextEncoder().encode(JSON.stringify(arguments[0]));
     const body = new Uint8Array(4 + head.length + state.length);
     new DataView(body.buffer).setUint32(0, head.length, true);
     body.set(head, 4);
     body.set(state, 4 + head.length);
     return await window.__TAURI_INTERNALS__.invoke('project_file_write', body);`,
    head,
    state64,
  );

/** Drops a file of this computer in the middle of something. */
async function drop(app, path, selector) {
  const at = await app.exec(
    `const r = document.querySelector(arguments[0]).getBoundingClientRect();
     return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`,
    selector,
  );
  await app.execAsync(
    `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
     const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
     await emit('tauri://drag-enter', { paths: [arguments[0]], position });
     await emit('tauri://drag-over', { position });
     await emit('tauri://drag-drop', { paths: [arguments[0]], position });`,
    path,
    at.x,
    at.y,
  );
}

/** Waits, at most `ms`, until there is a document that was not there before; gives it, or nothing. */
async function another(app, before, ms = 20000) {
  const had = new Set(before.map(({ id }) => id));
  for (const end = Date.now() + ms; Date.now() < end; await sleep(200)) {
    const made = (await listed(app)).find(({ id }) => !had.has(id));
    if (made) return made;
  }
  return null;
}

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

/** Every text of every element of a document, the names and what is under them, gone through; `of`, those elements alone. */
function eachIn(doc, show, of) {
  const walk = (part) => {
    show(part);
    if (part instanceof Y.XmlElement || part instanceof Y.XmlFragment) part.toArray().forEach(walk);
  };
  for (const [id, node] of doc.getMap('nodes'))
    if (node instanceof Y.Map && (!of || of.has(id)))
      for (const name of ['title', 'body']) {
        const text = node.get(name);
        if (text instanceof Y.XmlFragment) walk(text);
      }
}

/** How often each word stands in a document; `of`, in those elements of it. */
function wordsOf(doc, of) {
  const letters = [];
  eachIn(doc, (part) => {
    if (part instanceof Y.XmlText)
      for (const { insert } of part.toDelta()) if (typeof insert === 'string') letters.push(insert);
  }, of);
  const count = new Map();
  for (const word of letters.join(' ').match(/[\p{L}\p{N}]{2,}/gu) ?? []) count.set(word, (count.get(word) ?? 0) + 1);
  return count;
}

/** The words that stood in one and do not stand in the other as often. */
const lostOf = (was, is) => [...was].filter(([word, count]) => (is.get(word) ?? 0) < count).map(([word]) => word);
const sumOf = (words) => [...words.values()].reduce((a, b) => a + b, 0);

/**
 * What Snippets held: the snippets and the stacks, each with all the elements that are in it. The folders are right under the
 * top, and those are right under the folders.
 */
function thingsIn(doc) {
  const under = new Map();
  for (const [id, node] of doc.getMap('nodes')) {
    const parent = node instanceof Y.Map ? node.get('parent') : null;
    if (parent) under.set(parent, [...(under.get(parent) ?? []), id]);
  }
  const branch = (id) => [id, ...(under.get(id) ?? []).flatMap(branch)];
  const things = (under.get('project') ?? []).flatMap((folder) => under.get(folder) ?? []);
  return new Map(things.map((id) => [id, new Set(branch(id))]));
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

/** The kinds that every text can have, and no document says: the points of a list, by an earlier name too, and the captions. */
const OF_EVERY_TEXT = ['text', 'item', 'list', 'numbered', 'todo', 'caption', 'table-caption', 'caption-number'];
/**
 * The kinds that the texts of a project are of and their documents say no name of, but for the writer's own. The document of an
 * element is that of the nearest at or over it that says a document type, and else that of the top.
 */
function kindsUnsaidIn(doc) {
  const nodes = doc.getMap('nodes');
  const own = doc.getMap('passageKinds');
  const unsaid = new Set();
  for (const id of nodes.keys()) {
    let at = id;
    while (at !== 'project' && !nodes.get(at).get('document')?.template) at = nodes.get(at).get('parent');
    const of = (kind) => {
      const now = kind === 'verse' ? 'line' : kind;
      if (!now || OF_EVERY_TEXT.includes(now) || own.has(now)) return;
      if (!nodes.get(at).get(`design:kinds/${now}/name`)) unsaid.add(now);
    };
    eachIn(doc, (part) => {
      if (part instanceof Y.XmlText) for (const { attributes } of part.toDelta()) of(attributes?.kind?.name);
      else if (part.nodeName === 'paragraph') of(part.getAttribute('kind'));
    }, new Set([id]));
  }
  return [...unsaid];
}

/** Opens a document from the start screen, and says whether it opens and shows its text, with nothing said. */
async function opens(app, name, { id, name: called }, was) {
  await app.home();
  await sleep(300);
  await app.go(`#/project/${encodeURIComponent(id)}`);
  const opened = await app.waitFor('.project', 15000).then(() => true, () => false);
  check(`${name}, “${called}”: it opens`, opened, (await toasts(app)).join(' | '));
  if (!opened) return;
  await shows(app, name, called, was);
  const told = await toasts(app);
  check(`${name}, “${called}”: nothing is said as it is opened`, told.length === 0, told.join(' | '));
  await app.screenshot(`earlier-versions-${name}-${id.slice(0, 8)}`);
}

/** Says whether the document that is open shows its text. */
async function shows(app, name, called, was) {
  await app.view('text').catch(() => {});
  await sleep(1200);
  const shown = await app.exec(`return document.body.textContent ?? ''`);
  // The longest words of it, which no label of the window has.
  const some = [...was.keys()].filter((word) => word.length > 6).sort((a, b) => b.length - a.length).slice(0, 5);
  const missing = some.filter((word) => !shown.includes(word));
  check(`${name}, “${called}”: its text is shown`, some.length === 0 || missing.length < some.length, `not seen: ${missing.join(' ')}`);
}

/** Says whether a document as the disk has it now has every word it had, and nothing that is no longer read. */
async function isWhole(app, name, { id, name: called }, was) {
  const now = docOf(await app.projectLoad(id));
  const lost = lostOf(was, wordsOf(now));
  check(`${name}, “${called}”: every word is there (${sumOf(was)})`, lost.length === 0, lost.slice(0, 12).join(' '));
  const left = oldShapesIn(now);
  check(`${name}, “${called}”: nothing in it is of a shape that is no longer read`, left.length === 0, left.join(', '));
  const says = [...now.getMap('form').keys()].map(Number);
  check(`${name}, “${called}”: it says the version of its file format`, Math.max(0, ...says) === FORM, says.join(', '));
  const unsaid = kindsUnsaidIn(now);
  check(`${name}, “${called}”: it says the kinds that its texts are of`, unsaid.length === 0, unsaid.join(', '));
}

/** The data folders to go through: those named, or all that there are. */
const wanted = process.argv.slice(2);
const names = existsSync(from)
  ? readdirSync(from)
      .filter((name) => statSync(join(from, name)).isDirectory() && ['projects', 'snippets', 'notebook'].some((one) => existsSync(join(from, name, one))))
      .filter((name) => !wanted.length || wanted.includes(name))
      .sort()
  : [];
check('there are data folders of an earlier version to go through', names.length > 0, from);

for (const name of names) {
  console.log(`\n── ${name} ──`);
  const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-'));
  cpSync(join(from, name), dataDir, { recursive: true });
  const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
  let app;
  try {
    app = await App.launch({ dataDir });
    await app.waitFor(`${ASKING}, ${OF_SNIPPETS}, ${WINDOW}`, 20000);
    const all = await listed(app);
    const collected = await snippetsLoad(app);
    const kept = docOf(collected);
    const things = thingsIn(kept);
    const before = new Map();
    for (const { id } of all) before.set(id, await app.projectLoad(id));
    const were = new Map([...before].map(([id, loaded]) => [id, docOf(loaded)]));
    // A document with nothing in it yet is of no version.
    const holds = [...were.values()].some((doc) => doc.getMap('nodes').size > 0 || doc.getMap('maps').size > 0);
    const asks = await app.exists(ASKING);
    check(`${name}: it asks before anything is converted, where a document holds something`, asks === holds, `asks: ${asks}, holds: ${holds}`);
    if (!asks && !things.size) continue;

    // ---- the documents ----
    if (asks) {
      const old = [...were].filter(([, doc]) => oldShapesIn(doc).length).length;
      console.log(`      ${all.length} document(s), ${old} with something that is no longer read: ${[...new Set([...were.values()].flatMap(oldShapesIn))].join(', ') || 'nothing'}`);
      await sleep(800);
      await app.screenshot(`earlier-versions-${name}-asked`);
      await app.click(`${ASKING} [data-shaping-convert]`);
      await app.waitFor(`${OF_SNIPPETS}, ${WINDOW}`, 30000);
    }

    // ---- and what Snippets held ----
    // Not asked at once: it is read first, and the window may show that it is.
    if (things.size) {
      await app.waitFor(OF_SNIPPETS, 20000);
      const asked = await app.exec(`return document.querySelector('${OF_SNIPPETS}')?.textContent ?? ''`);
      const counted = things.size === 1 ? 'The one thing in Snippets' : `${things.size} snippets and stacks`;
      check(`${name}: it asks for what is in Snippets, and says how many things there are`, asked.includes(counted), asked.slice(0, 200));
      check(`${name}: and nothing is made of it before that is answered`, (await listed(app)).length === all.length);
      await sleep(800);
      await app.screenshot(`earlier-versions-${name}-asked-of-snippets`);
      await app.click(`${OF_SNIPPETS} [data-converting-convert]`);
    }
    await app.waitFor(WINDOW, 30000);
    await sleep(1500);
    const said = await toasts(app);
    const folder = existsSync(join(dataDir, 'format.json')) ? readFileSync(join(dataDir, 'format.json'), 'utf8') : '';
    check(`${name}: the data folder says the version of its files`, folder === '{"format":1}', folder);
    check(`${name}: once converted nothing is said`, !(await app.exists('[data-shaping], [data-converting]')) && said.length === 0, said.join(' | '));

    for (const one of all) {
      const was = wordsOf(were.get(one.id));
      await isWhole(app, name, one, was);
      const versions = await history(app, one.id);
      check(`${name}, “${one.name}”: as it was, it is among its earlier versions`, Array.isArray(versions) && versions.length >= 1, JSON.stringify(versions).slice(0, 80));
      await opens(app, name, one, was);
    }

    const inbox = (await listed(app)).filter(({ id }) => !were.has(id));
    check(`${name}: each snippet and each stack is a document, and nothing else is made`, inbox.length === things.size && inbox.every(({ id }) => things.has(id)), `${inbox.length} of ${things.size}`);
    for (const one of inbox) {
      if (!things.has(one.id)) continue;
      const was = wordsOf(kept, things.get(one.id));
      await isWhole(app, name, one, was);
      await opens(app, name, one, was);
    }

    // ---- a copy of the version that was kept ----
    if (name === COPIED) {
      const [one] = all;
      const there = await listed(app);
      await app.home();
      await app.waitFor(`[data-projects-pane] .row.project[data-project="${one.id}"]`, 8000);
      await sleep(400);
      await app.rightClick(`[data-projects-pane] .row.project[data-project="${one.id}"]`);
      await app.clickText('[role^="menuitem"]', 'Earlier versions');
      await app.waitFor('dialog li', 8000);
      await sleep(200);
      // The newest is the one that was kept as it was converted.
      await app.exec(`document.querySelector('dialog li button').click();`);
      const copy = await another(app, there);
      check(`${name}: a copy is made of the version that was kept`, !!copy, (await toasts(app)).join(' | '));
      if (copy) {
        const opened = await app
          .waitUntil(`return location.hash.includes('${encodeURIComponent(copy.id)}') && !!document.querySelector('.project')`, 15000, 'the copy')
          .then(() => true, () => false);
        check(`${name}, “${copy.name}”: it opens`, opened, (await toasts(app)).join(' | '));
        const was = wordsOf(were.get(one.id));
        if (opened) await shows(app, name, copy.name, was);
        await app.screenshot(`earlier-versions-${name}-a-copy`);
        await isWhole(app, name, copy, was);
        const versions = await history(app, copy.id);
        const isKept = Array.isArray(versions) && versions.length >= 1;
        check(`${name}, “${copy.name}”: and it is kept as it was among its own earlier versions`, isKept, JSON.stringify(versions).slice(0, 80));
      }
    }

    // ---- a document file of what there was ----
    if (name === FILED) {
      const [one] = all;
      const doc = were.get(one.id);
      const path = join(desk, 'Of before.glaukopis');
      const form = Math.max(1, ...[...doc.getMap('form').keys()].map(Number).filter(Number.isInteger));
      // Of the same name: the new document is called by it, with a number after, and keeps the words of its title.
      const head = { path, name: one.name, description: '', pictures: [], fonts: [], records: [], form };
      await writeFile(app, head, Buffer.from(Y.encodeStateAsUpdate(doc)).toString('base64'));
      check(`${name}: a document file is written of the document as it was`, existsSync(path));
      const there = await listed(app);
      await app.home();
      await sleep(400);
      await drop(app, path, '[data-start]');
      const made = await another(app, there);
      check(`${name}: a document is made of the file`, !!made, (await toasts(app)).join(' | '));
      if (made) {
        const was = wordsOf(doc);
        await app.waitFor('.project', 15000);
        await shows(app, name, made.name, was);
        await app.screenshot(`earlier-versions-${name}-of-a-file`);
        await isWhole(app, name, made, was);
      }
    }

    const errors = await app.pageErrors();
    check(`${name}: no errors in the page`, errors.length === 0, errors.slice(0, 3).join(' | '));
    await app.home();
    await sleep(800);
    const last = await listed(app);
    const after = new Map();
    for (const { id } of last) after.set(id, await app.projectLoad(id));
    await app.quit();
    app = null;

    // ---- the start after: nothing more ----
    app = await App.launch({ dataDir });
    await app.waitFor(WINDOW, 20000);
    await sleep(1500);
    check(`${name}: the next start asks nothing`, !(await app.exists('[data-shaping], [data-converting]')));
    let same = (await listed(app)).length === last.length;
    for (const { id } of last) {
      const again = await app.projectLoad(id);
      const doc = docOf(again);
      const [was, is] = [wordsOf(docOf(after.get(id))), wordsOf(doc)];
      if ([...was].some(([word, count]) => is.get(word) !== count) || oldShapesIn(doc).length) same = false;
    }
    check(`${name}: and the documents are as they were left`, same);
    check(`${name}: and Snippets on the disk is as it was`, JSON.stringify(await snippetsLoad(app)) === JSON.stringify(collected));
  } catch (error) {
    console.log(`FAIL  ${name}: the script stopped:`, error?.message ?? error);
    checks.push({ name: `${name}: ran to the end`, ok: false });
    await app?.screenshot(`earlier-versions-${name}-stopped`).catch(() => {});
  } finally {
    await app?.close().catch(() => {});
    if (!process.env.GLAUKOPIS_E2E_KEEP) {
      rmSync(dataDir, { recursive: true, force: true });
      rmSync(`${dataDir}-config`, { recursive: true, force: true });
      rmSync(desk, { recursive: true, force: true });
    }
  }
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
