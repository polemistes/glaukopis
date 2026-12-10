// The page of the notebook (record 0101, and stage 3 of
// docs/plans/snippets-and-stacks.md): its row over the documents in the list
// at the left (record 0146) and Ctrl+3; the empty page with New snippet and Add files; a new snippet written,
// its name and its text, there again after going to the library and back; a
// second snippet, named by its time, its first words under its name; the
// snippets found by words in the field; words pasted from outside Glaukopis
// while no text has the focus a new text snippet, its words carrying no mark,
// with no source; a source given by hand as a web page under From, which then
// shows its title; an image dropped on the page an image snippet, shown as its
// picture with its file under From; the hook that answers for the system's
// dialog of Add files, with a text file; a snippet deleted and brought back
// by Undo in the message; the snippets seen in a second window, and a snippet
// written there seen in the first; and the snippets there after the
// application is closed and opened again on the same data folder.
// Screenshots at each stage in e2e/output/notebook-<n>-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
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

/**
 * Puts words on the clipboard, as another program would have. The page may
 * write the clipboard only right after a press: where it is refused, `press`
 * presses something that changes nothing, and it is tried again.
 */
async function toClipboard(app, words, press) {
  for (let tries = 0; ; tries++) {
    try {
      await app.execAsync(`await navigator.clipboard.writeText(arguments[0])`, words);
      return;
    } catch (error) {
      if (tries >= 3) throw error;
      await press();
    }
  }
}

// ---- what is on the desk: an image and two PDFs ----
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
// The picture of one dot of `contract.rs`, as files.mjs and pane-adding.mjs have it.
writeFileSync(
  join(desk, 'Dot.png'),
  Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
    0x89, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0xf8, 0xcf, 0xc0, 0xf0,
    0x1f, 0x00, 0x05, 0x00, 0x01, 0xff, 0x89, 0x99, 0x3d, 0x1d, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45,
    0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
  ]),
);
writeFileSync(join(desk, 'Letter.txt'), 'Dear Porson, the edition is late.\n');

// The data folder is the script's, kept between the two runs of the application.
const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-notebook-'));

// ---- what the scripts read of the page ----
const ROWS = '[data-notes] [role="option"]';
/** The titles of the rows of the list, as they stand. */
const titles = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${ROWS} .title')).map((t) => t.textContent.trim())`,
  );
/** What each row of the list says: its name, and under it the first words of a text. */
const says = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${ROWS}')).map((r) => [r.querySelector('.title')?.textContent.trim() ?? '', r.querySelector('[data-snippet-line]')?.textContent.trim() ?? ''].join(' ').trim())`,
  );
/** A name made of the time a snippet was collected. */
const TIME_NAME = /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d/;
/** The ids of the snippets of a kind, newest first, as the page's test hook reads them. */
const ofKind = (app, kind) =>
  app.exec(
    `return (window.__glaukopisNotebook?.read()?.snippets ?? []).filter((s) => s.kind === arguments[0]).map((s) => s.id)`,
    kind,
  );
/** Chooses the snippet of this id. */
async function chooseId(app, id) {
  await app.click(`${ROWS}[data-note="${id}"]`);
  await app.waitFor(`[data-note-editor="${id}"]`, 3000);
  await sleep(300);
}
/** Opens From under the snippet chosen, where it is folded. */
async function openFrom(app) {
  if ((await app.attr('[data-from-fold]', 'aria-expanded')) !== 'true') await app.click('[data-from-fold]');
  await sleep(200);
}
/** The words of the text of the snippet chosen. */
const noteText = (app) =>
  app.exec(`return document.querySelector('[data-note-text] .ProseMirror')?.textContent ?? ''`);
/** The sources of the snippet chosen, under From: what each says, and which source it is. */
const chips = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('[data-snippet-from] [data-source]')).map((c) => ({ source: c.dataset.source, words: c.textContent.replace(/\\s+/g, ' ').trim() }))`,
  );
/** Chooses the snippet whose row says these words, its name or its first words. */
async function chooseNote(app, words) {
  await app.clickText(ROWS, words);
  await app.waitUntil(
    `return Array.from(document.querySelectorAll('${ROWS}[aria-selected="true"]')).some((t) => t.textContent.includes(${JSON.stringify(words)}))`,
    3000,
    `the note ${words} chosen`,
  );
  await sleep(300);
}
/** Files dropped from the desktop, as the window tells of them, in the middle of an element. */
async function drop(app, paths, selector) {
  const { x, y } = await app.exec(
    `const r = document.querySelector(arguments[0]).getBoundingClientRect();
     return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`,
    selector,
  );
  await app.execAsync(
    `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
     const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
     await emit('tauri://drag-enter', { paths: arguments[0], position });
     await emit('tauri://drag-over', { position });
     await emit('tauri://drag-drop', { paths: arguments[0], position });`,
    paths,
    x,
    y,
  );
}

// ---- Run 1 ----
let app = await App.launch({ dataDir, keepData: true, width: 1360, snippetsAsList: true, height: 880 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');

  // Its place is with the documents, a row over them in the list at the left (record 0146); and Ctrl+3.
  check('the notebook has no place of its own in the row at the top', !(await app.exists('[data-place="notebook"]')));
  await app.waitFor('[data-projects-pane] [data-snippets-row]', 8000);
  check(
    'Snippets is a row of the list at the left, under that of the surfaces and over the documents',
    await app.exec(`const [first, second] = document.querySelectorAll('[data-projects-pane] [data-row]'); return first?.hasAttribute('data-surfaces-row') && second?.hasAttribute('data-snippets-row') && second.querySelector('.name')?.textContent.trim() === 'Snippets';`),
  );
  await app.click('[data-projects-pane] [data-snippets-row]');
  await app.waitFor('[data-notebook]', 8000);
  check('which goes to the notebook', (await app.exec('return location.hash')).startsWith('#/notebook'));
  check(
    'the list stands beside it, Snippets marked in it, the house lit in the row',
    (await app.exists('[data-projects-pane] [data-snippets-row][data-current]')) && (await app.exists('[data-place="projects"].current')),
  );
  await app.click('[data-place="library"]');
  await app.waitFor('[data-top-row] [data-library-switch]', 8000);
  const switched = await app.exec(`return Array.from(document.querySelectorAll('[data-library-switch] [role="radio"]')).map((b) => b.textContent.trim())`);
  check('the switch of the library is References and Files', switched.join(' | ') === 'References | Files', switched.join(' | '));
  await app.keys(['Control', '3']);
  await app.waitFor('[data-notebook]', 8000);
  check('Ctrl+3 goes to the notebook', (await app.exec('return location.hash')).startsWith('#/notebook'));
  await app.screenshot('notebook-0-with-the-projects');

  // The empty page.
  await app.waitFor('[data-notebook-empty]', 8000);
  const emptyWords = await app.text('[data-notebook-empty]');
  check(
    'the empty notebook says what it is for and offers New snippet and Add files',
    emptyWords.includes('No snippets yet') && emptyWords.includes('New snippet') && emptyWords.includes('Add files'),
    emptyWords.replace(/\s+/g, ' '),
  );
  await app.screenshot('notebook-1-empty');

  // A new snippet, its name and its text.
  await app.clickText('[data-notebook-empty] button', 'New snippet');
  await app.waitFor('[data-note-editor] [data-note-text] .ProseMirror', 5000);
  await app.waitUntil(
    `return !!document.activeElement?.closest?.('[data-note-text]')`,
    3000,
    'the text of the new note to have the cursor',
  );
  check('a new snippet has the cursor in its text', true);
  await app.keys('Athena is grey-eyed, and the owl is hers.');
  await app.click('[data-note-name]');
  // The name there, the time it was made, is replaced, not added to.
  await app.keys(['Control', 'a']);
  await app.keys('Owls of Athens');
  await app.press('Enter');
  await sleep(300);
  check(
    'Enter in the name goes to the text',
    await app.exec(`return !!document.activeElement?.closest?.('[data-note-text]')`),
  );
  const firstTitles = await until(() => titles(app), (t) => t[0] === 'Owls of Athens');
  check('the note is listed by its name', firstTitles[0] === 'Owls of Athens', firstTitles.join(' | '));
  await app.screenshot('notebook-2-written');

  // To the library and back: the snippet is still chosen, and still says what was written.
  await app.keys(['Control', '2']);
  await app.waitFor('.library', 8000);
  await app.keys(['Control', '3']);
  await app.waitFor('[data-note-editor]', 8000);
  const name = await app.exec(`return document.querySelector('[data-note-name]').value`);
  const back = await until(() => noteText(app), (t) => t.includes('grey-eyed'));
  check(
    'after the library and back, the note is chosen and holds its name and its text',
    name === 'Owls of Athens' && back.includes('Athena is grey-eyed, and the owl is hers.'),
    `${name} / ${back}`,
  );
  check('the route names the note', (await app.exec('return location.hash')).includes('note='));

  // A second snippet, by New snippet in the menu of the + at the head of the list at the left.
  await app.newSnippet();
  await sleep(400);
  await app.keys('Hermes carries messages.');
  const two = await until(() => says(app), (t) => t.length === 2 && t[0].includes('Hermes carries messages.'));
  check('a second note stands first, its first words under its name', two.length === 2 && two[0].includes('Hermes carries messages.'), two.join(' | '));
  check('and named by the time it was made', TIME_NAME.test((await titles(app))[0] ?? ''), (await titles(app))[0]);

  // Found by words.
  await app.click('[data-notebook-search]');
  await app.keys('owl athena');
  const found = await until(() => titles(app), (t) => t.length === 1);
  check('the field finds the notes by their words', found.length === 1 && found[0] === 'Owls of Athens', found.join(' | '));
  await app.screenshot('notebook-3-found');
  await app.press('Escape');
  const allAgain = await until(() => titles(app), (t) => t.length === 2);
  check('Escape in the field shows all again', allAgain.length === 2, allAgain.join(' | '));

  // Words pasted from outside, while the list has the focus: a new text snippet, with no source.
  await chooseNote(app, 'Owls of Athens');
  await toClipboard(app, 'The owl of Minerva spreads its wings only with the falling of the dusk.', () =>
    app.clickText(ROWS, 'Owls of Athens'),
  );
  await app.exec(`document.querySelector('[data-notes]').focus(); return null;`);
  await app.keys(['Control', 'v']);
  const pasted = await until(() => says(app), (t) => t.length === 3, 8000);
  check('words pasted where nothing is written are a new snippet', pasted.length === 3 && pasted[0].includes('The owl of Minerva'), pasted.join(' | '));
  const pastedText = await until(() => noteText(app), (t) => t.includes('Minerva'));
  check('and the new note is chosen, with the words in its text', pastedText.includes('falling of the dusk'), pastedText);
  check(
    'the words carry no mark: a text snippet is text',
    !(await app.exec(`return !!document.querySelector('[data-note-text] .ProseMirror [data-passage], [data-note-text] .ProseMirror .taken')`)),
  );
  await openFrom(app);
  let shown = await chips(app);
  check('what was pasted from no page has no source', shown.length === 0, JSON.stringify(shown));
  await app.screenshot('notebook-4-pasted');

  // Its source given by hand: a web page, with its address and its title.
  await app.click('[data-snippet-from] [data-source-add]');
  await app.waitFor('[data-source-dialog]', 3000);
  check(
    'the window of a source offers Web page, Reference and Other',
    await app.exec(
      `return Array.from(document.querySelectorAll('[data-source-dialog] [role="radio"]')).map((r) => r.getAttribute('aria-label')).join('|') === 'Web page|Reference|Other'`,
    ),
  );
  await app.click('[data-source-url]');
  await app.keys('https://example.org/hegel');
  await app.click('[data-source-title]');
  await app.keys('Philosophy of Right, preface');
  await app.screenshot('notebook-5-source');
  await app.click('[data-source-apply]');
  await app.waitGone('dialog[open]', 3000);
  shown = await until(() => chips(app), (c) => c[0]?.words.includes('Philosophy of Right, preface'));
  check(
    'given a web page, From shows its title',
    shown.length === 1 && shown[0].words.includes('Philosophy of Right, preface'),
    JSON.stringify(shown),
  );
  check('and the words stay', (await noteText(app)).includes('falling of the dusk'));

  // An image dropped on the page: an image snippet, chosen.
  await drop(app, [join(desk, 'Dot.png')], '[data-notebook]');
  const dropped = await until(() => titles(app), (t) => t.length === 4, 10000);
  const [dot] = await ofKind(app, 'image');
  check('an image dropped on the page is an image snippet', dropped.length === 4 && !!dot, dropped.join(' | '));
  await chooseId(app, dot);
  await app.waitFor('[data-snippet-image] img', 5000).catch(() => {});
  check('the image snippet is shown as its picture', await app.exists('[data-snippet-image] img'));
  shown = await until(() => chips(app), (c) => c.length === 1);
  check('with its file under From', shown.length === 1 && shown[0].words.includes('Dot.png'), JSON.stringify(shown));
  check(
    'and its row shows a small picture of it',
    await app.exec(`return !!document.querySelector('${ROWS}[data-note="' + arguments[0] + '"] .thumb')`, dot),
  );
  await app.screenshot('notebook-7-image');
  await app.click('[data-snippet-from] [data-source]');
  await app.waitFor('[data-source-dialog]', 3000);
  // The window rises into place, and has no words to be seen before it stands.
  const fileWords = await until(() => app.text('[data-source-dialog]'), (words) => words.includes('Dot.png'), 4000);
  check(
    'the window of a file says what it says of itself, with no choice of sort',
    fileWords.includes('Dot.png') && !(await app.exists('[data-source-dialog] [role="radio"]')),
    fileWords.replace(/\s+/g, ' '),
  );
  await app.press('Escape');
  await app.waitGone('dialog[open]', 3000);
  await app.screenshot('notebook-8-file-source');

  // The hook that answers for the system's dialog of Add files: a text file, read into a text snippet.
  const hooked = await app.execAsync(
    `return await window.__glaukopisNotebook.addFiles(arguments[0]);`,
    [join(desk, 'Letter.txt')],
  );
  const five = await until(() => says(app), (t) => t.length === 5);
  check('Add files takes in what its dialog answers', Array.isArray(hooked) && hooked.length === 1 && five.some((t) => t.includes('Dear Porson')), five.join(' | '));

  // A snippet deleted, and brought back by Undo.
  await chooseNote(app, 'Dear Porson');
  await app.exec(`document.querySelector('[data-notes]').focus(); return null;`);
  await app.press('Delete');
  const four = await until(() => says(app), (t) => t.length === 4);
  check('Delete deletes the note chosen', four.length === 4 && !four.some((t) => t.includes('Dear Porson')), four.join(' | '));
  await app.waitForText('.toaster .toast', 'Snippet deleted', 3000);
  await app.screenshot('notebook-9-deleted');
  await app.clickText('.toaster .toast .action', 'Undo');
  const fiveAgain = await until(() => says(app), (t) => t.length === 5);
  check('Undo in the message brings it back', fiveAgain.some((t) => t.includes('Dear Porson')), fiveAgain.join(' | '));

  // A second window sees the snippets, and what is written there.
  const first = await app.currentWindow();
  await app.keys(['Control', 'Shift', 'N']);
  const handles = await app.waitForWindows(2);
  const second = handles.find((h) => h !== first);
  await app.switchTo(second);
  await app.waitFor('#app > *', 10000);
  await app.go('#/notebook');
  await app.waitFor('[data-notes]', 10000);
  const seen = await until(() => titles(app), (t) => t.length === 5);
  check('a second window shows the notes of the first', seen.length === 5 && seen.includes('Owls of Athens'), seen.join(' | '));
  await app.newSnippet();
  await sleep(400);
  await app.keys('Written in the second window.');
  await sleep(1200);
  await app.switchTo(first);
  const fromSecond = await until(() => says(app), (t) => t.some((r) => r.includes('Written in the second window.')), 8000);
  check('a note written in the second window is in the first', fromSecond.some((r) => r.includes('Written in the second window.')), fromSecond.join(' | '));
  // The second window is closed from itself, as its own close button would.
  await app.switchTo(second);
  await app.exec(
    `window.__TAURI_INTERNALS__.invoke('plugin:window|close', { label: window.__TAURI_INTERNALS__.metadata.currentWindow.label }).catch(() => {}); return null;`,
  );
  await app.waitForWindows(1).catch(() => {});
  await app.switchTo(first);
  await app.screenshot('notebook-10-two-windows');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
  await app.quit();
} catch (error) {
  console.error(error);
  await app.screenshot('notebook-failure').catch(() => {});
  checks.push({ name: 'the first run completed', ok: false });
  await app.close().catch(() => {});
}

// ---- Run 2: the same data folder ----
app = await App.launch({ dataDir, keepData: true, width: 1360, snippetsAsList: true, height: 880 });
try {
  await app.installErrorHook();
  await app.waitFor('#app > *', 15000);
  await app.go('#/notebook');
  await app.waitFor('[data-notes]', 10000);
  const kept = await until(() => says(app), (t) => t.length === 6, 8000);
  const [keptDot] = await ofKind(app, 'image');
  check(
    'the notes are there after the application is closed and opened again',
    kept.length === 6 && kept.some((t) => t.startsWith('Owls of Athens')) && !!keptDot && kept.some((t) => t.includes('Written in the second window.')),
    kept.join(' | '),
  );
  await chooseNote(app, 'Owls of Athens');
  const keptText = await until(() => noteText(app), (t) => t.includes('grey-eyed'));
  check('and a note still holds what was written in it', keptText.includes('the owl is hers'), keptText);
  if (keptDot) {
    await chooseId(app, keptDot);
    await app.waitFor('[data-snippet-image] img', 5000).catch(() => {});
  }
  check('and the picture of an image snippet is still shown', await app.exists('[data-snippet-image] img'));
  await app.screenshot('notebook-11-again');

  const errors = await app.pageErrors();
  check('no errors in the page after opening again', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('notebook-failure-again').catch(() => {});
  checks.push({ name: 'the second run completed', ok: false });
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
