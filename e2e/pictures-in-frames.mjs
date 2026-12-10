// Pictures on the surface and in the frames of a page (the addenda of
// 2026-12-08 to records 0173 and 0153): eight pictures of three shapes, wide,
// tall and square, drawn in the page's canvas, dropped on the surface of a
// document are eight cards, each as high as its picture at the card's width,
// with nothing round the picture but the name over it; a card made wider by
// its edge is higher with it, and its picture fills it; two presses on the
// edge give back the usual; dropped together they lie one under another by
// how high each is, none over another. The eight set in Heading over six are six on one
// page, each made to fit its frame, and two on the next in the same frames,
// and no page more. No errors in the page. Screenshots in
// e2e/output/pictures-in-frames-<n>-<what>.png.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** Waits, at most `ms`, until `probe` gives what `ok` takes; gives the last it gave. */
async function until(probe, ok, ms = 8000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(200);
    got = await probe();
  }
  return got;
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-pictures-in-frames-desk-'));
const SURFACE = '[data-element-surface]';
/** Eight plates: four wide, two tall, two square, each of a colour of its own. */
const PLATES = [
  [1200, 400],
  [1200, 400],
  [500, 1000],
  [800, 800],
  [1200, 400],
  [500, 1000],
  [800, 800],
  [1200, 400],
].map(([width, height], i) => ({ file: `Plate ${i + 1}.png`, width, height, hue: i * 45 }));

/** The cards on the surface as they are drawn: the card's box and its picture's, and how large the picture is of itself. */
const cards = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${SURFACE} [data-card]')).map((c) => {
       const img = c.querySelector('img');
       const box = c.getBoundingClientRect();
       const shown = img?.getBoundingClientRect();
       return {
         id: c.dataset.card, name: c.getAttribute('aria-label'),
         card: { width: box.width, height: box.height },
         picture: shown && img.naturalWidth ? { width: shown.width, height: shown.height, of: img.naturalWidth / img.naturalHeight } : null,
       };
     })`,
  );
/** Whether a card holds its picture and nothing more: the picture in its own proportions, as wide as the card but for its edge, and over it only the name. */
const holdsOnly = (c) =>
  !!c.picture &&
  Math.abs(c.picture.width / c.picture.height / c.picture.of - 1) < 0.03 &&
  c.card.width - c.picture.width < 12 &&
  c.card.height - c.picture.height < 44;
/** Files dropped from the desktop at a point of the window, as the system tells of it. */
const drop = (app, paths, x, y) =>
  app.execAsync(
    `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
     const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
     await emit('tauri://drag-enter', { paths: arguments[0], position });
     await emit('tauri://drag-over', { position });
     await emit('tauri://drag-drop', { paths: arguments[0], position });`,
    paths,
    x,
    y,
  );

const app = await App.launch({ width: 1440, height: 900 });

/** The Typst of the preview, as last made; nothing before it is. */
function typst() {
  const found = execFileSync('find', [app.dataDir, '-name', 'document.typ'], { encoding: 'utf8' }).trim().split('\n')[0];
  return found ? readFileSync(found, 'utf8') : '';
}

try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');

  // ---- eight plates of three shapes ----
  for (const plate of PLATES) {
    const url = await app.exec(
      `const canvas = document.createElement('canvas');
       canvas.width = arguments[0];
       canvas.height = arguments[1];
       const g = canvas.getContext('2d');
       g.fillStyle = 'hsl(' + arguments[2] + ' 55% 62%)';
       g.fillRect(0, 0, canvas.width, canvas.height);
       g.strokeStyle = '#222';
       g.lineWidth = 16;
       g.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
       g.fillStyle = '#222';
       g.font = '200px serif';
       g.textAlign = 'center';
       g.textBaseline = 'middle';
       g.fillText(arguments[3], canvas.width / 2, canvas.height / 2);
       return canvas.toDataURL('image/png');`,
      plate.width,
      plate.height,
      plate.hue,
      plate.file.replace(/\D/g, ''),
    );
    plate.path = join(desk, plate.file);
    writeFileSync(plate.path, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
  }

  // ---- a document, its surface, the plates dropped on it ----
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Plates');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.click('.diagram .node.root');
  await app.keys(['Control', 'Shift', 'u']);
  await app.waitFor(SURFACE, 5000);
  await sleep(600);
  const middle = await app.exec(
    `const r = document.querySelector('${SURFACE}').getBoundingClientRect();
     return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`,
  );
  await drop(app, PLATES.map((p) => p.path), middle.x, middle.y);
  await until(() => cards(app), (c) => c.length === 8 && c.every((x) => x.picture));
  await app.click(`${SURFACE} .controls button[aria-label="Show it all"]`);
  await sleep(600);
  let all = await until(() => cards(app), (c) => c.length === 8 && c.every(holdsOnly));
  check('eight pictures dropped on the surface are eight cards', all.length === 8, String(all.length));
  check(
    'each card holds its picture and nothing more: a wide one low, a tall one high',
    all.length === 8 && all.every(holdsOnly),
    JSON.stringify(all.map((c) => [c.name, Math.round(c.card.width), Math.round(c.card.height), c.picture && [Math.round(c.picture.width), Math.round(c.picture.height)]])),
  );
  const shapeOf = (name) => all.find((c) => c.name?.includes(name))?.card;
  check(
    'the cards are of three shapes, as the pictures are',
    !!shapeOf('Plate 1') && shapeOf('Plate 1').width > 2 * shapeOf('Plate 1').height && shapeOf('Plate 3').height > 1.5 * shapeOf('Plate 3').width,
    JSON.stringify([shapeOf('Plate 1'), shapeOf('Plate 3'), shapeOf('Plate 4')]),
  );
  const boxes = await app.exec(
    `return Array.from(document.querySelectorAll('${SURFACE} [data-card]')).map((c) => { const b = c.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })`,
  );
  const over = boxes.some((a, i) => boxes.some((b, j) => j > i && a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]));
  check('dropped together they lie one under another, none over another, the tall ones too', !over, JSON.stringify(boxes.map((b) => b.map(Math.round))));
  await app.screenshot('pictures-in-frames-1-cards');

  // ---- a card made wider by its edge is higher with it, the picture filling it ----
  const wide = all.find((c) => c.name?.includes('Plate 1'));
  const card = `${SURFACE} [data-card="${wide.id}"]`;
  await app.click(card);
  await app.waitFor(`${card} [data-card-edge]`, 3000);
  await app.drag(`${card} [data-card-edge]`, { dx: 90, dy: 0 });
  const wider = await until(
    async () => (await cards(app)).find((c) => c.id === wide.id),
    (c) => !!c && c.card.width > wide.card.width * 1.15 && holdsOnly(c),
  );
  check(
    'made wider by its edge it is higher too, and still holds its picture and nothing more',
    !!wider && wider.card.width > wide.card.width * 1.15 && wider.card.height > wide.card.height * 1.1 && holdsOnly(wider),
    JSON.stringify([wide.card, wider?.card, wider?.picture]),
  );
  await app.screenshot('pictures-in-frames-2-wider');
  await app.exec(`document.querySelector(arguments[0]).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))`, `${card} [data-card-edge]`);
  const usual = await until(
    async () => (await cards(app)).find((c) => c.id === wide.id),
    (c) => !!c && Math.abs(c.card.width - wide.card.width) < 2,
  );
  check('two presses on the edge give back the usual', !!usual && Math.abs(usual.card.width - wide.card.width) < 2 && Math.abs(usual.card.height - wide.card.height) < 2 && holdsOnly(usual), JSON.stringify(usual?.card));

  // ---- the eight in six frames: six on a page, two on the next ----
  await app.view('text');
  await app.waitFor('.text-view .section', 8000);
  await sleep(300);
  await app.keys(['Control', 't']);
  await app.waitFor('.preview .page', 30000);
  await sleep(800);
  await app.openLook('Page');
  await app.waitFor('.side .look .given .choice', 5000);
  await app.exec(
    `const b = Array.from(document.querySelectorAll('.side .look .given .choice')).find((e) => e.textContent.trim() === 'Heading over six' || e.title === 'Heading over six');
     if (!b) throw new Error('no Heading over six');
     b.click();`,
  );
  const source = await until(() => typst(), (t) => (t.match(/#gk-page\(/g) ?? []).length === 2, 20000);
  const pages = await until(() => app.count('.preview .page'), (n) => n === 2, 20000);
  const sheets = source.split('#gk-page(').slice(1);
  const pictures = sheets.map((s) => (s.match(/#gk-picture\(/g) ?? []).length);
  check('eight pictures in six frames are six on one page and two in the same frames again', pictures.join(',') === '6,2', pictures.join(','));
  check('each picture is told the room of its frame, to be made to fit it', sheets.every((s) => (s.match(/cap: gk-room/g) ?? []).length === (s.match(/#gk-picture\(/g) ?? []).length), '');
  check('and they are two pages, none going over to another', pages === 2, String(pages));
  await app.screenshot('pictures-in-frames-3-pages');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  check('the script ran to its end', false, String(error?.stack ?? error));
  await app.screenshot('pictures-in-frames-failed').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok).length;
console.log(failed ? `\n${failed} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
