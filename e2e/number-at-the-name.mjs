// The number of a chapter said at its name on the pages (record 0223, the
// addendum of 2026-12-17). In an academic book the bar of a chapter's name says
// the number that is printed, and the number dragged off the name to stand at
// its left has a box as high as itself: the text stands where it stood, and the
// page keeps its number. A click on the number takes the number, whose size
// is made larger there for every chapter. In a novel, whose chapters have a number only where
// they have no name, the bar says that it has none, and one chosen there holds
// for every chapter, over the name as the type has it; under the three dots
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
import { bar, broughtIn, click, drawn, maps, pointer, remade, until, wordAt } from './on-pages.mjs';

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

const app = await App.launch({ width: 1440, height: 900 });
const L = '[data-levels-panel]';
const P = '[data-everything]';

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
  await click(app, await wordAt(app, word));
  await until('the bar or everything about it', async () => (await bar(app)) || (await app.exists(P)));
  await sleep(400);
};
/** What the number of the name that is taken is said to be, in the bar. */
const numberTold = () => app.exec(`return document.querySelector('[data-taken-bar] [data-dial="number"]')?.dataset.told ?? null`);
const everything = async () => {
  if (!(await app.exists(P))) await app.click('[data-taken-bar] [data-everything-open]');
  await app.waitFor(P);
  await sleep(500);
};
const letGo = async () => {
  for (let n = 0; n < 4 && ((await app.exists(P)) || (await bar(app))); n++) {
    await app.press('Escape');
    await sleep(200);
  }
};
const setTogether = (value) =>
  remade(app, () =>
    app.exec(
      `const s = document.querySelector('${P} [data-setting="setTogether"] select');
       s.value = arguments[0]; s.dispatchEvent(new Event('change', { bubbles: true }));`,
      value,
    ),
  );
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
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.elementMenu('The Sea', 'Typeset from here');
  await app.view('pages');
  await drawn(app);

  // ---- an academic book: the number dragged to stand at the left of the name ----
  check('the document is made an academic book', await app.chooseWhat('Academic book'));
  await until('the chapters with their numbers', async () => (await hows()) === 'over over over', 20000).catch(() => {});
  await takeName('tides');
  check('the bar of a name says the number that is printed', (await numberTold()) === '1', await numberTold());
  // A click on the number itself takes the number: its bar has its size, which is said of every chapter.
  await letGo();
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
  await letGo();
  await click(app, shown);
  await until('the number to be taken', async () => (await bar(app))?.path.endsWith('Number'), 5000).catch(() => {});
  const ofNumber = await bar(app);
  check('a click on the number takes the number, with its font, size and colour', ofNumber?.path.endsWith('Number') && ofNumber.facts.some((f) => f.startsWith('Size')) && ofNumber.facts.some((f) => f.startsWith('Font')), ofNumber && `${ofNumber.path}: ${ofNumber.facts.join(', ')}`);
  await app.screenshot('number-at-the-name-taken');
  await remade(app, () => app.click('[data-taken-bar] [data-more]'));
  await remade(app, () => app.click('[data-taken-bar] [data-more]'));
  const after = await sizeOf();
  check('and More makes the number of every chapter larger, not its name', after > before && (await hows()) === 'over over over', `${before} ${after}`);
  await letGo();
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
    return { x: first?.lines?.at(-2).x, number: carries('number'), name: carries('name'), ofPage: map.boxes.find((box) => box.said?.includes('{page}')) };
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
  await until('what was dragged to be taken', () => app.exists('[data-taken-bar] [data-back-to-name]'), 8000).catch(() => {});
  check('what is taken is the number that was dragged, with Back to the name', await app.exists('[data-taken-bar] [data-back-to-name]'));
  check('and the page keeps its own number', !!apart.ofPage && apart.ofPage.name !== number?.name, JSON.stringify([apart.ofPage?.name, number?.name]));
  await letGo();
  await remade(app, () => app.keys(['Control', 'z']));
  check('undone, the number is with the name again', (await hows()) === 'over over over' && !(await onPage()).number, await hows());

  // ---- a novel: no chapter with a name has a number ----
  check('the document is made a novel', await app.chooseWhat('Novel'));
  await until('the chapters without a number', async () => (await hows()) === 'none none none', 20000).catch(() => {});
  check('its chapters have names and no number', (await hows()) === 'none none none', await hows());
  await takeName('tides');
  check('the bar of a name says that it has none', (await numberTold()) === 'None', await numberTold());
  await app.click('[data-taken-bar] [data-dial="number"]');
  await app.waitFor('[data-taken-bar] [data-dial="number"] select, [data-taken-bar] [data-dial-value] select', 5000);
  await remade(app, () =>
    app.exec(
      `const s = document.querySelector('[data-taken-bar] [data-dial-value] select');
       s.value = '1'; s.dispatchEvent(new Event('change', { bubbles: true }));`,
    ),
  );
  check('a number chosen there is had by every chapter, over its name as the type has it', (await hows()) === 'over over over', await hows());
  check('and the panel of levels says that it is always shown', (await (letGo(), inThePanel('numbered'))) === 'always');
  await app.screenshot('number-at-the-name-1');

  // ---- how it stands to the name ----
  await takeName('tides');
  await everything();
  const offered = await app.exec(`return [...document.querySelectorAll('${P} [data-setting="setTogether"] select option')].map((o) => o.textContent.trim()).slice(0, 4).join(' | ')`);
  check('under the three dots stands Set together, in the words of the panel', offered === 'Number before the name | Number over the name | Number under the name | No, each by itself', offered);
  await setTogether('before');
  check('before the name, the number stands on the line of the name', (await hows()) === 'before before before', await hows());
  await app.screenshot('number-at-the-name-2');
  // A number of one's own, written under Number and left by a click on the page, without Enter.
  await app.click(`${P} [data-setting="number"] button[aria-haspopup]`);
  await app.waitFor('[aria-label="Own"]', 5000);
  await app.exec(`const f = document.querySelector('[aria-label="Own"]'); f.focus(); f.value = '§ 1'; f.dispatchEvent(new Event('input', { bubbles: true }));`);
  const away = await app.exec(`const s = document.querySelector('.pages-view .scroller').getBoundingClientRect(); return { x: Math.round(s.left + 30), y: Math.round(s.top + s.height / 2) };`);
  await remade(app, () => click(app, away)).catch(() => {});
  const written = await app.printed();
  check('a number of one\'s own is had when the field is left by a click elsewhere, with no Enter', /§ 1 The tides/.test(written.replace(/\s+/g, ' ')), written.replace(/\s+/g, ' ').slice(0, 200));
  await remade(app, () => app.keys(['Control', 'z'])).catch(() => {});
  await letGo();
  check('and the panel of levels says the same', (await inThePanel('together')) === 'before');
  await takeName('shores');
  await everything();
  await app.click(`${P} [data-holds]`);
  await app.waitFor('.menu');
  await app.clickText('.menu [role^="menuitem"]', 'Only here');
  await sleep(300);
  await setTogether('over');
  check('said of one name alone it holds there alone', (await hows()) === 'before over before', await hows());
  await letGo();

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
