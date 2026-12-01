// Many PDFs made smaller and copied together (record 0158; stage 4 of
// docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md). A
// folder Scans is made here with four files: two scans (one JPEG each of many
// small rectangles of random colours at 600 dots to the inch, one larger than
// the other), two PDFs of text with links and no image (one with a comment),
// and an image, which is no PDF.
//
// 1. the menu of the folder has Make smaller… and Make a copy without…;
// 2. Make smaller… opens the window for the four PDFs, with 300, Medium and As
//    it is chosen; each row is filled as its estimate comes; the two scans
//    stand first, the larger first, both ticked; the two of text are folded
//    together as files with little to gain, unticked; the image is not listed;
//    the sum at the foot is of the two scans (2 files, … → about …);
// 3. the fold unfolds to show the two of text, each with No images;
// 4. Make smaller (2) makes a new file beside each scan, Big (smaller).pdf and
//    Small (smaller).pdf, in the folder, smaller; the scans are as they were,
//    byte for byte, and still in Files; the message says 2 files made smaller,
//    with Show and Undo;
// 5. Undo removes the two new files, and only those: the scans and the rest
//    stay;
// 6. the two PDFs of text chosen in the list, Make a copy without… opens the
//    window for many: the kinds summed (Links: 5 links in 2 files; Comments
//    and markings: 1 comment in 1 file; Scripts ticked, the rest not); Make
//    the copies makes Text (copy).pdf and Notes (copy).pdf beside them, the
//    message with Undo and Show;
// 7. no errors in the page.
//
// Written before it was run (stage 4 was built where the application could
// not be built); the main thread runs it.
//
// Screenshots in e2e/output/pdf-many-<n>-<what>.png.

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

/** A PDF of the objects given, numbered from one in their order; the first is the catalogue. */
function pdfOf(objects, trailer) {
  const parts = [];
  const offsets = [];
  let length = 0;
  const push = (bytes) => {
    const buffer = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes, 'latin1');
    parts.push(buffer);
    length += buffer.length;
  };
  push('%PDF-1.7\n');
  objects.forEach((body, i) => {
    offsets[i + 1] = length;
    push(`${i + 1} 0 obj\n`);
    if (Array.isArray(body)) body.forEach(push);
    else push(body);
    push('\nendobj\n');
  });
  const xref = length;
  const count = objects.length + 1;
  push(`xref\n0 ${count}\n0000000000 65535 f \n`);
  for (let n = 1; n < count; n++) push(`${String(offsets[n]).padStart(10, '0')} 00000 n \n`);
  push(`trailer\n<< /Size ${count} ${trailer} >>\nstartxref\n${xref}\n%%EOF\n`);
  return Buffer.concat(parts);
}

/** A PDF of one page that draws a JPEG of `width` by `height` over all of it, at 600 dots to the inch. */
function scanOf(jpeg, width, height) {
  const pageWidth = (width / 600) * 72;
  const pageHeight = (height / 600) * 72;
  const content = `q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /Im0 Do Q`;
  return pdfOf(
    [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>`,
      `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
      [
        `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
        jpeg,
        '\nendstream',
      ],
    ],
    '/Root 1 0 R',
  );
}

/** Pages of a few words, each with a link; a script on opening; a comment on the first page where asked. */
function textOf(pages, title, comment) {
  const kids = Array.from({ length: pages }, (_, n) => `${4 + n * 2} 0 R`).join(' ');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R /OpenAction << /S /JavaScript /JS (void 0;) >> >>',
    `<< /Type /Pages /Kids [${kids}] /Count ${pages} >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  for (let n = 1; n <= pages; n++) {
    const content = `BT /F1 18 Tf 40 300 Td (${title}, page ${n}) Tj ET`;
    const annots = [
      '<< /Type /Annot /Subtype /Link /Rect [40 290 200 320] /Border [0 0 0] /A << /S /URI /URI (https://example.org/) >> >>',
      ...(comment && n === 1
        ? ['<< /Type /Annot /Subtype /Text /Rect [250 350 270 370] /Contents (A note of mine) /Open false >>']
        : []),
    ];
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 400] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + (n - 1) * 2} 0 R /Annots [${annots.join(' ')}] >>`,
    );
    objects.push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  }
  return pdfOf(objects, '/Root 1 0 R');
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
const toasts = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('.toaster .toast')).map((e) => e.textContent.replace(/\\s+/g, ' ').trim())`);
const radio = (group, label) =>
  `[data-smaller-many] [role="radiogroup"][aria-label="${group}"] [role="radio"][aria-label="${label}"]`;

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-pdf-many-desk-'));
const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-pdf-many-'));

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  const invoke = (command, args = {}) =>
    app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, command, args);
  const listing = async () => (await invoke('files_list')).files;

  // ---- the folder and its files ----
  const jpegOf = async (width, height) => {
    const url = await app.exec(
      `const [width, height] = arguments;
       const canvas = document.createElement('canvas');
       canvas.width = width;
       canvas.height = height;
       const g = canvas.getContext('2d');
       g.fillStyle = '#ddd';
       g.fillRect(0, 0, width, height);
       for (let i = 0; i < width * height / 300; i++) {
         g.fillStyle = 'hsl(' + Math.floor(Math.random() * 360) + ' ' + Math.floor(Math.random() * 100) + '% ' + Math.floor(Math.random() * 100) + '%)';
         g.fillRect(Math.random() * width, Math.random() * height, 4 + Math.random() * 40, 4 + Math.random() * 40);
       }
       return canvas.toDataURL('image/jpeg', 0.95);`,
      width,
      height,
    );
    return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
  };
  const bigJpeg = await jpegOf(1600, 2000);
  const smallJpeg = await jpegOf(1000, 1300);
  const paths = {
    big: join(desk, 'Big.pdf'),
    small: join(desk, 'Small.pdf'),
    text: join(desk, 'Text.pdf'),
    notes: join(desk, 'Notes.pdf'),
    plate: join(desk, 'Plate.jpg'),
  };
  writeFileSync(paths.big, scanOf(bigJpeg, 1600, 2000));
  writeFileSync(paths.small, scanOf(smallJpeg, 1000, 1300));
  writeFileSync(paths.text, textOf(3, 'The text', false));
  writeFileSync(paths.notes, textOf(2, 'The notes', true));
  writeFileSync(paths.plate, smallJpeg);
  const folder = await invoke('files_folder_create', { name: 'Scans', parent: null });
  const taken = await invoke('files_take_in', {
    paths: Object.values(paths),
    folder: folder.id,
    structure: false,
    ticket: null,
  });
  const byName = (name) => taken.files.find((f) => f.name === name);
  const big = byName('Big.pdf');
  const small = byName('Small.pdf');
  const text = byName('Text.pdf');
  const notes = byName('Notes.pdf');
  const plate = byName('Plate.jpg');
  check('the five files are taken into the folder', [big, small, text, notes, plate].every((f) => f?.folder === folder.id));
  // Where each file lies, as the application says: the path of its record is the library's own.
  const where = {};
  for (const f of [big, small, text, notes]) where[f.hash] = await invoke('file_path', { hash: f.hash });
  const before = Object.fromEntries([big, small, text, notes].map((f) => [f.hash, readFileSync(where[f.hash])]));

  // ---- 1. the folder's menu ----
  await app.go('#/files');
  const folderRow = `[data-folder="${folder.id}"]`;
  await app.waitFor(folderRow, 8000);
  await app.rightClick(await app.find(folderRow));
  const items = await menuItems(app);
  check(
    "the folder's menu has Make smaller… and Make a copy without…",
    items.includes('Make smaller…') && items.includes('Make a copy without…'),
    items.join(' | '),
  );
  await app.screenshot('pdf-many-1-menu');

  // ---- 2. the window for many ----
  await choose(app, 'Make smaller…');
  await app.waitFor('[data-smaller-many]', 5000);
  check(
    'it opens with 300, Medium and As it is chosen',
    (await app.attr(radio('Resolution, in dots to the inch', '300'), 'aria-checked')) === 'true' &&
      (await app.attr(radio('Quality', 'Medium'), 'aria-checked')) === 'true' &&
      (await app.attr(radio('Colour', 'As it is'), 'aria-checked')) === 'true',
  );
  const title = await app.exec(
    `return Array.from(document.querySelectorAll('h2')).map((h) => h.textContent.trim()).find((w) => w.startsWith('Make ')) ?? ''`,
  );
  check('its title counts the four PDFs', /4 PDFs/.test(title), title);
  const sum = () => app.exec(`return document.querySelector('[data-many-sum]')?.textContent.replace(/\\s+/g, ' ').trim() ?? ''`);
  const going = () => app.exists('[data-smaller-many] [data-many-stop]');
  await until(
    async () => ({ sum: await sum(), going: await going() }),
    (s) => /^2 files, .+ → about .+/.test(s.sum) && !s.going,
    90000,
  );
  const sumWords = await sum();
  check('the sum at the foot is of the two scans', /^2 files, .+ → about .+/.test(sumWords), sumWords);
  const rows = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('[data-smaller-many] [data-many-row], [data-smaller-many] [data-many-fold]')).map((e) => ({
         hash: e.getAttribute('data-many-row'),
         fold: e.getAttribute('data-many-fold'),
         text: e.textContent.replace(/\\s+/g, ' ').trim(),
         ticked: e.querySelector('input[type="checkbox"]')?.checked ?? null,
       }))`,
    );
  let list = await rows();
  check(
    'the two scans stand first, the larger first, both ticked',
    list[0]?.hash === big.hash && list[1]?.hash === small.hash && list[0]?.ticked && list[1]?.ticked,
    JSON.stringify(list),
  );
  check('each row says what it comes to', / → about /.test(list[0]?.text ?? ''), list[0]?.text);
  const little = list.find((r) => r.fold === 'little');
  check('the two of text are folded together, with little to gain', /2 files with little to gain/.test(little?.text ?? ''), little?.text);
  check('the image is not listed', !list.some((r) => r.hash === plate.hash));
  await app.screenshot('pdf-many-2-list');

  // ---- 3. the fold ----
  await app.click(await app.find('[data-smaller-many] [data-many-fold="little"]'));
  await sleep(300);
  list = await rows();
  const textRow = list.find((r) => r.hash === text.hash);
  const notesRow = list.find((r) => r.hash === notes.hash);
  check(
    'unfolded, the two of text show No images, unticked',
    /No images/.test(textRow?.text ?? '') && /No images/.test(notesRow?.text ?? '') && !textRow?.ticked && !notesRow?.ticked,
    JSON.stringify([textRow, notesRow]),
  );
  await app.screenshot('pdf-many-3-unfolded');

  // ---- 4. made ----
  const go = await app.text('[data-many-go]');
  check('the button counts the two', /Make smaller \(2\)/.test(go), go);
  await app.click(await app.find('[data-many-go]'));
  await app.waitGone('[data-smaller-many]', 5000);
  const madeWords = await until(() => toasts(app), (all) => all.some((w) => /^2 files made smaller/.test(w)), 120000);
  const made = madeWords.find((w) => /^2 files made smaller/.test(w)) ?? '';
  check('the message says 2 files made smaller, with Show and Undo', /Show/.test(made) && /Undo/.test(made), madeWords.join(' | '));
  let all = await listing();
  const bigMade = all.find((f) => f.name === 'Big (smaller).pdf');
  const smallMade = all.find((f) => f.name === 'Small (smaller).pdf');
  check(
    'a new file stands beside each scan, in the folder, made from it',
    bigMade?.madeFrom === big.hash && smallMade?.madeFrom === small.hash && bigMade?.folder === folder.id && smallMade?.folder === folder.id,
    all.map((f) => f.name).join(', '),
  );
  check('each smaller than its scan', !!bigMade && !!smallMade && bigMade.size < big.size && smallMade.size < small.size);
  check(
    'the PDFs are as they were, byte for byte, and still in Files',
    [big, small, text, notes].every((f) => all.some((g) => g.hash === f.hash) && readFileSync(where[f.hash]).equals(before[f.hash])),
  );
  check('no new file for the two of text', !all.some((f) => /^(Text|Notes) \(smaller\)/.test(f.name)));
  await app.screenshot('pdf-many-4-made');

  // ---- 5. Undo ----
  await app.clickText('.toaster .toast button', 'Undo');
  await until(listing, (files) => !files.some((f) => /\(smaller\)/.test(f.name)), 10000);
  all = await listing();
  check('Undo removes the two new files', !all.some((f) => /\(smaller\)/.test(f.name)), all.map((f) => f.name).join(', '));
  check(
    'and only those: the PDFs and the image stay',
    [big, small, text, notes, plate].every((f) => all.some((g) => g.hash === f.hash)) &&
      [big, small, text, notes].every((f) => readFileSync(where[f.hash]).equals(before[f.hash])),
  );
  await app.screenshot('pdf-many-5-undone');

  // ---- 6. the copy without, of two files chosen ----
  await app.go(`#/files?folder=${folder.id}`);
  const row = (hash) => `[data-file-list] [data-hash="${hash}"]`;
  await app.waitFor(row(text.hash), 8000);
  await app.click(await app.find(row(text.hash)));
  await sleep(200);
  await app.exec(
    `const el = document.querySelector('[data-file-list] [data-hash="' + arguments[0] + '"]');
     const box = el.getBoundingClientRect();
     const common = { bubbles: true, cancelable: true, composed: true, clientX: box.left + box.width / 2, clientY: box.top + box.height / 2, view: window, ctrlKey: true, pointerType: 'mouse', isPrimary: true };
     el.dispatchEvent(new PointerEvent('pointerdown', { ...common, button: 0, buttons: 1 }));
     window.dispatchEvent(new PointerEvent('pointerup', { ...common, button: 0, buttons: 0 }));`,
    notes.hash,
  );
  await until(() => app.exists('[data-go-through-chosen]'), (x) => x, 5000);
  await app.rightClick(await app.find(row(notes.hash)));
  const chosenItems = await menuItems(app);
  check(
    'the menu of the two chosen has Make smaller… and Make a copy without…',
    chosenItems.includes('Make smaller…') && chosenItems.includes('Make a copy without…'),
    chosenItems.join(' | '),
  );
  await choose(app, 'Make a copy without…');
  await app.waitFor('[data-copy-many]', 5000);
  await until(() => app.exists('[data-copy-many] [data-many-stop]'), (x) => !x, 60000);
  const kinds = await app.exec(
    `return Object.fromEntries(Array.from(document.querySelectorAll('[data-copy-many] [data-kind]')).map((e) => [
       e.getAttribute('data-kind'),
       { text: e.textContent.replace(/\\s+/g, ' ').trim(), ticked: e.querySelector('input[type="checkbox"]')?.checked ?? null },
     ]))`,
  );
  check('the links are summed over the two files', /5 links in 2 files/.test(kinds.links?.text ?? ''), kinds.links?.text);
  check('the comment is counted in its one file', /1 comment in 1 file/.test(kinds.comments?.text ?? ''), kinds.comments?.text);
  check(
    'only the scripts are ticked from the start',
    kinds.scripts?.ticked === true && kinds.links?.ticked === false && kinds.comments?.ticked === false,
    JSON.stringify(kinds),
  );
  const comes = await app.exec(`return document.querySelector('[data-copy-many] [data-many-sum]')?.textContent.replace(/\\s+/g, ' ').trim() ?? ''`);
  check('at the foot what the two copies come to', /^2 files, .+ → about .+/.test(comes), comes);
  await app.screenshot('pdf-many-6-copy-window');
  await app.click(await app.find('[data-copy-many] [data-kind="comments"] input[type="checkbox"]'));
  await sleep(200);
  await app.click(await app.find('[data-many-go]'));
  await app.waitGone('[data-copy-many]', 5000);
  const copiedWords = await until(() => toasts(app), (all) => all.some((w) => /^2 copies made/.test(w)), 60000);
  const copied = copiedWords.find((w) => /^2 copies made/.test(w)) ?? '';
  check('the message says 2 copies made, with Show and Undo', /Show/.test(copied) && /Undo/.test(copied), copiedWords.join(' | '));
  all = await listing();
  const textCopy = all.find((f) => f.name === 'Text (copy).pdf');
  const notesCopy = all.find((f) => f.name === 'Notes (copy).pdf');
  check('a copy stands beside each, made from it', textCopy?.madeFrom === text.hash && notesCopy?.madeFrom === notes.hash);
  const notesHolds = notesCopy ? await invoke('file_pdf_holds', { hash: notesCopy.hash, ticket: null }) : { kinds: [] };
  const held = notesHolds.kinds.map((k) => k.kind);
  check(
    'the copy of the notes holds its links, and no comment nor script',
    held.includes('links') && !held.includes('comments') && !held.includes('scripts'),
    held.join(', '),
  );
  check('the two PDFs are as they were', [text, notes].every((f) => readFileSync(where[f.hash]).equals(before[f.hash])));
  await app.screenshot('pdf-many-6-copied');

  // ---- 7. ----
  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error));
  await app.screenshot('pdf-many-failed').catch(() => {});
} finally {
  await app.close().catch(() => {});
  rmSync(desk, { recursive: true, force: true });
  rmSync(dataDir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
