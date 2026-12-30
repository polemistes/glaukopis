// What a box contains, chosen in its panel. A box drawn on the first page, for
// an element of the document, is taken; the list of what it can contain has a
// new text first, and the elements of the document in the order of the tree,
// those that another box has grey. One is found by a part of its name and
// chosen: it stands in the box, and the list of documents says on which page.
// The switch Heading prints the name of that element over its text; the box is
// given a style for its text, and a new style made by its name. Given the
// number of the page, it is asked where new texts go, and an element with that is made there; given a new text,
// the cursor is in it, and what one writes is on the page. New texts can be
// said to go elsewhere. Deleted, the box is gone, and its element is on no page
// and still in the document. Each is undone, one step at a time. Screenshots in
// e2e/output/contains-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { takenNow, broughtIn, click, drawn, letGo, maps, remade, says, scroller, thingsOn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-contains-'));
const told = (id, count) =>
  Array.from({ length: count }, (_, p) => `${id}${p} begins, ${'and the ice lay still about the ship until the day was ending. '.repeat(3 + (p % 3))}`).join('\n\n');
writeFileSync(
  join(desk, 'north.md'),
  `---\ntitle: The North\n---\n\n# The aurora\n\n${told('Aurora', 10)}\n\n# The dogs let loose\n\n${told('Dog', 3)}\n\n# The bear\n\n${told('Bear', 4)}\n\n# The song of the bugs\n\nPut me in the boiling pot, and shut me down tight.\n\n# At table\n\n${told('Table', 6)}\n`,
);

const hook = (app, call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const undo = (app) => remade(app, () => app.keys(['Control', 'z']));

/** Where the middle of a box stands in the window. */
const middleOf = (app, page, name) =>
  app.execAsync(
    `const [n, name] = arguments;
     const map = await window.__glaukopisPages.map(n);
     const box = map.boxes.find((b) => b.name === name);
     const [word] = await window.__glaukopisPages.word(n, '');
     const at = document.querySelector('.pages-view [data-page="' + n + '"]');
     if (!box || !word || !at) return null;
     at.scrollIntoView({ block: 'center' });
     const r = at.getBoundingClientRect(), k = r.width / word.page.width;
     return { x: Math.round(r.left + (box.x + box.width / 2) * k), y: Math.round(r.top + (box.y + Math.min(box.height / 2, 40)) * k) };`,
    page,
    name,
  );

/** The box that is drawn, as the map of its page has it. */
const boxNow = async (app, page, name) => (await maps(app, [page]))[0].boxes.find((b) => b.name === name);

/** Takes a box by a click in it, and the box itself where the click took something in it. */
async function take(app, page, name) {
  await click(app, await middleOf(app, page, name));
  await until('something to be taken', () => takenNow(app));
  if ((await takenNow(app)).is !== 'box') {
    await app.panel.step('box');
    await until('the box to be taken', async () => (await takenNow(app))?.is === 'box');
  }
  await sleep(200);
  return takenNow(app);
}

const shown = (app) => app.exec(`return document.querySelector('${app.panel.within('[data-contains-now]')}')?.textContent.trim() ?? null`);
const opened = (app, what) =>
  app.exec(
    `return [...document.querySelectorAll('[role=dialog] ${what}')].map((e) => [e.dataset.containsElement ?? e.dataset.containsBesides ?? e.dataset.styleChoice, e.querySelector('.what')?.textContent.trim(), e.querySelector('[data-contains-on]')?.textContent.trim() ?? '', e.getAttribute('aria-selected'), e.getAttribute('aria-disabled')])`,
  );
const kept = (app) => app.exec(`return window.__glaukopisPages.inBoxes()`);
const styleOf = async (app, page, name) =>
  (await boxNow(app, page, name))?.things.find((thing) => thing.kind === 'text' && thing.place.steps[0] !== 'name')?.style;

const app = await App.launch({ width: 1440, height: 900, panel: true });
try {
  await app.installErrorHook();
  await broughtIn(app, 'The North', join(desk, 'north.md'));
  const before = await thingsOn(app);
  const first = (words) => before.find((thing) => thing.words.startsWith(words));
  const ids = { aurora: first('The aurora')?.place.element, dogs: first('The dogs')?.place.element, bear: first('The bear')?.place.element, song: first('The song')?.place.element, table: first('At table')?.place.element };
  check('each is an element of its own', new Set(Object.values(ids)).size === 5 && !Object.values(ids).includes(undefined), JSON.stringify(ids));
  // The elements of the document are shown in the list of documents.
  for (let i = 0; i < 4; i++) {
    const folded = await app.exec(
      `return document.querySelector('[data-projects-pane] .row.project[data-current]:not([data-row-open]) .fold, [data-projects-pane] .row.element[data-row-holds]:not([data-row-open]) .fold') ?? null`,
    );
    if (!folded) break;
    await app.click(folded);
    await sleep(400);
  }
  // ---- a box that was drawn, taken ----
  const name = await hook(app, 'draw(1, arguments[0])', { carries: { element: ids.table }, away: 8, inner: 180, top: 20, width: 150, height: 230, ground: '#e3ecf0', inset: 6, style: { size: 9, lineSpacing: 11 } });
  await until('the box to be drawn', async () => !!(await boxNow(app, 1, name)));
  // Another box has one of them already.
  const other = await hook(app, 'draw(2, arguments[0])', { carries: { element: ids.dogs }, away: 8, inner: 0, top: 20, width: 150, height: 300, style: { size: 9, lineSpacing: 11 } });
  await until('the other box to be drawn', async () => (await maps(app)).some((map) => map.boxes.some((box) => box.name === other)));
  await drawn(app);
  let b = await take(app, 1, name);
  check('a box that was drawn is taken, and says what it contains', b?.is === 'box' && (await shown(app)) === 'At table', says(b));

  // ---- the list of what it can contain ----
  await app.click(app.panel.within('[data-contains] button'));
  await app.waitFor('[data-contains-find]');
  await sleep(300);
  let rows = await opened(app, '[role=option]');
  const order = rows.filter((row) => Object.values(ids).includes(row[0])).map((row) => row[1]);
  check('it has the elements in the order of the tree', order.join('|') === 'The aurora|The dogs let loose|The bear|The song of the bugs|At table', order.join('|'));
  check('over them a new text, a new image and the number of the page', rows.slice(0, 3).map((row) => row[0]).join() === 'new-text,new-image,page', rows.slice(0, 3).map((row) => row[1]).join('|'));
  check('and under them the running text, and nothing', rows.slice(-2).map((row) => row[0]).join() === 'text,nothing', rows.slice(-2).map((row) => row[1]).join('|'));
  const grey = rows.filter((row) => row[4] === 'true').map((row) => row[0]);
  check('one that another box has is grey, and none of the running text', grey.join() === ids.dogs, grey.join());
  await app.type('[data-contains-find]', 'song bugs');
  await sleep(300);
  rows = await opened(app, '[data-contains-element]');
  check('an element is found by words of its name', rows.length === 1 && rows[0][0] === ids.song, JSON.stringify(rows));
  await app.screenshot('contains-list.png');
  await remade(app, () => app.click(`[data-contains-element="${ids.song}"]`));
  let box = await boxNow(app, 1, name);
  check('chosen, the element stands in the box', box?.carries === 'element' && box.said === ids.song && box.things.length > 0, JSON.stringify({ carries: box?.carries, said: box?.said }));
  check('and the panel says so', (await shown(app)) === 'The song of the bugs', String(await shown(app)));
  check('the element is out of the text', (await thingsOn(app)).filter((thing) => thing.words.startsWith('Put me')).every((thing) => thing.box === name));
  const listed = await until('the page beside it in the list', () =>
    app.exec(`return document.querySelector('[data-row-kind="element"][data-element="${ids.song}"] [data-boxed-on]')?.textContent.trim() ?? null`), 8000).catch(() => null);
  check('the list of documents says on which page it has its box', listed === 'p. 1', String(listed));
  await app.screenshot('contains-element.png');
  await app.click(app.panel.within('[data-contains] button'));
  await app.waitFor('[data-contains-find]');
  await sleep(300);
  rows = await opened(app, '[data-contains-element]');
  const song = rows.find((row) => row[0] === ids.song);
  check('the list of the box has it marked, with its page', song?.[3] === 'true' && song[2] === 'p. 1', JSON.stringify(song));
  await app.screenshot('contains-list-chosen.png');
  await app.press('Escape');
  await sleep(300);

  // ---- its heading ----
  const named = async () => (await boxNow(app, 1, name))?.things.some((thing) => thing.place.element === ids.song && thing.place.steps[0] === 'name');
  const heading = () => app.panel.value('heading');
  check('its heading is off, and its name not printed', (await heading()) === 'Off' && !(await named()), String(await heading()));
  await remade(app, () => app.panel.turn('heading'));
  check('turned on, the name is printed', (await heading()) === 'On' && (await named()));
  await app.screenshot('contains-heading-on.png');
  await undo(app);
  check('undone, it is printed no more', !(await named()));

  // ---- the style of its text ----
  // The document has a kind of paragraph besides the ordinary one.
  await hook(app, 'design(arguments[0])', { 'kinds/quote/name': 'Quotation', 'styles/quote/italic': true });
  await sleep(1200);
  await take(app, 1, name);
  await app.click(`${await app.panel.to('textStyle')} .field button`);
  await app.waitFor('[data-style-choice="quote"]');
  await app.screenshot('contains-styles.png');
  await remade(app, () => app.click('[data-style-choice="quote"]'));
  check('given a style, the text in the box is of it', (await styleOf(app, 1, name)) === 'quote', String(await styleOf(app, 1, name)));
  b = await takenNow(app);
  check('and the panel says it', (await app.panel.value('textStyle')) === 'Quotation', await app.panel.value('textStyle'));
  await undo(app);
  check('undone, it is as in the document', (await styleOf(app, 1, name)) === 'text', String(await styleOf(app, 1, name)));
  await take(app, 1, name);
  await app.click(`${await app.panel.to('textStyle')} .field button`);
  await app.waitFor('[data-style-new]');
  await app.click('[data-style-new]');
  await app.waitFor('[data-style-new-name]');
  await app.type('[data-style-new-name]', 'Small print');
  // As the text is at first, it changes nothing that is seen: the pages are made anew alike.
  await app.press('Enter');
  await until('the new style', async () => (await styleOf(app, 1, name)) === 'Small print').catch(() => null);
  check('a new style is made by its name, and chosen', (await styleOf(app, 1, name)) === 'Small print', String(await styleOf(app, 1, name)));
  await app.screenshot('contains-new-style.png');
  await app.keys(['Control', 'z']);
  await until('the style as it was', async () => (await styleOf(app, 1, name)) === 'text').catch(() => null);
  check('undone in one step, the box is as it was', (await styleOf(app, 1, name)) === 'text' && (await boxNow(app, 1, name))?.said === ids.song, String(await styleOf(app, 1, name)));

  // ---- the number of the page ----
  const choose = async (what) => {
    await app.click(app.panel.within('[data-contains] button'));
    await app.waitFor('[data-contains-find]');
    await app.click(`[data-contains-besides="${what}"]`);
  };
  await take(app, 1, name);
  await choose('page');
  await app.waitFor('[data-new-texts-asked]', 5000);
  check('the first time it is asked where new texts go', (await kept(app)).length === 0);
  await remade(app, () => app.press('Enter'));
  let made = await kept(app);
  box = await boxNow(app, 1, name);
  check('given the number of the page, an element with that is made there', made.length === 1 && made[0].name === 'Page number' && box?.said === made[0].id, JSON.stringify(made));
  check('and the panel has the numbers of the pages', await app.exists(app.panel.within('[data-page-numbers]')));
  await app.screenshot('contains-page-number.png');
  await undo(app);
  check('undone in one step, the element is gone too', !(await kept(app)).length && (await boxNow(app, 1, name))?.said === ids.song);

  // ---- a new text, which one writes in at once ----
  await take(app, 1, name);
  await choose('new-text');
  // Undone, the place is said no more.
  await app.waitFor('[data-new-texts-asked]', 5000);
  await app.press('Enter');
  await until('the new text to be written in', () => app.exec(`return !!document.activeElement?.closest?.('[data-pen]') && !!document.querySelector('[data-cursor]')`), 15000);
  await app.keys('Snow fell on the deck');
  made = await kept(app);
  check('a new text is an element there, and one writes in it at once', made.length === 1, JSON.stringify(made));
  await until('what was written in the box', async () => (await thingsOn(app)).some((thing) => thing.box === name && thing.words.startsWith('Snow fell')), 20000).catch(() => null);
  const written = (await thingsOn(app)).filter((thing) => thing.words.startsWith('Snow fell'));
  check('what is written is in the box, and nowhere else', written.length === 1 && written[0].box === name, JSON.stringify(written.map((thing) => [thing.page, thing.box])));
  await app.screenshot('contains-new-text.png');

  // ---- where new texts go ----
  await letGo(app);
  const goes = () => app.exec(`return document.querySelector('${app.panel.within('[data-new-texts-in] [data-contains-now]')}')?.textContent.trim() ?? null`);
  check('new texts go where it was answered', (await goes()) === 'Loose elements', String(await goes()));
  await app.click(app.panel.within('[data-new-texts-in] button'));
  await app.waitFor('[data-contains-find]');
  await app.click(`[data-contains-element="${ids.table}"]`);
  await until('it to be said', async () => (await goes()) === 'At table').catch(() => null);
  check('or where the writer says', (await goes()) === 'At table', String(await goes()));
  await app.keys(['Control', 'z']);
  await until('it to be undone', async () => (await goes()) === 'Loose elements').catch(() => null);
  check('undone, they go where they did', (await goes()) === 'Loose elements', String(await goes()));

  // ---- deleted ----
  await take(app, 1, name);
  await remade(app, () => app.press('Delete'));
  const isDrawn = async () => (await hook(app, 'drawn()')).some((one) => one.box === name);
  check('Delete takes the box away', !(await isDrawn()));
  check('and what it contained is on no page', !(await thingsOn(app)).some((thing) => thing.words.startsWith('Snow fell')));
  check('but still in the document', (await kept(app)).length === 1);
  await app.screenshot('contains-deleted.png');
  await undo(app);
  check('undone, it has its box', await isDrawn());
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('contains-failed.png').catch(() => {});
} finally {
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
