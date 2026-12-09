// An image split in two in the image editor (record 0136; stage 4 of
// docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md). A double page
// is drawn (two blocks of text with a white gutter between them at 0.46 of
// the width), taken into Files, and:
//
// 1. Edit, Split: a line stands over the image where the fold is found, and
//    over the two pages the numbers 1 and 2;
// 2. Right page first turns the numbers round, A little shades a strip of
//    the image on each side of the line; the line is moved by its keys and
//    by the pointer; flipped sideways it stands on the other side and flipped
//    back where it was; turned and turned back the fold is found again;
// 3. Crop takes the line away, and Split again puts it back;
// 4. Keep as two files: two new files made from the image, named (left) and
//    (right), of the sizes the line and the strip give, the image as it was;
//    the message says so, with Show;
// 5. a PDF of one such scan made a stack (Pages to Snippets…), its snippet
//    made a card on the surface of Snippets and edited beside it (the plan of
//    the surface anew, part 5), the window still at Snippets, and split with
//    the right page first: the snippet becomes two in its place, named Page 1
//    1 and Page 1 2, the right half first, with the PDF as their source and
//    without the words read in the whole, two cards where the one lay, the
//    second beside the first; Undo brings the one snippet back;
// 6. no errors in the page.
//
// Screenshots in e2e/output/split-image-<n>-<what>.png.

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

const toasts = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('.toaster .toast')).map((e) => e.textContent.replace(/\\s+/g, ' ').trim())`);
const read = (app) => app.exec(`return window.__glaukopisNotebook?.read() ?? null`);
const lineAt = (app) => app.exec(`return Number(document.querySelector('[data-split-frame]')?.dataset.at ?? NaN)`);
const numbers = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('[data-split-number]')).map((n) => n.textContent.trim())`);
const choose = async (app, words) => {
  const radio = await app.findByText('[data-edit-split-choices] [role="radio"]', words);
  await app.click(radio);
  await sleep(250);
};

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

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-split-image-desk-'));
const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-split-image-'));

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  const invoke = (command, args = {}) =>
    app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, command, args);

  // ---- a double page: two blocks of lines, a white gutter between them centred at 0.46 ----
  const url = await app.exec(
    `const [width, height] = arguments;
     const canvas = document.createElement('canvas');
     canvas.width = width;
     canvas.height = height;
     const g = canvas.getContext('2d');
     g.fillStyle = '#ece8dc';
     g.fillRect(0, 0, width, height);
     let seed = 17;
     const next = (most) => ((seed = (seed * 1664525 + 1013904223) >>> 0) >>> 16) % most;
     for (const [from, to] of [[0.06, 0.42], [0.5, 0.94]]) {
       for (let y = height * 0.1; y < height * 0.9; y += 18) {
         let x = from * width;
         while (x < to * width) {
           const word = 14 + next(40);
           g.fillStyle = 'rgb(' + (30 + next(30)) + ',' + (30 + next(30)) + ',' + (40 + next(30)) + ')';
           g.fillRect(x, y, Math.min(word, to * width - x), 8);
           x += word + 6;
         }
       }
     }
     return canvas.toDataURL('image/jpeg', 0.92);`,
    1200,
    800,
  );
  const jpeg = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
  const platePath = join(desk, 'Double.jpg');
  writeFileSync(platePath, jpeg);
  const bookPath = join(desk, 'Book.pdf');
  writeFileSync(bookPath, pdfOf(jpeg, 1200, 800, 288, 192));
  const taken = await invoke('files_take_in', { paths: [platePath, bookPath], folder: null, structure: false, ticket: null });
  const plate = taken.files.find((f) => f.name === 'Double.jpg');
  const book = taken.files.find((f) => f.name === 'Book.pdf');
  check('the double page and a PDF of it are taken into Files', !!plate && !!book);

  // ---- 1. Split, the line where the fold is found ----
  await app.go(`#/file/${plate.hash}`);
  await app.waitFor('[data-viewer-edit]', 10000);
  await app.click(await app.find('[data-viewer-edit]'));
  await app.waitFor('[data-edit-row]', 10000);
  check('there is no line before Split is pressed', !(await app.exists('[data-split-line]')));
  await app.click(await app.find('[data-edit-split]'));
  await app.waitFor('[data-split-line]', 5000);
  await until(() => lineAt(app), (at) => Math.abs(at - 0.5) > 0.005 || Math.abs(at - 0.46) < 0.03, 8000);
  const found = await lineAt(app);
  check('the line stands where the fold is, at about 0.46', Math.abs(found - 0.46) < 0.03, String(found));
  check('over the pages stand 1 and 2', (await numbers(app)).join() === '1,2', (await numbers(app)).join());
  check('and Keep reads Keep as two files', (await app.text('[data-edit-keep]')).trim() === 'Keep as two files');
  await app.screenshot('split-image-1-found');

  // ---- 2. the order, the strip, the line moved, flipped and turned ----
  await choose(app, 'Right page first');
  check('with the right page first, the numbers are the other way round', (await numbers(app)).join() === '2,1', (await numbers(app)).join());
  await choose(app, 'A little');
  check('a little cut away shades a strip each side of the line', (await app.count('[data-split-frame] .shade')) === 1);
  await app.exec(`window.__glaukopisImageEditing.split({ at: 0.46 })`);
  await sleep(200);
  await app.exec(`document.querySelector('[data-split-line]').focus()`);
  await app.keys(['ArrowRight']);
  await app.keys(['ArrowRight']);
  await sleep(200);
  check('the arrow keys move it a little', Math.abs((await lineAt(app)) - 0.462) < 0.0015, String(await lineAt(app)));
  await app.drag(await app.find('[data-split-line]'), { dx: -60, dy: 0 });
  await sleep(300);
  const dragged = await lineAt(app);
  check('and the pointer drags it', dragged < 0.44, String(dragged));
  await app.exec(`window.__glaukopisImageEditing.split({ at: 0.46 })`);
  await app.click(await app.find('[data-edit-flip="x"]'));
  await sleep(300);
  check('flipped sideways the line stands on the other side', Math.abs((await lineAt(app)) - 0.54) < 0.002, String(await lineAt(app)));
  await app.click(await app.find('[data-edit-flip="x"]'));
  await sleep(300);
  check('and flipped back, where it was', Math.abs((await lineAt(app)) - 0.46) < 0.002, String(await lineAt(app)));
  await app.click(await app.find('[data-edit-turn="right"]'));
  await sleep(600);
  await app.click(await app.find('[data-edit-turn="left"]'));
  const again = await until(() => lineAt(app), (at) => Math.abs(at - 0.46) < 0.03, 8000);
  check('turned and turned back, the fold is found again', Math.abs(again - 0.46) < 0.03, String(again));
  await app.exec(`window.__glaukopisImageEditing.split({ at: 0.46 })`);
  await sleep(200);
  await app.screenshot('split-image-2-set');

  // ---- 3. Split and Crop are not on together ----
  await app.click(await app.find('[data-edit-crop]'));
  await sleep(300);
  check('Crop takes the line away', !(await app.exists('[data-split-line]')));
  await app.click(await app.find('[data-edit-split]'));
  await app.waitFor('[data-split-line]', 5000);
  check('and Split takes the crop away', !(await app.exists('[data-crop-frame]')));
  await choose(app, 'Left page first');
  await choose(app, 'A little');
  await app.exec(`window.__glaukopisImageEditing.split({ at: 0.46 })`);
  await sleep(300);

  // ---- 4. kept as two files ----
  await app.click(await app.find('[data-edit-keep]'));
  const said = await until(async () => toasts(app), (all) => all.some((w) => w.startsWith('The image is split into two files')), 20000);
  check('the message says the image is split into two files, with Show', said.some((w) => /^The image is split into two files.*Show/.test(w)), said.join(' | '));
  const made = await until(async () => (await invoke('files_list')).files, (all) => all.filter((f) => f.madeFrom === plate.hash).length >= 2, 15000);
  const halves = made.filter((f) => f.madeFrom === plate.hash);
  const left = halves.find((f) => f.name === 'Double (left).jpg');
  const right = halves.find((f) => f.name === 'Double (right).jpg');
  check('two files are made from it, named (left) and (right)', !!left && !!right, halves.map((f) => f.name).join(', '));
  // 0.46 of 1200 is 552; one per cent is twelve, off each side.
  check('of the sizes the line and the strip give', left?.width === 540 && right?.width === 636 && left?.height === 800 && right?.height === 800, JSON.stringify([left?.width, right?.width, left?.height]));
  check('the image itself is as it was', made.some((f) => f.hash === plate.hash && f.name === 'Double.jpg'));
  await app.screenshot('split-image-3-kept');
  await app.clickText('.toaster .toast button', 'Show');
  await sleep(600);
  await app.screenshot('split-image-4-shown');

  // ---- 5. a snippet of a scan, split ----
  await app.go('#/files');
  const row = (hash) => `[data-file-list] [data-hash="${hash}"]`;
  await app.waitFor(row(book.hash), 8000);
  await app.click(await app.find(row(book.hash)));
  await sleep(200);
  await app.rightClick(await app.find(row(book.hash)));
  await app.waitFor('.menu [role="menuitem"]', 3000);
  await sleep(150);
  await app.clickText('.menu [role="menuitem"]', 'Pages to Snippets…');
  await app.waitFor('[data-pdf-pages]', 5000);
  await until(() => app.exec(`return document.querySelector('[data-pdf-pages]')?.textContent.includes('All 1 page')`), (x) => x);
  await app.click(await app.find('[data-pages-go]'));
  await app.waitGone('[data-pdf-pages]', 5000);
  await until(async () => (await toasts(app)).some((w) => w.startsWith('A stack of')), (x) => x, 60000);
  await app.clickText('.toaster .toast button', 'Show');
  let got = await until(() => read(app), (r) => r?.snippets.length === 1, 10000);
  const snippet = got?.snippets[0];
  const whole = snippet?.image.hash;
  check('a stack of the one page has a snippet named Page 1, with the words read in its image', snippet?.name === 'Page 1' && got.files[whole]?.text?.includes('quick brown fox'), snippet?.name);
  // Its line dragged out of the stack on the surface, to lie as a card; edited from the card's menu.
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
  const cardAt = (id) => app.exec(`return document.querySelector('[data-surface] [data-card="' + arguments[0] + '"]')?.style.transform ?? null`, id);
  // A card that is a picture is as high as its picture: let go near the corner, it is fitted into view first.
  await app.click('[data-surface] .controls button[aria-label="Show it all"]');
  await sleep(600);
  const lay = await cardAt(snippet.id);
  await app.rightClick(await app.find(`[data-surface] [data-card="${snippet.id}"]`));
  await app.waitFor('.menu [role="menuitem"]', 3000);
  await sleep(150);
  await app.clickText('.menu [role="menuitem"]', 'Edit');
  await app.waitFor('[data-picture-beside] [data-edit-row]', 10000);
  check(
    'the picture is edited beside the surface, and the window is still at Snippets',
    (await app.exists('[data-surface]')) && !(await app.exists('[data-file-side]')) && (await app.exec(`return location.hash`)).startsWith('#/notebook'),
  );
  await app.click(await app.find('[data-edit-split]'));
  await app.waitFor('[data-split-line]', 5000);
  await until(() => lineAt(app), (at) => Math.abs(at - 0.46) < 0.03, 8000);
  check('the fold of the scan in the PDF is found too', Math.abs((await lineAt(app)) - 0.46) < 0.03, String(await lineAt(app)));
  await choose(app, 'Right page first');
  check('its Keep reads Keep as two snippets', (await app.text('[data-edit-keep]')).trim() === 'Keep as two snippets');
  await app.screenshot('split-image-5-snippet');
  await app.click(await app.find('[data-edit-keep]'));
  const split = await until(async () => toasts(app), (all) => all.some((w) => w.startsWith('The image is split in two')), 20000);
  check('the message says the image is split in two, with Undo', split.some((w) => /^The image is split in two.*Undo/.test(w)), split.join(' | '));
  const named = (r, name) => r?.snippets.find((x) => x.name === name);
  got = await until(() => read(app), (r) => !!named(r, 'Page 1 1') && !!named(r, 'Page 1 2'), 10000);
  const [one, two] = [named(got, 'Page 1 1'), named(got, 'Page 1 2')];
  check(
    'the snippet has become two in its place, in its folder',
    !!one && !!two && one.box === snippet.box && two.box === snippet.box && !got.snippets.some((x) => x.id === snippet.id),
  );
  check('named Page 1 1 and Page 1 2', !!one && !!two, `${one?.name} | ${two?.name}`);
  const [first, second] = [await invoke('notebook_file', { hash: one.image.hash }), await invoke('notebook_file', { hash: two.image.hash })];
  // The right half is the first with the right page first: 1200 less 576 (the line at 0.48 of the cut, or where it stands) is the wider.
  check('the first is the right half, the wider', first.width > second.width && first.height === 800 && second.height === 800, JSON.stringify([first.width, second.width]));
  check('made from the whole', got.files[one.image.hash]?.madeFrom === whole && got.files[two.image.hash]?.madeFrom === whole);
  check('without the words read in the whole, which keeps them', got.files[one.image.hash]?.text == null && got.files[whole]?.text?.includes('quick brown fox'));
  check('with the sources of the page', one.sources.length === 1 && JSON.stringify(one.sources) === JSON.stringify(snippet.sources), JSON.stringify(one.sources));
  // Shown whole: what lies out of the view is not drawn.
  await app.click('[data-surface] .controls button[aria-label="Show it all"]');
  await sleep(600);
  const [atOne, atTwo] = [await until(() => cardAt(one.id), Boolean, 5000), await cardAt(two.id)];
  const xy = (t) => (/translate\(([-\d.]+)px(?:, ([-\d.]+)px)?\)/.exec(t ?? '') ?? []).slice(1).map((v) => Number(v ?? 0));
  check(
    'two cards lie where the one lay, the second beside the first',
    atOne === lay && !!atTwo && xy(atTwo)[1] === xy(lay)[1] && xy(atTwo)[0] > xy(lay)[0] + 200,
    `${lay} → ${atOne} and ${atTwo}`,
  );
  await app.screenshot('split-image-6-two-snippets');
  await app.exec(`document.querySelector('[data-surface]').focus(); return null;`);
  await app.keys(['Control', 'z']);
  got = await until(() => read(app), (r) => r?.snippets.some((x) => x.id === snippet.id) && !named(r, 'Page 1 1'), 5000);
  check('Undo brings the one snippet back', got?.snippets.some((x) => x.id === snippet.id) && !named(got, 'Page 1 1'));

  // ---- 6. ----
  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error));
  await app.screenshot('split-image-failed').catch(() => {});
} finally {
  await app.close().catch(() => {});
  rmSync(desk, { recursive: true, force: true });
  rmSync(dataDir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
