// Snippets made a tree of elements (stage 5 of
// docs/plans/a-general-writing-program.md, record 0144): a notebook of before
// lies on disk, with a box that receives, a snippet on its surface with a
// tag, and a stack of two; Snippets opened for the first time reads it as the
// notebook read it, the box, the tag, the place, the stack and its order and
// the box that receives kept; the tree is written into a folder of its own
// and the notebook's folder is left as it was; a snippet written then is
// there when the application is opened again, and a note put into the
// notebook's folder meanwhile is not, for the tree is not made again; no
// errors in the page. Screenshots in e2e/output/snippets-tree-<n>-<what>.png.

import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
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
async function until(probe, ok, ms = 8000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(200);
    got = await probe();
  }
  return got;
}

/** A snippet of the shape of snippets, as the notebook kept one: its words a paragraph of text. */
function snippet(notes, id, fields, words) {
  const n = new Y.Map();
  notes.set(id, n);
  n.set('kind', 'text');
  n.set('made', fields.made);
  n.set('name', fields.name);
  n.set('went', new Y.Array());
  const tags = new Y.Map();
  n.set('tags', tags);
  for (const tag of fields.tags ?? []) tags.set(tag, true);
  for (const key of ['box', 'at', 'in', 'order']) if (fields[key] !== undefined) n.set(key, fields[key]);
  const body = new Y.XmlFragment();
  n.set('body', body);
  const p = new Y.XmlElement('paragraph');
  p.setAttribute('kind', 'text');
  p.setAttribute('indent', 0);
  const text = new Y.XmlText();
  p.insert(0, [text]);
  body.insert(0, [p]);
  text.insert(0, words);
}

/** The notebook of before, as its state. */
function notebookOfBefore(extra = false) {
  const doc = new Y.Doc();
  const notes = doc.getMap('notes');
  const stacks = doc.getMap('stacks');
  const boxes = doc.getMap('boxes');
  doc.transact(() => {
    const birds = new Y.Map();
    boxes.set('birds', birds);
    birds.set('name', 'Birds');
    birds.set('order', 'a1');
    birds.set('receives', true);
    snippet(notes, 'owls', { name: 'Owls', made: '2026-11-01T10:00:00.000Z', box: 'birds', at: { x: 120, y: 60 }, tags: ['night'] }, 'Owls hunt by night.');
    const herons = new Y.Map();
    stacks.set('herons', herons);
    herons.set('name', 'Herons');
    herons.set('made', '2026-11-02T10:00:00.000Z');
    snippet(notes, 'grey', { name: 'Grey heron', made: '2026-11-03T10:00:00.000Z', in: 'herons', order: 'a0' }, 'Stands in the shallows.');
    snippet(notes, 'purple', { name: 'Purple heron', made: '2026-11-04T10:00:00.000Z', in: 'herons', order: 'a1' }, 'Hides in the reeds.');
    if (extra) snippet(notes, 'late', { name: 'Written into the old folder', made: '2026-11-05T10:00:00.000Z' }, 'Never read.');
  });
  return Y.encodeStateAsUpdate(doc);
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-tree-'));
const notebookDir = join(dataDir, 'notebook');
mkdirSync(notebookDir, { recursive: true });
const before = notebookOfBefore();
writeFileSync(join(notebookDir, 'state.bin'), before);

const read = (app) => app.exec(`return window.__glaukopisNotebook?.read() ?? null`);

let app = await App.launch({ dataDir, keepData: true, width: 1360, height: 880 });
try {
  await app.go('#/notebook');
  await app.waitFor('[data-notebook]', 10000);
  const r = await until(() => read(app), (got) => got?.snippets.length === 3);
  const named = (name) => r?.snippets.find((s) => s.name === name);
  check('the three snippets of the notebook are read', r?.snippets.length === 3, JSON.stringify(r?.snippets.map((s) => s.name)));
  check('the box is kept, and the box that receives', r?.boxes.some((b) => b.id === 'birds' && b.name === 'Birds') && r?.receiving === 'birds', JSON.stringify([r?.boxes, r?.receiving]));
  check('the snippet keeps its box, its tag and its words', named('Owls')?.box === 'birds' && named('Owls')?.tags.join() === 'night' && named('Owls')?.words.includes('hunt by night'), JSON.stringify(named('Owls')));
  const herons = r?.stacks.find((s) => s.name === 'Herons');
  check('the stack is kept with its snippets in their order', herons?.snippets.join() === 'grey,purple' && named('Grey heron')?.in === 'herons', JSON.stringify(herons));
  check('each is the element of its own id', ['owls', 'grey', 'purple'].every((id) => r?.snippets.some((s) => s.id === id)));
  await app.screenshot('snippets-tree-1-made');

  const treeWritten = await until(
    () => existsSync(join(dataDir, 'snippets', 'state.bin')) || existsSync(join(dataDir, 'snippets', 'updates.log')),
    Boolean,
  );
  check('the tree is written into a folder of its own', treeWritten);
  check('the notebook’s folder is left as it was', Buffer.compare(readFileSync(join(notebookDir, 'state.bin')), Buffer.from(before)) === 0);

  // A snippet written now, through the page's own hook.
  await app.exec(`return window.__glaukopisNotebook.makeSnippets(1, 'Written in the tree', 'Words of the tree')`);
  await until(() => read(app), (got) => got?.snippets.some((s) => s.name === 'Written in the tree 1'));
  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
  // The change is written to the log a moment after it is made; the harness ends the program without the window's closing.
  await sleep(2000);
  await app.close();

  // A note put into the old folder meanwhile, as a version before this one would.
  writeFileSync(join(notebookDir, 'state.bin'), notebookOfBefore(true));
  app = await App.launch({ dataDir, keepData: true, width: 1360, height: 880 });
  await app.go('#/notebook');
  await app.waitFor('[data-notebook]', 10000);
  const again = await until(() => read(app), (got) => got?.snippets.length >= 4);
  check('opened again, what was written in the tree is there', again?.snippets.some((s) => s.name === 'Written in the tree 1'), JSON.stringify(again?.snippets.map((s) => s.name)));
  check('and the tree is not made again of the notebook', !again?.snippets.some((s) => s.name === 'Written into the old folder') && again?.snippets.length === 4);
  await app.screenshot('snippets-tree-2-again');
  const errorsAgain = await app.pageErrors();
  check('no errors in the page after opening again', errorsAgain.length === 0, errorsAgain.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('snippets-tree-failure').catch(() => {});
  check('the script stopped', false, String(error?.message ?? error));
} finally {
  await app.close().catch(() => {});
}

const passed = checks.filter((c) => c.ok).length;
console.log(`\n${passed} of ${checks.length} checks passed`);
process.exit(passed === checks.length ? 0 : 1);
