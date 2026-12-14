// What is said on the pages of one column, row or cell of one table alone, and
// the table changed in the text after that: a column is made wider on the pages, a
// row higher and the letters of a cell larger; then a column is put in before them
// and a row above, and it is the same column that is wide, the same row that is
// high and the same cell that is large, seen on the pages and told in the panel;
// the first row is made ordinary cells and back; the column is taken out, and
// nothing is wide, and is wide again when that is undone.
//
//     node e2e/tables-adjusted.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, click, drawn, remade, thingsOn, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-tables-adjusted-'));
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
writeFileSync(
  join(desk, 'sea.md'),
  '---\ntitle: The Sea\n---\n\nBefore the table stands a line.\n\n' +
    // A column in which nothing is written, beside the one that is made wide.
    '| Place | | Depth | Found |\n| --- | --- | --- | --- |\n| Harbourend | | 12.5 | shells |\n| Shoreline | | 3.25 | nets |\n| Deepwater | | 140 | bells |\n\n' +
    'And after it another.\n',
);

const app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true });
const P = '[data-everything]';
const text = '.text-view .ProseMirror';
/** Nothing is taken, and the panel is closed, which stands over the pages where they are narrow. */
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
const open = async (group) => {
  if (!(await app.exec(`return document.querySelector('${P} [data-group-head="${group}"]').ariaExpanded === 'true'`)))
    await app.click(`${P} [data-group-head="${group}"]`);
  await sleep(150);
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
/** Whether something is marked as said in the panel. */
const isSaid = (id) =>
  app.exec(`return !!document.querySelector('${P} [data-setting="${id}"]')?.dataset.said`);

/** The table on the pages: how wide its columns are and how high its rows, in whole points, and how large what is in each cell is. */
const table = async () => {
  const things = await thingsOn(app);
  const { cells } = things.find((thing) => thing.kind === 'table');
  const of = (cell) =>
    things.find((thing) => {
      const { steps } = thing.place;
      return steps.length === 3 && steps[1].cell?.join() === cell.join() && thing.words;
    });
  return {
    columns: cells.filter((c) => c.at[0] === 0).map((c) => Math.round(c.width)),
    rows: cells.filter((c) => c.column === 0).map((c) => Math.round(c.height)),
    large: cells.flatMap(({ at }) => {
      const words = of(at);
      return words?.look.size > 15 ? [`${at.join('-')} ${words.words}`] : [];
    }),
  };
};
const told = (t) => `${t.columns.join(' ')} | ${t.rows.join(' ')} | ${t.large.join(', ')}`;
/** The numbers of those that are as much as this. */
const which = (all, size) => all.flatMap((one, n) => (Math.abs(one - size) < 2 ? [n + 1] : [])).join();

const tool = async (name, words) => {
  await app.waitFor(`.table-bar [data-tool="${name}"]`, 3000);
  await app.click(`.table-bar [data-tool="${name}"]`);
  await app.waitFor('.menu');
  await sleep(120);
  await app.clickText(
    '.menu [role="menuitem"], .menu [role="menuitemcheckbox"], .menu button',
    words,
  );
  await sleep(200);
};
const cell = async (row, n) => {
  await app.click(`${text} tr:nth-child(${row}) > :nth-child(${n})`);
  await sleep(250);
};

try {
  await broughtIn(app, 'The Sea', join(desk, 'sea.md'));
  await take('Shoreline');
  await everything();
  await hold('The row');
  await say('rowHeight', '60 pt');
  await take('3.25');
  await everything();
  await say('columnWidth', '140 pt');
  await hold('Only here');
  await open('letters');
  await say('size', '20');
  await sleep(500);
  let now = await table();
  check(
    'a column is made wide, a row high and what is in a cell large',
    which(now.columns, 140) === '3' && which(now.rows, 60) === '3' && now.large.join() === '2-2 3.25',
    told(now),
  );
  await app.screenshot('tables-adjusted-1-said');

  // ---- the text beside, and a column and a row put in ----
  await closed();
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
  await cell(2, 3);
  await remade(app, () => tool('columns', 'A column before'));
  now = await table();
  check('a column is put in before it: the same column is the wide one', which(now.columns, 140) === '4', told(now));
  check('and the same cell the large one', now.large.join() === '2-3 3.25', told(now));
  await app.screenshot('tables-adjusted-2-column');
  await cell(3, 1);
  await remade(app, () => tool('rows', 'A row above'));
  now = await table();
  check('a row above: the same row is the high one', which(now.rows, 60) === '4', told(now));
  check('and the same cell the large one still', now.large.join() === '3-3 3.25', told(now));
  await drawn(app);
  await app.screenshot('tables-adjusted-3-row');

  // ---- the panel says it of the same, and changes it ----
  await take('3.25');
  await everything();
  check('the column is told to be wide where it is now', await isSaid('columnWidth'));
  await open('letters');
  check('and the letters of the cell to be large', await isSaid('size'));
  await app.screenshot('tables-adjusted-3b-told');
  await say('columnWidth', '120 pt');
  now = await table();
  check('and is changed there', which(now.columns, 120) === '4' && which(now.columns, 140) === '', told(now));
  await take('12.5');
  await everything();
  await open('letters');
  check('nothing is told of the letters of the cell that stands where it did', !(await isSaid('size')));
  await closed();

  // ---- headings made cells and back, the column taken out, and undone ----
  await cell(2, 4);
  await remade(app, () => tool('headings', 'The first row is headings'));
  await remade(app, () => tool('headings', 'The first row is headings'));
  now = await table();
  check('through headings that are made cells and back', which(now.columns, 120) === '4', told(now));
  await cell(2, 4);
  await remade(app, () => tool('columns', 'Remove the column'));
  now = await table();
  check('where the column is taken out, none is wide and nothing large', which(now.columns, 120) === '' && !now.large.length && which(now.rows, 60) === '4', told(now));
  await app.screenshot('tables-adjusted-4-without');
  await remade(app, () => app.keys(['Control', 'z']));
  now = await table();
  check('and undone, it is as it was', which(now.columns, 120) === '4' && now.large.join() === '3-3 3.25', told(now));
  await app.screenshot('tables-adjusted-5-undone');

  console.log((await app.pageErrors()).join('\n'));
  check('nothing failed in the page', (await app.pageErrors()).length === 0);
} catch (error) {
  console.error(error);
  checks.push({ name: String(error), ok: false });
  await app.screenshot('tables-adjusted-failed').catch(() => {});
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length}`);
process.exit(failed.length ? 1 : 0);
