// Stacks on the page of Snippets (`docs/plans/snippets-and-stacks.md`,
// stage 2): seven snippets made through the test hook; in the list of all
// snippets, three selected with Shift and made a stack by Ctrl+G (a row with
// its count, opened where it stands, what it holds set in, in the order
// listed), and two selected with Ctrl made another; on the surface of the
// first box, the two stacks and a snippet selected in the row with Shift
// and dragged onto the ground at once, side by side as they stood; two cards
// selected with Ctrl on the ground made a stack by Ctrl+G; a card dragged
// from one column into another between two of its cards goes in there; a
// card dragged within a column to its top is put first; a stack taken apart
// by Ctrl+Shift+G leaves its card on the ground; a stack deleted by Delete
// says Stack deleted, and Undo in the message brings it back; Move to from
// the menu of a stack's head moves it to another box, where it stands under
// the box in the column at the left; and no errors in the page.
// Screenshots in e2e/output/notebook-stacks-<n>-<what>.png.

import { rmSync, mkdtempSync } from 'node:fs';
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

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-notebook-stacks-'));

// ---- what the script reads of the page ----
const SURFACE = '[data-surface]';
/** The rows of the list, top to bottom: a snippet by its name, a stack by its id, with how far each is set in. */
const listRows = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('[data-notes] [data-note], [data-notes] [data-stack-row]')).map((r) => ({
       id: r.dataset.note ?? r.dataset.stackRow,
       stack: r.hasAttribute('data-stack-row'),
       name: r.querySelector('.title')?.textContent.trim() ?? '',
       count: r.querySelector('[data-stack-count]')?.textContent.trim() ?? '',
       depth: Number(r.dataset.depth),
       selected: r.getAttribute('aria-selected') === 'true',
     }))`,
  );
/** The row of a snippet in the list, by its name. */
const rowNamed = (app, name) =>
  app.exec(
    `return Array.from(document.querySelectorAll('[data-notes] [data-note]')).find((r) => r.querySelector('.title')?.textContent.trim() === arguments[0]) ?? null`,
    name,
  );
/** What stands in the row of the surface, not yet placed, in its order. */
const stripItems = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${SURFACE} [data-unplaced]')).map((i) => ({
       id: i.dataset.unplaced, stack: i.hasAttribute('data-unplaced-stack'), name: i.getAttribute('aria-label'),
       selected: i.getAttribute('aria-selected') === 'true' }))`,
  );
/** The columns of the stacks on the ground: id, name, count, whether folded, and where they are in the window. */
const columns = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${SURFACE} [data-stack-column]')).map((c) => {
       const r = c.getBoundingClientRect();
       return { id: c.dataset.stackColumn, name: c.getAttribute('aria-label'), count: c.querySelector('[data-stack-count]')?.textContent.trim(),
         folded: c.hasAttribute('data-folded'), left: r.left, top: r.top, right: r.right, bottom: r.bottom };
     })`,
  );
/** The cards on the ground: by name, with where they are in the window. */
const cards = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${SURFACE} [data-card]')).map((c) => {
       const r = c.getBoundingClientRect();
       return { id: c.dataset.card, name: c.getAttribute('aria-label'), left: r.left, top: r.top, right: r.right, bottom: r.bottom,
         selected: c.classList.contains('selected') };
     })`,
  );
const cardNamed = async (app, name) => (await cards(app)).find((c) => c.name === name);
/** The names of the cards drawn in a stack's column, top to bottom (not those of the stacks in it). */
const columnCards = (app, id) =>
  app.exec(
    `const col = document.querySelector('${SURFACE} [data-stack-column="' + arguments[0] + '"]');
     if (!col) return null;
     const r = col.getBoundingClientRect();
     return Array.from(document.querySelectorAll('${SURFACE} [data-card]'))
       .map((c) => ({ name: c.getAttribute('aria-label'), r: c.getBoundingClientRect() }))
       .filter((c) => c.r.left >= r.left - 1 && c.r.right <= r.right + 1 && c.r.top >= r.top - 1 && c.r.bottom <= r.bottom + 1)
       .sort((a, b) => a.r.top - b.r.top)
       .map((c) => c.name);`,
    id,
  );
/** The stacks under each folder in the list at the left (record 0159): folder name → [{ name, count }]. */
const boxStacks = (app) =>
  app.exec(
    `const out = {};
     let box = null;
     for (const el of document.querySelectorAll('[data-snippets-folders] [data-box-row], [data-snippets-folders] [data-box-stack]')) {
       if (el.hasAttribute('data-box-row')) { box = el.querySelector('.name')?.textContent.trim(); out[box] = []; }
       else if (box) out[box].push({ id: el.dataset.boxStack, name: el.querySelector('.name')?.textContent.trim(), count: el.querySelector('.count')?.textContent.trim() });
     }
     return out;`,
  );
/** The row of a folder by its name, in the list at the left. */
const boxRow = (app, name) =>
  app.exec(
    `return Array.from(document.querySelectorAll('[data-snippets-folders] [data-box-row]')).find((r) => r.querySelector('.name')?.textContent.trim() === arguments[0]) ?? null`,
    name,
  );
/** A press with a key held, where nothing moves: as notebook-surface.mjs presses with Ctrl. */
const pressWith = (app, target, key) => app.drag(target, { dx: 0, dy: 0 }, { keys: [key] });
/** Shows all of the surface: the button at its corner. */
async function showAll(app) {
  await app.click(`${SURFACE} .controls button[aria-label="Show it all"]`);
  await sleep(500);
}
/** The items of the menu open now. */
async function menuItems(app) {
  await app.waitFor('.menu [role="menuitem"]', 3000);
  await sleep(150);
  return app.exec(
    `return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((m) => m.textContent.trim())`,
  );
}
/** Chooses an item of the menu open now, in a submenu where one is named. */
async function chooseItem(app, submenu, item) {
  await menuItems(app);
  if (submenu) {
    await app.clickText('.menu [role="menuitem"]', submenu);
    await sleep(250);
  }
  await app.clickText('.menu [role="menuitem"]', item);
  await sleep(300);
}
/** Drags a card from its middle to a point of the window. */
async function dragCardTo(app, id, x, y) {
  const from = await app.exec(
    `const r = document.querySelector('${SURFACE} [data-card="' + arguments[0] + '"]').getBoundingClientRect();
     return { x: r.left + r.width / 2, y: r.top + r.height / 2 };`,
    id,
  );
  await app.drag(`${SURFACE} [data-card="${id}"]`, { dx: Math.round(x - from.x), dy: Math.round(y - from.y) });
  await sleep(500);
}

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.keys(['Control', '3']);
  await app.waitFor('[data-notebook-empty]', 8000);

  // ---- seven snippets, newest first: Card 7 … Card 1 ----
  await app.exec(`window.__glaukopisNotebook.makeSnippets(7, 'Card'); return null;`);
  let rows = await until(() => listRows(app), (r) => r.length === 7);
  check('seven snippets in the list of all snippets, newest first', rows.map((r) => r.name).join('|') === 'Card 7|Card 6|Card 5|Card 4|Card 3|Card 2|Card 1', rows.map((r) => r.name).join(' | '));

  // ---- in the list: three with Shift, made a stack by Ctrl+G ----
  await app.click(await rowNamed(app, 'Card 6'));
  await sleep(200);
  await pressWith(app, await rowNamed(app, 'Card 4'), 'Shift');
  await sleep(200);
  rows = await listRows(app);
  check('Shift selects every row from the one pressed last', rows.filter((r) => r.selected).map((r) => r.name).join('|') === 'Card 6|Card 5|Card 4', rows.filter((r) => r.selected).map((r) => r.name).join(' | '));
  await app.keys(['Control', 'g']);
  rows = await until(() => listRows(app), (r) => r.some((x) => x.stack));
  const stackA = rows.find((r) => r.stack);
  check('Ctrl+G makes a stack of them, a row with its count', !!stackA && stackA.count === '3 snippets' && stackA.name === 'Stack', JSON.stringify(stackA));
  check('the stack is selected, and what is in it is no row of its own while it is closed', !!stackA?.selected && rows.length === 5, rows.map((r) => r.name).join(' | '));
  await app.click(`[data-stack-row="${stackA.id}"] [data-stack-toggle]`);
  rows = await until(() => listRows(app), (r) => r.length === 8);
  const inA = rows.filter((r) => r.depth === 1).map((r) => r.name);
  check('opened where it stands, it holds them in the order listed, set in', inA.join('|') === 'Card 6|Card 5|Card 4', rows.map((r) => `${r.name}:${r.depth}`).join(' | '));
  await app.screenshot('notebook-stacks-1-list');
  await app.click(`[data-stack-row="${stackA.id}"] [data-stack-toggle]`);
  await sleep(300);

  // ---- in the list: two with Ctrl, another stack ----
  await app.click(await rowNamed(app, 'Card 7'));
  await sleep(200);
  await pressWith(app, await rowNamed(app, 'Card 1'), 'Control');
  await sleep(200);
  rows = await listRows(app);
  check('Ctrl adds a row to what is selected', rows.filter((r) => r.selected).map((r) => r.name).sort().join('|') === 'Card 1|Card 7');
  await app.keys(['Control', 'g']);
  rows = await until(() => listRows(app), (r) => r.filter((x) => x.stack).length === 2);
  const stackB = rows.find((r) => r.stack && r.id !== stackA.id);
  check('Ctrl+G makes a second stack of the two', !!stackB && stackB.count === '2 snippets', JSON.stringify(stackB));

  // ---- the surface: three from the row put on the ground at once ----
  await app.click('[data-box-row="first"]');
  await sleep(300);
  if (!(await app.exists(SURFACE))) await app.click('[data-shown-as-choice] [role="radio"][aria-label="Surface"]');
  await app.waitFor(SURFACE, 5000);
  await sleep(500);
  let strip = await until(() => stripItems(app), (s) => s.length === 4);
  check('the stacks not placed stand in the row with the snippets', strip.filter((s) => s.stack).length === 2 && strip.length === 4, strip.map((s) => s.name).join(' | '));
  const firstStacked = strip[0];
  const third = strip[2];
  // What is pressed of one in the row: a stack by its head, over which nothing is drawn.
  const handleOf = (item) =>
    item.stack ? `${SURFACE} [data-stack-head="${item.id}"]` : `${SURFACE} [data-card="${item.id}"]`;
  await app.click(handleOf(firstStacked));
  await sleep(200);
  await pressWith(app, handleOf(third), 'Shift');
  await sleep(200);
  strip = await stripItems(app);
  check('Shift selects a range in the row', strip.filter((s) => s.selected).length === 3, strip.map((s) => `${s.name}${s.selected ? '*' : ''}`).join(' | '));
  await app.drag(handleOf(firstStacked), { dx: 0, dy: -320 });
  await sleep(600);
  strip = await until(() => stripItems(app), (s) => s.length === 1);
  check('the three selected are dragged onto the ground together', strip.length === 1, strip.map((s) => s.name).join(' | '));
  await showAll(app);
  let cols = await columns(app);
  const looseThird = await cardNamed(app, third.name);
  const laid = [...cols, ...(looseThird ? [looseThird] : [])].sort((a, b) => a.top - b.top);
  const sideBySide = [...laid].sort((a, b) => a.left - b.left);
  check(
    'they lie where they were let go, side by side as they stood in the row, in its order',
    laid.length === 3 && laid.every((x) => Math.abs(x.top - laid[0].top) < 2) && sideBySide[0].id === firstStacked.id,
    laid.map((x) => `${x.name}@${Math.round(x.left)},${Math.round(x.top)}`).join(' | '),
  );
  await app.screenshot('notebook-stacks-2-three-put');

  // ---- the surface: two cards selected with Ctrl, made a stack ----
  const lastInStrip = strip[0];
  // Up out of the row, over what is placed, within the surface.
  const beside = await app.exec(
    `const surface = document.querySelector('${SURFACE}').getBoundingClientRect();
     const placed = Array.from(document.querySelectorAll('${SURFACE} [data-card]:not([data-row]), ${SURFACE} [data-stack-column]:not([data-row])')).map((c) => c.getBoundingClientRect());
     const it = document.querySelector(arguments[1]).getBoundingClientRect();
     const left = Math.min(...placed.map((r) => r.left));
     const top = Math.max(surface.top + 30, Math.min(...placed.map((r) => r.top)) - 220);
     return { dx: Math.round(left + 20 - it.left), dy: Math.round(top - it.top) };`,
    lastInStrip.id,
    handleOf(lastInStrip),
  );
  await app.drag(handleOf(lastInStrip), beside);
  await sleep(600);
  await showAll(app);
  const cardThird = await cardNamed(app, third.name);
  const cardLast = await cardNamed(app, lastInStrip.name);
  await app.click(`${SURFACE} [data-card="${cardThird.id}"]`);
  await sleep(200);
  await pressWith(app, `${SURFACE} [data-card="${cardLast.id}"]`, 'Control');
  await sleep(200);
  check('Ctrl adds a card to what is selected', (await cards(app)).filter((c) => c.selected).length === 2);
  await app.keys(['Control', 'g']);
  cols = await until(() => columns(app), (c) => c.length === 3);
  const stackC = cols.find((c) => c.id !== stackA.id && c.id !== stackB.id);
  check('Ctrl+G on the surface makes a stack of the cards, a column', !!stackC && stackC.count === '2', JSON.stringify(cols.map((c) => c.count)));
  await showAll(app);
  await app.screenshot('notebook-stacks-3-surface-stack');

  // ---- added to by dragging between two cards ----
  let inStackA = await columnCards(app, stackA.id);
  check('the column of the first stack shows its cards in order', inStackA?.join('|') === 'Card 6|Card 5|Card 4', inStackA?.join(' | '));
  const six = await cardNamed(app, 'Card 6');
  const five = await cardNamed(app, 'Card 5');
  const seven = await cardNamed(app, 'Card 7');
  await dragCardTo(app, seven.id, (six.left + six.right) / 2, (six.bottom + five.top) / 2);
  inStackA = await until(() => columnCards(app, stackA.id), (c) => c?.length === 4);
  check('a card dragged between two cards of a column goes in there', inStackA?.join('|') === 'Card 6|Card 7|Card 5|Card 4', inStackA?.join(' | '));
  await showAll(app);

  // ---- reordered within the column ----
  const four = await cardNamed(app, 'Card 4');
  const top = await cardNamed(app, 'Card 6');
  await dragCardTo(app, four.id, (top.left + top.right) / 2, top.top - 4);
  inStackA = await until(() => columnCards(app, stackA.id), (c) => c?.[0] === 'Card 4');
  check('a card dragged to the top of its column is put first', inStackA?.join('|') === 'Card 4|Card 6|Card 7|Card 5', inStackA?.join(' | '));
  await app.screenshot('notebook-stacks-4-reordered');

  // ---- taken apart ----
  await showAll(app);
  await app.click(`${SURFACE} [data-stack-head="${stackB.id}"]`);
  await sleep(200);
  await app.keys(['Control', 'Shift', 'g']);
  await until(() => columns(app), (c) => !c.some((x) => x.id === stackB.id));
  check('Ctrl+Shift+G takes the stack apart', !(await columns(app)).some((x) => x.id === stackB.id));
  check('and what it held lies on the ground', !!(await cardNamed(app, 'Card 1')));

  // ---- deleted, and brought back by Undo ----
  await app.click(`${SURFACE} [data-stack-head="${stackA.id}"]`);
  await sleep(200);
  await app.press('Delete');
  await app.waitForText('.toaster .toast', 'Stack deleted', 3000);
  check('Delete deletes the stack with what it holds', !(await columns(app)).some((x) => x.id === stackA.id) && !(await cardNamed(app, 'Card 6')));
  await app.clickText('.toaster .toast .action', 'Undo');
  cols = await until(() => columns(app), (c) => c.some((x) => x.id === stackA.id));
  check('Undo in the message brings it back, with all it held', cols.find((x) => x.id === stackA.id)?.count === '4', JSON.stringify(cols.map((c) => c.count)));
  await app.screenshot('notebook-stacks-5-undone');

  // ---- moved to another box ----
  await app.exec(`document.querySelector('[data-projects-pane] [data-new-box]').click(); return null;`);
  await app.waitFor('[data-snippets-folders] [data-naming]', 3000);
  await app.keys('Other');
  await app.press('Enter');
  await sleep(500);
  await app.click('[data-box-row="first"]');
  await app.waitFor(SURFACE, 5000);
  await sleep(500);
  await showAll(app);
  await app.rightClick(`${SURFACE} [data-stack-head="${stackA.id}"]`);
  const menu = await menuItems(app);
  check('the menu of a stack offers Open, Stack, Take apart, Rename, Move to and Delete', ['Open', 'Stack', 'Take apart', 'Rename', 'Move to', 'Delete'].every((w) => menu.some((m) => m.startsWith(w))), menu.join(' | '));
  check('and not Join', !menu.some((m) => m.startsWith('Join')));
  await chooseItem(app, 'Move to', 'Other');
  await until(() => columns(app), (c) => !c.some((x) => x.id === stackA.id));
  check('Move to takes the stack off the surface of its box', !(await columns(app)).some((x) => x.id === stackA.id));
  const under = await until(() => boxStacks(app), (b) => (b.Other ?? []).length === 1);
  check('it stands under the other box, with what it holds', under.Other?.[0]?.id === stackA.id && under.Other?.[0]?.count === '4', JSON.stringify(under));
  const otherCount = await app.exec(`return arguments[0]?.querySelector('.count')?.textContent.trim() ?? ''`, await boxRow(app, 'Other'));
  check('and the other box counts its snippets', otherCount === '4', otherCount);
  await app.screenshot('notebook-stacks-6-moved');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.log('FAIL  the script stopped:', error?.message ?? error);
  checks.push({ name: 'the script ran to the end', ok: false });
  await app.screenshot('notebook-stacks-stopped').catch(() => {});
} finally {
  await app.close().catch(() => {});
  if (!process.env.GLAUKOPIS_E2E_KEEP) {
    rmSync(dataDir, { recursive: true, force: true });
    rmSync(`${dataDir}-config`, { recursive: true, force: true });
  }
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
