// What is there on the pages, dragged (typesetting anew, step 19; sketches 9,
// 16 and 23): a box that was drawn is moved by its inside and made larger by a
// corner, and says its place whole; a box of the design is moved and keeps
// being said from the sides it was said from (the outer margin and the foot),
// on all pages; a picture in the text is dragged out of it to the foot of its
// page, where it has a box of its own that says where it stands, and is deleted
// there; and the text is brought nearer and farther, by Nearer
// and Farther and by the dashed line on the page, of a picture in the text and
// of a box, whose text may also be printed over it or hidden by it. Each is
// undone. Screenshots in e2e/output/moving-<what>.png.
//
//     node e2e/pages-moving.mjs
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { takenNow, boxWords, broughtIn, click, clickInto, drawn, letGo, maps, pointer, remade, says, scroller, thingsOn, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}
const near = (a, b, by = 1) => Math.abs(a - b) <= by;

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-moving-'));
const told = (id, count) =>
  Array.from({ length: count }, (_, p) => `${id}${p} begins, ${'and the water came in over the stones as the moon drew it, slowly and then all at once. '.repeat(3 + (p % 3))}`).join('\n\n');
writeFileSync(
  join(desk, 'sea.md'),
  `---\ntitle: The Sea\n---\n\n# The tides\n\n${told('Tide', 3)}\n\n![Harbourwords at noon](Harbour.jpg)\n\n${told('Neap', 6)}\n\n# A note\n\nA few words that stand by themselves.\n\n# The winds\n\n${told('Wind', 8)}\n`,
);
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(desk, 'Harbour.jpg'));

const hook = (app, call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const app = await App.launch({ width: 1440, height: 900, panel: true });
const undo = () => remade(app, () => app.keys(['Control', 'z']));
const onScreen = (page, x, y) =>
  app.exec(
    `const b = document.querySelector('[data-page="' + arguments[0] + '"]').getBoundingClientRect();
     const k = b.width / arguments[3]; return { x: b.left + arguments[1] * k, y: b.top + arguments[2] * k, k };`,
    page,
    x,
    y,
    595.28,
  );
/** The middle of something in the window, where it is there. */
const middleOf = (selector) =>
  app.exec(`const r = document.querySelector(arguments[0])?.getBoundingClientRect(); return r && { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`, selector);
/** Drags from a point by so much, the screenshot taken on the way with what it comes to. */
const drag = async (from, [dx, dy], shot) => {
  await pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x: from.x, y: from.y },
    { type: 'pointerDown', button: 0 },
    { type: 'pointerMove', origin: 'viewport', x: from.x + Math.round(dx / 2), y: from.y + Math.round(dy / 2), duration: 80 },
    { type: 'pointerMove', origin: 'viewport', x: from.x + dx, y: from.y + dy, duration: 80 },
  ]);
  await sleep(200);
  const shown = await app.exec(`return document.querySelector('[data-dragged-told]')?.textContent ?? ''`);
  if (shot) await app.screenshot(shot);
  await remade(app, () => pointer(app, [{ type: 'pointerUp', button: 0 }]));
  return shown;
};
const takeAt = async (page, x, y) => {
  await click(app, await onScreen(page, x, y));
  return until('something to be taken', () => takenNow(app));
};
/** Takes a box by what stands in it, and then by the way in, out to the box itself. */
const takeBox = async (page, box) => {
  const thing = box.things[0] ?? box;
  const b = await takeAt(page, thing.x + Math.min(20, thing.width / 2), thing.y + Math.min(5, thing.height / 2));
  if (b.is === 'box') return b;
  await app.panel.step('box');
  return until('the box to be taken', async () => ((await takenNow(app))?.is === 'box' ? takenNow(app) : null));
};
const boxOn = async (page, test) => (await maps(app, [page]))[0].boxes.find(test);
const choose = (value) =>
  remade(app, () => app.panel.choose('around', value));
/** How the text goes about what is taken, a box or an image, and how far it keeps from it. */
const aroundNow = async () => {
  const { rows } = await app.panel.whole();
  const of = (...ids) => rows.find(({ id }) => ids.includes(id));
  return { going: of('around')?.raw ?? null, away: of('boxAway', 'away')?.value ?? null };
};
const mmOf = (words) => Number(String(words).replace(',', '.').replace(/[^\d.]/g, ''));

try {
  await app.installErrorHook();
  await broughtIn(app, 'The Sea', join(desk, 'sea.md'));
  const before = await thingsOn(app);
  const note = before.find((thing) => thing.words.startsWith('A note'))?.place.element;
  check('the document is there, with its picture', !!note && before.some((thing) => thing.kind === 'picture'));

  // ==== a box that was drawn: moved, and made larger ====
  await remade(app, () => hook(app, 'draw(1, arguments[0])', { carries: { element: note }, inner: 20, top: 300, width: 160, height: 90, away: 8, inset: 6, ground: '#e3ecf0' }));
  let box = await boxOn(1, (b) => b.drawn);
  check('a box is drawn on the first page', !!box && box.things.length > 0, JSON.stringify(box && { x: box.x, y: box.y, w: box.width, h: box.height }));
  await app.exec(`${scroller}.scrollTop = 0`);
  await drawn(app);
  let b = await takeBox(1, box);
  check('taken, it has its sides, its corners and its inside to drag', b.is === 'box' && (await app.exists('[data-box-handle="foot-right"]')) && (await app.exists('[data-box-inside]')), b.path);
  const was = (await hook(app, 'drawn()'))[0].said;
  let at = await middleOf('[data-box-inside]');
  const k = (await onScreen(1, 0, 0)).k;
  let shown = await drag(at, [Math.round(50 * k), Math.round(40 * k)], 'moving-box-moved');
  let now = (await hook(app, 'drawn()'))[0].said;
  check('moved by its inside, it is said to stand there, its size kept', near(now.inner, was.inner + 50, 7) && near(now.top, was.top + 40, 7) && now.width === was.width && now.height === was.height, `${JSON.stringify(was)} -> ${JSON.stringify(now)}`);
  check('and where it stands was shown while it was dragged', / from the left, .* from the top/.test(shown), shown);
  box = await boxOn(1, (b) => b.drawn);
  check('it stands there on the page', near(box.y, 300 + 40 + (await maps(app, [1]))[0].margins.top, 7), String(box.y));
  check('and is still taken', (await takenNow(app))?.is === 'box');
  at = await middleOf('[data-box-handle="foot-right"]');
  shown = await drag(at, [Math.round(30 * k), Math.round(50 * k)], 'moving-box-larger');
  const larger = (await hook(app, 'drawn()'))[0].said;
  check('made larger by a corner, its place is kept and its size said', larger.inner === now.inner && larger.top === now.top && near(larger.width, now.width + 30, 7) && near(larger.height, now.height + 50, 7), JSON.stringify(larger));
  check('and its size was shown while it was dragged', /× .* mm/.test(shown), shown);
  await undo();
  check('undone, it is as large as it was', (await hook(app, 'drawn()'))[0].said.width === now.width);
  await undo();
  check('undone again, it stands where it was drawn', (await hook(app, 'drawn()'))[0].said.inner === was.inner);
  // Escape while it is dragged leaves it where it was.
  at = await middleOf('[data-box-inside]');
  await pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x: at.x, y: at.y },
    { type: 'pointerDown', button: 0 },
    { type: 'pointerMove', origin: 'viewport', x: at.x + 60, y: at.y + 60, duration: 80 },
  ]);
  await sleep(150);
  await app.press('Escape');
  await pointer(app, [{ type: 'pointerUp', button: 0 }]);
  await sleep(600);
  check('Escape while it is dragged leaves it where it was, and taken', (await hook(app, 'drawn()'))[0].said.inner === was.inner && (await takenNow(app))?.is === 'box' && !(await app.exists('[data-dragged-to]')));

  // ---- how near the text may come to it, and what is in front ----
  await letGo(app);
  box = await boxOn(1, (b) => b.drawn);
  b = await takeBox(1, box);
  let around = await aroundNow();
  check('the panel of the box says that text goes round it, and how far it keeps', around?.going === 'shape' && around.away === '2.8 mm', JSON.stringify(around));
  check('and the dashed line is drawn about it', await app.exists('[data-away-edge="right"]'));
  await app.screenshot('moving-box-text');
  await remade(app, () => app.panel.more('boxAway'));
  check('More keeps the text farther', mmOf((await aroundNow()).away) > 2.8, JSON.stringify(await aroundNow()));
  await undo();
  check('undone, it is as it was', (await aroundNow())?.away === '2.8 mm', JSON.stringify(await aroundNow()));
  at = await middleOf('[data-away-edge="right"]');
  await drag(at, [Math.round(20 * k), 0], 'moving-box-away-dragged');
  check('the dashed line dragged out keeps it farther', near(mmOf((await aroundNow()).away), 2.8 + (20 * 25.4) / 72, 1), JSON.stringify(await aroundNow()));
  await undo();
  await choose('under');
  now = (await hook(app, 'drawn()'))[0].said;
  check('it can hide the text that it reaches', (await aroundNow())?.going === 'under' && now.away === null && now.order === 1, JSON.stringify(now));
  check('and then there is no dashed line', !(await app.exists('[data-away-edge]')));
  await app.screenshot('moving-box-hides');
  await choose('over');
  check('or have it printed over it', (await aroundNow())?.going === 'over', JSON.stringify(await aroundNow()));
  await undo();
  await undo();
  check('undone, the text goes round it again', (await aroundNow())?.going === 'shape');
  await letGo(app);
  await undo();
  check('and the box is gone with the last step back', (await hook(app, 'drawn()')).length === 0);

  // ==== a box of the design, said from the outer margin and the foot ====
  const stamped = await boxWords(app, 'Harbour notes');
  await remade(app, () => hook(app, 'design(arguments[0])', { 'pages/text/boxes/stamp': { ...stamped, outer: 0, foot: -40, width: 120, height: 30, ground: '#f0e6d2' } }));
  const stamps = async () => (await maps(app)).slice(0, 3).map((map) => map.boxes.find((one) => one.name === 'stamp'));
  const first = await stamps();
  check('a box of the design is on every page', first.every(Boolean));
  await app.exec(`${scroller}.scrollTop = 0`);
  await drawn(app);
  b = await takeBox(1, first[0]);
  check('it is taken, and what is said of it holds on this page until more is chosen', b.is === 'box' && b.holds === 'This page', `${b.path} | ${b.holds}`);
  await app.panel.applies('All pages');
  at = await middleOf('[data-box-inside]');
  await drag(at, [Math.round(-40 * k), Math.round(-20 * k)], 'moving-design-moved');
  let moved = await stamps();
  check('moved, it stands there on every page', moved.every((one, i) => near(one.y, first[i].y - 20, 2)) && near(moved[0].x, first[0].x - 40, 2), moved.map((one) => `${one.x},${one.y}`).join(' '));
  at = await middleOf('[data-box-handle="left"]');
  await drag(at, [Math.round(-30 * k), 0]);
  const wider = await stamps();
  check('made wider by its left side, its right side stays: it is still said from the outer margin', near(wider[0].x + wider[0].width, moved[0].x + moved[0].width, 1) && near(wider[0].width, 150, 2), `${wider[0].x} ${wider[0].width}`);
  await undo();
  await undo();
  const back = await stamps();
  check('undone, it stands where the design has it', near(back[0].x, first[0].x, 0.5) && near(back[0].y, first[0].y, 0.5));
  await letGo(app);
  await undo();

  // ==== a picture placed fixed ====
  const pictureNow = async () => {
    for (let n = 1; n < 12; n++) {
      const map = (await maps(app, [n]))[0];
      if (!map) return null;
      for (const one of map.boxes) {
        const thing = one.things.find((t) => t.kind === 'picture');
        if (thing) return { page: n, box: one, thing };
      }
    }
    return null;
  };
  await wordAt(app, 'Harbourwords');
  let picture = await pictureNow();
  check('the picture stands in the running text', picture?.box.carries === 'text', JSON.stringify(picture && { page: picture.page, box: picture.box.name }));
  b = await clickInto(app, await onScreen(picture.page, picture.thing.x + picture.thing.width / 2, picture.thing.y + picture.thing.height / 2), 'thing');
  check('it is taken, and can be dragged', b.is === 'thing' && (await app.exists('[data-placing]')), b.path);
  const map = (await maps(app, [picture.page]))[0];
  const page = { height: 841.89 };
  const down = page.height - map.margins.foot - (picture.thing.y + picture.thing.height + 30);
  at = await middleOf('[data-placing]');
  await drag(at, [0, Math.round(down * k)], 'moving-picture-dragged');
  const placed = (await hook(app, 'drawn()')).find((one) => one.said.carries?.figure);
  check('let go, it has a box of its own that names it, as wide as it was', !!placed && near(placed.said.width, picture.thing.width, 0.5) && placed.element === picture.thing.place.element && !placed.from, JSON.stringify(placed));
  picture = await pictureNow();
  check('and it stands in that box, at the foot of its page', picture?.box.carries === 'figure' && picture.box.drawn && picture.box.y > map.margins.top + 400, JSON.stringify(picture && { page: picture.page, y: picture.box.y }));
  b = await until('the box of the picture to be taken', async () => ((await takenNow(app))?.is === 'box' ? takenNow(app) : null));
  const position = await app.exec(`return document.querySelector('[data-position]')?.dataset.position ?? null`);
  check('the panel says where it stands', position === 'free' || position === 'foot', String(position));
  await app.screenshot('moving-picture-placed');
  await undo();
  picture = await pictureNow();
  check('undone, it stands in its text again', picture?.box.carries === 'text' && (await hook(app, 'drawn()')).length === 0);
  // Again, and its box deleted.
  await letGo(app);
  await wordAt(app, 'Harbourwords');
  picture = await pictureNow();
  await clickInto(app, await onScreen(picture.page, picture.thing.x + picture.thing.width / 2, picture.thing.y + picture.thing.height / 2), 'thing');
  at = await middleOf('[data-placing]');
  await drag(at, [0, Math.round(down * k)]);
  await until('the box of the picture to be taken', async () => (await takenNow(app))?.is === 'box');
  await remade(app, () => app.panel.do('delete'));
  picture = await pictureNow();
  check('deleted there, it is out of the document, with its caption', !picture && (await hook(app, 'drawn()')).length === 0 && !(await thingsOn(app)).some((one) => one.words.includes('Harbourwords')));
  await undo();
  await undo();
  await letGo(app).catch(() => {});

  // ==== how near the text may come to a picture in the text ====
  await wordAt(app, 'Harbourwords');
  picture = await pictureNow();
  b = await clickInto(app, await onScreen(picture.page, picture.thing.x + picture.thing.width / 2, picture.thing.y + picture.thing.height / 2), 'thing');
  around = await aroundNow();
  check('the panel of a picture says how the text goes about it', around?.going === 'none', JSON.stringify(around));
  await choose('shape');
  around = await aroundNow();
  check('chosen to go round it, it says how far the text keeps', around?.going === 'shape' && !!around.away, JSON.stringify(around));
  check('and the dashed line is drawn', await until('the dashed line', () => app.exists('[data-away-edge="right"]'), 5000).catch(() => false));
  const awayWas = mmOf(around.away);
  await app.exec(`${scroller}.scrollTop += 0`);
  await app.screenshot('moving-picture-round');
  await remade(app, () => app.panel.less('away'));
  check('Less brings the text nearer', mmOf((await aroundNow()).away) < awayWas, JSON.stringify(await aroundNow()));
  await undo();
  await remade(app, () => app.panel.more('away'));
  check('More keeps it farther', mmOf((await aroundNow()).away) > awayWas, JSON.stringify(await aroundNow()));
  await undo();
  check('undone, it is as it was', mmOf((await aroundNow()).away) === awayWas, JSON.stringify(await aroundNow()));
  const edge = (await middleOf('[data-away-edge="left"]')) ?? (await middleOf('[data-away-edge="right"]'));
  const side = (await app.exists('[data-away-edge="left"]')) ? -1 : 1;
  await drag(edge, [side * Math.round(15 * k), 0], 'moving-picture-away-dragged');
  check('the dashed line dragged out keeps it farther', near(mmOf((await aroundNow()).away), awayWas + (15 * 25.4) / 72, 1), JSON.stringify(await aroundNow()));
  await undo();
  await undo();
  check('undone, the text is above and below it again', (await aroundNow())?.going === 'none', JSON.stringify(await aroundNow()));
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('moving-failed.png').catch(() => {});
} finally {
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
