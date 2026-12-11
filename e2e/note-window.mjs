// A thing written in the window Quick document (record 0109; the Inbox,
// docs/plans/the-inbox-and-surfaces.md, stage 4): the program is launched
// with --snippet in a data folder of the run, with the application not
// running. The window opens with its title, the row over the field (the one
// row of every text, record 0163: the menus of kinds, Bold and Italic, the
// menu of marks, the highlighter, undo and redo, Insert, and at its end Add
// a file, Clear and To the Inbox, in one line in a window of 500 by 320; no
// spelling and no breaks, which write the settings), an
// empty Name, and To the Inbox pressed by nothing while it is empty; a name
// is written, and Enter goes to the text; a list is typed with
// "- ", a word made bold by Ctrl+B and one italic by the button Italic, Rich text put in from Insert, a picture and a file added through the
// hook of the system's dialog, and Ctrl+S sends it: the window is gone, the
// process ended, and a thing lies in the inbox of that folder with its text
// and both files beside it. Opened again, words written and the window
// closed by its × are kept, and are there when it is opened once more;
// emptied, Escape closes it and nothing is kept. The application started in
// the same folder then makes a document of it in the Inbox, named as the
// window named it, with an element for its text and one for its picture, in
// that order (read by the hook `__glaukopisTakingIn.read`): Show opens the
// document, whose text has the list, the bold word and the box of rich
// text; neither element has a source, and both came by the window; the
// file, which is neither text nor image, is put in Files, said in a
// message; while the application runs, a thing sent from another such
// window is a document in the Inbox within a few seconds. With the settings
// in Norwegian the window's words are Norwegian.
// No errors in the pages. Screenshots in e2e/output/note-window-<n>-<what>.png.

import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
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

// The picture of one dot, as notebook.mjs has it.
const DOT = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
  0x89, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0xf8, 0xcf, 0xc0, 0xf0,
  0x1f, 0x00, 0x05, 0x00, 0x01, 0xff, 0x89, 0x99, 0x3d, 0x1d, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45,
  0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
]);

const FIELD = '[data-note-window-field] .ProseMirror';
const SEND = '[data-note-window-send]';
const WINDOW = { args: ['--snippet'], width: 500, height: 320 };

/** The window Quick document, launched in `dataDir` as the system would start glaukopis --snippet. */
async function noteWindow(dataDir, more = {}) {
  const win = await App.launch({ dataDir, keepData: true, ...WINDOW, ...more });
  await win.installErrorHook();
  await win.waitFor('.note-window', 10000);
  await win.waitFor(FIELD, 5000);
  await sleep(500);
  return win;
}

/** Whether the program the driver started has ended, within `ms`: the window is gone with it. */
async function ended(win, ms = 10000) {
  const pids = win.appPids();
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const alive = pids.some((pid) => {
      try {
        return !/\) Z /.test(readFileSync(`/proc/${pid}/stat`, 'utf8'));
      } catch {
        return false;
      }
    });
    if (pids.length ? !alive : await win.exec('return 1').then(() => false, () => true)) return true;
    await sleep(150);
  }
  return false;
}

/** The things in the inbox of a data folder, each with what its item.json says and the files beside it. */
function inboxOf(dataDir) {
  const dir = join(dataDir, 'notebook', 'inbox');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => !name.startsWith('.'))
    .map((id) => {
      const item = JSON.parse(readFileSync(join(dir, id, 'item.json'), 'utf8'));
      const files = existsSync(join(dir, id, 'files')) ? readdirSync(join(dir, id, 'files')) : [];
      return { id, item, files };
    });
}

/** What was written and not sent that is kept in a data folder: the words of each. */
function unsentOf(dataDir) {
  const dir = join(dataDir, 'notebook', 'unsent-notes');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => !name.endsWith('.in-use') && existsSync(join(dir, name, 'note.json')))
    .map((name) => JSON.parse(readFileSync(join(dir, name, 'note.json'), 'utf8')).words);
}

const inInbox = (app) => app.inInbox();
const readDocument = (app, id) => app.readDocument(id);

const fieldText = (win) => win.exec(`return document.querySelector('${FIELD}')?.innerText ?? ''`);
const sendDisabled = (win) => win.exec(`return document.querySelector('${SEND}')?.disabled ?? null`);

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-note-window-'));
const norwegian = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-note-window-nb-'));
const things = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-note-window-files-'));
const picturePath = join(things, 'dot.png');
const letterPath = join(things, 'letter.pdf');
writeFileSync(picturePath, DOT);
writeFileSync(letterPath, '%PDF-1.4\n% A letter, as far as a name goes.\n');

let win = null;
let app = null;
try {
  // ---- The window, with the application not running ----
  win = await noteWindow(dataDir);
  check('the window is the window of a note, and nothing else', (await win.exists('.note-window')) && !(await win.exists('.projects-pane, .start, [data-notes]')));
  check('its title is Quick document', (await win.exec('return document.title')) === 'Quick document', await win.exec('return document.title'));
  check(
    'the row of buttons stands over the field',
    await win.exec(`const row = document.querySelector('.note-window .tools').getBoundingClientRect(); const field = document.querySelector('[data-note-window-field]').getBoundingClientRect(); return row.top < 4 && row.bottom <= field.top + 1`),
  );
  check('the field has the cursor', await win.exec(`return document.activeElement?.closest('[data-note-window-field]') != null`));
  check('the placeholder says to write a quick document', (await win.exec(`return document.querySelector('${FIELD} [data-placeholder]')?.getAttribute('data-placeholder') ?? ''`)) === 'Write a quick document');
  check('To the Inbox is there, and pressed by nothing while the note is empty', (await win.text(SEND)).includes('To the Inbox') && (await sendDisabled(win)) === true);
  const ROW = '[data-note-window-tools] [role="toolbar"]';
  check(
    'the row is the one row of the texts: the menus of kinds, Bold, Italic, the menu of marks, the highlighter, undo, Insert, and Add a file',
    await win.exec(
      `const row = document.querySelector('${ROW}');
       return ['[data-paragraph-kind]', '[data-words-kind]', '[data-mark="strong"]', '[data-mark="em"]', '[data-marks]', '[data-highlight]', '[data-note-window-undo]', '[data-insert]', '[data-note-window-add]', '[data-note-window-send]'].every((s) => row?.querySelector(s))`,
    ),
  );
  check('with nothing that writes the settings: no spelling, no breaks', !(await win.exists(`${ROW} [data-whitespace]`)));
  check(
    'in one line in the window',
    await win.exec(`const row = document.querySelector('${ROW}').getBoundingClientRect(); return row.height < 40 && row.right <= innerWidth + 1`),
  );
  check(
    'a Name over the text, empty',
    (await win.exec(`const n = document.querySelector('[data-note-window-name]'); return n ? n.value + '|' + n.placeholder : null`)) === '|Name',
  );
  await win.screenshot('note-window-1-empty');

  // A name, written in its field; Enter goes on to the text.
  await win.click('[data-note-window-name]');
  await win.keys('A walk by the sea');
  check('a name alone is nothing to send', (await sendDisabled(win)) === true);
  await win.keys(['Enter']);
  await sleep(200);
  check('Enter in the name goes to the text', await win.exec(`return document.activeElement?.closest('[data-note-window-field]') != null`));

  // A list, typed with "- ", and a bold word made by its key.
  await win.keys('- First point');
  await win.keys(['Enter']);
  await win.keys('Second point');
  await win.keys(['Enter']);
  await win.keys(['Enter']);
  await win.keys('A ');
  await win.keys(['Control', 'b']);
  await win.keys('bold');
  await win.keys(['Control', 'b']);
  await win.keys(' word');
  await sleep(300);
  // The words of each paragraph, without what the editor shows beside them: the name of a kind where a run of it begins.
  const kinds = await win.exec(
    `return Array.from(document.querySelectorAll('${FIELD} > p')).map((p) => {
       const words = p.cloneNode(true);
       for (const shown of words.querySelectorAll('[contenteditable="false"]')) shown.remove();
       return [p.dataset.kind ?? 'text', words.textContent];
     })`,
  );
  check(
    'the list is a list, typed with "- ", and the line after it text',
    JSON.stringify(kinds.slice(0, 3)) === JSON.stringify([['item', 'First point'], ['item', 'Second point'], ['text', 'A bold word']]),
    JSON.stringify(kinds),
  );
  check('the word is bold by Ctrl+B', (await win.exec(`return document.querySelector('${FIELD} strong')?.textContent ?? ''`)) === 'bold');
  check('To the Inbox can be pressed now', (await sendDisabled(win)) === false);
  // A word made italic by the button Italic of the row, a press (the addendum of 2026-12-01 to record 0163); then the cursor back at the end.
  await win.exec(
    `const walk = document.createTreeWalker(document.querySelector('${FIELD}'), NodeFilter.SHOW_TEXT);
     let n = walk.nextNode(); while (n && !n.data.includes('First')) n = walk.nextNode();
     const at = n.data.indexOf('First');
     const r = document.createRange(); r.setStart(n, at); r.setEnd(n, at + 5);
     const s = getSelection(); s.removeAllRanges(); s.addRange(r);`,
  );
  await sleep(250);
  await win.click(`${ROW} [data-mark="em"]`);
  await sleep(250);
  check('Italic in the row makes the words selected italic at one press', (await win.exec(`return document.querySelector('${FIELD} em')?.textContent ?? ''`)) === 'First');
  check('and shows that they are', await win.exec(`return document.querySelector('${ROW} [data-mark="em"]').classList.contains('on')`));
  await win.exec(
    `const p = Array.from(document.querySelectorAll('${FIELD} > p')).find((p) => p.textContent.includes('A bold word'));
     const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
     let n = null; for (let t = walk.nextNode(); t; t = walk.nextNode()) if (t.data.includes('word')) n = t;
     const r = document.createRange(); r.setStart(n, n.data.indexOf('word') + 4); r.collapse(true);
     const s = getSelection(); s.removeAllRanges(); s.addRange(r);`,
  );
  await sleep(250);

  // A box of rich text (record 0112), from Insert in the row: written in, and left by Enter in an empty line at its end.
  await win.keys(['Enter']);
  await win.click(`${ROW} [data-insert]`);
  await win.waitFor('.menu', 3000).catch(() => {});
  const inserts = await win.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((e) => e.textContent.trim())`);
  check(
    'Insert offers what a text of the window holds, and no citation, table or formula',
    inserts.some((i) => i.startsWith('Rich text')) && !inserts.some((i) => /^(Citation|Table|Formula|Equation)/.test(i)),
    inserts.join(' | '),
  );
  await win.clickText('.menu [role="menuitem"]', 'Rich text');
  await win.waitFor(`${FIELD} .rich`, 5000).catch(() => {});
  await win.keys('In a box');
  await win.keys(['Enter']);
  await win.keys(['Enter']);
  check(
    'Rich text from Insert puts a box into the note',
    (await win.exec(`return document.querySelector('${FIELD} .rich .rich-body')?.textContent ?? ''`)).includes('In a box') &&
      (await win.exec(`return document.querySelector('${FIELD} .rich .rich-head')?.textContent.trim() ?? ''`)) === 'Rich text',
  );
  check('Enter in an empty line at its end leaves the box', await win.exec(`return document.getSelection()?.anchorNode?.parentElement?.closest('.rich') == null`));

  // The highlight (record 0116), from its button in the row; and the menus of a sheet of rich text, which open in this window too.
  await win.exec(
    `const p = Array.from(document.querySelectorAll('${FIELD} p')).find((p) => p.textContent.includes('A bold word'));
     const n = Array.from(p.childNodes).find((c) => c.nodeType === 3 && c.data.includes('word'));
     const at = n.data.indexOf('word');
     const r = document.createRange(); r.setStart(n, at); r.setEnd(n, at + 4);
     const s = getSelection(); s.removeAllRanges(); s.addRange(r);`,
  );
  await sleep(250);
  await win.click(`${ROW} [data-highlight]`);
  await win.waitFor('.menu', 3000).catch(() => {});
  const highlights = await win.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((e) => e.textContent.trim())`);
  check('the row has the highlighter, which opens its colours', highlights[0] === 'None' && highlights.includes('Yellow') && highlights.at(-1) === 'Another…', highlights.join(' | '));
  await win.clickText('.menu [role="menuitem"]', 'Green');
  await sleep(300);
  check('a colour chosen there stands behind the words selected', (await win.exec(`const m = document.querySelector('${FIELD} mark[data-ground]'); return m ? m.textContent + ' ' + m.dataset.ground : ''`)) === 'word #b7eb8f');
  await win.exec(`const b = document.querySelector('${FIELD} .rich .rich-body p'); const s = getSelection(); s.selectAllChildren(b);`);
  await sleep(300);
  await win.click(`${FIELD} .rich [data-rich-menu]`);
  await win.waitFor('.menu', 3000).catch(() => {});
  const ofSheet = await win.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((e) => e.textContent.trim())`);
  check('the menu of a sheet of rich text opens in this window', ofSheet.includes('Select') && ofSheet.includes('Make it ordinary text') && ofSheet.includes('Delete'), ofSheet.join(' | '));
  await win.keys(['Escape']);
  await sleep(200);
  // The highlighter of the sheet: in the row of its head, or folded into More tools where the window is narrow.
  await win.exec(`const b = document.querySelector('${FIELD} .rich .rich-body p'); const s = getSelection(); s.selectAllChildren(b);`);
  await sleep(300);
  if (await win.exists(`${FIELD} .rich [data-rich-ground]`)) await win.click(`${FIELD} .rich [data-rich-ground]`);
  else {
    await win.click(`${FIELD} .rich [data-rich-folded]`);
    await win.waitFor('.menu', 3000).catch(() => {});
    await win.clickText('.menu [role="menuitem"]', 'Highlight');
  }
  await sleep(250);
  await win.clickText('.menu [role="menuitem"]', 'Yellow');
  await sleep(300);
  check('and the highlighter of the sheet sets the ground of its words', (await win.exec(`const m = document.querySelector('${FIELD} .rich mark[data-ground]'); return m ? m.textContent + ' ' + m.dataset.ground : ''`)) === 'In a box #ffe066');

  // Clear: everything is taken away in one step, and undo brings it back.
  // What is written, paragraph by paragraph, without the tools in the head of a sheet.
  const writtenNow = () => win.exec(`return Array.from(document.querySelectorAll('${FIELD} p')).map((p) => p.textContent.replace(/\u200b/g, '')).join(' | ')`);
  const beforeClear = await writtenNow();
  await win.click('[data-note-window-clear]');
  await sleep(300);
  const nameNow = () => win.exec(`return document.querySelector('[data-note-window-name]').value`);
  check(
    'Clear takes everything away, the name too, and nothing is left to send',
    (await writtenNow()) === '' && (await nameNow()) === '' && (await sendDisabled(win)) === true && (await win.exec(`return document.querySelector('[data-note-window-clear]').disabled`)) === true,
  );
  await win.keys(['Control', 'z']);
  await sleep(400);
  check('and undo brings it back', (await writtenNow()) === beforeClear && beforeClear.includes('In a box') && (await sendDisabled(win)) === false, `${beforeClear} / ${await writtenNow()}`);
  check('the name with it', (await nameNow()) === 'A walk by the sea', await nameNow());
  check('with what was set just before it: the highlights are both there', (await win.exec(`return Array.from(document.querySelectorAll('${FIELD} mark[data-ground]')).map((m) => m.dataset.ground).join(' ')`)) === '#b7eb8f #ffe066');
  // The cursor after the sheet again, for what follows.
  await win.exec(`const all = document.querySelectorAll('${FIELD} > p'); const s = getSelection(); s.selectAllChildren(all[all.length - 1]); s.collapseToEnd();`);
  await sleep(200);

  // A picture and a file, by the hook of the system's dialog.
  await win.execAsync(`await window.__glaukopisNoteWindow.add(arguments[0]); return null;`, [picturePath, letterPath]);
  await win.waitFor(`${FIELD} .figure img[src]`, 5000).catch(() => {});
  check('the picture stands in the note as a picture', await win.exists(`${FIELD} .figure img[src]`));
  check('the file stands in the note by its name', (await win.exec(`return document.querySelector('${FIELD} .held-file')?.textContent ?? ''`)).includes('letter.pdf'));
  // What a tool shows under the pointer is shown only where a pointer can be
  // over a thing without pressing it (a finger cannot, and left a tool
  // looking on): a computer has such a pointer, and the row is one row there.
  check('a computer has a pointer that can be over a thing', await win.exec(`return matchMedia('(hover: hover)').matches && !matchMedia('(pointer: coarse)').matches`));
  let errors = await win.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' | '));
  await win.screenshot('note-window-2-written');

  // The window ends itself at these keys, and the driver's session with it: the command may never be answered.
  await win.keys(['Control', 's']).catch(() => {});
  check('Ctrl+S sends it, and the window is gone with its program', await ended(win));
  await win.close().catch(() => {});
  win = null;
  const sent = inboxOf(dataDir);
  check('a note lies in the inbox of the data folder', sent.length === 1 && sent[0].item.kind === 'note', JSON.stringify(sent.map((s) => s.item.kind)));
  check('with its words, and its text as the body schema writes it', sent[0]?.item.text.includes('First point') && JSON.stringify(sent[0]?.item.doc ?? {}).includes('"strong"'));
  check('and the name written over it as its title', sent[0]?.item.title === 'A walk by the sea', sent[0]?.item.title);
  check('and both files beside it', sent[0]?.files.length === 2 && sent[0]?.item.files.length === 2, JSON.stringify(sent[0]?.item.files ?? []));
  check('nothing is kept of what was sent', unsentOf(dataDir).length === 0, JSON.stringify(unsentOf(dataDir)));

  // ---- Written, closed by its ×, and opened again ----
  win = await noteWindow(dataDir);
  await win.keys('Kept for later');
  await sleep(900);
  await win.exec(`window.__TAURI_INTERNALS__.invoke('plugin:window|close', { label: 'note' }).catch(() => {}); return null;`).catch(() => {});
  check('closed by its ×, the window goes', await ended(win));
  await win.close().catch(() => {});
  win = null;
  check('what was written is kept in the notebook’s folder', JSON.stringify(unsentOf(dataDir)) === JSON.stringify(['Kept for later']), JSON.stringify(unsentOf(dataDir)));
  win = await noteWindow(dataDir);
  check('and is there when the window is opened again', (await until(() => fieldText(win), (t) => t.includes('Kept for later'))).includes('Kept for later'), await fieldText(win));
  await win.screenshot('note-window-3-kept');
  await win.keys(['Escape']);
  await sleep(300);
  check('Escape does nothing where something is written', await win.exists('.note-window').catch(() => false));
  // Emptied: nothing to keep, and Escape closes.
  await win.keys(['Control', 'a']);
  await win.keys(['Backspace']);
  await sleep(900);
  errors = await win.pageErrors();
  check('no errors in the window opened again', errors.length === 0, errors.join(' | '));
  await win.keys(['Escape']).catch(() => {});
  check('emptied, Escape closes it', await ended(win));
  await win.close().catch(() => {});
  win = null;
  check('and nothing is kept', unsentOf(dataDir).length === 0, JSON.stringify(unsentOf(dataDir)));
  check('the inbox still holds the one note', inboxOf(dataDir).length === 1);

  // ---- The application, started in the same folder ----
  app = await App.launch({ dataDir, keepData: true, width: 1360, height: 880 });
  await app.installErrorHook();
  await app.waitFor('#app > *', 15000);
  await app.waitForText('.toaster .toast', 'Added to the Inbox', 15000);
  check('the application says a thing was added to the Inbox, with Show', /Added to the Inbox.*Show/.test(await app.exec(`return Array.from(document.querySelectorAll('.toaster .toast')).map((t) => t.textContent.replace(/\\s+/g, ' ')).join(' | ')`)));
  const putInFiles = await app.waitForText('.toaster .toast', 'Put in Files', 10000).then(() => true, () => false);
  check('the file, neither text nor image, is put in Files, and that is said', putInFiles);
  // One document, in the Inbox, named as the window named it.
  let documents = await until(() => inInbox(app), (d) => d.length === 1);
  check('it is one document in the Inbox, named as the window named it', documents.length === 1 && documents[0].name === 'A walk by the sea', JSON.stringify(documents.map((d) => d.name)));
  const made = documents[0]?.id;
  await app.exec(
    `const toast = Array.from(document.querySelectorAll('.toaster .toast')).find((t) => t.textContent.includes('Added to the Inbox'));
     toast.querySelector('.action').click();
     return null;`,
  );
  await app.waitUntil(`return location.hash.startsWith('#/project/')`, 5000, 'the document shown');
  check('Show opens the document', (await app.exec(`return location.hash`)).startsWith(`#/project/${made}`), await app.exec(`return location.hash`));
  await app.waitFor('.text-view', 10000);
  await until(() => app.exec(`return document.querySelector('.text-view')?.textContent ?? ''`), (text) => text.includes('First point'));
  const shownText = await app.exec(`return document.querySelector('.text-view')?.textContent ?? ''`);
  check('the document holds the words', shownText.includes('First point') && shownText.includes('A bold word'), shownText.slice(0, 200));
  check(
    'the list is a list in the document too',
    (await app.exec(`return document.querySelectorAll('.text-view [data-kind="item"]').length`)) === 2,
    String(await app.exec(`return document.querySelectorAll('.text-view [data-kind="item"]').length`)),
  );
  check('the bold word is bold', (await app.exec(`return document.querySelector('.text-view strong')?.textContent ?? ''`)) === 'bold');
  check('the box of rich text is a box in the document too', (await app.exec(`return document.querySelector('.text-view .rich')?.textContent ?? ''`)).includes('In a box'));
  const read = await readDocument(app, made);
  const parts = read.filter((e) => e.depth === 1);
  check(
    'it has an element for its text and one for its picture, in that order',
    read.length === 3 && parts.length === 2 && parts[0].words.includes('First point') && parts[0].pictures.length === 0 && parts[1].pictures.length === 1,
    JSON.stringify(read.map((e) => [e.depth, e.name, e.pictures.length])),
  );
  check(
    'the elements named by their time',
    parts.every((p) => /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d( \d+)?$/.test(p.name)),
    JSON.stringify(parts.map((p) => p.name)),
  );
  check(
    'neither has a source, and both came by the window',
    parts.every((p) => p.sources.length === 0 && p.about?.way === 'window'),
    JSON.stringify(parts.map((p) => [p.sources, p.about])),
  );
  check('the inbox of what waits is empty, the thing taken', inboxOf(dataDir).length === 0);
  await app.screenshot('note-window-4-in-the-inbox');

  // ---- While the application runs ----
  win = await noteWindow(dataDir);
  await win.keys('Written while it runs');
  await win.keys(['Control', 's']).catch(() => {});
  check('sent while the application runs, the window goes', await ended(win));
  await win.close().catch(() => {});
  win = null;
  documents = await until(() => inInbox(app), (d) => d.length === 2, 12000);
  const second = documents.find((d) => d.id !== made);
  const words = second ? (await readDocument(app, second.id)).map((e) => e.words).join(' ') : '';
  check('it is a document in the Inbox within a few seconds', documents.length === 2 && words.includes('Written while it runs'), `${documents.length}: ${words}`);
  check('written without a name, it is named by the time it came', /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d/.test(second?.name ?? ''), second?.name);
  errors = await app.pageErrors();
  check('no errors in the application', errors.length === 0, errors.join(' | '));
  await app.screenshot('note-window-5-while-it-runs');
  await app.quit();
  app = null;

  // ---- In Norwegian ----
  writeFileSync(join(norwegian, 'settings.json'), JSON.stringify({ language: 'nb' }));
  win = await noteWindow(norwegian);
  check('with the settings in Norwegian, its title is Hurtigdokument', (await win.exec('return document.title')) === 'Hurtigdokument', await win.exec('return document.title'));
  check('the name says Navn', (await win.exec(`return document.querySelector('[data-note-window-name]')?.placeholder ?? ''`)) === 'Navn');
  check('the placeholder is Skriv et hurtigdokument', (await win.exec(`return document.querySelector('${FIELD} [data-placeholder]')?.getAttribute('data-placeholder') ?? ''`)) === 'Skriv et hurtigdokument');
  check('the button is Til innboksen', (await win.text(SEND)).includes('Til innboksen'));
  check('Add a file is Legg til en fil …', (await win.exec(`return document.querySelector('[data-note-window-add]')?.getAttribute('aria-label') ?? ''`)) === 'Legg til en fil …');
  await win.screenshot('note-window-6-norwegian');
  errors = await win.pageErrors();
  check('no errors in the Norwegian window', errors.length === 0, errors.join(' | '));
  check('nothing of the settings was written', JSON.parse(readFileSync(join(norwegian, 'settings.json'), 'utf8')).language === 'nb' && Object.keys(JSON.parse(readFileSync(join(norwegian, 'settings.json'), 'utf8'))).length === 1);
  // The window may be gone before the key is let go: that is what is asked for.
  await win.keys(['Escape']).catch(() => {});
  check('empty, Escape closes it', await ended(win));
} catch (error) {
  console.error(error);
  await (win ?? app)?.screenshot('note-window-failure').catch(() => {});
  checks.push({ name: 'the script completed', ok: false });
} finally {
  await win?.close().catch(() => {});
  await app?.close().catch(() => {});
  if (!process.env.GLAUKOPIS_E2E_KEEP) {
    for (const dir of [dataDir, norwegian]) {
      rmSync(dir, { recursive: true, force: true });
      rmSync(`${dir}-config`, { recursive: true, force: true });
    }
  }
  rmSync(things, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
