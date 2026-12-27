// What is drawn on a page point by point. Freeform, in the menu Add: clicks put corners
// and a drag puts a curve, and a click on the first point closes the shape. Its points
// are then edited: one is dragged, one made smooth by a double click, one put on the
// outline and taken away again, each one step of undo; Escape ends it, and the shape is
// there. A freeform that is ended by Enter is an open line; and a line drawn aslant is
// given an arrowhead. At last a colour of a photograph is picked in it on the page, and is
// seen through. Screenshots in e2e/output/freeform-<what>.png.
//
//     node e2e/pages-freeform.mjs
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { broughtIn, click, clickInto, drawn, letGo, maps, pointer, remade, scroller, takenNow, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-freeform-'));
const water = 'and the water came in over the stones as the moon drew it, slowly and then all at once. ';
writeFileSync(
  join(desk, 'sea.md'),
  `---\ntitle: The Sea\n---\n\n# The tides\n\n![Harbourwords](Harbour.jpg)\n\n${Array.from({ length: 6 }, (_, n) => `Tide${n} begins, ${water.repeat(5)}`).join('\n\n')}\n`,
);
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(desk, 'Harbour.jpg'));

const app = await App.launch({ width: 1440, height: 900, panel: true });
const drawnBoxes = () => app.execAsync(`return await window.__glaukopisPages.drawn()`);
/** The box that was drawn last: that which was not there when something was chosen in Add. */
let were = new Set();
const last = async () => {
  const all = await drawnBoxes();
  return all.find((one) => !were.has(one.box)) ?? all.at(-1);
};
const runs = async () => (await last())?.said.shape?.runs ?? [];
/** A point of the first page, in points, as one of the window. */
const at = (x, y) =>
  app.exec(
    `const b = document.querySelector('[data-page="1"]').getBoundingClientRect(), k = b.width / 595.28;
     return { x: Math.round(b.left + arguments[0] * k), y: Math.round(b.top + arguments[1] * k) };`,
    x,
    y,
  );
const press = async (x, y) => click(app, await at(x, y));
/** Presses at a point of the window and lets go at another. */
const drag = async (from, to) => {
  await sleep(600);
  await pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x: from.x, y: from.y },
    { type: 'pointerDown', button: 0 },
    ...[1, 2, 3, 4].map((i) => ({
      type: 'pointerMove',
      origin: 'viewport',
      x: Math.round(from.x + ((to.x - from.x) * i) / 4),
      y: Math.round(from.y + ((to.y - from.y) * i) / 4),
      duration: 50,
    })),
    { type: 'pointerUp', button: 0 },
  ]);
  await sleep(200);
};
const choose = async (item) => {
  were = new Set((await drawnBoxes()).map((one) => one.box));
  await app.click('[data-pages-add]');
  await app.waitFor('.menu');
  await sleep(150);
  await app.clickText('.menu [role^="menuitem"]', item);
  await sleep(150);
};
const undo = () => remade(app, () => app.keys(['Control', 'z']));
/** The points that are shown to be edited, each by where it stands in the window. */
const points = () =>
  app.exec(
    `return [...document.querySelectorAll('[data-point]')].map((e) => { const b = e.getBoundingClientRect(); return { key: e.dataset.point, x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; })`,
  );

try {
  await app.installErrorHook();
  await broughtIn(app, 'The Sea', join(desk, 'sea.md'));
  await drawn(app);

  await app.exec(`${scroller}.scrollTop = 160`);
  await drawn(app);

  // ---- a shape drawn point by point ----
  await choose('Freeform');
  await press(150, 480);
  await press(300, 460);
  await drag(await at(330, 560), await at(300, 600));
  await press(200, 600);
  await app.screenshot('freeform-1-drawing.png');
  await remade(app, () => press(150, 480));
  let of = await runs();
  check('clicks and a drag make a closed shape of four points, one of them with a curve', of.length === 1 && !of[0].open && of[0].points.length === 4 && of[0].points.filter((p) => p.in || p.out).length === 1, JSON.stringify(of[0]?.points.map((p) => Object.keys(p).join(''))));
  check('it is taken, and the text goes round it', (await takenNow(app))?.is === 'box');
  await app.screenshot('freeform-2-drawn.png');

  // ---- its points ----
  await app.click(app.panel.action('points'));
  let shown = await until('its points', async () => {
    const all = await points();
    return all.length ? all : null;
  });
  check('Edit points shows them on the page', shown.length === 4, String(shown.length));
  await app.screenshot('freeform-3-points.png');
  const before = await last();
  await remade(app, () => drag(shown[0], { x: shown[0].x - 30, y: shown[0].y + 20 }));
  let now = await last();
  check('one that is dragged goes along, and the box is as large as the shape', now.said.width > before.said.width + 5, `${Math.round(before.said.width)} to ${Math.round(now.said.width)}`);
  await undo();
  now = await last();
  check('it is one step of undo', Math.abs(now.said.width - before.said.width) < 0.5 && (await points()).length === 4);
  shown = await points();
  await sleep(700);
  await remade(app, () =>
    pointer(app, [
      { type: 'pointerMove', origin: 'viewport', x: shown[1].x, y: shown[1].y },
      ...[0, 1].flatMap(() => [{ type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }, { type: 'pause', duration: 60 }]),
    ]),
  );
  of = await runs();
  check('a double click makes a corner smooth', of[0].points.filter((p) => p.in || p.out).length === 2);
  await app.screenshot('freeform-4-smooth.png');
  shown = await points();
  // Between the last point and the first the outline is straight.
  await remade(app, () => click(app, { x: (shown[0].x + shown[3].x) / 2, y: (shown[0].y + shown[3].y) / 2 }));
  check('a click on the outline puts a point there', (await runs())[0].points.length === 5);
  await remade(app, () => app.press('Delete'));
  check('and Delete takes it away, and not the box', (await runs())[0]?.points.length === 4);
  await app.press('Escape');
  await sleep(300);
  check('Escape ends it, and the shape is there and taken', !(await points()).length && (await drawnBoxes()).length === 1 && (await takenNow(app))?.is === 'box');
  await letGo(app);

  // ---- an open line ----
  await choose('Freeform');
  await press(330, 640);
  await drag(await at(400, 680), await at(430, 640));
  await press(470, 700);
  await remade(app, () => app.press('Enter'));
  of = await runs();
  check('ended by Enter it is an open line', of.length === 1 && of[0].open === true && of[0].points.length === 3, JSON.stringify(of[0]?.open));
  await letGo(app);

  // ---- a line aslant, with an arrowhead ----
  await choose('Line');
  await remade(app, async () => drag(await at(120, 700), await at(280, 640)));
  of = await runs();
  check('a line is drawn aslant', of[0]?.open === true && of[0].points.length === 2 && Math.abs(of[0].points[0].y - of[0].points[1].y) > 0.5, JSON.stringify(of[0]?.points));
  await remade(app, () => app.panel.say('arrowEnd', 'triangle'));
  check('and has a triangle at its end', JSON.stringify((await last()).said).includes('triangle'));
  await app.screenshot('freeform-5-lines.png');
  await letGo(app);

  // ---- a colour of an image that is seen through ----
  await app.exec(`${scroller}.scrollTop = 0`);
  await drawn(app);
  const image = (await maps(app, [1]))[0].boxes.flatMap((box) => box.things).find((thing) => thing.kind === 'picture');
  await clickInto(app, await at(image.x + image.width / 2, image.y + image.height / 2));
  await app.panel.group('tones');
  await app.click('[data-pick]');
  await sleep(300);
  await app.screenshot('freeform-6-picking.png');
  await remade(app, async () => click(app, await at(image.x + 4, image.y + 4)));
  const said = (await app.panel.whole()).rows.find((row) => /transparent|clear/i.test(row.id) || row.name === 'Transparent colour');
  check('the colour that is pressed in the image is the one that is transparent', said?.said, JSON.stringify(said));
  await app.screenshot('freeform-7-transparent.png');
  await undo();
  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  check('the script ran to its end', false, error.stack ?? String(error));
  await app.screenshot('freeform-failed.png').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
