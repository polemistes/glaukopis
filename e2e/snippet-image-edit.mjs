// The image of an image snippet edited (record 0135; stage 3 of
// docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md). A PDF of one
// scan with words laid unseen over it is made a stack of one page, so that the
// snippet's image has words read in it; then:
//
// 1. the snippet has Edit over its picture and in its menu;
// 2. Edit opens the picture beside the list of the stack, the editing begun,
//    its button reading Keep, no side opened and the window still at
//    Snippets (the plan of the surface anew, part 5); Cancel leaves it, and
//    the snippet's image is as it was;
// 3. on the surface, its line dragged out of the stack to lie as a card,
//    Edit in the card's menu opens it beside the surface, which stays; Turn
//    right, Keep: the snippet shows another image, made from the first and
//    turned (its sides the other way round), without the words that were read
//    in the first, which keeps them, and its card shows it; the message says
//    the image is edited, with Undo;
// 4. Undo shows the first image again;
// 5. an image of the library edited in a side keeps its button as it was,
//    Keep as a new file, and makes a new file of the library;
// 6. no errors in the page.
//
// Screenshots in e2e/output/snippet-image-edit-<n>-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** Waits, at most `ms`, until `probe` gives what `ok` takes; gives the last it gave. */
async function until(probe, ok, ms = 10000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(200);
    got = await probe();
  }
  return got;
}

const WORDS =
  'The quick brown fox jumps over the lazy dog while the others look on and the morning goes by in a quiet way for everyone who is there to see it';

/** A PDF of one page that draws the JPEG over all of it, with words laid unseen over it. */
function pdfOf(jpeg, width, height, pageWidth, pageHeight) {
  const parts = [];
  const offsets = [];
  let length = 0;
  const push = (bytes) => {
    const buffer = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes, 'latin1');
    parts.push(buffer);
    length += buffer.length;
  };
  const object = (n, body) => {
    offsets[n] = length;
    push(`${n} 0 obj\n${body}\nendobj\n`);
  };
  push('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  object(
    3,
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 6 0 R >> /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>`,
  );
  const content = `q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /Im0 Do Q\nBT /F1 6 Tf 3 Tr 4 ${pageHeight - 12} Td (${WORDS}) Tj ET\n`;
  object(4, `<< /Length ${content.length} >>\nstream\n${content}endstream`);
  offsets[5] = length;
  push('5 0 obj\n');
  push(
    `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
  );
  push(jpeg);
  push('\nendstream\nendobj\n');
  object(6, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const xref = length;
  push(
    `xref\n0 7\n0000000000 65535 f \n${[1, 2, 3, 4, 5, 6].map((n) => `${String(offsets[n]).padStart(10, '0')} 00000 n \n`).join('')}`,
  );
  push(`trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return Buffer.concat(parts);
}

async function menuItems(app) {
  await app.waitFor('.menu [role="menuitem"]', 3000);
  await sleep(150);
  return app.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((m) => m.textContent.trim())`);
}
async function choose(app, words) {
  const item = await app.exec(
    `return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).find((m) => m.textContent.trim().startsWith(arguments[0])) ?? null`,
    words,
  );
  if (!item) throw new Error(`no item ${words} in the menu`);
  await app.click(item);
  await sleep(400);
}
const read = (app) => app.exec(`return window.__glaukopisNotebook?.read() ?? null`);
const toasts = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('.toaster .toast')).map((e) => e.textContent.replace(/\\s+/g, ' ').trim())`);

/** Drags an element to a point of the surface low and to the right, where nothing lies. */
async function dragOntoGround(app, selector) {
  const el = await app.exec(`return document.querySelector(arguments[0])`, selector);
  const to = await app.exec(
    `const s = document.querySelector('[data-surface]').getBoundingClientRect();
     const e = arguments[0].getBoundingClientRect();
     const x = s.right - 160, y = s.bottom - 110;
     return { dx: Math.round(x - (e.left + e.width / 2)), dy: Math.round(y - (e.top + e.height / 2)) };`,
    el,
  );
  await app.drag(el, to);
  await sleep(500);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-snippet-edit-desk-'));
const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-snippet-edit-'));

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  const invoke = (command, args = {}) =>
    app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, command, args);

  // ---- a scan with words, a stack of its page ----
  const url = await app.exec(
    `const [width, height] = arguments;
     const canvas = document.createElement('canvas');
     canvas.width = width;
     canvas.height = height;
     const g = canvas.getContext('2d');
     g.fillStyle = '#e8e4d8';
     g.fillRect(0, 0, width, height);
     for (let i = 0; i < 300; i++) {
       g.fillStyle = 'hsl(' + ((i * 11) % 360) + ' 40% ' + (20 + (i % 60)) + '%)';
       g.fillRect((i * 37) % width, (i * 91) % height, 20 + (i % 30), 6 + (i % 12));
     }
     return canvas.toDataURL('image/jpeg', 0.9);`,
    600,
    800,
  );
  const jpeg = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
  const bookPath = join(desk, 'Book.pdf');
  writeFileSync(bookPath, pdfOf(jpeg, 600, 800, 144, 192));
  const platePath = join(desk, 'Plate.jpg');
  writeFileSync(platePath, jpeg);
  const taken = await invoke('files_take_in', { paths: [bookPath, platePath], folder: null, structure: false, ticket: null });
  const book = taken.files.find((f) => f.name === 'Book.pdf');
  const plate = taken.files.find((f) => f.name === 'Plate.jpg');
  check('the PDF and an image are taken into Files', !!book && !!plate);

  await app.go('#/files');
  const row = (hash) => `[data-file-list] [data-hash="${hash}"]`;
  await app.waitFor(row(book.hash), 8000);
  await app.click(await app.find(row(book.hash)));
  await sleep(200);
  await app.rightClick(await app.find(row(book.hash)));
  await menuItems(app);
  await choose(app, 'Pages to Snippets…');
  await app.waitFor('[data-pdf-pages]', 5000);
  await until(() => app.exec(`return document.querySelector('[data-pdf-pages]')?.textContent.includes('All 1 page')`), (x) => x);
  await app.click(await app.find('[data-pages-go]'));
  await app.waitGone('[data-pdf-pages]', 5000);
  await until(async () => (await toasts(app)).some((w) => w.startsWith('A stack of')), (x) => x, 60000);
  await app.clickText('.toaster .toast button', 'Show');
  let got = await until(() => read(app), (r) => r?.snippets.length === 1, 10000);
  const snippet = got?.snippets[0];
  const first = snippet?.image.hash;
  check('a stack of the one page has a snippet with its words read in its image', !!snippet && got.files[first]?.text?.includes('quick brown fox'));

  // ---- 1. the menu and the head ----
  // The stack is shown at the right: its line's menu, then the snippet shown by two presses on it.
  await app.waitFor(`[data-stack-view] [data-note="${snippet.id}"]`, 5000);
  await app.rightClick(await app.find(`[data-stack-view] [data-note="${snippet.id}"]`));
  const items = await menuItems(app);
  check('its menu has Edit', items.includes('Edit'), items.join(' | '));
  await app.keys(['Escape']);
  await sleep(200);
  await app.doubleClick(await app.find(`[data-stack-view] [data-note="${snippet.id}"]`));
  await app.waitFor('[data-snippet-edit-image]', 5000);
  check('and the snippet has Edit over its picture', (await app.text('[data-snippet-edit-image]')).trim() === 'Edit');
  await app.screenshot('snippet-image-edit-1-snippet');

  // ---- 2. begun beside the list, and left ----
  await app.click(await app.find('[data-snippet-edit-image]'));
  await app.waitFor('[data-picture-beside] [data-edit-row]', 10000);
  const keepWords = (await app.text('[data-edit-keep]')).trim();
  check(
    'the picture is opened beside, with the editing begun, its button reading Keep, no side opened and the window still at Snippets',
    keepWords === 'Keep' && !(await app.exists('[data-file-side]')) && (await app.exec(`return location.hash`)).startsWith('#/notebook'),
    `${keepWords} ${await app.exec(`return location.hash`)}`,
  );
  await app.screenshot('snippet-image-edit-2-editing-beside-the-list');
  await app.click(await app.find('[data-edit-cancel]'));
  await app.waitGone('[data-picture-beside]', 5000);
  got = await until(() => read(app), (r) => r?.snippets.length === 1, 8000);
  check('left, the snippet’s image is as it was, and the window is still at Snippets', got?.snippets[0].image.hash === first && (await app.exec(`return location.hash`)).startsWith('#/notebook'));

  // ---- 3. on the surface: a card, Edit beside the surface, kept ----
  // The stack at the right is closed.
  if (await app.exists('[data-stack-view-close]')) await app.click('[data-stack-view-close]');
  await sleep(400);
  if (!(await app.exists('[data-surface]'))) await app.click('[data-shown-as-choice] [role="radio"][aria-label="Surface"]');
  await app.waitFor('[data-surface]', 5000);
  await app.click('[data-projects-pane] [data-snippets-row]');
  await sleep(600);
  await app.spreadOutFolder();
  await app.click('[data-surface] .controls button[aria-label="Show it all"]');
  await sleep(600);
  await dragOntoGround(app, `[data-surface] [data-stack-line="${snippet.id}"]`);
  await app.waitFor(`[data-surface] [data-card="${snippet.id}"]`, 5000);
  await app.rightClick(await app.find(`[data-surface] [data-card="${snippet.id}"]`));
  await menuItems(app);
  await choose(app, 'Edit');
  await app.waitFor('[data-note-beside] [data-picture-beside] [data-edit-row]', 10000);
  check(
    'Edit on a card opens the picture beside the surface, which stays, and the window is still at Snippets',
    (await app.exists('[data-surface]')) && !(await app.exists('[data-file-side]')) && (await app.exec(`return location.hash`)).startsWith('#/notebook'),
  );
  await app.screenshot('snippet-image-edit-3-editing-beside-the-surface');
  await app.click(await app.find('[data-edit-turn="right"]'));
  await sleep(300);
  await app.click(await app.find('[data-edit-keep]'));
  const said = await until(async () => toasts(app), (all) => all.some((w) => w.startsWith('The image is edited')), 20000);
  check('it says the image is edited, with Undo', said.some((w) => /^The image is edited.*Undo/.test(w)), said.join(' | '));
  const mine = (r) => r?.snippets.find((x) => x.id === snippet.id);
  got = await until(() => read(app), (r) => !!mine(r) && mine(r).image.hash !== first, 10000);
  const now = mine(got)?.image.hash;
  check('the snippet shows another image', !!now && now !== first);
  check('which is made from the first', got?.files[now]?.madeFrom === first, JSON.stringify(got?.files[now]));
  check('without the words that were read in the first', got?.files[now]?.text == null);
  check('which keeps them', got?.files[first]?.text?.includes('quick brown fox'));
  const [before, after] = [await invoke('notebook_file', { hash: first }), await invoke('notebook_file', { hash: now })];
  check('turned a quarter: its sides the other way round', !!before.width && after.width === before.height && after.height === before.width, JSON.stringify([before.width, before.height, after.width, after.height]));
  const shownOnCard = await until(
    () => app.exec(`return document.querySelector('[data-surface] [data-card="${snippet.id}"] [data-store-file]')?.dataset.storeFile ?? null`),
    (h) => h === now,
    5000,
  );
  check('its card shows the edited picture, and the editor is gone', shownOnCard === now && !(await app.exists('[data-picture-beside]')), String(shownOnCard));
  await app.screenshot('snippet-image-edit-3-kept');

  // ---- 4. Undo ----
  await app.exec(`document.querySelector('[data-surface]').focus(); return null;`);
  await app.keys(['Control', 'z']);
  got = await until(() => read(app), (r) => mine(r)?.image.hash === first, 5000);
  check('Undo shows the first image again', mine(got)?.image.hash === first);

  // ---- 5. a file of the library, as it was ----
  await app.go(`#/file/${plate.hash}`);
  await app.waitFor('[data-viewer-edit]', 10000);
  await app.click(await app.find('[data-viewer-edit]'));
  await app.waitFor('[data-edit-row]', 10000);
  check('an image of the library has its button as it was', (await app.text('[data-edit-keep]')).trim() === 'Keep as a new file');
  await app.click(await app.find('[data-edit-turn="left"]'));
  await sleep(300);
  await app.click(await app.find('[data-edit-keep]'));
  const files = await until(async () => (await invoke('files_list')).files, (all) => all.some((f) => f.madeFrom === plate.hash), 15000);
  check('and keeps a new file of the library, made from it', files.some((f) => f.madeFrom === plate.hash && f.name.startsWith('Plate')), files.map((f) => f.name).join(', '));
  await app.screenshot('snippet-image-edit-4-library');

  // ---- 6. ----
  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error));
  await app.screenshot('snippet-image-edit-failed').catch(() => {});
} finally {
  await app.close().catch(() => {});
  rmSync(desk, { recursive: true, force: true });
  rmSync(dataDir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
