// Pictures in the frames of a page and on a surface (the addendum of
// 2026-12-08 to record 0153, and the cards of
// docs/plans/the-inbox-and-surfaces.md, stage 2): eight pictures of three
// shapes, wide, tall and square, drawn in the page's canvas, are each dropped
// on an element in the diagram of a document, whose text they are from then.
// The eight set in Heading over six are six on one page, each made to fit
// its frame, and two on the next in the same frames, and no page more. The
// document laid on a surface is one card; expanded, its eight pictures are
// cards inside it; two of them dragged out onto the ground are cards as
// high as their pictures at the card's width, with nothing round the picture
// but the name over it; a card made wider by its edge is higher with it,
// and its picture fills it; two presses on the edge give back the usual. No
// errors in the page. Screenshots in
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
const SURFACE = '[data-surface-cards]';
const ELEMENT = 'element-6066-11e4-a52e-4f735466cecf';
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
         id: c.dataset.card, name: c.getAttribute('aria-label'), ground: c.hasAttribute('data-ground'),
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

/** The node of an element in the diagram, by its name. */
const node = (name) =>
  app.exec(
    `return Array.from(document.querySelectorAll('.diagram .node')).find((n) => n.querySelector('.caption .name')?.textContent.trim() === arguments[0]) ?? null`,
    name,
  );
/** A card of the surface, on the ground or inside another, by its name. */
const card = (name, ground) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${SURFACE} [data-card]')).find((c) => c.getAttribute('aria-label') === arguments[0] && c.hasAttribute('data-ground') === arguments[1]) ?? null`,
    name,
    ground,
  );
/** Drags an element of the page to a point of the window. */
async function dragTo(from, to) {
  const a = await app.el(from);
  await app.cmd('POST', '/actions', {
    actions: [
      {
        type: 'pointer',
        id: 'mouse',
        parameters: { pointerType: 'mouse' },
        actions: [
          { type: 'pointerMove', origin: { [ELEMENT]: a }, x: 0, y: 0 },
          { type: 'pointerDown', button: 0 },
          { type: 'pause', duration: 60 },
          { type: 'pointerMove', origin: 'pointer', x: 9, y: 9, duration: 40 },
          { type: 'pointerMove', origin: 'viewport', x: to.x - 12, y: to.y - 12, duration: 160 },
          { type: 'pointerMove', origin: 'viewport', x: to.x, y: to.y, duration: 80 },
          { type: 'pause', duration: 120 },
          { type: 'pointerUp', button: 0 },
        ],
      },
    ],
  });
  await app.cmd('DELETE', '/actions');
}
/** A point of the window on the ground of the surface: so far from its top left corner. */
const groundAt = (dx, dy) =>
  app.exec(`const r = document.querySelector('${SURFACE}').getBoundingClientRect(); return { x: Math.round(r.left + arguments[0]), y: Math.round(r.top + arguments[1]) }`, dx, dy);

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

  // ---- a document of eight elements, a plate dropped on each in the diagram ----
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Plates');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  for (const plate of PLATES) {
    await app.view('text');
    await app.newElementUnder();
    await app.keys(plate.file.replace('.png', ''));
    await app.press('Enter');
    await sleep(400);
    await app.press('Escape');
    await sleep(250);
  }
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(600);
  for (const plate of PLATES) {
    const at = await app.exec(
      `const r = arguments[0].getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }`,
      await node(plate.file.replace('.png', '')),
    );
    await drop(app, [plate.path], at.x, at.y);
    await sleep(900);
  }
  const files = await until(
    () => app.execAsync(`return await window.__TAURI_INTERNALS__.invoke('files_list', {})`),
    (l) => PLATES.every((p) => (l.files ?? []).some((f) => f.name === p.file)),
    20000,
  );
  check('eight pictures dropped on eight elements are among the library’s files', PLATES.every((p) => (files.files ?? []).some((f) => f.name === p.file)), String((files.files ?? []).length));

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

  // ---- on a surface: the document one card, its pictures cards inside it ----
  await app.home();
  await sleep(1200);
  await app.click('[data-new-surface]');
  await app.waitFor('[data-naming]', 5000);
  await app.keys('Plates laid out');
  await app.press('Enter');
  const row = await until(() => app.exec(`return document.querySelector('[data-surface-row]')?.dataset.surfaceRow ?? null`), Boolean);
  if (!(await app.exists(SURFACE))) await app.click(`[data-surface-row="${row}"]`);
  await app.waitFor(SURFACE, 10000);
  await sleep(500);
  const documentRow = await app.exec(
    `return Array.from(document.querySelectorAll('[data-projects-pane] .list .row.project')).find((r) => r.querySelector('.name')?.textContent.trim() === 'Plates') ?? null`,
  );
  await dragTo(documentRow, await groundAt(60, 50));
  await until(() => card('Plates', true), Boolean, 15000);
  await app.click(await app.exec(`return arguments[0].querySelector(':scope > [data-card-head] [data-card-arrow]')`, await card('Plates', true)));
  // Only those the card shows are drawn; the last written stands first.
  let all = await until(() => cards(app), (c) => c.filter((x) => !x.ground && x.picture).length >= 3, 15000);
  const inside = all.filter((c) => !c.ground);
  const count = await app.exec(`return arguments[0].querySelector(':scope > [data-card-head] [data-card-count]')?.textContent.trim() ?? null`, await card('Plates', true));
  check('laid on a surface and expanded, the document holds its eight pictures as cards inside its card, those it shows drawn', count === '8' && inside.length >= 3 && inside.every((c) => c.picture), JSON.stringify([count, inside.map((c) => [c.name, !!c.picture])]));
  const high = (name) => inside.find((c) => c.name === name)?.card.height ?? 0;
  check('a wide picture on a low card, a tall one on a high card', high('Plate 8') > 60 && high('Plate 6') > 1.5 * high('Plate 8'), JSON.stringify([high('Plate 8'), high('Plate 7'), high('Plate 6')]));
  await app.screenshot('pictures-in-frames-4-inside');

  // ---- dragged out onto the ground: each a card as high as its picture ----
  for (const [name, x] of [
    ['Plate 1', 520],
    ['Plate 3', 820],
  ]) {
    // Scrolled to, in the card that holds it, and dragged from there.
    await app.exec(`const b = arguments[0].querySelector('[data-card-body]'); b.scrollTop = b.scrollHeight;`, await card('Plates', true));
    await until(() => card(name, false), Boolean);
    await app.exec(`arguments[0].scrollIntoView({ block: 'center' })`, await card(name, false));
    await sleep(500);
    await dragTo(await card(name, false), await groundAt(x, 60));
    await until(() => card(name, true), Boolean);
  }
  await sleep(800);
  all = await until(() => cards(app), (c) => c.filter((x) => x.ground && x.picture).length === 2 && c.filter((x) => x.ground && x.picture).every(holdsOnly));
  const wide = all.find((c) => c.ground && c.name === 'Plate 1');
  const tall = all.find((c) => c.ground && c.name === 'Plate 3');
  check(
    'on the ground each holds its picture and nothing more: a wide one low, a tall one high',
    !!wide && !!tall && holdsOnly(wide) && holdsOnly(tall) && wide.card.width > 2 * wide.card.height && tall.card.height > 1.5 * tall.card.width,
    JSON.stringify([wide?.card, wide?.picture, tall?.card, tall?.picture]),
  );
  await app.screenshot('pictures-in-frames-5-on-the-ground');

  // ---- a card made wider by its edge is higher with it, the picture filling it ----
  const one = `${SURFACE} [data-ground][data-card="${wide.id}"]`;
  await app.click(one);
  await app.waitFor(`${one} [data-card-edge]`, 3000);
  await app.drag(`${one} [data-card-edge]`, { dx: 90, dy: 0 });
  const wider = await until(
    async () => (await cards(app)).find((c) => c.id === wide.id),
    (c) => !!c && c.card.width > wide.card.width * 1.15 && holdsOnly(c),
  );
  check(
    'made wider by its edge it is higher too, and still holds its picture and nothing more',
    !!wider && wider.card.width > wide.card.width * 1.15 && wider.card.height > wide.card.height * 1.1 && holdsOnly(wider),
    JSON.stringify([wide.card, wider?.card, wider?.picture]),
  );
  await app.screenshot('pictures-in-frames-6-wider');
  await app.exec(`document.querySelector(arguments[0]).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))`, `${one} [data-card-edge]`);
  const usual = await until(
    async () => (await cards(app)).find((c) => c.id === wide.id),
    (c) => !!c && Math.abs(c.card.width - wide.card.width) < 2,
  );
  check('two presses on the edge give back the usual', !!usual && Math.abs(usual.card.width - wide.card.width) < 2 && Math.abs(usual.card.height - wide.card.height) < 2 && holdsOnly(usual), JSON.stringify(usual?.card));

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
