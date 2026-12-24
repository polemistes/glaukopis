// The number of a chapter said at its name on the pages.
// In an academic book the panel of a chapter's name says
// the number that is printed, and the number dragged off the name to stand at
// its left has a box as high as itself: the text stands where it stood, and the
// page keeps its number. A click on the number takes the number, whose size
// is made larger there for every chapter. In a novel, whose chapters have a number only where
// they have no name, the panel says that it has none, and one chosen there holds
// for every chapter, over the name as the type has it;
// Set together, in the words of the panel Levels, puts it before the name on
// its line, for all and then over it for one alone, and the panel says the
// same; a number of one's own written there is had when the field is left by a
// click on the page, with no Enter. Screenshots in e2e/output/number-at-the-name-<n>.png.
//
//     node e2e/number-at-the-name.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { takenNow, broughtIn, click, clickInto, drawn, letGo, maps, pointer, remade, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-number-'));
const prose = 'The water comes in from the open sea and goes out again twice a day while the boats lie on the sand and wait for it to turn. '.repeat(6);
let sea = '---\ntitle: The Sea\n---\n\n';
for (const [depth, name] of [['#', 'Northern waters'], ['##', 'The tides'], ['##', 'The shores'], ['#', 'Southern waters'], ['##', 'The winds']])
  sea += `${depth} ${name}\n\n${prose}\n\n${prose}\n\n`;
writeFileSync(join(desk, 'sea.md'), sea);

const app = await App.launch({ width: 1440, height: 900, panel: true });
const L = '[data-levels-panel]';

/** The names of the chapters where they stand: whether a number is on the line of the name, over it, or not there; and where each begins. */
const chapters = async () => {
  const out = [];
  for (const [n, map] of (await maps(app)).entries())
    for (const box of map?.boxes ?? [])
      for (const thing of box.things) {
        if (!thing.style.startsWith('heading-chapter') || thing.place.steps[0] !== 'name' || !thing.lines?.length) continue;
        // The words that the program wrote came from no letter of the name.
        const given = ([, , from, to]) => from === 0 && to === 0;
        const [first] = thing.lines;
        const how = !given(first.words[0]) ? 'none' : first.words.some((word) => !given(word)) ? 'before' : 'over';
        out.push({ page: n + 1, how, element: thing.place.element });
      }
  return out;
};
const hows = async () => (await chapters()).map((one) => one.how).join(' ');
const takeName = async (word) => {
  await clickInto(app, await wordAt(app, word));
  await until('the name to be taken', () => takenNow(app));
  await sleep(400);
};
/** What the number of the name that is taken is said to be, in the panel. */
const numberTold = () => app.panel.value('number');
const setTogether = (value) => remade(app, () => app.panel.choose('setTogether', value));
const inThePanel = async (line) => {
  await app.click('[data-pages-levels="off"]');
  await app.waitFor(`${L} [data-level="chapter"]`, 8000);
  if (!(await app.exists(`${L} [data-lines="chapter"]`))) await app.click(`${L} [data-level="chapter"] .head`);
  await app.waitFor(`${L} [data-lines="chapter"]`);
  await sleep(200);
  const said = await app.exec(`return document.querySelector('${L} [data-lines="chapter"] [data-line="${line}"] select').value`);
  await app.click('[data-pages-levels="on"]');
  await sleep(200);
  return said;
};

try {
  await app.installErrorHook();
  await broughtIn(app, 'Book of the sea', join(desk, 'sea.md'));
  await app.openMap('The Sea');
  await app.typesetHere();
  await app.view('pages');
  await drawn(app);

  // ---- an academic book: the number dragged to stand at the left of the name ----
  check('the document is made an academic book', await app.chooseWhat('Academic book'));
  await until('the chapters with their numbers', async () => (await hows()) === 'over over over', 20000).catch(() => {});
  await takeName('tides');
  check('the panel of a name says the number that is printed', (await numberTold()) === '1', await numberTold());
  // A click on the number itself takes the number: the panel has its size, which is said of every chapter.
  await letGo(app);
  const sizeOf = async () => {
    const [chapter] = await chapters();
    const [map] = await maps(app, [chapter.page]);
    const name = map.boxes.flatMap((box) => box.things).find((t) => t.place.element === chapter.element && t.place.steps[0] === 'name');
    return name.lines[0].height;
  };
  const before = await sizeOf();
  // Where the number stands on the screen: where it is dragged off the name by, while that is taken.
  await takeName('tides');
  const shown = await until('the number of the name', () =>
    app.exec(`const h = document.querySelector('.pages-view [data-number-off]'); if (!h) return null; const r = h.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`),
  );
  await letGo(app);
  await clickInto(app, shown);
  await until('the number to be taken', async () => (await takenNow(app))?.path.endsWith('Number'), 5000).catch(() => {});
  const ofNumber = await takenNow(app);
  check('a click on the number takes the number, with its font, size and colour', ofNumber?.path.endsWith('Number') && ofNumber.facts.some((f) => f.startsWith('Size')) && ofNumber.facts.some((f) => f.startsWith('Font')), ofNumber && `${ofNumber.path}: ${ofNumber.facts.join(', ')}`);
  await app.screenshot('number-at-the-name-taken');
  await remade(app, () => app.panel.more('size'));
  await remade(app, () => app.panel.more('size'));
  const after = await sizeOf();
  check('and More makes the number of every chapter larger, not its name', after > before && (await hows()) === 'over over over', `${before} ${after}`);
  await letGo(app);
  await remade(app, () => app.keys(['Control', 'z']));
  await remade(app, () => app.keys(['Control', 'z']));
  await takeName('tides');
  const { page, element } = (await chapters())[0];
  /** What stands on the page of the first chapter: where its first paragraph begins, and its boxes by what they carry. */
  const onPage = async () => {
    const [map] = await maps(app, [page]);
    const all = map.boxes.flatMap((box) => box.things.map((thing) => ({ ...thing, box: box.name })));
    const first = all.find((thing) => thing.place.element === element && thing.place.steps[0]?.block !== undefined);
    const carries = (what) => map.boxes.find((box) => box.carries === what);
    return { x: first?.lines?.at(-2).x, number: carries('number'), name: carries('name'), ofPage: map.boxes.find((box) => box.name === 'number' && box.carries === 'element') };
  };
  const was = await onPage();
  check('its page has a box with its own number', !!was.ofPage, JSON.stringify(was.ofPage?.name));
  const handle = await until('the number to be dragged off', () =>
    app.exec(`const h = document.querySelector('.pages-view [data-number-off]'); if (!h) return null; const r = h.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height };`),
  );
  const [x, y] = [Math.round(handle.x + handle.width / 2), Math.round(handle.y + handle.height / 2)];
  await remade(app, async () => {
    await pointer(app, [
      { type: 'pointerMove', origin: 'viewport', x, y },
      { type: 'pointerDown', button: 0 },
      { type: 'pause', duration: 80 },
      ...Array.from({ length: 6 }, (_, n) => ({ type: 'pointerMove', origin: 'viewport', x: x - 7 * (n + 1), y: y + Math.round((handle.height * (n + 1)) / 6), duration: 40 })),
      { type: 'pause', duration: 120 },
      { type: 'pointerUp', button: 0 },
    ]);
    await app.cmd('DELETE', '/actions');
  });
  const apart = await onPage();
  await app.screenshot('number-at-the-name-dragged');
  const [number, name] = [apart.number, apart.name];
  check('dragged to the left of the name, the number has a box as high as itself, beside that of the name', number && name && number.height < 40 && number.x < name.x && Math.abs(number.y - name.y) < 12, JSON.stringify([number, name].map((b) => b && [b.name, b.x, b.y, b.width, b.height].map((v) => (typeof v === 'number' ? Math.round(v) : v)))));
  check('the text stands where it stood from the side', Math.abs(apart.x - was.x) < 0.5, `${was.x} ${apart.x}`);
  await until('what was dragged to be taken', () => app.panel.can('toName'), 8000).catch(() => {});
  check('what is taken is the number that was dragged, with Back to the name', await app.panel.can('toName'));
  check('and the page keeps its own number', !!apart.ofPage && apart.ofPage.name !== number?.name, JSON.stringify([apart.ofPage?.name, number?.name]));
  await letGo(app);
  await remade(app, () => app.keys(['Control', 'z']));
  check('undone, the number is with the name again', (await hows()) === 'over over over' && !(await onPage()).number, await hows());

  // ---- a novel: no chapter with a name has a number ----
  check('the document is made a novel', await app.chooseWhat('Novel'));
  await until('the chapters without a number', async () => (await hows()) === 'none none none', 20000).catch(() => {});
  check('its chapters have names and no number', (await hows()) === 'none none none', await hows());
  await takeName('tides');
  check('the panel of a name says that it has none', (await numberTold()) === 'None', await numberTold());
  await remade(app, () => app.panel.sign('1'));
  check('a number chosen there is had by every chapter, over its name as the type has it', (await hows()) === 'over over over', await hows());
  check('and the panel of levels says that it is always shown', (await (await letGo(app), inThePanel('numbered'))) === 'always');
  await app.screenshot('number-at-the-name-1');

  // ---- how it stands to the name ----
  await takeName('tides');
  const offered = (await app.panel.options('setTogether')).slice(0, 4).join(' | ');
  check('there stands Set together, in the words of the panel', offered === 'Number before the name | Number over the name | Number under the name | Separately', offered);
  await setTogether('before');
  check('before the name, the number stands on the line of the name', (await hows()) === 'before before before', await hows());
  await app.screenshot('number-at-the-name-2');
  // A number of one's own, written under Number and left by a click on the page, without Enter.
  await app.click(`${await app.panel.to('number')} [aria-haspopup="dialog"]`);
  await app.waitFor('[aria-label="Custom"]', 5000);
  await app.exec(`const f = document.querySelector('[aria-label="Custom"]'); f.focus(); f.value = '§ 1'; f.dispatchEvent(new Event('input', { bubbles: true }));`);
  const away = await app.exec(`const s = document.querySelector('.pages-view .scroller').getBoundingClientRect(); return { x: Math.round(s.left + 30), y: Math.round(s.top + s.height / 2) };`);
  await remade(app, () => click(app, away)).catch(() => {});
  const written = await app.printed();
  check('a number of one\'s own is had when the field is left by a click elsewhere, with no Enter', /§ 1 The tides/.test(written.replace(/\s+/g, ' ')), written.replace(/\s+/g, ' ').slice(0, 200));
  await remade(app, () => app.keys(['Control', 'z'])).catch(() => {});
  await letGo(app);
  check('and the panel of levels says the same', (await inThePanel('together')) === 'before');
  await takeName('shores');
  await app.panel.applies('Only here');
  await setTogether('over');
  check('said of one name alone it holds there alone', (await hows()) === 'before over before', await hows());
  await letGo(app);

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('number-at-the-name-failure').catch(() => {});
  checks.push({ name: 'ran to the end', ok: false });
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
