// The images of a stack split together (record 0137; stage 5 of
// docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md). A PDF of five
// scans is made a stack (Pages to Snippets…): a cover, higher than wide; two
// double pages with their gutter at 0.46 and at 0.5; a wide page of text with
// no fold in it, which the finder cannot be sure of; and a third double page.
//
// 1. the menu of the stack, opened alone, has Split the pages…;
// 2. the view takes the page's place; the folds are found: the cover is not
//    to be split, the others are, the lines stand where the folds are, the
//    wide page of text is marked as not sure, and the top counts them;
// 3. a line moved by its keys is no longer marked; a mark pressed changes
//    whether an image is split; Same place for all puts the lines at the
//    median; two presses on an image show it large, with the way to the
//    next, and back;
// 4. the right page first and a little cut away, then Split: a new stack
//    beside the old, named Book (pages), holds in order the cover, the two
//    halves of each double page, the right half first, the wide page whole;
//    the halves are made from their pages, the old stack stays as it was, the
//    message says eight pages are made, with Show;
// 5. one Undo takes the new stack away; Cancel and Escape leave the view
//    with nothing made;
// 6. (the plan of the surface anew, part 6) Split the pages… is offered on
//    a stack alone: not in the menu of one picture, nor of a folder; a PDF
//    of two double pages made a stack, placed on the surface of Snippets and
//    split from its menu there, gives a stack of four lying beside it;
// 7. no errors in the page.
//
// And, for record 0138 (later stage 7): the choice Straighten each page is
// there, on at first, and can be turned off and on again; the drawn scans
// lie straight, so no image is drawn turned by an angle far from nothing
// (each angle found is at most a few tenths of a degree). The crooked pages
// that give the choice something to do are tried in straighten.mjs and in the
// tests beside the code.
//
// Screenshots in e2e/output/split-pages-<n>-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** Waits, at most `ms`, until `probe` gives what `ok` takes; gives the last it gave. */
async function until(probe, ok, ms = 10000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(200);
    got = await probe();
  }
  return got;
}

/** A PDF of one page to each JPEG, which each draws over all of it. */
function pdfOf(pages) {
  const parts = [];
  const offsets = [];
  let length = 0;
  const push = (bytes) => {
    const buffer = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes, 'latin1');
    parts.push(buffer);
    length += buffer.length;
  };
  const object = (n, body) => {
    offsets[n] = length;
    push(`${n} 0 obj\n${body}\nendobj\n`);
  };
  push('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  const kids = pages.map((_, i) => `${3 + 3 * i} 0 R`).join(' ');
  object(2, `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`);
  pages.forEach((page, i) => {
    const [pageId, contentId, imageId] = [3 + 3 * i, 4 + 3 * i, 5 + 3 * i];
    object(
      pageId,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page.pageWidth} ${page.pageHeight}] /Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`,
    );
    const content = `q ${page.pageWidth} 0 0 ${page.pageHeight} 0 0 cm /Im0 Do Q\n`;
    object(contentId, `<< /Length ${content.length} >>\nstream\n${content}endstream`);
    offsets[imageId] = length;
    push(`${imageId} 0 obj\n`);
    push(
      `<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>\nstream\n`,
    );
    push(page.jpeg);
    push('\nendstream\nendobj\n');
  });
  const count = 2 + 3 * pages.length;
  const xref = length;
  push(
    `xref\n0 ${count + 1}\n0000000000 65535 f \n${Array.from({ length: count }, (_, i) => `${String(offsets[i + 1]).padStart(10, '0')} 00000 n \n`).join('')}`,
  );
  push(`trailer\n<< /Size ${count + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return Buffer.concat(parts);
}

const toasts = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('.toaster .toast')).map((e) => e.textContent.replace(/\\s+/g, ' ').trim())`);
const read = (app) => app.exec(`return window.__glaukopisNotebook?.read() ?? null`);
const phase = (app) => app.exec(`return document.querySelector('[data-split-pages]')?.dataset.phase ?? null`);
const card = (app, id) => app.exec(
  `const c = document.querySelector('[data-split-card="' + arguments[0] + '"]');
   if (!c) return null;
   return { split: c.dataset.split, unsure: c.dataset.unsure, at: Number(c.querySelector('[data-split-frame]')?.dataset.at ?? NaN) };`,
  id,
);
async function menuItems(app) {
  await app.waitFor('.menu [role="menuitem"]', 3000);
  await sleep(150);
  return app.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((m) => m.textContent.trim())`);
}
async function choose(app, words) {
  const item = await app.exec(
    `return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).find((m) => m.textContent.trim().startsWith(arguments[0])) ?? null`,
    words,
  );
  if (!item) throw new Error(`no item ${words} in the menu`);
  await app.click(item);
  await sleep(400);
}
const radio = async (app, words) => {
  await app.click(await app.findByText('[data-split-pages] [role="radio"]', words));
  await sleep(200);
};

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-split-pages-desk-'));
const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-split-pages-'));

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  const invoke = (command, args = {}) =>
    app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, command, args);

  // ---- five scans drawn in the page's canvas, and a PDF of them ----
  const draw = async (width, height, blocks) => {
    const url = await app.exec(
      `const [width, height, blocks] = arguments;
       const canvas = document.createElement('canvas');
       canvas.width = width;
       canvas.height = height;
       const g = canvas.getContext('2d');
       g.fillStyle = '#ece8dc';
       g.fillRect(0, 0, width, height);
       let seed = 29 + width + blocks.length;
       const next = (most) => ((seed = (seed * 1664525 + 1013904223) >>> 0) >>> 16) % most;
       for (const [from, to] of blocks) {
         for (let y = height * 0.1; y < height * 0.9; y += 18) {
           let x = from * width;
           while (x < to * width) {
             const word = 14 + next(40);
             g.fillStyle = 'rgb(' + (30 + next(30)) + ',' + (30 + next(30)) + ',' + (40 + next(30)) + ')';
             g.fillRect(x, y, Math.min(word, to * width - x), 8);
             x += word + 6;
           }
         }
       }
       return canvas.toDataURL('image/jpeg', 0.92);`,
      width,
      height,
      blocks,
    );
    return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
  };
  const scans = [
    { width: 600, height: 800, blocks: [[0.1, 0.9]], pageWidth: 144, pageHeight: 192 },
    { width: 1200, height: 800, blocks: [[0.06, 0.42], [0.5, 0.94]], pageWidth: 288, pageHeight: 192 },
    { width: 1200, height: 800, blocks: [[0.06, 0.46], [0.54, 0.94]], pageWidth: 288, pageHeight: 192 },
    { width: 1200, height: 800, blocks: [[0.1, 0.9]], pageWidth: 288, pageHeight: 192 },
    { width: 1200, height: 800, blocks: [[0.06, 0.42], [0.5, 0.94]], pageWidth: 288, pageHeight: 192 },
  ];
  for (const scan of scans) scan.jpeg = await draw(scan.width, scan.height, scan.blocks);
  const bookPath = join(desk, 'Book.pdf');
  writeFileSync(bookPath, pdfOf(scans));
  const taken = await invoke('files_take_in', { paths: [bookPath], folder: null, structure: false, ticket: null });
  const book = taken.files.find((f) => f.name === 'Book.pdf');
  check('the PDF of five scans is taken into Files', !!book);

  await app.go('#/files');
  const row = (hash) => `[data-file-list] [data-hash="${hash}"]`;
  await app.waitFor(row(book.hash), 8000);
  await app.click(await app.find(row(book.hash)));
  await sleep(200);
  await app.rightClick(await app.find(row(book.hash)));
  await menuItems(app);
  await choose(app, 'Pages to Snippets…');
  await app.waitFor('[data-pdf-pages]', 5000);
  await until(() => app.exec(`return document.querySelector('[data-pdf-pages]')?.textContent.includes('All 5 pages')`), (x) => x);
  await app.click(await app.find('[data-pages-go]'));
  await app.waitGone('[data-pdf-pages]', 5000);
  await until(async () => (await toasts(app)).some((w) => w.startsWith('A stack of')), (x) => x, 60000);
  await app.clickText('.toaster .toast button', 'Show');
  let got = await until(() => read(app), (r) => r?.snippets.length === 5 && r.stacks.length === 1, 15000);
  const old = got?.stacks[0];
  const nameOf = (id) => got.snippets.find((s) => s.id === id)?.name;
  check('a stack of five pages named Book is made and opened', old?.name === 'Book' && old.snippets.map(nameOf).join() === 'Page 1,Page 2,Page 3,Page 4,Page 5', old?.snippets.map(nameOf).join());
  const [cover, one, two, wide, three] = old.snippets;

  // ---- 1. the menu: of the stack, not of one picture ----
  await app.waitFor(`[data-note="${one}"]`, 8000);
  await app.rightClick(await app.find(`[data-note="${one}"]`));
  const ofOne = await menuItems(app);
  check('the menu of one picture has no Split the pages…', ofOne.includes('Edit') && !ofOne.includes('Split the pages…'), ofOne.join(' | '));
  await app.keys(['Escape']);
  await sleep(200);
  await app.waitFor('[data-stack-view-menu]', 8000);
  await app.click(await app.find('[data-stack-view-menu]'));
  const items = await menuItems(app);
  check('the menu of the stack has Split the pages…, after Make a PDF', items.includes('Split the pages…') && items.indexOf('Split the pages…') > items.indexOf('Make a PDF'), items.join(' | '));

  // ---- 2. the view, the folds found ----
  await choose(app, 'Split the pages…');
  await app.waitFor('[data-split-pages]', 5000);
  await until(() => phase(app), (p) => p === 'choosing', 120000);
  check('the view takes the page of Snippets\'s place, the folds found', (await phase(app)) === 'choosing' && !(await app.exists('[data-notes]')));
  check('its title says what it is of', (await app.text('[data-split-pages] h2')).trim() === 'Split the pages of “Book”');
  check('the top says how many are to be split, and that one is not sure', (await app.text('[data-split-pages-count]')).trim() === '4 of 5 to be split' && (await app.text('[data-split-pages-unsure]')).trim() === 'One not sure');
  const states = await Promise.all([cover, one, two, wide, three].map((id) => card(app, id)));
  check('the cover is not to be split, the others are', states.map((s) => s?.split).join() === 'false,true,true,true,true', states.map((s) => s?.split).join());
  check('the lines stand where the folds are: 0.46, 0.5, 0.46', Math.abs(states[1].at - 0.46) < 0.03 && Math.abs(states[2].at - 0.5) < 0.03 && Math.abs(states[4].at - 0.46) < 0.03, states.map((s) => s?.at).join());
  check('the wide page of text is marked as not sure, the others are not', states.map((s) => s?.unsure).join() === 'false,false,false,true,false', states.map((s) => s?.unsure).join());
  await app.screenshot('split-pages-1-found');
  const box = '[data-split-pages-straighten]';
  check('Straighten each page is there, on at first', (await app.exec(`return document.querySelector(arguments[0])?.checked ?? null`, box)) === true);
  const turns = await app.exec(`return Array.from(document.querySelectorAll('[data-split-turn]')).map((e) => Math.abs(Number(e.dataset.splitTurn)))`);
  check('the scans lie straight: no image is drawn turned by more than a degree', turns.every((degrees) => degrees <= 1), turns.join());
  await app.click(await app.find(box));
  await sleep(200);
  check('it can be turned off, and the images are then drawn as they lie', (await app.exec(`return document.querySelector(arguments[0]).checked`, box)) === false && (await app.count('[data-split-turn]')) === 0);
  await app.click(await app.find(box));
  await sleep(200);
  check('and on again', (await app.exec(`return document.querySelector(arguments[0]).checked`, box)) === true);

  // ---- 3. moved, marked, the same place, large ----
  await app.click(await app.find('[data-split-pages-unsure]'));
  await sleep(300);
  await app.exec(`document.querySelector(arguments[0]).focus()`, `[data-split-card="${wide}"] [data-split-line]`);
  await app.keys(['Shift', 'ArrowRight']);
  await sleep(250);
  const moved = await card(app, wide);
  check('a line moved by its keys is no more marked as not sure', Math.abs(moved.at - 0.51) < 0.003 && moved.unsure === 'false', JSON.stringify(moved));
  check('and the top no longer counts it', !(await app.exists('[data-split-pages-unsure]')));
  await app.click(await app.find('[data-split-pages-alike]'));
  await sleep(250);
  const alike = await Promise.all([one, two, wide, three].map((id) => card(app, id)));
  check('Same place for all puts the lines at the median of the folds found, 0.46', alike.every((s) => Math.abs(s.at - alike[0].at) < 0.0001) && Math.abs(alike[0].at - 0.46) < 0.03, alike.map((s) => s.at).join());
  const mark = await app.find(`[data-split-card="${wide}"] [data-split-mark]`);
  await app.click(mark);
  await sleep(250);
  check('a press on the mark of the wide page leaves it whole, and the count goes to three of five', (await card(app, wide)).split === 'false' && (await app.text('[data-split-pages-count]')).trim() === '3 of 5 to be split');
  // The cover has no line over its middle, where two presses land.
  await app.doubleClick(await app.find(`[data-split-card="${cover}"] .page`));
  await app.waitFor('[data-split-large]', 5000);
  check('two presses on an image show it large, in the same view', (await app.attr('[data-split-large]', 'data-split-large')) === cover);
  await app.click(await app.find('[data-split-next]'));
  await sleep(300);
  check('the button after goes to the next image, with its line', (await app.attr('[data-split-large]', 'data-split-large')) === one && (await app.exists('[data-split-large] [data-split-line]')));
  await app.screenshot('split-pages-2-large');
  await app.click(await app.find('[data-split-next]'));
  await sleep(250);
  check('and the next', (await app.attr('[data-split-large]', 'data-split-large')) === two);
  await app.click(await app.find('[data-split-back]'));
  await app.waitFor('[data-split-grid]', 5000);
  check('and back shows them all again', await app.exists(`[data-split-card="${cover}"]`));

  // ---- 4. the right page first, a little cut away, Split ----
  await radio(app, 'Right page first');
  await radio(app, 'A little');
  await app.screenshot('split-pages-3-chosen');
  await app.click(await app.find('[data-split-pages-go]'));
  const said = await until(async () => toasts(app), (all) => all.some((w) => w.startsWith('A stack of')), 120000);
  check('the message says a stack of eight pages is made, with Show', said.some((w) => /^A stack of 8 pages is made.*Show/.test(w)), said.join(' | '));
  check('the view is gone, the page of Snippets is back', !(await app.exists('[data-split-pages]')));
  got = await until(() => read(app), (r) => r?.stacks.length === 2, 15000);
  const made = got?.stacks.find((s) => s.name === 'Book (pages)');
  check('the new stack is named Book (pages)', !!made);
  const inNew = made?.snippets ?? [];
  const names = inNew.map(nameOf);
  check('it holds in order the cover, the halves of each double page and the wide page whole', names.join() === 'Page 1,Page 2 1,Page 2 2,Page 3 1,Page 3 2,Page 4,Page 5 1,Page 5 2', names.join());
  const imageOf = (id) => got.snippets.find((s) => s.id === id).image.hash;
  const oldHash = (id) => got.snippets.find((s) => s.id === id).image.hash;
  check('the cover and the wide page are the same pictures as in the old stack', imageOf(inNew[0]) === oldHash(cover) && imageOf(inNew[5]) === oldHash(wide));
  check('each half is made from its page', got.files[imageOf(inNew[1])]?.madeFrom === oldHash(one) && got.files[imageOf(inNew[2])]?.madeFrom === oldHash(one) && got.files[imageOf(inNew[7])]?.madeFrom === oldHash(three));
  const sizes = await Promise.all([inNew[1], inNew[2]].map((id) => invoke('notebook_file', { hash: imageOf(id) })));
  check('with the right page first, the first half is the wider, the right one', sizes[0].width > sizes[1].width && sizes[0].height === 800, JSON.stringify(sizes.map((s) => [s.width, s.height])));
  const oldNow = got.stacks.find((s) => s.name === 'Book');
  check('the old stack is as it was', oldNow?.snippets.join() === old.snippets.join() && oldNow.snippets.map(nameOf).join() === 'Page 1,Page 2,Page 3,Page 4,Page 5');
  await app.screenshot('split-pages-4-made');
  await app.clickText('.toaster .toast button', 'Show');
  await sleep(800);
  await app.screenshot('split-pages-5-shown');

  // ---- 5. Undo, Cancel and Escape ----
  await app.keys(['Control', 'z']);
  got = await until(() => read(app), (r) => r?.stacks.length === 1, 8000);
  check('one Undo takes the new stack away, and the old stays', got?.stacks.length === 1 && got.stacks[0].name === 'Book' && got.snippets.length === 5);
  // The new stack, which was shown, is gone: the old one is opened from under its folder in the list at the left.
  // Its folder unfolded, where it is not, so that the stack's row stands under it.
  if (!(await app.exists(`[data-box-stack="${old.id}"]`))) await app.click('[data-box-row="first"] .fold');
  await app.waitFor(`[data-box-stack="${old.id}"]`, 8000);
  await app.click(await app.find(`[data-box-stack="${old.id}"]`));
  await app.waitFor('[data-stack-view-menu]', 8000).catch(() => {});
  if (await app.exists('[data-stack-view-menu]')) {
    await app.click(await app.find('[data-stack-view-menu]'));
    await menuItems(app);
    await choose(app, 'Split the pages…');
    await app.waitFor('[data-split-pages]', 5000);
    await until(() => phase(app), (p) => p === 'choosing', 120000);
    await app.click(await app.find('[data-split-pages-cancel]'));
    await sleep(500);
    check('Cancel leaves the view with nothing made', !(await app.exists('[data-split-pages]')) && (await read(app)).stacks.length === 1);
    await app.click(await app.find('[data-stack-view-menu]'));
    await menuItems(app);
    await choose(app, 'Split the pages…');
    await app.waitFor('[data-split-pages]', 5000);
    await until(() => phase(app), (p) => p === 'choosing', 120000);
    await app.keys(['Escape']);
    await sleep(500);
    check('and so does Escape', !(await app.exists('[data-split-pages]')) && (await read(app)).stacks.length === 1);
  } else {
    check('the stack is shown again after Undo', false);
  }

  // ---- 6. a stack of two double pages on the surface, split beside itself ----
  const twoPath = join(desk, 'Two.pdf');
  writeFileSync(twoPath, pdfOf([scans[1], scans[2]]));
  const takenTwo = await invoke('files_take_in', { paths: [twoPath], folder: null, structure: false, ticket: null });
  const twoFile = takenTwo.files.find((f) => f.name === 'Two.pdf');
  await app.go('#/files');
  await app.waitFor(row(twoFile.hash), 8000);
  await app.click(await app.find(row(twoFile.hash)));
  await sleep(200);
  await app.rightClick(await app.find(row(twoFile.hash)));
  await menuItems(app);
  await choose(app, 'Pages to Snippets…');
  await app.waitFor('[data-pdf-pages]', 5000);
  await until(() => app.exec(`return document.querySelector('[data-pdf-pages]')?.textContent.includes('All 2 pages')`), (x) => x);
  await app.click(await app.find('[data-pages-go]'));
  await app.waitGone('[data-pdf-pages]', 5000);
  await until(async () => (await toasts(app)).some((w) => w.startsWith('A stack of 2')), (x) => x, 60000);
  await app.clickText('.toaster .toast button', 'Show');
  await app.waitFor('[data-notebook]', 8000);
  got = await until(() => read(app), (r) => r?.stacks.some((x) => x.name === 'Two'), 15000);
  const twoStack = got.stacks.find((x) => x.name === 'Two');
  if (await app.exists('[data-stack-back]')) await app.click('[data-stack-back]');
  await sleep(300);
  if (!(await app.exists('[data-surface]'))) await app.click('[data-shown-as-choice] [role="radio"][aria-label="Surface"]');
  await app.waitFor('[data-surface]', 5000);
  await app.click('[data-projects-pane] [data-snippets-row]');
  await sleep(600);
  // The folder's menu, in the list at the left, has no Split the pages… either.
  await app.rightClick(await app.find('[data-projects-pane] [data-snippets-folders] [data-row-kind="folder"]'));
  const ofFolder = await menuItems(app);
  check('nor the menu of a folder', !ofFolder.includes('Split the pages…'), ofFolder.join(' | '));
  await app.keys(['Escape']);
  await sleep(200);
  await app.spreadOutFolder();
  await app.click('[data-surface] .controls button[aria-label="Show it all"]');
  await sleep(600);
  const at = (id) => app.exec(`const k = document.querySelector('[data-surface] [data-stack="' + arguments[0] + '"]'); return k ? k.style.transform : null`, id);
  const oldAt = await at(twoStack.id);
  // What was spread out is chosen: the stack is chosen alone, by a press.
  await app.click(await app.find(`[data-surface] [data-stack="${twoStack.id}"] [data-stack-head]`));
  await sleep(300);
  await app.rightClick(await app.find(`[data-surface] [data-stack="${twoStack.id}"] [data-stack-head]`));
  await menuItems(app);
  await choose(app, 'Split the pages…');
  await app.waitFor('[data-split-pages]', 5000);
  await until(() => phase(app), (p) => p === 'choosing', 120000);
  await app.click(await app.find('[data-split-pages-go]'));
  got = await until(() => read(app), (r) => r?.stacks.some((x) => x.name === 'Two (pages)'), 120000);
  const four = got.stacks.find((x) => x.name === 'Two (pages)');
  await app.waitFor('[data-surface]', 8000);
  await sleep(600);
  const fourAt = await until(() => at(four.id), Boolean, 5000);
  const xy = (t) => (/translate\(([-\d.]+)px(?:, ([-\d.]+)px)?\)/.exec(t ?? '') ?? []).slice(1).map((v) => Number(v ?? 0));
  check(
    'a stack of two double pages split on the surface gives a stack of four, lying beside the old',
    four?.snippets.length === 4 && !!oldAt && !!fourAt && xy(fourAt)[1] === xy(oldAt)[1] && xy(fourAt)[0] > xy(oldAt)[0],
    `${four?.snippets.length}: ${oldAt} → ${fourAt}`,
  );
  check('and the old is as it was', got.stacks.find((x) => x.id === twoStack.id)?.snippets.length === 2);
  await app.screenshot('split-pages-6-beside-on-the-surface');

  // ---- 7. ----
  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error));
  await app.screenshot('split-pages-failed').catch(() => {});
} finally {
  await app.close().catch(() => {});
  rmSync(desk, { recursive: true, force: true });
  rmSync(dataDir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
