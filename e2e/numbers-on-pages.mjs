// The numbers along a text, worked with on the pages. A text of twelve paragraphs has every second of
// them numbered in the left margin, and every fifth line of its pages in the right one. A number that is
// printed is pressed, and another typed, from which the count goes on; the field goes along with it as the
// pages are scrolled, and Escape leaves it. One that is not printed is seen in grey where one points beside
// its paragraph, and is pressed in the same way; beside it the margin is the page's, as before. A number is
// dragged to another paragraph, and what it passes has none. Its menu is that of the text. What was changed
// has a thin line under it. A line of the page is given a number, which goes with the word that it began
// with when something is written before it. Numbers are placed by pressing in the text, and what is typed takes
// their place. The menu of a text has Numbering, and the panel the styles that numbers have.
// Screenshots in e2e/output/numbers-on-pages-<what>.png.
//
//     node e2e/numbers-on-pages.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, click, drawn, letGo, maps, move, pointer, remade, scroller, takenNow, until, wordAt, writeAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-numbers-on-pages-'));
const water = 'and the water came in over the stones as the moon drew it, slowly and then all at once. ';
let text = '---\ntitle: The Sea\n---\n\n';
for (let n = 1; n <= 12; n++) text += `Tide${n} begins, ${water.repeat(4)}\n\n`;
writeFileSync(join(desk, 'sea.md'), text);

const app = await App.launch({ width: 1440, height: 900, panel: true });

/** The numbers of a numbering on all pages, in their order, each as the map has it with the page it is on. */
const numbers = async (id) =>
  (await maps(app)).flatMap((map) => map.boxes.flatMap((box) => box.things.flatMap((thing) => (thing.numbers ?? []).filter((one) => one.numbering === id).map((one) => ({ ...one, page: map.number })))));
/** What they say: `-` for one that is not counted, brackets about one that is not printed, `!` after one that something is said of. */
const says = async (id) => (await numbers(id)).map((one) => (one.label === null ? '-' : one.printed === null ? `(${one.label})` : one.printed) + (one.set ? '!' : '')).join(' ');
/** Where the middle of a number is in the window, brought into view. */
const at = async (id, nth) =>
  until(`number ${nth} of ${id}`, async () => {
    const one = (await numbers(id))[nth];
    return (
      one &&
      app.exec(
        `const [page, x, y] = arguments; const s = ${scroller}, on = s.querySelector('[data-page="' + page + '"]');
         if (!on) { s.scrollTop += 400; return null; }
         const width = window.__glaukopisPages.sizes()[page - 1][0];
         const b = on.getBoundingClientRect(), v = s.getBoundingClientRect(), k = b.width / width;
         const at = { x: b.left + x * k, y: b.top + y * k };
         if (at.y < v.top + 60 || at.y > v.bottom - 60) { s.scrollTop += at.y - v.top - v.height / 2; return null; }
         return at;`,
        one.page,
        one.x + one.width / 2,
        one.y + one.height / 2,
      )
    );
  });
const field = () => app.exec(`return document.querySelector('[data-number-field]')?.value ?? null`);
/** Types another in the place of a number that is pressed. */
async function type(id, nth, words) {
  await click(app, await at(id, nth));
  await app.waitFor('[data-number-field]', 3000);
  await remade(app, async () => {
    if (words) await app.keys(words);
    else await app.press('Backspace');
    await app.press('Enter');
  });
}
const rightClick = async ({ x, y }) => {
  await app.exec(
    `const at = { bubbles: true, cancelable: true, view: window, clientX: arguments[0], clientY: arguments[1], button: 2 };
     document.elementFromPoint(arguments[0], arguments[1]).dispatchEvent(new MouseEvent('contextmenu', at));`,
    x,
    y,
  );
  await app.waitFor('.menu', 3000);
  await sleep(150);
};

try {
  await app.installErrorHook();
  await broughtIn(app, 'The Sea', join(desk, 'sea.md'));
  await app.view('text');
  await app.waitFor('.text-view .section', 8000);
  await app.addNumberings(
    { id: 'par', name: 'Paragraphs here', numbers: 'paragraphs', every: 2 },
    { id: 'line', name: 'Lines here', numbers: 'page-lines', position: 'right' },
    { id: 'place', name: 'Places here', numbers: 'places' },
  );
  await app.view('pages');
  await drawn(app);

  // ---- a number that is printed ----
  const first = '(1) 2 (3) 4 (5) 6 (7) 8 (9) 10 (11) 12';
  check('every second paragraph has its number printed, and the pages tell of the others', (await says('par')) === first, await says('par'));
  await click(app, await at('par', 1));
  await app.waitFor('[data-number-field]', 3000);
  check('a number that is pressed is in a field, and nothing on the pages is taken by it', (await field()) === '2' && (await app.panel.nothing()));
  await app.screenshot('numbers-on-pages-1-field.png');
  const stood = await app.exec(`return document.querySelector('[data-number-field]').getBoundingClientRect().top`);
  await app.exec(`${scroller}.scrollTop += 40`);
  await sleep(300);
  const stands = await app.exec(`return document.querySelector('[data-number-field]')?.getBoundingClientRect().top ?? null`);
  check('the field goes along with it as the pages are scrolled', stands !== null && Math.abs(stood - stands - 40) <= 2, `${stood}, ${stands}`);
  await app.press('Escape');
  await app.waitGone('[data-number-field]', 3000);
  await type('par', 1, '45');
  check('another is typed, from which the count goes on', (await says('par')) === '(1) 45! 46 (47) 48 (49) 50 (51) 52 (53) 54 (55)', await says('par'));
  check('what was changed has a line under it', (await app.exec(`return document.querySelectorAll('[data-number-set]').length`)) === 1);
  await app.screenshot('numbers-on-pages-2-typed.png');
  await remade(app, () => app.keys(['Control', 'z']));
  check('and is taken back in one step', (await says('par')) === first, await says('par'));

  // ---- one that is not printed ----
  const unshown = await at('par', 2);
  await move(app, { x: Math.round(unshown.x), y: Math.round(unshown.y) });
  await sleep(200);
  const grey = () => app.exec(`return document.querySelector('[data-number-unshown]')?.textContent ?? null`);
  check('one that is not printed is seen in grey where one points beside its paragraph', (await grey()) === '3', await grey());
  await app.screenshot('numbers-on-pages-3-pointed.png');
  await move(app, { x: Math.round(unshown.x) - 60, y: Math.round(unshown.y) });
  await sleep(200);
  check('and is not in the rest of the margin', (await grey()) === null);
  await click(app, { x: unshown.x - 60, y: unshown.y });
  check('where a press takes the page', (await takenNow(app))?.is === 'page', (await takenNow(app))?.is);
  await letGo(app);
  await type('par', 2, '7');
  check('it is pressed in the same way', (await says('par')) === '(1) 2 7! 8 (9) 10 (11) 12 (13) 14 (15) 16', await says('par'));
  await remade(app, () => app.keys(['Control', 'z']));

  // ---- dragged ----
  const [from, to] = [await at('par', 1), await at('par', 3)];
  await remade(app, () =>
    pointer(app, [
      { type: 'pointerMove', origin: 'viewport', x: Math.round(from.x), y: Math.round(from.y) },
      { type: 'pointerDown', button: 0 },
      { type: 'pointerMove', origin: 'viewport', x: Math.round(from.x), y: Math.round((from.y + to.y) / 2), duration: 120 },
      { type: 'pointerMove', origin: 'viewport', x: Math.round(to.x), y: Math.round(to.y) + 4, duration: 120 },
      { type: 'pause', duration: 80 },
      { type: 'pointerUp', button: 0 },
    ]),
  );
  check('a number that is dragged down leaves what it passes without one', (await says('par')).startsWith('(1) -! -! 2'), await says('par'));
  await remade(app, () => app.keys(['Control', 'z']));

  // ---- its menu ----
  await rightClick(await at('par', 1));
  const items = await app.inMenu();
  check(
    'its menu is that of the text',
    items.join(' | ') === 'Part of the one before | +Numbered | +Shown | Position | Begin again here | As counted (off) | Settings…',
    items.join(' | '),
  );
  await app.screenshot('numbers-on-pages-4-menu.png');
  await remade(app, () => app.chooseInMenu('Numbered'));
  check('and does what it does there', (await says('par')).startsWith('(1) -! 2 (3) 4'), await says('par'));
  await remade(app, () => app.keys(['Control', 'z']));

  // ---- the lines of the page ----
  const lines = async () => (await says('line')).split(' ');
  check('every fifth line of the pages has its number', (await lines()).slice(0, 6).join(' ') === '(1) (2) (3) (4) 5 (6)', (await lines()).slice(0, 6).join(' '));
  await type('line', 6, '100');
  check('one is typed at a line of the page', (await lines()).slice(5, 8).join(' ') === '(6) 100! (101)', (await lines()).slice(5, 8).join(' '));
  const word = (await numbers('line'))[6];
  await writeAt(app, await wordAt(app, 'Tide2'));
  await remade(app, () => app.keys('Of the sea it is told that it comes and goes, and that nobody has seen it rest. '));
  const now = (await numbers('line')).findIndex((one) => one.label === '100');
  check('it goes with the word that the line began with', now >= 6 && (await numbers('line'))[now].at !== word.at, `line ${now + 1}, at ${word.at} and ${(await numbers('line'))[now]?.at}`);
  await letGo(app);

  // ---- placed by pressing ----
  const begins = await wordAt(app, 'begins');
  await writeAt(app, begins);
  await rightClick(begins);
  const all = await app.inMenu();
  check(
    'the menu of a text has what is done with numbers there',
    ['Insert number', 'Place numbers', 'Annotation…', 'Numbering'].every((name) => all.includes(name)) && all.some((name) => /^(This number|These numbers)$/.test(name)),
    all.join(' | '),
  );
  await app.chooseInMenu('Place numbers');
  await app.waitFor('[data-asked="place-numbers"]', 3000);
  await remade(app, () => click(app, begins));
  check('a press in the text puts the next number at the letter there', (await says('place')) === '1', await says('place'));
  await remade(app, () => app.keys('17b'));
  check('and what is typed takes its place', (await says('place')) === '17b!', await says('place'));
  await app.screenshot('numbers-on-pages-5-placed.png');
  await app.press('Escape');
  await app.waitGone('[data-asked="place-numbers"]', 3000);
  await click(app, await at('place', 0));
  check('a number in the text is pressed as any other', (await field()) === '17b', await field());
  await app.press('Escape');

  // ---- how they look, for all of the document ----
  await letGo(app);
  await app.panel.group('styles');
  await app.click(app.panel.within('[data-style-look="number-margin"]'));
  await until('the style to be taken', async () => (await takenNow(app))?.is === 'kind');
  await remade(app, () => app.panel.write('14', 'size'));
  const size = (await app.panel.whole()).rows.find((one) => one.id === 'size');
  check('how all numbers in a margin look is said in the panel', size?.said && size.value.startsWith('14'), `${(await takenNow(app))?.name}: ${size?.value}`);
  await app.screenshot('numbers-on-pages-6-look.png');

  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  check('the script ran to its end', false, error.stack ?? String(error));
  await app.screenshot('numbers-on-pages-failed.png').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
