// From a file read in Glaukopis to the Inbox (docs/plans/the-notebook.md, stage 3, and
// docs/plans/the-inbox-and-surfaces.md, stage 4): a PDF with text (structure.pdf) is taken into
// the library and attached to a reference (Lord 1960), and shown in a side of a document; two
// lines of its first page selected by script and To the Inbox pressed in the bar: a message says
// it was added to the Inbox, with Show, which opens the document made of it; its text is the
// lines joined into running text, it came as read in Glaukopis (how its words first read is not
// kept by a document made of one thing, and is not looked for), and has the reference with the page as its source (what the document holds is read by the hook
// `__glaukopisTakingIn.read`); back in the file, with nothing selected, the button lets a part of
// the page be marked (a crosshair layer over the pages, the button pressed), and a rectangle
// dragged on the page is a document whose text is the picture, with the same source, kept as a
// PNG as nothing is set; Settings › Inbox then has PNG chosen, JPEG is chosen there with its
// quality set to 80 (written into the settings), and a part marked of a picture with grain, which
// a JPEG is smaller than its PNG of, is kept as a JPEG, a file whose first bytes are a JPEG's,
// named with .jpg (the images Glaukopis cuts out follow that setting); Escape gives a marking up;
// a PDF with no reference (shape.pdf) gives its own name as the source, and the page with it; the
// reader of the library's files has the button too; no errors in the page. Screenshots into
// e2e/output/notebook-from-file-<n>-<what>.png.

import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { App, root, sleep } from './harness.mjs';

/** The CRC-32 a PNG puts after each of its chunks. */
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let k = 0; k < 8; k++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

/**
 * A PNG of colour that does not repeat, as a photograph is, 8 bits of each of red, green and blue: a
 * gradient with grain, which a PNG holds in many bytes and a JPEG of 80 in far fewer.
 */
function grainPng(width, height) {
  const rows = [];
  let seed = 1;
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(1 + width * 3);
    for (let x = 0; x < width; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const base = Math.floor((x / width) * 100 + (y / height) * 100);
      row[1 + x * 3] = base + ((seed >>> 24) & 31);
      row[2 + x * 3] = base + ((seed >>> 19) & 31);
      row[3 + x * 3] = base + ((seed >>> 14) & 31);
    }
    rows.push(row);
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head[8] = 8;
  head[9] = 2;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', head),
    pngChunk('IDAT', deflateSync(Buffer.concat(rows))),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

/** The first file in the folder the store keeps a file by its hash in, wherever under `dir` that lies; none where there is none. */
function storedFile(dir, hash) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const at = join(dir, entry.name);
    if (entry.name === hash) {
      const name = readdirSync(at).find((n) => !n.startsWith('.'));
      return name ? join(at, name) : null;
    }
    const found = storedFile(at, hash);
    if (found) return found;
  }
  return null;
}

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const invoke = (app, command, args = {}) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, command, args);
async function until(what, test, ms = 8000) {
  const start = Date.now();
  for (;;) {
    const got = await test();
    if (got) return got;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(120);
  }
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-notebook-from-file-'));
const structure = join(root, 'e2e/fixtures/structure.pdf');
const shape = join(root, 'e2e/fixtures/shape.pdf');
const grainDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-grain-'));
const grain = join(grainDir, 'grain.png');
writeFileSync(grain, grainPng(400, 300));
const side = '[data-file-side]';
const ADDED = 'Added to the Inbox';

/** The first page of the file in the side drawn, with its text over it. */
const pageReady = (app, page = 1) =>
  until(`page ${page} drawn with its text`, () =>
    app.exec(
      `const p = document.querySelector('${side} .page[data-page="' + arguments[0] + '"]');
       return !!(p && p.querySelector('canvas[data-drawn]') && p.querySelectorAll('[data-page-text] .line').length);`,
      page,
    ), 20000);

/**
 * Selects two lines of a page that follow one another, the first holding these words (or
 * the first two lines of the page with words), as a hand would drag over them; gives their
 * words as the text layer has them.
 */
const selectLines = (app, page, words) =>
  app.exec(
    `const lines = Array.from(document.querySelectorAll('${side} [data-page-text="' + arguments[0] + '"] .line'))
       .filter((l) => l.textContent.trim());
     let i = lines.findIndex((l) => l.textContent.includes(arguments[1]));
     if (i < 0 || i + 1 >= lines.length) i = 0;
     const a = lines[i].querySelector('span').firstChild, b = lines[i + 1].querySelector('span').firstChild;
     const range = document.createRange();
     range.setStart(a, 0);
     range.setEnd(b, b.textContent.length);
     const sel = getSelection();
     sel.removeAllRanges();
     sel.addRange(range);
     return [a.textContent, b.textContent];`,
    page,
    words,
  );

/** Two lines joined as what is taken from a file joins them: a word broken at a hyphen mended before a small letter. */
function joined(a, b) {
  const x = a.trim();
  const y = b.trim();
  if (/\p{L}[-\u2010]$/u.test(x)) return /^\p{Ll}/u.test(y) ? x.slice(0, -1) + y : x + y;
  return `${x} ${y}`;
}

/** Waits until no message says that a document was added, so that the next one is told apart. */
const quiet = (app) =>
  until('the last message to go', async () =>
    !(await app.exec(
      `return Array.from(document.querySelectorAll('.toast .message')).some((m) => m.textContent.trim() === arguments[0])`,
      ADDED,
    )), 9000).catch(() => {});

/** The message that a document was added: its words and whether it has Show. */
const told = (app) =>
  until('the message that it was added', () =>
    app.exec(
      `const t = Array.from(document.querySelectorAll('.toast')).find((t) => t.querySelector('.message')?.textContent.trim() === arguments[0]);
       return t ? { message: t.querySelector('.message').textContent.trim(), action: t.querySelector('.action')?.textContent.trim() ?? '' } : null;`,
      ADDED,
    ), 10000);

/** Presses Show in the message, and waits for the document it opens; gives the document's id. */
async function showDocument(app) {
  const button = await app.exec(
    `const t = Array.from(document.querySelectorAll('.toast')).find((t) => t.querySelector('.message')?.textContent.trim() === arguments[0]);
     return t?.querySelector('.action') ?? null;`,
    ADDED,
  );
  await app.click(button);
  await until('the document shown', async () => (await app.exec('return location.hash')).startsWith('#/project/'), 8000);
  await app.waitFor('.text-view', 10000);
  await sleep(600);
  return (await app.exec('return location.hash')).replace(/^#\/project\//, '').split(/[/?]/)[0];
}

/**
 * What a document holds at its top, as the hook reads it: its name, its words, the pictures its
 * text shows, its sources and what is known of it; with the folder it is in.
 */
async function documentHeld(app, id) {
  const [top] = await app.readDocument(id);
  const info = (await invoke(app, 'project_list')).find((p) => p.id === id);
  return top ? { ...top, folder: info?.folder ?? null } : null;
}

let app = await App.launch({ dataDir, keepData: true });
let structureHash = '';
let shapeHash = '';
let fileRoute = '';
try {
  await app.installErrorHook();

  // ---- the library: a reference with the PDF attached, and a PDF of no reference ----
  const bib = readFileSync(join(root, 'e2e/fixtures/sample.bib'), 'utf8');
  await invoke(app, 'import_apply', { plan: await invoke(app, 'import_bib_text', { text: bib }) });
  const taken = await invoke(app, 'files_take_in', { paths: [structure, shape], folder: null, structure: true, ticket: null });
  structureHash = taken.files.find((f) => f.name.startsWith('structure'))?.hash ?? '';
  shapeHash = taken.files.find((f) => f.name.startsWith('shape'))?.hash ?? '';
  check('the two PDFs are taken into the library', structureHash && shapeHash);
  const listing = await invoke(app, 'library_list');
  const singer = listing.entries.find((e) => /Singer of Tales/.test(e.title));
  await invoke(app, 'attachment_add', { id: singer.id, paths: [structure] });

  // ---- a document, and the file with a reference in its side ----
  await app.beginProject();
  await app.type('dialog input', 'From the files');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.execAsync(`window.__glaukopisViewer.show(arguments[0]);`, structureHash);
  await pageReady(app, 1);
  await app.click('[data-viewer-pages]');
  await sleep(300);
  fileRoute = await app.exec('return location.hash');
  check(
    'the bar of the file has To the Inbox',
    (await app.attr(`${side} [data-viewer-bar] [data-viewer-notebook]`, 'aria-label')) === 'To the Inbox',
    String(await app.attr(`${side} [data-viewer-bar] [data-viewer-notebook]`, 'aria-label')),
  );
  const order = await app.exec(
    `return Array.from(document.querySelectorAll('${side} [data-viewer-bar] button')).map((b) => b.hasAttribute('data-viewer-places') ? 'places' : b.hasAttribute('data-viewer-notebook') ? 'notebook' : b.hasAttribute('data-viewer-print') ? 'print' : '').filter(Boolean).join(',')`,
  );
  check('after the bookmark and before print', order === 'places,notebook,print', order);

  // ---- words selected, to the Inbox ----
  const [lineA, lineB] = await selectLines(app, 1, 'Lorem ipsum');
  const expected = joined(lineA, lineB);
  await app.screenshot('notebook-from-file-1-selected');
  await app.click(`${side} [data-viewer-notebook]`);
  const message = await told(app);
  check('a message says it was added to the Inbox, with Show', message.message === ADDED && message.action === 'Show', JSON.stringify(message));
  check(
    'the view of the file stays, the words still selected',
    (await app.exists(`${side} .page[data-page="1"]`)) && (await app.exec('return getSelection().toString().length > 0')),
  );
  check('no part of the page is being marked', !(await app.exists('[data-mark-part]')));
  const wordsDocument = await documentHeld(app, await showDocument(app));
  check('Show opens the document, which is in the Inbox', wordsDocument?.folder === 'inbox', JSON.stringify(wordsDocument?.folder));
  check(
    'its text is the two lines as running text, in one paragraph',
    wordsDocument?.words.trim() === expected && !wordsDocument.words.trim().includes('\n'),
    `${JSON.stringify(wordsDocument?.words)} / ${JSON.stringify(expected)}`,
  );
  // The file stays in its side, and the document is shown in the other: whichever text shows them.
  check(
    'and the document shown shows them',
    await until(
      'the words in a text',
      () => app.exec(`return Array.from(document.querySelectorAll('.text-view')).some((v) => v.textContent.includes(arguments[0]))`, expected.slice(0, 20)),
      5000,
    ).then(() => true, () => false),
  );
  check('no word is marked as taken in', !(await app.exists('.text-view span.taken[data-passage]')));
  check(
    'it came as read in Glaukopis, with one source',
    wordsDocument?.about?.way === 'read' && wordsDocument.sources.length === 1,
    JSON.stringify(wordsDocument),
  );
  check(
    'whose source is the reference, with the page',
    wordsDocument?.sources[0]?.sort === 'reference' && !!wordsDocument.sources[0].reference && /^\S+$/.test(wordsDocument.sources[0].locator ?? ''),
    JSON.stringify(wordsDocument?.sources),
  );
  await app.screenshot('notebook-from-file-2-words');

  // ---- nothing selected: a part of the page marked ----
  await app.go(fileRoute);
  await app.waitFor(side, 10000);
  await pageReady(app, 1);
  await app.exec('getSelection().removeAllRanges()');
  await quiet(app);
  await app.click(`${side} [data-viewer-notebook]`);
  await app.waitFor(`${side} [data-mark-part]`, 3000);
  check('with nothing selected, the button lets a part of the page be marked', true);
  check('and stands pressed while it is', (await app.attr(`${side} [data-viewer-notebook]`, 'aria-pressed')) === 'true');
  const cursor = await app.exec(`return getComputedStyle(document.querySelector('${side} [data-mark-part]')).cursor`);
  check('the pointer is a crosshair over the pages', cursor === 'crosshair', cursor);
  // Escape gives it up; the button again begins it anew.
  await app.press('Escape');
  await app.waitGone(`${side} [data-mark-part]`, 3000);
  check('Escape gives the marking up', (await app.attr(`${side} [data-viewer-notebook]`, 'aria-pressed')) === 'false');
  check('and the file stays shown', await app.exists(side));
  await app.click(`${side} [data-viewer-notebook]`);
  await app.waitFor(`${side} [data-mark-part]`, 3000);
  await app.screenshot('notebook-from-file-3-marking');
  // Dragged from over a line near the top of the first page, down and to the right.
  const from = await app.exec(
    `return Array.from(document.querySelectorAll('${side} [data-page-text="1"] .line')).find((l) => l.textContent.trim() && l.getBoundingClientRect().top > 0) ?? null`,
  );
  await app.drag(from, { dx: 160, dy: 90 });
  await told(app);
  check('a part marked is sent, and the message says so', true);
  check('the marking ends', !(await app.exists('[data-mark-part]')));
  const picture = await documentHeld(app, await showDocument(app));
  check(
    'it is a document whose text is the picture, which came as read in Glaukopis',
    picture?.pictures.length === 1 && !picture.words.trim() && picture.about?.way === 'read' && picture.folder === 'inbox',
    JSON.stringify(picture),
  );
  check(
    'with the same source: the reference and the page',
    picture?.sources.length === 1 &&
      picture.sources[0]?.reference === wordsDocument?.sources[0]?.reference &&
      picture.sources[0]?.locator === wordsDocument?.sources[0]?.locator,
    JSON.stringify([picture?.sources, wordsDocument?.sources]),
  );
  check(
    'as nothing is set, the part is kept as a PNG',
    !!picture?.pictures[0] && !!storedFile(dataDir, picture.pictures[0])?.endsWith('.png'),
    String(picture?.pictures[0] ? storedFile(dataDir, picture.pictures[0]) : null),
  );
  await sleep(600);
  await app.screenshot('notebook-from-file-4-picture');

  // ---- Settings › Inbox: the images cut out are kept as a JPEG of 80 ----
  const savedImages = () => {
    try {
      return JSON.parse(readFileSync(join(dataDir, 'settings.json'), 'utf8')).snippetImages ?? null;
    } catch {
      return null;
    }
  };
  await app.keys(['Control', ',']);
  await app.waitForText('dialog[open] header h2', 'Settings');
  await app.waitFor('[data-inbox] [data-images-cut]', 5000);
  await app.exec(`document.querySelector('[data-inbox]').scrollIntoView({ block: 'center' }); return null;`);
  check('the section of the settings is called Inbox', (await app.text('[data-inbox] h2')).trim() === 'Inbox', await app.text('[data-inbox] h2'));
  const chosen = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('[data-images-cut] [role="radio"]')).filter((b) => b.getAttribute('aria-checked') === 'true').map((b) => b.textContent.trim()).join()`,
    );
  check('Settings › Inbox has PNG chosen, as nothing is set, and no quality', (await chosen()) === 'PNG' && !(await app.exists('[data-images-quality]')), await chosen());
  await app.clickText('[data-images-cut] [role="radio"]', 'JPEG');
  await app.waitFor('[data-images-quality]', 3000);
  const standard = await app.exec(`return document.querySelector('[data-images-quality]').value`);
  check('JPEG chosen shows its quality, 90 where none is set', (await chosen()) === 'JPEG' && standard === '90', `${await chosen()} ${standard}`);
  await app.click('[data-images-quality]');
  await app.keys(['Control', 'a']);
  await app.keys('80');
  await app.press('Tab');
  await until('the setting written', () => {
    const now = savedImages();
    return now?.format === 'jpeg' && now.quality === 80;
  }, 6000).catch(() => {});
  check('JPEG of 80 is written into the settings', savedImages()?.format === 'jpeg' && savedImages()?.quality === 80, JSON.stringify(savedImages()));
  await app.screenshot('notebook-from-file-4a-jpeg-set');
  await app.press('Escape');
  await app.waitGone('dialog[open]');

  // ---- a part marked of a picture with grain is kept as a JPEG ----
  const grainTaken = await invoke(app, 'files_take_in', { paths: [grain], folder: null, structure: true, ticket: null });
  const grainHash = grainTaken.files.find((f) => f.name.startsWith('grain'))?.hash ?? '';
  check('a picture with grain is taken into the library', !!grainHash);
  await app.go(fileRoute);
  await app.waitFor(side, 10000);
  await quiet(app);
  await app.execAsync(`window.__glaukopisViewer.show(arguments[0]);`, grainHash);
  const canvasOf = `${side} [data-viewer-image] canvas`;
  await until('the picture drawn', () => app.exec(`const c = document.querySelector(arguments[0]); return c?.dataset.drawn ? c.width : 0`, canvasOf), 15000);
  await app.exec('getSelection().removeAllRanges()');
  await app.click(`${side} [data-viewer-notebook]`);
  await app.waitFor(`${side} [data-mark-part]`, 3000);
  // A part of the picture, around its middle.
  await app.drag(canvasOf, { dx: 140, dy: 90 }, { fromX: -70, fromY: -45 });
  await told(app);
  const jpeg = await documentHeld(app, await showDocument(app));
  const stored = jpeg?.pictures[0] ? storedFile(dataDir, jpeg.pictures[0]) : null;
  check(
    'with JPEG of 80 set, the part marked is a document whose picture is kept as a JPEG, named with .jpg',
    jpeg?.pictures.length === 1 && !!stored?.endsWith('.jpg'),
    `${JSON.stringify(jpeg?.pictures)} ${stored}`,
  );
  const head = stored ? readFileSync(stored).subarray(0, 3) : Buffer.alloc(0);
  check('and the file the store keeps is a JPEG', head.equals(Buffer.from([0xff, 0xd8, 0xff])), `${stored} ${head.toString('hex')}`);
  check('while the part kept before is as it was, a PNG', !!picture?.pictures[0] && !!storedFile(dataDir, picture.pictures[0])?.endsWith('.png'));
  await sleep(600);
  await app.screenshot('notebook-from-file-4b-jpeg');

  // ---- a file of no reference: its own name, and the page ----
  await app.go(fileRoute);
  await app.waitFor(side, 10000);
  await quiet(app);
  await app.execAsync(`window.__glaukopisViewer.show(arguments[0]);`, shapeHash);
  await until('the file of no reference shown', () => app.exec(`return document.querySelector('${side}')?.dataset.fileSide === arguments[0]`, shapeHash), 10000);
  await pageReady(app, 1);
  await selectLines(app, 1, 'Every page has a shape');
  await app.click(`${side} [data-viewer-notebook]`);
  await told(app);
  const plain = await documentHeld(app, await showDocument(app));
  check(
    'a file of no reference gives its own name as the source',
    plain?.sources.length === 1 && plain.sources[0]?.sort === 'file' && plain.sources[0].name === 'shape.pdf',
    JSON.stringify(plain?.sources),
  );
  // The page stands as the place in the file, a page as a locator without a label means.
  check('and the page with it', plain?.sources[0]?.locator === '1', JSON.stringify(plain?.sources[0]));
  await app.screenshot('notebook-from-file-5-no-reference');

  // ---- the reader of the library's files has the button too ----
  await app.go('#/files');
  await app.waitFor(`[data-file-list] [data-hash="${shapeHash}"]`, 10000);
  await app.click(`[data-file-list] [data-hash="${shapeHash}"]`);
  await app.waitFor(`.file-pane[data-file="${shapeHash}"] [data-action="view"]`, 5000);
  await app.click(`.file-pane[data-file="${shapeHash}"] [data-action="view"]`);
  await app.waitFor('[data-reader] [data-viewer-notebook]', 10000);
  check('the file read in the library has To the Inbox in its bar', (await app.attr('[data-reader] [data-viewer-notebook]', 'aria-label')) === 'To the Inbox');
  await app.exec('getSelection().removeAllRanges()');
  await app.click('[data-reader] [data-viewer-notebook]');
  await app.waitFor('[data-reader] [data-mark-part]', 3000).catch(() => {});
  check('where it marks a part of the page as well', await app.exists('[data-reader] [data-mark-part]'));
  await app.screenshot('notebook-from-file-6-reader');
  await app.press('Escape');
  await sleep(300);
  check('Escape gives the marking up there, and the file stays read', !(await app.exists('[data-mark-part]')) && (await app.exists('[data-reader]')));

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.log('FAIL  the run stopped:', error?.message ?? error);
  checks.push({ name: 'the run ran to the end', ok: false });
  await app.screenshot('notebook-from-file-stopped').catch(() => {});
  console.log('page errors:', JSON.stringify(await app.pageErrors().catch(() => [])).slice(0, 2000));
} finally {
  await app.close().catch(() => {});
  if (!process.env.GLAUKOPIS_E2E_KEEP) {
    rmSync(grainDir, { recursive: true, force: true });
    rmSync(dataDir, { recursive: true, force: true });
    rmSync(`${dataDir}-config`, { recursive: true, force: true });
  }
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
