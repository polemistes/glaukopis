// The pages of a PDF made pictures, in a document of the Inbox (record 0135;
// stage 3 of docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, and
// stage 4 of docs/plans/the-inbox-and-surfaces.md). Two PDFs are made here:
// Book.pdf of three pages, with the page labels i, 1 and 2, the first a scan
// (a JPEG of 600 by 800 dots drawn in the page's canvas), the second a scan
// with words laid unseen over it, the third a page of text; and Plain.pdf of
// two scans with no labels. Both are taken into Files.
//
// 1. the menu of a PDF in Files has Pages to the Inbox…; that of an image has
//    not;
// 2. the dialog opens with every page and 300 dots chosen, and says how many
//    pages the PDF has;
// 3. Plain.pdf, from page 2 to page 2: a document named Plain in the Inbox,
//    with one element, Page 2, whose picture is the scan's JPEG byte for
//    byte; the message says a document of one page is made, with Show,
//    which opens it;
// 4. Book.pdf, all of it: a document named Book with three elements named i,
//    1 and 2, in that order; the first's picture is the JPEG byte for byte,
//    the third is a page drawn at 300 dots (600 by 800 for a page of two
//    inches by two and two thirds); the words of the second and the third are
//    kept as the words read in them, the first has none; the sources are the
//    file, with the page as its place;
// 5. the PDF given to a reference, the pages are made again: the sources are
//    the reference, with the page as its place;
// 6. a page's picture is a file of the library as any other, used in the
//    document; Files says nothing of Snippets;
// 7. no errors in the page.
//
// What was tried of Snippets and has no like is taken out: one Undo taking
// the whole stack away (a document is deleted from the list), the filter
// Files of Snippets and the refusal to remove a file Snippets holds.
//
// Screenshots in e2e/output/pdf-pages-inbox-<n>-<what>.png.

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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

/**
 * A PDF of the pages given, each `{ jpeg, width, height, points: [w, h], unseen, text }`: its image drawn over
 * the page, words laid unseen over it (render mode 3), or a line of text; with the labels of the pages, where
 * they are given as the text of the number tree.
 */
function pdfOf(pages, labels = null) {
  const parts = [];
  const offsets = [];
  let length = 0;
  const push = (bytes) => {
    const buffer = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes, 'latin1');
    parts.push(buffer);
    length += buffer.length;
  };
  const objects = [];
  // 1 the catalogue, 2 the pages, 3 the font; then for each page its image, its content and itself.
  const kids = [];
  let next = 4;
  const numbers = pages.map((page) => {
    const image = page.jpeg ? next++ : null;
    const content = next++;
    const object = next++;
    kids.push(`${object} 0 R`);
    return { image, content, object, page };
  });
  const total = next;
  objects[1] = `<< /Type /Catalog /Pages 2 0 R${labels ? ` /PageLabels << /Nums [${labels}] >>` : ''} >>`;
  objects[2] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pages.length} >>`;
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
  for (const { image, content, object, page } of numbers) {
    const [w, h] = page.points;
    let stream = page.jpeg ? `q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q\n` : '';
    if (page.unseen) stream += `BT /F1 6 Tf 3 Tr 4 ${h - 12} Td (${page.unseen}) Tj ET\n`;
    if (page.text) stream += `BT /F1 6 Tf 4 ${h - 12} Td (${page.text}) Tj ET\n`;
    objects[content] = `<< /Length ${stream.length} >>\nstream\n${stream}endstream`;
    objects[object] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /Font << /F1 3 0 R >>${image ? ` /XObject << /Im0 ${image} 0 R >>` : ''} >> /Contents ${content} 0 R >>`;
  }
  push('%PDF-1.4\n');
  const write = (n, body) => {
    offsets[n] = length;
    push(`${n} 0 obj\n`);
    push(body);
    push('\nendobj\n');
  };
  for (const n of [1, 2, 3]) write(n, objects[n]);
  for (const { image, content, object, page } of numbers) {
    if (image) {
      const head = `<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>\nstream\n`;
      write(image, Buffer.concat([Buffer.from(head, 'latin1'), page.jpeg, Buffer.from('\nendstream', 'latin1')]));
    }
    write(content, objects[content]);
    write(object, objects[object]);
  }
  const xref = length;
  push(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let n = 1; n < total; n++) push(`${String(offsets[n]).padStart(10, '0')} 00000 n \n`);
  push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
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
const radio = (group, label) => `[data-pdf-pages] [role="radiogroup"][aria-label="${group}"] [role="radio"][aria-label="${label}"]`;
const RESOLUTION = 'Resolution, in dots to the inch';
/** The document shown, by the place of the window. */
const shownId = async (app) => (await app.exec('return location.hash')).replace(/^#\/project\//, '').split(/[/?]/)[0];
/** Presses Show in the message, and gives what the document it opens holds, with its id and its name in the list. */
async function shown(app) {
  const was = await app.exec('return location.hash');
  await app.clickText('.toaster .toast button', 'Show');
  await until(() => app.exec('return location.hash'), (h) => h.startsWith('#/project/') && h !== was, 8000);
  const id = await shownId(app);
  const listed = (await app.inInbox()).find((d) => d.id === id) ?? null;
  return { id, listed, elements: await app.readDocument(id) };
}
/** The names of the elements directly under the top of a document, in their order. */
const namesIn = (document) => document.elements.filter((e) => e.depth === 1).map((e) => e.name);

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-pdf-stack-desk-'));
const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-pdf-stack-'));

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  const invoke = (command, args = {}) =>
    app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, command, args);

  // ---- the scans, drawn in the page's canvas as JPEGs ----
  const drawn = async (seed) => {
    const url = await app.exec(
      `const [width, height, seed] = arguments;
       const canvas = document.createElement('canvas');
       canvas.width = width;
       canvas.height = height;
       const g = canvas.getContext('2d');
       g.fillStyle = '#e8e4d8';
       g.fillRect(0, 0, width, height);
       for (let i = 0; i < 400; i++) {
         g.fillStyle = 'hsl(' + ((seed * 70 + i * 7) % 360) + ' 40% ' + (20 + (i % 60)) + '%)';
         g.fillRect((i * 37) % width, (i * 91) % height, 20 + (i % 30), 6 + (i % 12));
       }
       return canvas.toDataURL('image/jpeg', 0.9);`,
      600,
      800,
      seed,
    );
    return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
  };
  const [one, two, three, four] = [await drawn(1), await drawn(2), await drawn(3), await drawn(4)];
  const scan = (jpeg, extra = {}) => ({ jpeg, width: 600, height: 800, points: [144, 192], ...extra });
  const bookPath = join(desk, 'Book.pdf');
  writeFileSync(
    bookPath,
    pdfOf(
      [scan(one), scan(two, { unseen: WORDS }), { points: [144, 192], text: WORDS }],
      '0 << /S /r >> 1 << /S /D >>',
    ),
  );
  const plainPath = join(desk, 'Plain.pdf');
  writeFileSync(plainPath, pdfOf([scan(three), scan(four)]));
  const platePath = join(desk, 'Plate.jpg');
  writeFileSync(platePath, one);

  const taken = await invoke('files_take_in', { paths: [bookPath, plainPath, platePath], folder: null, structure: false, ticket: null });
  const book = taken.files.find((f) => f.name === 'Book.pdf');
  const plain = taken.files.find((f) => f.name === 'Plain.pdf');
  const plate = taken.files.find((f) => f.name === 'Plate.jpg');
  check('the PDFs and the image are taken into Files', !!book && !!plain && !!plate);

  // ---- 1. the menu ----
  await app.go('#/files');
  const row = (hash) => `[data-file-list] [data-hash="${hash}"]`;
  await app.waitFor(row(book.hash), 8000);
  const menuOf = async (file) => {
    await app.click(await app.find(row(file.hash)));
    await sleep(200);
    await app.rightClick(await app.find(row(file.hash)));
    return menuItems(app);
  };
  let items = await menuOf(book);
  check('the menu of a PDF in Files has Pages to the Inbox…', items.includes('Pages to the Inbox…'), items.join(' | '));
  await app.screenshot('pdf-pages-inbox-1-menu');
  await app.keys(['Escape']);
  await sleep(200);
  items = await menuOf(plate);
  check('the menu of an image has not', !items.includes('Pages to the Inbox…'), items.join(' | '));
  await app.keys(['Escape']);
  await sleep(200);

  // ---- 2. the dialog ----
  await menuOf(plain);
  await choose(app, 'Pages to the Inbox…');
  await app.waitFor('[data-pdf-pages]', 5000);
  const counted = await until(
    () => app.exec(`return document.querySelector('[data-pdf-pages]')?.textContent.replace(/\\s+/g, ' ') ?? ''`),
    (w) => w.includes('All 2 pages'),
  );
  check('it says how many pages the PDF has', counted.includes('All 2 pages'), counted);
  check('with 300 dots and every page chosen', (await app.attr(radio(RESOLUTION, '300'), 'aria-checked')) === 'true' && (await app.exec(`return document.querySelector('[data-pages-all]')?.checked`)) === true);
  await app.screenshot('pdf-pages-inbox-2-dialog');

  // ---- 3. a page of two ----
  await app.exec(
    `const set = (selector, value) => {
       const input = document.querySelector(selector);
       input.value = String(value);
       input.dispatchEvent(new Event('input', { bubbles: true }));
     };
     set('[data-pages-from]', 2);
     set('[data-pages-to]', 2);`,
  );
  await sleep(200);
  await app.click(await app.find('[data-pages-go]'));
  await app.waitGone('[data-pdf-pages]', 5000);
  let said = await until(
    () => app.exec(`return Array.from(document.querySelectorAll('.toaster .toast')).map((e) => e.textContent.replace(/\\s+/g, ' ').trim())`),
    (all) => all.some((w) => w.startsWith('A document of')),
    60000,
  );
  check('it says a document of one page is made, with Show', said.some((w) => /^A document of one page is made.*Show/.test(w)), said.join(' | '));
  const small = await shown(app);
  check('Show opens the document, which is in the Inbox', small.listed?.folder === 'inbox', JSON.stringify(small.listed));
  check('a document named as the file holds the page, an element named Page 2', small.listed?.name === 'Plain' && namesIn(small).join('|') === 'Page 2', `${small.listed?.name}: ${namesIn(small).join('|')}`);
  const page = small.elements.find((e) => e.depth === 1);
  const kept = page?.pictures[0] ? readFileSync(await invoke('file_path', { hash: page.pictures[0] })) : null;
  check('whose picture is the scan itself, byte for byte', !!kept && kept.equals(four), `${kept?.length} of ${four.length}`);
  check('collected as a file read in Glaukopis', page?.about?.way === 'read');
  await app.waitFor('.text-view', 10000).catch(() => {});
  await sleep(500);
  await app.screenshot('pdf-pages-inbox-3-one');

  // ---- 4. a book ----
  await app.go('#/files');
  await app.waitFor(row(book.hash), 8000);
  await menuOf(book);
  await choose(app, 'Pages to the Inbox…');
  await app.waitFor('[data-pdf-pages]', 5000);
  await until(
    () => app.exec(`return document.querySelector('[data-pdf-pages]')?.textContent.includes('All 3 pages')`),
    (x) => x,
  );
  await app.click(await app.find('[data-pages-go]'));
  await app.waitGone('[data-pdf-pages]', 5000);
  said = await until(
    () => app.exec(`return Array.from(document.querySelectorAll('.toaster .toast')).map((e) => e.textContent.replace(/\\s+/g, ' ').trim())`),
    (all) => all.some((w) => w.startsWith('A document of 3 pages')),
    60000,
  );
  check('it says a document of 3 pages is made', said.some((w) => /^A document of 3 pages is made/.test(w)), said.join(' | '));
  const made = await shown(app);
  const names = namesIn(made);
  check('a document named Book holds the pages as elements named by their labels, in their order', made.listed?.name === 'Book' && names.join('|') === 'i|1|2', `${made.listed?.name}: ${names.join('|')}`);
  const pages = made.elements.filter((e) => e.depth === 1);
  const listedFiles = (await invoke('files_list')).files;
  const fileOf = (e) => listedFiles.find((f) => f.hash === e.pictures[0]);
  const first = pages[0] && readFileSync(await invoke('file_path', { hash: pages[0].pictures[0] }));
  check('the first page is the scan itself, byte for byte', !!first && first.equals(one));
  const second = pages[1] && readFileSync(await invoke('file_path', { hash: pages[1].pictures[0] }));
  check('so is the second', !!second && second.equals(two));
  const last = pages[2] && fileOf(pages[2]);
  check('the page of text is drawn at 300 dots, 600 by 800', last?.width === 600 && last?.height === 800 && last.name.endsWith('.png'), JSON.stringify(last && [last.width, last.height, last.name]));
  const text = (e) => e.read[0];
  check('the words of the scan with a text layer are kept as the words read in it', text(pages[1])?.includes('quick brown fox'), String(text(pages[1])));
  check('so are those of the page of text', text(pages[2])?.includes('quick brown fox'), String(text(pages[2])));
  check('the scan with no words has none: it is read when it is asked', text(pages[0]) == null, JSON.stringify(text(pages[0])));
  const source = (e) => e.sources[0];
  check(
    'the source is the file, with the page as its place',
    source(pages[0])?.sort === 'file' && source(pages[0])?.name === 'Book.pdf' && source(pages[0])?.locator === 'i' && source(pages[2])?.locator === '2',
    JSON.stringify(pages.map((e) => source(e))),
  );
  await app.waitFor('.text-view', 10000).catch(() => {});
  await sleep(500);
  await app.screenshot('pdf-pages-inbox-4-book');

  // ---- 5. a reference ----
  const entry = await invoke('library_add', {
    draft: { key: 'Athena2020', type: 'book', fields: { title: 'The Owl', year: '2020' }, names: {} },
  });
  await invoke('file_assign', { hash: book.hash, id: entry.id });
  await app.go('#/files');
  await app.waitFor(row(book.hash), 8000);
  await menuOf(book);
  await choose(app, 'Pages to the Inbox…');
  await app.waitFor('[data-pdf-pages]', 5000);
  await until(
    () => app.exec(`return document.querySelector('[data-pdf-pages]')?.textContent.includes('All 3 pages')`),
    (x) => x,
  );
  await app.click(await app.find('[data-pages-go]'));
  await app.waitGone('[data-pdf-pages]', 5000);
  await until(
    () => app.exec(`return Array.from(document.querySelectorAll('.toaster .toast')).some((e) => /^A document of 3 pages/.test(e.textContent.trim()))`),
    (x) => x,
    60000,
  );
  const again = await shown(app);
  const sources = again.elements.filter((e) => e.depth === 1).map((e) => e.sources[0]);
  check('the pages made again are a document of their own', again.id !== made.id && again.listed?.name === 'Book', JSON.stringify(again.listed));
  check(
    'a PDF given to a reference gives the pages the reference as their source, with the page as its place',
    sources.length === 3 && sources.every((s) => s?.sort === 'reference' && s.reference === entry.id) && sources.map((s) => s.locator).join('|') === 'i|1|2',
    JSON.stringify(sources),
  );
  await app.screenshot('pdf-pages-inbox-5-reference');

  // ---- 6. a page's picture is a file of the library as any other ----
  const pageHash = again.elements.filter((e) => e.depth === 1)[2]?.pictures[0];
  const filesNow = async () => (await invoke('files_list')).files;
  const pageListed = (await filesNow()).find((f) => f.hash === pageHash);
  check('the picture of a page is among the files of the library', !!pageListed, JSON.stringify(pageListed));
  await app.go('#/files');
  await app.waitFor(row(pageHash), 8000).catch(() => {});
  check('and shown in the list', await app.exists(row(pageHash)));
  await app.click(await app.find(row(pageHash)));
  await app.waitFor(`.file-pane[data-file="${pageHash}"] [data-used]`, 5000).catch(() => {});
  const used = await until(() => app.text('.file-pane [data-used]'), (w) => w.includes('Book'), 8000);
  check('its pane says the document under Used in, and nothing of Snippets', used.includes('Book') && !used.includes('Snippets'), used);
  await app.screenshot('pdf-pages-inbox-6-in-files');
  await app.click('[data-files-filter]');
  await app.waitFor('[role="menu"]', 3000);
  const filterItems = await app.exec(`return Array.from(document.querySelectorAll('[role="menuitem"]')).map((m) => m.textContent.trim())`);
  check('the filter of the files says nothing of Snippets', !filterItems.some((w) => /Snippets|Left out|Only these/.test(w)), filterItems.join(' | '));
  await app.keys(['Escape']);
  await sleep(200);

  // ---- 7. ----
  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error));
  await app.screenshot('pdf-pages-inbox-failed').catch(() => {});
} finally {
  await app.close().catch(() => {});
  rmSync(desk, { recursive: true, force: true });
  rmSync(dataDir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
