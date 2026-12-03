// A book from a stack (`docs/plans/snippets-and-stacks.md`, stage 6; the
// texts, stage 6 of `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`):
// three images of printed words, drawn in the page's canvas, two as PNG and
// one as JPEG, each of its own size, taken in through the test hook as three
// image snippets, with a text snippet of words of its own between the first
// and the second, made a stack; its menu in the list offers Read the text,
// Make text of it and Make a PDF; Read the text reads the three, one after
// another with the line at the foot of the window, and their words are kept
// and found; Make text of it puts after each image a text snippet named as
// the image with (text), with its words, in one step of Undo, which takes all
// three away and Redo brings back; a stack of two text snippets alone offers
// Make a PDF and not Read the text, and makes a PDF of two pages, A4, whose
// words are found; the stack opened alone has the stack's menu at the end of
// its path, whose Make a PDF makes the PDF: the message says four pages (the
// three images and the text between them: the readings of the images are no
// pages of their own, though they stand in the stack), Show opens Files at
// it, named as the stack; it has four pages, the text's the size of the image
// before it, the others of the images' sizes at 300 dots to the inch (the
// canvas says none), its text holds the words of each page, the text's name
// and words on the second, and the JPEG's bytes stand in it as they were;
// and no errors in the page. Where Tesseract with English is not installed,
// the PDF is made without words under the images and the message says so.
// Screenshots in e2e/output/snippets-book-<n>-<what>.png.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
    await sleep(200);
    got = await probe();
  }
  return got;
}

/** What a program says when asked, or null where it is not installed. */
function installed(program, args) {
  try {
    return execFileSync(program, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch {
    return null;
  }
}
const langs = installed('tesseract', ['--list-langs']);
const canRead = !!langs && /^eng$/m.test(langs);
console.log(canRead ? 'Tesseract with English is installed: the words are read.' : 'Tesseract with English is not installed: the PDF is made without words.');

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-book-desk-'));
const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-snippets-book-'));

// The three pages: their names, sizes in pixels, kinds and words.
// The first is as high as a page, so that the text set after it, which takes its size, is one page.
const PAGES = [
  { file: 'Page 1.png', width: 1200, height: 1500, font: 83, type: 'image/png', words: 'Sing the wrath of Achilles', word: 'Achilles' },
  { file: 'Page 2.jpg', width: 1500, height: 600, font: 100, type: 'image/jpeg', words: 'Patroclus went to battle', word: 'Patroclus' },
  { file: 'Page 3.png', width: 900, height: 450, font: 75, type: 'image/png', words: 'Hector tamer of horses', word: 'Hector' },
];
const STACK = 'The Iliad';
// The text snippet of the writer's own, between the first image and the second.
const NOTE = { name: 'A note', words: 'Marginal words about the epithet', heading: 'A note 1' };
const NOTES = 'Notes';

/** The snippets and stacks as the page's test hook reads them. */
const read = (app) => app.exec(`return window.__glaukopisNotebook?.read() ?? null`);
/** The names of what lies directly in a stack, in its order. */
async function namesIn(app, stack) {
  const got = await read(app);
  const s = got?.stacks.find((x) => x.id === stack);
  return (s?.snippets ?? []).map((id) => got.snippets.find((n) => n.id === id)?.name ?? '?');
}
/** The items of the menu open now. */
async function menuItems(app) {
  await app.waitFor('.menu [role="menuitem"]', 3000);
  await sleep(150);
  return app.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((m) => m.textContent.trim())`);
}
/** Chooses an item of the menu open now, by the words it begins with. */
async function choose(app, words) {
  await app.waitFor('.menu [role="menuitem"]', 3000);
  const item = await app.exec(
    `return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).find((m) => m.textContent.trim().startsWith(arguments[0])) ?? null`,
    words,
  );
  if (!item) throw new Error(`no item ${words} in the menu`);
  await app.click(item);
  await sleep(300);
}
/** The words of the messages shown now. */
const messages = (app) => app.exec(`return Array.from(document.querySelectorAll('.toast .message')).map((m) => m.textContent.trim())`);
/** Calls a command of the application, as the page calls it. */
const invoke = (app, command, args = {}) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1])`, command, args);

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');

  // ---- three images of printed words, drawn in the page's canvas ----
  for (const page of PAGES) {
    const url = await app.exec(
      `const [width, height, type, words, font] = arguments;
       const canvas = document.createElement('canvas');
       canvas.width = width;
       canvas.height = height;
       const g = canvas.getContext('2d');
       g.fillStyle = '#fff';
       g.fillRect(0, 0, width, height);
       g.fillStyle = '#000';
       g.font = font + 'px serif';
       g.textBaseline = 'middle';
       g.fillText(words, Math.round(width / 12), Math.round(height / 2));
       return canvas.toDataURL(type, 0.9);`,
      page.width,
      page.height,
      page.type,
      page.words,
      page.font,
    );
    page.path = join(desk, page.file);
    page.bytes = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
    writeFileSync(page.path, page.bytes);
  }
  check('the canvas drew a JPEG and two PNGs', PAGES[1].bytes[0] === 0xff && PAGES[1].bytes[1] === 0xd8 && PAGES[0].bytes[1] === 0x50);

  await app.keys(['Control', '3']);
  await app.waitFor('[data-notebook-empty]', 8000);

  // ---- taken in, and made a stack ----
  await app.execAsync(`await window.__glaukopisNotebook.addFiles(arguments[0]); return null;`, PAGES.map((p) => p.path));
  let got = await until(() => read(app), (r) => r?.snippets.filter((s) => s.kind === 'image').length === 3, 10000);
  const images = PAGES.map((p) => got.snippets.find((s) => s.kind === 'image' && s.image?.name === p.file)?.id);
  check('the three pictures are three image snippets', images.every(Boolean), JSON.stringify(got?.snippets.map((s) => s.image?.name)));
  // Named by when they were taken in, as files added are.
  const named = images.map((id) => got.snippets.find((s) => s.id === id)?.name ?? '?');
  // A text snippet with words of its own, put between the first and the second.
  const [note] = await app.exec(`return window.__glaukopisNotebook.makeSnippets(1, arguments[0], arguments[1])`, NOTE.name, NOTE.words);
  const stack = await app.exec(`return window.__glaukopisNotebook.stack(arguments[0], arguments[1])`, [images[0], note, images[1], images[2]], STACK);
  const order = [named[0], NOTE.heading, named[1], named[2]];
  check('they are made a stack with the text snippet between the first and the second, in their order', (await namesIn(app, stack)).join('|') === order.join('|'), (await namesIn(app, stack)).join(' | '));
  // Made in the first folder: spread out on the surface, where its head has its menu (record 0176).
  await app.spreadOutFolder();
  await app.waitFor(`[data-notebook] [data-stack="${stack}"] [data-stack-head]`, 5000);

  // ---- the stack's menu ----
  await app.rightClick(`[data-notebook] [data-stack="${stack}"] [data-stack-head]`);
  const items = await menuItems(app);
  check('the menu of the stack offers Read the text, Make text of it and Make a PDF', ['Read the text', 'Make text of it', 'Make a PDF'].every((w) => items.includes(w)), items.join(' | '));
  await app.screenshot('snippets-book-1-menu');

  if (canRead) {
    // ---- Read the text, on the stack ----
    await choose(app, 'Read the text');
    const line = await app.exists('[data-notebook-reading]');
    got = await until(
      () => read(app),
      (r) => images.every((id) => PAGES.some((p) => r.snippets.find((s) => s.id === id)?.words.includes(p.word.toLowerCase()))),
      90000,
    );
    const found = images.map((id, i) => got.snippets.find((s) => s.id === id)?.words.includes(PAGES[i].word.toLowerCase()));
    check('Read the text reads every image of the stack, its words kept with each', found.every(Boolean), JSON.stringify(images.map((id) => got.snippets.find((s) => s.id === id)?.words)));
    check('the line at the foot of the window said it while it read', line);
    await app.waitGone('[data-notebook-reading]', 30000).catch(() => {});
    const said = await until(() => messages(app), (m) => m.some((x) => x.startsWith('The text of 3 images')), 5000);
    check('the message says the text of three images is read', said.some((x) => x === 'The text of 3 images is read'), said.join(' | '));

    // ---- Make text of it ----
    await app.rightClick(`[data-notebook] [data-stack="${stack}"] [data-stack-head]`);
    await choose(app, 'Make text of it');
    let names = await until(() => namesIn(app, stack), (n) => n.length === 7, 15000);
    const wanted = [named[0], `${named[0]} (text)`, NOTE.heading, named[1], `${named[1]} (text)`, named[2], `${named[2]} (text)`];
    check('Make text of it puts a text snippet after each image, named as the image with (text)', names.join('|') === wanted.join('|'), names.join(' | '));
    got = await read(app);
    const texts = named.map((n) => got.snippets.find((s) => s.name === `${n} (text)`));
    check('each text snippet is a text, its words those read in its image', texts.every((s, i) => s?.kind === 'text' && s.words.includes(PAGES[i].word.toLowerCase())), JSON.stringify(texts.map((s) => s?.words)));
    check('and keeps them as its first reading', texts.every((s, i) => s?.first?.includes(PAGES[i].word)), JSON.stringify(texts.map((s) => s?.first)));
    check('and says which image it was read from', texts.every((s, i) => s?.about?.readFrom === images[i]), JSON.stringify(texts.map((s) => s?.about)));
    // A message that comes right after another is told with it, as a line of its own.
    const toastWords = () => app.exec(`return Array.from(document.querySelectorAll('.toast')).map((t) => t.textContent.trim()).join(' | ')`);
    const madeText = await until(toastWords, (w) => w.includes('3 text snippets are made'), 5000);
    check('the message says three text snippets are made', madeText.includes('3 text snippets are made'), madeText);
    await sleep(500);
    await app.screenshot('snippets-book-2-text');
    await app.click(`[data-notebook] [data-stack="${stack}"] [data-stack-head]`);
    await sleep(200);
    await app.keys(['Control', 'z']);
    names = await until(() => namesIn(app, stack), (n) => n.length === 3);
    check('Undo takes the three away at once', names.join('|') === order.join('|'), names.join(' | '));
    await app.keys(['Control', 'Shift', 'z']);
    names = await until(() => namesIn(app, stack), (n) => n.length === 7);
    check('and Redo brings them back', names.join('|') === wanted.join('|'), names.join(' | '));
  }

  // ---- a stack of text snippets alone: a PDF with no image to read ----
  const loose = await app.exec(`return window.__glaukopisNotebook.makeSnippets(2, arguments[0], arguments[1])`, 'Loose note', 'Words of the loose note');
  const notes = await app.exec(`return window.__glaukopisNotebook.stack(arguments[0], arguments[1])`, loose, NOTES);
  await app.spreadOutFolder();
  await app.waitFor(`[data-notebook] [data-stack="${notes}"] [data-stack-head]`, 5000);
  await app.rightClick(`[data-notebook] [data-stack="${notes}"] [data-stack-head]`);
  const textual = await menuItems(app);
  check('the menu of a stack of texts offers Make a PDF, and no reading, there being no image', textual.includes('Make a PDF') && !textual.includes('Read the text') && !textual.includes('Make text of it'), textual.join(' | '));
  await choose(app, 'Make a PDF');
  const textsMade = await until(() => messages(app), (m) => m.some((x) => x.startsWith('A PDF of')), 60000);
  check('it makes a PDF of two pages, a page to each text', textsMade.includes('A PDF of 2 pages is made'), textsMade.join(' | '));
  const textsDetail = await app.exec(`return Array.from(document.querySelectorAll('.toast')).map((t) => t.textContent.trim()).join(' | ')`);
  check('and says nothing of Tesseract, which it needs no part of', !textsDetail.includes('Tesseract'), textsDetail);
  const textual_listing = await invoke(app, 'files_list');
  const notesPdf = textual_listing.files.find((f) => f.name === `${NOTES}.pdf`);
  check('the PDF stands among the files, named as the stack', !!notesPdf, textual_listing.files.map((f) => f.name).join(' | '));
  if (notesPdf) {
    const notesFacts = await invoke(app, 'file_facts', { hash: notesPdf.hash });
    check('its two pages are A4', notesFacts.pages === 2 && notesFacts.sizes.every(([w, h]) => Math.abs(w - 595.28) < 0.5 && Math.abs(h - 841.89) < 0.5), JSON.stringify(notesFacts.sizes));
    const notesPages = await invoke(app, 'ocr_text', { path: notesPdf.path, stored: true, from: 0, count: 2 });
    const notesWords = notesPages.map((p) => p.lines.join(' '));
    check('each page has its text’s name and its words, set by the program with no reading', notesWords.every((w, i) => w.includes(`Loose note ${i + 1}`) && w.includes(`Words of the loose note ${i + 1}`)), JSON.stringify(notesWords));
  }
  // The message goes before the next is told, so that it is not taken for it.
  await app.waitGone('.toast', 15000).catch(() => {});

  // ---- the stack opened alone: its menu at the end of its path ----
  await app.rightClick(`[data-notebook] [data-stack="${stack}"] [data-stack-head]`);
  await choose(app, 'Open');
  await app.waitFor(`[data-stack-view="${stack}"]`, 5000);
  check('the stack opened alone has a menu at the end of its path', await app.exists('[data-stack-view-menu]'));
  await app.click('[data-stack-view-menu]');
  const alone = await menuItems(app);
  check('which offers Make a PDF', alone.includes('Make a PDF'), alone.join(' | '));
  await choose(app, 'Make a PDF');
  const making = await app.exists('[data-notebook-making-pdf]');
  const made = await until(() => messages(app), (m) => m.some((x) => x.startsWith('A PDF of')), 120000);
  check('the line at the foot of the window says a PDF is being made', making || made.length > 0);
  check('the message says a PDF of four pages is made: the three images and the text between them, and no page for the readings', made.includes('A PDF of 4 pages is made'), made.join(' | '));
  const detail = await app.exec(`return Array.from(document.querySelectorAll('.toast')).map((t) => t.textContent.trim()).join(' | ')`);
  check(canRead ? 'and says nothing of words missing' : 'and says it has no words, Tesseract not being installed', canRead ? !detail.includes('Tesseract') : detail.includes('Tesseract'), detail);
  await app.screenshot('snippets-book-3-made');

  // ---- Show: Files, at the PDF ----
  await app.exec(
    `const t = Array.from(document.querySelectorAll('.toast')).find((t) => t.querySelector('.message')?.textContent.trim().startsWith('A PDF of'));
     t?.querySelector('.action')?.click(); return null;`,
  );
  await sleep(1500);
  const listing = await invoke(app, 'files_list');
  const pdfs = listing.files.filter((f) => f.name === `${STACK}.pdf`);
  check('a PDF is among the files, named as the stack', pdfs.length === 1, listing.files.map((f) => f.name).join(' | '));
  const pdf = pdfs[0];
  const shown = await app.exec(`return document.body.innerText.includes(arguments[0])`, `${STACK}.pdf`);
  check('Show opens Files, where it stands', shown && (await app.exists('[data-files-view], [data-files]')), String(shown));
  await app.screenshot('snippets-book-4-files');

  // ---- its pages, their sizes, its words ----
  const facts = await invoke(app, 'file_facts', { hash: pdf.hash });
  const sizes = facts.sizes.map(([w, h]) => [Math.round(w * 100) / 100, Math.round(h * 100) / 100]);
  const sizeOf = (p) => [(p.width * 72) / 300, (p.height * 72) / 300];
  // The text, which stands second, takes the size of the image before it.
  const wantedSizes = [PAGES[0], PAGES[0], PAGES[1], PAGES[2]].map(sizeOf);
  check('it has four pages: no page for the readings, which are in the stack', facts.pages === 4, String(facts.pages));
  const near = sizes.length === wantedSizes.length && sizes.every(([w, h], i) => Math.abs(w - wantedSizes[i][0]) < 0.5 && Math.abs(h - wantedSizes[i][1]) < 0.5);
  check('each the size of its image at 300 dots to the inch, in points, the text’s that of the image before it', near, `${JSON.stringify(sizes)} / ${JSON.stringify(wantedSizes)}`);
  const stored = join(dataDir, 'library', pdf.path);
  let bytes = null;
  try {
    bytes = readFileSync(stored);
  } catch {
    bytes = null;
  }
  check('the JPEG stands in the PDF as it was, to the byte', !!bytes && bytes.includes(PAGES[1].bytes), stored);
  {
    const pages = await invoke(app, 'ocr_text', { path: pdf.path, stored: true, from: 0, count: 4 });
    const words = pages.map((p) => p.lines.join(' '));
    // The text is set by the program, and has its words whether or not Tesseract is installed.
    check('the text’s name and words are on the second page', words[1]?.includes(NOTE.heading) && words[1]?.includes(NOTE.words), JSON.stringify(words[1]));
    if (canRead)
      check('the words of each image are on its page', [0, 2, 3].every((page, i) => words[page]?.includes(PAGES[i].word)), JSON.stringify(words));
  }

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.log('FAIL  the script stopped:', error?.message ?? error);
  checks.push({ name: 'the script ran to the end', ok: false });
  await app.screenshot('snippets-book-stopped').catch(() => {});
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
