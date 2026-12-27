// Words that point: to figures, equations and the parts of the document.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { captionsBegin } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

async function until(what, fn, ms = 8000) {
  const start = Date.now();
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(120);
  }
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const drawing = (colour) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="140" viewBox="0 0 300 140"><rect width="300" height="140" fill="#f4efe6"/><circle cx="150" cy="70" r="46" fill="${colour}"/></svg>`;
writeFileSync(join(desk, 'The shield.svg'), drawing('#7a2e2e'));
writeFileSync(join(desk, 'A vase.svg'), drawing('#2e4a7a'));

const app = await App.launch({ width: 1360, height: 900 });
try {
  await app.installErrorHook();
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
  const at = (selector, dy = 0) =>
    app.exec(
      `const r = document.querySelector(arguments[0]).getBoundingClientRect();
       return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) + arguments[1] };`,
      selector,
      dy,
    );
  const section = (name) => `.text-view .section[data-title="${name}"]`;
  /** Marks the sections by their names, so that they can be found. */
  const mark = () =>
    app.exec(
      `for (const s of document.querySelectorAll('.text-view .section')) {
         const t = s.querySelector('.heading .prose');
         s.dataset.title = t ? t.textContent.trim() : '';
       }`,
    );
  const pointers = (scope = '.text-view') =>
    app.exec(
      `return Array.from(document.querySelectorAll(arguments[0] + ' .crossref')).map((c) => c.textContent.replace(/\\u00a0/g, ' ') + (c.classList.contains('missing') ? '!' : ''))`,
      scope,
    );

  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Wrath and the hero');
  await app.clickText('dialog footer button', 'Create');
  // A new document opens as text: the diagram is turned to.
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(300);
  await app.click('.diagram .node.root');
  const add = async (where, name) => {
    // A new element under the one selected, or after it: the keys of the tree.
    await app.keys(where === 'under' ? ['Alt', 'Shift', 'Enter'] : ['Alt', 'Enter']);
    await app.waitFor('.diagram .node.renaming .prose', 3000);
    await sleep(120);
    await app.keys(name);
    await app.press('Enter');
    await app.waitGone('.diagram .node.renaming', 3000);
    await sleep(80);
  };
  await add('under', 'The word');
  await add('after', 'The shield');
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await sleep(300);
  await mark();
  // What is added gets a caption with a count, by which it is called.
  await captionsBegin(app);
  await mark();

  // ---- something to point to ----
  await app.click(`${section('The word')} .body`);
  await sleep(300);
  await app.keys('The first word of the poem.');
  let where = await at(`${section('The word')} .ProseMirror.body p`);
  await drop([join(desk, 'The shield.svg')], where.x, where.y);
  await until('the figure', () => app.exists(`${section('The word')} figure img[src^="blob:"]`), 10000);
  await sleep(200);
  await app.keys('The shield of Achilles');
  await app.press('Enter');
  await app.keys(['Control', 'Alt', 'e']);
  await app.waitFor('.formula-panel textarea', 3000);
  await sleep(200);
  await app.keys('a^2 + b^2 = c^2');
  await app.exec(`document.querySelector('.formula-panel textarea').focus()`);
  await app.press('Enter');
  await app.waitGone('.formula-panel');
  await until('the number of the equation', () =>
    app.exec(`return document.querySelector('.text-view .equation + p[data-kind="caption"]')?.textContent.endsWith('(1)')`),
  );

  // ---- pointing ----
  await mark();
  await app.click(`${section('The shield')} .body`);
  await sleep(300);
  await app.keys('It is described at length, see ');
  await app.keys(['Control', 'Alt', 'r']);
  await app.waitFor('.targets input', 3000);
  await sleep(300);
  const offered = await app.exec(
    `return Array.from(document.querySelectorAll('.targets .row')).map((r) => r.dataset.kind + ':' + r.querySelector('.called').textContent.replace(/\\u00a0/g, ' ').trim() + ':' + r.querySelector('.words').textContent.trim())`,
  );
  check(
    'what can be pointed to is offered: the figures, the equations, the parts',
    offered.join(' | ') === 'figure:Figure 1:The shield of Achilles | equation:(1):a^2 + b^2 = c^2 | part::The word | part::The shield',
    offered.join(' | '),
  );
  check('a figure with its picture', await app.exists('.targets .row[data-kind="figure"] .mark img[src^="blob:"]'));
  await app.screenshot('pointers-1-picker');
  await app.keys('achilles');
  await sleep(250);
  check('it is found by what is said of it', (await app.count('.targets .row')) === 1);
  await app.press('Enter');
  await app.waitGone('.targets');
  await until('the words that point', async () => (await pointers()).length === 1);
  check('the words say what the document calls the figure', (await pointers()).join('|') === 'Figure 1', (await pointers()).join('|'));
  await app.keys(', and by ');
  await app.click('.pane-bar [data-insert]');
  await app.waitFor('.menu');
  await app.clickText('.menu [role^="menuitem"], .menu button', 'Cross-reference');
  await app.waitFor('.targets input', 3000);
  await sleep(250);
  await app.keys('a^2');
  await sleep(250);
  await app.press('Enter');
  await app.waitGone('.targets');
  await app.keys(' in ');
  await app.keys(['Control', 'Alt', 'r']);
  await app.waitFor('.targets input', 3000);
  await sleep(250);
  await app.keys('the word');
  await sleep(250);
  await app.press('Enter');
  await app.waitGone('.targets');
  await app.keys('.');
  await sleep(300);
  check('an equation by its number, a part by its name', (await pointers()).join('|') === 'Figure 1|(1)|The word', (await pointers()).join('|'));
  const line = await app.exec(`return document.querySelector(arguments[0]).textContent.replace(/\\u00a0/g, ' ')`, `${section('The shield')} .ProseMirror.body p`);
  check('they stand in the line as words', line === 'It is described at length, see Figure 1, and by (1) in The word.', line);
  await app.screenshot('pointers-2-text');

  // ---- the words follow what they point to ----
  await app.click('.text-view .section .body');
  await sleep(300);
  where = await at('.text-view .section .ProseMirror.body');
  await drop([join(desk, 'A vase.svg')], where.x, where.y);
  await until('the second figure', async () => (await app.count('.text-view figure img[src^="blob:"]')) === 2, 10000);
  await until('the words to follow', async () => (await pointers())[0] === 'Figure 2');
  check('a figure put before it, and the words say its new number', true);
  const captions = await app.exec(
    `return Array.from(document.querySelectorAll('.text-view figure + p[data-kind="caption"]')).map((p) => { const c = p.cloneNode(true); c.querySelectorAll('.run-line').forEach((e) => e.remove()); return c; }).map((p) => p.textContent.replace(/[\\u00a0\\s]+/g, ' ').trim()).join('|')`,
  );
  check('which is the number in the caption', captions === 'Figure 1.|Figure 2. The shield of Achilles', captions);

  // How they point can be changed.
  await app.exec(`document.querySelector('.text-view .crossref').click()`);
  await app.waitFor('.menu');
  await sleep(150);
  const forms = await app.exec(`return Array.from(document.querySelectorAll('.menu [role^="menuitem"], .menu [role="menuitemcheckbox"], .menu button')).map((b) => b.textContent.replace(/\\s+/g, ' ').replace(/\\u00a0/g, ' ').trim())`);
  check('how the words point can be chosen', forms.some((f) => /The number alone/.test(f) && /2/.test(f)), forms.join(' | '));
  await app.screenshot('pointers-3-forms');
  await app.clickText('.menu [role^="menuitem"], .menu [role="menuitemcheckbox"], .menu button', 'The number alone');
  await until('the number alone', async () => (await pointers())[0] === '2');
  check('by the number alone', true);

  // What they point to is gone to also where it is folded away.
  await app.click(`${section('The word')} .gutter .fold`);
  await app.waitGone(`${section('The word')} figure`, 5000);
  await app.exec(`document.querySelector('.text-view .ProseMirror .crossref').click()`);
  await app.waitFor('.menu');
  await sleep(150);
  await app.clickText('.menu [role^="menuitem"], .menu button', 'Go to what it refers to');
  await app.waitFor(`${section('The word')} figure`, 5000);
  check('what they point to is unfolded where it is gone to', true);

  // ---- where the text is shown and not written ----
  await app.press('Escape');
  await app.keys(['Control', 'd']);
  await app.waitFor('.diagram .node.root', 5000);
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await until('the words in the text as it is shown', async () => (await pointers('.text-view .static')).join('|') === '2|(1)|The word');
  check('where the text is only shown, the words are there as well', true);

  // ---- in the document ----
  const made = await app.printed();
  check('the document has the words', /see 2, and by \(1\) in The word\./.test(made), made.slice(made.indexOf('It is described'), made.indexOf('It is described') + 300));
  const pages = await app.piecesOnPages();
  const pieces = pages.flatMap((page, i) => page.pieces.map((piece) => ({ ...piece, page: i + 1 })));
  // The page of a figure, by what is said of it; of the equation by its number; of the part by its name.
  const pageOf = (words) => pieces.find((piece) => words.test(piece.words.trim()) && !piece.links.length)?.page;
  const links = pieces.flatMap((piece) => piece.links);
  const to = [/2,/, /\(1\)/, /The word/].map((words) => links.find((link) => words.test(link.words))?.to);
  check(
    'which lead to the pages of what they point to',
    to.every(Boolean) && to.join() === [pageOf(/^Figure 2/), pageOf(/^\(1\)$/), pageOf(/^The word$/)].join(),
    JSON.stringify({ to, links, pieces: pieces.map((piece) => `${piece.page}: ${piece.words}`) }),
  );

  // ---- what is pointed to is taken away ----
  await mark();
  await app.click(`${section('The word')} .body`);
  await app.waitFor(`${section('The word')} figure .picture`, 5000);
  await sleep(300);
  await app.click(`${section('The word')} figure .picture`);
  await app.waitFor('.figure-panel', 3000);
  await sleep(250);
  await app.clickText('.figure-panel button', 'Remove the image');
  await until('the words to have lost what they pointed to', async () => (await pointers())[0] === '?!');
  check('words that point to what is gone say so', true);
  check('nothing else is opened by taking the figure away', !(await app.exists('.formula-panel, .figure-panel')));
  const without = await app.printed();
  check('and so does the document', without.includes('see [?], and by'), without.slice(-400));
  await app.screenshot('pointers-4-gone');

  // Pointed elsewhere.
  await mark();
  await app.click(`${section('The shield')} .body`);
  await app.waitFor(`${section('The shield')} .ProseMirror .crossref`, 5000);
  await sleep(300);
  await app.exec(`document.querySelector(arguments[0]).click()`, `${section('The shield')} .ProseMirror .crossref`);
  await app.waitFor('.menu');
  await sleep(150);
  await app.clickText('.menu [role^="menuitem"], .menu button', 'Refer to something else');
  await app.waitFor('.targets input', 3000);
  await sleep(250);
  await app.press('Enter');
  await app.waitGone('.targets');
  await until('the words to point again', async () => (await pointers())[0] === 'Figure 1');
  check('they can be pointed to something else', (await pointers()).join('|') === 'Figure 1|(1)|The word', (await pointers()).join('|'));

  // ---- words in the text are made a target ----
  const selectWords = (scope, words) =>
    app.exec(
      `const walker = document.createTreeWalker(document.querySelector(arguments[0]), NodeFilter.SHOW_TEXT);
       for (let n = walker.nextNode(); n; n = walker.nextNode()) {
         const at = n.data.indexOf(arguments[1]);
         if (at < 0) continue;
         const r = document.createRange(); r.setStart(n, at); r.setEnd(n, at + arguments[1].length);
         const s = getSelection(); s.removeAllRanges(); s.addRange(r);
         return true;
       }
       return false;`,
      `${scope} .ProseMirror.body`,
      words,
    );
  /** Goes to write in a section, and puts the cursor at the end of its first paragraph. */
  const writeIn = async (name) => {
    await mark();
    await app.click(`${section(name)} .body p`);
    await app.waitFor(`${section(name)} .ProseMirror.body`, 5000);
    await sleep(300);
    await app.press('End');
  };
  const targets = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('.text-view .crossref-target')).map((e) => e.closest('.section').dataset.title + ': ' + e.textContent)`,
    );
  const last = async () => (await pointers()).at(-1);

  await writeIn('The word');
  await selectWords(section('The word'), 'first word');
  await sleep(200);
  await app.barMenu('data-insert');
  await app.clickText('.menu [role^="menuitem"]', 'Cross-reference target');
  await until('the target', async () => (await targets()).length === 1);
  check('the words that are selected are made a target', (await targets()).join() === 'The word: first word', (await targets()).join());
  const signs = await app.exec(
    `const e = document.querySelector('.text-view .crossref-target');
     return ['::before', '::after'].map((one) => getComputedStyle(e, one).content).join(' ') + ' ' + document.documentElement.dataset.marks`,
  );
  check('they stand between brackets with the marks of whitespace', signs === '"[" "]" on', signs);
  await app.barMenu('data-insert');
  const ticked = await app.exec(
    `return Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).filter((e) => e.querySelector('.lucide-check')).map((e) => e.textContent.trim()).join('|')`,
  );
  check('it is ticked where the cursor is in them', ticked === 'Cross-reference target', ticked);
  await app.press('Escape');
  await app.waitGone('.menu');

  await writeIn('The shield');
  await app.keys(' It stands on page ');
  await app.keys(['Control', 'Alt', 'r']);
  await app.waitFor('.targets input', 3000);
  await sleep(250);
  await app.keys('first word');
  await sleep(250);
  const found = await app.exec(
    `return Array.from(document.querySelectorAll('.targets .heading, .targets .row .words')).map((e) => e.textContent.trim()).join('|')`,
  );
  check('they are among what can be referred to, by themselves', found === 'Places in the text|first word', found);
  await app.screenshot('pointers-5-places');
  await app.press('Enter');
  await app.waitGone('.targets');
  await until('the page of the words', async () => (await last()) === 'page of “first word”');
  check('the text says whose page it is', true);
  await app.screenshot('pointers-6-page-of-words');
  const placed = await app.printed();
  check('the document has the number of the page', /It stands on page \d+/.test(placed), placed.slice(-300));
  const after = (await app.piecesOnPages()).flatMap((page, i) => page.pieces.map((piece) => ({ ...piece, page: i + 1 })));
  const on = after.find((piece) => /first word of/.test(piece.words))?.page;
  // Links beside each other that lead to one page are read as one: it is the number that ends it.
  const pressed = after.flatMap((piece) => piece.links);
  check('which leads to it', !!on && pressed.find((link) => link.words.endsWith(`page ${on}`) || link.words === String(on))?.to === on, JSON.stringify({ on, pressed }));

  // Cut, and pasted in the text of another element: they are the target there. Copied, they are none.
  await writeIn('The word');
  await selectWords(section('The word'), 'first word');
  await sleep(200);
  await app.keys(['Control', 'x']);
  await until('the words to be gone', async () => (await last()) === '?!');
  check('where the words are gone, what refers to them says so', true);
  await writeIn('The shield');
  await app.keys(['Control', 'v']);
  await until('the target in its new place', async () => (await targets()).join() === 'The shield: first word');
  await until('the reference to follow', async () => (await last()) === 'page of “first word”');
  check('words that are cut are the target where they are pasted', true);
  await writeIn('The word');
  await app.keys(['Control', 'v']);
  await until('the copy', () => app.exec(`return document.querySelector(arguments[0]).textContent.includes('first word')`, `${section('The word')} .body`));
  await sleep(300);
  check('and a copy of them is none', (await targets()).join() === 'The shield: first word', (await targets()).join());
  await app.screenshot('pointers-7-moved');

  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('pointers-failure').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
