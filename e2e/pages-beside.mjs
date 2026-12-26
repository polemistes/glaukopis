// The width of one of several images beside each other, asked on the pages
// (typesetting anew, step 27c): three images are put beside each other in the
// text, the second is taken on the pages and made wider in the panel, and then
// narrower than it was. It is as wide as asked, and the other two share what
// is left, the row as wide as before; the text's view of the row is as it was.
// Then the first is said to be half the width in its panel in the text: the
// others give way there as they do on the pages, and the pages follow. At last the
// second is dragged out of the row to a place of its own, and back by an undo.
//
//     node e2e/pages-beside.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { takenNow, click, drawn, letGo, maps, pointer, remade, says, thingsOn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}
const near = (a, b, by = 0.5) => Math.abs(a - b) <= by;
const MM = 72 / 25.4;

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const drawing = (colour) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#f4efe6"/><circle cx="300" cy="200" r="150" fill="${colour}"/></svg>`;
const names = ['The red one', 'The blue one', 'The green one'];
for (const [n, colour] of ['#7a2e2e', '#2e4a7a', '#2e7a4a'].entries()) writeFileSync(join(desk, `${names[n]}.svg`), drawing(colour));
const long =
  'The wrath of Achilles is the first word of the poem and its subject. It is a wrath that belongs to gods more than to men, and what it brings is told at once: pains without number, and the souls of heroes sent to Hades. ';

const app = await App.launch({ width: 1440, height: 900, panel: true });
try {
  await app.installErrorHook();
  const drop = (paths, x, y) =>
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
  const lastParagraph = () =>
    app.exec(
      `const ps = document.querySelectorAll('.text-view .ProseMirror.body > p'); const r = ps[ps.length - 1].getBoundingClientRect();
       return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), bottom: Math.round(r.bottom) };`,
    );
  /** The pictures of the row where the text is written, each as wide as it is drawn there, and what it says of its width. */
  const inText = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('.text-view .row-of > figure')).map((f) => {
         const r = f.querySelector('.picture').getBoundingClientRect();
         return { left: Math.round(r.left), width: Math.round(r.width), said: f.dataset.width ?? null };
       })`,
    );
  /** The pictures on the pages, from the left, with the page they stand on. */
  const onPages = async () => {
    const all = (await maps(app)).flatMap((map, n) =>
      map.boxes.flatMap((box) => box.things).filter((t) => t.kind === 'picture').map((t) => ({ ...t, page: n + 1 })),
    );
    // By the page, then from the left: one made wider is higher too, and need not stand where the others do.
    return all.sort((a, b) => a.page - b.page || a.x - b.x);
  };
  /** Where a point of a page stands in the window; the size of a page is that of the first, which has the first words. */
  const onScreen = (page, x, y) =>
    app.execAsync(
      `const [at] = await window.__glaukopisPages.word(1, 'Achilles');
       const b = document.querySelector('[data-page="' + arguments[0] + '"]').getBoundingClientRect();
       const k = b.width / at.page.width; return { x: b.left + arguments[1] * k, y: b.top + arguments[2] * k };`,
      page,
      x,
      y,
    );

  // ---- three images beside each other in the text ----
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Three beside');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(300);
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.keys(long);
  await app.press('Enter');
  for (const [n, name] of names.entries()) {
    const at = await lastParagraph();
    await drop([join(desk, `${name}.svg`)], at.x, at.y);
    await until(`figure ${n + 1}`, async () => (await app.count('.text-view figure img[src^="blob:"]')) === n + 1, 10000);
    await sleep(200);
    // The caption is given in its panel, which leaves the cursor in it.
    await app.exec(
      `document.querySelectorAll('.text-view figure .picture')[arguments[0]].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }))`,
      n,
    );
    await app.waitFor('.figure-panel [data-caption-switch]', 3000);
    await sleep(300);
    await app.click('.figure-panel [data-caption-switch]');
    await app.waitGone('.figure-panel');
    await app.keys(name);
    await app.press('Enter');
  }
  await app.keys(long + long);
  for (const nth of [1, 2]) {
    await app.exec(
      `document.querySelectorAll('.text-view figure .picture')[arguments[0]].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }))`,
      nth,
    );
    await app.waitFor('.figure-panel', 3000);
    await sleep(300);
    await app.clickText('.figure-panel button', 'Put it beside the one before it');
    await until(`a row of ${nth + 1}`, async () => (await app.count('.text-view .row-of > figure')) === nth + 1, 5000);
    await app.press('Escape');
    await app.waitGone('.figure-panel');
    await sleep(300);
  }
  const textBefore = await inText();
  check(
    'three images stand beside each other where the text is written',
    textBefore.length === 3 && textBefore[0].left + textBefore[0].width <= textBefore[1].left && textBefore[1].left + textBefore[1].width <= textBefore[2].left,
    JSON.stringify(textBefore),
  );
  await app.screenshot('pages-beside-1-text');

  // ---- on the pages ----
  await app.view('pages');
  await drawn(app);
  await sleep(500);
  const before = await onPages();
  const row = (all) => all.slice(0, 3);
  const [a, b, c] = row(before);
  check(
    'on the pages they stand beside each other, as wide as each other',
    before.length === 3 && a.page === b.page && b.page === c.page && near(a.width, b.width) && near(b.width, c.width) && a.x + a.width < b.x && b.x + b.width < c.x,
    JSON.stringify(before.map(({ page, x, width }) => ({ page, x, width }))),
  );
  const across = c.x + c.width - a.x;
  await app.screenshot('pages-beside-2-pages');

  // The second is taken by clicking it: what the panel says is that image, and its width.
  const middle = await onScreen(b.page, b.x + b.width / 2, b.y + b.height / 2);
  let taken = null;
  for (let i = 0; i < 3 && !(taken?.is === 'thing' && taken.on === 'hungWidth'); i++) {
    await click(app, middle);
    taken = await takenNow(app);
  }
  check('the second is taken, and the panel says how wide it is', taken?.is === 'thing' && /^Width [\d.,]+ mm$/.test(taken.row), says(taken));

  // Wider, by three steps.
  for (let i = 0; i < 3; i++) await remade(app, () => app.panel.more('hungWidth'));
  const wider = row(await onPages());
  await app.screenshot('pages-beside-3-wider');
  const by = 3 * 5 * MM;
  check(
    'made wider, it is as much wider as was asked',
    near(wider[1].width, b.width + by, 1),
    `${b.width.toFixed(1)} to ${wider[1].width.toFixed(1)}, asked ${by.toFixed(1)} more`,
  );
  check(
    'and the other two share what is left, the row as wide as it was',
    near(wider[0].width, wider[2].width) && wider[0].width < a.width - 10 && near(wider[2].x + wider[2].width - wider[0].x, across, 1),
    JSON.stringify(wider.map(({ x, width }) => ({ x: Math.round(x), width: Math.round(width) }))),
  );
  check(
    'they stand beside each other still, on the same page',
    wider[0].x + wider[0].width < wider[1].x && wider[1].x + wider[1].width < wider[2].x && wider.every((p) => p.page === a.page),
    JSON.stringify(wider.map(({ x, y, width, height }) => ({ x: Math.round(x), y: Math.round(y), height: Math.round(height), width: Math.round(width) }))),
  );
  const now = await takenNow(app);
  check('the panel says the width it has now', now?.is === 'thing' && now.row !== taken.row, says(now));

  // Narrower than it was at first, by a width written.
  await remade(app, () => app.panel.write('20', 'hungWidth'));
  const narrower = row(await onPages());
  await app.screenshot('pages-beside-4-narrower');
  check(
    'written narrower, it is so wide, and the others wider than at first',
    near(narrower[1].width, 20 * MM, 1) && narrower[0].width > a.width + 5 && near(narrower[0].width, narrower[2].width) && near(narrower[2].x + narrower[2].width - narrower[0].x, across, 1),
    JSON.stringify(narrower.map(({ x, width }) => ({ x: Math.round(x), width: Math.round(width) }))),
  );
  await letGo(app);

  // ---- the text is as it was ----
  await app.view('text');
  await app.waitFor('.text-view .row-of', 5000);
  await sleep(500);
  const textAfter = await inText();
  check(
    "the text's view of the row is as it was",
    JSON.stringify(textAfter) === JSON.stringify(textBefore),
    `${JSON.stringify(textBefore)} | ${JSON.stringify(textAfter)}`,
  );
  await app.screenshot('pages-beside-5-text');

  // ---- a width said in the text: the others give way, there and on the pages ----
  await app.exec(
    `document.querySelectorAll('.text-view figure .picture')[0].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }))`,
  );
  await app.waitFor('.figure-panel', 3000);
  await sleep(300);
  await app.clickText('.figure-panel button', 'Half');
  await sleep(300);
  await app.press('Escape');
  await app.waitGone('.figure-panel');
  const half = await until('the others to give way in the text', async () => {
    const all = await inText();
    return all.length === 3 && all[0].width > all[1].width * 1.5 ? all : null;
  });
  check(
    'said to be half the width in the text, the first is twice as wide as each of the others, which give way alike',
    near(half[0].width, 2 * half[1].width, 3) && near(half[1].width, half[2].width, 1) && half[0].left + half[0].width <= half[1].left,
    JSON.stringify(half),
  );
  await app.screenshot('pages-beside-6-text-half');
  await app.view('pages');
  await drawn(app);
  await sleep(500);
  const followed = row(await onPages());
  check(
    'on the pages the first and the third share what the second leaves as the text now says, the first twice the third',
    near(followed[0].width, 2 * followed[2].width, 2),
    JSON.stringify(followed.map(({ x, width }) => ({ x: Math.round(x), width: Math.round(width) }))),
  );
  await app.screenshot('pages-beside-7-pages-half');

  // ---- one is dragged out to a place of its own, and the two others stay beside each other ----
  const out = followed[1];
  const from = await onScreen(out.page, out.x + out.width / 2, out.y + out.height / 2);
  let held = null;
  for (let i = 0; i < 3 && !(held?.is === 'thing' && held.on === 'hungWidth'); i++) {
    await click(app, from);
    held = await takenNow(app);
  }
  await remade(app, () =>
    pointer(app, [
      { type: 'pointerMove', origin: 'viewport', x: Math.round(from.x), y: Math.round(from.y) },
      { type: 'pointerDown', button: 0 },
      { type: 'pointerMove', origin: 'viewport', x: Math.round(from.x) + 60, y: Math.round(from.y) + 100, duration: 80 },
      { type: 'pointerMove', origin: 'viewport', x: Math.round(from.x) + 120, y: Math.round(from.y) + 220, duration: 80 },
      { type: 'pause', duration: 200 },
      { type: 'pointerUp', button: 0 },
    ]),
  );
  await app.screenshot('pages-beside-8-out');
  const things = (await thingsOn(app)).filter((thing) => thing.kind === 'picture');
  const placed = things.filter((thing) => thing.box !== 'text');
  const left = things.filter((thing) => thing.box === 'text');
  check(
    'one is dragged out of the row to a box of its own, further down, and the others stay beside each other',
    placed.length === 1 && placed[0].y > out.y + 50 && left.length === 2 && left[0].page === left[1].page && left[0].x + left[0].width < left[1].x,
    JSON.stringify(things.map(({ box, x, y, width }) => ({ box, x: Math.round(x), y: Math.round(y), width: Math.round(width) }))),
  );
  await remade(app, () => app.keys(['Control', 'z']));
  check('undone, the three stand beside each other again', row(await onPages()).every((one, i) => near(one.x, followed[i].x)));
  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  check('the script ran to its end', false, error.stack ?? String(error));
  await app.screenshot('pages-beside-failed').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
