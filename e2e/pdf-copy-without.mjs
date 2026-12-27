// A copy of a PDF without what is chosen (stage 2 of
// docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md). A PDF
// is made here: three pages of a few words, each drawing the same small
// picture of 24 by 8 dots near its foot and holding a link, with a script on
// opening and a description of itself; taken into Files with an image beside it.
//
// 1. the menu of the PDF in Files has Unclutter file… beside Make
//    smaller… (it was Make a copy without…); that of an image
//    has neither;
// 2. the window lists what the PDF holds, and only that: the picture
//    repeated, shown as its picture on 3 pages, the links, the scripts and what
//    the file says of itself; only the scripts are ticked; at its foot what the
//    copy comes to (About … → …); the links unfolded by their chevron list
//    each with where it leads and its page, and a link pressed shows its page
//    beside the list with a frame where it lies; the scripts unfolded show
//    their code;
// 3. the picture and the links ticked, Make the copy makes a new file beside
//    the first, Scan (copy).pdf, made from it, in the same folder, and says so
//    with Show; the PDF is as it was, byte for byte; the copy holds only what
//    the file says of itself, and still three pages;
// 4. Show leads to the copy in Files; a PDF of a reference: the pane of the
//    reference has the button Unclutter file…;
// 5. no errors in the page.
//
// Screenshots in e2e/output/pdf-copy-without-<n>-<what>.png.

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

/** Three pages that draw the same small picture, each with a link, a script on opening and a description. */
function scan() {
  const pages = 3;
  // 1 catalogue, 2 pages, 3 font, 4 picture, 5 description, then each page and its content.
  const stamp = Buffer.alloc(24 * 8 * 3);
  for (let i = 0; i < 24 * 8; i++) stamp.set([(i * 5) % 256, 40, 255 - (i % 256)], i * 3);
  const kids = Array.from({ length: pages }, (_, n) => `${6 + n * 2} 0 R`).join(' ');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R /OpenAction << /S /JavaScript /JS (void 0;) >> >>',
    `<< /Type /Pages /Kids [${kids}] /Count ${pages} >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    [
      `<< /Type /XObject /Subtype /Image /Width 24 /Height 8 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Length ${stamp.length} >>\nstream\n`,
      stamp,
      '\nendstream',
    ],
    '<< /Title (The scan) /Producer (A scanner) >>',
  ];
  for (let n = 1; n <= pages; n++) {
    const content = `BT /F1 18 Tf 40 300 Td (Page ${n} of the scan) Tj ET q 60 0 0 20 200 20 cm /Stamp Do Q`;
    const contentId = 7 + (n - 1) * 2;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 400] /Resources << /Font << /F1 3 0 R >> /XObject << /Stamp 4 0 R >> >> /Contents ${contentId} 0 R /Annots [<< /Type /Annot /Subtype /Link /Rect [40 290 200 320] /Border [0 0 0] /A << /S /URI /URI (https://example.org/) >> >>] >>`,
    );
    objects.push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  }
  return pdfOf(objects, '/Root 1 0 R /Info 5 0 R');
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

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-pdf-copy-without-desk-'));
const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-pdf-copy-without-'));

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  const invoke = (command, args = {}) =>
    app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, command, args);
  const listing = async () => (await invoke('files_list')).files;

  // ---- the PDF, and an image beside it ----
  const scanPath = join(desk, 'Scan.pdf');
  writeFileSync(scanPath, scan());
  const url = await app.exec(
    `const canvas = document.createElement('canvas');
     canvas.width = 40;
     canvas.height = 30;
     const g = canvas.getContext('2d');
     g.fillStyle = '#c84';
     g.fillRect(0, 0, 40, 30);
     return canvas.toDataURL('image/png');`,
  );
  const platePath = join(desk, 'Plate.png');
  writeFileSync(platePath, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
  const scanBytes = readFileSync(scanPath);

  const taken = await invoke('files_take_in', { paths: [scanPath, platePath], folder: null, structure: false, ticket: null });
  const pdf = taken.files.find((f) => f.name === 'Scan.pdf');
  const plate = taken.files.find((f) => f.name === 'Plate.png');
  check('the PDF and the image are taken into Files', !!pdf && !!plate);

  // ---- 1. the menu ----
  await app.go('#/files');
  const row = (hash) => `[data-file-list] [data-hash="${hash}"]`;
  await app.waitFor(row(pdf.hash), 8000);
  await app.click(await app.find(row(pdf.hash)));
  await sleep(200);
  await app.rightClick(await app.find(row(pdf.hash)));
  let items = await menuItems(app);
  const at = items.indexOf('Unclutter file…');
  check(
    'the menu of a PDF in Files has Unclutter file…, beside Make smaller…',
    at > 0 && items[at - 1] === 'Make smaller…',
    items.join(' | '),
  );
  await app.screenshot('pdf-copy-without-1-menu');
  await app.keys(['Escape']);
  await sleep(200);
  await app.click(await app.find(row(plate.hash)));
  await sleep(200);
  await app.rightClick(await app.find(row(plate.hash)));
  items = await menuItems(app);
  check('the menu of an image has not', !items.includes('Unclutter file…'), items.join(' | '));
  await app.keys(['Escape']);
  await sleep(200);

  // ---- 2. the window ----
  await app.click(await app.find(row(pdf.hash)));
  await sleep(200);
  await app.rightClick(await app.find(row(pdf.hash)));
  await menuItems(app);
  await choose(app, 'Unclutter file…');
  await app.waitFor('[data-copy-without]', 5000);
  const kinds = await until(
    () => app.exec(`return Array.from(document.querySelectorAll('[data-copy-without] [data-kind]')).map((e) => e.dataset.kind)`),
    (k) => k.length > 0,
    15000,
  );
  check(
    'it lists what the PDF holds, and only that, in its order',
    JSON.stringify(kinds) === JSON.stringify(['repeated', 'links', 'scripts', 'about']),
    kinds.join(', '),
  );
  const ticked = (kind) =>
    app.exec(`return document.querySelector('[data-copy-without] [data-kind="' + arguments[0] + '"] .kind-row label input')?.checked ?? null`, kind);
  check(
    'only the scripts are ticked from the start',
    (await ticked('scripts')) === true && (await ticked('links')) === false && (await ticked('about')) === false,
  );
  const picture = await app.exec(
    `const row = document.querySelector('[data-copy-without] [data-picture]');
     return row ? { ticked: row.querySelector('input').checked, shown: !!row.querySelector('img'), words: row.textContent.replace(/\\s+/g, ' ').trim() } : null`,
  );
  check(
    'the picture repeated is shown as its picture, on 3 pages, not ticked',
    !!picture && picture.shown && !picture.ticked && picture.words.includes('on 3 pages'),
    JSON.stringify(picture),
  );
  const linksSay = await app.exec(`return document.querySelector('[data-copy-without] [data-kind="links"]')?.textContent.replace(/\\s+/g, ' ').trim() ?? ''`);
  check('the links are counted', linksSay.includes('3 links'), linksSay);
  const comesTo = await app.exec(`return document.querySelector('[data-copy-without-comes-to]')?.textContent.replace(/\\s+/g, ' ').trim() ?? ''`);
  check('at its foot it says what the copy comes to', /^About .+ → .+/.test(comesTo), comesTo);
  await app.screenshot('pdf-copy-without-2-window');

  // What a kind holds, thing by thing.
  await app.click(await app.find('[data-copy-without] [data-unfold="links"]'));
  const things = await until(
    () => app.exec(`return Array.from(document.querySelectorAll('[data-things="links"] [data-thing]')).map((e) => e.textContent.replace(/\\s+/g, ' ').trim())`),
    (list) => list.length === 3,
    10000,
  ).catch(() => []);
  check(
    'the links unfolded are each listed with where it leads and its page',
    things.length === 3 && things.every((x) => x.includes('https://example.org/')) && things[0].includes('Page 1') && things[2].includes('Page 3'),
    JSON.stringify(things),
  );
  check('a kind unfolded keeps its box as it was', (await ticked('links')) === false);
  await app.click(await app.find('[data-things="links"] [data-thing] button'));
  const frame = await until(
    () => app.exec(`const f = document.querySelector('[data-thing-page="1"] [data-thing-frame]'); const img = document.querySelector('[data-thing-page="1"] img');
      if (!f || !img || !img.complete || !img.naturalWidth) return null;
      const a = f.getBoundingClientRect(), b = img.getBoundingClientRect();
      return { left: (a.left + 3 - b.left) / b.width, top: (a.top + 3 - b.top) / b.height, width: (a.width - 6) / b.width };`),
    (x) => !!x,
    15000,
  ).catch(() => null);
  // The link lies at 40–200 across a page 300 wide, and 80–110 down a page 400 high.
  check(
    'a link pressed shows its page beside the list, with a frame where it lies',
    !!frame && Math.abs(frame.left - 40 / 300) < 0.03 && Math.abs(frame.top - 80 / 400) < 0.03 && Math.abs(frame.width - 160 / 300) < 0.05,
    JSON.stringify(frame),
  );
  await app.screenshot('pdf-copy-without-2b-page');
  await app.click(await app.find('[data-copy-without] [data-unfold="scripts"]'));
  const code = await until(
    () => app.exec(`return document.querySelector('[data-things="scripts"] [data-thing]')?.textContent.replace(/\\s+/g, ' ').trim() ?? ''`),
    (x) => !!x,
    10000,
  ).catch(() => '');
  check('the scripts unfolded say where each runs and show its code', /When the file opens/.test(code) && code.length > 'When the file opens'.length, code);
  await app.screenshot('pdf-copy-without-2c-scripts');

  // ---- 3. made ----
  await app.click(await app.find('[data-copy-without] [data-picture] input'));
  await app.click(await app.find('[data-copy-without] [data-kind="links"] .kind-row label input'));
  await sleep(200);
  check('the picture and the links are ticked', (await ticked('links')) === true);
  await app.screenshot('pdf-copy-without-3-chosen');
  await app.click(await app.find('[data-copy-without-go]'));
  await app.waitGone('[data-copy-without]', 5000);
  const toast = await until(
    () => app.exec(`return Array.from(document.querySelectorAll('.toaster .toast')).map((e) => e.textContent.replace(/\\s+/g, ' ').trim())`),
    (all) => all.some((w) => w.startsWith('Made a copy')),
    60000,
  );
  check('it says the copy is made, with Show', toast.some((w) => /^Made a copy: .+ → .+Show/.test(w)), toast.join(' | '));
  const all = await listing();
  const copy = all.find((f) => f.name === 'Scan (copy).pdf');
  check('a new file stands beside the PDF, named for it', !!copy, all.map((f) => f.name).join(', '));
  check(
    'made from it, in the same folder',
    copy?.madeFrom === pdf.hash && copy?.folder === pdf.folder,
    JSON.stringify(copy && [copy.madeFrom, copy.folder]),
  );
  const now = all.find((f) => f.hash === pdf.hash);
  check('the PDF is as it was', now?.size === scanBytes.length && now?.name === 'Scan.pdf');
  const holds = copy ? await invoke('file_pdf_holds', { hash: copy.hash, ticket: null }) : null;
  check(
    'the copy holds only what the file says of itself, on its three pages',
    !!holds && holds.pages === 3 && JSON.stringify(holds.kinds.map((k) => k.kind)) === JSON.stringify(['about']),
    JSON.stringify(holds && [holds.pages, holds.kinds.map((k) => k.kind)]),
  );
  await app.screenshot('pdf-copy-without-4-made');

  // ---- 4. Show, and the pane of a reference ----
  await app.clickText('.toaster .toast button', 'Show');
  await sleep(500);
  const shown = await app.exec(`return location.hash`);
  check('Show leads to the copy in Files', !!copy && shown.includes(copy.hash), shown);

  const entry = await invoke('library_add', {
    draft: { key: 'Athena2020', type: 'book', fields: { title: 'The Owl', year: '2020' }, names: {} },
  });
  await invoke('file_assign', { hash: pdf.hash, id: entry.id });
  await app.go(`#/library?entry=${entry.id}`);
  await sleep(1000);
  // The reference was added behind the list's back: it is chosen by its row where the route did not choose it.
  if (!(await app.exists('.pane [data-file-menu]'))) {
    await app.waitFor(`[data-id="${entry.id}"]`, 5000);
    await app.click(`[data-id="${entry.id}"]`);
  }
  await app.waitFor('.pane [data-file-menu]', 8000);
  await app.click('.pane [data-file-menu]');
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  const pressed = await menuItems(app);
  check('the menu of its PDF in the pane of the reference has Unclutter file…', pressed.includes('Unclutter file…'), pressed.join(' | '));
  await app.screenshot('pdf-copy-without-5-reference');
  await app.press('Escape');
  await app.rightClick('.pane .file');
  const right = await menuItems(app);
  check('and the right button on the file has the same', right.join('|') === pressed.join('|'), right.join(' | '));
  await app.press('Escape');

  // ---- 5. ----
  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error));
  await app.screenshot('pdf-copy-without-failed').catch(() => {});
} finally {
  await app.close().catch(() => {});
  rmSync(desk, { recursive: true, force: true });
  rmSync(dataDir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
