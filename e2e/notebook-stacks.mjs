// Stacks on the page of Snippets (`docs/plans/snippets-and-stacks.md`,
// stage 2; on the surface, the plan of the surface anew, part 3): seven
// snippets made through the test hook; in the list of all snippets, three
// selected with Shift and made a stack by Ctrl+G (a row with its count,
// opened where it stands, what it holds set in, in the order listed), and two
// selected with Ctrl made another; on the one surface, the two stacks and
// two snippets are spread out from the menu of the first folder, each stack
// a head with its count and a line for each thing in it; a card dropped into
// a stack at a line goes in there; a line dragged to the top of its stack is
// put first; a line dragged out lies on the surface as a card and is still
// a line of its stack, marked; at the right of the page
// (docs/plans/the-surface-filled-from-the-list.md, part 2), a card pressed and
// dragged shows nothing, a stack pressed is shown with the surface still there
// and no card moved on the screen, as text and as a diagram, a line of it
// opened shows the snippet with the stack's name over it as the way back, and
// the × closes it; two cards chosen with
// Ctrl made a stack by Ctrl+G; a stack taken apart by Ctrl+Shift+G leaves
// what it held loose; a stack deleted by Delete says Stack deleted, and Undo
// in the message brings it back; Move to from the menu of a stack moves it to
// another folder, under which it stands in the list at the left, and on the
// surface it lies where it lay, saying the other folder; and no errors in the page.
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
    `return Array.from(document.querySelectorAll('[data-middle] [data-notes] [data-note], [data-middle] [data-notes] [data-stack-row]')).map((r) => ({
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
    `return Array.from(document.querySelectorAll('[data-middle] [data-notes] [data-note]')).find((r) => r.querySelector('.title')?.textContent.trim() === arguments[0]) ?? null`,
    name,
  );
/** The stacks on the surface: id, name, count, the words of their lines, where they are in the window. */
const stacks = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${SURFACE} [data-stack]')).map((c) => {
       const r = c.getBoundingClientRect();
       return { id: c.dataset.stack, name: c.getAttribute('aria-label'), count: c.querySelector('[data-stack-count]')?.textContent.trim(),
         lines: Array.from(c.querySelectorAll('[data-stack-line] .words')).map((w) => w.textContent.trim()),
         left: r.left, top: r.top, right: r.right, bottom: r.bottom };
     })`,
  );
const stackOf = async (app, id) => (await stacks(app)).find((x) => x.id === id);
/** The cards on the surface: by name, with where they are in the window. */
const cards = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${SURFACE} [data-card]')).map((c) => {
       const r = c.getBoundingClientRect();
       return { id: c.dataset.card, name: c.getAttribute('aria-label'), left: r.left, top: r.top, right: r.right, bottom: r.bottom,
         selected: c.classList.contains('selected') };
     })`,
  );
const cardNamed = async (app, name) => (await cards(app)).find((c) => c.name === name);
/** A line of a stack, by its words: the element, and where it is in the window. */
const lineOf = (app, stack, words) =>
  app.exec(
    `const l = Array.from(document.querySelectorAll('${SURFACE} [data-stack="' + arguments[0] + '"] [data-stack-line]')).find((x) => x.querySelector('.words').textContent.trim() === arguments[1]);
     if (!l) return null;
     const r = l.getBoundingClientRect();
     return { el: l, left: r.left, top: r.top, right: r.right, bottom: r.bottom };`,
    stack,
    words,
  );
/** Where a stack lies on the surface and what its head says of where it is kept. */
const stackKept = (app, id) =>
  app.exec(
    `const k = document.querySelector('${SURFACE} [data-stack="' + arguments[0] + '"]');
     return k ? { at: k.style.transform, kept: k.querySelector('[data-kept]')?.textContent.trim() ?? null } : null;`,
    id,
  );
/** The stacks under each folder in the list at the left (record 0159): folder name → [{ name, count }]. */
const boxStacks = (app) =>
  app.exec(
    `const out = {};
     let box = null;
     for (const el of document.querySelectorAll('[data-snippets-folders] [data-box-row], [data-snippets-folders] [data-box-stack]')) {
       if (el.hasAttribute('data-box-row')) { box = el.querySelector('.name')?.textContent.trim(); out[box] = []; }
       else if (box) out[box].push({ id: el.dataset.boxStack, name: el.querySelector('.words')?.textContent.trim(), count: el.querySelector('.count')?.textContent.trim() });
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
/** Drags an element from its middle to a point of the window. */
async function dragTo(app, el, x, y) {
  const from = await app.exec(`const r = arguments[0].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 };`, el);
  await app.drag(el, { dx: Math.round(x - from.x), dy: Math.round(y - from.y) });
  await sleep(500);
}
const cardEl = (app, id) => app.exec(`return document.querySelector('${SURFACE} [data-card="' + arguments[0] + '"]')`, id);

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.keys(['Control', '3']);
  await app.waitFor('[data-notebook-empty]', 8000);

  // ---- seven snippets, newest first: Card 7 … Card 1; Snippets shown as a list ----
  await app.exec(`window.__glaukopisNotebook.makeSnippets(7, 'Card'); return null;`);
  await app.waitFor('[data-shown-as-choice]', 5000);
  await app.click('[data-shown-as-choice] [role="radio"][aria-label="List"]');
  await sleep(300);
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

  // ---- the surface: the folder spread out on it ----
  await app.click('[data-shown-as-choice] [role="radio"][aria-label="Surface"]');
  await app.waitFor(SURFACE, 5000);
  // What was chosen in the list is shown at the right still: closed, so that the surface has the width.
  if (await app.exists('[data-right] [data-stack-view-close]')) await app.click('[data-right] [data-stack-view-close]');
  await sleep(300);
  check('nothing lies on the surface until it is put there', (await stacks(app)).length === 0 && (await cards(app)).length === 0);
  await app.spreadOutFolder();
  const laidOut = await until(async () => (await stacks(app)).length + (await cards(app)).length, (n) => n === 4);
  check('Spread out on the surface lays out the two stacks and the two snippets', laidOut === 4, `${laidOut}`);
  await showAll(app);
  // What was spread is chosen: let go by Escape on the surface, so that each card is dragged alone.
  await app.exec(`document.querySelector('${SURFACE}').focus()`);
  await app.press('Escape');
  await sleep(200);
  let all = await stacks(app);
  check(
    'spread out, each stack is a head with its count and a line for each thing in it, in order',
    (await stackOf(app, stackA.id))?.count === '3' && JSON.stringify((await stackOf(app, stackA.id))?.lines) === JSON.stringify(['Card 6', 'Card 5', 'Card 4']) &&
      (await stackOf(app, stackB.id))?.count === '2',
    JSON.stringify(all.map((x) => [x.count, x.lines])),
  );
  await app.screenshot('notebook-stacks-2-spread');

  // ---- into a stack at a line ----
  const three = await cardNamed(app, 'Card 3');
  let six = await lineOf(app, stackA.id, 'Card 6');
  await dragTo(app, await cardEl(app, three.id), (six.left + six.right) / 2, six.bottom + 1);
  let a = await until(() => stackOf(app, stackA.id), (x) => x?.lines.length === 4);
  check('a card dropped into a stack at a line goes in there', JSON.stringify(a?.lines) === JSON.stringify(['Card 6', 'Card 3', 'Card 5', 'Card 4']), JSON.stringify(a?.lines));

  // ---- a line to the top of its stack ----
  const four = await lineOf(app, stackA.id, 'Card 4');
  six = await lineOf(app, stackA.id, 'Card 6');
  await dragTo(app, four.el, (six.left + six.right) / 2, six.top + 3);
  a = await until(() => stackOf(app, stackA.id), (x) => x?.lines[0] === 'Card 4');
  check('a line dragged to the top of its stack is put first', JSON.stringify(a?.lines) === JSON.stringify(['Card 4', 'Card 6', 'Card 3', 'Card 5']), JSON.stringify(a?.lines));
  await app.screenshot('notebook-stacks-3-lines');

  // ---- a line out onto the ground ----
  const ground = await app.exec(`const f = document.querySelector('${SURFACE}').getBoundingClientRect(); return { left: f.left, top: f.top, right: f.right, bottom: f.bottom };`);
  const five = await lineOf(app, stackA.id, 'Card 5');
  await dragTo(app, five.el, ground.left + 260, ground.bottom - 200);
  const marked = await app.exec(`return Array.from(document.querySelectorAll('${SURFACE} [data-stack="' + arguments[0] + '"] [data-lies-out] .words')).map((w) => w.textContent.trim())`, stackA.id);
  check(
    'a line dragged out lies on the surface as a card, and is still a line of its stack, marked',
    !!(await cardNamed(app, 'Card 5')) && (await stackOf(app, stackA.id))?.lines.length === 4 && JSON.stringify(marked) === '["Card 5"]',
    JSON.stringify(marked),
  );

  // ---- what is chosen, at the right of the page ----
  const placeOf = async (name) => {
    const c = await cardNamed(app, name);
    return c ? `${Math.round(c.left)},${Math.round(c.top)}` : null;
  };
  await app.drag(await cardEl(app, (await cardNamed(app, 'Card 2')).id), { dx: 0, dy: 30 });
  await sleep(500);
  check('a card pressed and dragged shows nothing at the right', !(await app.exists('[data-right]')));
  const twoAt = await placeOf('Card 2');
  await app.click(`${SURFACE} [data-stack="${stackA.id}"] [data-stack-head]`);
  await app.waitFor('[data-right] [data-stack-view]', 3000);
  await sleep(500);
  check('a stack pressed on the surface is shown at the right, and the surface is still there', (await app.exists(`[data-right] [data-stack-view="${stackA.id}"]`)) && (await app.exists(SURFACE)));
  const twoNow = await placeOf('Card 2');
  check('no card moved on the screen as the right opened', twoAt !== null && twoAt === twoNow, `${twoAt} → ${twoNow}`);
  await app.screenshot('notebook-stacks-4-right');
  await app.click('[data-right] [data-stack-as-choice] [role="radio"][aria-label="Text"]');
  await app.waitFor('[data-right] [data-stack-as="text"]', 4000);
  await sleep(500);
  const asText = await app.exec(`return document.querySelector('[data-right] [data-stack-as="text"]').textContent`);
  check('as text, it shows what the stack holds', asText.includes('Card 4') && asText.includes('Card 6'), asText.slice(0, 80));
  await app.screenshot('notebook-stacks-5-right-text');
  await app.click('[data-right] [data-stack-as-choice] [role="radio"][aria-label="Diagram"]');
  await app.waitFor('[data-right] [data-stack-as="diagram"]', 4000);
  await sleep(700);
  check('as a diagram too', await app.exists('[data-right] [data-stack-as="diagram"] [data-node]'));
  await app.screenshot('notebook-stacks-6-right-diagram');
  await app.click('[data-right] [data-stack-as-choice] [role="radio"][aria-label="Stack"]');
  await app.waitFor('[data-right] [data-stack-view] [data-note]', 4000);
  await sleep(400);
  await app.doubleClick(
    await app.exec(`return Array.from(document.querySelectorAll('[data-right] [data-stack-view] [data-note]')).find((r) => r.getBoundingClientRect().height > 0) ?? null`),
  );
  await app.waitFor('[data-right] [data-way-back]', 3000);
  const back = await app.exec(`return document.querySelector('[data-right] [data-way-back]').textContent.trim()`);
  check('a line of it opened shows the snippet, with the stack’s name over it as the way back', back === 'Stack' && (await app.exists('[data-right] [data-note-editor]')), back);
  await app.click('[data-right] [data-way-back]');
  await app.waitFor(`[data-right] [data-stack-view="${stackA.id}"]`, 3000);
  check('and the way back shows the stack again', true);
  await app.click('[data-right] [data-stack-view-close]');
  await sleep(400);
  check('the × closes the right', !(await app.exists('[data-right]')));

  // ---- two cards with Ctrl, made a stack ----
  await app.click(await cardEl(app, (await cardNamed(app, 'Card 5')).id));
  await sleep(300);
  // Shown at the right now, Card 5 narrows the surface: all of it is shown again.
  await showAll(app);
  await pressWith(app, await cardEl(app, (await cardNamed(app, 'Card 2')).id), 'Control');
  await sleep(200);
  check('Ctrl adds a card to what is chosen', (await cards(app)).filter((c) => c.selected).length === 2);
  await app.keys(['Control', 'g']);
  all = await until(() => stacks(app), (x) => x.length === 3);
  const stackC = all.find((x) => x.id !== stackA.id && x.id !== stackB.id);
  check('Ctrl+G on the surface makes a stack of the cards', stackC?.count === '2', JSON.stringify(all.map((x) => x.count)));
  await app.screenshot('notebook-stacks-7-surface-stack');

  // ---- taken apart ----
  await app.click(`${SURFACE} [data-stack="${stackB.id}"] [data-stack-head]`);
  await sleep(200);
  await app.keys(['Control', 'Shift', 'g']);
  await until(() => stacks(app), (x) => !x.some((y) => y.id === stackB.id));
  check('Ctrl+Shift+G takes the stack apart', !(await stacks(app)).some((x) => x.id === stackB.id));
  check('and what it held lies loose', !!(await cardNamed(app, 'Card 1')) && !!(await cardNamed(app, 'Card 7')));

  // ---- deleted, and brought back by Undo ----
  // What the stack held lies in lines from where it lay, here over the other stack's head: moved aside first.
  await app.drag(await cardEl(app, (await cardNamed(app, 'Card 1')).id), { dx: 0, dy: 260 });
  await sleep(500);
  await app.click(`${SURFACE} [data-stack="${stackA.id}"] [data-stack-head]`);
  await sleep(200);
  await app.press('Delete');
  await app.waitForText('.toaster .toast', 'Stack deleted', 3000);
  check('Delete deletes the stack with what it holds', !(await stacks(app)).some((x) => x.id === stackA.id));
  await app.clickText('.toaster .toast .action', 'Undo');
  a = await until(() => stackOf(app, stackA.id), (x) => !!x);
  check('Undo in the message brings it back, with all it held', a?.count === '3', JSON.stringify(a));
  await app.screenshot('notebook-stacks-8-undone');

  // ---- moved to another folder ----
  await app.exec(`document.querySelector('[data-projects-pane] [data-new-box]').click(); return null;`);
  await app.waitFor('[data-snippets-folders] [data-naming]', 3000);
  await app.keys('Other');
  await app.press('Enter');
  await sleep(500);
  await app.click('[data-box-row="first"]');
  await sleep(700);
  const lay = await stackKept(app, stackA.id);
  await app.click(`${SURFACE} [data-stack="${stackA.id}"] [data-stack-head] .menu`);
  const menu = await menuItems(app);
  check('the menu of a stack offers Open, Stack, Take apart, Rename, Move to and Delete', ['Open', 'Stack', 'Take apart', 'Rename', 'Move to', 'Delete'].every((w) => menu.some((m) => m.startsWith(w))), menu.join(' | '));
  check('and not Join', !menu.some((m) => m.startsWith('Join')));
  await chooseItem(app, 'Move to', 'Other');
  await app.click(`[data-snippets-folders] [data-box-row]:not([data-box-row="first"]) .fold`);
  const under = await until(() => boxStacks(app), (b) => (b.Other ?? []).length === 1);
  check('Move to puts it under the other folder in the list, with what it holds', under.Other?.[0]?.id === stackA.id && under.Other?.[0]?.count === '3', JSON.stringify(under));
  await app.click('[data-projects-pane] [data-snippets-row]');
  await sleep(700);
  const now = await stackKept(app, stackA.id);
  check('on the surface it lies where it lay, and says the other folder', now?.at === lay?.at && now?.kept === 'Other', `${JSON.stringify(lay)} → ${JSON.stringify(now)}`);
  await app.screenshot('notebook-stacks-9-moved');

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
