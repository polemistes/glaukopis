// The top row over the sides: a cell over each side with
// its path, the places of the window at both ends. The path: the folders the document
// lies in, the document, the elements down to the one in view, the last in the
// strongest type; a crumb entered goes there; the arrow before them goes up, as the
// menu of the element in view does in the text and the diagram; the chevron opens the tree of
// all documents, unfolded down to the element in view, which is marked, and
// an element or a document chosen in it opens in that side, the other side
// staying as it was; in a narrow window the crumbs in the middle hide behind
// one, whose menu has them. Two sides: the active cell in the accent, the other sunken, in the
// light, the dark and the mellow theme; the colour follows the focus;
// Switch sides draws them the other way round; another document beside, both
// marked in the list, the panel at the side naming its document; the bar of
// each side; the × of each side in its cell of the top row, at the right
// end; Split view just before the × with one side, and on the join of the
// cells with two, unlit, Switch sides in its menu and no button of its own;
// the start of the row in the list's head, and with the list hidden at the
// left of the top row, the first cell narrower by it and each cell still
// over its side; the end of the row at the right end; no rail; a side closed by its ×, by Ctrl+W, by Close in
// the list; the first side closed, the other document becomes the document of
// the view; the one side closed, the start screen.

import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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

const PROJECT = 'Homer';
const NAMES = ['Wrath of Achilles', 'Quarrel of kings', 'Ransom refused', 'Prayer of Chryses', 'Plague in the camp'];

/** The crumbs of the path of a side, as `kind:name`, `more` for the crumb … */
const crumbs = (app, side = 0) =>
  app.exec(
    `return Array.from(document.querySelectorAll('.top .cell[data-side="${side}"] [data-path] .room [data-crumb]')).map((c) => c.dataset.crumb === 'more' ? 'more' : c.dataset.crumb + ':' + (c.querySelector('.name')?.textContent.trim() ?? ''))`,
  );
/** The labels of the menus that are open, the innermost last. */
const menus = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('.menu')).map((m) => Array.from(m.querySelectorAll('[role^="menuitem"]')).map((i) => (i.querySelector('.label') ?? i).textContent.trim()))`,
  );
/** The rows of the tree under the chevron, as `kind:name`, ` *` after the one marked. */
const treeRows = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('[data-path-tree] [data-row]')).map((r) => r.dataset.rowKind + ':' + (r.querySelector('.name')?.textContent.trim() ?? '') + (r.classList.contains('current') ? ' *' : ''))`,
  );
/** A row of the tree under the chevron, by its kind and name. */
const treeRow = (app, kind, name) =>
  app.exec(
    `return Array.from(document.querySelectorAll('[data-path-tree] [data-row-kind="' + arguments[0] + '"]')).find((r) => r.querySelector('.name')?.textContent.trim() === arguments[1]) ?? null`,
    kind,
    name,
  );
const menuItem = (app, label) =>
  app.exec(
    `const all = Array.from(document.querySelectorAll('.menu [role^="menuitem"]'));
     return all.reverse().find((i) => (i.querySelector('.label') ?? i).textContent.trim() === arguments[0]) ?? null`,
    label,
  );
const cellClasses = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('.top .cell')).map((c) => c.dataset.side + ':' + (c.classList.contains('active') ? 'active' : c.classList.contains('other') ? 'other' : 'plain'))`);
const splitMenu = async (app, item) => {
  await app.click('.top button[data-side-by-side]');
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  await sleep(150);
  await app.clickText('.menu [role^="menuitem"]', item);
  await sleep(500);
};
/** Puts the focus in a side, as a press in it does. */
const focusSide = (app, i) =>
  app.exec(`document.querySelectorAll('.pane')[arguments[0]].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))`, i);

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-path-'));
let deepest = null;
let ids = {};

// ---- run 1: a wide window, the whole path ----
let app = await App.launch({ dataDir, width: 1360, height: 880 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  const greek = await invoke(app, 'folder_create', { name: 'Greek', parent: null, id: null });
  const epic = await invoke(app, 'folder_create', { name: 'Epic', parent: greek.id, id: null });
  await invoke(app, 'folder_create', { name: 'Nothing yet', parent: null, id: null });
  const homer = await invoke(app, 'project_create', { name: PROJECT, id: null, folder: epic.id });
  const notes = await invoke(app, 'project_create', { name: 'Notes', id: null, folder: null });
  ids = { homer: homer.id, notes: notes.id };
  await app.exec('location.reload();');
  await app.waitFor('[data-projects-pane] .row.project', 10000);
  await sleep(400);
  await app.openProject(PROJECT);
  await app.waitFor('.top [data-path]', 10000);
  await sleep(400);

  check(
    'the top row stands over the sides, beginning with the first cell and ending with the end of the row; the start of the row in the list\'s head; no rail, and no bar of the document under it',
    await app.exec(`const top = document.querySelector('.project > .top');
      return !!top && top.firstElementChild?.classList.contains('cells') && !!top.lastElementChild?.querySelector('[data-row-end]') && !top.querySelector('[data-row-start]') && !!document.querySelector('[data-projects-pane] header [data-row-start] [data-projects-button]') && !document.querySelector('.rail') && !document.querySelector('.project > header') && !!document.querySelector('.pane [data-bar]');`),
  );
  const oneSide = await app.exec(`const cell = document.querySelector('.top .cell').getBoundingClientRect();
    const x = document.querySelector('.top .cell [data-close-side]').getBoundingClientRect();
    const splits = document.querySelectorAll('.top [data-side-by-side]');
    const split = document.querySelector('.top .cell [data-side-by-side]')?.getBoundingClientRect();
    return { right: Math.round(cell.right - x.right), count: splits.length, gap: split ? Math.round(x.left - split.right) : null, width: split ? Math.round(split.width) : null, x: Math.round(x.width), lit: !!document.querySelector('.top [data-side-by-side].on, .top [data-side-by-side].active') };`);
  check(
    'with one side, its × stands at the right end of its cell, and Split view just before it, of its size, unlit',
    oneSide.right < 12 && oneSide.count === 1 && oneSide.gap !== null && oneSide.gap >= 0 && oneSide.gap < 8 && oneSide.width === oneSide.x && !oneSide.lit,
    JSON.stringify(oneSide),
  );
  check('at the document itself, the path is the folders and the document', JSON.stringify(await crumbs(app)) === JSON.stringify(['folder:Greek', 'folder:Epic', `project:${PROJECT}`]), JSON.stringify(await crumbs(app)));

  // A tree five deep, each made under the one in view from its menu and entered from the list.
  for (const name of NAMES) {
    await app.newElementUnder();
    await app.keys(name);
    await app.press('Enter');
    await sleep(300);
    await app.openMap(name);
  }
  deepest = await app.exec('return location.hash');
  const whole = await crumbs(app);
  check(
    'at the deepest, the path shows every crumb',
    JSON.stringify(whole) === JSON.stringify(['folder:Greek', 'folder:Epic', `project:${PROJECT}`, ...NAMES.map((n) => `element:${n}`)]),
    JSON.stringify(whole),
  );
  const type = await app.exec(
    `const cs = Array.from(document.querySelectorAll('.top [data-path] .room [data-crumb]'));
     const f = (c) => { const s = getComputedStyle(c); return { size: parseFloat(s.fontSize), weight: Number(s.fontWeight), family: s.fontFamily }; };
     return { last: f(cs[cs.length - 1]), before: f(cs[cs.length - 2]), folder: f(cs[0]), lastMarked: cs[cs.length - 1].hasAttribute('data-crumb-last') };`,
  );
  check(
    'the last crumb in the strongest type, the folders smallest',
    type.lastMarked && type.last.size > type.before.size && type.last.weight >= 600 && type.folder.size < type.before.size,
    JSON.stringify(type),
  );
  await app.screenshot('path-1-whole');

  // A crumb entered goes there; the crumb of the parent goes up.
  await app.click(await app.exec(`return Array.from(document.querySelectorAll('.top [data-crumb="element"]')).find((c) => c.textContent.includes(arguments[0]))`, NAMES[1]));
  await sleep(400);
  check('a crumb entered is the element in view', (await app.inView()) === NAMES[1], await app.inView());
  await app.up();
  check('the crumb of the parent goes up', (await app.inView()) === NAMES[0], await app.inView());
  await app.click('.top [data-crumb="project"]');
  await sleep(300);
  check('the document crumb shows the document at its top', (await app.inView()) === PROJECT, await app.inView());
  check('there is no arrow up at the top of the document', !(await app.exists('.top [data-path-up]')));
  await app.go(deepest);
  await until(async () => (await app.inView()) === NAMES[4]);

  // The arrow before the path goes up, in the text too, and so does the menu of the element in view, where the others have Enter.
  await app.view('text');
  await app.click('.top [data-path-up]');
  await until(async () => (await app.inView()) === NAMES[3]);
  check('the arrow before the path goes up, to the text of the element over the one in view', (await app.inView()) === NAMES[3] && (await app.viewShown()) === 'text', await app.inView());
  await app.screenshot('path-1-arrow-up');
  for (const [view, on] of [['text', '.text-view .section .body'], ['diagram', '.diagram .node.root']]) {
    await app.view(view);
    await app.waitFor(on, 5000);
    await sleep(400);
    const over = NAMES[NAMES.indexOf(await app.inView()) - 1];
    await app.rightClick(on);
    await app.waitFor('.menu', 3000);
    await sleep(200);
    await app.chooseInMenu(`Up to “${over}”`);
    await until(async () => (await app.inView()) === over);
    check(`and so does the menu of the element in view in the ${view}`, (await app.inView()) === over, await app.inView());
  }
  await app.go(deepest);
  await until(async () => (await app.inView()) === NAMES[4]);

  // The chevron: the tree of all documents, unfolded along the path to the element in view, which is marked.
  await app.click('.top [data-path-all]');
  await app.waitFor('[data-path-tree] .row', 3000);
  await sleep(500);
  const rows = await treeRows(app);
  const want = ['folder:Greek', 'folder:Epic', `project:${PROJECT}`, ...NAMES.slice(0, 4).map((n) => `element:${n}`), `element:${NAMES[4]} *`, 'project:Notes'];
  check(
    'the chevron opens the tree of all documents, unfolded down to the element in view, which is marked',
    want.every((r) => rows.includes(r)) && rows.filter((r) => r.endsWith(' *')).length === 1,
    JSON.stringify(rows),
  );
  check('its field has the cursor', await app.exec(`return !!document.activeElement?.closest('[data-path-tree]') && document.activeElement.tagName === 'INPUT'`));
  await app.screenshot('path-2-all-projects');
  // An element chosen in it is entered, in this side.
  await app.click(await treeRow(app, 'element', NAMES[1]));
  await until(async () => (await app.inView()) === NAMES[1], 5000);
  check('an element chosen in the tree is entered', (await app.inView()) === NAMES[1] && !(await app.exists('[data-path-tree]')), await app.inView());
  await app.go(deepest);
  await until(async () => (await app.inView()) === NAMES[4]);
  // A folder crumb opens the tree at that folder.
  await app.click('.top [data-crumb="folder"]');
  await app.waitFor('[data-path-tree] .row', 3000);
  await sleep(300);
  check(
    'a folder crumb opens the tree, unfolded at that folder',
    await app.exec(`const g = Array.from(document.querySelectorAll('[data-path-tree] .row.folder')).find((r) => r.textContent.includes('Greek'));
      return !!g && g.hasAttribute('data-row-open') && Array.from(document.querySelectorAll('[data-path-tree] .row.folder')).some((r) => r.textContent.includes('Epic'));`),
  );
  check(
    'a folder shows no count of its documents, in the tree nor in the list (Snippets\' folders count their snippets)',
    await app.exec(`return Array.from(document.querySelectorAll('[data-path-tree] .row.folder, [data-projects-pane] .row.folder[data-row^="f:"]')).every((r) => !/\\d/.test(r.textContent) && !r.querySelector('.count'))`),
  );
  await app.press('Escape');
  await app.waitGone('[data-path-tree]', 3000);
  // With another document beside, an element of this document chosen in the tree of that side opens there; the first side stays.
  await splitMenu(app, 'Another document…');
  await app.waitFor('dialog [data-beside-chooser] .row.project', 5000);
  await app.clickText('dialog [data-beside-chooser] .row.project', 'Notes');
  await app.waitGone('dialog [data-beside-chooser]', 3000);
  await until(async () => (await crumbs(app, 1))[0] === 'project:Notes', 8000);
  await app.click('.top .cell[data-side="1"] [data-path-all]');
  await app.waitFor('[data-path-tree] .row', 3000);
  await sleep(400);
  await app.click(await treeRow(app, 'element', NAMES[2]));
  await until(async () => (await crumbs(app, 1)).at(-1) === `element:${NAMES[2]}`, 8000);
  check(
    'an element of another document chosen in the tree opens there, in this side; the other side stays',
    (await crumbs(app, 1)).at(-1) === `element:${NAMES[2]}` && (await crumbs(app, 0)).at(-1) === `element:${NAMES[4]}`,
    `${JSON.stringify(await crumbs(app, 0))} | ${JSON.stringify(await crumbs(app, 1))}`,
  );
  await app.click(await app.exec(`return document.querySelector('.top .cell[data-side="1"] [data-close-side]')`));
  await until(async () => (await app.count('.pane')) === 1, 5000);
  // Another document chosen from it is shown in this side, at its top.
  await app.click('.top [data-path-all]');
  await app.waitFor('[data-path-tree] .row', 3000);
  await sleep(300);
  await app.click(await treeRow(app, 'project', 'Notes'));
  await until(async () => JSON.stringify(await crumbs(app)) === JSON.stringify(['project:Notes']), 8000);
  check('another document chosen from it is shown in this side, at its top', JSON.stringify(await crumbs(app)) === JSON.stringify(['project:Notes']), JSON.stringify(await crumbs(app)));
  await app.go(deepest);
  await app.waitFor('.top [data-path]', 10000);
  await until(async () => (await app.inView()) === NAMES[4], 8000);
  await app.home();
  await sleep(600);
  const errors = await app.pageErrors();
  check('no errors in the page (wide)', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('path-failure-1').catch(() => {});
  checks.push({ name: 'the wide run completed', ok: false });
} finally {
  await app.close();
}

// ---- run 2: a narrow window, the path elided ----
app = await App.launch({ dataDir, width: 900, height: 760 });
try {
  await app.installErrorHook();
  await app.waitFor('[data-projects-pane] .row.project', 10000);
  await app.go(deepest);
  await app.waitFor('.top [data-path]', 10000);
  await until(async () => (await crumbs(app)).includes('more'), 5000);
  const shown = await crumbs(app);
  check(
    'in a narrow window the path is elided: the first crumb, the document and the last shown, … between',
    shown[0] === 'folder:Greek' && shown[1] === 'more' && shown.includes(`project:${PROJECT}`) && shown[shown.length - 1] === `element:${NAMES[4]}` && shown.length < NAMES.length + 3,
    JSON.stringify(shown),
  );
  const fits = await app.exec(
    `const cell = document.querySelector('.top .cell'); const room = cell.querySelector('.room');
     return { cell: Math.round(cell.getBoundingClientRect().right), room: Math.round(room.getBoundingClientRect().right), scroll: room.scrollWidth <= room.clientWidth + 1 };`,
  );
  check('and fits its cell', fits.room <= fits.cell && fits.scroll, JSON.stringify(fits));
  await app.screenshot('path-3-elided');
  await app.click('.top [data-crumb="more"]');
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  await sleep(150);
  const folders = (await menus(app)).filter((m) => m.length).at(-1) ?? [];
  await app.press('Escape');
  await sleep(200);
  const mores = await app.exec(`return Array.from(document.querySelectorAll('.top [data-crumb="more"]'))`);
  await app.click(mores[mores.length - 1]);
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  await sleep(150);
  const hidden = (await menus(app)).filter((m) => m.length).at(-1) ?? [];
  check('… opens a menu of the hidden crumbs: the folders before the document, the elements after it', JSON.stringify(folders) === JSON.stringify(['Epic']) && hidden.includes(NAMES[0]), `${JSON.stringify(folders)} | ${JSON.stringify(hidden)}`);
  await app.screenshot('path-4-hidden-crumbs');
  await app.click(await menuItem(app, NAMES[0]));
  await sleep(400);
  check('and enters one', (await app.inView()) === NAMES[0], await app.inView());
  await app.home();
  await sleep(600);
  const errors = await app.pageErrors();
  check('no errors in the page (narrow)', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('path-failure-2').catch(() => {});
  checks.push({ name: 'the narrow run completed', ok: false });
} finally {
  await app.close();
}

// ---- run 3: two sides ----
app = await App.launch({ dataDir, width: 1360, height: 880 });
try {
  await app.installErrorHook();
  await app.waitFor('[data-projects-pane] .row.project', 10000);
  await app.go(deepest);
  await app.waitFor('.top [data-path]', 10000);
  await until(async () => (await app.inView()) === NAMES[4], 8000);
  check('with one side, no cell is coloured', JSON.stringify(await cellClasses(app)) === JSON.stringify(['0:plain']), JSON.stringify(await cellClasses(app)));

  await splitMenu(app, 'This element, as diagram and text');
  check('Split view: two cells, the first active', JSON.stringify(await cellClasses(app)) === JSON.stringify(['0:active', '1:other']), JSON.stringify(await cellClasses(app)));
  const over = await app.exec(
    `const c = Array.from(document.querySelectorAll('.top .cell')).map((e) => e.getBoundingClientRect());
     const p = Array.from(document.querySelectorAll('.pane')).map((e) => e.getBoundingClientRect());
     // The first cell begins at the left edge of the row, over the first side.
     return [Math.abs(c[0].left - p[0].left), Math.abs(c[0].right - p[0].right), Math.abs(c[1].left - p[1].left)];`,
  );
  check('each cell stands over its side, the first from the left edge, the line between them over that between the sides', over.every((d) => d < 4), JSON.stringify(over));
  const joined = await app.exec(
    `const c = Array.from(document.querySelectorAll('.top .cell')).map((e) => e.getBoundingClientRect());
     const splits = Array.from(document.querySelectorAll('.top [data-side-by-side]'));
     const b = splits[0]?.getBoundingClientRect();
     return { count: splits.length, onJoin: !!splits[0]?.closest('.join'), inCell: !!document.querySelector('.top .cell [data-side-by-side]'),
       off: b ? Math.round(Math.abs((b.left + b.right) / 2 - (c[0].right + c[1].left) / 2)) : null,
       lit: splits.some((s) => s.classList.contains('on') || s.classList.contains('active')), switchButton: !!document.querySelector('[data-switch-sides]') };`,
  );
  check(
    'with two sides, Split view stands on the join of the cells, over the line between the sides, unlit; no button of its own switches the sides',
    joined.count === 1 && joined.onJoin && !joined.inCell && joined.off !== null && joined.off < 4 && !joined.lit && !joined.switchButton,
    JSON.stringify(joined),
  );
  // With the list hidden, the start of the row stands at the left of the top row, and the first cell is narrower by it.
  await app.click('[data-projects-pane] [data-projects-button]');
  await app.waitGone('[data-projects-pane]', 3000);
  await sleep(500);
  const listHidden = await app.exec(
    `const top = document.querySelector('.project > .top');
     const start = top.querySelector('[data-row-start]')?.getBoundingClientRect();
     const c = Array.from(top.querySelectorAll('.cell')).map((e) => e.getBoundingClientRect());
     const p = Array.from(document.querySelectorAll('.pane')).map((e) => e.getBoundingClientRect());
     return start ? { first: !!top.firstElementChild?.querySelector('[data-row-start]'), startLeft: Math.round(Math.abs(start.left - p[0].left)), cellAfterStart: Math.round(c[0].left - start.right),
       firstRight: Math.round(Math.abs(c[0].right - p[0].right)), secondLeft: Math.round(Math.abs(c[1].left - p[1].left)), narrower: Math.round(p[0].width - c[0].width - start.width),
       pressed: top.querySelector('[data-projects-button]').getAttribute('aria-pressed') } : null;`,
  );
  check(
    'with the list hidden, the start of the row begins the top row, the first cell narrower by it, each cell still over its side',
    !!listHidden && listHidden.first && listHidden.startLeft < 4 && listHidden.cellAfterStart >= 0 && listHidden.cellAfterStart < 4 && listHidden.firstRight < 4 && listHidden.secondLeft < 4 && Math.abs(listHidden.narrower) < 4 && listHidden.pressed === 'false',
    JSON.stringify(listHidden),
  );
  await app.screenshot('path-5-two-sides-no-list');
  await app.click('.top [data-projects-button]');
  await app.waitFor('[data-projects-pane]', 3000);
  await sleep(500);
  check('the list shown again, the start of the row is in its head again', await app.exec(`return !document.querySelector('.project > .top [data-row-start]') && !!document.querySelector('[data-projects-pane] header [data-row-start]')`));
  for (const theme of ['light', 'dark', 'mellow']) {
    await app.setTheme(theme);
    await sleep(300);
    const colours = await app.exec(
      `const [a, o] = Array.from(document.querySelectorAll('.top .cell'));
       const last = a.querySelector('[data-crumb-last]');
       return { active: getComputedStyle(a).backgroundColor, other: getComputedStyle(o).backgroundColor, ink: getComputedStyle(last).color, accent: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() };`,
    );
    check(`the active cell is in the accent, the other not (${theme})`, colours.active !== colours.other && colours.ink !== colours.active, JSON.stringify(colours));
    await app.screenshot(`path-5-two-sides-${theme}`);
  }
  await app.setTheme('light');
  await focusSide(app, 1);
  await sleep(200);
  check('a press in the other side moves the colour', JSON.stringify(await cellClasses(app)) === JSON.stringify(['0:other', '1:active']), JSON.stringify(await cellClasses(app)));

  // Switch sides draws them the other way round.
  const order = () =>
    app.exec(
      `const at = (sel) => Array.from(document.querySelectorAll(sel)).map((e) => Math.round(e.getBoundingClientRect().left));
       // The cells stand in the page as they are seen, for Tab, and the sides do not.
       const c = [0, 1].map((side) => at(\`.top .cell[data-side="\${side}"]\`)[0]); const p = at('.pane');
       return { cells: c[0] < c[1] ? '01' : '10', panes: p[0] < p[1] ? '01' : '10', text: !!document.querySelectorAll('.pane')[0].querySelector('.diagram') };`,
    );
  const before = await order();
  await splitMenu(app, 'Switch sides');
  const after = await order();
  check('Switch sides reverses the cells and the sides', before.cells === '01' && before.panes === '01' && after.cells === '10' && after.panes === '10', `${JSON.stringify(before)} → ${JSON.stringify(after)}`);
  await app.screenshot('path-6-switched');
  await splitMenu(app, 'Switch sides');
  check('and back again', (await order()).cells === '01');

  // Another document beside.
  await splitMenu(app, 'Another document…');
  await app.waitFor('dialog [data-beside-chooser] .row.project', 5000);
  await app.clickText('dialog [data-beside-chooser] .row.project', 'Notes');
  await app.waitGone('dialog [data-beside-chooser]', 3000);
  // The other document goes into the side without the focus, whichever that is.
  await until(async () => (await crumbs(app, 0))[0] === 'project:Notes' || (await crumbs(app, 1))[0] === 'project:Notes', 8000);
  const notesSide = (await crumbs(app, 0))[0] === 'project:Notes' ? 0 : 1;
  const first = await crumbs(app, 1 - notesSide);
  const second = await crumbs(app, notesSide);
  check('two documents: each path has its own document', first.includes(`project:${PROJECT}`) && second[0] === 'project:Notes', `${JSON.stringify(first)} | ${JSON.stringify(second)}`);
  const marked = await app.exec(`return Array.from(document.querySelectorAll('[data-projects-pane] .row.project[data-shown]')).map((r) => r.querySelector('.name').textContent.trim()).sort()`);
  check('the list marks both documents', JSON.stringify(marked) === JSON.stringify([PROJECT, 'Notes'].sort()), JSON.stringify(marked));
  await focusSide(app, notesSide);
  await sleep(200);
  // The path of the side with the focus is on the accent: what is on it, and what is written in it, is seen there.
  const active = '.top .cell.active';
  await app.click(`${active} [data-crumb-last]`);
  await app.waitFor(`${active} [data-crumb-rename]`, 3000);
  const seen = await app.exec(
    `const light = (colour) => { const [r, g, b] = colour.match(/[\\d.]+/g).map((n) => ((n / 255) + 0.055) / 1.055).map((n) => n ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
     const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
     const cell = document.querySelector(arguments[0]), of = (e) => getComputedStyle(e);
     const field = of(cell.querySelector('[data-crumb-rename]'));
     return [contrast(field.color, field.backgroundColor), of(cell).backgroundColor, of(cell).color];`,
    active,
  );
  check('the name written there can be read', seen[0] > 4.5, JSON.stringify(seen));
  await app.press('Escape');
  await app.waitFor(`${active} .badge`, 3000);
  const [badge, ink] = await app.exec(`return ['.badge', ''].map((of) => getComputedStyle(document.querySelector(arguments[0] + (of && ' ' + of))).color)`, active);
  check('and the sign of the document is in the ink of the path', badge === ink, `${badge} ${ink}`);
  // The Document button of the side that has the focus opens the document pane, of that side
  // (where the pane does not obey it yet, before the panes are built, its key).
  await app.click(await app.exec(`return document.querySelectorAll('.pane')[arguments[0]].querySelector('[data-document]')`, notesSide));
  if (!(await app.waitFor('.side-map', 2000).then(() => true, () => false))) await app.keys(['Control', 'Shift', 'r']);
  await app.waitFor('.side-map', 5000);
  await sleep(300);
  const about = await app.exec(`return document.querySelector('.side-map [data-side-project]')?.textContent.trim() ?? null`);
  check('the panel at the side is of the active side, and names its document', about === 'Notes', String(about));
  await app.screenshot('path-7-two-projects');
  const bars = await app.exec(
    `return Array.from(document.querySelectorAll('.pane [data-bar]')).map((b) => ({
       views: b.querySelectorAll('[data-view]').length,
       // Undo and redo stand in the bar, or in More where a side has too little room.
       undo: !!b.querySelector('[data-undo]') || Number(b.dataset.barLevel) >= 4,
       redo: !!b.querySelector('[data-redo]') || Number(b.dataset.barLevel) >= 4,
       more: !!b.querySelector('[data-bar-more]'),
       document: !!b.querySelector('[data-document]'),
       close: !!b.querySelector('[data-close-side]'), split: !!b.querySelector('[data-side-by-side]'),
     }));`,
  );
  check(
    'each side has its bar, with its views, undo and redo (in More where it is narrow), Document and More, and neither × nor Split view',
    bars.length === 2 && bars.every((b) => b.views >= 2 && b.undo && b.redo && b.document && b.more && !b.close && !b.split),
    JSON.stringify(bars),
  );
  check('between the two cells stands Split view, and no button that switches the sides', (await app.exists('.top .join [data-side-by-side]')) && !(await app.exists('[data-switch-sides]')));
  await app.click(await app.exec(`return document.querySelectorAll('.pane')[arguments[0]].querySelector('[data-document]')`, notesSide));
  if (!(await app.waitGone('.side-map', 2000).then(() => true, () => false))) await app.keys(['Control', 'Shift', 'r']);
  await app.waitGone('.side-map', 3000);
  await sleep(200);
  // Without a pane at the right, the sides reach the end of the row.
  const crosses = await app.exec(`const cells = Array.from(document.querySelectorAll('.top .cell')).sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    const xs = cells.map((c) => c.querySelector('[data-close-side]')?.getBoundingClientRect());
    const end = document.querySelector('.top [data-row-end]').getBoundingClientRect();
    return { each: xs.every(Boolean), ends: cells.map((c, i) => Math.round(c.getBoundingClientRect().right - xs[i].right)), beforeEnd: Math.round(end.left - xs[1].right) };`);
  check(
    'each cell has its × at its right end, that of the right cell just before the end of the row',
    crosses.each && crosses.ends.every((d) => d < 20) && crosses.beforeEnd >= 0 && crosses.beforeEnd < 40,
    JSON.stringify(crosses),
  );

  // The × in the bar of the other document's side closes it.
  await app.click(await app.exec(`return document.querySelector('.top .cell[data-side="' + arguments[0] + '"] [data-close-side]')`, notesSide));
  await sleep(500);
  check('the × of the side beside closes it', (await app.count('.pane')) === 1 && (await crumbs(app, 0)).includes(`project:${PROJECT}`));

  // Ctrl+W closes the side that has the focus.
  await splitMenu(app, 'This element, as diagram and text');
  await focusSide(app, 1);
  await sleep(200);
  await app.keys(['Control', 'w']);
  await sleep(500);
  check('Ctrl+W closes the side that has the focus', (await app.count('.pane')) === 1 && (await app.exists('.project')));

  // The first side closed while the other shows another document: that becomes the document of the view.
  await splitMenu(app, 'Another document…');
  await app.waitFor('dialog [data-beside-chooser] .row.project', 5000);
  await app.clickText('dialog [data-beside-chooser] .row.project', 'Notes');
  await app.waitGone('dialog [data-beside-chooser]', 3000);
  await until(async () => (await crumbs(app, 1))[0] === 'project:Notes', 8000);
  await app.click(await app.exec(`return document.querySelector('.top .cell[data-side="0"] [data-close-side]')`));
  await until(async () => (await app.exec('return location.hash')).includes(ids.notes) && (await app.count('.pane')) === 1, 8000);
  await until(async () => JSON.stringify(await crumbs(app, 0)) === JSON.stringify(['project:Notes']), 8000);
  check('the first side closed, the other document is the document of the view', (await app.exec('return location.hash')).includes(ids.notes) && JSON.stringify(await crumbs(app, 0)) === JSON.stringify(['project:Notes']), await app.exec('return location.hash'));
  await until(async () => (await app.exec(`return document.querySelector('[data-projects-pane] .row.project[data-current] .name')?.textContent.trim() ?? null`)) === 'Notes', 5000);
  check('the list marks it', (await app.exec(`return document.querySelector('[data-projects-pane] .row.project[data-current] .name')?.textContent.trim() ?? null`)) === 'Notes');
  await app.click('[data-place="start"]');
  await app.waitFor('[data-start]', 5000);
  await app.click('[data-place="start"]');
  await sleep(600);
  check('and the house goes back to it', (await app.exec('return location.hash')).includes(ids.notes), await app.exec('return location.hash'));

  // Close in the list's menu of a document closes its sides.
  await app.openProject(PROJECT);
  await app.waitFor('.top [data-path]', 10000);
  await sleep(400);
  await app.rightClick(await app.findByText('[data-projects-pane] .row.project', PROJECT));
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  await sleep(150);
  await app.clickText('.menu [role^="menuitem"]', 'Close');
  await app.waitFor('[data-start]', 8000);
  check('Close in the list closes the document: the start screen', await app.exists('[data-start]'));

  // With one side, its × gives the start screen, and the list marks no row.
  await app.openProject(PROJECT);
  await app.waitFor('.top [data-path]', 10000);
  await sleep(400);
  await app.click('.top [data-close-side]');
  await app.waitFor('[data-start]', 8000);
  await sleep(300);
  const left = await app.exec(`return document.querySelectorAll('[data-projects-pane] .row[data-shown], [data-projects-pane] .row[data-current]').length`);
  check('the × of the one side closes the document: the start screen, and no row marked', (await app.exists('[data-start]')) && left === 0, `${left} marked`);
  await app.screenshot('path-8-closed');
  await app.click('[data-place="start"]');
  await sleep(500);
  check('and the house stays at the start screen', await app.exists('[data-start]'));

  const errors = await app.pageErrors();
  check('no errors in the page (two sides)', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('path-failure-3').catch(() => {});
  checks.push({ name: 'the run of two sides completed', ok: false });
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
