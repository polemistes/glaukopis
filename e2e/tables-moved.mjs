// What was said on the pages of a table goes with it where it is moved: a column
// is made wide and a cell coloured on the pages; then, in the text beside, the
// table is dragged below the last line, and it is the same column that is wide and
// the same cell that is coloured there; that is undone, and it is so where it was;
// it is cut and pasted at the end of the text, and is so there, and undone; it is
// cut and pasted into another document, where it is so, and the paste is undone
// there. A copy pasted beside it is a table of its own, with nothing said of it.
// The pages are looked at after each.
//
//     node e2e/tables-moved.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, Key, sleep } from './harness.mjs';
import { broughtIn, click, drawn, remade, scroller, thingsOn, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-tables-moved-'));
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
writeFileSync(
  join(desk, 'sea.md'),
  '---\ntitle: The Sea\n---\n\nBefore the table stands a line.\n\n' +
    '| Place | Depth | Found |\n| --- | --- | --- |\n| Harbourend | 12.5 | shells |\n| Shoreline | 3.25 | nets |\n| Deepwater | 140 | bells |\n\n' +
    'And after it another.\n\nThe last line of the text.\n',
);

const app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true });
const P = '[data-everything]';
// The text of the element, and not its name, which is an editor of its own.
const text = '.text-view .ProseMirror.body';
const closed = async () => {
  for (let i = 0; i < 3 && (await app.exists(`${P}, [data-taken-bar]`)); i++) {
    await app.press('Escape');
    await sleep(300);
  }
};
const take = async (word) => {
  await closed();
  await click(app, await wordAt(app, word));
  await app.click(`[data-step="cell"]`);
  await sleep(400);
};
const everything = async () => {
  if (!(await app.exists(P))) await app.click('[data-taken-bar] [data-everything-open]');
  await app.waitFor(P);
  await sleep(300);
};
const hold = async (name) => {
  await app.click(`${P} [data-holds]`);
  await app.waitFor('.menu [role^="menuitem"]');
  await app.clickText('.menu [role^="menuitem"]', name);
  await sleep(250);
};
const say = (id, value) =>
  remade(app, () =>
    app.exec(
      `const f = document.querySelector('${P} [data-setting="${id}"] input');
       f.focus(); f.value = arguments[0];
       f.dispatchEvent(new Event('input', { bubbles: true }));
       f.dispatchEvent(new Event('change', { bubbles: true }));
       f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));`,
      value,
    ),
  );
const isSaid = (id) =>
  app.exec(`return !!document.querySelector('${P} [data-setting="${id}"]')?.dataset.said`);

/** The colour of the page at a point of it, in points, as it is drawn in the window; nothing where it cannot be read. */
const colourAt = (page, x, y) =>
  app.execAsync(
    `const [n, x, y] = arguments;
     const [width] = window.__glaukopisPages.sizes()[n - 1] ?? [];
     const canvas = ${scroller}.querySelector('[data-page="' + n + '"] canvas[data-drawn]');
     if (!canvas || !width) return null;
     const k = canvas.width / width;
     try {
       const [r, g, b] = canvas.getContext('2d').getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data;
       return '#' + [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('');
     } catch { return null; }`,
    page,
    x,
    y,
  );
const near = (a, b) =>
  !!a && !!b && [1, 3, 5].every((i) => Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)) < 24);

/** The tables on the pages: how wide the columns of each are, in whole points, and the colour seen in each cell, row by row. */
const tables = async () => {
  await drawn(app);
  const all = (await thingsOn(app)).filter((thing) => thing.kind === 'table');
  const out = [];
  for (const { cells, page } of all) {
    const colours = [];
    for (const c of cells) {
      // Inside its corners, where no letter stands.
      const seen = [
        await colourAt(page, c.x + c.width - 2, c.y + 2),
        await colourAt(page, c.x + c.width - 2, c.y + c.height - 2),
      ];
      colours.push(seen.find((one) => one && one !== '#ffffff') ?? seen[0]);
    }
    out.push({
      columns: cells.filter((c) => c.at[0] === 0).map((c) => Math.round(c.width)),
      colours,
      cells: cells.map((c) => c.at.join('-')),
    });
  }
  return out;
};
const told = (all) => all.map((t) => `${t.columns.join(' ')} [${t.colours.join(' ')}]`).join(' / ');
/** The numbers of the columns that are as wide as this. */
const which = (all, size) => all.flatMap((one, n) => (Math.abs(one - size) < 2 ? [n + 1] : [])).join();
/** Whether a table is as it was made: its second column wide, and the first cell of its third row coloured, and no other. */
let colour = '';
const asSaid = (t) =>
  !!t &&
  which(t.columns, 140) === '2' &&
  near(t.colours[t.cells.indexOf('2-0')], colour) &&
  t.colours.filter((c) => near(c, colour)).length === 1;
/** Whether nothing is said of a table: no column wide, no cell coloured. */
const asNothing = (t) => !!t && which(t.columns, 140) === '' && !t.colours.some((c) => near(c, colour));

/** The text beside, as it stands: each block by its first words, a table as "[table]". */
const order = () =>
  app.exec(
    `return [...document.querySelector('${text}').children].map((e) => e.matches('figure.tabular') ? '[table]' : e.textContent.trim().slice(0, 12)).filter(Boolean).join(' | ')`,
  );

/** Selects the first table of the text whole, by two clicks with Ctrl on what is said of it, as the editor selects what holds the place clicked. */
const selectTable = async () => {
  const at = await app.exec(
    `const c = document.querySelector('${text} figure.tabular figcaption');
     c.scrollIntoView({ block: 'center' });
     const b = c.getBoundingClientRect(); return { x: Math.round(b.left + 6), y: Math.round(b.top + b.height / 2) };`,
  );
  await sleep(300);
  for (let i = 0; i < 2; i++) {
    await app.cmd('POST', '/actions', {
      actions: [
        { type: 'key', id: 'keyboard', actions: [{ type: 'keyDown', value: Key.Control }, { type: 'pause', duration: 0 }, { type: 'pause', duration: 0 }, { type: 'pause', duration: 0 }, { type: 'keyUp', value: Key.Control }] },
        { type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pause', duration: 0 }, { type: 'pointerMove', origin: 'viewport', x: at.x, y: at.y }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }, { type: 'pause', duration: 0 }] },
      ],
    });
    await app.cmd('DELETE', '/actions');
    await sleep(700);
  }
  return until('the table selected whole', () => app.exec(`return !!document.querySelector('${text} figure.tabular.selected')`), 4000);
};

/** What is selected dragged below the last line of the text, as the web view tells the editor of a drag. */
const dragBelowTheLast = () =>
  app.exec(
    `const ed = document.querySelector('${text}');
     const table = ed.querySelector('figure.tabular.selected');
     const last = [...ed.children].filter((e) => e.tagName === 'P').at(-1);
     const words = document.createTreeWalker(last, NodeFilter.SHOW_TEXT);
     let end = null; while (words.nextNode()) end = words.currentNode;
     const range = document.createRange(); range.setStart(end, end.length - 1); range.setEnd(end, end.length);
     const to = range.getBoundingClientRect();
     const from = table.getBoundingClientRect();
     const data = new DataTransfer();
     const send = (target, type, x, y) => {
       const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, view: window });
       Object.defineProperty(event, 'dataTransfer', { value: data });
       target.dispatchEvent(event);
     };
     send(table, 'dragstart', from.left + from.width / 2, from.top + from.height / 2);
     send(last, 'dragover', to.right - 1, to.top + to.height / 2);
     send(last, 'drop', to.right - 1, to.top + to.height / 2);
     send(table, 'dragend', 0, 0);`,
  );

/** What is selected cut, as the web view tells the editor of Ctrl+X; the HTML it was copied as is kept in the page. */
const cut = () =>
  app.exec(
    `const data = new DataTransfer();
     document.querySelector('${text}').dispatchEvent(new ClipboardEvent('cut', { clipboardData: data, bubbles: true, cancelable: true }));
     window.__tablesMovedCut = { html: data.getData('text/html'), text: data.getData('text/plain') };
     return window.__tablesMovedCut.html.length;`,
  );
/** What was cut pasted where the cursor is. */
const paste = (into = text) =>
  app.exec(
    `const data = new DataTransfer();
     data.setData('text/html', window.__tablesMovedCut.html);
     data.setData('text/plain', window.__tablesMovedCut.text);
     document.querySelector(arguments[0]).dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));`,
    into,
  );
/** The cursor in a new paragraph after the last of the text. */
const atTheEnd = async (into = text) => {
  await app.click(await app.exec(`return [...document.querySelector(arguments[0]).children].filter((e) => e.tagName === 'P').at(-1)`, into));
  await app.keys(['Control', 'End']);
  await app.press('Enter');
  await sleep(300);
};
const undo = async () => {
  await app.keys(['Control', 'z']);
  await sleep(400);
};

try {
  await broughtIn(app, 'The Sea', join(desk, 'sea.md'));
  // ---- a wide column and a coloured cell ----
  await take('12.5');
  await everything();
  await say('columnWidth', '140 pt');
  await take('Shoreline');
  await everything();
  await hold('Only here');
  await app.click(`${P} [data-setting="ground"] button`);
  await sleep(300);
  colour = await app.exec(`return [...document.querySelectorAll('[data-colour^="#"]')].at(2)?.dataset.colour ?? ''`);
  await remade(app, () => app.exec(`[...document.querySelectorAll('[data-colour^="#"]')].at(2)?.click()`));
  await closed();
  let now = await tables();
  check('a column is made wide and a cell coloured', asSaid(now[0]), `${told(now)}; ${colour}`);
  await app.screenshot('tables-moved-1-said');

  // ---- the text beside, and the table dragged below the last line ----
  const at = await wordAt(app, 'Before');
  await app.exec(
    `const el = document.elementFromPoint(arguments[0], arguments[1]);
     const at = { bubbles: true, cancelable: true, view: window, clientX: arguments[0], clientY: arguments[1] };
     for (const [name, detail] of [['click', 1], ['click', 2], ['dblclick', 2]]) el.dispatchEvent(new MouseEvent(name, { ...at, detail }));`,
    at.x,
    at.y,
  );
  await until('the text beside', () => app.exec(`return document.querySelectorAll('[data-side-key]').length === 2 && !!document.querySelector('${text}')`), 10000);
  await sleep(600);
  const before = await order();
  await selectTable();
  await remade(app, dragBelowTheLast);
  const dragged = await order();
  check('the table is dragged below the last line', dragged.endsWith('[table]') && dragged !== before, `${before} → ${dragged}`);
  now = await tables();
  check('and the same column is wide there, and the same cell coloured', asSaid(now[0]), told(now));
  await app.screenshot('tables-moved-2-dragged');
  await remade(app, undo);
  check('the drag undone, the table is where it was', (await order()) === before, await order());
  now = await tables();
  check('and is as it was said', asSaid(now[0]), told(now));
  await app.screenshot('tables-moved-3-undone');

  // ---- cut and pasted at the end of the same text, and undone ----
  await selectTable();
  await remade(app, async () => check('the table is cut', (await cut()) > 0));
  check('and is gone from the pages', !(await tables()).length);
  await atTheEnd();
  await remade(app, paste);
  check('it is pasted at the end of the text', (await order()).endsWith('[table]'), await order());
  now = await tables();
  check('and the same column is wide there, and the same cell coloured', asSaid(now[0]), told(now));
  await app.screenshot('tables-moved-4-pasted');
  for (let i = 0; i < 4 && (await order()) !== before; i++) await remade(app, undo).catch(() => {});
  check('the paste and the cut undone, the table is where it was', (await order()) === before, await order());
  now = await tables();
  check('and is as it was said', asSaid(now[0]), told(now));

  // ---- a copy is a table of its own ----
  await selectTable();
  await app.exec(
    `const data = new DataTransfer();
     document.querySelector('${text}').dispatchEvent(new ClipboardEvent('copy', { clipboardData: data, bubbles: true, cancelable: true }));
     window.__tablesMovedCut = { html: data.getData('text/html'), text: data.getData('text/plain') };`,
  );
  await atTheEnd();
  await remade(app, paste);
  now = await tables();
  check('a copy pasted is a table of its own, with nothing said of it', now.length === 2 && asSaid(now[0]) && asNothing(now[1]), told(now));
  await app.screenshot('tables-moved-5-copy');
  await remade(app, undo);

  // ---- cut, and pasted into another document ----
  await selectTable();
  await remade(app, async () => check('the table is cut again', (await cut()) > 0));
  await app.beginProject();
  await app.type('dialog input', 'Elsewhere');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor(`${text}`, 8000);
  await sleep(600);
  await app.click(text);
  await app.keys('Another text.');
  await app.press('Enter');
  await sleep(300);
  await paste();
  await until('the table pasted', () => app.exec(`return !!document.querySelector('${text} figure.tabular')`), 5000);
  await app.view('pages');
  now = await tables();
  check('pasted into another document, the same column is wide there, and the same cell coloured', asSaid(now[0]), told(now));
  await app.screenshot('tables-moved-6-elsewhere');
  await app.view('text');
  await app.click(`${text} p`);
  await undo();
  await app.view('pages');
  check('the paste undone there, there is no table', !(await tables()).length);

  console.log((await app.pageErrors()).join('\n'));
  check('nothing failed in the page', (await app.pageErrors()).length === 0);
} catch (error) {
  console.error(error);
  checks.push({ name: String(error), ok: false });
  await app.screenshot('tables-moved-failed').catch(() => {});
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length}`);
process.exit(failed.length ? 1 : 0);
