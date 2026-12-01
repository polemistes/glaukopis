// The pages of a PDF as a stack (record 0135; stage 3 of
// docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md). Two PDFs are
// made here: Book.pdf of three pages, with the page labels i, 1 and 2, the
// first a scan (a JPEG of 600 by 800 dots drawn in the page's canvas), the
// second a scan with words laid unseen over it, the third a page of text; and
// Plain.pdf of two scans with no labels. Both are taken into Files.
//
// 1. the menu of a PDF in Files has Pages to Snippets…; that of an image has
//    not;
// 2. the dialog opens with every page and 300 dots chosen, and says how many
//    pages the PDF has;
// 3. Plain.pdf, from page 2 to page 2: a stack named Plain of one snippet,
//    Page 2, whose picture is the scan's JPEG byte for byte; the message
//    says a stack of one page is made, with Show;
// 4. Book.pdf, all of it: a stack named Book with three snippets named i, 1
//    and 2, in that order; the first's picture is the JPEG byte for byte, the
//    third is a page drawn at 300 dots (600 by 800 for a page of two inches by
//    two and two thirds); the words of the second and the third are kept as the
//    words read in them, the first has none; the sources are the file, with
//    the page as its place;
// 5. one Undo takes the whole stack away;
// 6. the PDF given to a reference, the pages are made again: the sources are
//    the reference, with the page as its place;
// 7. no errors in the page.
//
// Screenshots in e2e/output/pdf-to-stack-<n>-<what>.png.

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
/** What the page's hook says the notebook holds. */
const read = (app) => app.exec(`return window.__glaukopisNotebook?.read() ?? null`);
/** The names of what lies directly in a stack, in its order. */
function namesIn(got, stack) {
  const s = got?.stacks.find((x) => x.id === stack);
  return (s?.snippets ?? []).map((id) => got.snippets.find((n) => n.id === id)?.name ?? '?');
}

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
  check('the menu of a PDF in Files has Pages to Snippets…', items.includes('Pages to Snippets…'), items.join(' | '));
  await app.screenshot('pdf-to-stack-1-menu');
  await app.keys(['Escape']);
  await sleep(200);
  items = await menuOf(plate);
  check('the menu of an image has not', !items.includes('Pages to Snippets…'), items.join(' | '));
  await app.keys(['Escape']);
  await sleep(200);

  // ---- 2. the dialog ----
  await menuOf(plain);
  await choose(app, 'Pages to Snippets…');
  await app.waitFor('[data-pdf-pages]', 5000);
  const counted = await until(
    () => app.exec(`return document.querySelector('[data-pdf-pages]')?.textContent.replace(/\\s+/g, ' ') ?? ''`),
    (w) => w.includes('All 2 pages'),
  );
  check('it says how many pages the PDF has', counted.includes('All 2 pages'), counted);
  check('with 300 dots and every page chosen', (await app.attr(radio(RESOLUTION, '300'), 'aria-checked')) === 'true' && (await app.exec(`return document.querySelector('[data-pages-all]')?.checked`)) === true);
  await app.screenshot('pdf-to-stack-2-dialog');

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
    (all) => all.some((w) => w.startsWith('A stack of')),
    60000,
  );
  check('it says a stack of one page is made, with Show', said.some((w) => /^A stack of one page is made.*Show/.test(w)), said.join(' | '));
  await app.clickText('.toaster .toast button', 'Show');
  let got = await until(() => read(app), (r) => r?.stacks.length === 1 && r.snippets.length === 1, 10000);
  const small = got?.stacks[0];
  check('a stack named as the file holds the page, named Page 2', small?.name === 'Plain' && namesIn(got, small.id).join('|') === 'Page 2', JSON.stringify(got?.stacks.map((s) => s.name)));
  const page = got?.snippets[0];
  const kept = page ? readFileSync(await invoke('file_path', { hash: page.image.hash })) : null;
  check('whose picture is the scan itself, byte for byte', !!kept && kept.equals(four), `${kept?.length} of ${four.length}`);
  check('collected as a file read in Glaukopis, not looked at', page?.about?.way === 'read');
  await app.screenshot('pdf-to-stack-3-one');

  // ---- 4. a book ----
  await app.go('#/files');
  await app.waitFor(row(book.hash), 8000);
  await menuOf(book);
  await choose(app, 'Pages to Snippets…');
  await app.waitFor('[data-pdf-pages]', 5000);
  await until(
    () => app.exec(`return document.querySelector('[data-pdf-pages]')?.textContent.includes('All 3 pages')`),
    (x) => x,
  );
  await app.click(await app.find('[data-pages-go]'));
  await app.waitGone('[data-pdf-pages]', 5000);
  said = await until(
    () => app.exec(`return Array.from(document.querySelectorAll('.toaster .toast')).map((e) => e.textContent.replace(/\\s+/g, ' ').trim())`),
    (all) => all.some((w) => w.startsWith('A stack of 3 pages')),
    60000,
  );
  check('it says a stack of 3 pages is made', said.some((w) => /^A stack of 3 pages is made/.test(w)), said.join(' | '));
  await app.clickText('.toaster .toast button', 'Show');
  got = await until(() => read(app), (r) => r?.stacks.length === 2, 10000);
  const stack = got?.stacks.find((s) => s.name === 'Book');
  const names = stack ? namesIn(got, stack.id) : [];
  check('a stack named Book holds the pages named by their labels, in their order', names.join('|') === 'i|1|2', names.join('|'));
  const snippets = (stack?.snippets ?? []).map((id) => got.snippets.find((s) => s.id === id));
  const fileOf = (s) => invoke('notebook_file', { hash: s.image.hash });
  const first = snippets[0] && readFileSync(await invoke('file_path', { hash: snippets[0].image.hash }));
  check('the first page is the scan itself, byte for byte', !!first && first.equals(one));
  const second = snippets[1] && readFileSync(await invoke('file_path', { hash: snippets[1].image.hash }));
  check('so is the second', !!second && second.equals(two));
  const last = snippets[2] && (await fileOf(snippets[2]));
  check('the page of text is drawn at 300 dots, 600 by 800', last?.width === 600 && last?.height === 800 && last.name.endsWith('.png'), JSON.stringify(last && [last.width, last.height, last.name]));
  const text = (s) => got.files[s.image.hash]?.text;
  check('the words of the scan with a text layer are kept as the words read in it', text(snippets[1])?.includes('quick brown fox'), String(text(snippets[1])));
  check('so are those of the page of text', text(snippets[2])?.includes('quick brown fox'), String(text(snippets[2])));
  check('the scan with no words has none: it is read when it is asked', text(snippets[0]) == null, JSON.stringify(text(snippets[0])));
  const source = (s) => got.sources.find((x) => x.id === s.sources[0]);
  check(
    'the source is the file, with the page as its place',
    source(snippets[0])?.sort === 'file' && source(snippets[0])?.name === 'Book.pdf' && source(snippets[0])?.locator === 'i' && source(snippets[2])?.locator === '2',
    JSON.stringify(snippets.map((s) => source(s))),
  );
  await app.screenshot('pdf-to-stack-4-book');

  // ---- 5. Undo ----
  await app.click(await app.find('[data-stack-view]'));
  await app.keys(['Control', 'z']);
  got = await until(() => read(app), (r) => r?.stacks.length === 1, 5000);
  check('one Undo takes the whole stack away', got?.stacks.length === 1 && got.stacks[0].name === 'Plain' && got.snippets.length === 1, JSON.stringify(got?.stacks.map((s) => s.name)));

  // ---- 6. a reference ----
  const entry = await invoke('library_add', {
    draft: { key: 'Athena2020', type: 'book', fields: { title: 'The Owl', year: '2020' }, names: {} },
  });
  await invoke('file_assign', { hash: book.hash, id: entry.id });
  await app.go('#/files');
  await app.waitFor(row(book.hash), 8000);
  await menuOf(book);
  await choose(app, 'Pages to Snippets…');
  await app.waitFor('[data-pdf-pages]', 5000);
  await until(
    () => app.exec(`return document.querySelector('[data-pdf-pages]')?.textContent.includes('All 3 pages')`),
    (x) => x,
  );
  await app.click(await app.find('[data-pages-go]'));
  await app.waitGone('[data-pdf-pages]', 5000);
  await until(
    () => app.exec(`return Array.from(document.querySelectorAll('.toaster .toast')).some((e) => /^A stack of 3 pages/.test(e.textContent.trim()))`),
    (x) => x,
    60000,
  );
  await app.clickText('.toaster .toast button', 'Show');
  got = await until(() => read(app), (r) => r?.stacks.some((s) => s.name === 'Book'), 10000);
  const again = got?.stacks.find((s) => s.name === 'Book');
  const sources = (again?.snippets ?? []).map((id) => got.sources.find((x) => x.id === got.snippets.find((s) => s.id === id)?.sources[0]));
  check(
    'a PDF given to a reference gives the pages the reference as their source, with the page as its place',
    sources.length === 3 && sources.every((s) => s?.sort === 'reference' && s.reference === entry.id) && sources.map((s) => s.locator).join('|') === 'i|1|2',
    JSON.stringify(sources),
  );
  await app.screenshot('pdf-to-stack-5-reference');

  // ---- 6b. the files of Snippets in the list of files (record 0162) ----
  const pageHash = got.snippets.find((s) => s.id === again?.snippets[2])?.image.hash;
  const filesNow = async () => (await invoke('files_list')).files;
  const pageListed = (await filesNow()).find((f) => f.hash === pageHash);
  check('a page of the stack, which Snippets holds alone, is among the files', !!pageListed && pageListed.snippets === 'only', JSON.stringify(pageListed));
  check('at the top, in no folder', !!pageListed && !pageListed.folder);
  await app.go('#/files');
  await app.waitFor(row(pageHash), 8000).catch(() => {});
  check('and shown in the list', await app.exists(row(pageHash)));
  await app.click(await app.find(row(pageHash)));
  await app.waitFor(`.file-pane[data-file="${pageHash}"] [data-used-snippets]`, 5000).catch(() => {});
  check('its pane says Snippets under Used in', (await app.text('.file-pane [data-used]')).includes('Snippets'), await app.text('.file-pane [data-used]'));
  await app.screenshot('pdf-to-stack-6-in-files');
  const filterTo = async (label) => {
    await app.click('[data-files-filter]');
    await app.waitFor('[role="menu"]', 3000);
    await app.clickText('[role="menuitem"]', label);
    await sleep(300);
  };
  await filterTo('Left out');
  check('the filter leaves out what Snippets holds alone', !(await app.exists(row(pageHash))) && (await app.exists(row(book.hash))));
  await filterTo('Only these');
  check('or shows it alone', (await app.exists(row(pageHash))) && !(await app.exists(row(book.hash))));
  await filterTo('Shown');
  // Remove does not take it away: it leaves with its last snippet.
  await app.click(await app.find(row(pageHash)));
  await sleep(200);
  await app.press('Delete');
  const told = await until(
    () => app.exec(`return Array.from(document.querySelectorAll('.toaster .toast')).map((e) => e.textContent.replace(/\\s+/g, ' ').trim())`),
    (all) => all.some((w) => w.startsWith('Snippets holds')),
    5000,
  ).catch(() => []);
  check('Remove on it says Snippets holds it, and it stays', told.some((w) => w.startsWith('Snippets holds')) && (await filesNow()).some((f) => f.hash === pageHash), told.join(' | '));

  // ---- 7. ----
  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error));
  await app.screenshot('pdf-to-stack-failed').catch(() => {});
} finally {
  await app.close().catch(() => {});
  rmSync(desk, { recursive: true, force: true });
  rmSync(dataDir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
