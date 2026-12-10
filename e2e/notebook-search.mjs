// The notebook in the search through everything, and the notebook written
// as Org: a snippet written on the notebook's page with a word no document
// holds, and a second snippet after it; the field of the list of documents,
// searching the texts of all documents, finds the word under Snippets, with
// the snippet's name and the words around it, and says it was found in the
// notebook; pressing the hit opens that snippet on the notebook's page; a
// document given the same word is found beside it, the line saying one
// document and the notebook; and, the notebook left and its whole state
// saved when it has been still for a while, notebook.org in the folder of the tree of Snippets,
// snippets/, of the data folder holds the snippet's heading, its drawer and its
// words. An image added by the hook of Add files is an image snippet: found
// by its name, with the word *image* before what was found (a find in a text
// has none), and written into notebook.org as its picture, a figure linking
// into pictures/, with its drawer. (The words read in an image, found by the
// search and written under the picture, are held by the tests of the
// interface; notebook-finding reads a sign with Tesseract.) Screenshots in
// e2e/output/notebook-search-<n>-<what>.png.

import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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

/** A word no document and no other snippet holds. */
const WORD = 'glaukopiskos';
const NOTE_NAME = 'Owls in Aristophanes';
const NOTE_TEXT = `The little owl, the ${WORD}, is the bird of Athena.`;

const ROWS = '[data-notes] [role="option"]';
const FIELD = '[data-projects-pane] input[data-list-field]';
/** The titles of the rows of the notebook's list, as they stand. */
const titles = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${ROWS} .title')).map((t) => t.textContent.trim())`,
  );
/** The line under the name of each row of the notebook's list: the first words of a text. */
const rowLines = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${ROWS}')).map((r) => r.querySelector('[data-snippet-line]')?.textContent.trim() ?? '')`,
  );
/** What the search through everything found: the documents, each by its name with its hits. */
const projectsFound = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('[data-found-list] .project')).map((p) => ({ name: p.querySelector('.name').textContent.trim(), hits: Array.from(p.querySelectorAll('.hit')).map((h) => h.textContent.replace(/\\s+/g, ' ').trim()) }))`,
  );
/** What it found in the notebook: the heading, its count, and the hits; null where there is no such section. */
const notebookFound = (app) =>
  app.exec(
    `const s = document.querySelector('[data-found-list] [data-found-notebook]');
     return s ? { name: s.querySelector('h3 .name').textContent.trim(), count: s.querySelector('h3 .count').textContent.trim(), hits: Array.from(s.querySelectorAll('.hit')).map((h) => h.textContent.replace(/\\s+/g, ' ').trim()) } : null;`,
  );
/** The words said before what was found in the notebook, one for each hit that has any: only a find in an image says what it is. */
const kindsSaid = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('[data-found-list] [data-found-notebook] .hit .in-note')).map((m) => m.textContent.trim())`,
  );
const everythingSaid = (app) =>
  app.exec(`return document.querySelector('[data-found-list] .said')?.textContent.replace(/\\s+/g, ' ').trim() ?? ''`);

/** Puts the cursor in the field of the list of documents, and writes the words there in place of what it holds. */
async function searchFor(app, words) {
  await app.keys(['Control', 'Shift', 'f']);
  await app.waitFor(FIELD, 5000);
  const focused = await until(
    () => app.exec(`return document.activeElement === document.querySelector(arguments[0])`, FIELD),
    (f) => f,
    2000,
  );
  if (!focused) await app.click(FIELD);
  await app.exec(`const i = document.querySelector(arguments[0]); i.focus(); i.select();`, FIELD);
  await app.keys(words);
}

// A picture to be added, the one dot of `contract.rs`, as notebook.mjs has it.
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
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

const app = await App.launch({ width: 1360, snippetsAsList: true, height: 880 });
const dataDir = app.dataDir;
/** The image snippet the picture became: its id and its name, as the page reads them. */
let image = null;
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');

  // ---- a snippet with a word no document holds, and a second snippet after it ----
  await app.keys(['Control', '3']);
  await app.waitFor('[data-notebook]', 8000);
  await app.waitFor('[data-notebook-empty]', 8000);
  await app.clickText('[data-notebook-empty] button', 'New snippet');
  await app.waitFor('[data-note-editor] [data-note-text] .ProseMirror', 5000);
  await app.waitUntil(`return !!document.activeElement?.closest?.('[data-note-text]')`, 3000, 'the cursor in the text of the new note');
  await app.keys(NOTE_TEXT);
  await app.click('[data-note-name]');
  // The name there, the time it was made, is replaced, not added to.
  await app.keys(['Control', 'a']);
  await app.keys(NOTE_NAME);
  await app.press('Enter');
  await sleep(300);
  await app.newSnippet();
  await sleep(400);
  await app.keys('Hermes carries messages.');
  // The second is named by the time it was made: found by the words under its name.
  const under = await until(() => rowLines(app), (l) => l.length === 2 && l[0] === 'Hermes carries messages.');
  const listed = await titles(app);
  check('two notes are written, the second chosen', under[0] === 'Hermes carries messages.' && listed[1] === NOTE_NAME, `${listed.join(' | ')} / ${under.join(' | ')}`);
  await sleep(800);
  await app.screenshot('notebook-search-1-notes');

  // ---- the field of the list of documents finds it under Snippets ----
  await searchFor(app, WORD);
  const found = await until(() => notebookFound(app), (f) => !!f, 15000);
  check(
    'the search through everything finds the word under Snippets',
    found?.name === 'Snippets' && found.count === '1' && found.hits.length === 1,
    JSON.stringify(found),
  );
  check(
    'the hit says the note by its name, and shows the words around the word',
    !!found?.hits[0]?.startsWith(NOTE_NAME) && found.hits[0].includes(`the ${WORD}, is the bird of Athena.`),
    found?.hits[0] ?? '',
  );
  check('no document is found, for none holds the word', (await projectsFound(app)).length === 0);
  check('what is found in a text does not say what it is', (await kindsSaid(app)).length === 0, (await kindsSaid(app)).join(' | '));
  const saidFirst = await until(() => everythingSaid(app), (s) => s === 'One found in Snippets');
  check('the line says it was found in the notebook', saidFirst === 'One found in Snippets', saidFirst);
  await app.screenshot('notebook-search-2-found');

  // ---- pressing the hit opens the snippet ----
  await app.click('[data-found-notebook] .hit');
  await app.waitUntil(`return location.hash.startsWith('#/notebook?note=')`, 5000, 'the route of the note');
  const opened = await until(
    () => app.exec(`return document.querySelector('[data-note-name]')?.value ?? ''`),
    (v) => v === NOTE_NAME,
    5000,
  );
  const openedText = await app.exec(`return document.querySelector('[data-note-text] .ProseMirror')?.textContent ?? ''`);
  check('pressing the hit opens the note on the notebook’s page', opened === NOTE_NAME && openedText.includes(WORD), `${opened} / ${openedText}`);
  check(
    'it is chosen in the list',
    await app.exec(
      `return Array.from(document.querySelectorAll('${ROWS}[aria-selected="true"] .title')).some((t) => t.textContent.includes(arguments[0]))`,
      NOTE_NAME,
    ),
  );
  // The list of what was found stands in the list of documents, which the notebook's page does not show: nothing of it is looked for here.
  await app.screenshot('notebook-search-3-opened');

  // ---- an image added is an image snippet, found by its name and said to be an image ----
  const added = await app.execAsync(`return await window.__glaukopisNotebook.addFiles(arguments[0]);`, [join(desk, 'Dot.png')]);
  check('the hook of Add files takes in the picture', Array.isArray(added) && added.length === 1, JSON.stringify(added));
  image = await until(
    () => app.exec(`const s = window.__glaukopisNotebook.read()?.snippets.find((s) => s.kind === 'image'); return s ? { id: s.id, name: s.name } : null;`),
    (s) => !!s,
  );
  check('it is a snippet of the kind image, with a name', !!image && image.name.trim().length > 0, JSON.stringify(image));
  await searchFor(app, image?.name ?? 'Dot.png');
  // Until the hits are those of the name: the list of the search before stands until the new one is made.
  const byName = await until(() => notebookFound(app), (f) => !!f && f.hits.some((h) => h.includes(image?.name ?? 'Dot.png')), 15000);
  check('the search finds the image snippet by its name, under Snippets', byName?.name === 'Snippets' && byName.hits.some((h) => h.includes(image?.name ?? 'Dot.png')), JSON.stringify(byName));
  const kinds = await until(() => kindsSaid(app), (k) => k.length > 0, 5000);
  check('and says before it that it is an image', kinds.length > 0 && kinds.every((k) => k === 'image'), kinds.join(' | '));
  await app.screenshot('notebook-search-3b-image');

  // ---- a document with the same word is found beside it ----
  await app.exec(`document.querySelector(arguments[0])?.focus()`, FIELD);
  await app.press('Escape');
  await sleep(300);
  await app.beginProject();
  await app.type('dialog input', 'Birds');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.keys(`Of the ${WORD} and other birds.`);
  // Written to the document's log, which the search reads.
  await sleep(1500);
  await searchFor(app, WORD);
  const both = await until(
    async () => ({ projects: await projectsFound(app), notebook: await notebookFound(app) }),
    (b) => b.projects.length === 1 && !!b.notebook,
    20000,
  );
  check(
    'a document holding the word is found beside the notebook',
    both.projects[0]?.name === 'Birds' && both.projects[0].hits.some((h) => h.includes(`Of the ${WORD} and other birds.`)) && both.notebook?.count === '1',
    JSON.stringify(both),
  );
  check(
    'the notebook stands after the documents',
    await app.exec(
      `const list = document.querySelector('[data-found-list]');
       const p = list.querySelector('.project'), n = list.querySelector('[data-found-notebook]');
       return !!(p && n && (p.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING));`,
    ),
  );
  const saidBoth = await until(() => everythingSaid(app), (s) => s === '2 found in one document and Snippets');
  check('the line counts both, and says where', saidBoth === '2 found in one document and Snippets', saidBoth);
  await app.screenshot('notebook-search-4-beside');

  // With the last document chosen, the notebook is not searched.
  await app.click('[data-projects-pane] [data-list-field-menu]');
  await app.waitFor('[role="menu"]', 3000);
  await app.clickText('[role="menu"] [role^="menuitem"]', 'The last document');
  await sleep(300);
  const last = await until(
    async () => ({ projects: await projectsFound(app), notebook: await notebookFound(app) }),
    (b) => b.projects.length === 1 && !b.notebook,
    15000,
  );
  check('with the last document chosen, the notebook is not searched', last.projects.length === 1 && !last.notebook, JSON.stringify(last));
  await app.click('[data-projects-pane] [data-list-field-menu]');
  await app.waitFor('[role="menu"]', 3000);
  await app.clickText('[role="menu"] [role^="menuitem"]', 'All documents');
  await sleep(300);
  await app.exec(`document.querySelector(arguments[0])?.focus()`, FIELD);
  await app.press('Escape');

  // ---- notebook.org, written a moment after the notebook's whole state is saved ----
  // The notebook is left (the document is in view); its whole state is saved
  // when it has been still for a minute and a half, and the copy a moment
  // after that.
  const orgFile = join(dataDir, 'snippets', 'notebook.org');
  const org = await until(
    () => (existsSync(orgFile) ? readFileSync(orgFile, 'utf8') : ''),
    (text) => text.includes(WORD),
    150000,
  );
  const lines = org.split('\n');
  check('notebook.org is written into the folder of Snippets', org.startsWith('#+TITLE: Snippets\n'), org.slice(0, 80));
  check('with the first box as a heading', lines.includes('* Unsorted'), lines.filter((l) => l.startsWith('*')).join(' | '));
  check('the note as a heading under it, by its name', lines.includes(`** ${NOTE_NAME}`), lines.filter((l) => l.startsWith('**')).join(' | '));
  const at = lines.indexOf(`** ${NOTE_NAME}`);
  check(
    'with its drawer of properties: its id and when it was made',
    lines[at + 1] === ':PROPERTIES:' && /^:ID:\s+\S+/.test(lines[at + 2] ?? '') && /^:MADE:\s+\d{4}-\d\d-\d\dT/.test(lines[at + 3] ?? ''),
    lines.slice(at, at + 5).join(' | '),
  );
  check('and its words', lines.slice(at).some((l) => l.includes(NOTE_TEXT)), org.slice(0, 600));
  // The second note is named by the time or by its first words, as the page names it: found by its words.
  const hermes = lines.indexOf('Hermes carries messages.');
  check('the second note is there too, the newest first', hermes > -1 && hermes < at, `${hermes} < ${at}`);
  // The image snippet: its heading, its drawer, and its picture as a figure linking into pictures/.
  const picture = image ? lines.indexOf(`** ${image.name}`) : -1;
  check('the image snippet is a heading under its name, with its id in its drawer', picture > -1 && lines[picture + 1] === ':PROPERTIES:' && lines[picture + 2]?.startsWith(':ID:') && lines[picture + 2].includes(image.id), lines.slice(picture, picture + 5).join(' | '));
  const figure = lines.slice(picture, picture + 14);
  check(
    'and its picture as a figure, linking into pictures/',
    figure.includes(`#+NAME: fig:${image?.id}`) && figure.some((l) => /^\[\[file:pictures\/[0-9a-f]{64}\.png\]\]$/.test(l)),
    figure.join(' | '),
  );

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.log('FAIL  the script stopped:', error?.message ?? error);
  checks.push({ name: 'the script ran to the end', ok: false });
  await app.screenshot('notebook-search-stopped').catch(() => {});
} finally {
  await app.close().catch(() => {});
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
