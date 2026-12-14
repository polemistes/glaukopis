// Boxes that are drawn on single pages (typesetting anew, step 19), as the
// engine keeps them: drawn here by the hook, as the pointer draws them, each
// kept as one adjustment. A box that names an element written elsewhere
// stands on the page it was drawn on, with that element in it and out of the
// text; one that names an element which begins on its page goes with that;
// what has no room goes on in the next box that names it; a box says which
// style its text is of; undone, the text is as it was. And a poster: a
// document of a few elements, each given to a box, is one page.
// Screenshots in e2e/output/drawn-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, drawn, maps, remade, scroller, thingsOn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-drawn-'));
const told = (id, count) =>
  Array.from({ length: count }, (_, p) => `${id}${p} begins, ${'and the ice lay still about the ship until the day was ending. '.repeat(3 + (p % 3))}`).join('\n\n');
writeFileSync(
  join(desk, 'north.md'),
  `---\ntitle: The North\n---\n\n# The aurora\n\n${told('Aurora', 16)}\n\n# The dogs let loose\n\n${told('Dog', 3)}\n\n# The bear\n\n${told('Bear', 6)}\n\n# The song\n\nPut me in the boiling pot, and shut me down tight.\n`,
);
writeFileSync(
  join(desk, 'festival.md'),
  `---\ntitle: Festival\n---\n\n# Midwinter\n\nThree nights of music by the harbour.\n\n# When\n\nFrom the fifth of February.\n\n# Small print\n\nBring warm clothes. Children come free.\n`,
);

const hook = (app, call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const draw = (app, page, said) => remade(app, () => hook(app, 'draw(arguments[0], arguments[1])', page, said));
const undo = (app) => remade(app, () => app.keys(['Control', 'z']));
const beside = (carries, more = {}) => ({ carries, away: 8, inset: 6, ground: '#e3ecf0', style: { size: 8, lineSpacing: 10.5 }, ...more });

const app = await App.launch({ width: 1440, height: 900 });
try {
  await app.installErrorHook();
  await broughtIn(app, 'The North', join(desk, 'north.md'));
  const before = await thingsOn(app);
  const first = (words) => before.find((thing) => thing.words.startsWith(words));
  const ids = { aurora: first('The aurora')?.place.element, dogs: first('The dogs')?.place.element, bear: first('The bear')?.place.element, song: first('The song')?.place.element };
  check('each is an element of its own', new Set(Object.values(ids)).size === 4 && !Object.values(ids).includes(undefined), JSON.stringify(ids));
  const pages = (await maps(app)).length;
  check('the dogs are written on a later page than the first', first('The dogs').page > 1 && pages > 2, `page ${first('The dogs')?.page} of ${pages}`);

  // ---- a box on the first page, for an element that was written elsewhere ----
  await draw(app, 1, beside({ element: ids.dogs }, { inner: 180, width: 150, top: 30, height: 230 }));
  let now = await thingsOn(app);
  const on = (word, all = now) => [...new Set(all.filter((thing) => thing.words.includes(word)).map((thing) => `${thing.page}.${thing.carries ?? thing.box}`))];
  const boxOf = async (page, id) => (await maps(app, [page]))[0].boxes.find((box) => box.said === id);
  let box = await boxOf(1, ids.dogs);
  check('it stands on the page it was drawn on, with that element in it', !!box?.drawn && box.carries === 'element' && box.things.length > 0, JSON.stringify({ ...box, things: box?.things.length }));
  check('where it was drawn', !!box && Math.abs(box.width - 150) < 0.5 && Math.abs(box.height - 230) < 0.5, `${box?.x} ${box?.y} ${box?.width} ${box?.height}`);
  check('and that is out of the text it was written in', now.filter((thing) => thing.words.startsWith('Dog')).every((thing) => thing.page === 1 && thing.box === box.name), on('Dog0').join());
  check('the text after it has closed up', (first('The bear').page >= now.find((thing) => thing.words.startsWith('The bear')).page));
  const boxed = await hook(app, 'boxed()');
  check('the window is told on which page it has its box', JSON.stringify(boxed[ids.dogs]) === '[1,1]', JSON.stringify(boxed));
  const all = await hook(app, 'boxes(arguments[0])', ids.dogs);
  check('and of all boxes that name it', all.length === 1 && all[0].page === 1 && all[0].drawn && !all[0].empty, JSON.stringify(all));
  check('the map of a page tells the columns of nothing that has one', (await maps(app, [1]))[0].boxes.every((b) => !b.columns));
  await app.exec(`${scroller}.scrollTop = 0`);
  await drawn(app);
  await app.screenshot('drawn-elsewhere.png');

  // ---- what has no room goes on in the next box that names it ----
  await draw(app, 1, beside({ element: ids.dogs }, { inner: 180, width: 150, top: 30, height: 60 }));
  // The first is the larger: take it away, so that the small one and a second on the next page have the text.
  const drawnNow = await hook(app, 'drawn()');
  check('two boxes are kept, each as one adjustment', drawnNow.length === 2 && drawnNow.every((one) => one.drawn && one.on === 'box'), JSON.stringify(drawnNow.map((one) => one.box)));
  await undo(app);
  await undo(app);
  check('undone, nothing is drawn and the text is as it was', (await hook(app, 'drawn()')).length === 0 && (await thingsOn(app)).find((thing) => thing.words.startsWith('The dogs')).box === 'text');
  await draw(app, 1, beside({ element: ids.dogs }, { inner: 180, width: 150, top: 30, height: 70 }));
  box = await boxOf(1, ids.dogs);
  const full = await app.exec(`return [...document.querySelectorAll('.pages-view [data-trouble], .pages-tools [data-trouble], [data-troubles] *')].map((e) => e.textContent).join(' ')`);
  await draw(app, 2, beside({ element: ids.dogs }, { inner: 180, width: 150, top: 200, height: 260 }));
  now = await thingsOn(app);
  const through = await hook(app, 'boxes(arguments[0])', ids.dogs);
  // A paragraph that is divided between the two is in both.
  check('it goes on in the next box that names it', through.length === 2 && through[0].page === 1 && through[1].page === 2 && on('Dog0')[0] === `1.${box.name}` && on('Dog2').every((at) => at.startsWith('2.')), `${on('Dog0')} ${on('Dog2')} ${full}`);
  check('and the list has both pages', JSON.stringify((await hook(app, 'boxed()'))[ids.dogs]) === '[1,2]');
  await app.screenshot('drawn-goes-on.png');
  await undo(app);
  await undo(app);

  // ---- one that goes with what it names ----
  const bearAt = (await thingsOn(app)).find((thing) => thing.words.startsWith('The bear')).page;
  await draw(app, bearAt, beside({ element: ids.bear }, { inner: 0, width: 150, top: 300, height: 200, textStyle: 'quote' }));
  const kept = (await hook(app, 'drawn()'))[0];
  check('a box for what begins on its page is kept by that, with no letter', kept?.element === ids.bear && !kept.from, JSON.stringify({ element: kept?.element, from: kept?.from }));
  now = await thingsOn(app);
  box = await boxOf(bearAt, ids.bear);
  check('and stands on that page', !!box?.drawn && on('Bear0').join() === `${bearAt}.${box.name}`, on('Bear0').join());
  const style = box?.things.find((thing) => thing.kind === 'text' && thing.place.steps[0] !== 'name')?.style;
  check('its text is of the style that the box says', style === 'quote', String(style));
  // Something written before it moves the box with it.
  await app.exec(`${scroller}.scrollTop = 0`);
  await drawn(app);
  await app.screenshot('drawn-with-its-own.png');
  await undo(app);

  // ---- a poster ----
  await broughtIn(app, 'Festival', join(desk, 'festival.md'));
  const few = await thingsOn(app);
  const of = (words) => few.find((thing) => thing.words.startsWith(words))?.place.element;
  const parts = [of('Midwinter'), of('When'), of('Small print')];
  check('the poster has three elements', parts.every(Boolean) && new Set(parts).size === 3, JSON.stringify(parts));
  await draw(app, 1, { carries: { element: parts[0] }, inner: 0, top: 60, width: 300, height: 140, away: 6, style: { size: 26, lineSpacing: 30 } });
  await draw(app, 1, { carries: { element: parts[1] }, inner: 40, top: 240, width: 260, height: 90, away: 6, ground: '#f0e6d2', inset: 10 });
  await draw(app, 1, { carries: { element: parts[2] }, inner: 0, top: 420, width: 200, height: 60, away: 6, style: { size: 8, lineSpacing: 10 } });
  const poster = await maps(app);
  const boxes = poster[0].boxes.filter((b) => b.drawn && b.things.length);
  check('each has its box, and the poster is one page', poster.length === 1 && boxes.length === 3, `${poster.length} pages, ${boxes.map((b) => b.said).join()}`);
  check('each box is kept by the element that it names', (await hook(app, 'drawn()')).every((one) => one.element === one.said.carries.element && !one.from));
  // What the document says of itself, its title, stands in the text, and nothing of the three.
  const left = poster[0].boxes.filter((b) => b.carries === 'text').flatMap((b) => b.things.map((thing) => thing.place.element));
  check('nothing of them is left in the text', left.every((id) => !parts.includes(id)), JSON.stringify(left));
  await app.exec(`${scroller}.scrollTop = 0`);
  await drawn(app);
  await app.screenshot('drawn-poster.png');
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('drawn-failed.png').catch(() => {});
} finally {
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
