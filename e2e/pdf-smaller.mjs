// A PDF made smaller by its images (stage 2 of
// docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md). A scan is made
// here: one JPEG of 1200 by 1600 dots, drawn in the page's canvas from many
// small rectangles of random colours, laid in a PDF of a page of two inches
// by two and two thirds (600 dots to the inch), taken into Files.
//
// 1. the menu of the PDF in Files has Make smaller…; that of an image has not;
// 2. the dialog opens with 300 dots, Medium and Unchanged chosen, and says
//    what it will come to (About … → …), a moment after it opens;
// 3. 150 dots and Low chosen, it says what they come to, a smaller number;
// 4. Make smaller makes a new file beside the first, Scan (smaller).pdf,
//    made from it, in the same folder, smaller by far, and says so with
//    Show; the scan is as it was, byte for byte; the new PDF is a PDF of one
//    page whose image has 300 by 400 dots;
// 5. Show leads to the new file in Files; a file of a reference: the new file
//    is given to the same reference, and the pane of the reference has the
//    button Make smaller…;
// 6. a page of JBIG2 (the stream of crates/core/tests/fixtures/images,
//    1600 by 1000 dots drawn at 600 to the inch):
//    as it is, nothing comes out smaller, since fax would be larger; at 300
//    dots it is made smaller, its estimate near what is made, and the new
//    page is fax;
// 7. no errors in the page.
//
// Screenshots in e2e/output/pdf-smaller-<n>-<what>.png.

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
async function until(probe, ok, ms = 10000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(200);
    got = await probe();
  }
  return got;
}

/** A PDF of one page that draws the JPEG over all of it. */
function pdfOf(jpeg, width, height, pageWidth, pageHeight) {
  return pdfOfImage(jpeg, `/Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, pageWidth, pageHeight);
}

/** A PDF of one page that draws an image, as `dict` says it is, over all of it. */
function pdfOfImage(bytes, dict, pageWidth, pageHeight) {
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
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>`,
  );
  const content = `q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /Im0 Do Q`;
  object(4, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  offsets[5] = length;
  push('5 0 obj\n');
  push(
    `<< /Type /XObject /Subtype /Image ${dict} /Length ${bytes.length} >>\nstream\n`,
  );
  push(bytes);
  push('\nendstream\nendobj\n');
  const xref = length;
  push(
    `xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map((n) => `${String(offsets[n]).padStart(10, '0')} 00000 n \n`).join('')}`,
  );
  push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return Buffer.concat(parts);
}

async function menuItems(app) {
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  await sleep(150);
  return app.exec(`return Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).map((m) => m.textContent.trim())`);
}
async function choose(app, words) {
  const item = await app.exec(
    `return Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).find((m) => m.textContent.trim().startsWith(arguments[0])) ?? null`,
    words,
  );
  if (!item) throw new Error(`no item ${words} in the menu`);
  await app.click(item);
  await sleep(400);
}
const radio = (group, label) => `[data-smaller] [role="radiogroup"][aria-label="${group}"] [role="radio"][aria-label="${label}"]`;

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-pdf-smaller-desk-'));
const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-pdf-smaller-'));

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  const invoke = (command, args = {}) =>
    app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, command, args);
  const listing = async () => (await invoke('files_list')).files;

  // ---- the scan, and an image beside it ----
  const url = await app.exec(
    `const [width, height] = arguments;
     const canvas = document.createElement('canvas');
     canvas.width = width;
     canvas.height = height;
     const g = canvas.getContext('2d');
     g.fillStyle = '#ddd';
     g.fillRect(0, 0, width, height);
     for (let i = 0; i < 6000; i++) {
       g.fillStyle = 'hsl(' + Math.floor(Math.random() * 360) + ' ' + Math.floor(Math.random() * 100) + '% ' + Math.floor(Math.random() * 100) + '%)';
       g.fillRect(Math.random() * width, Math.random() * height, 4 + Math.random() * 40, 4 + Math.random() * 40);
     }
     return canvas.toDataURL('image/jpeg', 0.95);`,
    1200,
    1600,
  );
  const jpeg = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
  const scanPath = join(desk, 'Scan.pdf');
  writeFileSync(scanPath, pdfOf(jpeg, 1200, 1600, 144, 192));
  const platePath = join(desk, 'Plate.jpg');
  writeFileSync(platePath, jpeg);
  const scanBytes = readFileSync(scanPath);
  check('the scan is a PDF of some hundred kilobytes', scanBytes.length > 200_000, `${scanBytes.length} bytes`);

  const taken = await invoke('files_take_in', { paths: [scanPath, platePath], folder: null, structure: false, ticket: null });
  const scan = taken.files.find((f) => f.name === 'Scan.pdf');
  const plate = taken.files.find((f) => f.name === 'Plate.jpg');
  check('the scan and the image are taken into Files', !!scan && !!plate);

  // ---- 1. the menu ----
  await app.go('#/files');
  const row = (hash) => `[data-file-list] [data-hash="${hash}"]`;
  await app.waitFor(row(scan.hash), 8000);
  await app.click(await app.find(row(scan.hash)));
  await sleep(200);
  await app.rightClick(await app.find(row(scan.hash)));
  let items = await menuItems(app);
  check('the menu of a PDF in Files has Make smaller…', items.includes('Make smaller…'), items.join(' | '));
  await app.screenshot('pdf-smaller-1-menu');
  await app.keys(['Escape']);
  await sleep(200);
  await app.click(await app.find(row(plate.hash)));
  await sleep(200);
  await app.rightClick(await app.find(row(plate.hash)));
  items = await menuItems(app);
  check('the menu of an image has not', !items.includes('Make smaller…'), items.join(' | '));
  await app.keys(['Escape']);
  await sleep(200);

  // ---- 2. the dialog ----
  await app.click(await app.find(row(scan.hash)));
  await sleep(200);
  await app.rightClick(await app.find(row(scan.hash)));
  await menuItems(app);
  await choose(app, 'Make smaller…');
  await app.waitFor('[data-smaller]', 5000);
  const chosen = (group, label) => app.attr(radio(group, label), 'aria-checked');
  check(
    'it opens with 300, Medium and Unchanged chosen',
    (await chosen('Resolution (dpi)', '300')) === 'true' &&
      (await chosen('Quality', 'Medium')) === 'true' &&
      (await chosen('Colour', 'Unchanged')) === 'true',
  );
  const says = () => app.exec(`return document.querySelector('[data-smaller-estimate]')?.textContent.replace(/\\s+/g, ' ').trim() ?? ''`);
  const first = await until(says, (w) => /^About .+ → .+/.test(w));
  check('it says what it will come to', /^About .+ → .+/.test(first), first);
  await app.screenshot('pdf-smaller-2-dialog');

  // ---- 3. other choices ----
  await app.click(await app.find(radio('Resolution (dpi)', '150')));
  await app.click(await app.find(radio('Quality', 'Low')));
  const second = await until(says, (w) => /^About .+ → .+/.test(w) && w !== first);
  check('with 150 dots and Low it says another thing', /^About .+ → .+/.test(second) && second !== first, `${first} / ${second}`);
  await app.screenshot('pdf-smaller-3-chosen');
  // The lower choices are the smaller: the number after the arrow is read as kilobytes or megabytes.
  const size = (w) => {
    const m = /→ ([\d.,]+) (B|kB|MB)/.exec(w);
    return m ? parseFloat(m[1].replace(',', '.')) * { B: 1, kB: 1024, MB: 1024 * 1024 }[m[2]] : NaN;
  };
  check('which is smaller than before', size(second) < size(first), `${size(second)} < ${size(first)}`);

  // ---- 4. made ----
  await app.click(await app.find('[data-smaller-go]'));
  await app.waitGone('[data-smaller]', 5000);
  const toast = await until(
    () => app.exec(`return Array.from(document.querySelectorAll('.toaster .toast')).map((e) => e.textContent.replace(/\\s+/g, ' ').trim())`),
    (all) => all.some((w) => w.startsWith('Made smaller')),
    60000,
  );
  check('it says it is made smaller, with Show', toast.some((w) => /^Made smaller: .+ → .+Show/.test(w)), toast.join(' | '));
  const all = await listing();
  const made = all.find((f) => f.name === 'Scan (smaller).pdf');
  check('a new file stands beside the scan, named for it', !!made, all.map((f) => f.name).join(', '));
  check('made from it, in the same folder', made?.madeFrom === scan.hash && made?.folder === scan.folder, JSON.stringify(made && [made.madeFrom, made.folder]));
  check('and smaller by far', !!made && made.size < scan.size / 3, `${made?.size} of ${scan.size}`);
  const now = all.find((f) => f.hash === scan.hash);
  check('the scan is as it was', now?.size === scan.size && now?.name === 'Scan.pdf');
  await app.screenshot('pdf-smaller-4-made');

  // ---- 5. Show ----
  await app.clickText('.toaster .toast button', 'Show');
  await sleep(500);
  const shown = await app.exec(`return location.hash`);
  check('Show leads to the new file in Files', !!made && shown.includes(made.hash), shown);

  // The new file is given to the same references: a reference that has the scan has the smaller file too.
  const entry = await invoke('library_add', {
    draft: { key: 'Athena2020', type: 'book', fields: { title: 'The Owl', year: '2020' }, names: {} },
  });
  await invoke('file_assign', { hash: scan.hash, id: entry.id });
  const again = await invoke('file_pdf_smaller', {
    hash: scan.hash,
    settings: { dpi: 200, quality: 70, colour: 'grey' },
    ticket: null,
  });
  const view = (await listing()).find((f) => f.hash === again.file?.hash);
  check(
    'a scan given to a reference gives its smaller file to the same reference',
    !!view && view.references.some((r) => r.id === entry.id),
    JSON.stringify(view?.references?.map((r) => r.id)),
  );
  await app.go(`#/library?entry=${entry.id}`);
  await sleep(1000);
  await app.waitFor('.pane [data-file-menu]', 8000);
  await app.click('.pane [data-file-menu]');
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  const items = await app.exec(`return Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).map((b) => b.textContent.trim())`);
  check('the menu of its PDF in the pane of the reference has Make smaller…', items.includes('Make smaller…'), items.join(' | '));
  await app.screenshot('pdf-smaller-5-reference');
  await app.press('Escape');

  // ---- 6. a page of JBIG2 ----
  const jbig2 = readFileSync(new URL('../crates/core/tests/fixtures/images/text-generic.jb2', import.meta.url));
  const bookPath = join(desk, 'Book.pdf');
  writeFileSync(
    bookPath,
    pdfOfImage(jbig2, '/Width 1600 /Height 1000 /ColorSpace /DeviceGray /BitsPerComponent 1 /Filter /JBIG2Decode', 192, 120),
  );
  const book = (await invoke('files_take_in', { paths: [bookPath], folder: null, structure: false, ticket: null })).files.find(
    (f) => f.name === 'Book.pdf',
  );
  const asItIs = { dpi: null, quality: 70, colour: 'asItIs' };
  const at300 = { dpi: 300, quality: 70, colour: 'asItIs' };
  const toldAsItIs = await invoke('file_pdf_smaller_estimate', { hash: book.hash, settings: asItIs, ticket: null });
  check('a page of JBIG2 as it is would come to what it is', toldAsItIs.about === toldAsItIs.before, JSON.stringify(toldAsItIs));
  const leftAsItIs = await invoke('file_pdf_smaller', { hash: book.hash, settings: asItIs, ticket: null });
  check('and nothing is made of it', leftAsItIs.file === null && leftAsItIs.changed === 0, JSON.stringify(leftAsItIs));
  const told300 = await invoke('file_pdf_smaller_estimate', { hash: book.hash, settings: at300, ticket: null });
  const made300 = await invoke('file_pdf_smaller', { hash: book.hash, settings: at300, ticket: null });
  check(
    'at 300 dots it is made smaller',
    !!made300.file && made300.changed === 1 && made300.after < made300.before,
    JSON.stringify({ ...made300, file: made300.file?.name }),
  );
  check(
    'its estimate near what is made',
    Math.abs(told300.about - made300.after) / made300.after < 0.15,
    `${told300.about} / ${made300.after}`,
  );
  const madeBytes = made300.file ? readFileSync(await invoke('file_path', { hash: made300.file.hash })) : Buffer.alloc(0);
  check('the new page is fax', madeBytes.includes('/CCITTFaxDecode'), made300.file?.path);

  // ---- 7. ----
  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error));
  await app.screenshot('pdf-smaller-failed').catch(() => {});
} finally {
  await app.close().catch(() => {});
  rmSync(desk, { recursive: true, force: true });
  rmSync(dataDir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
