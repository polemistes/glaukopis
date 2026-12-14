// Elements dragged to the pages, a text dragged out of the text, and a text
// through several boxes (typesetting anew, step 19, sketches 18 to 21b). Two
// pages are laid by the hook, as `laid-pages.mjs` lays them: the first with
// a box for "The aurora", one for "The bear" and an empty one; the second
// with two more boxes for "The aurora" and one for the running text. An
// element is dragged from the list onto the empty box, which then contains
// it, and another onto the page where no box is, where a box is drawn for
// it, as wide as the column; a heading taken on the pages is dragged out of
// the text and has a box of its own. A box of "The aurora" taken, the others
// of its text are outlined and numbered, and the bar says "Box 2 of 3";
// pressed, the boxes are pressed in another order, which the text then runs
// in, and which one undo takes back. A ground said for all boxes of "The
// aurora" is said of each.
// Screenshots in e2e/output/through-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { bar, broughtIn, click, drawn, letGo, maps, pointer, remade, says, scroller, stamps, thingsOn, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-through-'));
const told = (id, count) =>
  Array.from({ length: count }, (_, p) => `${id}${p} begins, ${'and the ice lay still about the ship until the day was ending. '.repeat(3 + (p % 3))}`).join('\n\n');
writeFileSync(
  join(desk, 'north.md'),
  `---\ntitle: The North\n---\n\n# The aurora\n\n${told('Aurora', 12)}\n\n# The bear\n\n${told('Bear', 3)}\n\n# The dogs let loose\n\n${told('Dog', 2)}\n\n# At table\n\n${told('Table', 2)}\n\n# The long night\n\n${told('Night', 5)}\n\n# From the log\n\n${told('Log', 8)}\n`,
);

const LIST = '[data-projects-pane] .list';
const documentRow = `Array.from(document.querySelectorAll('${LIST} .row.project')).find((r) => r.querySelector('.name')?.textContent.trim() === 'The North')`;
/** Where the row of an element of the document stands in the list, unfolded. */
async function rowOf(app, name) {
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
     if (!row) return null; const b = row.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) };`,
    name,
  );
}

/** Brings a page into view, and says where a part of it in points stands in the window. */
async function onView(app, n, part) {
  await app.exec(
    `const s = ${scroller}; const page = s.querySelector('[data-page="' + arguments[0] + '"]');
     const p = s.querySelector('[data-page="' + arguments[0] + '"]'); if (p) s.scrollTop += p.getBoundingClientRect().top - s.getBoundingClientRect().top - 12;`,
    n,
  );
  await sleep(300);
  await drawn(app);
  return app.execAsync(
    `const p = ${scroller}.querySelector('[data-page="' + arguments[0] + '"]'); if (!p) return null;
     const [w] = await window.__glaukopisPages.word(arguments[0], ''); const r = p.getBoundingClientRect(); const k = r.width / w.page.width;
     const { x, y, width = 0, height = 0 } = arguments[1];
     return { x: Math.round(r.left + (x + width / 2) * k), y: Math.round(r.top + (y + height / 2) * k), left: r.left + x * k, top: r.top + y * k, width: width * k, height: height * k };`,
    n,
    part,
  );
}
/** A box of a page by its name, as its map has it. */
const boxOf = async (app, n, name) => (await maps(app, [n]))[0].boxes.find((box) => box.name === name);

/** Drags from one point of the window to another; a picture is made while it is held over the other. */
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

/** The box that is taken, by the path out to it in the bar. */
async function takeBox(app, n, name) {
  const at = await onView(app, n, await boxOf(app, n, name));
  await click(app, at);
  await app.exec(`const s = [...document.querySelectorAll('[data-taken-bar] .path button')].find((b) => b.textContent.trim() === 'Box'); if (s) s.click();`);
  return until(`the box ${name} taken`, async () => {
    const b = await bar(app);
    return b?.is === 'box' ? b : null;
  });
}
/** The first paragraph of a text that stands in a box of a page. */
const firstIn = (things, n, box) => things.find((thing) => thing.page === n && thing.box === box && thing.lines)?.place.steps[0]?.block ?? null;

const app = await App.launch({ width: 1440, height: 900 });
try {
  await app.installErrorHook();
  await broughtIn(app, 'The North', join(desk, 'north.md'));
  const before = await thingsOn(app);
  const of = (words) => before.find((thing) => thing.words.startsWith(words))?.place.element;
  const ids = { aurora: of('The aurora'), bear: of('The bear'), dogs: of('The dogs'), table: of('At table'), night: of('The long night') };
  check('each is an element of its own', new Set(Object.values(ids)).size === 5 && !Object.values(ids).includes(undefined), JSON.stringify(ids));
  const letters = { style: { size: 8, lineSpacing: 10 } };
  const element = (id, more) => ({ carries: { element: id }, ...letters, ...more });
  await remade(app, () =>
    app.exec(`window.__glaukopisPages.design(arguments[0])`, {
      'uses/all': { page: 'first', then: ['second', 'text'] },
      'pages/first': {
        boxes: {
          text: null,
          aurora: element(ids.aurora, { inner: 0, width: 200, top: 0, height: 300 }),
          bear: element(ids.bear, { outer: 0, width: 150, top: 0, height: 300 }),
          aside: { carries: 'nothing', empty: true, ground: '#e0eaf0', ...letters, inner: 40, width: 220, top: 340, height: 130 },
        },
      },
      'pages/second': {
        boxes: {
          text: null,
          one: element(ids.aurora, { inner: 0, width: 170, top: 0, height: 230 }),
          two: element(ids.aurora, { outer: 0, width: 170, top: 0, height: 230 }),
          rest: { carries: 'text', ...letters, inner: 0, outer: 0, top: 260, foot: 0 },
        },
      },
    }),
  );
  const laid = (await maps(app, [1, 2])).map((map) => map.boxes.map((box) => box.name).sort().join(' '));
  check('the two pages are laid', laid[0].includes('aside') && laid[1].includes('two'), laid.join(' | '));
  await app.exec(`${scroller}.scrollTop = 0`);
  await drawn(app);
  await app.screenshot('through-laid.png');

  // ---- an element from the list onto a box ----
  const aside = await onView(app, 1, await boxOf(app, 1, 'aside'));
  await dragTo(app, await rowOf(app, 'The dogs let loose'), aside, 'through-18-over-a-box.png');
  await until('the box to contain it', async () => (await thingsOn(app)).some((thing) => thing.page === 1 && thing.box === 'aside' && thing.place.element === ids.dogs), 20000);
  check('an element dragged from the list onto a box is in that box', true);
  let taken = await until('the box taken', async () => ((await bar(app))?.is === 'box' ? bar(app) : null)).catch(() => null);
  check('and that box is taken', says(taken).includes('Dogs') || says(taken).includes('dogs'), says(taken));
  await drawn(app);
  await app.screenshot('through-18-in-the-box.png');
  await letGo(app);

  // ---- an element from the list onto the page, where no box is ----
  const rest = await boxOf(app, 2, 'rest');
  const low = await onView(app, 2, { x: rest.x + 20, y: rest.y + 120, width: 0, height: 0 });
  await dragTo(app, await rowOf(app, 'At table'), low, 'through-18-over-the-page.png');
  const table = await until('a box drawn for it', async () =>
    (await app.exec(`return window.__glaukopisPages.drawn()`)).find((one) => one.said?.carries?.element === ids.table) ?? null);
  check('dropped where no box is, a box is drawn that contains it', !!table, JSON.stringify(table?.said));
  check('with no height, and the text going round it', table && table.said.height === undefined && table.said.away > 0 && table.said.width > 50, JSON.stringify(table?.said));
  taken = await until('the drawn box taken', async () => ((await bar(app))?.is === 'box' ? bar(app) : null)).catch(() => null);
  check('and it is taken', !!taken, says(taken));
  await drawn(app);
  await app.screenshot('through-18-drawn.png');
  await letGo(app);

  // ---- a text out of the text it stands in ----
  const heading = await wordAt(app, 'long');
  await click(app, heading);
  taken = await bar(app);
  check('a heading on the pages is taken', taken?.is === 'thing', says(taken));
  const page = heading.page;
  const map = (await maps(app, [page]))[0];
  const textBox = map.boxes.find((box) => box.carries === 'text');
  const there = await onView(app, page, { x: textBox.x + textBox.width - 40, y: textBox.y + textBox.height - 160, width: 0, height: 0 });
  const from = await wordAt(app, 'long');
  await dragTo(app, from, there, 'through-20-dragged.png');
  const night = await until('a box drawn for the heading', async () =>
    (await app.exec(`return window.__glaukopisPages.drawn()`)).find((one) => one.said?.carries?.element === ids.night) ?? null).catch(() => null);
  check('dragged out of the text, it has a box of its own', !!night, JSON.stringify(night?.said));
  await drawn(app);
  const after = await thingsOn(app);
  const inBox = after.filter((thing) => thing.place.element === ids.night).map((thing) => thing.box);
  check('and it stands in that box alone, out of the running text', inBox.length > 0 && inBox.every((box) => box === night?.box), inBox.join());
  await app.screenshot('through-20a-its-box.png');
  await letGo(app);

  // ---- the boxes of a text, numbered ----
  taken = await takeBox(app, 2, 'one');
  await sleep(600);
  const numbered = await app.exec(`return [...document.querySelectorAll('[data-numbered]')].map((e) => e.dataset.boxName + ' ' + e.dataset.numbered)`);
  check('the boxes of the text of a box that is taken are numbered', numbered.length >= 2 && numbered.includes('one 2'), numbered.join(', '));
  const boxOfText = await until('Box 2 of 3', () => app.exec(`return document.querySelector('[data-box-of]')?.textContent.trim() ?? null`)).catch(() => null);
  check('the bar says which of them it is', /Box\s*2\s*of\s*3/.test(boxOfText ?? ''), String(boxOfText));
  await app.screenshot('through-21-numbered.png');

  // ---- another order, said by hand ----
  let things = await thingsOn(app);
  const was = [firstIn(things, 2, 'one'), firstIn(things, 2, 'two')];
  check('the text runs through the boxes of a page as they are drawn', was[0] !== null && was[1] !== null && was[0] < was[1], was.join());
  await app.click('[data-box-of]');
  await app.waitFor('[data-order-bar]', 4000);
  await click(app, await onView(app, 1, await boxOf(app, 1, 'aurora')));
  await click(app, await onView(app, 2, await boxOf(app, 2, 'two')));
  const pressed = await app.exec(`return [...document.querySelectorAll('[data-ordered]')].map((e) => e.dataset.ordered).join()`);
  check('the boxes are numbered as they are pressed, the rest not yet', pressed === '1,?,2' || pressed.split(',').sort().join() === '1,2,?', pressed);
  await app.screenshot('through-21a-pressed.png');
  await click(app, await onView(app, 2, await boxOf(app, 2, 'one')));
  await remade(app, () => app.click('[data-order-done]'));
  await sleep(500);
  things = await thingsOn(app);
  const now = [firstIn(things, 2, 'one'), firstIn(things, 2, 'two')];
  check('the text runs through them in the order they were pressed', now[1] !== null && now[0] !== null && now[1] < now[0], now.join());
  taken = await bar(app);
  check('and the box is taken again', taken?.is === 'box', says(taken));
  await app.screenshot('through-21a-ordered.png');
  await remade(app, () => app.keys(['Control', 'z']));
  things = await thingsOn(app);
  const undone = [firstIn(things, 2, 'one'), firstIn(things, 2, 'two')];
  check('one undo takes the whole order back', undone[0] < undone[1], undone.join());

  // ---- a ground for all boxes of a text ----
  await letGo(app).catch(() => {});
  await takeBox(app, 2, 'two');
  await app.click('[data-everything-open]');
  await app.waitFor('[data-everything]', 4000);
  await app.click('[data-everything] [data-holds]');
  await app.waitFor('.menu [role^="menuitem"]');
  const places = await app.exec(`return [...document.querySelectorAll('.menu [role^="menuitem"]')].map((e) => e.textContent.trim())`);
  check('where it holds has all boxes of the text', places.some((p) => p.includes('All boxes of “The aurora”')), places.join(' | '));
  await app.clickText('.menu [role^="menuitem"]', 'All boxes of “The aurora”');
  await sleep(300);
  if (!(await app.exec(`return document.querySelector('[data-everything] [data-group-head="ground"]')?.ariaExpanded === 'true'`)))
    await app.click('[data-everything] [data-group-head="ground"]');
  await sleep(200);
  await app.click('[data-everything] [data-group="ground"] [data-setting="ground"] button');
  await sleep(300);
  const were = await stamps(app);
  await app.exec(`[...document.querySelectorAll('[data-colour^="#"]')].at(2)?.click()`);
  await until('the pages made anew', async () => (await stamps(app)) !== were);
  await app.press('Escape');
  await sleep(300);
  await drawn(app);
  await app.screenshot('through-21b-all-boxes.png');
  // Another of its boxes says the same, there.
  await app.press('Escape');
  await sleep(200);
  await letGo(app).catch(() => {});
  await takeBox(app, 1, 'aurora');
  await app.click('[data-everything-open]');
  await app.waitFor('[data-everything] [data-setting="ground"]', 4000).catch(() => {});
  if (!(await app.exec(`return document.querySelector('[data-everything] [data-group-head="ground"]')?.ariaExpanded === 'true'`)))
    await app.click('[data-everything] [data-group-head="ground"]');
  await sleep(300);
  const ground = await app.exec(`const row = document.querySelector('[data-everything] [data-setting="ground"]'); return row ? { said: !!row.dataset.said, holds: document.querySelector('[data-everything] [data-holds] span')?.textContent ?? '' } : null`);
  check('a ground said for all boxes of a text is said of each', !!ground?.said && ground.holds.includes('All boxes'), JSON.stringify(ground));
  await app.screenshot('through-21b-another.png');
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('through-failed.png').catch(() => {});
} finally {
  const errors = await app.exec(`return window.__glaukopisErrors ?? []`).catch(() => []);
  check('no errors in the page', !errors?.length, JSON.stringify(errors).slice(0, 400));
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
