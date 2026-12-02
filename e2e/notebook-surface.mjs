// The one surface of Snippets without frames (docs/plans/the-surface-without-frames.md,
// part 3): no folder is drawn on it; what is written waits in New; a line
// dragged from New onto the ground lies there and stays in its folder, its
// card saying the folder's name; Spread out places the rest; a card dropped
// on a card of its folder makes a stack there; a snippet of one folder
// dropped onto a stack of another is in the stack and counted in that folder
// at the left; one dropped onto a snippet of another folder makes one new
// stack in the folder of the snippet dropped on; a line dragged out of a
// stack stays in it, marked, and dropped on another folder's row in the list
// is loose in that folder and lies where it lay; Take out of the stack in the
// menu of a line makes it loose in the stack's folder; a press on a folder
// moves nothing, not even the view, makes what is not in it faint and New
// show only what waits in it; and no errors in the page. Screenshots in
// e2e/output/notebook-surface-<n>-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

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

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-notebook-surface-'));
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-notebook-surface-desk-'));
const SURFACE = '[data-surface]';
const FOLDERS = '[data-projects-pane] [data-snippets-folders] [data-row-kind="folder"]';

/** What the tree holds, as the page reads it. */
const read = (app) => app.exec(`return window.__glaukopisNotebook.read()`);
/** A snippet or a stack by its name: its id, folder (by name) and the stack it is in. */
async function thing(app, name) {
  const r = await read(app);
  const s = r.snippets.find((x) => x.name === name) ?? r.stacks.find((x) => x.name === name);
  if (!s) return null;
  const box = r.boxes.find((b) => b.id === s.box);
  return { id: s.id, box: box?.name || 'Unsorted', in: s.in };
}
/** The stack a snippet is in, as the tree has it: what it holds, by name, and its folder. */
async function stackOf(app, name) {
  const r = await read(app);
  const s = r.snippets.find((x) => x.name === name);
  const st = r.stacks.find((x) => x.id === s?.in);
  if (!st) return null;
  const names = (ids) => ids.map((id) => r.snippets.find((x) => x.id === id)?.name ?? id);
  return { id: st.id, holds: names(st.snippets), box: r.boxes.find((b) => b.id === st.box)?.name || 'Unsorted' };
}
/** Every card and stack where the surface lays it out, and the view: what must not move by itself. */
const places = (app) =>
  app.exec(
    `return [document.querySelector('${SURFACE} .world').style.transform,
       ...Array.from(document.querySelectorAll('${SURFACE} [data-card], ${SURFACE} [data-stack]')).map((k) =>
         (k.dataset.card ?? k.dataset.stack) + ' ' + k.style.transform).sort()]`,
  );
/** The lines of New. */
const pileLines = (app) =>
  app.exec(
    `const p = document.querySelector('${SURFACE} [data-pile]');
     return p ? Array.from(p.querySelectorAll('[data-stack-line] .words')).map((w) => w.textContent.trim()) : []`,
  );
const card = (app, id) => app.exec(`return document.querySelector('${SURFACE} [data-card="${id}"]')`);
const cardFacts = (app, id) =>
  app.exec(
    `const c = document.querySelector('${SURFACE} [data-card="${id}"]');
     return c ? { transform: c.style.transform, kept: c.querySelector('[data-kept]')?.textContent.trim() ?? null, faint: c.classList.contains('faint') } : null`,
  );
const line = (app, id) => app.exec(`return document.querySelector('${SURFACE} [data-stack] [data-stack-line="${id}"]')`);
/** The folders in the list at the left: name and count. */
const folders = (app) =>
  app.exec(
    `return Object.fromEntries(Array.from(document.querySelectorAll('${FOLDERS}')).map((r) => [r.querySelector('.name').textContent.trim(), r.querySelector('.count')?.textContent.trim() ?? '0']))`,
  );
const folderRow = (app, name) => app.findByText(`${FOLDERS} .name`, name);
async function menuItems(app) {
  await app.waitFor('.menu [role="menuitem"]', 3000);
  await sleep(150);
  return app.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((m) => m.textContent.trim())`);
}
async function choose(app, words) {
  const item = await app.exec(
    `return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).find((m) => m.textContent.trim().startsWith(arguments[0])) ?? null`,
    words,
  );
  if (!item) throw new Error(`no item ${words} in the menu`);
  await app.click(item);
  await sleep(300);
}
/** Makes a snippet on the page with a name and words, from the button given. */
async function makeNote(app, button, name, words) {
  await app.click(button);
  await app.waitFor('[data-note-editor] [data-note-text] .ProseMirror', 5000);
  await app.waitUntil(`return !!document.activeElement?.closest?.('[data-note-text]')`, 3000, 'the cursor in the new snippet');
  await app.keys(words);
  await app.click('[data-note-name]');
  await app.keys(['Control', 'a']);
  await app.keys(name);
  await app.press('Enter');
  await sleep(300);
}
const showAll = async (app) => {
  await app.click('[data-projects-pane] [data-snippets-row]');
  await sleep(600);
};
/** Shows all of the surface, as Ctrl+0 does. */
const fit = async (app) => {
  await app.exec(`document.querySelector('${SURFACE}').focus()`);
  await app.keys(['Control', '0']);
  await sleep(500);
};
const drop = async (app, from, to) => {
  await app.drag(from, to);
  await sleep(600);
};

const app = await App.launch({ dataDir, keepData: true, width: 1440, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.keys(['Control', '3']);
  await app.waitFor('[data-notebook-empty]', 8000);

  // ---- three snippets in Unsorted, a folder Greek with two ----
  await makeNote(app, await app.findByText('[data-notebook-empty] button', 'New snippet'), 'Owls', 'The owl is hers.');
  await makeNote(app, '[data-new-note]', 'Athens', 'Her city.');
  await makeNote(app, '[data-new-note]', 'Olive', 'Her tree.');
  await app.press('Escape');
  await app.click('[data-projects-pane] [data-new-box]');
  await app.waitFor('[data-snippets-folders] [data-naming]', 3000);
  await app.keys('Greek');
  await app.press('Enter');
  await sleep(400);
  await app.click(await folderRow(app, 'Greek'));
  await sleep(400);
  await makeNote(app, '[data-new-note]', 'Hymn', 'Sing, goddess.');
  await makeNote(app, '[data-new-note]', 'Letter', 'Dear friend.');
  await app.press('Escape');
  await sleep(300);
  await showAll(app);
  check('Snippets is shown as its surface', await app.exists(SURFACE));
  check('no folder is drawn on the surface', !(await app.exists('[data-frame]')));
  let pile = await until(() => pileLines(app), (p) => p.length === 5);
  check('with Snippets chosen, New shows all that waits, of every folder', pile.length === 5, pile.join(', '));

  // ---- a line of New onto the ground: in its folder still ----
  const letter = await thing(app, 'Letter');
  const fromPile = await app.exec(`return document.querySelector('${SURFACE} [data-pile] [data-stack-line="${letter.id}"]')`);
  await app.drag(fromPile, { dx: 320, dy: 120 });
  await sleep(600);
  let facts = await cardFacts(app, letter.id);
  check(
    'a snippet dragged from New onto the ground lies there and is in the folder it was in, as its card says',
    !!facts && (await thing(app, 'Letter')).box === 'Greek' && facts.kept === 'Greek',
    JSON.stringify(facts),
  );

  await app.click(`${SURFACE} [data-spread-out]`);
  await sleep(600);
  await fit(app);
  const cards = await app.exec(`return document.querySelectorAll('${SURFACE} [data-card]').length`);
  const left = await pileLines(app);
  check('Spread out places the rest', left.length === 0 && cards === 5, `${cards} cards, ${left.join(', ')}`);
  const counted = await folders(app);
  check('and moves nothing into another folder', counted.Unsorted === '3' && counted.Greek === '2', JSON.stringify(counted));
  await app.screenshot('notebook-surface-1-spread');

  // ---- a card on a card of its folder: a stack there ----
  const athens = await thing(app, 'Athens');
  const olive = await thing(app, 'Olive');
  await drop(app, await card(app, olive.id), await card(app, athens.id));
  let st = await stackOf(app, 'Athens');
  check('a card dropped on a card makes a stack of the two in their folder, the card first', st?.box === 'Unsorted' && st.holds.join() === 'Athens,Olive', JSON.stringify(st));

  // ---- a snippet of Greek onto a stack of Unsorted ----
  await drop(app, await card(app, letter.id), `${SURFACE} [data-stack="${st.id}"]`);
  st = await stackOf(app, 'Letter');
  let f = await until(() => folders(app), (x) => x.Greek === '1');
  check(
    'a snippet of one folder dropped onto a stack of another is in the stack, and counted in that folder at the left',
    st?.holds.includes('Letter') && st.box === 'Unsorted' && f.Greek === '1' && f.Unsorted === '4',
    `${JSON.stringify(st)} / ${JSON.stringify(f)}`,
  );
  check('and lies on the surface no more', !(await card(app, letter.id)));

  // ---- a snippet of Greek onto a snippet of Unsorted ----
  const hymn = await thing(app, 'Hymn');
  const owls = await thing(app, 'Owls');
  const stacksBefore = (await read(app)).stacks.length;
  await drop(app, await card(app, hymn.id), await card(app, owls.id));
  const pair = await stackOf(app, 'Hymn');
  f = await until(() => folders(app), (x) => x.Greek === '0' || !x.Greek);
  check(
    'a snippet dropped onto a snippet of another folder: one new stack, in the folder of the snippet dropped on',
    (await read(app)).stacks.length === stacksBefore + 1 && pair?.box === 'Unsorted' && pair.holds.join() === 'Owls,Hymn',
    `${JSON.stringify(pair)} / ${JSON.stringify(f)}`,
  );
  await app.screenshot('notebook-surface-2-stacks');

  // ---- a line dragged out of a stack stays in it ----
  const first = await stackOf(app, 'Athens');
  await fit(app);
  // To the right of all, near the surface's right edge, where nothing lies.
  const from = await app.exec(
    `const l = arguments[0].getBoundingClientRect(); const s = document.querySelector('${SURFACE}').getBoundingClientRect();
     return { dx: Math.round(s.right - 160 - (l.left + l.width / 2)), dy: Math.round(s.top + 120 - (l.top + l.height / 2)) }`,
    await line(app, athens.id),
  );
  await app.drag(await line(app, athens.id), from);
  await sleep(600);
  facts = await cardFacts(app, athens.id);
  const marked = await app.exec(`return !!document.querySelector('${SURFACE} [data-stack="${first.id}"] [data-stack-line="${athens.id}"][data-lies-out]')`);
  check(
    'a line dragged out of a stack lies on the surface and is still in the stack, its line marked',
    !!facts && (await thing(app, 'Athens')).in === first.id && marked && facts.kept === 'Unsorted › Stack',
    JSON.stringify(facts),
  );
  await app.screenshot('notebook-surface-3-line-out');

  // ---- dropped on another folder's row: loose there, where it lay ----
  await drop(app, await card(app, athens.id), await folderRow(app, 'Greek'));
  const moved = await thing(app, 'Athens');
  const after = await cardFacts(app, athens.id);
  check(
    'dropped on another folder’s row in the list, it is loose in that folder and lies where it lay',
    moved.box === 'Greek' && moved.in === null && after?.transform === facts.transform && after.kept === 'Greek',
    `${JSON.stringify(moved)} ${facts.transform} → ${after?.transform}`,
  );

  // ---- Take out of the stack ----
  await app.rightClick(await line(app, olive.id));
  const items = await menuItems(app);
  check('the menu of a line of a stack offers Take out of the stack', items.includes('Take out of the stack'), items.join(' | '));
  await choose(app, 'Take out of the stack');
  const out = await thing(app, 'Olive');
  check('Take out of the stack makes it loose in the stack’s folder', out.in === null && out.box === 'Unsorted', JSON.stringify(out));

  // ---- a folder pressed: nothing moves, the rest faint, New of that folder ----
  const file = join(desk, 'Collected.txt');
  writeFileSync(file, 'Collected words\n');
  await app.execAsync(`return await window.__glaukopisNotebook.addFiles([arguments[0]])`, file);
  // Olive, taken out of its stack with no place, waits there too.
  pile = await until(() => pileLines(app), (p) => p.length === 2, 8000);
  check('a snippet collected waits in New, beside what was taken out with no place', pile.length === 2 && pile.includes('Olive'), pile.join(', '));
  await app.press('Escape');
  await sleep(300);
  await fit(app);
  const before = await places(app);
  await app.click(await folderRow(app, 'Greek'));
  await sleep(800);
  const now = await places(app);
  const owlsFacts = await cardFacts(app, owls.id);
  const athensFacts = await cardFacts(app, athens.id);
  const pairFaint = await app.exec(`return document.querySelector('${SURFACE} [data-stack="${pair.id}"]')?.classList.contains('faint') ?? null`);
  check('a folder pressed moves no card, no stack, and not the view', JSON.stringify(now) === JSON.stringify(before), `${before.length} / ${now.length}`);
  check('what is not kept in it is faint, what is kept in it is not', pairFaint === true && athensFacts?.faint === false, `${pairFaint} ${JSON.stringify(athensFacts)} ${JSON.stringify(owlsFacts)}`);
  check('New holds only what waits in that folder', (await pileLines(app)).length === 0);
  await app.screenshot('notebook-surface-4-folder-chosen');
  await app.click(await folderRow(app, 'Unsorted'));
  await sleep(600);
  pile = await until(() => pileLines(app), (p) => p.length === 2);
  check('and of the other folder, what waits in it', pile.length === 2, pile.join(', '));
  await app.screenshot('notebook-surface-5-other-folder');
  check('still, no element of the page is a frame', !(await app.exists('[data-frame]')));

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (e) {
  console.error(e);
  await app.screenshot('notebook-surface-failed').catch(() => {});
  checks.push({ name: 'the script ran through', ok: false });
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(failed.length ? `\n${failed.length} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
