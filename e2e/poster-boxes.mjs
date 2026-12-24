// A poster's frame for an image, as the owner tried it (2026-12-18): an image
// dragged in from the desktop fills the frame; a box drawn over the picture
// from Add lies in front of it and is taken by a click in it, also after the
// picture is moved; the picture deleted, the frame waits for one again where
// the type has it and takes another; the frame deleted by two Deletes, what
// was given first and then the frame; a picture and a box drawn from Add each
// lie in front of what was there. Screenshots in
// e2e/output/poster-boxes-<what>.png.
//
//     node e2e/poster-boxes.mjs

import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { takenNow, broughtIn, click, drawn, maps, pointer, says, stamps, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-poster-boxes-'));
writeFileSync(
  join(desk, 'waves.md'),
  '---\ntitle: Waves\n---\n\n# An evening of songs\n\nFrom the sea, sung by the choir of the harbour.\n\n# Sunday 21 June\n\nAt eight in the evening.\n\n# The Old Boathouse\n\nBy the quay, under the lighthouse.\n\n# Tickets\n\nAt the door, or from the shop by the church.\n',
);
const photograph = join(desk, 'Harbour.jpg');
copyFileSync(join(import.meta.dirname, 'fixtures', 'photograph.jpg'), photograph);

const app = await App.launch({ width: 1440, height: 900, panel: true });
const P = '.pages-view';

/** Does something, and waits for the pages to follow where they change. */
const follows = async (does, ms = 15000) => {
  const were = await stamps(app);
  await does();
  const changed = await until('the pages to follow', async () => (await stamps(app)) !== were, ms).then(
    () => true,
    () => false,
  );
  await drawn(app);
  await sleep(300);
  return changed;
};
const frames = () =>
  app.exec(`return [...document.querySelectorAll('${P} [data-waiting]')].map((e) => ({ name: e.dataset.waiting, waits: e.dataset.waits }))`);
const page1 = async () => (await maps(app, [1]))[0];
const boxNamed = async (name) => {
  const map = await page1();
  return [...(map?.boxes ?? []), ...(map?.empty ?? [])].find((one) => one.name === name) ?? null;
};
/** A point of the first page, in points, as a point of the window. */
const at = (x, y) =>
  app.exec(
    `const p = document.querySelector('${P} [data-page="1"]').getBoundingClientRect();
     const [w, h] = window.__glaukopisPages.sizes()[0];
     return { x: Math.round(p.left + (arguments[0] / w) * p.width), y: Math.round(p.top + (arguments[1] / h) * p.height) };`,
    x,
    y,
  );
const dropImage = (on) =>
  app.execAsync(
    `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
     const position = { x: arguments[1], y: arguments[2] };
     await emit('tauri://drag-enter', { paths: arguments[0], position });
     await emit('tauri://drag-over', { position });
     await emit('tauri://drag-drop', { paths: arguments[0], position });`,
    [photograph],
    on.x,
    on.y,
  );
async function choose(item) {
  await app.click('[data-pages-add]');
  await app.waitFor('.menu');
  await sleep(150);
  await app.clickText('.menu [role="menuitem"]', item);
  await sleep(150);
}
/** Draws from one point of the first page to another, as the pointer does. */
async function drawFrom(from, to) {
  const [a, b] = [await at(from.x, from.y), await at(to.x, to.y)];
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
  await pointer(app, [{ type: 'pointerUp', button: 0 }]);
  await app.cmd('DELETE', '/actions');
}
/** Whether one box lies in front of another on a page: later among its boxes. */
const inFrontOf = (map, front, back) => {
  const names = map.boxes.map((box) => box.name);
  return names.includes(front) && names.indexOf(front) > names.indexOf(back);
};
const order = async () => (await page1()).boxes.map((b) => `${b.name}:${b.carries}${b.order ? `@${b.order}` : ''}`).join(' ');
const drawnNow = () => app.exec(`return window.__glaukopisPages.drawn()`);

try {
  await app.installErrorHook();
  await broughtIn(app, 'Poster of the evening', join(desk, 'waves.md'));
  await app.openMap('Waves');
  await app.typesetHere();
  await app.view('pages');
  await drawn(app);
  check('a document is made a poster', await app.chooseWhat('Poster'));
  await drawn(app);
  const waiting = await until('the frames that wait', async () => ((await frames()).length ? frames() : null), 15000).catch(() => []);
  const forImage = waiting.find((f) => f.waits === 'image');
  check('a frame waits for an image', !!forImage, JSON.stringify(waiting));
  const frameBox = await boxNamed(forImage.name);

  // ---- the image from the desktop into the frame ----
  const middle = await at(frameBox.x + frameBox.width / 2, frameBox.y + frameBox.height / 2);
  await follows(() => dropImage(middle));
  const filled = await boxNamed(forImage.name);
  const kept = await app.exec(`return window.__glaukopisPages.inBoxes()`);
  check('an element is made of it in Boxes, called as its file', filled?.carries === 'element' && kept.some((one) => one.id === filled.said), JSON.stringify(kept));
  check('the image fills the frame', filled && !(await frames()).some((f) => f.name === forImage.name), JSON.stringify(filled && { carries: filled.carries, said: filled.said, things: filled.things?.length }));
  await app.screenshot('poster-boxes-1-image');

  // ---- a box drawn over the picture ----
  const were = new Set((await drawnNow()).map((one) => one.box));
  await choose('Box');
  await follows(() =>
    drawFrom(
      { x: filled.x + filled.width * 0.25, y: filled.y + filled.height * 0.3 },
      { x: filled.x + filled.width * 0.75, y: filled.y + filled.height * 0.6 },
    ),
  );
  const made = await until('the box drawn', async () => (await drawnNow()).find((one) => !were.has(one.box)), 8000).catch(() => null);
  const drawnBox = made && (await boxNamed(made.box));
  check('a box is drawn over the picture, and taken', drawnBox && (await takenNow(app))?.path.endsWith('Box'), says(await takenNow(app)));
  check('it lies in front of the picture', inFrontOf(await page1(), made?.box, forImage.name), await order());
  await app.screenshot('poster-boxes-2-box-drawn');
  await app.press('Escape');
  await sleep(400);

  // ---- a click in the box ----
  const inBox = drawnBox && (await at(drawnBox.x + drawnBox.width / 2, drawnBox.y + drawnBox.height / 2));
  if (inBox) {
    await click(app, inBox);
    const taken = await until('something to be taken', () => takenNow(app), 4000).catch(() => null);
    check('a click in the box drawn over the picture takes the box', taken?.path.endsWith('Box'), says(taken));
    check('which says what it contains, to be chosen', await app.exec(`return !!document.querySelector('${app.panel.within('[data-contains]')}')`), says(taken));
    await app.screenshot('poster-boxes-3-clicked');
    await app.press('Escape');
    await sleep(400);
  }

  // ---- the image taken and moved ----
  const imageAt = { x: filled.x + 60, y: filled.y + filled.height / 2 };
  await click(app, await at(imageAt.x, imageAt.y));
  const image = await until('something to be taken', () => takenNow(app), 4000).catch(() => null);
  check('a click on the picture beside the box takes the box of the picture', image?.path.endsWith('Image box'), says(image));
  {
    const [a, b] = [await at(imageAt.x, imageAt.y), await at(imageAt.x + 200, imageAt.y + 60)];
    await follows(async () => {
      await pointer(app, [
        { type: 'pointerMove', origin: 'viewport', x: a.x, y: a.y },
        { type: 'pointerDown', button: 0 },
        { type: 'pause', duration: 200 },
        ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ type: 'pointerMove', origin: 'viewport', x: Math.round(a.x + ((b.x - a.x) * i) / 8), y: Math.round(a.y + ((b.y - a.y) * i) / 8), duration: 50 })),
        { type: 'pause', duration: 200 },
        { type: 'pointerUp', button: 0 },
      ]);
      await app.cmd('DELETE', '/actions');
    });
  }
  const moved = await boxNamed(forImage.name);
  check('the picture is dragged to another place', moved && moved.x > filled.x + 150, JSON.stringify(moved && { x: moved.x, y: moved.y }));
  await app.screenshot('poster-boxes-4-moved');
  await app.press('Escape');
  await sleep(400);
  if (inBox) {
    await click(app, inBox);
    const now = await until('something to be taken', () => takenNow(app), 4000).catch(() => null);
    check('the box is still taken by a click in it', now?.path.endsWith('Box'), says(now));
    await app.press('Escape');
    await sleep(400);
  }

  // ---- the image deleted, and another given ----
  await click(app, await at(moved.x + 30, moved.y + 100));
  check('the picture is taken again', (await until('something to be taken', () => takenNow(app), 4000).catch(() => null))?.path.endsWith('Image box'), says(await takenNow(app)));
  await follows(() => app.press('Delete'));
  const back = (await frames()).find((f) => f.name === forImage.name);
  const emptied = await boxNamed(forImage.name);
  check('deleted, the frame waits for an image again, where the type has it', back && emptied && emptied.x === frameBox.x && emptied.y === frameBox.y, JSON.stringify(emptied && { x: emptied.x, y: emptied.y, waits: emptied.waits }));
  await app.screenshot('poster-boxes-5-deleted');
  await app.press('Escape');
  await sleep(400);
  const beside = { x: frameBox.x + 40, y: frameBox.y + 300 };
  await follows(() => at(beside.x, beside.y).then(dropImage));
  check('another image dropped on it fills it', !(await frames()).some((f) => f.name === forImage.name), JSON.stringify(await frames()));
  await app.screenshot('poster-boxes-6-again');

  // ---- the frame deleted: what was given first, then the frame itself ----
  await app.press('Escape');
  await sleep(400);
  await click(app, await at(beside.x, beside.y));
  check('the frame is taken', (await until('something to be taken', () => takenNow(app), 4000).catch(() => null))?.path.endsWith('Image box'), says(await takenNow(app)));
  await follows(() => app.press('Delete'));
  check('the first Delete takes its image away', (await frames()).some((f) => f.name === forImage.name));
  if (!(await takenNow(app))) await click(app, await at(beside.x, beside.y));
  await follows(() => app.press('Delete'));
  check('and the next the frame', !(await boxNamed(forImage.name)), JSON.stringify(await frames()));
  await app.press('Escape');
  await sleep(400);
  await app.screenshot('poster-boxes-7-frame-deleted');

  // ---- a picture and a box from Add ----
  const before = new Set((await drawnNow()).map((one) => one.box));
  // The file is chosen by the hook, in place of the system's dialog.
  await app.execAsync(`return await window.__glaukopisAdding.picture(arguments[0])`, photograph);
  await follows(() => drawFrom({ x: 100, y: 120 }, { x: 400, y: 330 }), 6000);
  const picture = await until('the picture drawn', async () => (await drawnNow()).find((one) => !before.has(one.box)), 8000).catch(() => null);
  check('a picture from Add is there, in front of the box drawn before it', picture && inFrontOf(await page1(), picture.box, made?.box), await order());
  await app.screenshot('poster-boxes-8-picture');
  await app.press('Escape');
  await sleep(400);
  before.add(picture?.box);
  await choose('Box');
  await follows(() => drawFrom({ x: 60, y: 600 }, { x: 200, y: 700 }));
  const another = await until('a box drawn', async () => (await drawnNow()).find((one) => !before.has(one.box)), 8000).catch(() => null);
  const all = await page1();
  check('a box from Add is there, in front of all', another && all.boxes.at(-1)?.name === another.box, await order());
  await app.screenshot('poster-boxes-9-box');

  const errors = await app.pageErrors();
  check('the page said nothing was wrong', errors.length === 0, errors.join(' | '));
} catch (e) {
  console.error(e);
  check('the script ran to its end', false, e?.message ?? String(e));
  await app.screenshot('poster-boxes-stopped').catch(() => {});
} finally {
  await app.close().catch(() => {});
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
