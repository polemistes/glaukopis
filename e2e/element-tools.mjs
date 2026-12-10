// The tools of Snippets on the elements of a document (stage 8 of the plan of
// a general writing program): two pictures of printed words, drawn in the
// page's canvas, dropped on the surface of a document become two elements
// whose text is a picture, where they were let go, and their files are among
// the library's; gathered by Ctrl+G under a new element, a stack; its menu
// offers Read the text, Make text of it, Make a PDF and Split the pages…; a
// picture's menu offers Edit and Without its details; Make text of it puts an
// element of the words read after each picture (where Tesseract with English
// is installed; else it says so); two elements of words joined by Ctrl+J are
// one, the other's name a paragraph of its text; Make a PDF of the group says
// how many pages; and no errors in the page. Screenshots in
// e2e/output/element-tools-<n>-<what>.png.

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
async function until(probe, ok, ms = 8000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(200);
    got = await probe();
  }
  return got;
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-element-tools-desk-'));
const SURFACE = '[data-element-surface]';
const PAGES = [
  { file: 'Leaf 1.png', words: 'Sing the wrath of Achilles' },
  { file: 'Leaf 2.png', words: 'Hector tamer of horses' },
];

/** The cards on the surface: id, name, whether it shows a picture, whether chosen. */
const cards = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${SURFACE} [data-card]')).map((c) => ({
       id: c.dataset.card, name: c.getAttribute('aria-label'), picture: !!c.querySelector('img'),
       selected: c.classList.contains('selected'), text: c.querySelector('.pieces')?.textContent.trim() ?? '' }))`,
  );
/** The stacks on the surface: id, name, count, the words of their lines. */
const columns = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${SURFACE} [data-stack]')).map((c) => ({
       id: c.dataset.stack, name: c.querySelector('.head .name')?.textContent.trim(), count: c.querySelector('[data-stack-count]')?.textContent.trim(),
       lines: Array.from(c.querySelectorAll('[data-stack-line] .words')).map((w) => w.textContent.trim()) }))`,
  );
/** The items of the menu open now. */
async function menuItems(app) {
  await app.waitFor('.menu [role="menuitem"]', 3000);
  await sleep(150);
  return app.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((m) => m.textContent.trim())`);
}
/** Chooses an item of the menu open now, by the words it begins with. */
async function choose(app, words) {
  const item = await app.exec(
    `return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).find((m) => m.textContent.trim().startsWith(arguments[0])) ?? null`,
    words,
  );
  if (!item) throw new Error(`no item ${words} in the menu`);
  await app.click(item);
  await sleep(300);
}
const messages = (app) => app.exec(`return Array.from(document.querySelectorAll('.toast .message')).map((m) => m.textContent.trim())`);
const invoke = (app, command, args = {}) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1])`, command, args);
/** Files dropped from the desktop at a point of the window, as the system tells of it. */
const drop = (app, paths, x, y) =>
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

const app = await App.launch({ width: 1440, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');

  // ---- two pictures of printed words ----
  for (const page of PAGES) {
    const url = await app.exec(
      `const canvas = document.createElement('canvas');
       canvas.width = 1400;
       canvas.height = 700;
       const g = canvas.getContext('2d');
       g.fillStyle = '#fff';
       g.fillRect(0, 0, 1400, 700);
       g.fillStyle = '#000';
       g.font = '90px serif';
       g.textBaseline = 'middle';
       g.fillText(arguments[0], 80, 350);
       return canvas.toDataURL('image/png');`,
      page.words,
    );
    page.path = join(desk, page.file);
    writeFileSync(page.path, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
  }

  // ---- a document, its surface, the pictures dropped on it ----
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Leaves');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.click('.diagram .node.root');
  await app.keys(['Control', 'Shift', 'u']);
  await app.waitFor(SURFACE, 5000);
  await sleep(600);
  const middle = await app.exec(
    `const r = document.querySelector('${SURFACE}').getBoundingClientRect();
     return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`,
  );
  await drop(app, PAGES.map((p) => p.path), middle.x, middle.y);
  let all = await until(() => cards(app), (c) => c.length === 2 && c.every((x) => x.picture));
  check('two pictures dropped on the surface are two elements, each showing its picture', all.length === 2 && all.every((c) => c.picture), JSON.stringify(all));
  const listed = await invoke(app, 'files_list');
  const names = (listed.files ?? []).map((f) => f.name);
  check('their files are among the library’s', PAGES.every((p) => names.includes(p.file)), names.join(' | '));
  await app.screenshot('element-tools-1-dropped');

  // ---- the menu of a picture ----
  await app.click(`${SURFACE} .controls button[aria-label="Show it all"]`);
  await sleep(400);
  await app.click(`${SURFACE} [data-card="${all[0].id}"]`);
  await sleep(200);
  await app.rightClick(`${SURFACE} [data-card="${all[0].id}"]`);
  let items = await menuItems(app);
  check(
    'the menu of a picture offers Edit, Without its details, Read the text and Make text of it',
    ['Edit', 'Without its details', 'Read the text', 'Make text of it'].every((w) => items.some((i) => i.startsWith(w))),
    items.join(' | '),
  );
  await app.press('Escape');
  await sleep(200);

  // ---- gathered, and the menu of the group ----
  await app.click(SURFACE);
  await app.keys(['Control', 'a']);
  await sleep(200);
  await app.keys(['Control', 'g']);
  let cols = await until(() => columns(app), (c) => c.length === 1);
  check('Ctrl+G gathers them under a new element, a stack of two', cols.length === 1 && cols[0].count === '2', JSON.stringify(cols));
  await app.rightClick(`${SURFACE} [data-stack="${cols[0].id}"] [data-stack-head]`);
  items = await menuItems(app);
  check(
    'the menu of the group offers Read the text, Make text of it, Make a PDF and Split the pages…',
    ['Read the text', 'Make text of it', 'Make a PDF', 'Split the pages'].every((w) => items.some((i) => i.startsWith(w))),
    items.join(' | '),
  );
  await app.screenshot('element-tools-2-group-menu');

  // ---- Make text of it ----
  const tools = await invoke(app, 'tools_info', { again: false }).catch(() => null);
  const reads = !!tools?.tesseract && (tools.ocrLanguages ?? []).includes('eng');
  console.log(reads ? 'Tesseract with English is installed: the words are read.' : 'Tesseract with English is not installed.');
  await choose(app, 'Make text of it');
  if (reads) {
    cols = await until(() => columns(app), (c) => c[0]?.count === '4', 60000);
    check('Make text of it puts an element of the words read after each picture', cols[0]?.count === '4', JSON.stringify(cols));
    // Taken apart, what the stack held lies loose as cards, to be read and joined.
    await app.click(`${SURFACE} [data-stack="${cols[0].id}"] [data-stack-head]`);
    await sleep(150);
    await app.keys(['Control', 'Shift', 'g']);
    await until(() => cards(app), (c) => c.length === 4);
    all = await cards(app);
    const texts = all.filter((c) => !c.picture);
    check(
      'named as the picture with (text), with the words read in it',
      texts.length === 2 && texts.every((t) => /\(text\)$/.test(t.name)) && /Achilles|wrath/i.test(texts.map((t) => t.text).join(' ')),
      texts.map((t) => `${t.name}: ${t.text}`).join(' | '),
    );
    await app.screenshot('element-tools-3-text');

    // ---- the two texts joined ----
    await app.click(`${SURFACE} .controls button[aria-label="Show it all"]`);
    await sleep(400);
    await app.click(`${SURFACE} [data-card="${texts[0].id}"]`);
    await app.drag(`${SURFACE} [data-card="${texts[1].id}"]`, { dx: 0, dy: 0 }, { keys: ['Control'] });
    await sleep(200);
    await app.keys(['Control', 'j']);
    const left = await until(() => cards(app), (c) => c.length === 3);
    check('Ctrl+J joins the two elements of words into one', left.length === 3, JSON.stringify(left));
    const joined = (await cards(app)).find((c) => c.id === texts[0].id);
    check(
      'the other’s name stands in its text as a paragraph, before its words',
      !!joined && joined.text.includes(texts[1].name),
      joined?.text ?? '',
    );
    check('a message says the elements are joined', (await messages(app)).some((m) => /2 elements joined/.test(m)), (await messages(app)).join(' | '));
  } else {
    await sleep(1500);
    check('without Tesseract with English, it says so', (await messages(app)).some((m) => /Tesseract|language/i.test(m)), (await messages(app)).join(' | '));
  }

  // ---- a PDF of the group ----
  if (reads) {
    // Gathered again into a stack.
    await app.click(SURFACE);
    await app.keys(['Control', 'a']);
    await sleep(200);
    await app.keys(['Control', 'g']);
    cols = await until(() => columns(app), (c) => c.length === 1);
  }
  await app.rightClick(`${SURFACE} [data-stack="${cols[0].id}"] [data-stack-head]`);
  await menuItems(app);
  await choose(app, 'Make a PDF');
  const said = await until(() => messages(app), (m) => m.some((x) => /A PDF of \d+ pages? is made/.test(x)), 60000);
  check('Make a PDF of the group says how many pages', said.some((x) => /A PDF of \d+ pages? is made/.test(x)), said.join(' | '));
  await app.screenshot('element-tools-4-pdf');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
  await app.quit();
} catch (error) {
  console.error(error);
  checks.push({ name: 'the script stopped', ok: false });
  await app.screenshot('element-tools-failure').catch(() => {});
  await app.close().catch(() => {});
} finally {
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok).length;
console.log(`\n${checks.length - failed} of ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
