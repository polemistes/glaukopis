// Levels, and the writer deciding (typesetting anew, step 29; sketches 29 to
// 36, `docs/old/typesetting-anew/levels.md`). A plain document, The Sea, is
// made into an academic book in the window itself: the button Levels opens the
// panel beside the pages, where three levels are added and named Part, Chapter
// and Section (29); Introduction and In the end are set as chapters, from the
// row of the list and from the menu of the element, whose word at the row is
// then green, and Label stands beside Set as (30); the lines of a chapter are
// changed where they stand, Number written Chapter 1 and then I, Number shown,
// From 1 again, and the pages follow (29, 29a, 29b); the other parts, a
// preface and an appendix like a chapter, and a dedication added by Add (31).
// The pages then hold the plan's table of examples, read in the PDF that is
// printed. The number of a chapter stands by itself, by No, each by itself and
// by being dragged off the name, and goes back by Back to the name (29c). The
// number of a page is clicked and said from here on as i, ii, iii, and Page
// numbers… in the menu of an element writes those of an appendix A-1 (32,
// 32a). A box is made to shrink to fit, and a formula not to be made smaller
// to fit (33, 34). The document is saved as a type of one's own with its parts
// checked (36), and a new document of that type has the same levels and
// numbers. Last a poster, as its type gives it: its frames wait, an element is
// dragged into one, and an empty one is deleted (35). Screenshots in
// e2e/output/levels-<sketch>.png.
//
//     node e2e/levels.mjs
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { takenNow, boxWords, broughtIn, click, clickInto, drawn, maps, pointer, says, scroller, stamps, thingsOn, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

// ---- the documents ----

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-levels-'));
const words =
  'the water comes in from the open sea and goes out again twice a day while the boats lie on the sand and wait for it to turn and the people on the islands know the hour of it as they know the bells of the church'.split(
    ' ',
  );
/** Words enough for a paragraph, never the same twice, with none of the names of the elements in them. */
const prose = (count, from) => Array.from({ length: count }, (_, n) => words[(from + n * n * 7 + n * 3) % words.length]).join(' ') + '.';
/** The text of an element: paragraphs, each beginning with a word of its own that the pages can be searched for. */
const text = (mark, count) => Array.from({ length: count }, (_, p) => `${mark}${p} begins, ${prose(90, mark.length + p * 5)}`).join('\n\n');

// The tree of the plan's examples (`levels.md`, *How much is tested*), but the chapter without a name.
const TREE = [
  ['#', 'Before all', 'Fore'],
  ['##', 'Who helped', 'Helped'],
  ['#', 'Introduction', 'Intro'],
  ['##', 'Why', 'Reason'],
  ['#', 'Northern waters', 'North'],
  ['##', 'The tides', 'Tide'],
  ['###', 'High water', 'High'],
  ['#', 'Southern waters', 'South'],
  ['##', 'The shores', 'Shore'],
  ['#', 'In the end', 'End'],
  ['#', 'Winds by name', 'Wind'],
  ['##', 'In the north', 'Northwind'],
];
let sea = '---\ntitle: The Sea\n---\n\n';
for (const [depth, name, mark] of TREE) {
  sea += `${depth} ${name}\n\n${text(mark, 3)}\n\n`;
  // A formula in the tides, for Make smaller to fit.
  if (mark === 'End') sea += '$$a^2 + b^2 = c^2$$\n\n';
  if (mark === 'Tide') sea += '$$\\Delta g = \\frac{2GMr}{d^3} = \\frac{2 \\cdot 6.674 \\cdot 10^{-11} \\cdot 7.35 \\cdot 10^{22} \\cdot 6.37 \\cdot 10^{6}}{(3.84 \\cdot 10^{8})^3}$$\n\n' + `${text('Aftertide', 1)}\n\n`;
}
writeFileSync(join(desk, 'sea.md'), sea);
// A second book, given the type that the first is saved as.
let lakes = '---\ntitle: The Lakes\n---\n\n';
for (const [depth, name, mark] of [
  ['#', 'Mountain lakes', 'Mountain'],
  ['##', 'The cold ones', 'Cold'],
  ['###', 'Under the ice', 'Ice'],
  ['##', 'The deep ones', 'Deep'],
  ['#', 'Lowland lakes', 'Lowland'],
  ['##', 'The shallow ones', 'Shallow'],
])
  lakes += `${depth} ${name}\n\n${text(mark, 2)}\n\n`;
writeFileSync(join(desk, 'lakes.md'), lakes);
const waves =
  '---\ntitle: Waves\n---\n\n# An evening of songs\n\nFrom the sea, sung by the choir of the harbour.\n\n# Sunday 21 June\n\nAt eight in the evening.\n\n# The Old Boathouse\n\nBy the quay, under the lighthouse.\n\n# Tickets\n\nAt the door, or from the shop by the church.\n';
writeFileSync(join(desk, 'waves.md'), waves);
// An image of this computer, for the frame of the poster.
const photograph = join(desk, 'Harbour.jpg');
copyFileSync(join(import.meta.dirname, 'fixtures', 'photograph.jpg'), photograph);

const TYPE = 'Books of the sea';

const app = await App.launch({ width: 1440, height: 900, panel: true });

// ---- what everything shares ----

const hook = (call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const P = app.panel.at;
const L = '[data-levels-panel]';

/** Does something, and waits for the pages to follow where they change. Much that is said of a level changes none, as its name, so it is not waited for long. */
const follows = async (does, ms = 5000) => {
  const were = await stamps(app);
  await does();
  await until('the pages to follow', async () => (await stamps(app)) !== were, ms).catch(() => {});
  await drawn(app);
  await sleep(300);
};
/** The pages made in the side, by their design. */
const design = (changes) => follows(() => hook('design(arguments[0])', changes));
/** Chooses in the menus that are open, the latest first, by the whole of what an entry says; a submenu where one is named. What is not in a menu is looked for under More…. */
const menuItem = async (...path) => {
  for (const words of path) {
    await app.waitFor('.menu [role^="menuitem"]');
    const find = `const item = [...document.querySelectorAll('.menu')].reverse().flatMap((m) => [...m.querySelectorAll('[role^="menuitem"]')])
         .find((i) => i.offsetParent !== null && (i.querySelector('.label > .truncate') ?? i).textContent.replace(/\\s+/g, ' ').trim() === arguments[0]);
       if (!item) return false;
       item.click();
       return true;`;
    let done = await app.exec(find, words);
    if (!done && (await app.exec(find, 'More…'))) {
      await sleep(250);
      done = await app.exec(find, words);
    }
    if (!done) throw new Error(`no ${words} in the menu`);
    await sleep(250);
  }
};
/** What the menu that is open last offers, each entry by its words. */
const menuWords = () =>
  app.exec(
    `const m = [...document.querySelectorAll('.menu')].at(-1);
     return m ? [...m.querySelectorAll('[role^="menuitem"]')].map((i) => (i.querySelector('.label > .truncate') ?? i).textContent.trim()) : [];`,
  );
const shut = async () => {
  for (let n = 0; n < 3 && (await app.exists('.menu')); n++) await app.press('Escape');
  await sleep(150);
};

// ---- the list ----

/** The row of an element in the list, by its name. */
const rowOf = (name) =>
  app.exec(`return [...document.querySelectorAll('.list .row.element')].find((r) => r.querySelector('.name')?.textContent.trim() === arguments[0]) ?? null`, name);
/** Unfolds the document and every element in the list, so that all stand there. */
const unfoldAll = async () => {
  for (let n = 0; n < 12; n++) {
    const folded = await app.exec(
      `return document.querySelector('.list .row.project[data-current]:not([data-row-open]) .fold, .list .row.element[data-row-holds]:not([data-row-open]) .fold') ?? null`,
    );
    if (!folded) break;
    await app.click(folded);
    await sleep(300);
  }
};
/** What each row says its element is, by its name: the word, and whether the writer set it so. */
const rowsSay = () =>
  app.exec(
    `return Object.fromEntries([...document.querySelectorAll('.list .row.element')].map((r) => {
       const is = r.querySelector('[data-what-it-is]');
       return [r.querySelector('.name')?.textContent.trim(), { word: is?.dataset.whatItIs ?? '', is: is?.dataset.is ?? '', byHand: !!is?.hasAttribute('data-set-by-hand') }];
     }))`,
  );
/** The id of the element a row is of. */
const idOf = async (name) => app.exec(`return arguments[0]?.dataset.element ?? null`, await rowOf(name));
/** Opens the menu of a row, as a right press on it does. */
const rowMenu = async (name) => {
  const row = await until(`the row of ${name}`, () => rowOf(name));
  await app.rightClick(row);
  await app.waitFor('.menu');
  await sleep(200);
};

// ---- the panel of levels ----

const levelIds = () => app.exec(`return [...document.querySelectorAll('${L} [data-level]')].map((e) => e.dataset.level)`);
/** What each level or other part says in its row: its place, what it is called and its example or count, by its id. */
const panelRows = () =>
  app.exec(
    `return [...document.querySelectorAll('${L} [data-level], ${L} [data-other]')].map((e) => ({
       id: e.dataset.level ?? e.dataset.other, level: !!e.dataset.level,
       place: e.querySelector('.place')?.textContent.trim() ?? '', called: e.querySelector('.called')?.textContent.trim() ?? '',
       aside: e.querySelector('.aside')?.textContent.trim() ?? '', add: !!e.querySelector('[data-other-add]') }))`,
  );
const openPanel = async () => {
  if (!(await app.exists(L))) await app.click('[data-pages-levels="off"]');
  await app.waitFor(L, 8000);
  await sleep(300);
};
/** Opens the lines of a level or an other part, where they are not open. */
const openLines = async (id) => {
  if (await app.exists(`${L} [data-lines="${id}"]`)) return;
  await openPanel();
  if (!(await app.exists(`${L} [data-level="${id}"]`)) && !(await app.exists(`${L} [data-other]`))) {
    await app.click(`${L} [data-others]`);
    await app.waitFor(`${L} [data-other]`);
  }
  await app.click(`${L} [data-level="${id}"] .head, ${L} [data-other="${id}"] .head`);
  await app.waitFor(`${L} [data-lines="${id}"]`);
  await sleep(150);
};
const line = (id, name) => `${L} [data-lines="${id}"] [data-line="${name}"]`;
/** Writes a line that is written, Called or Number: as a hand writes it and presses Enter. */
const writeLine = async (id, name, value) => {
  await openLines(id);
  await follows(() =>
    app.exec(
      `const f = document.querySelector(arguments[0] + ' input');
       f.focus(); f.value = arguments[1];
       f.dispatchEvent(new Event('input', { bubbles: true }));
       f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
       f.blur();`,
      line(id, name),
      value,
    ),
  );
};
/** Chooses in a line that is chosen, by the value of the choice. */
const chooseLine = async (id, name, value) => {
  await openLines(id);
  await follows(() =>
    app.exec(
      `const s = document.querySelector(arguments[0] + ' select');
       if (![...s.options].some((o) => o.value === arguments[1])) throw new Error('no ' + arguments[1] + ' in ' + arguments[0]);
       s.value = arguments[1]; s.dispatchEvent(new Event('change', { bubbles: true }));`,
      line(id, name),
      value,
    ),
  );
};
/** The choices of a line, each by its words; and the one chosen. */
const choicesOf = async (id, name) => {
  await openLines(id);
  return app.exec(
    `const s = document.querySelector(arguments[0] + ' select');
     return s ? { all: [...s.options].map((o) => o.textContent.trim()), now: s.selectedOptions[0]?.textContent.trim() ?? '' } : null;`,
    line(id, name),
  );
};
/** Adds a level last, and names it: its id. */
const addLevel = async (called) => {
  const were = await levelIds();
  await follows(() => app.click(`${L} [data-level-add]`));
  const id = await until('the new level', async () => (await levelIds()).find((one) => !were.includes(one)) ?? null);
  await openLines(id);
  await writeLine(id, 'called', called);
  await until(`the level to be called ${called}`, async () => (await panelRows()).find((row) => row.id === id)?.called === called, 5000).catch(() => {});
  return id;
};

// ---- the pages ----

/** All that is printed, as one text: the words of the pages of the PDF, in the order they are read. */
const printed = async () => (await app.printed()).replace(/\s+/g, ' ');
/** Whether a name is printed with that number before it (`2 The tides`, `Part I Northern waters`); with none, where none is given. */
const numberedSo = (all, name, number) =>
  number
    ? new RegExp(`(^|\\s)${number.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} ${name}(\\s|$)`).test(all)
    : all.includes(name) && !new RegExp(`(^|\\s)([0-9]+(\\.[0-9]+)*|[IVXLC]+|[A-Z](\\.[0-9]+)*) ${name}(\\s|$)`).test(all);
/** Where a point of a page, in points, stands in the window; the page brought into view first. */
const onScreen = async (page, x, y) => {
  let last = null;
  for (let turn = 0; turn < 80; turn++) {
    const at = await app.exec(
      `const s = ${scroller}; const p = s.querySelector('[data-page="' + arguments[0] + '"]');
       if (!p) { s.scrollTop += s.clientHeight * 0.8; return null; }
       const view = s.getBoundingClientRect(); let b = p.getBoundingClientRect();
       const k = b.width / arguments[3];
       const y = b.top + arguments[2] * k;
       if (y < view.top + 120 || y > view.bottom - 80) { s.scrollTop += y - view.top - view.height / 2; return null; }
       return { x: Math.round(b.left + arguments[1] * k), y: Math.round(y) };`,
      page,
      x,
      y,
      (await hook('sizes()'))[page - 1][0],
    );
    // Where it stands once the scrolling has come to rest and the pages are drawn.
    if (at && last && Math.abs(at.y - last.y) < 1 && Math.abs(at.x - last.x) < 1) return at;
    last = at;
    if (at) await drawn(app);
    await sleep(150);
  }
  throw new Error(`page ${page} never came into view`);
};
/** The first box on the pages that something says of it, with its page. */
const boxWhere = async (test) => {
  const all = await maps(app);
  for (const [n, map] of all.entries()) {
    const box = map?.boxes.find(test);
    if (box) return { ...box, page: n + 1 };
  }
  return null;
};
/** Takes a box by a click in it, and the box itself where the click took something in it. */
const takeBox = async (page, box) => {
  await click(app, await onScreen(page, box.x + box.width / 2, box.y + Math.min(box.height / 2, 30)));
  await until('what is there to be taken', () => takenNow(app));
  if ((await takenNow(app)).is !== 'box') {
    await app.panel.step('box');
    await until('the box to be taken', async () => (await takenNow(app))?.is === 'box');
  }
  await sleep(200);
  return takenNow(app);
};
/** What is brought in is an element with all of it under it: that is entered and typeset by itself, and its pages shown. */
const asDocument = async (name) => {
  await app.openMap(name);
  await app.typesetHere();
  await app.view('pages');
  await drawn(app);
  await sleep(500);
};
const letGo = async () => {
  await app.press('Escape');
  // Of a text it goes first to the box that it stands in.
  await sleep(200);
  if (await takenNow(app)) await app.press('Escape');
  await until('nothing to be taken', async () => !(await takenNow(app))).catch(() => {});
  await sleep(200);
};

try {
  await app.installErrorHook();
  // The document is named otherwise than the element the file comes as, which is typeset by itself.
  await broughtIn(app, 'Book of the sea', join(desk, 'sea.md'));
  await asDocument('The Sea');
  await unfoldAll();

  // ==== 29: the button Levels, and levels added to a plain document ====
  check('the bar of the pages has Levels', await app.exists('[data-pages-levels="off"]'));
  await openPanel();
  check('Levels opens the panel beside the pages', await app.exists(`${L}`) && (await app.exists('[data-pages-levels="on"]')));
  check('a plain document has no levels', (await levelIds()).length === 0);
  const part = await addLevel('Part');
  const chapter = await addLevel('Chapter');
  const section = await addLevel('Section');
  let rows = await panelRows();
  const levelsNamed = rows.filter((row) => row.level).map((row) => `${row.place} ${row.called}`);
  check('three levels are added and named, each in its place', levelsNamed.join(' | ') === '1 Part | 2 Chapter | 3 Section', levelsNamed.join(' | '));
  check('their ids are made up, and none of them is a word', [part, chapter, section].every((id) => id && !['part', 'chapter', 'section'].includes(id)), [part, chapter, section].join(' '));
  await sleep(800);
  let said = await rowsSay();
  check(
    'every element is the level as deep as it stands',
    said['Northern waters']?.word === 'Part' && said['The tides']?.word === 'Chapter' && said['High water']?.word === 'Section' && said['Introduction']?.word === 'Part',
    JSON.stringify(said),
  );
  check('and none of them was set so by hand', Object.values(said).every((one) => !one.byHand));
  await app.screenshot('levels-29-added');

  // ==== 30: Set as, from the row and from the menu of the element ====
  await rowMenu('Introduction');
  const offered = await menuWords();
  check('the menu of a row has As it stands, the levels by what they are called, and the other parts', ['As it stands', 'Part', 'Chapter', 'Section'].every((w) => offered.includes(w)) && offered.includes('A part of your own…'), offered.join(' | '));
  check('As it stands says what it is by its place', (await app.exec(`return [...document.querySelectorAll('.menu [role^="menuitem"]')].find((i) => i.textContent.includes('As it stands'))?.querySelector('[data-aside]')?.textContent.trim() ?? ''`)) === 'Part');
  await follows(() => menuItem('Chapter'));
  said = await rowsSay();
  check('Introduction is set as a chapter, and its row says so in green', said['Introduction']?.word === 'Chapter' && said['Introduction'].byHand && said['Introduction'].is === chapter, JSON.stringify(said['Introduction']));
  check('what stands under it is a section', said['Why']?.word === 'Section' && !said['Why'].byHand, JSON.stringify(said['Why']));
  // From the menu of the element, in the text: Set as and Label, each a menu of its own.
  await app.view('text');
  await app.waitFor('.text-view .section .heading', 8000);
  await app.elementMenu('In the end');
  const ofElement = await menuWords();
  check('the menu of an element has Set as and Label beside it', ofElement.includes('Set as') && ofElement.includes('Label'), ofElement.join(' | '));
  await menuItem('Set as');
  await app.screenshot('levels-30');
  await menuItem('Chapter');
  await shut();
  await app.view('pages');
  await drawn(app);
  await unfoldAll();
  // The others by the word at the row, which is the same menu.
  for (const [name, as] of [
    ['Before all', 'Preface'],
    ['Winds by name', 'Appendix'],
  ]) {
    await app.click(await app.exec(`return arguments[0].querySelector('[data-what-it-is]')`, await until(`the row of ${name}`, () => rowOf(name))));
    await app.waitFor('.menu');
    await follows(() => menuItem(as));
    await shut();
  }
  said = await rowsSay();
  check(
    'In the end is a chapter, Before all a preface and Winds by name an appendix, each set by hand',
    said['In the end']?.word === 'Chapter' && said['Before all']?.word === 'Preface' && said['Winds by name']?.word === 'Appendix' && ['In the end', 'Before all', 'Winds by name'].every((name) => said[name]?.byHand),
    JSON.stringify(said),
  );
  await app.screenshot('levels-30-rows');

  // ==== 31: the other parts ====
  // Said before the chapters are numbered: what stands in a preface that is like no level is counted as a chapter.
  await openPanel();
  await app.click(`${L} [data-others]`);
  await app.waitFor(`${L} [data-other]`);
  rows = await panelRows();
  const others = rows.filter((row) => !row.level);
  check('under the levels stand the other parts, with how many the document has', others.find((row) => row.id === 'preface')?.aside === '1' && others.find((row) => row.id === 'appendix')?.aside === '1', JSON.stringify(others.filter((row) => row.aside)));
  check('and Add where it has none', others.find((row) => row.id === 'dedication')?.add === true, JSON.stringify(others.find((row) => row.id === 'dedication')));
  await openLines('appendix');
  const otherLines = await app.exec(`return [...document.querySelectorAll('${L} [data-lines="appendix"] [data-line]')].map((e) => e.dataset.line)`);
  check('an other part has the lines of a level, Like first and no From 1 again', otherLines[0] === 'like' && !otherLines.includes('again') && otherLines.includes('numbered'), otherLines.join(' '));
  check('Like offers the levels', (await choicesOf('appendix', 'like'))?.all.join(' | ') === 'No level | Part | Chapter | Section', JSON.stringify(await choicesOf('appendix', 'like')));
  await chooseLine('preface', 'like', chapter);
  await chooseLine('preface', 'numbered', 'never');
  await chooseLine('appendix', 'like', chapter);
  await chooseLine('appendix', 'numbered', 'always');
  await writeLine('appendix', 'number', 'A');
  await app.exec(`document.querySelector('${L} [data-other="appendix"]').scrollIntoView({ block: 'center' })`);
  await app.screenshot('levels-31');
  await follows(() => app.click(`${L} [data-other-add="dedication"]`));
  await sleep(800);
  await unfoldAll();
  said = await rowsSay();
  const dedication = Object.entries(said).find(([, one]) => one.is === 'dedication');
  check('Add gives the document a dedication, set as one', !!dedication && dedication[1].word === 'Dedication', JSON.stringify(Object.entries(said).filter(([, one]) => one.byHand)));
  check('and the panel says it has one', (await panelRows()).find((row) => row.id === 'dedication')?.aside === '1');

  // ==== 29 and 29a: the lines of a chapter, and the pages following ====
  await openPanel();
  await openLines(chapter);
  const shownLines = await app.exec(`return [...document.querySelectorAll('${L} [data-lines="${chapter}"] [data-line]')].map((e) => e.dataset.line)`);
  check(
    'a level has its lines, in their order',
    shownLines.join(' ') === 'called begins page number numbered again named together after room contents look',
    shownLines.join(' '),
  );
  await chooseLine(chapter, 'numbered', 'always');
  await writeLine(chapter, 'number', 'Chapter 1');
  rows = await panelRows();
  check('the row of the level has an example of its number', rows.find((row) => row.id === chapter)?.aside === 'Chapter 1', JSON.stringify(rows.find((row) => row.id === chapter)));
  await app.screenshot('levels-29');
  let all = await printed();
  check('the chapters are printed with their numbers as written', numberedSo(all, 'Introduction', 'Chapter 1') && numberedSo(all, 'The tides', 'Chapter 2'), all.slice(0, 400));
  await writeLine(chapter, 'number', 'I');
  await app.screenshot('levels-29a');
  all = await printed();
  check('written I, the tides are II', numberedSo(all, 'The tides', 'II') && numberedSo(all, 'Introduction', 'I'), all.slice(0, 400));

  // ==== 29b: what the lines can be ====
  const begins = await choicesOf(chapter, 'begins');
  check('Begins: where it comes, a new page, a right-hand or a left-hand page', begins?.all.join(' | ') === 'Continuous | On a new page | On a right-hand page | On a left-hand page', begins?.all.join(' | '));
  const numbered = await choicesOf(chapter, 'numbered');
  check('Number shown: always, where there is a name, where there is none, never', numbered?.all.join(' | ') === 'Always | Where there is a name | Where there is no name | Never' && numbered.now === 'Always', JSON.stringify(numbered));
  const again = await choicesOf(chapter, 'again');
  check('From 1 again: never, or in each of a level over it, by its name', again?.all.join(' | ') === 'Never | In each Part', again?.all.join(' | '));
  const together = await choicesOf(chapter, 'together');
  check('Set together: before, over, under the name, or each by itself', together?.all.join(' | ') === 'Number before the name | Number over the name | Number under the name | Separately', together?.all.join(' | '));
  const after = await choicesOf(chapter, 'after');
  check('After the heading: the text goes on, or a new page', after?.all.join(' | ') === 'Continue | New page', after?.all.join(' | '));
  // Its button is seen where the pointer is over the row; pressed all the same.
  await app.exec(`document.querySelector('${L} [data-level-menu="${chapter}"]').click()`);
  await app.waitFor('.menu');
  const levelMenu = await menuWords();
  check('the menu of a level: a level over or under it, Rename, Take this level away, as it was in the type', ['Add level', 'Rename', 'Delete level', 'Reset to document type'].every((w) => levelMenu.includes(w)), levelMenu.join(' | '));
  await menuItem('Add level');
  await app.screenshot('levels-29b');
  await shut();
  // The plan's levels: Part (`Part I`, on a right-hand page), Chapter (`1`), Section (`1.1`, in each Chapter).
  await openLines(part);
  await chooseLine(part, 'numbered', 'always');
  await writeLine(part, 'number', 'Part I');
  await chooseLine(part, 'begins', 'right');
  await openLines(section);
  await chooseLine(section, 'numbered', 'always');
  await writeLine(section, 'number', '1.1');
  await chooseLine(section, 'again', chapter);
  check('a section is counted from 1 again in each chapter, by its name', (await choicesOf(section, 'again'))?.now === 'In each Chapter', JSON.stringify(await choicesOf(section, 'again')));
  await openLines(chapter);
  await writeLine(chapter, 'number', '1');

  // ---- the plan's table of examples, as the pages print it ----
  const table = [
    ['Before all', 'Preface', ''],
    ['Who helped', 'Section', ''],
    ['Introduction', 'Chapter', '1'],
    ['Why', 'Section', '1.1'],
    ['Northern waters', 'Part', 'Part I'],
    ['The tides', 'Chapter', '2'],
    ['High water', 'Section', '2.1'],
    ['Southern waters', 'Part', 'Part II'],
    ['The shores', 'Chapter', '3'],
    ['In the end', 'Chapter', '4'],
    ['Winds by name', 'Appendix', 'A'],
    ['In the north', 'Section', 'A.1'],
  ];
  said = await rowsSay();
  all = await printed();
  for (const [name, is, number] of table) {
    check(`${name} is ${is}, ${number || 'with no number'}`, said[name]?.word === is && numberedSo(all, name, number), `${said[name]?.word}: ${all.slice(Math.max(0, all.indexOf(name) - 20), all.indexOf(name) + name.length)}`);
  }
  // Chapters counted from 1 again in each part: those in none are counted through them.
  await openLines(chapter);
  await chooseLine(chapter, 'again', part);
  all = await printed();
  check(
    'from 1 again in each part, the tides and the shores are 1, and In the end 2 after the introduction',
    numberedSo(all, 'The tides', '1') && numberedSo(all, 'The shores', '1') && numberedSo(all, 'In the end', '2') && numberedSo(all, 'High water', '1.1'),
    all.slice(0, 600),
  );
  await chooseLine(chapter, 'again', '');

  // ==== 29c: the number and the name, each by itself ====
  const numberBox = () => boxWhere((box) => box.carries === 'number' && box.things[0]?.place.steps?.[0] === 'number');
  await openLines(chapter);
  await chooseLine(chapter, 'together', 'apart');
  let apart = await until('the number of a chapter in a box of its own', numberBox, 20000).catch(() => null);
  if (apart) await onScreen(apart.page, apart.x, apart.y);
  await app.screenshot('levels-29c');
  check('No, each by itself gives the number of a chapter a box of its own on its page', !!apart, JSON.stringify(apart && { page: apart.page, name: apart.name }));
  if (apart) {
    const b = await takeBox(apart.page, apart);
    check('taken, the number has Back to the name', await app.panel.can('toName'), says(b));
    await follows(() => app.panel.do('toName'));
    await letGo();
    check('Back to the name sets them together again', !(await numberBox()) && (await choicesOf(chapter, 'together'))?.now !== 'Separately', (await choicesOf(chapter, 'together'))?.now);
  }
  // Dragged off the name on the pages.
  await clickInto(app, await wordAt(app, 'tides'));
  await until('the name to be taken', () => takenNow(app));
  const handle = await until('the number to be dragged off', () =>
    app.exec(`const h = document.querySelector('.pages-view [data-number-off]'); if (!h) return null; const r = h.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`),
  ).catch(() => null);
  check('the name of a chapter that is taken has its number to drag off', !!handle);
  if (handle) {
    // Up from a name that stands low in the window, else down.
    const way = handle.y > 500 ? -20 : 20;
    await follows(async () => {
      await pointer(app, [
        { type: 'pointerMove', origin: 'viewport', x: handle.x, y: handle.y },
        { type: 'pointerDown', button: 0 },
        { type: 'pause', duration: 80 },
        ...Array.from({ length: 8 }, (_, n) => ({ type: 'pointerMove', origin: 'viewport', x: handle.x + 15 * (n + 1), y: handle.y + way * (n + 1), duration: 40 })),
        { type: 'pause', duration: 120 },
        { type: 'pointerUp', button: 0 },
      ]);
      await app.cmd('DELETE', '/actions');
    });
    apart = await until('the number in a box of its own', numberBox, 20000).catch(() => null);
    if (apart) await onScreen(apart.page, apart.x, apart.y);
    await app.screenshot('levels-29c-dragged');
    check('dragged off the name, the number stands in a box of its own', !!apart);
    if (apart) {
      await takeBox(apart.page, apart);
      await follows(() => app.panel.do('toName'));
      await letGo();
      check('and goes back to the name', !(await numberBox()));
    }
  }
  await letGo();

  // ==== 32: the number of a page, said where it is ====
  // The plain type prints no numbers of pages: a box for them is given, as the design of a type gives it.
  await design({ 'pages/text/boxes/number': { ...(await boxWords(app, '{page}', 'Page number')), foot: -40, style: { align: 'middle' } } });
  const pageNumber = await until('the number of a page', async () => {
    const all = await maps(app);
    // The box that prints the number of the page, by its name; a page after those that 29c laid out.
    const pageNumberOf = (map) => map?.boxes.find((box) => box.name === 'number' && box.carries === 'element');
    const at = all.findIndex((map, n) => n >= 4 && pageNumberOf(map));
    return at < 0 ? null : { page: at + 1, box: pageNumberOf(all[at]) };
  }, 20000).catch(() => null);
  check('the pages have numbers', !!pageNumber);
  if (pageNumber) {
    let b = await takeBox(pageNumber.page, pageNumber.box);
    check('the number of a page clicked has it in the panel: shown, counted, this page is, how it is written, where it holds', (await app.exists(`${P} [data-page-numbers]`)) && (await app.exec(`return document.querySelector('${P} [data-numbers-shown]').checked`)), says(b));
    await app.click(`${P} [data-numbers-holds]`);
    await app.waitFor('.menu');
    const holds = await menuWords();
    check('it holds on this page alone, from here on, in an element, in every one of a level, or on all pages', ['This page', 'From here on', 'All pages'].every((w) => holds.includes(w)) && holds.some((w) => /^Every /.test(w)), holds.join(' | '));
    await menuItem('From here on');
    await follows(() =>
      app.exec(`const s = document.querySelector('${P} [data-numbers-written] select'); s.value = 'i'; s.dispatchEvent(new Event('change', { bubbles: true }));`),
    );
    await app.screenshot('levels-32');
    const labels = await hook('labels()');
    const from = pageNumber.page - 1;
    check(
      'from here on the pages are numbered i, ii, iii, and those before as they were',
      labels.slice(from).every((label) => /^[ivxlc]+$/.test(label)) && labels.slice(0, from).every((label) => !/^[ivxlc]+$/.test(label)),
      labels.join(' '),
    );
    await follows(() => app.click(`${P} [data-numbers-let-go]`));
    // Not shown, its box is there with nothing in it, and is where the number is shown again.
    const theBox = async () => (await maps(app, [pageNumber.page]))[0].boxes.find((box) => box.name === 'number');
    const dashed = () => app.exists(`[data-page="${pageNumber.page}"] [data-bare="number"]`);
    await follows(() => app.click(`${P} [data-numbers-shown]`));
    await letGo();
    const empty = await theBox();
    check('a number that is not shown leaves its box there, dashed', !!empty && !empty.things.length && (await dashed()), JSON.stringify(empty?.things));
    await app.screenshot('levels-32-not-shown');
    await takeBox(pageNumber.page, empty);
    await follows(() => app.click(`${P} [data-numbers-shown]`));
    check('where it is shown again', !!(await theBox())?.things.length && !(await dashed()));
    await follows(() => app.click(`${P} [data-numbers-let-go]`));
    await letGo();
    check('let go of, they are as they were', (await hook('labels()')).every((label) => !/^[ivxlc]+$/.test(label)), (await hook('labels()')).join(' '));
  }

  // ==== 32a: Page numbers… from the menu of an element ====
  await rowMenu('Winds by name');
  await menuItem('Page numbers…');
  await app.waitFor('[data-page-numbers-of]', 5000);
  // It has them as they are on the page where the element begins, though nothing is said of them there.
  const itsPage = (await thingsOn(app)).find((thing) => thing.style.startsWith('heading') && thing.words.endsWith('Winds by name'))?.page;
  const has = await until('the numbers of its first page', async () => {
    const all = await app.exec(`return ['from', 'written'].map((of) => document.querySelector('[data-page-numbers-of] [data-numbers-' + of + ']').value).concat(['shown', 'counted'].map((of) => document.querySelector('[data-page-numbers-of] [data-numbers-' + of + ']').getAttribute('aria-checked')))`);
    return all[0] ? all : null;
  }).catch(() => []);
  check('Page numbers… shows how the numbers are where the element begins', has.join() === `${(await hook('labels()'))[itsPage - 1]},1,true,true`, `${has.join()} on ${itsPage}`);
  const setNumbers = (selector, value) =>
    follows(() =>
      app.exec(
        `const f = document.querySelector('[data-page-numbers-of] ' + arguments[0]); f.value = arguments[1]; f.dispatchEvent(new Event('change', { bubbles: true }));`,
        selector,
        value,
      ),
    );
  await setNumbers('input[data-numbers-from]', '1');
  await setNumbers('input[data-numbers-written]', 'A-1');
  await sleep(500);
  const listed = await app.exec(`return [...document.querySelectorAll('[data-page-numbers-of] [data-numbers-place]')].map((e) => e.textContent.replace(/\\s+/g, ' ').trim())`);
  await app.screenshot('levels-32a');
  check('under it stands every place where something is said of page numbers', listed.some((one) => one.startsWith('Winds by name') && one.includes('A-1')), listed.join(' | '));
  const winds = (await thingsOn(app)).find((thing) => thing.style.startsWith('heading') && thing.words.endsWith('Winds by name'));
  const labels = await hook('labels()');
  check('the pages of the appendix are A-1, A-2', !!winds && labels[winds.page - 1] === 'A-1', `${winds?.page}: ${labels.join(' ')}`);
  await app.press('Escape');
  await sleep(300);

  // ==== 33: everything in a box made smaller to fit ====
  await click(app, await wordAt(app, 'Tide1'));
  await until('the box to be taken', async () => (await takenNow(app))?.is === 'box');
  const shrinks = await app.exists(app.panel.setting('shrink'));
  check('a box has Shrink to fit', shrinks, says(await takenNow(app)));
  if (shrinks) {
    const was = await app.panel.value('shrink');
    await follows(() => app.panel.less('shrink'));
    const b = await takenNow(app, 'shrink');
    await app.screenshot('levels-33');
    check('made to shrink, it says how far', b?.value !== was && /%/.test(b?.value ?? ''), `${was} → ${says(b)}`);
    if (b?.said) await follows(() => app.panel.reset('shrink'));
  }
  await letGo();

  // ==== 34: a formula alone made smaller to fit ====
  // One that stands on its page: what has no room in its box stands past it, and is not printed.
  const sizes = await hook('sizes()');
  const formulas = (await thingsOn(app)).filter((thing) => thing.kind === 'formula');
  const formula = formulas.find((thing) => thing.y >= 0 && thing.y + thing.height <= sizes[thing.page - 1][1]);
  check('a formula stands on its page', !!formula, JSON.stringify(formulas.map(({ page, box, y, height }) => ({ page, box, y, height }))));
  if (formula) {
    await clickInto(app, await onScreen(formula.page, formula.x + formula.width / 2, formula.y + formula.height / 2));
    await until('the formula to be taken', () => app.exists(app.panel.setting('fits')), 8000).catch(() => {});
    const fits = await app.exists(app.panel.setting('fits'));
    check('a formula has Make smaller to fit', fits, `${says(await takenNow(app))}; the formula ${JSON.stringify({ page: formula.page, box: formula.box, x: formula.x, y: formula.y, width: formula.width, height: formula.height })}`);
    if (fits) {
      const on = () => app.panel.value('fits');
      check('it is on from the start', (await on()) === 'On', String(await on()));
      const holds = await app.panel.places();
      check('it holds here alone, in its element, or for all equations', holds.includes('All equations') && holds.some((w) => /^In \S/.test(w)), holds.join(' | '));
      await app.panel.applies('All equations');
      await follows(() => app.panel.turn('fits'));
      await app.screenshot('levels-34');
      check('turned off, it is off', (await on()) === 'Off', String(await on()));
      await follows(() => app.panel.turn('fits'));
    }
  }
  await letGo();

  // ==== 36: saved as a type of one's own, with its parts ====
  await app.openChooser();
  await app.click('dialog[open] [data-save-type]');
  await app.waitFor('[data-type-naming] input');
  await app.exec(`document.querySelector('[data-type-naming] input').select()`);
  await app.keys(TYPE);
  await sleep(200);
  const levelsSaid = await app.exec(`return document.querySelector('[data-type-levels] p')?.textContent.trim() ?? ''`);
  check('the dialog lists the levels', levelsSaid === 'Part, Chapter, Section', levelsSaid);
  const partsSaid = await app.exec(`return Object.fromEntries([...document.querySelectorAll('[data-type-part]')].map((e) => [e.dataset.typePart, e.querySelector('input').checked]))`);
  check('and the parts the document has, checked', partsSaid.preface && partsSaid.appendix && partsSaid.dedication, JSON.stringify(partsSaid));
  await app.screenshot('levels-36');
  await app.click('[data-type-save]');
  await app.waitGone('[data-type-naming]', 15000);
  await until('the type to be chosen', () => app.exec(`return document.querySelector('dialog[open] .chooser .template.chosen .name')?.textContent.trim() === arguments[0]`, TYPE), 10000).catch(() => {});
  check('saved, it is the type of the document', (await app.exec(`return document.querySelector('dialog[open] .chooser .template.chosen .name')?.textContent.trim() ?? ''`)) === TYPE);
  await app.closeChooser();

  // ---- a new document of that type has the same ----
  // The document is named otherwise than the element the file comes as, which is typeset by itself.
  await broughtIn(app, 'Book of the lakes', join(desk, 'lakes.md'));
  await asDocument('The Lakes');
  check('a new document is given the type', await app.chooseWhat(TYPE));
  await drawn(app);
  await openPanel();
  rows = await panelRows();
  const again2 = rows.filter((row) => row.level).map((row) => `${row.called} ${row.aside}`);
  check('it has the same levels, with their numbers', again2.join(' | ') === 'Part Part I | Chapter 1 | Section 1.1', again2.join(' | '));
  await app.screenshot('levels-36-new-document');
  all = await printed();
  check(
    'and its pages number them the same',
    numberedSo(all, 'Mountain lakes', 'Part I') && numberedSo(all, 'The cold ones', '1') && numberedSo(all, 'Under the ice', '1.1') && numberedSo(all, 'The shallow ones', '3'),
    all.slice(0, 500),
  );
  await app.click(`${L} [data-levels-close]`);

  // ==== 35: a poster, as the type gives it ====
  // The document is named otherwise than the element the file comes as, which is typeset by itself.
  await broughtIn(app, 'Poster of the evening', join(desk, 'waves.md'));
  await asDocument('Waves');
  check('a document is made a poster', await app.chooseWhat('Poster'));
  await drawn(app);
  await unfoldAll();
  const frames = () => app.exec(`return [...document.querySelectorAll('.pages-view [data-waiting]')].map((e) => ({ name: e.dataset.waiting, waits: e.dataset.waits }))`);
  let waiting = await until('the frames that wait', async () => ((await frames()).length ? frames() : null), 15000).catch(() => []);
  check('its boxes wait, one for an image and some for an element', waiting.some((f) => f.waits === 'image') && waiting.filter((f) => f.waits === 'element').length >= 2, JSON.stringify(waiting));
  await app.screenshot('levels-35');
  // An image dragged in from the desktop onto the frame that waits for one, as the desktop drops it.
  const forImage = waiting.find((f) => f.waits === 'image');
  if (forImage) {
    const on = await app.exec(`const r = document.querySelector('.pages-view [data-waiting="${forImage.name}"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + Math.min(r.height / 2, 200)) };`);
    // As Tauri tells the page of it, in the units of the window.
    await follows(() =>
      app.execAsync(
        `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
         const position = { x: arguments[1], y: arguments[2] };
         await emit('tauri://drag-enter', { paths: arguments[0], position });
         await emit('tauri://drag-over', { position });
         await emit('tauri://drag-drop', { paths: arguments[0], position });`,
        [photograph],
        on.x,
        on.y,
      ),
    );
    const box = (await maps(app, [1]))[0]?.boxes.find((one) => one.name === forImage.name);
    check('an image dragged in from the desktop onto its frame fills it', !!box && !(await frames()).some((f) => f.name === forImage.name), JSON.stringify(box && { carries: box.carries, waits: box.waits }));
    await app.screenshot('levels-35-image');
  }
  const frame = waiting.find((f) => f.waits === 'element');
  if (frame) {
    const sunday = await idOf('Sunday 21 June');
    // A box takes an element that is in no other text on the pages.
    await follows(() => app.exec('window.__glaukopisPages.notPrinted(arguments[0])', [sunday]));
    const middleOf = (element) =>
      app.exec(`arguments[0].scrollIntoView({ block: 'nearest' }); const r = arguments[0].getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`, element);
    const from = await middleOf(await rowOf('Sunday 21 June'));
    const to = await middleOf(await app.exec(`return document.querySelector('.pages-view [data-waiting="${frame.name}"]')`));
    // Dragged as a hand drags it, the picture taken while it is over the frame.
    await follows(async () => {
      await pointer(app, [
        { type: 'pointerMove', origin: 'viewport', x: from.x, y: from.y },
        { type: 'pointerDown', button: 0 },
        { type: 'pause', duration: 60 },
        { type: 'pointerMove', origin: 'viewport', x: from.x + 4, y: from.y + 9, duration: 40 },
        ...Array.from({ length: 8 }, (_, i) => ({
          type: 'pointerMove',
          origin: 'viewport',
          x: Math.round(from.x + ((to.x - from.x) * (i + 1)) / 8),
          y: Math.round(from.y + ((to.y - from.y) * (i + 1)) / 8),
          duration: 40,
        })),
        { type: 'pause', duration: 300 },
      ]);
      await app.screenshot('levels-35-dragged');
      await pointer(app, [{ type: 'pointerUp', button: 0 }]);
      await app.cmd('DELETE', '/actions');
    });
    await sleep(500);
    const filled = (await maps(app, [1]))[0]?.boxes.find((box) => box.name === frame.name);
    check('an element dragged into a frame stands in it', filled?.carries === 'element' && filled.said === sunday, JSON.stringify(filled && { carries: filled.carries, said: filled.said }));
    check('and the frame waits no more', !(await frames()).some((f) => f.name === frame.name));
    await app.screenshot('levels-35-filled');
    // An empty one deleted.
    const empty = (await frames()).find((f) => f.waits === 'element');
    const first = (await maps(app, [1]))[0];
    const box = empty && [...(first?.boxes ?? []), ...(first?.empty ?? [])].find((one) => one.name === empty.name);
    if (box) {
      await takeBox(1, box);
      check('a box can be deleted', (await app.panel.can('delete')) === true);
      await follows(() => app.panel.do('delete'));
      check('deleted, the frame is gone', !(await frames()).some((f) => f.name === empty.name), JSON.stringify(await frames()));
    }
  }

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('levels-failure').catch(() => {});
  checks.push({ name: 'ran to the end', ok: false });
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
