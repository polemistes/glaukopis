// What a box contains, chosen in its bar (typesetting anew, step 19; sketches
// 18, 18a, 18b, 19, 20a, 8 and 14a). A box drawn on the first page, for an
// element written later, is taken; the list of what it can contain has the elements of
// the document in the order of the tree, found by a part of a name, and one is
// chosen: it stands in the box, and the list of documents says on which page.
// The switch Heading turns off the name of that element alone; the box is
// given a style for its text, and a new style made by its name; said to hold
// for all pages, the box is given a part of the writer's own, which every
// element of that part then has in it; and it goes back into the text, from
// the menu of where it holds and by Delete. Each is undone, one step at a time.
// Screenshots in e2e/output/contains-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { bar, broughtIn, click, drawn, maps, remade, says, scroller, thingsOn, until } from './on-pages.mjs';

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
const P = '[data-taken-bar]';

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
  await until('the bar', () => bar(app));
  if ((await bar(app)).is !== 'box') {
    await app.click(`${P} button[data-step="box"]`);
    await until('the box to be taken', async () => (await bar(app))?.is === 'box');
  }
  await sleep(200);
  return bar(app);
}

const shown = (app) => app.exec(`return document.querySelector('${P} [data-contains-now]')?.textContent.trim() ?? null`);
const opened = (app, what) =>
  app.exec(
    `return [...document.querySelectorAll('[role=dialog] ${what}')].map((e) => [e.dataset.containsElement ?? e.dataset.containsPart ?? e.dataset.containsBesides ?? e.dataset.styleChoice, e.querySelector('.what')?.textContent.trim(), e.querySelector('[data-contains-on]')?.textContent.trim() ?? '', e.getAttribute('aria-selected')])`,
  );
/** Chooses in a menu that is open, by its words. */
const inMenu = (app, words) => app.clickText('.menu [role="menuitem"]', words);
const styleOf = async (app, page, name) =>
  (await boxNow(app, page, name))?.things.find((thing) => thing.kind === 'text' && thing.place.steps[0] !== 'name')?.style;

const app = await App.launch({ width: 1440, height: 900 });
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
  // Two of them the writer sets as a part of their own, How to, by Set as in the menu of their rows (levels.md).
  const rowNamed = (name) =>
    app.exec(`return [...document.querySelectorAll('[data-projects-pane] .row.element')].find((r) => r.querySelector('.name')?.textContent.trim() === arguments[0]) ?? null`, name);
  await app.rightClick(await rowNamed('The dogs let loose'));
  await app.waitFor('.menu');
  await inMenu(app, 'A part of your own…');
  await app.waitFor('[data-own-part] input');
  await app.type('[data-own-part] input', 'How to');
  await app.clickText('dialog[open] footer button', 'Create');
  await app.waitGone('[data-own-part]', 5000);
  await sleep(500);
  await app.rightClick(await rowNamed('The bear'));
  await app.waitFor('.menu');
  await inMenu(app, 'How to');
  await sleep(1500);

  // ---- a box that was drawn, taken ----
  const name = await hook(app, 'draw(1, arguments[0])', { carries: { element: ids.table }, away: 8, inner: 180, top: 20, width: 150, height: 230, ground: '#e3ecf0', inset: 6, style: { size: 9, lineSpacing: 11 } });
  await until('the box to be drawn', async () => !!(await boxNow(app, 1, name)));
  await drawn(app);
  let b = await take(app, 1, name);
  check('a box that was drawn is taken, and says what it contains', b?.is === 'box' && (await shown(app)) === 'At table', says(b));

  // ---- the list of what it can contain ----
  await app.click(`${P} [data-contains] button`);
  await app.waitFor('[data-contains-find]');
  await sleep(300);
  let rows = await opened(app, '[role=option]');
  const order = rows.filter((row) => Object.values(ids).includes(row[0])).map((row) => row[1]);
  check('it has the elements in the order of the tree', order.join('|') === 'The aurora|The dogs let loose|The bear|The song of the bugs|At table', order.join('|'));
  check('and under them the running text and the number of the page', rows.slice(-2).map((row) => row[0]).join() === 'text,page', rows.slice(-2).map((row) => row[1]).join('|'));
  check('but no part, while the box is of this page alone', !rows.some((row) => row[1] === 'How to'));
  await app.type('[data-contains-find]', 'song bugs');
  await sleep(300);
  rows = await opened(app, '[data-contains-element]');
  check('an element is found by words of its name', rows.length === 1 && rows[0][0] === ids.song, JSON.stringify(rows));
  await app.screenshot('contains-list.png');
  await remade(app, () => app.click(`[data-contains-element="${ids.song}"]`));
  let box = await boxNow(app, 1, name);
  check('chosen, the element stands in the box', box?.carries === 'element' && box.said === ids.song && box.things.length > 0, JSON.stringify({ carries: box?.carries, said: box?.said }));
  check('and the bar says so', (await shown(app)) === 'The song of the bugs', String(await shown(app)));
  check('the element is out of the text', (await thingsOn(app)).filter((thing) => thing.words.startsWith('Put me')).every((thing) => thing.box === name));
  const listed = await until('the page beside it in the list', () =>
    app.exec(`return document.querySelector('[data-row-kind="element"][data-element="${ids.song}"] [data-boxed-on]')?.textContent.trim() ?? null`), 8000).catch(() => null);
  check('the list of documents says on which page it has its box', listed === 'p. 1', String(listed));
  await app.screenshot('contains-element.png');
  await app.click(`${P} [data-contains] button`);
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
  const heading = () => app.exec(`return document.querySelector('${P} [data-box-heading]')?.dataset.boxHeading ?? null`);
  check('its heading is on, and printed', (await heading()) === 'on' && (await named()), String(await heading()));
  await remade(app, () => app.click(`${P} [data-box-heading]`));
  check('turned off, the name is printed no more', (await heading()) === 'off' && !(await named()));
  await app.screenshot('contains-heading-off.png');
  await undo(app);
  check('undone, it is printed again', await named());

  // ---- the style of its text ----
  await take(app, 1, name);
  await app.click(`${P} [data-box-style] button`);
  await app.waitFor('[data-style-choice="quote"]');
  await app.screenshot('contains-styles.png');
  await remade(app, () => app.click('[data-style-choice="quote"]'));
  check('given a style, the text in the box is of it', (await styleOf(app, 1, name)) === 'quote', String(await styleOf(app, 1, name)));
  b = await bar(app);
  check('and the bar says it', (await app.exec(`return document.querySelector('${P} [data-box-style] [data-text-style]')?.dataset.textStyle`)) === 'quote');
  await undo(app);
  check('undone, it is as in the document', (await styleOf(app, 1, name)) === 'text', String(await styleOf(app, 1, name)));
  await take(app, 1, name);
  await app.click(`${P} [data-box-style] button`);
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

  // ---- for all pages, a part ----
  await take(app, 1, name);
  await app.click(`${P} [data-holds]`);
  await app.waitFor('.menu');
  const places = await app.exec(`return [...document.querySelectorAll('.menu [role="menuitem"]')].map((e) => e.textContent.trim())`);
  check('the menu of where it holds has the way back into the text', places.includes('Back into the text'), places.join('|'));
  await remade(app, () => inMenu(app, places.includes('All pages') ? 'All pages' : 'Everywhere like this'));
  b = await until('the box of the design to be taken', async () => {
    const now = await bar(app);
    return now?.is === 'box' && now.holds && !/^Only/.test(now.holds) ? now : null;
  });
  await app.click(`${P} [data-contains] button`);
  await app.waitFor('[data-contains-find]');
  await sleep(300);
  rows = await opened(app, '[data-contains-part]');
  check('held for all pages, the list has the other parts of the document, the writer\'s own among them', rows.length > 1 && rows.filter((row) => row[1] === 'How to').length === 1, JSON.stringify(rows));
  await app.screenshot('contains-parts.png');
  await remade(app, async () =>
    app.click(await app.exec(`return [...document.querySelectorAll('[data-contains-part]')].find((e) => e.querySelector('.what')?.textContent.trim() === 'How to') ?? null`)),
  );
  const all = await maps(app);
  const parts = all.flatMap((map) => map.boxes.filter((one) => one.carries === 'part'));
  const thereIn = (id) => all.some((map) => map.boxes.some((one) => one.carries === 'part' && one.things.some((thing) => thing.place.element === id)));
  check('every element of that part has it in the box', parts.length > 0 && thereIn(ids.dogs) && thereIn(ids.bear) && !thereIn(ids.aurora), `${parts.length} boxes`);
  await app.exec(`${scroller}.scrollTop = 0`);
  await drawn(app);
  await app.screenshot('contains-part.png');
  await undo(app);
  await undo(app);
  const back = await hook(app, 'drawn()');
  check('undone, it is the box of one page again, with its element', back.length === 1 && back[0].box === name && back[0].said.carries.element === ids.song, JSON.stringify(back.map((one) => one.said.carries)));

  // ---- back into the text ----
  await take(app, 1, name);
  await app.click(`${P} [data-holds]`);
  await app.waitFor('.menu');
  await remade(app, () => inMenu(app, 'Back into the text'));
  let now = await thingsOn(app);
  check('back into the text, the box is gone', (await hook(app, 'drawn()')).length === 0);
  check('and what it contained stands in the text again', now.filter((thing) => thing.words.startsWith('Put me')).every((thing) => thing.box === 'text'));
  check('and the list says no page', !(await app.exec(`return !!document.querySelector('[data-element="${ids.song}"] [data-boxed-on]')`)));
  await app.screenshot('contains-back.png');
  await undo(app);
  check('undone, it has its box', (await hook(app, 'drawn()')).length === 1);
  await take(app, 1, name);
  await remade(app, () => app.press('Delete'));
  now = await thingsOn(app);
  check('Delete does the same', (await hook(app, 'drawn()')).length === 0 && now.filter((thing) => thing.words.startsWith('Put me')).every((thing) => thing.box === 'text'));
  await undo(app);
  check('and is undone as well', (await hook(app, 'drawn()')).length === 1);

  // ---- among everything about the box ----
  await take(app, 1, name);
  await app.click(`${P} [data-everything-open]`);
  await app.waitFor('[data-setting="textStyle"]');
  const field = await app.exec(`return document.querySelector('[data-setting="textStyle"] [data-text-style]')?.textContent.trim() ?? null`);
  check('the style of its text is chosen there from the same list', field === 'As in the document', String(field));
  await app.click('[data-setting="textStyle"] button');
  await app.waitFor('[data-style-choice="quote"]');
  await app.screenshot('contains-everything.png');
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
