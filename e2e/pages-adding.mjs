// Add (typesetting anew, step 19; sketch 14): a box, a line, a shape and a
// picture drawn on the pages from the menu Add at the end of the bar of the
// pages, in a novel and on a page whose text stands in two columns. Each is
// drawn by the pointer, its size shown beside it while it is drawn, takes
// hold of an edge near it (the margin, a column, the room between two
// columns), stands where it was drawn on that page alone, and is taken,
// the panel being of it; Escape gives a drawing up, and nothing is drawn of it. A picture
// is put into the text nearest to where it is drawn, and placed in a box
// that names it, on that page. Each is undone, one step for each. And in a new
// project, where nothing is written yet, a page is put before the one there is.
// Screenshots in e2e/output/adding-<what>.png.
//
//     node e2e/pages-adding.mjs

import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { takenNow, broughtIn, click, drawn, letGo as takenLetGo, maps, pointer, remade, says, scroller, thingsOn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}
const near = (a, b, by = 1.5) => Math.abs(a - b) <= by;

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-adding-'));
const words =
  'the owl of Athena looked out over a sleeping city and nothing that stirred beneath its battlements escaped those extraordinary luminous eyes for wisdom as philosophers never tired of repeating begins to fly only when day is already ending'.split(' ');
const prose = (count, from) => Array.from({ length: count }, (_, n) => words[(from + n * n * 7 + n * 3) % words.length]).join(' ') + '.';
let novel = '---\ntitle: The Sea\n---\n\n';
for (const [n, name] of ['The tides', 'The winds', 'The shores'].entries()) {
  novel += `# ${name}\n\n`;
  for (let p = 1; p <= 9; p++) novel += `Paragraph${n}x${p} begins, ${prose(95, n * 9 + p)}\n\n`;
}
writeFileSync(join(desk, 'novel.md'), novel);
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(desk, 'Harbour.jpg'));

const app = await App.launch({ width: 1440, height: 900, panel: true });
const undo = () => remade(app, () => app.keys(['Control', 'z']));
const drawnNow = () => app.exec(`return window.__glaukopisPages.drawn()`);
const mapOf = async (n) => (await maps(app, [n]))[0];
const textBox = (map) => map.boxes.find((box) => box.carries === 'text');

/** Brings a page into view, its top a little under the top of the view. */
async function toPage(n) {
  await app.exec(
    `const s = ${scroller}; const p = s.querySelector('[data-page="' + arguments[0] + '"]');
     if (p) s.scrollTop += p.getBoundingClientRect().top - s.getBoundingClientRect().top - 16;
     else s.scrollTop = 0;`,
    n,
  );
  await sleep(300);
  // A page far down is laid out only once it comes near.
  await app.exec(
    `const s = ${scroller}; const p = s.querySelector('[data-page="' + arguments[0] + '"]');
     s.scrollTop += p.getBoundingClientRect().top - s.getBoundingClientRect().top - 16;`,
    n,
  );
  await drawn(app);
}

/** A point of a page, in points, as a point of the window. */
const at = (n, x, y) =>
  app.exec(
    `const p = document.querySelector('[data-page="' + arguments[0] + '"]').getBoundingClientRect();
     const size = window.__glaukopisAdding.size(arguments[0]);
     return { x: Math.round(p.left + (arguments[1] / size.width) * p.width), y: Math.round(p.top + (arguments[2] / size.height) * p.height) };`,
    n,
    x,
    y,
  );

/** Chooses something in the menu Add. */
async function choose(item) {
  await app.click('[data-pages-add]');
  await app.waitFor('.menu');
  await sleep(150);
  await app.clickText('.menu [role^="menuitem"]', item);
  await sleep(150);
}

/** Presses at one point of a page and moves to another, and tells what is shown then, before it is let go. */
async function drawing(n, from, to) {
  const [a, b] = [await at(n, from.x, from.y), await at(n, to.x, to.y)];
  await pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x: a.x, y: a.y },
    { type: 'pointerDown', button: 0 },
    { type: 'pause', duration: 60 },
    ...[1, 2, 3, 4, 5, 6].map((i) => ({
      type: 'pointerMove',
      origin: 'viewport',
      x: Math.round(a.x + ((b.x - a.x) * i) / 6),
      y: Math.round(a.y + ((b.y - a.y) * i) / 6),
      duration: 40,
    })),
  ]);
  await sleep(200);
  return app.exec(`return {
    size: document.querySelector('[data-coming-size]')?.textContent.trim() ?? null,
    xs: document.querySelectorAll('[data-held-x]').length,
    ys: document.querySelectorAll('[data-held-y]').length,
  }`);
}
const letGo = async () => {
  await pointer(app, [{ type: 'pointerUp', button: 0 }]);
  await app.cmd('DELETE', '/actions');
};

/** Draws something chosen in Add, and waits until it is there and taken; gives what was shown while it was drawn, and the box. */
async function draw(item, n, from, to, shot) {
  const were = new Set((await drawnNow()).map((one) => one.box));
  await choose(item);
  let shown;
  await remade(app, async () => {
    shown = await drawing(n, from, to);
    if (shot) await app.screenshot(`adding-${shot}-drawing.png`);
    await letGo();
  });
  const made = await until('what was drawn', async () => (await drawnNow()).find((one) => !were.has(one.box)));
  const taken = await until('it to be taken', async () => {
    const b = await takenNow(app);
    return b?.is === 'box' ? b : null;
  }, 10000).catch(() => null);
  const page = await until('its page', async () => {
    for (const m of [n, n + 1, n - 1]) {
      if (m < 1) continue;
      const box = (await mapOf(m))?.boxes.find((one) => one.name === made.box);
      if (box) return { page: m, box };
    }
    return null;
  });
  if (shot) await app.screenshot(`adding-${shot}.png`);
  return { shown, made, taken, ...page };
}

try {
  await app.installErrorHook();
  await broughtIn(app, 'The Sea', join(desk, 'novel.md'));
  await remade(app, () => app.chooseWhat('Novel'), 30000).catch(() => {});
  await drawn(app);
  const count = (await app.exec(`return window.__glaukopisPages.stamps().length`)) ?? 0;
  check('the novel has its pages', count >= 5, String(count));
  check('the bar of the pages has Add at its end', await app.exists('[data-pages-tools] [data-pages-add]'));

  // ==== a box, taking hold of the margin ====
  const n = 3;
  await toPage(n);
  let map = await mapOf(n);
  let text = textBox(map);
  let b = await draw('Text box', n, { x: text.x + 3, y: text.y + 120 }, { x: text.x + 110, y: text.y + 230 }, 'box');
  check('while it is drawn its size is shown beside it, and the edge it holds on to', /^\d+ × \d+ mm$/.test(b.shown?.size ?? '') && b.shown.xs >= 1, JSON.stringify(b.shown));
  check('a box is drawn on that page alone, and contains nothing yet', b.made.drawn && b.made.said.carries === 'nothing' && b.made.said.empty === true && b.page === n, JSON.stringify(b.made.said));
  check('it stands where it was drawn, its side at the margin', b.box && near(b.box.x, text.x, 0.05) && near(b.box.y, text.y + 120) && near(b.box.width, 110) && near(b.box.height, 110), JSON.stringify(b.box && { x: b.box.x, y: b.box.y, w: b.box.width, h: b.box.height, margin: text.x }));
  check('it is taken, and the panel is of it', !!b.taken, says(b.taken));
  const round = (await mapOf(n)).boxes.find((box) => box.carries === 'text');
  const beside = round.things.filter((thing) => thing.lines?.some((line) => line.y > text.y + 125 && line.y < text.y + 225));
  check('the text goes round it', beside.length && beside.every((thing) => thing.lines.every((line) => line.y < text.y + 120 || line.y > text.y + 228 || line.x >= text.x + 110 + 7)), JSON.stringify(beside.flatMap((t) => t.lines.map((l) => [l.x, l.y])).slice(0, 4)));
  // Let go, and taken again by a click in it, though the room of the paragraph that goes round it covers it. The
  // first Escape is of the text that could be written in it.
  await app.press('Escape');
  await sleep(200);
  await app.press('Escape');
  await until('it to be let go', async () => !(await takenNow(app)), 5000).catch(() => {});
  const middle = await at(n, b.box.x + b.box.width / 2, b.box.y + b.box.height / 2);
  await pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x: middle.x, y: middle.y },
    { type: 'pointerDown', button: 0 },
    { type: 'pointerUp', button: 0 },
  ]);
  await app.cmd('DELETE', '/actions');
  const again = await until('it to be taken again', async () => {
    const taken = await takenNow(app);
    return taken?.path.includes('Box') ? taken : null;
  }, 5000).catch(() => null);
  check('let go, it is taken again by a click in it, and not the paragraph that goes round it', !!again, says(again ?? (await takenNow(app))));
  await undo();
  check('undone, the box is gone', (await drawnNow()).length === 0 && !(await mapOf(n)).boxes.some((box) => box.name === b.made.box));

  // ==== Escape gives it up ====
  await choose('Text box');
  check('chosen, Add says what is being drawn', (await app.attr('[data-pages-add]', 'data-pages-add')) === 'box');
  await drawing(n, { x: text.x + 40, y: text.y + 40 }, { x: text.x + 140, y: text.y + 140 });
  await app.press('Escape');
  await letGo();
  await sleep(600);
  check('Escape gives the drawing up: nothing is drawn, and the pointer is as it was', (await drawnNow()).length === 0 && !(await app.exists('[data-coming]')) && (await app.attr('[data-pages-add]', 'data-pages-add')) === '' && !(await takenNow(app)));

  // ==== a line, lying, to the edge of the text ====
  b = await draw('Line', n, { x: text.x + 150, y: text.y + 300 }, { x: text.x + text.width - 3, y: text.y + 302 }, 'line');
  check('the length of a line is shown while it is drawn', /^\d+ mm$/.test(b.shown?.size ?? ''), JSON.stringify(b.shown));
  check('a line is an open shape of two points, as high as it is thick', b.made.said.shape?.runs?.[0]?.open === true && b.made.said.shape.runs[0].points.length === 2 && b.made.said.height === 1 && b.made.said.border === '@text', JSON.stringify(b.made.said));
  check('it lies where it was drawn, to the edge of the text', b.box && near(b.box.x, text.x + 150) && near(b.box.y, text.y + 300) && near(b.box.x + b.box.width - 0.5, text.x + text.width, 0.05), JSON.stringify(b.box && { x: b.box.x, w: b.box.width, end: text.x + text.width }));
  check('it is taken', !!b.taken, says(b.taken));
  const line = b.made;

  // ==== a shape, to the edge of the text at the right ====
  b = await draw('Shape', n, { x: text.x + text.width - 90, y: text.y + 20 }, { x: text.x + text.width + 2, y: text.y + 100 }, 'shape');
  check('a shape is a box with a ground, square at first', b.made.said.shape === 'square' && !!b.made.said.ground && b.made.said.empty === true, JSON.stringify(b.made.said));
  check('it stands where it was drawn, its side at the edge of the text', b.box && near(b.box.x + b.box.width, text.x + text.width, 0.05) && near(b.box.y, text.y + 20), JSON.stringify(b.box && { x: b.box.x, w: b.box.width, y: b.box.y }));
  check('it is taken', !!b.taken, says(b.taken));
  await app.press('Escape');
  await sleep(300);
  await app.screenshot('adding-three.png');
  await undo();
  check('undone, the shape is gone and the line stays', (await drawnNow()).map((one) => one.box).join() === line.box, JSON.stringify((await drawnNow()).map((one) => one.box)));
  await undo();
  check('undone again, the line is gone', (await drawnNow()).length === 0);

  // ==== a picture, put into the text and placed ====
  const figures = (await app.exec(`return window.__glaukopisPages.figures()`)).length;
  map = await mapOf(n);
  text = textBox(map);
  const were = (await drawnNow()).length;
  // Chosen as the system's dialog would give it.
  await app.exec(`return window.__glaukopisAdding.picture(arguments[0])`, join(desk, 'Harbour.jpg'));
  await until('the picture to be drawn', async () => (await app.attr('[data-pages-add]', 'data-pages-add')) === 'picture');
  await remade(app, async () => {
    await drawing(n, { x: text.x + 30, y: text.y + 160 }, { x: text.x + 200, y: text.y + 290 });
    await app.screenshot('adding-picture-drawing.png');
    await letGo();
  }, 30000);
  const made = await until('the picture placed', async () => {
    const now = await drawnNow();
    return now.length > were ? now.at(-1) : null;
  });
  const ids = await app.exec(`return window.__glaukopisPages.figures()`);
  const figure = made.said.carries?.figure;
  check('the picture is a figure in the text', ids.length === figures + 1 && ids.includes(figure), JSON.stringify({ ids, figure }));
  check('its box names it, and goes with its text', !!figure && !made.from, JSON.stringify(made));
  const boxed = await app.exec(`return window.__glaukopisPages.boxed()`);
  check('it stands on the page where it was drawn', boxed[figure]?.[0] === n, JSON.stringify(boxed[figure]));
  const pictureBox = (await mapOf(n)).boxes.find((box) => box.name === made.box);
  check('where it was drawn, with the picture in it', pictureBox && near(pictureBox.x, text.x + 30, 2) && near(pictureBox.y, text.y + 160, 2) && pictureBox.things.some((thing) => thing.kind === 'picture'), JSON.stringify(pictureBox && { x: pictureBox.x, y: pictureBox.y, things: pictureBox.things.map((t) => t.kind) }));
  const takenPicture = await until('it to be taken', async () => ((await takenNow(app))?.is === 'box' ? takenNow(app) : null), 10000).catch(() => null);
  check('it is taken', !!takenPicture, says(takenPicture));
  await app.screenshot('adding-picture.png');
  await undo();
  check('undone, the picture is out of the text and its box is gone', (await app.exec(`return window.__glaukopisPages.figures()`)).length === figures && (await drawnNow()).length === were);

  // ==== a page in two columns ====
  map = await mapOf(n);
  text = textBox(map);
  await remade(app, () => app.exec(`window.__glaukopisPages.design(arguments[0])`, { [`${text.path}/columns`]: 2 }), 30000);
  await toPage(n);
  map = await mapOf(n);
  text = textBox(map);
  const [first, second] = text.columns ?? [];
  check('the text stands in two columns', !!second, JSON.stringify(text.columns));
  const gap = first[0] + first[1] + (second[0] - first[0] - first[1]) / 2;
  b = await draw('Line', n, { x: gap, y: text.y + 2 }, { x: gap + 1, y: text.y + 260 }, 'columns-line');
  check('a line drawn down the room between the columns stands upright', b.made.said.width === 1 && b.box && near(b.box.x, gap, 1.5) && near(b.box.y + 0.5, text.y, 0.05), JSON.stringify({ said: b.made.said, box: b.box && [b.box.x, b.box.y, b.box.width, b.box.height] }));
  b = await draw('Text box', n, { x: second[0] + 3, y: text.y + 300 }, { x: second[0] + 90, y: text.y + 380 }, 'columns-box');
  check('a box takes hold of the start of the second column', b.box && near(b.box.x, second[0], 0.05), JSON.stringify(b.box && { x: b.box.x, column: second[0] }));
  check('it is taken', !!b.taken, says(b.taken));
  await app.press('Escape');
  await sleep(300);
  await app.screenshot('adding-columns.png');
  await undo();
  await undo();
  check('undone, both are gone', (await drawnNow()).length === 0);

  // ---- a new project, where nothing is written yet ----

  await app.home();
  await app.beginProject();
  await app.type('dialog input', 'The winter');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('pages');
  await sleep(500);
  await drawn(app);
  const onPages = async () => (await maps(app)).map((map) => map.boxes.map((box) => box.name));
  b = await draw('Shape', 1, { x: 150, y: 300 }, { x: 300, y: 400 });
  const shape = b.made.box;
  check(
    'what is drawn on its page is there, though nothing is written',
    (await onPages())[0].includes(shape),
  );
  const inMargin = async (n) => {
    await takenLetGo(app);
    await toPage(n);
    await click(app, await at(n, 20, 60));
    await until('the page to be taken', async () => (await takenNow(app))?.is === 'page');
  };
  await inMargin(1);
  await remade(app, () => app.panel.do('addBefore'));
  let now = await onPages();
  check(
    'a page put before it is there with it, and what was drawn stays on it',
    now.length === 2 && !now[0].length && now[1].includes(shape),
    JSON.stringify(now),
  );
  await toPage(2);
  await click(app, await at(2, 200, 200));
  await click(app, await at(2, 200, 200));
  await until('the cursor', () =>
    app.execAsync(`return !!(await window.__glaukopisPages.cursor())`),
  );
  await remade(app, () => app.keys('Snow fell.'));
  await sleep(400);
  const written = (await thingsOn(app)).filter((thing) => thing.words);
  check(
    'it can be written on',
    written.length === 1 && written[0].page === 2 && written[0].words === 'Snow fell.',
    JSON.stringify(written.map((one) => [one.page, one.words])),
  );
  // A box with the title alone, by Field, and one with the number of the page.
  for (const [field, y] of [
    ['Title', 200],
    ['Page number', 320],
  ]) {
    await takenLetGo(app);
    await toPage(1);
    await choose('Text box');
    await drawing(1, { x: 150, y }, { x: 400, y: y + 60 });
    await letGo();
    await app.panel.do('field');
    await app.waitFor('.menu');
    await remade(app, () => app.clickText('.menu [role^="menuitem"]', field));
  }
  await inMargin(1);
  const layers = await until('the boxes in Layers', async () => {
    const all = await app.exec(
      `return [...document.querySelectorAll('[data-layer]')].map((one) => one.textContent.replace(/\\s+/g, ' ').trim())`,
    );
    return all.length === 2 ? all : null;
  });
  check(
    'Layers calls a box by what its field says, or by the name of that',
    layers.join() === 'Text box Page number,Text box The winter',
    layers.join(),
  );
  // Two pages after the text, each called by its own number in Pages.
  for (const n of [2, 3]) {
    await inMargin(n);
    await remade(app, async () => {
      await app.panel.do('add');
      await sleep(300);
      if (await app.exists('.menu'))
        await app.clickText('.menu [role^="menuitem"]', 'After “The winter”');
    });
  }
  await takenLetGo(app);
  await app.panel.group('pages');
  const rows = await app.exec(
    `return [...document.querySelectorAll('.designs .name')].map((one) => one.textContent.trim())`,
  );
  check(
    'the rows of Pages call each page laid by hand by its number',
    rows.join() === 'From page 2,Page 3,Page 4',
    rows.join(),
  );
  await app.screenshot('adding-empty.png');

  const errors = await app.pageErrors();
  check('no errors in the page', !errors.length, errors.join(' | ').slice(0, 400));
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('adding-failed.png').catch(() => {});
} finally {
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
