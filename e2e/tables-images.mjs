// An image in the cell of a table. A document with a table is brought in, and an image is
// dropped into one of its cells: it stands there in the text, no wider than its cell, and
// on the pages in the cell, whose row is as high as it needs. It is taken there by the way
// in from its table, dragged out of the cell to a place of its own on the page, and the
// cell is there still, with the words it had; an undo puts it back. Screenshots in
// e2e/output/cell-image-<what>.png.
//
//     node e2e/tables-images.mjs
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { broughtIn, clickInto, drawn, maps, pointer, remade, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-cell-image-'));
const water = 'and the water came in over the stones as the moon drew it, slowly and then all at once. ';
writeFileSync(
  join(desk, 'sea.md'),
  `---\ntitle: The Sea\n---\n\n# The tides\n\nTide0 begins, ${water.repeat(3)}\n\n| Place | Depth | Seen |\n| --- | --- | --- |\n| Harbourend | 12.5 | shells |\n| Shoreline | 3.25 | nets |\n\nTide1 begins, ${water.repeat(6)}\n`,
);
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(desk, 'Owl.jpg'));

const app = await App.launch({ width: 1440, height: 900, panel: true });
/** Every image on the first page, with the box it stands in, and the table. */
const onPage = async () => {
  const [map] = await maps(app, [1]);
  const all = map.boxes.flatMap((box) => box.things.map((thing) => ({ ...thing, box: box.name })));
  return { images: all.filter((t) => t.kind === 'picture'), table: all.find((t) => t.kind === 'table') };
};
const at = (x, y) =>
  app.exec(
    `const b = document.querySelector('[data-page="1"]').getBoundingClientRect(), k = b.width / 595.28;
     return { x: Math.round(b.left + arguments[0] * k), y: Math.round(b.top + arguments[1] * k) };`,
    x,
    y,
  );

try {
  await app.installErrorHook();
  await broughtIn(app, 'The Sea', join(desk, 'sea.md'));
  const before = (await onPage()).table;

  // ---- dropped into a cell in the text ----
  await app.view('text');
  await app.waitFor('.text-view figure.tabular td', 8000);
  await sleep(400);
  // It is put where it is dropped in the text that is written in, and else at the end of that.
  await app.exec(`document.querySelector('.text-view figure.tabular').closest('.section').querySelector('p').scrollIntoView({ block: 'center' })`);
  await app.click('.text-view .section:has(figure.tabular) p');
  await until('the text to be written in', () => app.exists('.text-view .ProseMirror.body figure.tabular, .text-view .ProseMirror.body table'));
  await sleep(300);
  const cell = await app.exec(
    `const cells = [...document.querySelectorAll('.text-view figure.tabular td')], c = cells.find((one) => one.textContent.trim() === 'shells');
     c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect();
     return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`,
  );
  await app.execAsync(
    `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
     const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
     await emit('tauri://drag-enter', { paths: [arguments[0]], position });
     await emit('tauri://drag-over', { position });
     await emit('tauri://drag-drop', { paths: [arguments[0]], position });`,
    join(desk, 'Owl.jpg'),
    cell.x,
    cell.y,
  );
  const inText = await until('the image in the cell', () =>
    app.exec(
      `const img = document.querySelector('.text-view figure.tabular td img[src^="blob:"]'); if (!img?.complete) return null;
       const c = img.closest('td').getBoundingClientRect(), i = img.getBoundingClientRect();
       return i.width > 4 && { words: img.closest('td').textContent.replace(/\\s+/g, ' ').trim(), inside: i.left >= c.left - 1 && i.right <= c.right + 1, wide: Math.round(i.width) };`,
    ),
  );
  check('dropped into a cell it stands there, no wider than the cell, and the words of the cell are there', inText.inside && /shells/.test(inText.words), JSON.stringify(inText));
  await app.screenshot('cell-image-1-text.png');
  await app.press('Escape');

  // ---- on the pages ----
  await app.view('pages');
  await drawn(app);
  await sleep(500);
  let { images, table } = await onPage();
  const held = images[0];
  check(
    'on the pages it is in the table, whose row is as high as it needs',
    images.length === 1 && held.x >= table.x - 1 && held.x + held.width <= table.x + table.width + 1 && held.y >= table.y && held.y + held.height <= table.y + table.height + 1 && table.height > before.height + held.height * 0.6,
    JSON.stringify({ image: [held?.x, held?.y, held?.width, held?.height].map(Math.round), table: [table?.x, table?.y, table?.width, table?.height].map(Math.round) }),
  );
  await app.screenshot('cell-image-2-pages.png');

  // ---- taken, and dragged out ----
  const from = await at(held.x + held.width / 2, held.y + held.height / 2);
  const taken = await clickInto(app, from, 'thing');
  check('it is taken by the way in through its table and its cell', /Table > Cell > Image/.test(taken?.path ?? ''), taken?.path);
  await app.screenshot('cell-image-3-taken.png');
  await remade(app, () =>
    pointer(app, [
      { type: 'pointerMove', origin: 'viewport', x: from.x, y: from.y },
      { type: 'pointerDown', button: 0 },
      { type: 'pointerMove', origin: 'viewport', x: from.x - 40, y: from.y + 120, duration: 80 },
      { type: 'pointerMove', origin: 'viewport', x: from.x - 80, y: from.y + 240, duration: 80 },
      { type: 'pause', duration: 200 },
      { type: 'pointerUp', button: 0 },
    ]),
  );
  ({ images, table } = await onPage());
  check('dragged out it has a place of its own, and the table is as high as it was before', images.length === 1 && images[0].box !== 'text' && images[0].y > table.y + table.height && Math.abs(table.height - before.height) < 16, JSON.stringify({ box: images[0]?.box, table: Math.round(table.height), before: Math.round(before.height) }));
  await app.screenshot('cell-image-4-out.png');
  await remade(app, () => app.keys(['Control', 'z']));
  ({ images } = await onPage());
  check('undone, it is in the cell again', images.length === 1 && images[0].box === 'text' && Math.abs(images[0].y - held.y) < 1);
  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  check('the script ran to its end', false, error.stack ?? String(error));
  await app.screenshot('cell-image-failed.png').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
