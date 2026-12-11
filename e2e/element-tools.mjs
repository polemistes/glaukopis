// The tools of pictures on the elements of a document (stage 8 of the plan of
// a general writing program): two pictures of printed words, drawn in the
// page's canvas, each dropped on an element in the diagram of a document,
// are the text of that element, which is a picture from then, and their
// files are among the library's; the menu of a picture offers Edit and
// Without its details; the menu of the element they stand under, a group,
// offers Read the text, Make text of it, Make a PDF and Split the pages…;
// Make text of it puts an element of the words read after each picture
// (where Tesseract with English is installed; else it says so); two
// elements of words joined by Ctrl+J are one, the other's name a paragraph
// of its text; Make a PDF of the group says how many pages; and no errors in
// the page. Screenshots in e2e/output/element-tools-<n>-<what>.png.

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
const PAGES = [
  { file: 'Leaf 1.png', element: 'Leaf 1', words: 'Sing the wrath of Achilles' },
  { file: 'Leaf 2.png', element: 'Leaf 2', words: 'Hector tamer of horses' },
];

/** The elements drawn in the diagram, by name, in the order they are drawn. */
const nodes = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('.diagram .node')).map((n) => ({
       id: n.dataset.node, name: n.querySelector('.caption .name')?.textContent.trim() ?? '', picture: !!n.querySelector('img') }))`,
  );
/** The node of an element in the diagram, by its name. */
const node = (app, name) =>
  app.exec(
    `return Array.from(document.querySelectorAll('.diagram .node')).find((n) => n.querySelector('.caption .name')?.textContent.trim() === arguments[0]) ?? null`,
    name,
  );
/** The middle of an element of the page, as a point of the window. */
const middleOf = (app, el) =>
  app.exec(`const r = arguments[0].getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }`, el);
/** Writes an element of a name under the element in view, or under the one named, in the text. */
async function addElement(app, name, under = null) {
  await app.view('text');
  if (under) await app.elementMenu(under, 'Add child element');
  else await app.newElementUnder();
  // The name is written once its field has the cursor.
  await sleep(600);
  await app.keys(name);
  await app.press('Enter');
  await sleep(500);
  await app.press('Escape');
  await sleep(300);
}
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

  // ---- a document with a group of two elements, and a picture dropped on each in the diagram ----
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Leaves');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await addElement(app, 'Pages');
  for (const page of PAGES) await addElement(app, page.element, 'Pages');
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(600);
  for (const page of PAGES) {
    const at = await middleOf(app, await node(app, page.element));
    await drop(app, [page.path], at.x, at.y);
    await sleep(1500);
  }
  const listed = await until(
    () => invoke(app, 'files_list'),
    (l) => PAGES.every((p) => (l.files ?? []).some((f) => f.name === p.file)),
    15000,
  );
  const names = (listed.files ?? []).map((f) => f.name);
  check('the files of two pictures dropped on two elements are among the library’s', PAGES.every((p) => names.includes(p.file)), names.join(' | '));
  await app.screenshot('element-tools-1-dropped');

  // ---- the menu of a picture ----
  await app.rightClick(await node(app, 'Leaf 1'));
  let items = await menuItems(app);
  check(
    'an element whose text is one picture is a picture: its menu offers Edit, Without its details, Read the text and Make text of it',
    ['Edit', 'Without its details', 'Read the text', 'Make text of it'].every((w) => items.some((i) => i.startsWith(w))),
    items.join(' | '),
  );
  await app.closeMenu();

  // ---- the menu of the group ----
  await app.rightClick(await node(app, 'Pages'));
  items = await menuItems(app);
  check(
    'the menu of the element they stand under offers Read the text, Make text of it, Make a PDF and Split the pages…',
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
    const isText = (n) => /\(text\)$/.test(n.name);
    let all = await until(() => nodes(app), (n) => n.filter(isText).length === 2, 60000);
    const order = all.map((n) => n.name).filter((n) => n.startsWith('Leaf'));
    check(
      'Make text of it puts an element of the words read after each picture, named as the picture with (text)',
      order.length === 4 && PAGES.every((p) => order[order.indexOf(p.element) + 1] === `${p.element} (text)`),
      JSON.stringify(all.map((n) => n.name)),
    );
    await app.view('text');
    await sleep(600);
    const read = await app.exec(`return document.querySelector('.text-view')?.textContent ?? ''`);
    check('with the words read in it', /Achilles|wrath/i.test(read) && /Hector|horses/i.test(read), read.replace(/\s+/g, ' ').slice(0, 300));
    await app.screenshot('element-tools-3-text');

    // ---- the two texts joined ----
    await app.view('diagram');
    await app.waitFor('.diagram .node.root', 8000);
    await sleep(500);
    await app.click(await node(app, 'Leaf 1 (text)'));
    await app.drag(await node(app, 'Leaf 2 (text)'), { dx: 0, dy: 0 }, { keys: ['Control'] });
    await sleep(200);
    await app.keys(['Control', 'j']);
    all = await until(() => nodes(app), (n) => n.filter(isText).length === 1);
    check('Ctrl+J joins the two elements of words into one', all.filter(isText).length === 1, JSON.stringify(all.map((n) => n.name)));
    await app.view('text');
    await sleep(500);
    const joined = await app.exec(`return document.querySelector('.text-view')?.textContent ?? ''`);
    // The one that stands keeps its name over its text; the other's name is a paragraph in it.
    check('the other’s name stands in its text as a paragraph', (joined.match(/Leaf \d \(text\)/g) ?? []).length === 2 && /Hector|horses/i.test(joined) && /Achilles|wrath/i.test(joined), joined.replace(/\s+/g, ' ').slice(0, 300));
    check('a message says the elements are joined', (await messages(app)).some((m) => /2 elements joined/.test(m)), (await messages(app)).join(' | '));
    await app.view('diagram');
    await app.waitFor('.diagram .node.root', 8000);
    await sleep(500);
  } else {
    await sleep(1500);
    check('without Tesseract with English, it says so', (await messages(app)).some((m) => /Tesseract|language/i.test(m)), (await messages(app)).join(' | '));
  }

  // ---- a PDF of the group ----
  await app.rightClick(await node(app, 'Pages'));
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
