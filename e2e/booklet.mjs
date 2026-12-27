// A document printed as a booklet on one's own printer, and written as a PDF
// for one (typesetting anew, step 26a): the pages two to a sheet on both
// sides, in the order in which the sheets are folded once, one inside the
// other, and stapled through the fold. Print as a booklet…, in More of the
// bar of a side, asks the paper, the moving of the inner pages and the
// printer, and says what the booklet comes to; A4 pages are made smaller to
// fit half an A4 sheet, and a novel's are not. Printed on both sides to one
// file, and on one side, the fronts and then the backs, to two; exported as
// a booklet with the inner pages moved by the paper's weight. The words of
// the exported file say which page stands where on each side, and the
// printed sides are held to it by how they look. The dialogs in Norwegian,
// with no English in them.
//
// The system's own print dialog cannot be pressed by WebDriver: the sides
// are printed to a PDF through GTK's file printer, with no dialog
// (`window.__glaukopisBookletTo`), as print.mjs prints. GTK names that
// printer by the locale: the application runs with LC_ALL=C.
// Screenshots and the sheets in e2e/output/booklet-<what>.png.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, outputDir, sleep } from './harness.mjs';
import { broughtIn, drawn, remade, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-booklet-'));
const data = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-booklet-data-'));
const words =
  'the owl of Athena looked out over a sleeping city and nothing that stirred beneath its battlements escaped those extraordinary luminous eyes for wisdom as philosophers never tired of repeating begins to fly only when day is already ending'.split(
    ' ',
  );
const prose = (count, from) =>
  Array.from({ length: count }, (_, n) => words[(from + n * n * 7 + n * 3) % words.length]).join(' ') + '.';
let text = '---\ntitle: A Booklet\n---\n\n';
for (let p = 1; p <= 40; p++) text += `Paragraph${p} begins, ${prose(70, p)}\n\n`;
writeFileSync(join(desk, 'booklet.md'), text);

const poppler = (tool, ...args) =>
  execFileSync(tool, args, { encoding: 'utf8', env: { ...process.env, LC_ALL: 'C' }, maxBuffer: 1 << 26 });

/** How many pages a PDF has and the size of the first, as it is shown, turned or not. */
function infoOf(file) {
  const info = poppler('pdfinfo', file);
  const size = /^Page size:\s+([\d.]+) x ([\d.]+) pts/m.exec(info);
  const turned = Number(/^Page rot:\s+(\d+)/m.exec(info)?.[1] ?? 0) % 180 === 90;
  const [w, h] = [Number(size?.[1] ?? 0), Number(size?.[2] ?? 0)];
  return { pages: Number(/^Pages:\s+(\d+)/m.exec(info)?.[1] ?? 0), width: turned ? h : w, height: turned ? w : h };
}

/** Waits until a file is written and its size has stood still. */
async function written(file, ms = 30000) {
  let last = -1;
  for (const end = Date.now() + ms; Date.now() < end; ) {
    if (existsSync(file)) {
      const size = statSync(file).size;
      if (size > 0 && size === last) return true;
      last = size;
    }
    await sleep(300);
  }
  return false;
}

/** The words that begin each paragraph, ParagraphN, on each page of a PDF, with where they stand. */
function beginnings(app, file) {
  return app.wordsOnPages(file).then((all) => all.filter((w) => /^Paragraph\d+/.test(w.word)));
}
const named = (list) => [...new Set(list.map((w) => /^Paragraph\d+/.exec(w.word)[0]))].sort().join(' ');

/** A side of a PDF as a picture in grey, a byte a dot, at few dots to an inch. */
function grey(file, page, dpi = 48) {
  const out = execFileSync('pdftoppm', ['-r', String(dpi), '-gray', '-f', String(page), '-l', String(page), file], { maxBuffer: 1 << 26 });
  const head = /^P5\s+(\d+)\s+(\d+)\s+255\s/.exec(out.subarray(0, 40).toString('latin1'));
  return { width: Number(head[1]), height: Number(head[2]), dots: out.subarray(head[0].length) };
}
/**
 * Where each band of ten rows of dots of a side has ink, in each half: its first and its last dot. Lines that end
 * short and those that are indented make it the side's own, and it is the same whether the letters are drawn or
 * written, a little bolder or not.
 */
function inked({ width, height, dots }, band = 10) {
  const half = Math.floor(width / 2);
  const out = [];
  for (let top = 0; top + band <= height; top += band) {
    for (const [from, to] of [[0, half], [half, width]]) {
      let first = -1, last = -1;
      for (let y = top; y < top + band; y++)
        for (let x = from; x < to; x++)
          if (dots[y * width + x] < 160) {
            if (first < 0 || x < first) first = x;
            if (x > last) last = x;
          }
      out.push([first, last]);
    }
  }
  return out;
}
/** How unlike two sides are, in dots: how far apart their bands' ink begins and ends, on average; much where one has ink and the other none. */
function unlike(a, b) {
  if (a.width !== b.width || a.height !== b.height) return 255;
  const [x, y] = [inked(a), inked(b)];
  let sum = 0;
  for (let i = 0; i < x.length; i++) {
    const [[f1, l1], [f2, l2]] = [x[i], y[i]];
    if ((f1 < 0) !== (f2 < 0)) sum += 20;
    else if (f1 >= 0) sum += Math.min(20, Math.abs(f1 - f2) + Math.abs(l1 - l2));
  }
  return sum / x.length;
}

/** Renders the sheets of a file to look at. */
const render = (file, name) => execFileSync('pdftoppm', ['-r', '60', '-png', file, join(outputDir, `booklet-${name}`)]);

const app0 = await App.launch({ width: 1440, height: 900, dataDir: data, keepData: true, env: { LC_ALL: 'C' } });
let app = app0;

/** Opens More at the end of the bar of the side, and chooses in it what is told. */
async function fromMore(item) {
  await app.click('[data-side-key] [data-bar] [data-bar-more]');
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  await sleep(150);
  const rows = await app.exec(
    `return Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).map((m) => m.querySelector('.label')?.textContent.trim() ?? m.textContent.trim())`,
  );
  if (item) await app.clickText('.menu [role^="menuitem"]', item);
  return rows;
}
/** What the booklet comes to, as the dialog says it, once it says it. */
const told = (app) =>
  until('what the booklet comes to', () =>
    app.exec(`const l = [...document.querySelectorAll('dialog[open] [data-booklet-told] li')].map((li) => li.textContent.trim()); return l.length ? l : null;`),
  30000);
/** Chooses a value of a select in the dialog. */
const choose = (app, selector, value) =>
  app.exec(
    `const s = document.querySelector(arguments[0]); s.value = arguments[1]; s.dispatchEvent(new Event('change', { bubbles: true }));`,
    selector,
    value,
  );
/** Prints from the booklet's dialog by the button named, to a file with no dialog. */
async function printTo(button, file) {
  await app.exec(`window.__glaukopisBookletTo(arguments[0])`, file);
  await app.clickText('dialog[open] footer button', button);
  return written(file);
}
/** The booklet's dialog opened from More, with what it comes to said. */
async function bookletDialog() {
  await fromMore('Print as a booklet…');
  await app.waitFor('dialog[open] [data-booklet]', 10000);
  return told(app);
}

/** Which page of the document stands at the left and the right of each side, by the engine's order: 0 for none. */
function laid(count) {
  const all = Math.ceil(count / 4) * 4;
  const page = (n) => (n < count ? n + 1 : 0);
  const sides = [];
  for (let sheet = 0; sheet < all / 4; sheet++) {
    sides.push([page(all - 1 - 2 * sheet), page(2 * sheet)]);
    sides.push([page(2 * sheet + 1), page(all - 2 - 2 * sheet)]);
  }
  return sides;
}

try {
  await app.installErrorHook();
  await broughtIn(app, 'A Booklet', join(desk, 'booklet.md'));

  // ==== A4 pages, made smaller ====
  const a4Count = await app.exec(`return window.__glaukopisPages.stamps().length`);
  const more = await fromMore(null);
  check('More has Print as a booklet… beside Print…', more.indexOf('Print as a booklet…') === more.indexOf('Print…') + 1, more.join(' | '));
  await app.press('Escape');
  await sleep(200);
  let said = await bookletDialog();
  const systemPaper = await app.exec(`return document.querySelector('dialog[open] [data-booklet] select').value`);
  check('the paper is that of the system to begin with', ['a4', 'letter'].includes(systemPaper), systemPaper);
  await choose(app, 'dialog[open] [data-booklet] select', 'a4');
  await sleep(300);
  said = await told(app);
  const a4Sheets = Math.ceil(a4Count / 4);
  check(
    'A4 pages are made smaller to fit half an A4 sheet, and it is said by how much',
    said[0] === `${a4Count} pages on ${a4Sheets === 1 ? 'one sheet' : `${a4Sheets} sheets`}` &&
      said.includes('The pages are made smaller, to 71% of their size, to fit half the sheet.'),
    said.join(' | '),
  );
  const how = await app.text('dialog[open] [data-booklet-how]');
  check('the dialog says to print on both sides, turned on the short edge', how === 'In the printer’s dialog, print on both sides, turned on the short edge.', how);
  await app.screenshot('booklet-1-a4');
  const a4Both = join(desk, 'a4-both.pdf');
  check('the A4 pages are printed as a booklet', await printTo('Print…', a4Both));
  await app.waitGone('dialog[open]', 10000);
  let info = infoOf(a4Both);
  check(
    'on both sides of every sheet, lying across',
    info.pages === 2 * a4Sheets && Math.abs(info.width - 841.89) < 1 && Math.abs(info.height - 595.28) < 1,
    JSON.stringify(info),
  );
  render(a4Both, 'a4');
  check('the pages leave the page when they are printed', !(await app.exists('#print-pages')));

  // ==== a novel's pages, which fit half a sheet ====
  await remade(app, () => app.chooseWhat('Novel'));
  await drawn(app);
  const count = await app.exec(`return window.__glaukopisPages.stamps().length`);
  const sheets = Math.ceil(count / 4);
  const empty = 4 * sheets - count;
  check('the novel has some ten pages', count >= 8 && count <= 14, `${count}`);
  const plain = await app.exportAs('pdf');
  const onPages = await beginnings(app, plain.path);
  const pageSize = infoOf(plain.path);
  const ofPage = (n) => named(onPages.filter((w) => w.page === n));

  said = await bookletDialog();
  check(
    'the novel’s pages are not made smaller, and the empty pages at the end are said',
    said[0] === `${count} pages on ${sheets} sheets` &&
      !said.some((l) => l.includes('smaller')) &&
      (empty === 0 || said.includes(empty === 1 ? 'One empty page at the end.' : `${empty} empty pages at the end.`)),
    said.join(' | '),
  );
  const paperKept = await app.exec(`return document.querySelector('dialog[open] [data-booklet] select').value`);
  check('the paper chosen the last time is kept with the document', paperKept === 'a4', paperKept);
  await app.screenshot('booklet-2-novel');
  const both = join(desk, 'both.pdf');
  check('the novel is printed as a booklet on both sides', await printTo('Print…', both));
  await app.waitGone('dialog[open]', 10000);
  info = infoOf(both);
  check('every side is printed, lying across', info.pages === 2 * sheets && info.width > info.height, JSON.stringify(info));
  render(both, 'both');

  // ---- on a printer that prints on one side ----
  await bookletDialog();
  await app.clickText('dialog[open] [role="radio"]', 'On one side');
  await sleep(200);
  const oneHow = await app.text('dialog[open] [data-booklet-how]');
  check('on one side the fronts are said to come first', oneHow === 'The fronts of the sheets are printed first, then their backs.', oneHow);
  const fronts = join(desk, 'fronts.pdf');
  check('the fronts are printed', await printTo('Print…', fronts));
  await app.waitFor('dialog[open] [data-booklet-turn]', 15000);
  const turn = await app.text('dialog[open] [data-booklet-turn]');
  check('the dialog says to turn the pile over and put it in again', turn === 'The fronts are printed. Turn the pile over, and put it in the printer again.', turn);
  await app.screenshot('booklet-3-turn');
  const backs = join(desk, 'backs.pdf');
  check('and then the backs', await printTo('Print the backs…', backs));
  await app.waitGone('dialog[open]', 10000);
  check('a sheet’s front and back each, in two files', infoOf(fronts).pages === sheets && infoOf(backs).pages === sheets, `${infoOf(fronts).pages} ${infoOf(backs).pages}`);
  render(fronts, 'fronts');
  render(backs, 'backs');

  // ==== exported as a booklet ====
  const exportDialog = async () => {
    await app.keys(['Control', 'e']);
    await app.waitFor('dialog .kinds', 10000);
    await app.exec(
      `const pdf = document.querySelector('dialog .kinds input[value="pdf"]'); pdf.checked = true; pdf.dispatchEvent(new Event('change', { bubbles: true }));`,
    );
    await app.waitFor('dialog [data-pdf-for]', 5000);
    await app.clickText('dialog [data-pdf-for] [role="radio"]', 'A booklet');
    return told(app);
  };
  const exportTo = async (file) => {
    await app.exec(`window.__glaukopisExportTo(arguments[0])`, file);
    await app.clickText('dialog footer button', 'Export…');
    await app.waitFor('dialog .done', 60000);
  };
  said = await exportDialog();
  check('a booklet is among what a PDF is made for, and what it comes to is said', said[0] === `${count} pages on ${sheets} sheets`, said.join(' | '));
  const sides = await app.text('dialog [data-booklet-sides]');
  check('with a line that says to print it on both sides', sides === 'Print it on both sides, turned on the short edge.', sides);
  const exported = join(desk, 'exported.pdf');
  await exportTo(exported);
  info = infoOf(exported);
  check('the file has every side of every sheet, lying across', info.pages === 2 * sheets && Math.abs(info.width - 841.89) < 1 && Math.abs(info.height - 595.28) < 1, JSON.stringify(info));
  render(exported, 'exported');

  // Which page stands where, read in the words of the file.
  const onSides = await beginnings(app, exported);
  const half = info.width / 2;
  const wrong = [];
  laid(count).forEach(([left, right], i) => {
    const here = onSides.filter((w) => w.page === i + 1);
    const [l, r] = [named(here.filter((w) => (w.left + w.right) / 2 < half)), named(here.filter((w) => (w.left + w.right) / 2 >= half))];
    if (l !== (left ? ofPage(left) : '') || r !== (right ? ofPage(right) : '')) wrong.push(`side ${i + 1}: ${l} / ${r}`);
  });
  check(
    'the front of the first sheet has the last page and the first, its back the second and the one before the last, and so on',
    !wrong.length && onSides.length > 10,
    wrong.join('; '),
  );
  // The novel begins with a part, whose name stands alone on its page.
  const first = (await app.wordsOnPages(exported)).filter((w) => w.page === 1 && !w.word.startsWith('Paragraph') && /booklet/i.test(w.word));
  check('the first page stands at the right of the first side, from the fold', first.length === 1 && first[0].left > half, JSON.stringify(first));

  // The printed sides, held to the file by how they look.
  // Each printed side is held to every side of the file: most like its own, and much less like any other.
  const fileSides = Array.from({ length: 2 * sheets }, (_, i) => grey(exported, i + 1));
  const printedLike = (file, nth, side) => {
    const printed = grey(file, nth);
    const own = unlike(printed, fileSides[side - 1]);
    const other = Math.min(...fileSides.filter((_, i) => i !== side - 1).map((one) => unlike(printed, one)));
    return { own, other };
  };
  const looks = [];
  for (let side = 1; side <= 2 * sheets; side++) looks.push({ side, ...printedLike(both, side, side) });
  for (let sheet = 1; sheet <= sheets; sheet++) {
    looks.push({ side: 2 * sheet - 1, ...printedLike(fronts, sheet, 2 * sheet - 1) });
    looks.push({ side: 2 * sheet, ...printedLike(backs, sheet, 2 * sheet) });
  }
  const unlikeOnes = looks.filter((l) => !(l.own < 1.5 && l.other > 2 * l.own));
  check(
    'every side printed, on both sides and the fronts and the backs alone, looks as that side of the file does, and as no other',
    !unlikeOnes.length,
    looks.map((l) => `${l.side}: ${l.own.toFixed(2)}/${l.other.toFixed(2)}`).join(' '),
  );
  await app.clickText('dialog footer button', 'Export another');

  // ---- with the inner pages moved, by the paper's weight ----
  await app.waitFor('dialog [data-pdf-for]', 5000);
  await app.clickText('dialog [data-pdf-for] [role="radio"]', 'A booklet');
  await told(app);
  await app.click('dialog [data-booklet-moved]');
  await app.waitFor('dialog [data-booklet-grams]', 3000);
  const grams = await app.exec(`return document.querySelector('dialog [data-booklet-grams]').value`);
  check('the paper’s weight is ordinary paper’s to begin with', grams === '80', grams);
  await app.exec(`const g = document.querySelector('dialog [data-booklet-grams]'); g.value = '160'; g.dispatchEvent(new Event('input', { bubbles: true }));`);
  const step = 0.2;
  const inmost = Math.round((sheets - 1) * step * 10) / 10;
  said = await until('the moving by that weight to be said', async () => {
    const lines = await told(app);
    return lines.some((l) => l.includes(`moved ${inmost} mm`)) ? lines : null;
  }).catch(() => told(app));
  check('how far the innermost pages are moved is said', said.includes(`The innermost pages are moved ${inmost} mm towards the fold.`), said.join(' | '));
  await app.screenshot('booklet-4-export-moved');
  const moved = join(desk, 'moved.pdf');
  await exportTo(moved);
  render(moved, 'moved');
  const onMoved = await beginnings(app, moved);
  // Each side's words moved towards the fold by as many sheets as are round it, times the thickness: those of the
  // page at the right to the left, those at the left to the right.
  const by = [];
  for (let side = 1; side <= 2 * sheets; side++) {
    const sheet = Math.floor((side - 1) / 2);
    for (const right of [false, true]) {
      const on = (list) => list.filter((w) => w.page === side && ((w.left + w.right) / 2 >= half) === right).map((w) => w.left);
      const [was, now] = [on(onSides), on(onMoved)];
      if (!was.length || was.length !== now.length) continue;
      const shift = Math.min(...now) - Math.min(...was);
      by.push({ side, right, shift, asked: (right ? -1 : 1) * sheet * step * (72 / 25.4) });
    }
  }
  check(
    'the pages of the inner sheets are moved towards the fold by the thickness of the sheets round them',
    by.length >= sheets && by.every((b) => Math.abs(b.shift - b.asked) < 0.15) && by.some((b) => b.asked !== 0),
    by.map((b) => `${b.side}${b.right ? 'r' : 'l'} ${b.shift.toFixed(2)}/${b.asked.toFixed(2)}`).join(' '),
  );
  await app.clickText('dialog footer button', 'Close');
  await app.waitGone('dialog[open]', 5000);

  await bookletDialog();
  const keptMoved = await app.exec(`return { moved: document.querySelector('dialog[open] [data-booklet-moved]').checked, grams: document.querySelector('dialog[open] [data-booklet-grams]')?.value }`);
  check('what was chosen where it was exported is asked the same where it is printed', keptMoved.moved && keptMoved.grams === '160', JSON.stringify(keptMoved));
  await app.clickText('dialog[open] footer button', 'Cancel');
  await app.waitGone('dialog[open]', 5000);

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
  await app.quit();

  // ==== in Norwegian ====
  app = await App.launch({ width: 1440, height: 900, dataDir: data, keepData: true, env: { GLAUKOPIS_LANGUAGE: 'nb-NO' } });
  await app.installErrorHook();
  await app.openProject('A Booklet');
  await app.waitFor('[data-bar] [data-view]', 10000);
  await sleep(1500);
  await fromMore('Skriv ut som hefte …');
  await app.waitFor('dialog[open] [data-booklet]', 10000);
  await told(app);
  const english = /\b(the|and|of|on|to|with|page|pages|sheet|sheets|fold|paper|Paper|Weight|Thickness|Move|Print|printer|prints|empty|Cancel|booklet)\b/;
  let shown = await app.exec(`return document.querySelector('dialog[open]').innerText`);
  check('the booklet’s dialog is in Norwegian, with no English in it', !english.test(shown.replace(/A4|US Letter|US Legal|A5|B5|g\/m²|mm/g, '')), shown.match(english)?.[0] ?? '');
  await app.screenshot('booklet-5-norwegian');
  await app.clickText('dialog[open] [role="radio"]', 'På én side');
  await sleep(200);
  shown = await app.exec(`return document.querySelector('dialog[open]').innerText`);
  check('and on one side too', !english.test(shown.replace(/A4|US Letter|US Legal|A5|B5|g\/m²|mm/g, '')), shown.match(english)?.[0] ?? '');
  await app.press('Escape');
  await app.waitGone('dialog[open]', 5000);
  await app.keys(['Control', 'e']);
  await app.waitFor('dialog .kinds', 10000);
  await app.exec(
    `const pdf = document.querySelector('dialog .kinds input[value="pdf"]'); pdf.checked = true; pdf.dispatchEvent(new Event('change', { bubbles: true }));`,
  );
  await app.waitFor('dialog [data-pdf-for]', 5000);
  await app.clickText('dialog [data-pdf-for] [role="radio"]', 'Et hefte');
  await told(app);
  shown = await app.exec(`return document.querySelector('dialog [data-pdf-for]').innerText`);
  check('and where it is exported', !english.test(shown.replace(/A4|US Letter|US Legal|A5|B5|g\/m²|mm/g, '')), shown.match(english)?.[0] ?? '');
  await app.screenshot('booklet-6-norwegian-export');
  await app.press('Escape');
  const errorsNb = await app.pageErrors();
  check('no errors in the page in Norwegian', errorsNb.length === 0, errorsNb.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('booklet-failure').catch(() => {});
  checks.push({ name: 'ran to the end', ok: false });
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
  rmSync(data, { recursive: true, force: true });
  rmSync(`${data}-config`, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
