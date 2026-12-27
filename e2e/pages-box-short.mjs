// A box that does not show all its text, said before the document is printed
// or exported (typesetting anew, step 27b): nothing is printed past a box, so
// a box drawn too small for its element leaves some of it out. Export… with
// PDF chosen says so before the file is written, by the element and the page,
// and the line leads to the box on its page; the file is written all the
// same. Word has the text whole, and nothing is said of the box. Printing
// asks first, the box said the same way: Print all the same prints it, and the
// line leads to the box and prints nothing. Print as a booklet… says it too.
// Screenshots in e2e/output/box-short-<what>.png.
//
//     node e2e/pages-box-short.mjs

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, drawn, remade, thingsOn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-box-short-'));
const told = (id, count) =>
  Array.from({ length: count }, (_, p) => `${id}${p} begins, ${'and the wind came over the water from the west, cold and grey. '.repeat(3 + (p % 3))}`).join('\n\n');
writeFileSync(
  join(desk, 'sea.md'),
  `---\ntitle: The Sea\n---\n\n# The tides\n\n${told('Tide', 6)}\n\n# The winds\n\n${told('Wind', 8)}\n\n# The shore\n\n${told('Shore', 6)}\n`,
);

// GTK names its file printer by the locale: the application runs with LC_ALL=C, as in print.mjs.
const app = await App.launch({ width: 1440, height: 900, env: { LC_ALL: 'C' } });
const pagesHook = (call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
/** The lines that say which boxes do not show all their text, in the dialog that is open, once there are. */
const shortShown = (where = 'dialog[open]') =>
  until(
    'the boxes that do not show all their text to be said',
    () => app.exec(`const l = [...document.querySelectorAll(arguments[0] + ' [data-short] li')].map((li) => li.textContent.trim()); return l.length ? l : null;`, where),
    30000,
  );
const shortNow = () => app.exec(`return [...document.querySelectorAll('dialog[open] [data-short] li')].map((li) => li.textContent.trim())`);
/** The kind of file chosen in the dialog of the export. */
const chooseKind = (kind) =>
  app.exec(
    `const k = document.querySelector('dialog .kinds input[value="' + arguments[0] + '"]'); k.checked = true; k.dispatchEvent(new Event('change', { bubbles: true }));`,
    kind,
  );
async function exportTo(path) {
  await app.exec(`window.__glaukopisExportTo(arguments[0])`, path);
  await app.clickText('dialog footer button', 'Export…');
  await app.waitFor('dialog .done', 60000);
}
const written = (path) => until(`${path} to be written`, () => existsSync(path) && statSync(path).size > 0, 60000).then(() => true, () => false);
const marked = () => until('the box to be marked on its page', () => app.exec(`return !!document.querySelector('.pages-view [data-lit]')`), 10000).then(() => true, () => false);
/** The pages of a PDF, by pdfinfo. */
const pagesIn = (path) => Number(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [path], { encoding: 'utf8', env: { ...process.env, LC_ALL: 'C' } }))?.[1] ?? 0);
/** Whether the words are in a PDF's text. */
const inPdf = (path, words) => execFileSync('pdftotext', [path, '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ').includes(words);
/** Waits for a dialog to close. */
const closed = () => app.waitGone('dialog[open]', 8000);

try {
  await app.installErrorHook();
  await broughtIn(app, 'The Sea', join(desk, 'sea.md'));
  const before = await thingsOn(app);
  const winds = before.find((thing) => thing.words.startsWith('The winds'))?.place.element;
  check('the document is there, with the element The winds', !!winds);

  // ==== a box drawn too small for The winds ====
  await remade(app, () =>
    pagesHook('draw(1, arguments[0])', { carries: { element: winds }, outer: 0, top: 0, width: 170, height: 120, away: 8, inset: 6, ground: '#e3ecf0', style: { size: 9, lineSpacing: 12 } }),
  );
  const over = await until('the box to be told full', async () =>
    (await app.execAsync(`return await window.__glaukopisTold.told()`)).find((one) => one.kind === 'over') ?? null,
  );
  check('the box is told full on the pages', over.page === 1 && over.contains === winds, JSON.stringify(over));
  const expected = 'Page 1: the box of “The winds” does not show all its text.';

  // ==== Export… as a PDF ====
  await app.keys(['Control', 'e']);
  await app.waitFor('dialog .kinds', 10000);
  check('nothing is said of the box while Word is chosen', (await shortNow()).length === 0);
  await chooseKind('pdf');
  let said = await shortShown();
  check('with PDF chosen, the box is said by its element and its page before the file is written', said.length === 1 && said[0] === expected, said.join(' | '));
  await app.screenshot('box-short-1-export');
  const pdf = join(desk, 'sea.pdf');
  await exportTo(pdf);
  check('the PDF is written all the same', await written(pdf));
  check('with what the box has room for', inPdf(pdf, 'Wind0 begins'));
  const doneSaid = await app.exec(`return document.querySelector('dialog .done').textContent`);
  check('it is not said again once the file is written', !/room for/.test(doneSaid), doneSaid);

  // ---- for a press, it is said too ----
  await app.clickText('dialog footer button', 'Export another');
  await app.waitFor('dialog [data-pdf-for]', 5000);
  await app.clickText('dialog [data-pdf-for] [role="radio"]', 'A printing press');
  said = await shortShown();
  check('for a press it is said too', said.includes(expected), said.join(' | '));

  // ---- Word: the text whole, and nothing said ----
  await chooseKind('docx');
  await sleep(300);
  check('with Word chosen nothing is said of the box', (await shortNow()).length === 0);
  const docx = join(desk, 'sea.docx');
  await exportTo(docx);
  const words = execFileSync('unzip', ['-p', docx, 'word/document.xml'], { encoding: 'utf8' });
  check('Word has the text whole, also what the box has no room for', words.includes('Wind7 begins'));
  const wordDone = await app.exec(`return document.querySelector('dialog .done').textContent`);
  check('and nothing is said of the box once it is written', !/box|room for/.test(wordDone), wordDone);
  await app.clickText('dialog footer button', 'Close');
  await closed();

  // ---- the line leads to the box ----
  await app.view('text');
  await sleep(500);
  await app.keys(['Control', 'e']);
  await app.waitFor('dialog .kinds', 10000);
  await chooseKind('pdf');
  said = await shortShown();
  await app.clickText('dialog [data-short] button', expected);
  await closed();
  check('the line takes the writer to the pages, where the box is marked', await marked());
  check('the side has turned to its pages', !!(await app.exec(`return document.querySelector('.pages-view')`)));
  await drawn(app);
  await app.screenshot('box-short-2-led-there');

  // ==== printed ====
  const printed = join(desk, 'printed.pdf');
  await app.exec(`window.__glaukopisPrint.toFile(arguments[0]); return true;`, printed);
  said = await shortShown('dialog[open] [data-short-asked]');
  check('printing says the box first, the same way', said.length === 1 && said[0] === expected, said.join(' | '));
  check('and nothing is printed while it asks', !existsSync(printed));
  await app.screenshot('box-short-3-print');
  await app.clickText('dialog footer button', 'Print all the same');
  await closed();
  check('Print all the same prints it', await written(printed));
  if (existsSync(printed)) check('every page', pagesIn(printed) === (await pagesHook('stamps()')).length, String(pagesIn(printed)));

  // ---- a line leads to the box, and nothing is printed ----
  const notPrinted = join(desk, 'not-printed.pdf');
  await app.view('text');
  await sleep(500);
  await app.exec(`window.__glaukopisPrint.toFile(arguments[0]); return true;`, notPrinted);
  await shortShown('dialog[open] [data-short-asked]');
  await app.clickText('dialog [data-short] button', expected);
  await closed();
  check('a line of the printing leads to the box on its page', await marked());
  await sleep(1500);
  check('and nothing is printed', !existsSync(notPrinted));

  // ---- Cancel prints nothing ----
  await app.exec(`window.__glaukopisPrint.toFile(arguments[0]); return true;`, notPrinted);
  await shortShown('dialog[open] [data-short-asked]');
  await app.clickText('dialog footer button', 'Cancel');
  await closed();
  await sleep(1500);
  check('Cancel prints nothing', !existsSync(notPrinted));

  // ==== a booklet ====
  await app.click('[data-side-key] [data-bar] [data-bar-more]');
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  await sleep(150);
  await app.clickText('.menu [role^="menuitem"]', 'Print as a booklet…');
  await app.waitFor('dialog[open] [data-booklet]', 10000);
  said = await shortShown();
  check('printing as a booklet says it too', said.length === 1 && said[0] === expected, said.join(' | '));
  await app.screenshot('box-short-4-booklet');
  await app.clickText('dialog [data-short] button', expected);
  await closed();
  check('and its line leads to the box', await marked());

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('box-short-failure').catch(() => {});
  checks.push({ name: 'ran to the end', ok: false });
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
