// One edit to all the images of a stack (record 0139; later stage 8 of
// docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md). A PDF of three
// scans of three sizes is made a stack (Pages to Snippets…); the second
// snippet's image is opened in the editor, turned a quarter and cropped to
// its left half; then:
//
// 1. its row has Keep and, beside it, Keep for all in the stack; with Split
//    on the second is not offered;
// 2. Keep for all in the stack: the line at the foot of the window says how
//    far it has come; each of the three snippets shows another image, made
//    from its own first and turned and cut as the edit says, in its own
//    frame (each as large as its own sides give), without the words read in
//    the first; the window is back at the snippet; the message says three
//    images are edited, with Undo;
// 3. one Undo shows the first image of every snippet again;
// 4. an image of a file, edited in a side, has no such button, Keep as a new file alone;
// 5. no errors in the page.
//
// Screenshots in e2e/output/edit-all-<n>-<what>.png.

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

/** A PDF of one page to each JPEG, which each draws over all of it, with words laid unseen over it. */
function pdfOf(pages) {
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
  const kids = pages.map((_, i) => `${4 + 3 * i} 0 R`).join(' ');
  object(2, `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`);
  object(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  pages.forEach((page, i) => {
    const [pageId, contentId, imageId] = [4 + 3 * i, 5 + 3 * i, 6 + 3 * i];
    object(
      pageId,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page.pageWidth} ${page.pageHeight}] /Resources << /Font << /F1 3 0 R >> /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`,
    );
    const content = `q ${page.pageWidth} 0 0 ${page.pageHeight} 0 0 cm /Im0 Do Q\nBT /F1 6 Tf 3 Tr 4 ${page.pageHeight - 12} Td (Page ${i + 1} of the book, where the quick brown fox jumps over the lazy dog while the others look on and the morning goes by in a quiet way for everyone who is there to see it) Tj ET\n`;
    object(contentId, `<< /Length ${content.length} >>\nstream\n${content}endstream`);
    offsets[imageId] = length;
    push(`${imageId} 0 obj\n`);
    push(
      `<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>\nstream\n`,
    );
    push(page.jpeg);
    push('\nendstream\nendobj\n');
  });
  const count = 3 + 3 * pages.length;
  const xref = length;
  push(
    `xref\n0 ${count + 1}\n0000000000 65535 f \n${Array.from({ length: count }, (_, i) => `${String(offsets[i + 1]).padStart(10, '0')} 00000 n \n`).join('')}`,
  );
  push(`trailer\n<< /Size ${count + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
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

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-edit-all-desk-'));
const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-edit-all-'));

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  const invoke = (command, args = {}) =>
    app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, command, args);

  // ---- three scans of three sizes, drawn, and a PDF of them ----
  const draw = async (width, height, hue) => {
    const url = await app.exec(
      `const [width, height, hue] = arguments;
       const canvas = document.createElement('canvas');
       canvas.width = width;
       canvas.height = height;
       const g = canvas.getContext('2d');
       g.fillStyle = 'hsl(' + hue + ' 30% 85%)';
       g.fillRect(0, 0, width, height);
       for (let i = 0; i < 300; i++) {
         g.fillStyle = 'hsl(' + ((i * 11 + hue) % 360) + ' 50% ' + (20 + (i % 50)) + '%)';
         g.fillRect((i * 37) % width, (i * 91) % height, 20 + (i % 30), 6 + (i % 12));
       }
       return canvas.toDataURL('image/jpeg', 0.9);`,
      width,
      height,
      hue,
    );
    return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
  };
  const scans = [
    { width: 600, height: 800, pageWidth: 144, pageHeight: 192, hue: 30 },
    { width: 800, height: 600, pageWidth: 192, pageHeight: 144, hue: 150 },
    { width: 1000, height: 700, pageWidth: 240, pageHeight: 168, hue: 270 },
  ];
  for (const scan of scans) scan.jpeg = await draw(scan.width, scan.height, scan.hue);
  const bookPath = join(desk, 'Book.pdf');
  writeFileSync(bookPath, pdfOf(scans));
  const platePath = join(desk, 'Plate.jpg');
  writeFileSync(platePath, scans[0].jpeg);
  const taken = await invoke('files_take_in', { paths: [bookPath, platePath], folder: null, structure: false, ticket: null });
  const book = taken.files.find((f) => f.name === 'Book.pdf');
  check('the PDF of three scans is taken into Files', !!book);

  await app.go('#/files');
  const row = (hash) => `[data-file-list] [data-hash="${hash}"]`;
  await app.waitFor(row(book.hash), 8000);
  await app.click(await app.find(row(book.hash)));
  await sleep(200);
  await app.rightClick(await app.find(row(book.hash)));
  await menuItems(app);
  await choose(app, 'Pages to Snippets…');
  await app.waitFor('[data-pdf-pages]', 5000);
  await until(() => app.exec(`return document.querySelector('[data-pdf-pages]')?.textContent.includes('All 3 pages')`), (x) => x);
  await app.click(await app.find('[data-pages-go]'));
  await app.waitGone('[data-pdf-pages]', 5000);
  await until(async () => (await toasts(app)).some((w) => w.startsWith('A stack of')), (x) => x, 60000);
  await app.clickText('.toaster .toast button', 'Show');
  let got = await until(() => read(app), (r) => r?.snippets.length === 3 && r.stacks.length === 1, 15000);
  const stack = got?.stacks[0];
  const ids = stack?.snippets ?? [];
  const firsts = ids.map((id) => got.snippets.find((s) => s.id === id).image.hash);
  const sizes = await Promise.all(firsts.map((hash) => invoke('notebook_file', { hash })));
  check('a stack of three pages is made, each with the words read in its image', ids.length === 3 && firsts.every((h) => !!got.files[h]?.text), JSON.stringify(firsts.map((h) => got.files[h]?.text ?? null)));

  // ---- 1. the editor, the button ----
  // The stack is shown at the right, and a snippet in it by two presses on its line.
  await app.waitFor(`[data-stack-view] [data-note="${ids[1]}"]`, 5000);
  await app.doubleClick(await app.find(`[data-stack-view] [data-note="${ids[1]}"]`));
  await app.waitFor('[data-snippet-edit-image]', 5000);
  await app.click(await app.find('[data-snippet-edit-image]'));
  await app.waitFor('[data-edit-row]', 10000);
  check('the row has Keep', (await app.text('[data-edit-keep]')).trim() === 'Keep');
  check('and beside it Keep for all in the stack, waiting for a change', (await app.text('[data-edit-keep-all]')).trim() === 'Keep for all in the stack' && (await app.exec(`return document.querySelector('[data-edit-keep-all]').disabled`)));
  await app.click(await app.find('[data-edit-turn="right"]'));
  await sleep(300);
  check('once something is changed it can be pressed', !(await app.exec(`return document.querySelector('[data-edit-keep-all]').disabled`)));
  await app.click(await app.find('[data-edit-split]'));
  await sleep(300);
  check('with Split on it is not offered', !(await app.exists('[data-edit-keep-all]')));
  await app.click(await app.find('[data-edit-split]'));
  await sleep(300);
  check('and again when Split is off', await app.exists('[data-edit-keep-all]'));
  // Split puts the crop away, so the crop is set once Split is off again.
  await app.exec(`window.__glaukopisImageEditing.set({ crop: { x: 0, y: 0, width: 0.5, height: 1 } })`);
  await sleep(300);
  await app.screenshot('edit-all-1-row');

  // ---- 2. kept for all ----
  await app.click(await app.find('[data-edit-keep-all]'));
  const said = await until(async () => toasts(app), (all) => all.some((w) => w.startsWith('3 images are edited')), 60000);
  check('the message says three images are edited, with Undo', said.some((w) => /^3 images are edited.*Undo/.test(w)), said.join(' | '));
  got = await until(() => read(app), (r) => r?.snippets.length === 3 && r.snippets.every((s) => !firsts.includes(s.image.hash)), 15000);
  const nows = ids.map((id) => got?.snippets.find((s) => s.id === id)?.image.hash);
  check('each snippet shows another image', nows.every((h, i) => !!h && h !== firsts[i]), nows.join());
  check('made from its own first', nows.every((h, i) => got.files[h]?.madeFrom === firsts[i]));
  check('without the words read in the first, which keeps them', nows.every((h, i) => got.files[h]?.text == null && !!got.files[firsts[i]]?.text));
  const after = await Promise.all(nows.map((hash) => invoke('notebook_file', { hash })));
  // Turned a quarter, a width and a height swap; the left half of that is half of the old height, as wide.
  check(
    'each turned a quarter and cut to its left half, in its own frame',
    after.every((f, i) => f.width === Math.round(sizes[i].height / 2) && f.height === sizes[i].width),
    JSON.stringify(after.map((f) => [f.width, f.height])),
  );
  check('the stack holds the three, in their places', got.stacks[0].snippets.join() === ids.join());
  check('the window is back at the snippet', (await app.exec(`return location.hash`)).startsWith('#/notebook'));
  check('the line at the foot of the window is gone', !(await app.exists('.working[role="status"]')));
  await app.screenshot('edit-all-2-kept');

  // ---- 3. Undo ----
  await app.clickText('.toaster .toast button', 'Undo');
  got = await until(() => read(app), (r) => ids.every((id, i) => r?.snippets.find((s) => s.id === id)?.image.hash === firsts[i]), 8000);
  check('one Undo shows the first image of every snippet again', ids.every((id, i) => got?.snippets.find((s) => s.id === id)?.image.hash === firsts[i]));

  // ---- 4. an image of a file ----
  const plate = taken.files.find((f) => f.name === 'Plate.jpg');
  await app.go(`#/file/${plate.hash}`);
  await app.waitFor('[data-viewer-edit]', 10000);
  await app.click(await app.find('[data-viewer-edit]'));
  await app.waitFor('[data-edit-row]', 10000);
  check('an image of a file has no Keep for all', !(await app.exists('[data-edit-keep-all]')));

  // ---- 5. ----
  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error));
  await app.screenshot('edit-all-failed').catch(() => {});
} finally {
  await app.close().catch(() => {});
  rmSync(desk, { recursive: true, force: true });
  rmSync(dataDir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
