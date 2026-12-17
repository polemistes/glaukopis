// What stands at the edge of the page (typesetting anew, step 27b). A magazine
// whose article has a whole page of picture, the picture to the cut and past
// it, and the words said of it under it; each box of a picture names the
// picture it has, since none goes into a box by itself (step 29). A picture across two pages
// that face each other is in the map of both: clicked on the second, it is the
// picture of the first that is taken, marked on both, and what is adjusted
// there is adjusted of it. And the export for a printing press says where
// words stand so near the edge that they may be cut off, a line leading to
// the page. Screenshots in e2e/output/edge-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { bar, broughtIn, click, drawn, letGo, maps, remade, says, scroller, thingsOn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-edge-'));
const drawing = (sky, ground) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="${sky}"/><circle cx="420" cy="120" r="60" fill="#f3ead8"/><rect y="280" width="600" height="120" fill="${ground}"/></svg>`;
writeFileSync(join(desk, 'dusk.svg'), drawing('#39506b', '#2f435a'));
writeFileSync(join(desk, 'barn.svg'), drawing('#c2543a', '#5a3a2a'));
writeFileSync(join(desk, 'field.svg'), drawing('#7a9bb0', '#4f6b3a'));
const told = (id, count) =>
  Array.from({ length: count }, (_, p) => `${id}${p} begins, ${'and the owl looks out over the sleeping fields until the day is ending. '.repeat(3 + (p % 3))}`).join('\n\n');
writeFileSync(
  join(desk, 'nocturne.md'),
  `---\ntitle: Nocturne\n---\n\n# The barn\n\n![](dusk.svg)\n\n![The barn at dusk, when the first owl leaves it and the lamps are lit in the windows of the farm below the hill.](barn.svg)\n\n${told('Barn', 8)}\n\n# The field\n\n![](field.svg)\n\n${told('Field', 6)}\n`,
);

const hook = (app, call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const design = (app, changes) => remade(app, () => hook(app, 'design(arguments[0])', changes));
const toPage = async (app, n) => {
  await app.exec(`const s = ${scroller}; const p = s.querySelector('[data-page="' + arguments[0] + '"]'); if (p) s.scrollTop += p.getBoundingClientRect().top - s.getBoundingClientRect().top - 12;`, n);
  await drawn(app);
  await sleep(300);
};
/** Where a point of a page is in the window. */
const onScreen = (app, page, x, y, width) =>
  app.exec(
    `const b = document.querySelector('[data-page="' + arguments[0] + '"]').getBoundingClientRect();
     const k = b.width / arguments[3]; return { x: b.left + arguments[1] * k, y: b.top + arguments[2] * k };`,
    page,
    x,
    y,
    width,
  );
/** The pages on which something is marked as taken. */
const markedOn = (app) =>
  app.exec(`return [...document.querySelectorAll('.pages-view [data-page]')].filter((p) => p.querySelector('[data-taken]')).map((p) => Number(p.dataset.page))`);
const exportDialog = async (app) => {
  await app.keys(['Control', 'e']);
  await app.waitFor('dialog .kinds', 10000);
  await app.exec(
    `const pdf = document.querySelector('dialog .kinds input[value="pdf"]'); pdf.checked = true; pdf.dispatchEvent(new Event('change', { bubbles: true }));`,
  );
  await app.waitFor('dialog [data-pdf-for]', 5000);
  await app.clickText('dialog [data-pdf-for] [role="radio"]', 'A printing press');
};
const lacksShown = (app) =>
  until(
    'what the document lacks to be said',
    () => app.exec(`const l = [...document.querySelectorAll('dialog [data-lacks] li')].map((li) => li.textContent.trim()); return l.length ? l : null;`),
    30000,
  );

const app = await App.launch({ width: 1440, height: 900 });
try {
  await app.installErrorHook();
  await broughtIn(app, 'Nocturne', join(desk, 'nocturne.md'));
  check('the magazine is chosen', await app.chooseWhat('Magazine'));
  await remade(app, () => sleep(500)).catch(() => {});
  await drawn(app);
  const before = await thingsOn(app);
  const of = (words) => before.find((thing) => thing.words.startsWith(words))?.place.element;
  const ids = { barn: of('Barn0'), field: of('Field0') };
  check('each article is an element of its own', ids.barn && ids.field && ids.barn !== ids.field, JSON.stringify(ids));
  const [[width, height]] = await app.exec(`return window.__glaukopisPages.sizes()`);

  // ---- a whole page of picture, its words within the margins ----
  // The barn opens on a page of its own with its first picture, and its second has a page to itself; the field lies
  // across two pages that face each other, from the page at the left past the spine to the edge of the other.
  // The pictures of the document in their order: the barn's two, then the field's.
  const figures = await hook(app, 'figures()');
  check('the document has its three pictures', figures.length === 3, JSON.stringify(figures));
  await design(app, {
    single: false,
    [`uses/#${ids.barn}`]: { page: 'barn-opening', then: ['barn-picture', 'text'] },
    'pages/barn-opening': {
      boxes: {
        picture: { carries: { figure: figures[0] }, from: 'page', inner: 0, outer: -8.5, top: -8.5, height: 370, order: -1 },
        text: { from: 'page', top: 386, foot: 54, inner: 45, outer: 40 },
        folio: null,
      },
    },
    'pages/barn-picture': {
      boxes: { text: null, number: null, folio: null, picture: { carries: { figure: figures[1] }, from: 'page', inner: 0, outer: -8.5, top: -8.5, foot: 30 } },
    },
    'pages/spread': {
      boxes: { text: null, picture: { carries: { figure: figures[2] }, from: 'page', inner: -(width + 8.5), outer: -8.5, top: -8.5, height: 340, order: -1 } },
    },
    [`uses/#${ids.field}`]: { page: 'spread', then: ['text'], begins: 'left' },
  });
  const all = await maps(app);
  const shown = all.find((map) => map.design === 'barn-picture');
  check('the barn has a whole page of picture', !!shown, all.map((map) => map.design).join(' '));
  if (shown) {
    const box = shown.boxes.find((b) => b.name === 'picture');
    const picture = box?.things.find((thing) => thing.kind === 'picture');
    const caption = box?.things.find((thing) => thing.kind === 'caption');
    const lines = caption?.lines ?? [];
    check(
      'the picture reaches from the spine past the outer edge and the top',
      picture && Math.abs(picture.width - (width + 8.5)) < 1 && picture.y <= -8 && (shown.left ? picture.x <= -8 : picture.x <= 0.5),
      picture && `${picture.x} ${picture.y} ${picture.width}`,
    );
    // Words stand where their box puts them: no rule moves them in from the edge of the page (levels.md, *Boxes*).
    check('the words said of it stand under the picture', lines.length >= 1 && lines.every((line) => line.y > picture.y + picture.height && line.y + line.height < height));
    await toPage(app, shown.number);
    await app.screenshot('edge-picture-page.png');
  }

  // ---- a picture across two pages that face each other ----
  const left = all.find((map) => map.design === 'spread');
  const right = left && all.find((map) => map.number === left.number + 1);
  check('the field lies across a page at the left and the one facing it', left?.left && right && !right.left, `${left?.number} ${right?.number}`);
  if (left && right) {
    const own = left.boxes.find((b) => b.name === 'picture');
    check(
      'the page at the right has in its map what reaches onto it from the left',
      right.facing?.page === left.number && right.facing.boxes.some((b) => b.name === 'picture' && b.x === own?.x && b.width === own?.width),
      JSON.stringify(right.facing && { page: right.facing.page, left: right.facing.left, boxes: right.facing.boxes.map((b) => [b.name, b.x, b.width]) }),
    );
    await toPage(app, left.number);
    // On the page at the right, over the picture as it is seen there, under the text of that page, which is its own.
    const at = await onScreen(app, right.number, 160, 300, width);
    await click(app, at);
    await until('the picture to be taken', () => bar(app));
    let b = await bar(app);
    const taken = await markedOn(app);
    check('clicked on the page at the right, the picture of the page at the left is taken', /picture|image/i.test(b?.path ?? '') || b?.is === 'thing' || b?.is === 'box', says(b));
    check('and it is marked on both pages', taken.includes(left.number) && taken.includes(right.number), taken.join());
    await app.screenshot('edge-across-taken.png');
    console.log(`the bar: ${says(b)}`);
    // An adjustment made there is made of it: the box of the picture, taken on the page at the right, made lower.
    if (b?.is !== 'box') {
      await app.click('[data-taken-bar] button[data-step="box"]');
      await until('the box to be taken', async () => (await bar(app))?.is === 'box');
      b = await bar(app);
    }
    check('its box has its width and its height', b?.is === 'box' && b.facts.some((f) => /^Height/.test(f)), says(b));
    if ((await bar(app)).on !== 'height') await app.click('[data-taken-bar] [data-dial="height"]');
    await remade(app, async () => {
      await app.click('[data-taken-bar] [data-dial][data-on] input[data-dial-value]');
      await app.keys(['Control', 'a']);
      await app.keys('80');
      await app.press('Enter');
    });
    const [ownNow, rightNow] = await maps(app, [left.number, right.number]);
    const lower = ownNow.boxes.find((x) => x.name === 'picture');
    const seen = rightNow.facing?.boxes.find((x) => x.name === 'picture');
    const mm = 80 * (72 / 25.4);
    check(
      'what is adjusted there is adjusted of the picture of the page at the left, and seen on both',
      lower && Math.abs(lower.height - mm) < 1 && seen && Math.abs(seen.height - mm) < 1,
      `${own?.height} → ${lower?.height}, on the right ${seen?.height}; ${says(await bar(app))}`,
    );
    check('and it is still marked on both', (await markedOn(app)).filter((n) => n === left.number || n === right.number).length === 2);
    await app.screenshot('edge-across-adjusted.png');
    await letGo(app);
  }

  // ---- words near the edge, said for a press ----
  const near = await hook(app, 'draw(1, arguments[0])', { carries: { words: 'Close to the cut' }, from: 'page', top: 3, inner: 160, width: 260, height: 24 });
  check('a box of words is drawn near the top edge of the first page', !!near, String(near));
  await remade(app, () => sleep(300)).catch(() => {});
  await exportDialog(app);
  const lacks = await lacksShown(app);
  check(
    'the export for a press says that words stand near the cut of page 1',
    lacks.some((l) => /^Page 1: words stand within 3 mm of the top of the page, where it is cut, and may be cut off\.$/.test(l)),
    lacks.join(' | '),
  );
  await app.screenshot('edge-press.png');
  const line = await app.exec(`return [...document.querySelectorAll('dialog [data-lacks] li')].find((li) => li.textContent.includes('words stand'))?.querySelector('button, a') ? true : false`);
  check('the line leads to its page', line);

  const errors = await app.exec(`return window.__glaukopisErrors ?? []`);
  check('no errors in the page', errors.length === 0, errors.slice(0, 3).join(' | '));
} catch (error) {
  console.error(error);
  checks.push({ name: 'the script ran through', ok: false });
  await app.screenshot('edge-failed.png').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
