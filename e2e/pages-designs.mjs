// Another design for a page, a new one, and a design made of a page (typesetting
// anew, step 20; sketches 15, 25 and 25a). A page is taken and the panel says its
// design; pressed, the designs of the document are shown as small pages, and
// pointing at one shows the page made by it in its place. Another design is
// chosen for that page alone and taken back, then for every page like it. A
// page laid by hand, with three boxes of elements, is made a design by a name;
// that is chosen for another page, whose boxes then wait with "Choose an
// element": one is given an element from its own list, one by dragging an
// element from the list of documents. Last, in a document divided into
// chapters, a design is chosen for the first page of every chapter.
// Screenshots in e2e/output/designs-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { takenNow, broughtIn, click, drawn, maps, move, pointer, remade, says, scroller, thingsOn, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-designs-'));
const told = (id, count) =>
  Array.from({ length: count }, (_, p) => `${id}${p} begins, ${'and the ice lay still about the ship until the day was ending. '.repeat(3 + (p % 3))}`).join('\n\n');
const elements = [
  ['The aurora', 'Aurora', 8],
  ['The dogs let loose', 'Dog', 3],
  ['The bear', 'Bear', 4],
  ['The song of the bugs', 'Song', 1],
  ['At table', 'Table', 6],
  ['The long night', 'Night', 4],
  ['The Fram in the ice', 'Fram', 6],
  ['Snow-shoes', 'Snow', 4],
  ['From the log', 'Log', 5],
];
writeFileSync(
  join(desk, 'north.md'),
  `---\ntitle: The North\n---\n\n${elements.map(([name, id, count]) => `# ${name}\n\n${told(id, count)}`).join('\n\n')}\n`,
);

const hook = (app, call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const design = (app, changes) => remade(app, () => app.exec(`window.__glaukopisPages.design(arguments[0])`, changes));
const undo = (app) => remade(app, () => app.keys(['Control', 'z']));
const D = '[role=dialog] [data-designs]';

/** The page is taken: a word on it, and then the page by the path. */
async function takePage(app, start) {
  const word = await wordAt(app, start);
  await click(app, word);
  await until('the word to be taken', () => takenNow(app));
  await app.panel.step('page');
  await until('the page to be taken', async () => (await takenNow(app))?.is === 'page');
  await until('its design in the panel', () => app.exec(`return !!document.querySelector('${app.panel.at} [data-page-design]')`));
  await sleep(300);
  return word.page;
}
/** The design the panel says the page is made by: its name and its word. */
const designNow = (app) =>
  app.exec(`const e = document.querySelector('${app.panel.at} [data-design-now]'); return e ? [e.dataset.designNow, e.textContent.trim()] : null;`);
/** The designs shown as small pages, once they are open: name, word, and whether it is the page's. */
async function openDesigns(app) {
  await app.click(`${app.panel.at} [data-page-design] button[aria-haspopup]`);
  await until('the designs shown', () => app.exec(`return document.querySelectorAll('${D} [data-design]').length > 0`));
  await sleep(400);
  return app.exec(
    `return [...document.querySelectorAll('${D} [data-design]')].map((e) => [e.dataset.design, e.querySelector('.word').textContent.trim(), e.getAttribute('aria-selected')])`,
  );
}
/** Where the middle of something in the window is. */
const middle = (app, css) =>
  app.exec(
    `const e = document.querySelector(arguments[0]); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`,
    css,
  );
/** The text box of a page: how many columns it has; nothing where it has none. */
const columnsOf = (map) => {
  const text = map.boxes.find((box) => box.name === 'text');
  return text ? (text.columns?.length ?? 1) : 0;
};

/** The row of an element in the list of documents, its fold opened first. */
async function rowOf(app, name) {
  const documentRow = `[...document.querySelectorAll('.row.project')].find((r) => r.querySelector('.name')?.textContent.trim() === 'The North')`;
  if (!(await app.exec(`return ${documentRow}?.hasAttribute('data-row-open') ?? false`))) {
    await app.click(await app.exec(`return ${documentRow}.querySelector('.fold')`));
    await until('the document unfolded in the list', () => app.exec(`return ${documentRow}?.hasAttribute('data-row-open') ?? false`));
    await sleep(400);
  }
  // The elements under it unfolded, so that all their rows show.
  for (let i = 0; i < 10; i++) {
    const fold = await app.exec(
      `const tree = ${documentRow}?.nextElementSibling;
       return Array.from(tree?.querySelectorAll('.row.element[data-row-holds]:not([data-row-open]) .fold') ?? [])[0] ?? null;`,
    );
    if (!fold) break;
    await app.click(fold);
    await sleep(250);
  }
  return app.exec(
    `const tree = ${documentRow}?.nextElementSibling;
     const row = Array.from(tree?.querySelectorAll('.row.element') ?? []).find((r) => r.querySelector('.name')?.textContent.trim() === arguments[0]);
     if (!row) return null; row.scrollIntoView({ block: 'nearest' }); const b = row.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) };`,
    name,
  );
}
async function dragTo(app, from, to, shot) {
  const steps = [];
  for (let i = 1; i <= 8; i++)
    steps.push({ type: 'pointerMove', origin: 'viewport', x: Math.round(from.x + ((to.x - from.x) * i) / 8), y: Math.round(from.y + ((to.y - from.y) * i) / 8), duration: 40 });
  await pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x: from.x, y: from.y },
    { type: 'pointerDown', button: 0 },
    { type: 'pause', duration: 60 },
    { type: 'pointerMove', origin: 'viewport', x: from.x + 4, y: from.y + 9, duration: 40 },
    ...steps,
    { type: 'pause', duration: 300 },
  ]);
  if (shot) await app.screenshot(shot);
  await pointer(app, [{ type: 'pointerUp', button: 0 }]);
  await app.cmd('DELETE', '/actions');
}
/** Brings a page into view at the top. */
async function toPage(app, n) {
  await app.exec(
    `const s = ${scroller}; const p = s.querySelector('[data-page="' + arguments[0] + '"]'); if (p) s.scrollTop += p.getBoundingClientRect().top - s.getBoundingClientRect().top - 12;`,
    n,
  );
  await sleep(300);
  await drawn(app);
}

const app = await App.launch({ width: 1440, height: 900, panel: true });
try {
  await app.installErrorHook();
  await broughtIn(app, 'The North', join(desk, 'north.md'));
  const before = await thingsOn(app);
  const of = (words) => before.find((thing) => thing.words.startsWith(words))?.place.element;
  const ids = Object.fromEntries(elements.map(([name, id]) => [id.toLowerCase(), of(name)]));
  check('each is an element of its own', new Set(Object.values(ids)).size === elements.length && !Object.values(ids).includes(undefined), JSON.stringify(ids));
  // Designs that no page has yet change no page.
  await app.exec(`window.__glaukopisPages.design(arguments[0])`, {
    'pages/two-columns': { boxes: { text: { columns: 2, gap: 18 } } },
    'pages/picture-over-the-page': {
      boxes: { photo: { carries: 'nothing', empty: true, ground: '#b8ccd2', from: 'page', inner: 0, outer: 0, top: 0, height: 300 }, text: { top: 260 } },
    },
  });
  await sleep(1500);

  // ---- the design of a page, and the designs as small pages (sketch 15) ----
  const n = await takePage(app, 'Table3');
  check('a page of the running text is past the first', n > 1, `page ${n}`);
  check('the panel says its design', JSON.stringify(await designNow(app)) === JSON.stringify(['text', 'Text']), JSON.stringify(await designNow(app)));
  const shown = await openDesigns(app);
  check(
    'the designs of the document are shown, its own marked, and New design last',
    shown.map((d) => d[1]).join(', ') === 'Text, Picture over the page, Two columns' &&
      shown[0][2] === 'true' &&
      (await app.exec(`return !!document.querySelector('${D} [data-design-new]')`)),
    JSON.stringify(shown),
  );
  const holds = await app.exec(`return [...document.querySelectorAll('${D} [role=radio]')].map((e) => e.getAttribute('aria-label') + ':' + e.getAttribute('aria-checked'))`);
  check('it holds for this page, or every page like it', holds.join() === 'Only this page:true,Every page like this:false', holds.join());
  await app.screenshot('designs-15-shown.png');

  await move(app, await middle(app, `${D} [data-design="two-columns"]`));
  const instead = await until('the page made by it in its place', () =>
    app.exec(`const e = document.querySelector('[data-design-instead="two-columns"] canvas[data-drawn]'); return e ? e.closest('[data-design-instead]').getBoundingClientRect().width : null;`), 30000).catch(() => null);
  const page = await app.exec(`return document.querySelector('[data-page="' + arguments[0] + '"]').getBoundingClientRect().width`, n);
  check('pointing at one shows the page made by it, where it stands', !!instead && Math.abs(instead - page) < 2, `${instead} ${page}`);
  await app.screenshot('designs-15-pointed.png');
  await move(app, await middle(app, `${D} [role=radio]`));
  await until('the page as it is again', () => app.exec(`return !document.querySelector('[data-design-instead]')`), 5000).catch(() => null);
  check('and as it is once the pointer leaves it', await app.exec(`return !document.querySelector('[data-design-instead]')`));

  // ---- for this page alone, and taken back ----
  await remade(app, () => app.click(`${D} [data-design="two-columns"]`));
  let now = await maps(app, [n - 1, n, n + 1]);
  check('chosen for this page, it has two columns and those beside it not', now.map(columnsOf).join() === '1,2,1', now.map(columnsOf).join());
  const laid = (await hook(app, 'laid()'))[n - 1];
  check('it is laid by hand, by the design', laid?.own === true && laid?.based === 'two-columns', JSON.stringify(laid));
  await until('the page again', async () => (await takenNow(app))?.is === 'page');
  await until('the design said', async () => (await designNow(app))?.[0] === 'two-columns', 8000).catch(() => null);
  check('the panel says the design it is made by', (await designNow(app))?.[1] === 'Two columns', JSON.stringify(await designNow(app)));
  await app.screenshot('designs-15-chosen.png');
  await app.press('Escape');
  await undo(app);
  now = await maps(app, [n]);
  check('Ctrl+Z takes it back', columnsOf(now[0]) === 1, String(columnsOf(now[0])));

  // ---- for every page like it ----
  await takePage(app, 'Table3');
  await openDesigns(app);
  await app.click(`${D} [role=radio]:last-child`);
  await sleep(200);
  await remade(app, () => app.click(`${D} [data-design="two-columns"]`));
  now = await maps(app);
  check('chosen for every page like it, every page but the first has two columns', columnsOf(now[0]) === 1 && now.slice(1).every((map) => columnsOf(map) === 2), now.map(columnsOf).join());
  await toPage(app, 2);
  await app.screenshot('designs-15-every.png');
  await app.press('Escape');
  await undo(app);
  now = await maps(app);
  check('and taken back', now.every((map) => columnsOf(map) <= 1), now.map(columnsOf).join());

  // ---- a design made of a page laid by hand (sketch 25) ----
  const added = await hook(app, 'lay(1, arguments[0])', { do: 'after', id: 'north' });
  await until('the page added', async () => (await hook(app, 'laid()'))[1]?.design === 'page-north', 20000);
  await drawn(app);
  check('a page is laid by hand after the first', added === 2);
  const letters = { style: { size: 8, lineSpacing: 10 } };
  await design(app, {
    'pages/page-north/boxes/first': { carries: { element: ids.dog }, ...letters, inner: 0, width: 190, top: 0, height: 280 },
    'pages/page-north/boxes/second': { carries: { element: ids.bear }, ...letters, ground: '#e3ecef', inset: 8, outer: 0, width: 140, top: 0, height: 280 },
    'pages/page-north/boxes/third': { carries: { element: ids.song }, ...letters, inner: 0, outer: 0, top: 300, height: 140 },
  });
  now = (await maps(app, [2]))[0];
  check('its three boxes have their elements', ['first', 'second', 'third'].every((name) => now.boxes.find((box) => box.name === name)?.things.length), now.boxes.map((box) => `${box.name}:${box.things.length}`).join());
  await takePage(app, 'Bear0');
  check('the panel says it has a design of its own', (await designNow(app))?.[1] === 'Custom', JSON.stringify(await designNow(app)));
  await openDesigns(app);
  check('a design of this page stands under the small pages at once', await app.exec(`return !!document.querySelector('${D} [data-design-make] svg') && !!document.querySelector('${D} [data-design-name]')`));
  await app.click(`${D} [data-design-name]`);
  await app.keys('Two texts and a song');
  await sleep(200);
  await app.screenshot('designs-25-naming.png');
  // The page looks as it did: only what it is made by is another.
  await app.click(`${D} [data-design-make-it]`);
  await until('the design made', async () => /^design-/.test((await hook(app, 'laid()'))[1]?.based ?? ''), 20000).catch(() => null);
  await drawn(app);
  const made = (await hook(app, 'laid()'))[1];
  check('the page is made by the design made of it', made?.own === true && /^design-/.test(made?.based ?? ''), JSON.stringify(made));
  await until('the page again', async () => (await takenNow(app))?.is === 'page');
  await until('the name in the panel', async () => (await designNow(app))?.[1] === 'Two texts and a song', 8000).catch(() => null);
  check('and the panel says it by its name', (await designNow(app))?.[1] === 'Two texts and a song', JSON.stringify(await designNow(app)));
  now = (await maps(app, [2]))[0];
  check('its boxes keep what they contain', ['first', 'second', 'third'].every((name) => now.boxes.find((box) => box.name === name)?.things.length));
  await app.screenshot('designs-25-made.png');
  await app.press('Escape');

  // ---- chosen for another page, whose boxes wait (sketch 25a) ----
  const other = await takePage(app, 'Night1');
  const list = await openDesigns(app);
  check('it stands among the designs of the document', list.some((d) => d[1] === 'Two texts and a song' && /^design-/.test(d[0])), JSON.stringify(list));
  await move(app, await middle(app, `${D} [data-design="${made.based}"]`));
  await until('the page made by it in its place', () => app.exec(`return !!document.querySelector('[data-design-instead] canvas[data-drawn]')`), 30000).catch(() => null);
  await app.screenshot('designs-25a-pointed.png');
  await remade(app, () => app.click(`${D} [data-design="${made.based}"]`));
  await app.press('Escape');
  await toPage(app, other);
  const waits = await until('the boxes to wait', () =>
    app.exec(`return [...document.querySelectorAll('[data-waits-page="' + arguments[0] + '"]')].map((e) => e.dataset.waits).sort().join()`, other).then((w) => w || null), 15000).catch(() => '');
  check('its boxes wait to be told what they contain', waits === 'first,second,third', waits);
  check('each with Choose an element', (await app.exec(`return [...document.querySelectorAll('[data-waits] [data-choose-element]')].map((e) => e.textContent.trim())`)).every((w) => w === 'Choose an element'));
  await app.screenshot('designs-25a-waiting.png');

  // What is in the text of the document stands in one place only: those that boxes are to have are not printed in it.
  await remade(app, () => hook(app, 'notPrinted(arguments[0])', [ids.night, ids.snow]));
  await toPage(app, other);
  await app.click(`[data-waits-page="${other}"][data-waits="first"] [data-choose-element]`);
  await until('the list of what it can contain', () => app.exec(`return !!document.querySelector('[role=dialog] [data-contains-find]')`), 10000);
  const taken = await takenNow(app);
  check('pressed, the box is taken for this page alone and its list is open', taken?.is === 'box' && taken.holds === 'Only this page', says(taken));
  await app.keys('long night');
  await sleep(300);
  await remade(app, () => app.click(`[role=dialog] [data-contains-element="${ids.night}"]`));
  let things = await thingsOn(app);
  check('the box chosen in contains the element', things.some((thing) => thing.page === other && thing.box === 'first' && thing.place.element === ids.night), [...new Set(things.filter((t) => t.page === other).map((t) => t.box))].join());
  await app.press('Escape');
  await sleep(300);

  await toPage(app, other);
  const second = await middle(app, `[data-waits-page="${other}"][data-waits="second"]`);
  await dragTo(app, await rowOf(app, 'Snow-shoes'), second, 'designs-25a-dragged.png');
  await until('the box to contain it', async () => (await thingsOn(app)).some((thing) => thing.page === other && thing.box === 'second' && thing.place.element === ids.snow), 20000).catch(() => null);
  things = await thingsOn(app);
  check('an element dragged onto a box that waits is in it', things.some((thing) => thing.page === other && thing.box === 'second' && thing.place.element === ids.snow));
  check('and the box that is left still waits', (await app.exec(`return [...document.querySelectorAll('[data-waits-page="' + arguments[0] + '"]')].map((e) => e.dataset.waits).join()`, other)) === 'third');
  await app.press('Escape');
  await toPage(app, other);
  await app.screenshot('designs-25a-given.png');

  // ---- the first page of every chapter ----
  // The nine stand in one element that holds them all, as a part holds its chapters.
  await design(app, { levels: ['part', 'chapter'], 'uses/chapter': { page: 'text', then: ['text'], begins: 'page' } });
  const firsts = (await hook(app, 'laid()')).flatMap((laid, i) => (laid?.first && laid.every ? [i + 1] : []));
  // Those given to boxes have no pages of their own: The aurora, At table, The Fram in the ice and From the log have.
  check('the first page of every chapter is known', firsts.length === 4, firsts.join());
  const word = (await thingsOn(app)).find((thing) => thing.page === firsts.at(-1) && /^Log\d/.test(thing.words))?.words.split(' ')[0];
  const at = await wordAt(app, word ?? 'Log0');
  await click(app, at);
  await until('the word to be taken', () => takenNow(app));
  await app.panel.step('page');
  await until('the page to be taken', async () => (await takenNow(app))?.is === 'page');
  await openDesigns(app);
  const every = await app.exec(`return document.querySelector('${D} [role=radio]:last-child')?.getAttribute('aria-label')`);
  check('of the first page of a chapter it holds for the first page of every chapter', every === 'The first page of every chapter', every);
  await app.click(`${D} [role=radio]:last-child`);
  await app.screenshot('designs-15-every-chapter.png');
  await remade(app, () => app.click(`${D} [data-design="picture-over-the-page"]`));
  const after = await hook(app, 'laid()');
  const theirs = after.flatMap((laid, i) => (laid?.first && laid.every ? [`${i + 1}:${laid.design}`] : []));
  check('every chapter begins on a page of that design', theirs.length === 4 && theirs.every((one) => one.endsWith(':picture-over-the-page')), theirs.join());
  await app.press('Escape');
  await toPage(app, firsts.at(-1));
  await app.screenshot('designs-15-chapters.png');
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('designs-failed.png').catch(() => {});
} finally {
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
