// What is told of a page (typesetting anew, step 20; sketches 9, 11 and 22).
// A box drawn too small for the element it contains has a red sign, the panel
// says how many lines of it are left over, and pressed another box is drawn that
// it goes on in. One that cannot go on is marked as full, says so in words, and is
// mended by each of its ways: the text made smaller, the box made larger by its
// corner, and left as it is, the mark staying. A picture placed
// under a heading that begins its page leaves the heading alone: that is said
// at once beside it, and mended by making the picture smaller. Lines, words
// and a space adjusted by hand on a page are listed from the page's own three
// dots: one is shown on the page while it is pointed at, one is let go from
// the list, one that no longer applies stands apart with why, and the whole
// document is listed page by page. Each picture is looked at.
// Screenshots in e2e/output/told-<what>.png.
//
//     node e2e/pages-told.mjs
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { takenNow, broughtIn, click, clickInto, drawn, maps, pointer, remade, scroller, thingsOn, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-told-'));
const told = (id, count) =>
  Array.from({ length: count }, (_, p) => `${id}${p} begins, ${'and the ice drifted north as the dogs slept beside the tent in the long blue light. '.repeat(3 + (p % 3))}`).join('\n\n');
writeFileSync(
  join(desk, 'north.md'),
  `---\ntitle: The North\n---\n\n# The aurora\n\n${told('Aurora', 5)}\n\n# The bear\n\n${told('Bear', 7)}\n\n# Spring and neap\n\n![The bay at low water](Bay.jpg)\n\n${told('Neap', 5)}\n\n# The log\n\n${told('Log', 8)}\n`,
);
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(desk, 'Bay.jpg'));

const app = await App.launch({ width: 1440, height: 900, panel: true });
const pages = (call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const telling = (call, ...args) => app.execAsync(`return await window.__glaukopisTold.${call}`, ...args);
const undo = () => remade(app, () => app.keys(['Control', 'z']));
const mapOf = async (n) => (await maps(app, [n]))[0];
const sizeOf = async (n) => (await pages('sizes()'))[n - 1];
const wordsShown = () => app.exec(`return document.querySelector('[data-told-words] p')?.textContent.replace(/\\s+/g, ' ').trim() ?? null`);

/** Brings a page into view, its top a little under the top of the view. */
async function toPage(n) {
  for (let i = 0; i < 2; i++) {
    await app.exec(
      `const s = ${scroller}; const p = s.querySelector('[data-page="' + arguments[0] + '"]');
       if (p) s.scrollTop += p.getBoundingClientRect().top - s.getBoundingClientRect().top - 16;
       else s.scrollTop = Math.max(0, (arguments[0] - 2) * 600);`,
      n,
    );
    await sleep(300);
  }
  await drawn(app);
}

/** A point of a page, in points, as a point of the window. */
const at = async (n, x, y) => {
  const size = await sizeOf(n);
  return app.exec(
    `const p = document.querySelector('[data-page="' + arguments[0] + '"]').getBoundingClientRect();
     return { x: Math.round(p.left + (arguments[1] / arguments[3]) * p.width), y: Math.round(p.top + (arguments[2] / arguments[4]) * p.height), k: p.width / arguments[3] };`,
    n,
    x,
    y,
    size[0],
    size[1],
  );
};
/** The middle of something in the window, where it is there. */
const middleOf = (selector) =>
  app.exec(`const r = document.querySelector(arguments[0])?.getBoundingClientRect(); return r && { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`, selector);

/** What is told of the pages beside them, and the one of a kind. */
const toldNow = () => telling('told()');
const overNow = async () => (await toldNow()).find((one) => one.kind === 'over') ?? null;
const brokenNow = async () => (await toldNow()).find((one) => one.kind === 'broken') ?? null;

/** Presses the mark of what is told, where its words are not shown already (as of a box that is taken), and waits for them. */
async function openMark(kind) {
  if (await wordsShown()) return wordsShown();
  await app.click(`[data-told-mark="${kind}"]`);
  return until('its words to be shown', wordsShown, 5000).catch(async (err) => {
    const over = await app.exec(
      `const m = document.querySelector('[data-told-mark="${kind}"]'); const r = m.getBoundingClientRect();
       const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
       return { on: m.getAttribute('aria-expanded'), at: e?.outerHTML.slice(0, 200) };`,
    );
    console.log('mark', JSON.stringify(over), 'shown', await telling('shown()'));
    throw err;
  });
}

try {
  await app.installErrorHook();
  await broughtIn(app, 'The North', join(desk, 'north.md'));
  check('the pages are those of this build, which tells of them', await app.exec(`return !!window.__glaukopisTold`));
  const before = await thingsOn(app);
  const of = (words) => before.find((thing) => thing.words.startsWith(words))?.place.element;
  const ids = { bear: of('The bear'), neap: of('Spring and neap'), log: of('The log') };
  check('each is an element of its own', Object.values(ids).every((id) => id), JSON.stringify(ids));
  check('nothing is told where nothing is adjusted', (await toldNow()).length === 0 && !(await app.exists('[data-told-mark]')));

  // ==== a box whose text goes on in another ====
  await remade(app, () =>
    pages('draw(1, arguments[0])', {
      carries: { element: ids.bear },
      outer: 0,
      top: 0,
      width: 170,
      height: 150,
      away: 8,
      inset: 6,
      ground: '#e3ecf0',
      style: { size: 9, lineSpacing: 12 },
    }),
  );
  let over = await until('the box to be told full', overNow);
  check('a box too small for its element is told full, with what it contains and how many lines are left over', over.page === 1 && over.contains === ids.bear && over.lines > 10, JSON.stringify(over));
  await toPage(1);
  check('it has the red sign of a text that is left over, and no words of a warning', (await app.exists('[data-go-on]')) && !(await app.exists('[data-told-mark]')) && !(await wordsShown()));
  await app.screenshot('told-full-sign');

  // Going on in another box, drawn on the next page.
  await app.click('[data-go-on]');
  await until('the box to be taken', async () => (await takenNow(app))?.is === 'box');
  check('pressed, the box is taken, and the panel says how many lines are left over', (await takenNow(app)).facts.some((fact) => /^\d+ lines left over$/.test(fact)), JSON.stringify((await takenNow(app)).facts.slice(0, 4)));
  await toPage(2);
  const [a, b] = [await at(2, 80, 120), await at(2, 400, 600)];
  await pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x: a.x, y: a.y },
    { type: 'pointerDown', button: 0 },
    { type: 'pause', duration: 60 },
    ...[1, 2, 3, 4, 5, 6].map((i) => ({ type: 'pointerMove', origin: 'viewport', x: Math.round(a.x + ((b.x - a.x) * i) / 6), y: Math.round(a.y + ((b.y - a.y) * i) / 6), duration: 40 })),
  ]);
  await sleep(200);
  await remade(app, () => pointer(app, [{ type: 'pointerUp', button: 0 }]));
  await app.cmd('DELETE', '/actions');
  const boxes = (await pages('drawn()')).filter((one) => one.said.carries?.element === ids.bear);
  over = await overNow();
  check('a box drawn then contains the same, and the text goes on in it', boxes.length === 2 && !over, `${boxes.length} ${JSON.stringify(over)}`);
  const bearBoxes = await pages('boxes(arguments[0])', ids.bear);
  check('both boxes stand on the pages', bearBoxes.length === 2, JSON.stringify(bearBoxes));
  await app.screenshot('told-full-another');
  await undo();
  await undo();
  check('undone, nothing is told', !(await overNow()));

  // ==== one that cannot go on, being the same on every page, and its three ways ====
  await remade(app, () =>
    pages('draw(1, arguments[0])', {
      carries: { element: ids.bear },
      same: true,
      outer: 0,
      top: 0,
      width: 170,
      height: 150,
      away: 8,
      inset: 6,
      ground: '#e3ecf0',
      style: { size: 9, lineSpacing: 12 },
    }),
  );
  over = await until('the box to be told full', overNow);
  const fullLines = over.lines;
  await toPage(1);
  check('a mark stands beside it', (await app.exists('[data-told-mark="over"]')) && !(await app.exists('[data-go-on]')));
  check('and its words wait until it is pressed', !(await wordsShown()));
  await app.screenshot('told-full-mark');
  let words = await openMark('over');
  check('pressed, the mark says so in words', /^This box is full\. \d+ lines of “The bear” are left over and not printed\.$/.test(words), words);
  check('with the ways to mend it', JSON.stringify(await telling('mends()')) === JSON.stringify(['larger', 'smaller-text', 'leave']));
  await app.screenshot('told-full');

  // Made smaller.
  await remade(app, () => app.click('[data-mend="smaller-text"]'));
  let said = (await pages('drawn()'))[0].said;
  over = await overNow();
  check('Make the text smaller says how small it may be made, and less or nothing is left over', said.shrink > 0 && said.shrink < 1 && (!over || over.lines < 10), `${said.shrink} ${JSON.stringify(over)}`);
  await app.screenshot('told-full-smaller');
  await undo();
  check('undone, it is full again', (await overNow())?.lines > 10);
  check('and taken still, it says so beside it', !!(await wordsShown()));

  // Made larger, by its corner.
  await openMark('over');
  await app.click('[data-mend="larger"]');
  await until('the box to be taken', async () => (await takenNow(app))?.is === 'box');
  check('Make the box larger takes it, with its corners to drag', await app.exists('[data-box-handle="foot-right"]'));
  check('and its words are not said again while it is taken', !(await wordsShown()));
  const corner = await middleOf('[data-box-handle="foot-right"]');
  const k = (await at(1, 0, 0)).k;
  await pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x: corner.x, y: corner.y },
    { type: 'pointerDown', button: 0 },
    { type: 'pointerMove', origin: 'viewport', x: corner.x, y: corner.y + Math.round(200 * k), duration: 80 },
    { type: 'pointerMove', origin: 'viewport', x: corner.x, y: corner.y + Math.round(420 * k), duration: 80 },
  ]);
  await sleep(200);
  await remade(app, () => pointer(app, [{ type: 'pointerUp', button: 0 }]));
  said = (await pages('drawn()'))[0].said;
  over = await overNow();
  check('dragged larger, less or nothing is left over', said.height > 400 && (!over || over.lines < fullLines / 2), `${said.height} ${JSON.stringify(over)} of ${fullLines}`);
  await app.screenshot('told-full-larger');
  await app.press('Escape');
  await undo();
  check('undone, it is full again', (await overNow())?.lines > 10);

  // Left as it is.
  await openMark('over');
  await app.click('[data-mend="leave"]');
  await sleep(300);
  check('Dismiss takes the words away, and the mark stays', !(await wordsShown()) && (await app.exists('[data-told-mark="over"]')));
  await app.screenshot('told-full-left');
  await undo();
  check('the box taken away, nothing is told', !(await overNow()) && !(await app.exists('[data-told-mark]')));

  // ==== a picture placed so that a heading is left alone ====
  await remade(app, () => pages('design(arguments[0])', { 'uses/level-1/begins': 'page', 'uses/level-2/begins': 'page' }));
  const heading = await until(
    'the heading to begin its page',
    async () => {
      const one = (await thingsOn(app)).find((thing) => thing.words.startsWith('Spring and neap'));
      const map = one && (await mapOf(one.page));
      return one && map.boxes.find((box) => box.carries === 'text')?.things[0]?.place.element === one.place.element ? one : null;
    },
    20000,
  );
  const page = heading.page;
  const map = await mapOf(page);
  const [, height] = await sizeOf(page);
  const textBox = map.boxes.find((box) => box.carries === 'text');
  const top = Math.round(heading.y + heading.height + 4 - map.margins.top);
  const figure = (await pages('figures()'))[0];
  await toPage(page);
  await remade(app, () =>
    pages(`draw(${page}, arguments[0])`, {
      carries: { figure },
      inner: 0,
      width: Math.round(textBox.width),
      top,
      height: Math.round(height - map.margins.foot - map.margins.top - top),
      away: 4,
    }),
  );
  let broken = await until('the heading to be told alone', brokenNow);
  check('a picture placed under a heading that begins its page leaves it alone, and that is told of its page and place', broken.rule === 'heading' && broken.page === page && broken.place.element === ids.neap && broken.room > 20, JSON.stringify(broken));
  words = await until('its words to be shown at once', wordsShown, 5000);
  check('it is said at once beside it', words === 'The heading “Spring and neap” now stands alone, with its text on the next page.', words);
  check('with the ways that would mend it: the heading begins its page already, and the picture can be smaller', JSON.stringify(await telling('mends()')) === JSON.stringify(['picture-smaller', 'leave']), JSON.stringify(await telling('mends()')));
  check('the heading is outlined', await app.exists('.outline'));
  await app.screenshot('told-heading');
  await remade(app, () => app.click('[data-mend="picture-smaller"]'));
  broken = await brokenNow();
  const placed = (await pages('drawn()')).find((one) => one.said.carries?.figure);
  const after = (await mapOf(page)).boxes.find((box) => box.carries === 'text').things;
  check('Make the picture smaller mends it: some of its text now stands under the heading', broken?.rule !== 'heading' && after.length > 1, `${JSON.stringify(broken)} ${after.length}`);
  // What that spoils in its turn is said as it was.
  if (broken) check('what no longer fits after that is said at once too', !!(await wordsShown()), `${broken.rule} on page ${broken.page}`);
  check('the picture is narrower, and stands lower', placed.said.width < textBox.width && placed.said.top > top, JSON.stringify(placed.said));
  await app.screenshot('told-heading-mended');

  // ==== what was adjusted by hand on a page ====
  const log = (await thingsOn(app)).find((thing) => thing.words.startsWith('Log2'));
  // A line, as the panel asks it: it is taken, and Looser is pressed.
  const there = await wordAt(app, 'Log2');
  await clickInto(app, there, 'line');
  await remade(app, () => app.panel.more('spaces'));
  await app.press('Escape');
  // A space after its first word fixed, and some of its words made larger, as the panel would.
  const first = log.lines[0].words[0];
  const steps = log.place.steps;
  await remade(app, () => telling('adjust(arguments[0], arguments[1])', ids.log, { on: 'space', from: { steps, at: first[3] }, said: { width: 1.9 } }));
  await remade(app, () => telling('adjust(arguments[0], arguments[1])', ids.log, { on: 'words', from: { steps, at: 0 }, to: { steps, at: first[3] }, said: { size: 12 } }));
  const logPage = (await thingsOn(app)).find((thing) => thing.words.startsWith('Log2')).page;
  const ids_ = await telling(`adjusted(${logPage})`);
  check('the core tells the three that act on the page', ids_.length === 3, JSON.stringify(ids_));
  // The page is taken beside its boxes, and the panel is of it.
  await toPage(logPage);
  await click(app, await at(logPage, 20, 300));
  await until('the page to be taken', async () => (await takenNow(app))?.is === 'page');
  await app.waitFor('[data-told-list="page"]', 5000);
  const listed = () =>
    app.exec(`return [...document.querySelectorAll('[data-told-list] li')].map((li) => ({ id: li.dataset.adjusted, sleeping: li.classList.contains('sleeping'), words: li.querySelector('.what').textContent.replace(/\\s+/g, ' ').trim() }))`);
  let list = await listed();
  check('the panel of the page has what was adjusted on it by hand', list.length === 3, JSON.stringify(list));
  check('a line, by its words and Looser', list.some((one) => /^Line: “Log2 begins, and the ice.*” Looser$/.test(one.words)), JSON.stringify(list.map((one) => one.words)));
  check('a space, by the words about it and what it is fixed at', list.some((one) => /^Space: “.*” Fixed at 1[.,]9 pt$/.test(one.words)));
  check('some words, by what they are and what was said', list.some((one) => /^Word: “Log2” Size: 12 pt$/.test(one.words)));
  check('the whole document is offered under them', /^The whole document: 4 on 2 pages/.test(await app.exec(`return document.querySelector('[data-told-whole]')?.textContent.trim() ?? ''`)), await app.exec(`return document.querySelector('[data-told-whole]')?.textContent.trim() ?? ''`));
  await app.screenshot('told-list');
  // Pointed at, it is shown on the page.
  const space = list.find((one) => one.words.startsWith('Space'));
  await app.hover(`[data-adjusted="${space.id}"]`);
  await until('it to be shown on the page', () => app.exists('[data-told-pointed]'), 4000);
  check('pointed at, the space is shown on the page', await app.exists(`[data-page="${logPage}"] [data-told-pointed]`));
  await app.screenshot('told-pointed');
  // Let go by its arrow.
  const wordsOne = list.find((one) => one.words.startsWith('Word'));
  await remade(app, () => app.click(`[data-told-let-go="${wordsOne.id}"]`));
  list = await listed();
  check('its arrow lets it go, and it is no longer listed', list.length === 2 && !list.some((one) => one.id === wordsOne.id), JSON.stringify(list));
  await undo();
  check('undone, it is there again', (await listed()).length === 3);
  // What no longer applies stands apart, with why.
  await remade(app, () => pages('design(arguments[0])', { 'styles/text/size': 11 }));
  await until('the line to sleep', async () => (await listed()).some((one) => one.sleeping), 8000);
  await sleep(600);
  list = await listed();
  const sleeping = list.find((one) => one.sleeping);
  check('a line asked for in another size of letters is not in use now, apart, with why', /^Line: .* Looser\. The font size has changed since\.$/.test(sleeping?.words ?? ''), JSON.stringify(sleeping));
  check('and it is under its own heading', /Not in use now/.test(await app.exec(`return document.querySelector('[data-told-list]').textContent`)));
  await app.screenshot('told-asleep');
  // The whole document, page by page.
  await app.click('[data-told-whole]');
  await app.waitFor('[data-told-list="whole"]', 4000);
  const pagesListed = await app.exec(`return [...document.querySelectorAll('[data-told-page]')].map((b) => b.textContent.trim())`);
  check('the whole document lists them page by page', pagesListed.length === 2, JSON.stringify(pagesListed));
  await app.screenshot('told-whole');
  await app.click(`[data-told-page="${page}"]`);
  await until('that page to be taken', async () => (await takenNow(app).catch(() => null))?.is === 'page' || (await app.exists('[data-told-list="page"]')));
  check('a page of it is gone to, and the list is of that page again', await app.exists('[data-told-list="page"]'));
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('told-failed').catch(() => {});
} finally {
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
