// The ways in that make documents in the Inbox (stage 4 of
// docs/plans/the-inbox-and-surfaces.md; src/lib/home/taking-in.ts,
// src/lib/notebook/into-documents.ts). The script writes a text file, two
// pictures, a file that is neither, a PDF of two pages of text and a folder
// of two notes, and makes a folder Letters at the top of the list and a
// folder From the desk in the Inbox.
//
// 1. the menu of a folder has Add files…; that of the Inbox has Import
//    notes… too, a folder outside it has not;
// 2. Add files… on Letters, the files handed through the page's hook as the
//    system's dialog would hand them (`__glaukopisTakingIn.addFiles`): the
//    text and the picture are a document each in Letters, named by the
//    time they came, with the file as their source; the file that is neither goes to Files and is no
//    document; a message says two documents were made in Letters, and its
//    Show opens the last of them;
// 3. a file dropped from the desktop on the row of From the desk is a
//    document in that folder; one dropped on the list where no folder is,
//    a document in the folder that receives, the Inbox;
// 4. From the desk is made the folder that receives. Words copied in a text
//    and pasted there make no document; pasted while a row of the list has
//    the focus they are a document in From the desk, and the message's Show
//    opens it;
// 5. Pages to the Inbox… on the PDF in Files: one document named as the
//    file, an element for each page, in From the desk; Show opens it;
// 6. Import notes…, the folder handed through the page's hook
//    (`__glaukopisNotes.import`): a folder named as it in the Inbox with a
//    document for each note; Show unfolds it in the list;
// 7. no errors in the page.
//
// Screenshots in e2e/output/inbox-taking-<n>-<what>.png.

import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** Waits, at most `ms`, until `probe` gives what `ok` takes; gives the last it gave. */
async function until(probe, ok, ms = 6000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(150);
    got = await probe();
  }
  return got;
}

/** A picture of rings, as PNG, as notebook-out.mjs draws one. */
function png(width, height) {
  const crcTable = new Int32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c;
  });
  const crc = (buffer) => {
    let c = -1;
    for (const b of buffer) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
  };
  const chunk = (type, data) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([length, body, sum]);
  };
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * 3 + 1);
    for (let x = 0; x < width; x++) {
      const d = Math.hypot(x - width / 2, y - height / 2);
      raw[row + 1 + x * 3] = (150 + 90 * Math.cos(d / 14)) & 0xff;
      raw[row + 2 + x * 3] = (110 + x / 5) & 0xff;
      raw[row + 3 + x * 3] = (90 + y / 3) & 0xff;
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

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


// ---- what is taken in, as it lies on the desk ----
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-inbox-taking-desk-'));
const OWL = 'The owl sees by night.';
const owlPath = join(desk, 'Owl.txt');
writeFileSync(owlPath, `${OWL}\n\nIt hunts alone.\n`);
const ringsPath = join(desk, 'Rings.png');
writeFileSync(ringsPath, png(160, 100));
const oddPath = join(desk, 'Odd.bin');
writeFileSync(oddPath, Buffer.from(Array.from({ length: 600 }, (_, i) => (i * 37 + 11) & 0xff)));
const heronPath = join(desk, 'Heron.txt');
writeFileSync(heronPath, 'The heron stands in the reeds.\n');
const fieldPath = join(desk, 'Field.png');
writeFileSync(fieldPath, png(120, 80));
const WORDS = 'The quick brown fox jumps over the lazy dog while the others look on';
const pagesPath = join(desk, 'Pages.pdf');
writeFileSync(pagesPath, pdfOf([{ points: [144, 192], text: WORDS }, { points: [144, 192], text: WORDS }]));
const birds = join(desk, 'Birds');
mkdirSync(birds);
writeFileSync(join(birds, 'Wren.md'), 'The wren is small and loud.\n');
writeFileSync(join(birds, 'Robin.md'), 'The robin sings in winter.\n');

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-inbox-taking-'));

const LIST = '[data-projects-pane]';
const folderRow = (id) => `${LIST} [data-folder="${id}"]`;

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 900 });
try {
  await app.installErrorHook();
  const invoke = (cmd, args) => app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, cmd, args);
  /** The documents of a folder, by its id, as the core lists them. */
  const documentsIn = async (folder) => (await invoke('project_list')).filter((p) => p.folder === folder).map((p) => ({ id: p.id, name: p.name }));
  const menuItems = async () => {
    await app.waitFor('.menu [role^="menuitem"]', 3000);
    await sleep(150);
    return app.exec(`return Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).map((m) => m.querySelector('.label')?.textContent.trim() ?? m.textContent.trim())`);
  };
  /** The message that says these words, once it is there: its words, and its button. */
  const told = (words, ms = 30000) =>
    until(
      () =>
        app.exec(
          `const t = Array.from(document.querySelectorAll('.toaster .toast')).reverse().find((t) => (t.querySelector('.message')?.textContent ?? t.textContent).includes(arguments[0]));
           return t ? { message: (t.querySelector('.message')?.textContent ?? t.textContent).replace(/\\s+/g, ' ').trim(), action: t.querySelector('.action')?.textContent.trim() ?? '' } : null;`,
          words,
        ),
      (m) => !!m,
      ms,
    );
  /** Presses the button of the message that says these words. */
  const pressIn = async (words) =>
    app.click(
      await app.exec(
        `return Array.from(document.querySelectorAll('.toaster .toast')).reverse().find((t) => (t.querySelector('.message')?.textContent ?? t.textContent).includes(arguments[0]))?.querySelector('.action') ?? null;`,
        words,
      ),
    );
  /** The document the window shows, by its id; none where it shows no document. */
  const showing = async () => {
    const hash = await app.exec('return location.hash');
    return hash.startsWith('#/project/') ? decodeURIComponent(hash.replace(/^#\/project\//, '').split(/[/?]/)[0]) : null;
  };
  /** Files dropped as the window tells of files dropped from the desktop. */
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
  const middleOf = (selector) =>
    app.exec(`const r = document.querySelector(arguments[0]).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 };`, selector);

  await app.waitFor(folderRow('inbox'), 15000);
  await invoke('folder_create', { name: 'Letters', parent: null, id: null });
  await invoke('folder_create', { name: 'From the desk', parent: 'inbox', id: null });
  await app.exec('location.reload();');
  await sleep(1500);
  await app.installErrorHook();
  const folders = await until(() => invoke('folders_list'), (f) => f.length >= 3);
  const letters = folders.find((f) => f.name === 'Letters')?.id;
  const fromDesk = folders.find((f) => f.name === 'From the desk')?.id;
  await app.waitFor(folderRow(letters), 10000);
  await app.waitFor(folderRow(fromDesk), 10000);

  // ---- 1. the menus ----
  await app.rightClick(folderRow(letters));
  let items = await menuItems();
  check('the menu of a folder has Add files…, and no Import notes…', items.includes('Add files…') && !items.includes('Import notes…'), items.join(' | '));
  await app.keys(['Escape']);
  await sleep(200);
  await app.rightClick(folderRow('inbox'));
  items = await menuItems();
  check('the menu of the Inbox has Add files… and Import notes…', items.includes('Add files…') && items.includes('Import notes…'), items.join(' | '));
  await app.screenshot('inbox-taking-1-menu');
  await app.keys(['Escape']);
  await sleep(200);

  // ---- 2. Add files… on a folder ----
  const added = await app.execAsync(`return await window.__glaukopisTakingIn.addFiles(arguments[0], arguments[1]);`, [owlPath, ringsPath, oddPath], letters);
  const inLetters = await until(() => documentsIn(letters), (d) => d.length >= 2);
  check('the text and the picture are a document each in the folder', added.length === 2 && inLetters.length === 2 && added.every((id) => inLetters.some((d) => d.id === id)), JSON.stringify({ added, inLetters }));
  // In whatever order they were made: the one that holds the words, and the other.
  const tops = [];
  for (const id of added) tops.push({ ...(await app.readDocument(id))[0], document: id });
  const owl = tops.find((e) => e.words.includes(OWL));
  const rings = tops.find((e) => e !== owl);
  // A thing that comes without a name of its own is named by the time it came.
  const TIME = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/;
  check('the document of the text file holds its words, and is named by the time it came', !!owl && owl.words.includes('It hunts alone.') && TIME.test(inLetters.find((d) => d.id === owl.document)?.name ?? ''), JSON.stringify([inLetters, tops.map((e) => e.words)]));
  check('with the file as its source, and it came as a file', owl?.sources.length === 1 && owl.sources[0]?.sort === 'file' && owl.sources[0].name === 'Owl.txt' && owl.about?.way === 'file', JSON.stringify([owl?.sources, owl?.about]));
  const files = (await invoke('files_list')).files;
  const ringsFile = files.find((f) => f.hash === rings?.pictures[0]);
  check('the document of the picture shows it, a file of the library', rings?.pictures.length === 1 && ringsFile?.width === 160 && ringsFile?.height === 100, JSON.stringify([rings?.pictures, ringsFile && [ringsFile.name, ringsFile.width, ringsFile.height]]));
  const odd = await until(async () => (await invoke('files_list')).files.find((f) => f.name === 'Odd.bin'), Boolean, 10000);
  check('the file that is neither text nor a picture goes to Files, and is no document', !!odd && (await invoke('project_list')).length === 2, JSON.stringify(odd?.name));
  let said = await told('documents were made in');
  check('a message says two documents were made in Letters, with Show', !!said && /2 documents were made in Letters/.test(said.message) && said.action === 'Show', JSON.stringify(said));
  await sleep(400);
  await app.screenshot('inbox-taking-2-added');
  await pressIn('documents were made in');
  const opened = await until(showing, (id) => id === added[added.length - 1], 8000);
  check('Show opens the last of them', opened === added[added.length - 1], String(opened));
  await app.waitFor('.project', 10000).catch(() => {});
  await app.home();
  await sleep(400);

  // ---- 3. files dropped from the desktop ----
  let at = await middleOf(folderRow(fromDesk));
  await drop([heronPath], at.x, at.y);
  // It is said once the document is written: read then.
  said = await told('is a document in From the desk now');
  const dropped = await until(() => documentsIn(fromDesk), (d) => d.length === 1, 15000);
  const heron = dropped[0] ? (await app.readDocument(dropped[0].id))[0] : null;
  check('a file dropped on the row of a folder is a document in that folder', dropped.length === 1 && heron?.words.includes('The heron stands in the reeds.') && heron.sources[0]?.name === 'Heron.txt', JSON.stringify([dropped, heron?.words, heron?.sources]));
  check('and a message says so, with Show', !!said && said.message.includes(dropped[0]?.name) && /is a document in From the desk now/.test(said.message) && said.action === 'Show', JSON.stringify(said));
  // Where no folder is: under the last row of the list.
  at = await app.exec(
    `const list = document.querySelector('${LIST} .list') ?? document.querySelector('${LIST}');
     const rows = Array.from(list.querySelectorAll('[data-row]'));
     const last = rows[rows.length - 1].getBoundingClientRect();
     const r = list.getBoundingClientRect();
     return { x: r.left + r.width / 2, y: Math.min(last.bottom + 40, r.bottom - 6), under: last.bottom };`,
  );
  check('there is room in the list under its rows', at.y > at.under + 4, JSON.stringify(at));
  await drop([fieldPath], at.x, at.y);
  await told('is a document in Inbox now');
  const inInbox = await until(() => documentsIn('inbox'), (d) => d.length === 1, 15000);
  const field = inInbox[0] ? (await app.readDocument(inInbox[0].id))[0] : null;
  check('a file dropped on the list where no folder is, is a document in the folder that receives', inInbox.length === 1 && field?.pictures.length === 1 && (await documentsIn(fromDesk)).length === 1, JSON.stringify([inInbox, field?.pictures]));
  await sleep(400);
  await app.screenshot('inbox-taking-3-dropped');

  // ---- 4. a paste, where no text takes it ----
  await app.rightClick(folderRow(fromDesk));
  await menuItems();
  await app.clickText('.menu [role^="menuitem"]', 'Receive here');
  const receives = await until(() => app.exec(`return window.__glaukopisTakingIn.receiving()`), (r) => r === fromDesk, 5000);
  check('From the desk is the folder that receives', receives === fromDesk, String(receives));
  await app.go(`#/project/${encodeURIComponent(owl?.document ?? '')}?mode=text`);
  await app.waitFor('.text-view', 10000);
  const paragraph = await until(
    () => app.exec(`return Array.from(document.querySelectorAll('.text-view p')).find((p) => p.textContent.includes(arguments[0])) ?? null`, OWL),
    Boolean,
    8000,
  );
  await app.click(paragraph);
  // The text is the editor's once it is pressed in.
  const writing = await until(() => app.exec(`return !!document.activeElement?.closest('.text-view')?.querySelector('.ProseMirror') && document.activeElement.isContentEditable`), Boolean, 5000);
  check('a press in the text, and it is written in', writing === true);
  await sleep(300);
  await app.keys(['Control', 'a']);
  await app.keys(['Control', 'c']);
  await sleep(400);
  await app.keys(['Control', 'End']);
  await sleep(200);
  const before = (await invoke('project_list')).length;
  await app.keys(['Control', 'v']);
  const twice = await until(() => app.exec(`return (document.querySelector('.text-view')?.textContent ?? '').split(arguments[0]).length - 1`, OWL), (n) => n >= 2, 6000);
  await sleep(800);
  check('words pasted in a text go into the text, and make no document', twice >= 2 && (await invoke('project_list')).length === before, `${twice} times, ${(await invoke('project_list')).length} of ${before}`);
  await app.click(folderRow(letters));
  await sleep(300);
  const focus = await app.exec(`return document.activeElement?.closest('[data-row]')?.dataset.row ?? null`);
  check('a row of the list has the focus', focus === `f:${letters}`, String(focus));
  // The cursor still stands in the text beside the list: the paste is the list's all the same.
  const inText = () => app.exec(`return (document.querySelector('.text-view')?.textContent ?? '').split(arguments[0]).length - 1`, OWL);
  const stood = await inText();
  await app.keys(['Control', 'v']);
  const pasted = (await until(() => documentsIn(fromDesk), (d) => d.length === 2, 15000)).find((d) => d.id !== dropped[0]?.id);
  // It is listed a moment before it is written.
  const pastedHolds = pasted ? await until(() => app.readDocument(pasted.id), (e) => e.some((x) => x.words.trim()), 8000) : [];
  check('pasted while a row of the list has the focus, they are a document in the folder that receives', !!pasted && pastedHolds.map((e) => e.words).join(' ').includes(OWL), JSON.stringify([await documentsIn(fromDesk), pastedHolds.map((e) => e.words)]));
  check('which came as pasted', pastedHolds[0]?.about?.way === 'pasted', JSON.stringify(pastedHolds[0]?.about));
  check('and nothing more went into the text the cursor last stood in', (await inText()) === stood && (await invoke('project_list')).length === before + 1, `${await inText()} of ${stood}`);
  await sleep(400);
  await app.screenshot('inbox-taking-4-pasted');
  await pressIn('is a document in From the desk now');
  check('Show opens the document pasted', (await until(showing, (id) => id === pasted?.id, 8000)) === pasted?.id);
  await app.waitFor('.project', 10000).catch(() => {});

  // ---- 5. the pages of a PDF ----
  const taken = await invoke('files_take_in', { paths: [pagesPath], folder: null, structure: false, ticket: null });
  const pdf = taken.files.find((f) => f.name === 'Pages.pdf');
  await app.go('#/files');
  const fileRow = `[data-file-list] [data-hash="${pdf?.hash}"]`;
  await app.waitFor(fileRow, 8000);
  await app.click(await app.find(fileRow));
  await sleep(200);
  await app.rightClick(await app.find(fileRow));
  items = await menuItems();
  check('the menu of a PDF in Files has Pages to the Inbox…', items.includes('Pages to the Inbox…'), items.join(' | '));
  await app.clickText('.menu [role^="menuitem"]', 'Pages to the Inbox…');
  await app.waitFor('[data-pdf-pages]', 5000);
  await until(() => app.exec(`return document.querySelector('[data-pdf-pages]')?.textContent.replace(/\\s+/g, ' ') ?? ''`), (w) => w.includes('All 2 pages'));
  await sleep(400);
  await app.screenshot('inbox-taking-5-pages');
  await app.click(await app.find('[data-pages-go]'));
  await app.waitGone('[data-pdf-pages]', 5000);
  said = await told('A document of 2 pages is made', 60000);
  check('it says a document of 2 pages is made, with Show', !!said && said.action === 'Show', JSON.stringify(said));
  const book = (await until(() => documentsIn(fromDesk), (d) => d.length === 3, 10000)).find((d) => d.name === 'Pages');
  const pages = book ? (await app.readDocument(book.id)).filter((e) => e.depth === 1) : [];
  check('one document named as the file, in the folder that receives, with an element for each page', !!book && pages.length === 2 && pages.every((e) => e.pictures.length === 1), JSON.stringify([await documentsIn(fromDesk), pages.map((e) => [e.name, e.pictures.length])]));
  await pressIn('A document of 2 pages is made');
  check('Show opens it', (await until(showing, (id) => id === book?.id, 8000)) === book?.id);
  await app.waitFor('.project', 10000).catch(() => {});
  await sleep(600);
  await app.screenshot('inbox-taking-6-pages-shown');

  // ---- 6. the notes of another program ----
  await app.exec(`window.__glaukopisNotes.import(arguments[0]); return null;`, birds);
  await app.waitFor('dialog[open] [data-import-found]', 15000);
  await app.click('[data-import-do]');
  await app.waitGone('[data-import-notes]', 30000);
  said = await told('imported into');
  check('a message says two documents were imported into Birds, with Show', !!said && /2 documents imported into/.test(said.message) && said.message.includes('Birds') && said.action === 'Show', JSON.stringify(said));
  const birdsFolder = (await until(() => invoke('folders_list'), (f) => f.some((x) => x.name === 'Birds'))).find((f) => f.name === 'Birds');
  const imported = birdsFolder ? await until(() => documentsIn(birdsFolder.id), (d) => d.length === 2) : [];
  check('a folder named as theirs in the Inbox holds a document for each note', birdsFolder?.parent === 'inbox' && imported.map((d) => d.name).sort().join('|') === 'Robin|Wren', JSON.stringify([birdsFolder, imported]));
  await pressIn('imported into');
  const under = await until(
    () => app.exec(`return document.querySelectorAll('${LIST} [data-row-kind="project"][data-row-parent="f:' + arguments[0] + '"]').length`, birdsFolder?.id ?? ''),
    (n) => n === 2,
    6000,
  );
  check('Show unfolds the folder in the list', under === 2, String(under));
  await sleep(400);
  await app.screenshot('inbox-taking-7-imported');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.log('FAIL  the run stopped:', error?.message ?? error);
  checks.push({ name: 'the run ran to the end', ok: false });
  await app.screenshot('inbox-taking-stopped').catch(() => {});
  console.log('page errors:', JSON.stringify(await app.pageErrors().catch(() => [])).slice(0, 2000));
} finally {
  await app.close().catch(() => {});
  rmSync(desk, { recursive: true, force: true });
  if (!process.env.GLAUKOPIS_E2E_KEEP) {
    rmSync(dataDir, { recursive: true, force: true });
    rmSync(`${dataDir}-config`, { recursive: true, force: true });
  }
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
