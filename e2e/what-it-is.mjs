// What an element is, seen where the element is and changed there, and its
// number in its menu. A book of the type Textbook, its pages open beside the
// text: every row of the list and of the outline and every name in the text says
// Chapter, Section, also where it is one by its place alone, and says nothing
// once the pages are closed, but what was said; the same while Document
// properties are open. The word pressed is the menu Part: of the three boxes
// chosen in the diagram, all three are made parts at once, and what stands under
// them are chapters; from the keyboard by the menu key of a row. The number is
// taken from a chapter by its menu and is gone on its page, in the list and in
// the text, and those after it count on; it is given back on the page, and the
// menu has it as the document has it; taken there, the menu says so. And in a
// plain document, which numbers nothing, one name is given a number.
//
//     node e2e/what-it-is.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { bar, broughtIn, click, drawn, letGo, remade, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-what-it-is-'));
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const prose = 'The owl looked out over the sleeping city, and nothing that stirred beneath it escaped those eyes. '.repeat(4);
let book = '---\ntitle: The Sea\n---\n\n';
for (const [part, chapters] of [
  ['Northern waters', ['Tides', 'Winds']],
  ['Southern waters', ['Currents', 'Shores']],
  ['Western waters', ['Harbours']],
]) {
  book += `# ${part}\n\n${prose}\n\n`;
  for (const chapter of chapters) book += `## ${chapter}\n\n${prose}\n\n${prose}\n\n`;
}
writeFileSync(join(desk, 'sea.md'), book);

const app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true });

/** Each row with what it says it is, fainter where it is so by its place: `Tides: (section)`; its number before it, where it has one. */
const told = (rows, name) =>
  app.exec(
    `return [...document.querySelectorAll(arguments[0])].map((row) => {
       const is = row.querySelector('[data-what-it-is]');
       const number = row.querySelector('.number')?.textContent.trim();
       const says = !is ? '' : !is.dataset.whatItIs ? ': –' : is.classList.contains('said') ? ': ' + is.dataset.whatItIs : ': (' + is.dataset.whatItIs + ')';
       return (number ? number + ' ' : '') + (row.querySelector(arguments[1])?.textContent.trim() ?? '') + says;
     })`,
    rows,
    name,
  );
const inList = async () => (await told('.list .row.element', '.name')).filter((row) => row !== 'The Sea');
const inText = () => told('.text-view .section:not(.level-0) .heading', '.prose');
const inOutline = () => told('.outline [data-outline]', '.name');
const inDiagram = () => told('.diagram .node', '.caption .name');
/** The row of an element in the list, the outline or the diagram, as the page has it. */
const found = (rows, name, start) =>
  app.exec(
    `return [...document.querySelectorAll(arguments[0])].find((r) => r.querySelector(arguments[1])?.textContent.trim() === arguments[2]) ?? null`,
    rows,
    name,
    start,
  );
const rowOf = (name) => found('.list .row.element', '.name', name);
const wordOf = async (of) => app.exec(`return arguments[0].querySelector('[data-what-it-is]')`, await of);
const menu = () =>
  app.exec(
    `return [...document.querySelectorAll('.menu')].at(-1) ? [...[...document.querySelectorAll('.menu')].at(-1).querySelectorAll('[role^="menuitem"]')].map((i) => (i.querySelector('.check svg') ? '✓ ' : '') + i.querySelector('.label')?.textContent.trim()) : []`,
  );
/** Chooses in the menu that is open, by the whole of what an entry says; the next menu where it has one. */
const choose = async (...path) => {
  for (const [n, label] of path.entries()) {
    const item = await until(`“${label}” in the menu`, () =>
      app.exec(
        `const all = [...document.querySelectorAll('.menu')]; if (all.length <= arguments[1]) return null;
         return [...all.at(-1).querySelectorAll('[role^="menuitem"]')].find((i) => i.querySelector('.label')?.textContent.trim() === arguments[0]) ?? null`,
        label,
        n,
      ),
    );
    await app.click(item);
    await sleep(250);
  }
};
/** Presses something with Ctrl held, which chooses it with those that are. */
const ctrlClick = async (target) => {
  const { x, y } = await app.exec(`const b = arguments[0].getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }`, target);
  await app.cmd('POST', '/actions', {
    actions: [
      { type: 'key', id: 'keyboard', actions: [{ type: 'keyDown', value: '\uE009' }, { type: 'pause' }, { type: 'pause' }, { type: 'pause' }, { type: 'keyUp', value: '\uE009' }] },
      { type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pause' }, { type: 'pointerMove', origin: 'viewport', x, y }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }, { type: 'pause' }] },
    ],
  });
  await sleep(200);
};
const shut = async () => {
  for (let n = 0; n < 3 && (await app.exists('.menu')); n++) await app.press('Escape');
  await sleep(150);
};
/** Goes to the side that shows the document in a way. */
const toSide = async (what) => {
  await app.exec(`document.querySelector(arguments[0]).closest('[data-side-key]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))`, what);
  await sleep(200);
};
const beside = async () => {
  await app.click('[data-side-by-side]');
  await app.waitFor('.menu');
  await choose('This element, as diagram and text');
};
const shots = async (name) => {
  await app.screenshot(`what-it-is-${name}-light`);
  await app.setTheme('dark');
  await sleep(500);
  await app.screenshot(`what-it-is-${name}-dark`);
  await app.setTheme('light');
  await sleep(300);
};

try {
  await app.installErrorHook();
  await broughtIn(app, 'Books', join(desk, 'sea.md'));
  await app.view('text');
  await app.waitFor('.text-view .section', 8000);
  // The list, with the tree of the document and all under it unfolded.
  await app.click('.list .row.project[data-current] .fold');
  for (const name of ['The Sea', 'Northern waters', 'Southern waters', 'Western waters'])
    await app.click(await app.exec(`return arguments[0].querySelector('.fold')`, await until(name, () => rowOf(name))));
  // The book is an element of it, entered: the top of its document, and no part of that.
  await app.click(await app.exec(`return arguments[0].querySelector('.name')`, await rowOf('The Sea')));
  await until('the book in view', async () => (await app.inView()) === 'The Sea');
  await sleep(500);
  let list = await inList();
  check('with no pages open a row is its name alone', list.length === 8 && !list.some((row) => row.includes(':')), list.join(' | '));

  // --- a plain document is divided into nothing ---
  await app.view('pages');
  await drawn(app);
  list = await inList();
  check('nor does it say anything in a document that is divided into nothing', !list.some((row) => row.includes(':')), list.join(' | '));

  // --- a number in a plain document, on a page and in the list ---
  await app.view('text');
  await app.elementMenu('Winds');
  await choose('Number');
  check('the menu has the number as the document has it', same(await menu(), ['✓ As the document has it', 'With a number', 'Without a number']), (await menu()).join(' | '));
  await app.screenshot('what-it-is-number-menu');
  await choose('With a number');
  await until('the number in the text', async () => (await inText()).some((row) => /^\S+ Winds/.test(row)));
  check('a name is given a number where the document numbers nothing, that of its place', (await inText()).includes('1.2 Winds'), (await inText()).join(' | '));
  await app.view('pages');
  await drawn(app);
  let at = await wordAt(app, 'Winds');
  await click(app, at);
  let taken = await bar(app);
  check('and it is on its page, where the bar has it as said there', taken?.facts.some((f) => /^Number 1\.1/.test(f)), taken?.facts.join(', '));
  await app.screenshot('what-it-is-plain-number');
  await letGo(app);
  await app.keys(['Control', 'z']);
  await until('the number to be gone', async () => !(await inList()).some((row) => /^\d/.test(row)));
  check('one step of undo takes it back', !(await inList()).some((row) => /^\d/.test(row)), (await inList()).join(' | '));

  // --- a textbook: said while the properties are open ---
  await app.chooseWhat('Textbook', { close: false });
  await until('the words behind the dialog', async () => (await inList()).some((row) => row.endsWith('(Chapter)')));
  await app.screenshot('what-it-is-properties');
  await app.closeChooser();
  await beside();
  await app.waitFor('.text-view .section', 8000);
  await drawn(app);
  await sleep(600);
  const chapters = ['1 Northern waters: (Chapter)', '1.1 Tides: (Section)', '1.2 Winds: (Section)', '2 Southern waters: (Chapter)', '2.1 Currents: (Section)', '2.2 Shores: (Section)', '3 Western waters: (Chapter)', '3.1 Harbours: (Section)'];
  const bare = chapters.map((row) => row.replace(/^\S+ /, ''));
  check('the pages open, each row says what it is by its place', same(await inList(), bare), (await inList()).join(' | '));
  check('and each name in the text, after its number', same(await inText(), chapters), (await inText()).join(' | '));
  const heights = await app.exec(`return [...new Set([...document.querySelectorAll('.list .row.element')].map((r) => r.offsetHeight))]`);
  check('a row is as high as it was', same(heights, [24]), heights.join());
  await toSide('.text-view');
  await app.keys(['Control', 'Shift', 'o']);
  await app.waitFor('.outline', 3000);
  await sleep(300);
  check('and each row of the outline', same((await inOutline()).slice(1), chapters), (await inOutline()).join(' | '));
  check('but not the document itself', !(await inOutline())[0].includes(':'), (await inOutline())[0]);
  await shots('1-chapters');

  // --- what is pressed in the list is the menu Part ---
  const names = { name: await app.exec(`return arguments[0].getAttribute('aria-label')`, await wordOf(rowOf('Tides'))) };
  check('who cannot see the word hears what is what', names.name === 'Tides: Section', names.name);
  await app.click(await wordOf(rowOf('Tides')));
  await app.waitFor('.menu');
  check('the word pressed is the menu Part', same((await menu()).slice(0, 3), ['Part', 'Chapter', 'Section']) && (await menu()).includes('New part…'), (await menu()).join(' | '));
  await app.screenshot('what-it-is-menu-in-the-list');
  await shut();
  check('and the element was not entered', (await app.inView()) === 'The Sea', await app.inView());

  // --- three made parts at once, in the diagram ---
  await app.keys(['Control', 'Shift', 'o']);
  await app.waitGone('.outline');
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(500);
  await app.click('.controls button:last-child');
  await sleep(500);
  check('the boxes of the diagram say it too', (await inDiagram()).some((row) => row === '1 Northern waters: (Chapter)'), (await inDiagram()).join(' | '));
  const boxOf = (name) => found('.diagram .node', '.caption .name', name);
  await app.click(await app.exec(`return arguments[0].querySelector('.name')`, await boxOf('Northern waters')));
  for (const name of ['Southern waters', 'Western waters'])
    await ctrlClick(await app.exec(`return arguments[0].querySelector('.name')`, await boxOf(name)));
  await sleep(200);
  check('three are chosen', (await app.count('.diagram .node.selected')) === 3);
  await app.click(await wordOf(boxOf('Southern waters')));
  await app.waitFor('.menu');
  await app.screenshot('what-it-is-2-three-chosen');
  await remade(app, () => choose('Part'));
  const parts = ['Northern waters: Part', 'Tides: (Chapter)', 'Winds: (Chapter)', 'Southern waters: Part', 'Currents: (Chapter)', 'Shores: (Chapter)', 'Western waters: Part', 'Harbours: (Chapter)'];
  await until('the parts', async () => same(await inList(), parts)).catch(() => {});
  check('the three are parts at once, and what stands under them are chapters', same(await inList(), parts), (await inList()).join(' | '));
  await shots('3-parts-in-the-diagram');

  // --- from the keyboard, in the list ---
  const key = async (row, which) =>
    app.exec(`arguments[0].focus(); arguments[0].dispatchEvent(new KeyboardEvent('keydown', { key: arguments[1], bubbles: true, cancelable: true }))`, row, which);
  await key(await rowOf('Harbours'), 'ContextMenu');
  await app.waitFor('.menu');
  check('the menu key of a row opens the same', (await menu()).includes('New part…'), (await menu()).slice(0, 4).join(' | '));
  await remade(app, () => choose('Abstract'));
  check('and one is made an abstract, by the word of it', (await inList()).at(-1) === 'Harbours: Abstract', (await inList()).at(-1));
  await remade(app, () => app.keys(['Control', 'z']));
  check('undone from the list, where it was done', (await inList()).at(-1) === 'Harbours: (Chapter)', (await inList()).at(-1));
  await remade(app, () => app.keys(['Control', 'Shift', 'z']));
  check('and done again', (await inList()).at(-1) === 'Harbours: Abstract', (await inList()).at(-1));
  await remade(app, () => app.keys(['Control', 'z']));

  // --- the text ---
  await app.view('text');
  await app.keys(['Control', 'Shift', 'o']);
  await app.waitFor('.outline', 3000);
  await app.waitFor('.text-view .section', 8000);
  await sleep(600);
  const numbered = ['I Northern waters: Part', '1 Tides: (Chapter)', '2 Winds: (Chapter)', 'II Southern waters: Part', '3 Currents: (Chapter)', '4 Shores: (Chapter)', 'III Western waters: Part', '5 Harbours: (Chapter)'];
  check('the text says the same', same(await inText(), numbered), (await inText()).join(' | '));
  await shots('4-parts');

  // --- the number taken from one by its menu ---
  await app.elementMenu('Winds');
  await remade(app, () => choose('Number', 'Without a number'));
  const without = ['1 Tides: (Chapter)', 'Winds: (Chapter)', '2 Currents: (Chapter)', '3 Shores: (Chapter)', '4 Harbours: (Chapter)'];
  const chaptersNow = async () => (await inText()).filter((row) => row.includes('(Chapter)'));
  await until('the numbers', async () => same(await chaptersNow(), without)).catch(() => {});
  check('it is gone in the text, and the rest count on', same(await chaptersNow(), without), (await chaptersNow()).join(' | '));
  await toSide('.pages-view');
  at = await wordAt(app, 'Winds');
  await click(app, at);
  taken = await bar(app);
  const numberOf = (b) => b?.facts.find((f) => f.startsWith('Number')) ?? null;
  check('it is gone on its page', /^Number (None)?$/.test(numberOf(taken) ?? ''), `${numberOf(taken)} | ${taken?.holds}`);
  await app.click('[data-taken-bar] [data-dial="number"]');
  await sleep(250);
  taken = await bar(app);
  check('and is said there, only here', taken.said && taken.holds === 'Only here', JSON.stringify([taken.said, taken.holds]));
  await app.screenshot('what-it-is-5-without-a-number');
  // Given back on the page, found in the menu.
  await remade(app, () => app.click('[data-taken-bar] [data-let-go]'));
  await letGo(app);
  await toSide('.text-view');
  await app.elementMenu('Winds');
  await choose('Number');
  check('given back on the page, the menu has it as the document has it', same(await menu(), ['✓ As the document has it', 'With a number', 'Without a number']), (await menu()).join(' | '));
  await shut();
  check('and the text has its number again', (await chaptersNow()).includes('2 Winds: (Chapter)'), (await chaptersNow()).join(' | '));

  // --- an element that is nothing: its sign is there under the pointer alone ---
  await toSide('.text-view');
  await app.elementMenu('Western waters');
  await remade(app, () => choose('Part', 'Preface'));
  await until('a preface', async () => (await inList()).includes('Western waters: Preface')).catch(() => {});
  check('what stands in a preface is nothing, and can be made something', (await inList()).at(-1) === 'Harbours: –', (await inList()).slice(-2).join(' | '));
  const seen = () => app.exec(`return getComputedStyle(arguments[0]).opacity`, wordHere);
  const wordHere = await wordOf(rowOf('Harbours'));
  const before = await seen();
  await app.hover(await rowOf('Harbours'));
  await sleep(400);
  check('its sign is seen under the pointer', before === '0' && (await seen()) === '1', `${before}, ${await seen()}`);
  await app.screenshot('what-it-is-6-nothing-in-the-list');
  const heading = await found('.text-view .heading', '.prose', 'Harbours');
  await app.exec(`arguments[0].scrollIntoView({ block: 'center' })`, heading);
  await sleep(300);
  await app.hover(heading);
  await sleep(400);
  await app.screenshot('what-it-is-7-nothing-in-the-text');

  // In none of the divisions it has no number, but one that it is given.
  check('nor has it a number', (await inText()).at(-1) === 'Harbours: –', (await inText()).at(-1));
  await toSide('.text-view');
  await app.elementMenu('Harbours');
  await remade(app, () => choose('Number', 'With a number'));
  await until('its number', async () => (await inText()).at(-1) === '1 Harbours: –').catch(() => {});
  check('but is given one by its menu', (await inText()).at(-1) === '1 Harbours: –', (await inText()).at(-1));
  await toSide('.pages-view');
  await click(app, await wordAt(app, 'Harbours'));
  await app.screenshot('what-it-is-number-in-a-preface');
  await letGo(app);

  // --- the pages closed ---
  await toSide('.pages-view');
  await app.view('diagram');
  await sleep(700);
  list = await inList();
  check('the pages closed, the rows are their names alone', !list.some((row) => row.includes(':')), list.join(' | '));
  const left = (await inText()).filter((row) => row.includes(':'));
  check('and over the names stands what was said, as before', same(left, ['I Northern waters: Part', 'II Southern waters: Part', 'Western waters: Preface']), left.join(' | '));
  check('the outline has its dots', (await app.count('.outline .dot')) === 3 && !(await inOutline()).some((row) => row.includes(':')));
  await shots('8-pages-closed');

  const errors = (await app.pageErrors()).filter((e) => !/ResizeObserver/.test(JSON.stringify(e)));
  check('nothing went wrong in the page', errors.length === 0, JSON.stringify(errors).slice(0, 500));
} catch (error) {
  await app.screenshot('what-it-is-failed').catch(() => {});
  check(`no failure: ${error.message}`, false);
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
