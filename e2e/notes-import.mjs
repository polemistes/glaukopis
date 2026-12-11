// Import notes… in the menu of the Inbox (docs/plans/the-notebook.md, stage 5, and
// docs/plans/the-inbox-and-surfaces.md, stage 4): a folder written by the script, Owls, with
// three Markdown files (Athena.md with lines before its text giving its title, its tags and the
// page it was clipped from; Glaux.md with [[Night]] and #little-owl in its text; Night.md with a
// picture beside it, night.png, a small PNG made by the script) is handed to the window through
// the page's hook (`__glaukopisNotes.import`), as the system's dialog would hand it; the window
// shows what was found before anything is made (Markdown or Obsidian, Owls, three notes, one
// picture or file) and the Inbox is still empty; Import makes a folder named Owls in the Inbox
// with a document for each note, and a message says so, with Show, which unfolds the folder in
// the list at the left and gives it the focus. What a document holds is read by the page's hook
// (`readDocument` of the harness): Athena and Glaux, each of text alone, are documents named as
// their notes that hold their words; Night, of text and a picture, a document named Night with
// an element for its text, its picture and its list to tick, in that order; each came by import,
// from the program the folder was told to be; the document clipped from a page has that page as
// its source; the picture is a file of the library with its size in pixels; the list to tick
// comes as points to tick, ticked as they were; a folder imported once more gets a folder with
// a name of its own; a file named as a section of OneNote that is none is said to be unreadable
// as one; and, where a real section of OneNote is named by GLAUKOPIS_E2E_ONENOTE (none comes
// with the code), its pages are imported into a folder of their own (a program held by a page is
// not started by two presses where it is shown); no errors in the page.
//
// What was tried of Snippets and has no like is taken out: the tags in the column and in the
// filter and the link between two notes (a document shows neither), the dots of what has not
// been looked at, nothing placed on a surface, and one Undo taking the box and all of it away
// (a folder and its documents are deleted from the list).
//
// Screenshots into e2e/output/notes-import-<n>-<what>.png.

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

// ---- the folder of notes, as another program leaves one ----
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-notes-import-desk-'));
const folder = join(desk, 'Owls');
mkdirSync(folder);
const PAGE = 'https://owls.example/athena';
const CLIPPED = 'The owl was the bird of Athena.';
writeFileSync(
  join(folder, 'Athena.md'),
  ['---', "title: Athena's owl", 'tags:', '  - owls', '  - greek', `source: ${PAGE}`, '---', '', CLIPPED, ''].join('\n'),
);
writeFileSync(join(folder, 'Glaux.md'), 'Glaux is the little owl. See [[Night]].\n\n#little-owl\n');
writeFileSync(join(folder, 'Night.md'), 'An owl at night.\n\n![](night.png)\n\n- [ ] Feed the owl\n- [x] Clean the cage\n');
writeFileSync(join(folder, 'night.png'), png(160, 100));

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-notes-import-'));

// ---- what the script reads of the page ----
const LIST = '[data-projects-pane]';
/** The folders of the Inbox, as the core lists them: id, name, and the folder each is in. */
const foldersIn = async (app) =>
  (await app.execAsync(`return await window.__TAURI_INTERNALS__.invoke('folders_list');`))
    .filter((f) => f.id !== 'inbox' && f.parent === 'inbox')
    .map((f) => ({ id: f.id, name: f.name }));
/** What the items of the menu that is open say. */
const menuItems = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((m) => m.querySelector('.label')?.textContent.trim() ?? m.textContent.trim())`);
/** Hands a folder or a file to the window of the import, as the system's dialog would. */
const hand = (app, path) => app.exec(`window.__glaukopisNotes.import(arguments[0]); return null;`, path);
/** The message that the notes were imported: its words and the label of its button. */
const told = (app, words = '') =>
  until(
    () =>
      app.exec(
        `const t = Array.from(document.querySelectorAll('.toast')).reverse().find((t) => /imported into/.test(t.querySelector('.message')?.textContent ?? '') && t.querySelector('.message').textContent.includes(arguments[0]));
         return t ? { message: t.querySelector('.message').textContent.trim(), detail: t.querySelector('.detail')?.textContent.trim() ?? '', action: t.querySelector('.action')?.textContent.trim() ?? '' } : null;`,
        words,
      ),
    (m) => !!m,
    20000,
  );
/** The rows of the documents that stand under a folder in the list, as they are drawn: their names. */
const rowsUnder = (app, folder) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${LIST} [data-row-kind="project"][data-row-parent="f:' + arguments[0] + '"]')).map((r) => r.querySelector('.name')?.textContent.trim() ?? r.textContent.trim())`,
    folder,
  );

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.waitFor(`${LIST} [data-folder="inbox"]`, 15000);

  // ---- the menu of the Inbox ----
  await app.rightClick(`${LIST} [data-folder="inbox"]`);
  await app.waitFor('.menu [role="menuitem"]', 3000);
  const offered = await menuItems(app);
  check('the menu of the Inbox has Import notes…, and Add files…', offered.includes('Import notes…') && offered.includes('Add files…'), offered.join(' | '));
  await sleep(300);
  await app.screenshot('notes-import-0-menu');
  await app.clickText('.menu [role="menuitem"]', 'Import notes…');
  await app.waitFor('dialog[open] [data-import-notes]', 5000);
  check('the window asks for a folder or a file', (await app.exists('[data-import-folder]')) && (await app.exists('[data-import-file]')));
  check('with nothing found yet, and nothing to import', !(await app.exists('[data-import-found]')) && (await app.exec(`return document.querySelector('[data-import-do]')?.disabled ?? null`)) === true);
  await app.clickText('dialog[open] footer button', 'Cancel');
  await app.waitGone('[data-import-notes]', 5000);

  // ---- the folder handed to the window, as the system's dialog would ----
  await hand(app, folder);
  await app.waitFor('dialog[open] [data-import-notes]', 5000);
  await app.waitFor('[data-import-found]', 15000);
  const found = await app.exec(
    `const f = document.querySelector('[data-import-found]');
     return { kind: f.dataset.kind, notes: f.dataset.notes, words: f.textContent.replace(/\\s+/g, ' ').trim() };`,
  );
  check('what was found is Markdown, or Obsidian', ['markdown', 'obsidian'].includes(found.kind), found.kind);
  check('named after the folder, with three notes', found.notes === '3' && /Owls/.test(found.words) && /3 notes/.test(found.words), found.words);
  check('and the picture beside them', /one picture or file|1 picture/.test(found.words), found.words);
  check('nothing is made before Import', (await app.inInbox()).length === 0 && (await foldersIn(app)).length === 0);
  // The window rises into place: the picture is taken when it stands.
  await sleep(600);
  await app.screenshot('notes-import-1-found');

  // ---- Import ----
  await app.click('[data-import-do]');
  await app.waitGone('[data-import-notes]', 30000);
  const message = await told(app);
  check(
    'a message says three documents were imported into Owls, with Show',
    !!message && /3 documents imported into/.test(message.message) && /Owls/.test(message.message) && message.action === 'Show',
    JSON.stringify(message),
  );
  check('nothing is said to have been left unread', !!message && !message.detail, message?.detail);
  const owls = (await until(() => foldersIn(app), (f) => f.some((x) => x.name === 'Owls'))).find((f) => f.name === 'Owls');
  const documents = (await until(() => app.inInbox(), (d) => d.length >= 3)).filter((d) => d.folder === owls?.id);
  check(
    'a folder named Owls in the Inbox holds a document for each note: Athena, Glaux and Night',
    !!owls && documents.length === 3 && ["Athena's owl", 'Glaux', 'Night'].every((name) => documents.some((d) => d.name === name)),
    JSON.stringify({ folders: await foldersIn(app), documents: await app.inInbox() }),
  );
  const holds = async (name) => {
    const d = documents.find((x) => x.name === name);
    return d ? await app.readDocument(d.id) : [];
  };
  const athena = await holds("Athena's owl");
  const glaux = await holds('Glaux');
  const night = await holds('Night');
  check(
    'Athena and Glaux are documents of their words alone',
    athena.length === 1 && athena[0].words.includes(CLIPPED) && glaux.length === 1 && glaux[0].words.includes('Glaux is the little owl') && !athena[0].pictures.length,
    JSON.stringify([athena.map((e) => e.words), glaux.map((e) => e.words)]),
  );
  const nightParts = night.filter((e) => e.depth === 1);
  check(
    'Night is a document with an element for its text, its picture and its list to tick, in that order',
    night.length === 4 && JSON.stringify(nightParts.map((e) => e.pictures.length)) === '[0,1,0]' && nightParts[0].words.includes('An owl at night') && nightParts[2].words.includes('Feed the owl'),
    JSON.stringify(night.map((e) => [e.depth, e.name, e.words, e.pictures.length])),
  );
  check(
    'the picture is known with its size in pixels',
    nightParts[1]?.about?.pixels?.width === 160 && nightParts[1]?.about?.pixels?.height === 100,
    JSON.stringify(nightParts[1]?.about),
  );
  const files = (await app.execAsync(`return await window.__TAURI_INTERNALS__.invoke('files_list');`)).files;
  const picture = files.find((f) => f.hash === nightParts[1]?.pictures[0]);
  check('and is a file of the library, 160 by 100', picture?.width === 160 && picture?.height === 100, JSON.stringify(picture && [picture.name, picture.width, picture.height]));
  check(
    'each came by import, from the program the folder was told to be',
    [athena[0], glaux[0], ...nightParts].every((e) => e?.about?.way === 'import' && ['Markdown', 'Obsidian'].includes(e.about.program)),
    JSON.stringify([athena[0]?.about, glaux[0]?.about, ...nightParts.map((e) => e.about)]),
  );
  check(
    'the document clipped from a page has the page as its source; the other has none',
    athena[0]?.sources.length === 1 && athena[0].sources[0]?.sort === 'web' && athena[0].sources[0]?.url === PAGE && glaux[0]?.sources.length === 0,
    JSON.stringify([athena[0]?.sources, glaux[0]?.sources]),
  );
  await app.screenshot('notes-import-2-imported');

  // ---- Show: the folder unfolded in the list, with the focus ----
  const show = await app.exec(
    `const t = Array.from(document.querySelectorAll('.toast')).find((t) => /imported into/.test(t.querySelector('.message')?.textContent ?? ''));
     return t?.querySelector('.action') ?? null;`,
  );
  await app.click(show);
  const rows = await until(() => rowsUnder(app, owls?.id ?? ''), (r) => r.length === 3, 6000);
  check('Show unfolds the folder in the list: its three documents stand under it', rows.length === 3 && rows.some((r) => r.includes("Athena's owl")) && rows.some((r) => r.includes('Glaux')) && rows.some((r) => r.includes('Night')), rows.join(' | '));
  const focused = await until(
    () => app.exec(`return document.activeElement?.closest('[data-row]')?.dataset.row ?? null`),
    (r) => r === `f:${owls?.id}`,
    3000,
  );
  check('and the folder has the focus', focused === `f:${owls?.id}`, String(focused));
  await sleep(300);
  await app.screenshot('notes-import-3-shown');

  // ---- the document of the note with the picture, read as text ----
  const nightId = documents.find((d) => d.name === 'Night')?.id ?? '';
  await app.go(`#/project/${encodeURIComponent(nightId)}?mode=text`);
  await app.waitFor('.text-view', 10000);
  const ticks = await until(
    () => app.exec(`return Array.from(document.querySelectorAll('.text-view p[data-kind="todo"]')).map((p) => p.hasAttribute('data-done'))`),
    (t) => t.length === 2,
    8000,
  );
  check('its list to tick comes as points to tick, ticked as they were', JSON.stringify(ticks) === '[false,true]', JSON.stringify(ticks));
  const drawn = await until(
    () => app.exec(`return Array.from(document.querySelectorAll('.text-view img')).filter((i) => i.complete && i.naturalWidth > 0).length`),
    (n) => n >= 1,
    8000,
  );
  check('and its picture is drawn', drawn >= 1, String(drawn));
  await sleep(400);
  await app.screenshot('notes-import-4-picture');

  // ---- the document clipped from a page ----
  const athenaId = documents.find((d) => d.name === "Athena's owl")?.id ?? '';
  await app.go(`#/project/${encodeURIComponent(athenaId)}?mode=text`);
  await app.waitFor('.text-view', 10000);
  const read = await until(() => app.exec(`return document.querySelector('.text-view')?.textContent ?? ''`), (w) => w.includes(CLIPPED), 8000);
  check('the document clipped from a page shows its words', read.includes(CLIPPED), read.slice(0, 200));
  check('no word of it is marked as taken in', !(await app.exists('.text-view span.taken[data-passage]')));
  await sleep(300);
  await app.screenshot('notes-import-5-clipped');

  // ---- the same folder once more: a folder with a name of its own ----
  await hand(app, folder);
  await app.waitFor('dialog[open] [data-import-found]', 15000);
  await app.click('[data-import-do]');
  await app.waitGone('[data-import-notes]', 30000);
  const folders = await until(() => foldersIn(app), (f) => f.length === 2);
  const other = folders.find((f) => f.id !== owls?.id);
  const second = await told(app, other?.name ?? 'no other folder');
  check(
    'the same folder imported once more gets a folder of its own, with another name, and the message says that name',
    folders.length === 2 && !!other && other.name !== 'Owls' && /Owls/.test(other.name) && !!second && second.message.includes(other.name),
    JSON.stringify({ folders, second }),
  );
  const all = await until(() => app.inInbox(), (d) => d.length === 6);
  check('with three documents more', all.length === 6 && all.filter((d) => d.folder === other?.id).length === 3, JSON.stringify(all.map((d) => [d.name, d.folder])));
  await app.screenshot('notes-import-6-again');

  // ---- what is named as a section of OneNote and is none: said in the window, nothing to import ----
  const broken = join(desk, 'Broken.one');
  writeFileSync(broken, Buffer.from([0xe4, 0x52, 0x5c, 0x7b, 0x8c, 0xd8, 0xa7, 0x4d]));
  await hand(app, broken);
  await app.waitFor('dialog[open] [data-import-error]', 30000);
  const refused = await app.exec(
    `return {
       said: document.querySelector('[data-import-error]')?.textContent.replace(/\\s+/g, ' ').trim() ?? '',
       found: !!document.querySelector('[data-import-found]'),
       disabled: document.querySelector('[data-import-do]')?.disabled ?? null,
     };`,
  );
  check(
    'a file that is no section of OneNote is said to be unreadable as one, with nothing to import',
    /Broken\.one/.test(refused.said) && /OneNote/.test(refused.said) && !refused.found && refused.disabled === true,
    JSON.stringify(refused),
  );
  await sleep(600);
  await app.screenshot('notes-import-7-no-onenote');
  await app.clickText('dialog[open] footer button', 'Cancel');
  await app.waitGone('[data-import-notes]', 5000);
  check('and no folder is made for it', (await foldersIn(app)).length === 2);

  // ---- a section of OneNote's own, where one is at hand (GLAUKOPIS_E2E_ONENOTE): none comes with the code ----
  const section = process.env.GLAUKOPIS_E2E_ONENOTE;
  if (section) {
    await hand(app, section);
    await app.waitFor('dialog[open] [data-import-found]', 60000);
    const one = await app.exec(
      `const f = document.querySelector('[data-import-found]');
       return { kind: f.dataset.kind, notes: Number(f.dataset.notes), words: f.textContent.replace(/\\s+/g, ' ').trim() };`,
    );
    check('a section of OneNote is told to be one, with its pages counted', one.kind === 'onenote' && one.notes > 0, JSON.stringify(one));
    await sleep(600);
    await app.screenshot('notes-import-8-onenote');
    await app.click('[data-import-do]');
    await app.waitGone('[data-import-notes]', 120000);
    const said = await told(app);
    check('its pages are imported as documents, with nothing left unread', !!said && /imported into/.test(said.message) && !said.detail, JSON.stringify(said));
    const third = (await until(() => foldersIn(app), (f) => f.length === 3)).find((f) => f.id !== owls?.id && f.id !== other?.id);
    const pages = (await app.inInbox()).filter((d) => d.folder === third?.id);
    check('into a folder of their own, a document for each page', !!third && pages.length === one.notes, `${pages.length} of ${one.notes}`);
    // A file of a page that is a program or a script is kept in the document, and two presses do not start it.
    let program = null;
    for (const d of pages) {
      await app.go(`#/project/${encodeURIComponent(d.id)}?mode=text`);
      await app.waitFor('.text-view', 10000);
      await sleep(500);
      const names = await app.exec(`return Array.from(document.querySelectorAll('.text-view .held-file')).map((f) => f.textContent.trim())`);
      program = names.find((name) => /\.(bat|cmd|exe|vbs|vbe|js|wsf|hta|ps1|lnk)\b/i.test(name)) ?? null;
      if (program) break;
    }
    await app.screenshot('notes-import-9-onenote-page');
    if (program) {
      const held = await app.exec(
        // The file's own chip, not the line it stands in.
        `return Array.from(document.querySelectorAll('.text-view .held-file .held')).find((f) => f.textContent.includes(arguments[0])) ?? null;`,
        program,
      );
      await app.doubleClick(held);
      const refusal = await until(
        () =>
          app.exec(
            `const t = Array.from(document.querySelectorAll('.toast')).find((t) => /could not be opened/.test(t.querySelector('.message')?.textContent ?? ''));
             return t ? (t.querySelector('.detail')?.textContent.trim() ?? '') : null;`,
          ),
        (d) => d !== null,
        8000,
      );
      check('a program held by a page is not started by two presses, and that is said', !!refusal && /program or a script/.test(refusal), String(refusal));
      // The message rises into place: the picture is taken when it stands.
      await sleep(700);
      await app.screenshot('notes-import-10-not-started');
    }
  } else console.log('      (no section of OneNote is named by GLAUKOPIS_E2E_ONENOTE: its import is not tried)');

  // The refusal to start a program is said in the page's log too: it is what was to happen.
  const errors = (await app.pageErrors()).filter((e) => !/is a program or a script/.test(e));
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.log('FAIL  the run stopped:', error?.message ?? error);
  checks.push({ name: 'the run ran to the end', ok: false });
  await app.screenshot('notes-import-stopped').catch(() => {});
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
