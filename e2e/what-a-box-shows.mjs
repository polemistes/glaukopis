// What a box shows is printed text like any other. Any element of the running text can be chosen under Contains: it is
// taken out of the main text by that alone, looks so in the outline and in the text, is counted as before, and can be
// referred to. What was drawn beside it stays on its page. Its box deleted, it is not printed, and one undo brings back
// both: until then it is only in boxes, and in none. Not printed in its menu takes it off the pages, and it is there again
// when that is turned off. A word written in
// a new box that is put on all pages is the same on each, and so is one that is written in an empty box of all pages.
// Screenshots in e2e/output/shows-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, click, drawn, letGo, maps, placeSaid, pointer, remade, takenNow, thingsOn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-shows-'));
const told = (id, count) =>
  Array.from({ length: count }, (_, p) => `${id}${p} begins, ${'and the ice lay still about the ship until the day was ending. '.repeat(3)}`).join('\n\n');
writeFileSync(
  join(desk, 'paper.md'),
  `---\ntitle: The paper\n---\n\n# The harbour\n\n${told('Harbour', 4)}\n\n# The ferry\n\n${told('Ferry', 2)}\n\n# The weather\n\n${told('Weather', 40)}\n`,
);

const hook = (app, call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const undo = (app) => remade(app, () => app.keys(['Control', 'z']));
const boxNow = async (app, page, name) => (await maps(app, [page]))[0].boxes.find((b) => b.name === name);
/** Every box of a name, by the pages that it is on, with the first words in it. */
const boxesOf = async (app, name) =>
  (await thingsOn(app)).filter((thing) => thing.box === name).map((thing) => [thing.page, thing.words.slice(0, 20)]);

/** A point of a page, in points from its corner, in the window. */
const onView = (app, n, { x, y }) =>
  app.execAsync(
    `const [n, x, y] = arguments;
     const at = document.querySelector('.pages-view [data-page="' + n + '"]');
     at.scrollIntoView({ block: 'start' });
     await new Promise((done) => setTimeout(done, 200));
     const r = at.getBoundingClientRect(), k = r.width / window.__glaukopisPages.sizes()[n - 1][0];
     return { x: Math.round(r.left + x * k), y: Math.round(r.top + y * k) };`,
    n,
    x,
    y,
  );
/** Takes a box by its line in Layers, with its page before it. */
async function takeBox(app, n, name) {
  await letGo(app);
  const { height } = await app.exec(`return { height: window.__glaukopisPages.sizes()[arguments[0] - 1][1] }`, n);
  await click(app, await onView(app, n, { x: 6, y: height / 2 }));
  await until('the page to be taken', async () => (await takenNow(app))?.is === 'page');
  await app.panel.layer(name);
  return until(`the box ${name} taken`, async () => ((await takenNow(app))?.is === 'box' ? takenNow(app) : null));
}
/** Draws what was chosen in the menu Add. */
async function drawOn(app, n, from, to) {
  const a = await onView(app, n, from);
  const b = await onView(app, n, to);
  await pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x: a.x, y: a.y },
    { type: 'pointerDown', button: 0 },
    { type: 'pause', duration: 60 },
    ...[1, 2, 3, 4].map((i) => ({
      type: 'pointerMove',
      origin: 'viewport',
      x: Math.round(a.x + ((b.x - a.x) * i) / 4),
      y: Math.round(a.y + ((b.y - a.y) * i) / 4),
      duration: 40,
    })),
  ]);
  await sleep(200);
  await remade(app, () => pointer(app, [{ type: 'pointerUp', button: 0 }]));
}
const rows = (app) =>
  app.exec(
    `return [...document.querySelectorAll('[role=dialog] [data-contains-element]')].map((e) => [e.querySelector('.what')?.textContent.trim(), e.getAttribute('aria-disabled') === 'true'])`,
  );
/** The outline of the text: each name, and whether it is struck out. */
const outline = (app) =>
  app.exec(
    `return [...document.querySelectorAll('[data-outline]')].map((e) => [e.querySelector('.name')?.textContent.trim(), e.classList.contains('pale')])`,
  );
const wordsCounted = (app) =>
  app.exec(`return [...document.querySelectorAll('.text-view footer span')].map((s) => s.textContent.trim()).find((s) => /words/.test(s)) ?? null`);

const app = await App.launch({ width: 1440, height: 900, panel: true });
try {
  await app.installErrorHook();
  await broughtIn(app, 'The paper', join(desk, 'paper.md'));
  const of = async (words) => (await thingsOn(app)).find((thing) => thing.words.startsWith(words))?.place.element;
  const ids = { harbour: await of('The harbour'), ferry: await of('The ferry'), weather: await of('The weather') };
  await app.view('text');
  await sleep(700);
  if (!(await app.exists('[data-outline]'))) await app.keys(['Control', 'Shift', 'o']);
  await app.waitFor('[data-outline]');
  const before = await wordsCounted(app);
  await app.view('pages');
  await drawn(app);

  // ---- two boxes on the first page: one beside the text that is taken, and one that gets it ----
  const [width] = await app.exec('return window.__glaukopisPages.sizes()[0]');
  let beside, lead;
  await remade(app, async () => (beside = await hook(app, 'draw(1, arguments[0])', { carries: 'nothing', empty: true, ground: '#e3ecf0', outer: 0, top: 560, width: 80, height: 40 })));
  await remade(app, async () => (lead = await hook(app, 'draw(1, arguments[0])', { carries: 'nothing', empty: true, inner: 0, top: 0, width: 220, height: 300, away: 8 })));
  const kept = await app.execAsync(`return window.__glaukopisPages.drawn().map((one) => [one.box, one.element])`);
  check('the first box goes with the text it was drawn beside', kept.some(([box, by]) => box === beside && Object.values(ids).includes(by)), JSON.stringify(kept));
  await takeBox(app, 1, lead);
  await app.click(app.panel.within('[data-contains] button'));
  await app.waitFor('[data-contains-find]');
  await sleep(300);
  const all = await rows(app);
  check('any element of the running text can be chosen', ['The harbour', 'The ferry', 'The weather'].every((name) => all.some(([one, grey]) => one === name && !grey)), JSON.stringify(all));
  await app.screenshot('shows-list.png');
  await remade(app, () => app.click(`[data-contains-element="${ids.harbour}"]`));
  const box = await boxNow(app, 1, lead);
  check('chosen, it stands in the box', box?.said === ids.harbour && box.things.length > 0);
  check('and is out of the main text', (await thingsOn(app)).filter((thing) => thing.place.element === ids.harbour).every((thing) => thing.box === lead));
  check('what was drawn beside it is on its page still', !!(await boxNow(app, 1, beside)));
  await app.screenshot('shows-chosen.png');
  await app.click(app.panel.within('[data-contains] button'));
  await app.waitFor('[data-contains-find]');
  await sleep(300);
  await app.press('Escape');
  await sleep(200);

  // ---- as it is told of elsewhere ----
  await app.view('text');
  await sleep(900);
  let listed = await outline(app);
  check('it is not struck out in the outline', listed.some(([name, out]) => name === 'The harbour' && !out), JSON.stringify(listed));
  check('and its words are counted as before', (await wordsCounted(app)) === before, `${before}, ${await wordsCounted(app)}`);
  await app.screenshot('shows-text.png');
  await app.view('pages');
  await drawn(app);

  // ---- its box deleted, and undone ----
  await takeBox(app, 1, lead);
  await remade(app, () => app.press('Delete'));
  check('its box deleted, it is on no page', !(await thingsOn(app)).some((thing) => thing.place.element === ids.harbour));
  await app.view('text');
  await sleep(900);
  listed = await outline(app);
  check('and is only in boxes from then on, and in none', listed.some(([name, out]) => name === 'The harbour' && out) && (await app.exists(`[data-outline="${ids.harbour}"] [data-only-in-boxes]`)), JSON.stringify(listed));
  check('nor counted', (await wordsCounted(app)) !== before, String(await wordsCounted(app)));
  await app.screenshot('shows-deleted.png');
  await app.view('pages');
  await drawn(app);
  await undo(app);
  check('one undo brings it back in its box', (await boxNow(app, 1, lead))?.said === ids.harbour);
  await app.view('text');
  await sleep(900);
  check('and it is printed again', (await outline(app)).some(([name, out]) => name === 'The harbour' && !out));
  await app.view('pages');
  await drawn(app);

  // ---- Not printed, by the menu of the element ----
  await remade(app, () => hook(app, 'notPrinted(arguments[0])', [ids.harbour]));
  check('said to be not printed, it is on no page', !(await thingsOn(app)).some((thing) => thing.place.element === ids.harbour));
  await undo(app);
  check('and there again when that is taken back', (await boxNow(app, 1, lead))?.said === ids.harbour);

  // ---- the box of the main text deleted from the page ----
  await takeBox(app, 1, 'text');
  await remade(app, () => app.press('Delete'));
  const left = (await maps(app, [1]))[0].boxes.map((one) => one.name).sort();
  check('the box of the main text deleted from the page, the two others stay there', left.join() === [beside, lead].sort().join(), left.join());
  await undo(app);

  // ---- a word that is put on all pages ----
  await placeSaid(app);
  await letGo(app);
  const pages = await app.exec('return window.__glaukopisPages.stamps().length');
  await app.click('[data-pages-add]');
  await app.waitFor('.menu');
  await sleep(150);
  await app.clickText('.menu [role^="menuitem"]', 'Text box');
  await sleep(150);
  await drawOn(app, 1, { x: 40, y: 12 }, { x: width - 40, y: 40 });
  await until('the box to be written in', () => app.exec(`return !!document.activeElement?.closest?.('[data-pen]')`));
  await app.keys('The paper of the day');
  await until('the word on the page', async () => (await thingsOn(app)).some((thing) => thing.words === 'The paper of the day'));
  await drawn(app);
  const head = (await thingsOn(app)).find((thing) => thing.words === 'The paper of the day').box;
  await takeBox(app, 1, head);
  await remade(app, () => app.panel.applies('All pages'));
  let on = await boxesOf(app, head);
  check('a word in a box that is put on all pages stands on every one', on.length === pages && on.every(([, words]) => words.startsWith('The paper')), JSON.stringify(on));
  check('as the panel says', (await app.panel.value('same')) === 'The same', String(await app.panel.value('same')));
  await app.screenshot('shows-on-all-pages.png');
  await undo(app);
  on = await boxesOf(app, head);
  check('undone in one step, it is on its page alone', on.length === 1, JSON.stringify(on));

  // ---- an empty box of all pages, written in ----
  let foot;
  await remade(app, async () => (foot = await hook(app, 'draw(1, arguments[0])', { carries: 'nothing', empty: true, from: 'page', inner: 40, top: 46, width: 200, height: 26 })));
  await takeBox(app, 1, foot);
  await app.panel.applies('All pages');
  await sleep(900);
  await drawn(app);
  const place = await boxNow(app, 1, foot);
  await letGo(app);
  const middle = { x: place.x + place.width / 2, y: place.y + place.height / 2 };
  for (let i = 0; i < 4 && !(await app.exec(`return !!document.querySelector('.pages-view [data-pen]')`)); i++) await click(app, await onView(app, 1, middle));
  await app.keys('Late news');
  await until('what was written on the pages', async () => (await boxesOf(app, foot)).length > 0);
  await sleep(600);
  on = await boxesOf(app, foot);
  check('the first letters in an empty box of all pages are the same on each', on.length === pages && on.every(([, words]) => words === 'Late news'), JSON.stringify(on));
  await app.screenshot('shows-first-letters.png');
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('shows-failed.png').catch(() => {});
} finally {
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
