// The pages of a document in the window (typesetting anew, step 8): Pages as a
// third view of a side; the pages made, drawn and scrolled, only those near the
// view in the page; two beside each other, one under another, larger and
// smaller; a double click on a word opens the text beside the pages with that
// word selected, and one on the sign of a note its note; what is written there
// is on the pages a moment after, and the page that is read stays where it is;
// a paragraph of the text shown on its page; the side turned to its text and
// back at the place that was read; a picture whose file is gone told of; and
// where the pages were left kept when the application is opened again.
//
//     node e2e/pages.mjs            a small book
//     node e2e/pages.mjs long       a book of some 500 pages, measured as well
import { copyFileSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, Key, root, sleep } from './harness.mjs';

const long = process.argv[2] === 'long';

/**
 * Says what the child that makes the pages holds in memory, once it has been asked nothing for a moment and
 * has given back what it holds nothing in (step 27f of the typesetting).
 */
async function held(when) {
  await sleep(1500);
  const child = app.memory().find((p) => p.name === 'pages-serve');
  const mb = (kb) => `${Math.round(kb / 1024)} MB`;
  console.log(`      ${when}: the child of the pages holds ${child ? `${mb(child.rss)}, ${mb(child.anonymous)} of it its own` : 'nothing'}`);
}
const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-pages-'));
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));

const sentences = [
  'It is a truth universally acknowledged, that a single man in possession of a good fortune must be in want of a wife.',
  'However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families.',
  'What is his name, and is he married or single, and how can it affect them at all?',
  'The business of her life was to get her daughters married; its solace was visiting and news.',
  'Mr. Bennet was among the earliest of those who waited on him, and had always intended to visit him.',
];
const chapters = long ? 60 : 6;
const paragraphs = long ? 60 : 14;
let book = '---\ntitle: A book to be read\n---\n\n';
for (let c = 1; c <= chapters; c++) {
  book += `# Chapter ${c}\n\n`;
  if (c === 2) book += '![The harbour at noon](Harbour.jpg)\n\n';
  for (let p = 1; p <= paragraphs; p++) {
    const words = [0, 1, 2, 3].map((n) => sentences[(c + p + n) % sentences.length]).join(' ');
    const own = `Paragraph${c}x${p} begins here. `;
    book += `${own}${words}${p % 5 === 0 ? `^[Notewords${c}x${p} say something of it.]` : ''}\n\n`;
  }
}
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(desk, 'Harbour.jpg'));
writeFileSync(join(desk, 'book.md'), book);

const scroller = `document.querySelector('.pages-view .scroller')`;
/** What is seen of the pages. */
const shown = (app) =>
  app.exec(`
    const s = ${scroller};
    if (!s) return null;
    const box = s.getBoundingClientRect();
    const drawn = Array.from(s.querySelectorAll('[data-page]'));
    const within = drawn.filter((p) => { const b = p.getBoundingClientRect(); return b.bottom > box.top + 4 && b.top < box.bottom - 4; });
    return {
      count: Number(document.querySelector('.pages-view').dataset.pages),
      there: drawn.map((p) => Number(p.dataset.page)),
      seen: within.map((p) => Number(p.dataset.page)),
      pictures: within.filter((p) => p.querySelector('canvas[data-drawn]')).length,
      top: Math.round(s.scrollTop),
      high: Math.round(s.scrollHeight),
      widths: within.map((p) => Math.round(p.getBoundingClientRect().width)),
      lefts: within.map((p) => Math.round(p.getBoundingClientRect().left - box.left)),
      name: within[0]?.getAttribute('aria-label') ?? null,
    };`);
const until = async (what, fn, ms = 15000) => {
  const began = Date.now();
  for (;;) {
    const got = await fn();
    if (got) return got;
    if (Date.now() - began > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(80);
  }
};
const drawn = (app) =>
  until('the pages in view to be drawn', async () => {
    const s = await shown(app);
    return s?.seen.length && s.pictures === s.seen.length ? s : null;
  }, 60000);
/** Where a word stands on the pages in view, as the window's own map has it, in pixels of the window. */
const wordAt = (app, start) =>
  app.execAsync(
    `const s = ${scroller};
     const box = s.getBoundingClientRect();
     for (const page of s.querySelectorAll('[data-page]')) {
       const b = page.getBoundingClientRect();
       if (b.bottom < box.top || b.top > box.bottom) continue;
       const found = await window.__glaukopisPages.word(Number(page.dataset.page), arguments[0]);
       for (const at of found) {
         const x = b.left + (at.x / at.page.width) * b.width, y = b.top + (at.y / at.page.height) * b.height;
         if (y > box.top + 10 && y < box.bottom - 10) return { x: Math.round(x), y: Math.round(y), page: Number(page.dataset.page) };
       }
     }
     return null;`,
    start,
  );
/** Two presses at a place of the window. */
const doubleClickAt = (app, { x, y }) =>
  app.exec(
    `const el = document.elementFromPoint(arguments[0], arguments[1]);
     const at = { bubbles: true, cancelable: true, view: window, clientX: arguments[0], clientY: arguments[1] };
     for (const name of ['pointermove', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick'])
       el.dispatchEvent(name.startsWith('pointer') ? new PointerEvent(name, at) : new MouseEvent(name, at));
     return el.className;`,
    x,
    y,
  );
const selected = (app) =>
  app.exec(
    `const a = document.activeElement; return { words: String(getSelection()), writing: !!a?.closest?.('.ProseMirror'), note: !!a?.closest?.('.note-panel, .popover') };`,
  );

let app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true });
try {
  await app.installErrorHook();
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Read as pages');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(300);
  const at = await app.exec(
    `const r = document.querySelector('.project .work .panes').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }`,
  );
  await app.execAsync(
    `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
     const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
     await emit('tauri://drag-enter', { paths: arguments[0], position });
     await emit('tauri://drag-over', { position });
     await emit('tauri://drag-drop', { paths: arguments[0], position });`,
    [join(desk, 'book.md')],
    at.x,
    at.y,
  );
  await app.waitFor('dialog [data-fact="words"]', 30000);
  await app.clickText('dialog footer button', 'Bring it in');
  await until('the book', () => app.exec(`return !document.querySelector('dialog[open]')`), 60000);
  await app.waitFor('.text-view .section', 15000);
  await sleep(1500);
  // The whole document, from its top.
  if (!(await app.exec(`return !!${app.path}?.querySelector('[data-crumb="project"][data-crumb-last]')`)))
    await app.click(await app.exec(`return ${app.path}.querySelector('[data-crumb="project"]')`));
  await sleep(600);

  // --- the pages ---
  const began = Date.now();
  await app.view('pages');
  let s = await drawn(app);
  console.log(`      the first pages are seen after ${Date.now() - began} ms, of ${s.count}`);
  await app.screenshot('pages-first');
  check('the pages are made and drawn', s.count > (long ? 300 : 8), `${s.count} pages, seen ${s.seen}`);
  check('only those near the view are there', s.there.length <= 10, `${s.there.length} of ${s.count}`);
  check('a page says its name', /^Page /.test(s.name ?? ''), s.name);

  await app.exec(`const s = ${scroller}; s.scrollTop = s.scrollHeight / 2;`);
  await sleep(200);
  s = await drawn(app);
  await app.screenshot('pages-middle');
  check('two stand beside each other', s.seen.length >= 2 && s.lefts[0] !== s.lefts[1], JSON.stringify(s.lefts));
  if (long) await held('the pages made and shown');
  check('the left one is even', s.seen[0] % 2 === 0, `${s.seen}`);

  // --- to the text ---
  const word = 'Paragraph';
  const place = await until('a word on the pages', () => wordAt(app, word), 8000);
  await doubleClickAt(app, place);
  await until('the text beside', () => app.exec(`return document.querySelectorAll('[data-side-key]').length === 2 && !!document.querySelector('.text-view .ProseMirror')`), 10000);
  const there = await until('the word selected', async () => {
    const now = await selected(app);
    return now.words.startsWith(word) ? now : null;
  }, 10000).catch(() => selected(app));
  await sleep(500);
  await app.screenshot('pages-beside-text');
  check('a double click selects the word in the text beside', /^Paragraph\d+x\d+$/.test(there.words) && there.writing, JSON.stringify(there));
  s = await drawn(app);
  check('the page that was read is still in view', s.seen.includes(place.page), `${place.page} in ${s.seen}`);

  // --- what is written is on the pages ---
  const before = await shown(app);
  await app.keys([Key.ArrowRight]);
  const stamp = () => app.exec(`return window.__glaukopisPages.stamps()[arguments[0] - 1]`, place.page);
  const times = [];
  for (const letters of ['quickly ', 'written ', 'words ']) {
    const was = await stamp();
    await app.keys(letters);
    // From the last letter on: the page is another, and has been drawn.
    const from = Date.now();
    await until(`${letters}on the pages`, async () => (await stamp()) !== was, 20000);
    times.push(Date.now() - from);
    await sleep(100);
  }
  check('what is written is on the pages a moment after', !!(await wordAt(app, 'written')) && !!(await wordAt(app, 'words')), `${times} ms after the last letter`);
  if (long) await held('three words written');
  const after = await drawn(app);
  check('and the page read stays where it was', after.seen[0] === before.seen[0] && Math.abs(after.top - before.top) < 4, `${before.seen} at ${before.top}, ${after.seen} at ${after.top}`);
  await app.screenshot('pages-written');

  // --- a note ---
  const sign = await wordAt(app, 'Notewords');
  if (sign) {
    await doubleClickAt(app, sign);
    const note = await until('the note', async () => {
      const now = await selected(app);
      return now.words.startsWith('Notewords') ? now : null;
    }, 8000).catch(() => selected(app));
    await app.screenshot('pages-note');
    check('a word of a note is selected in the note', note.words.startsWith('Notewords'), JSON.stringify(note));
    await app.press('Escape');
  } else check('a note is on the pages in view', false);

  // --- from the text to its page ---
  await app.exec(`const t = document.querySelector('.text-view .scroll, .text-view'); t.scrollTop = 0;`);
  await sleep(400);
  await app.exec(`const p = [...document.querySelectorAll('.text-view p')].find((p) => p.textContent.startsWith('Paragraph1x2')); p?.scrollIntoView({ block: 'center' });`);
  await sleep(300);
  await app.click(await app.exec(`return [...document.querySelectorAll('.text-view p')].find((p) => p.textContent.startsWith('Paragraph1x2'))`));
  await sleep(400);
  await app.rightClick(await app.exec(`return [...document.querySelectorAll('.text-view p')].find((p) => p.textContent.startsWith('Paragraph1x2'))`));
  await app.clickText('.menu [role="menuitem"]', 'Show on the page');
  await until('the page of the paragraph', () => wordAt(app, 'Paragraph1x2'), 10000);
  await sleep(150);
  check('the place is lit', await app.exec(`return !!document.querySelector('[data-lit]')`));
  await app.screenshot('pages-shown-on-page');
  s = await drawn(app);
  check('a paragraph is shown on its page', s.seen[0] <= 3, `${s.seen}`);


  // --- one side, turned between its text and its pages at the place read ---
  await app.exec(`document.querySelectorAll('[data-close-side]')[1]?.click();`);
  await until('one side', () => app.exec(`return document.querySelectorAll('[data-side-key]').length === 1`));
  await app.exec(`const s = ${scroller}; s.scrollTop = s.scrollHeight * 0.6;`);
  await sleep(300);
  await drawn(app);
  const read = await app.execAsync(
    `const s = ${scroller}; const box = s.getBoundingClientRect();
     for (const page of s.querySelectorAll('[data-page]')) {
       const b = page.getBoundingClientRect();
       if (b.bottom < box.top + 60) continue;
       const found = (await window.__glaukopisPages.word(Number(page.dataset.page), 'Paragraph')).filter((at) => b.top + (at.y / at.page.height) * b.height > box.top);
       if (found.length) return Number(page.dataset.page);
     }
     return 0;`,
  );
  await app.click(await app.exec(`return ${scroller}`));
  await app.keys(['Control', 't']);
  await app.waitFor('.text-view .section', 10000);
  await sleep(700);
  const atTop = await app.exec(`
    const t = document.querySelector('.text-view');
    const s = [...t.querySelectorAll('*')].find((e) => e.scrollHeight > e.clientHeight + 50 && getComputedStyle(e).overflowY !== 'visible') ?? t;
    const top = s.getBoundingClientRect().top;
    return [...t.querySelectorAll('p')].find((p) => p.getBoundingClientRect().bottom > top + 10)?.textContent.slice(0, 40) ?? null;`);
  await app.screenshot('pages-turned-to-text');
  await app.keys(['Control', 't']);
  s = await drawn(app);
  await sleep(300);
  s = await shown(app);
  await app.screenshot('pages-turned-back');
  check('turned to its text and back, a side is where it was read', s.seen.some((n) => Math.abs(n - read) <= 1), `page ${read}, text at “${atTop}”, pages ${s.seen}`);

  // --- sizes ---
  const wide = (await shown(app)).widths[0];
  await app.click(await app.exec(`return ${scroller}`));
  await app.keys(['Control', '-']);
  await sleep(400);
  const less = (await shown(app)).widths[0];
  await app.keys(['Control', '0']);
  await sleep(400);
  check('Ctrl and minus makes them smaller, Ctrl and 0 as they were', less < wide && Math.abs((await shown(app)).widths[0] - wide) <= 1, `${wide}, ${less}`);
  await app.screenshot('pages-again');

  // --- left and opened again, a picture's file gone meanwhile ---
  const left = await shown(app);
  await sleep(1500);
  console.log((await app.pageErrors()).join('\n'));
  check('nothing failed in the page', (await app.pageErrors()).length === 0);
  await app.quit();
  const files = readdirSync(dataDir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && /\.jpe?g$/i.test(f.name));
  for (const f of files) rmSync(join(f.parentPath, f.name));
  app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true });
  s = await until('the pages again', () => drawn(app), 30000);
  check('opened again, the pages are where they were left', s.seen[0] === left.seen[0], `${left.seen}, ${s.seen}`);
  const remarks = await app.exec(`return document.querySelector('[data-pages-trouble]')?.dataset.pagesTrouble ?? null`);
  check('a picture whose file is gone is told of', /1/.test(remarks ?? ''), `${files.length} files taken away, ${remarks}`);
  if (remarks) {
    await app.click('[data-pages-trouble]');
    await sleep(400);
    await app.screenshot('pages-trouble');
  }
} catch (error) {
  console.error(error);
  checks.push({ name: String(error), ok: false });
  await app.screenshot('pages-failed').catch(() => {});
  console.log((await app.pageErrors().catch(() => [])).join('\n'));
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
