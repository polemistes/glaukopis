// The folds of a page and the spine of a book (step 24 of the typesetting anew), through the
// panel where everything about a thing is said. A page is given three panels, one added
// after another and each written 99 mm wide: the page becomes as wide as they are, and the
// folds are seen on it, a dashed line at each, where they are said. A box of words is put in
// the second panel by its Panel and stands there. The second panel is made the spine: the
// page is as wide as its two others and the spine, which the book's spine settings of the
// document make wider, by the pages, by the paper weight, by the thickness of a leaf and by
// a width of its own.
//
//     node e2e/pages-folds.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, click, drawn, maps, remade, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const MM = 72 / 25.4;
const near = (a, b, by = 0.6) => Math.abs(a - b) < by;
const round = (n) => Math.round(n * 100) / 100;

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-folds-'));
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const words =
  'the owl of Athena looked out over a sleeping city and nothing that stirred beneath its battlements escaped those luminous eyes for wisdom begins to fly only when day is already ending'.split(
    ' ',
  );
const prose = (count, from) =>
  Array.from({ length: count }, (_, n) => words[(from + n * n * 7 + n * 3) % words.length]).join(' ') + '.';
let text = '---\ntitle: The Leaflet\n---\n\n# Inside\n\n';
for (let p = 1; p <= 4; p++) text += `Leafword${p} begins ${prose(40, p)}\n\n`;
writeFileSync(join(desk, 'leaflet.md'), text);

const app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true });
const P = '[data-everything]';
const panel = () =>
  app.exec(`
    const at = document.querySelector('${P}'); if (!at) return null;
    return {
      is: at.dataset.everything, name: at.querySelector('[data-taken-name]').textContent,
      rows: [...at.querySelectorAll('[data-setting]')].map((row) => row.dataset.setting),
      groups: [...at.querySelectorAll('[data-group-head]')].map((g) => [g.dataset.groupHead, g.querySelector('.now')?.textContent.trim() ?? '']),
    };`);
/** What a group says it is set to, which it says while it is closed. */
const toldOf = async (group) => {
  const head = `${P} [data-group-head="${group}"]`;
  const was = await app.exec(`return document.querySelector('${head}').ariaExpanded === 'true'`);
  if (was) await app.click(head);
  await sleep(150);
  const told = await app.exec(`return document.querySelector('${head} .now')?.textContent.trim() ?? ''`);
  if (was) await app.click(head);
  await sleep(150);
  return told;
};
const open = async (group) => {
  await app.waitFor(`${P} [data-group-head="${group}"]`);
  if (!(await app.exec(`return document.querySelector('${P} [data-group-head="${group}"]').ariaExpanded === 'true'`)))
    await app.click(`${P} [data-group-head="${group}"]`);
  await sleep(150);
};
/** Writes in a field of the panel as someone does, and says it with Enter. */
const write = (selector, value) =>
  app.exec(
    `const f = document.querySelector(arguments[0]);
     f.focus(); f.value = arguments[1];
     f.dispatchEvent(new Event('input', { bubbles: true }));
     f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));`,
    selector,
    value,
  );
const say = (id, value) => remade(app, () => write(`${P} [data-setting="${id}"] input`, value));
const pressed = (selector) => remade(app, () => app.click(selector));
const sizes = () => app.exec(`return window.__glaukopisPages.sizes()`);
/** The folds drawn on a page, in points from its left edge, and where they stand in the window. */
const foldsOn = (n) =>
  app.exec(
    `const page = document.querySelector('[data-page="${n}"]'); const b = page.getBoundingClientRect();
     return [...page.querySelectorAll('[data-fold]')].map((f) => ({ at: Number(f.dataset.fold), x: f.getBoundingClientRect().left - b.left, width: b.width, high: f.getBoundingClientRect().height / b.height }));`,
  );
/** Takes the first page, by a word on it and the path of the panel. */
const takePage = async () => {
  await app.exec(`document.querySelector('.pages-view .scroller').scrollTop = 0`);
  await click(app, await wordAt(app, 'Leafword1'));
  await sleep(300);
  if (!(await app.exists(P))) {
    await app.click('[data-taken-bar] [data-everything-open]');
    await app.waitFor(P);
  }
  await sleep(400);
  await app.click(`${P} [data-step="page"]`);
  await until('the page to be taken', async () => (await panel())?.name === 'Page 1');
  await sleep(300);
};

try {
  await broughtIn(app, 'The Leaflet', join(desk, 'leaflet.md'));
  // The folds are drawn by the engine: a script run before it has them can tell nothing.
  const [[width0]] = await sizes();
  await takePage();
  const plain = await panel();
  check(
    'a page that is not folded has its paper and lying, and no folds are drawn',
    plain.rows.includes('paper') && plain.rows.includes('lying') && (await foldsOn(1)).length === 0,
    `${round(width0 / MM)} mm`,
  );
  const none = await toldOf('folds');
  check('the page has a group Folds that says it has none', none === 'None', none);
  await open('folds');

  // ---- three panels ----
  await pressed(`${P} [data-setting="panels"] [data-add]`);
  check('a panel added parts the page in two halves of its width', near((await sizes())[0][0], width0), round((await sizes())[0][0] / MM));
  check('and a fold is drawn in its middle', near((await foldsOn(1))[0]?.at ?? 0, width0 / 2), JSON.stringify(await foldsOn(1)));
  await pressed(`${P} [data-setting="panels"] [data-add]`);
  for (const n of [1, 2, 3]) await remade(app, () => write(`${P} [data-panel="${n}"] input`, '99'));
  const [[width3]] = await sizes();
  check('three panels of 99 mm make a page of 297 mm', near(width3, 297 * MM), `${round(width3 / MM)} mm`);
  const now = await panel();
  check(
    'its paper and lying are not offered where its panels say how wide it is',
    now.rows.includes('panels') && !now.rows.some((id) => ['paper', 'lying'].includes(id)),
    now.rows.join(' '),
  );
  const width = await app.exec(`return document.querySelector('${P} [data-panels-width]')?.textContent.trim() ?? ''`);
  check('the field says the width the panels make', width === 'Page width 297 mm', width);
  const three = await toldOf('folds');
  check('and the group says there are three', three === '3', three);
  await drawn(app);
  let folds = await foldsOn(1);
  check(
    'the folds are drawn the height of the page where they are said',
    folds.length === 2 && near(folds[0].at, 99 * MM) && near(folds[1].at, 198 * MM) &&
      folds.every((f) => near(f.x / f.width, f.at / width3, 0.01) && f.high > 0.99),
    JSON.stringify(folds.map((f) => round(f.at / MM))),
  );
  await app.screenshot('pages-folds-1-three-panels.png');

  // ---- a box in the second panel ----
  await remade(app, () =>
    app.exec(
      `window.__glaukopisPages.design({ 'pages/text/boxes/mid': { carries: { words: 'Midword stands in a panel' }, inner: 0, top: 360, width: 160, height: 30, order: 1 } })`,
    ),
  );
  const box = async () => (await maps(app, [1]))[0].boxes.find((one) => one.name === 'mid');
  const before = await box();
  check('a box with no panel stands from the margin of the whole page', before && before.x < 99 * MM, before && round(before.x / MM));
  await app.press('Escape');
  await sleep(300);
  // Its words are no text of the writer's: it is taken where it stands.
  const at = await app.exec(
    `const b = document.querySelector('[data-page="1"]').getBoundingClientRect(), k = b.width / arguments[0];
     return { x: Math.round(b.left + (arguments[1].x + 10) * k), y: Math.round(b.top + (arguments[1].y + arguments[1].height / 2) * k) };`,
    width3,
    before.things[0] ?? before,
  );
  await click(app, at);
  await sleep(300);
  if (!(await app.exists(P))) await app.click('[data-taken-bar] [data-everything-open]');
  await app.waitFor(P);
  // Its words are taken, or the box itself where they are words of its own.
  if (await app.exists(`${P} [data-step="box"]`)) await app.click(`${P} [data-step="box"]`);
  await sleep(400);
  await open('places');
  await say('panel', '2');
  const after = await box();
  check(
    'set in the second panel, it stands there, within its margins',
    after && after.x > 99 * MM && after.x + after.width < 198 * MM,
    after && `${round(after.x / MM)} to ${round((after.x + after.width) / MM)} mm`,
  );
  await app.screenshot('pages-folds-2-box-in-panel.png');

  // ---- the spine ----
  await app.press('Escape');
  await sleep(300);
  await takePage();
  await open('folds');
  await pressed(`${P} [data-panel="2"] [data-make-spine]`);
  const spineless = (await sizes())[0][0];
  check('the second panel made the spine of a book of no pages, the page is its two others', near(spineless, 198 * MM), `${round(spineless / MM)} mm`);
  await app.press('Escape');
  await until('the document', async () => (await panel())?.is === 'document');
  await open('spine');
  const thickness = await app.exec(`return document.querySelector('${P} [data-setting="spineThickness"] input').value`);
  check('the thickness of a leaf is by the paper weight where nothing is said of it', thickness === 'By the paper weight', thickness);
  const widths = [];
  for (const [id, value, spine] of [
    ['spinePages', '240', 12],
    ['spinePaper', '160', 24],
    ['spineThickness', '0.15', 18],
    ['spineWidth', '20', 20],
  ]) {
    await say(id, value);
    const [[w]] = await sizes();
    widths.push(round((w - 198 * MM) / MM));
    check(`${id} ${value}: the spine is ${spine} mm, and the page as much wider`, near(w, (198 + spine) * MM, 0.3), `${round((w - 198 * MM) / MM)} mm`);
  }
  const group = await toldOf('spine');
  check('the group of the spine says how wide it comes to', group === '20 mm', group);
  await app.screenshot('pages-folds-3-spine.png');
  folds = await foldsOn(1);
  check('the folds stand at each side of the spine', folds.length === 2 && near(folds[0].at, 99 * MM) && near(folds[1].at, 119 * MM), JSON.stringify(folds.map((f) => round(f.at / MM))));
  await takePage();
  await open('folds');
  const told2 = await app.exec(`return document.querySelector('${P} [data-panel="2"] [data-spine]')?.textContent.replace(/\\s+/g, ' ').trim()`);
  check('the spine panel says the width it comes to, and is not written in', told2 === 'Spine 20 mm', told2);
  await app.screenshot('pages-folds-4-spine-panel.png');
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length}`);
process.exit(failed.length ? 1 : 0);
