// What of the pages goes into a file for Word or Writer, chosen where it is
// exported. The dialog has a row for each thing that the document has: with
// two boxes on its pages and two numberings, one of the lines on the page, it
// has one for the boxes and one for each numbering. At first the file is the
// text, and says what is left out of it. With boxes near the text and the lines
// in frames each stands in a text box in the file, and what a box shows is no
// more in the text; with the boxes in the text there is no frame. What was
// chosen is there when the dialog is opened again, also for OpenDocument, and a
// set saved under a name is chosen from the list and deleted. The files are read
// with unzip. Screenshots in e2e/output/export-choices-<what>.png.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, drawn, maps, thingsOn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-choices-'));
const told = (id, count) =>
  Array.from({ length: count }, (_, p) => `${id}${p} begins, ${'and the ice lay still about the ship until the day was ending. '.repeat(3 + (p % 3))}`).join('\n\n');
writeFileSync(
  join(desk, 'north.md'),
  `---\ntitle: The North\n---\n\n# The aurora\n\n${told('Aurora', 6)}\n\n# At table\n\n${told('Table', 1)}\n\n# The bear\n\n${told('Bear', 4)}\n`,
);

const app = await App.launch({ width: 1440, height: 900, panel: true });
const part = (path, name) => execFileSync('unzip', ['-p', path, name], { encoding: 'utf8', maxBuffer: 1 << 26 });
/** What a file says, without how it is said. */
const words = (xml) => xml.replace(/<[^>]*>/g, '');

/** Opens the dialog from the text, at Word. */
async function opened() {
  await app.keys(['Control', 'e']);
  await app.waitFor('dialog .kinds', 10000);
  await app.waitFor('dialog [data-file-choices] [data-choice]', 10000);
  await sleep(200);
}
const closed = async () => {
  await app.clickText('dialog footer button', 'Cancel');
  await app.waitGone('dialog .kinds', 5000);
};
const kind = async (value) => {
  await app.exec(`document.querySelector('dialog .kinds input[value="' + arguments[0] + '"]').click();`, value);
  await app.waitFor('dialog [data-file-choices] [data-choice]', 5000);
  await sleep(150);
};
/** The rows, each with what is chosen in it. */
const rows = () =>
  app.exec(
    `return [...document.querySelectorAll('dialog [data-choice]')].map((row) =>
       row.querySelector('.what').textContent.trim() + ': ' + [...row.querySelectorAll('select')].map((s) => s.selectedOptions[0].textContent.trim()).join(', '))`,
  );
/** Chooses in the row of a name by the words of the choice, in the first of its lists or another. */
const choose = async (row, wanted, nth = 0) => {
  await app.exec(
    `const row = [...document.querySelectorAll('dialog [data-choice]')].find((r) => r.querySelector('.what').textContent.trim() === arguments[0]);
     const list = row.querySelectorAll('select')[arguments[2]];
     list.value = [...list.options].find((o) => o.textContent.trim() === arguments[1]).value;
     list.dispatchEvent(new Event('change', { bubbles: true }));`,
    row,
    wanted,
    nth,
  );
  await sleep(150);
};
/** Has the dialog make the file, and gives its text and what is said of it. */
async function made(name) {
  const path = join(desk, name);
  await app.exec(`window.__glaukopisExportTo(arguments[0]);`, path);
  await app.clickText('dialog footer button', 'Export…');
  await app.waitForText('dialog footer button', 'Export another', 60000);
  const said = await app.exec(`return document.querySelector('dialog').textContent.replace(/\\s+/g, ' ')`);
  const text = part(path, name.endsWith('.docx') ? 'word/document.xml' : 'content.xml');
  await app.clickText('dialog footer button', 'Export another');
  await app.waitFor('dialog [data-file-choices] [data-choice]', 5000);
  return { text, said };
}

try {
  await app.installErrorHook();
  await broughtIn(app, 'The North', join(desk, 'north.md'));
  const table = (await thingsOn(app)).find((thing) => thing.words.startsWith('At table'))?.place.element;
  const draw = (box) => app.execAsync(`return await window.__glaukopisPages.draw(1, arguments[0])`, box);
  const shows = await draw({ carries: { element: table }, away: 8, inner: 200, top: 150, width: 170, height: 170, ground: '#e3ecf0', inset: 6 });
  await until('the box to be drawn', async () => (await maps(app, [1]))[0].boxes.some((box) => box.name === shows));
  await app.view('text');
  await app.waitFor('.text-view .section', 8000);
  await app.addNumberings(
    { id: 'par', name: 'Paragraphs here', numbers: 'paragraphs' },
    { id: 'line', name: 'Lines here', numbers: 'page-lines', every: 5 },
  );
  await app.view('pages');
  await drawn(app);
  await app.screenshot('export-choices-1-pages');
  await app.view('text');

  // ---- the rows ----
  await opened();
  let now = await rows();
  check('a row for the boxes and one for each numbering, all left out', ['Boxes: Left out', 'Paragraphs here: Left out', 'Lines here: Left out'].every((row) => now.includes(row)), now.join(' | '));
  check('no row for what the document has not', !now.some((row) => /^(Notes in the margin|Annotations|Columns)/.test(row)), now.join(' | '));
  await app.screenshot('export-choices-2-rows');

  // ---- at first: the text, and what is left out of it ----
  let { text, said } = await made('first.docx');
  check('at first the file is the text, with what the box shows where it is written', !text.includes('wps:wsp') && words(text).indexOf('Aurora5') < words(text).indexOf('Table0') && words(text).indexOf('Table0') < words(text).indexOf('Bear0'));
  check('and what is left out is said', /numbers of Paragraphs here are left out/.test(said) && /The numbers of Lines here are left out/.test(said), said.match(/[^.]*left out/g)?.join('|'));

  // ---- near the text ----
  await choose('Boxes', 'Near the text');
  await choose('Lines here', 'In frames');
  await choose('Paragraphs here', 'In the line');
  await choose('Paragraphs here', '2 spaces', 2);
  await app.screenshot('export-choices-3-chosen');
  ({ text, said } = await made('near.docx'));
  const frames = text.split('<wps:txbx>').slice(1).map((of) => words(of.split('</wps:txbx>')[0]).trim());
  const boxed = frames.filter((of) => of.includes('Table0'));
  check('near the text the box is a frame with what it shows, and that is nowhere else', boxed.length === 1 && text.split('Table0').length === 2, frames.map((of) => of.slice(0, 12)).join('|'));
  check('and the numbers of the lines are in frames, every fifth', frames.includes('5') && frames.includes('10'), frames.filter((of) => /^\d+$/.test(of)).join(' '));
  check('a number in the line stands before its words, by two spaces', words(text).includes('1\u00a0\u00a0Aurora0'), words(text).slice(0, 60));
  check('nothing is said to be left out', !/left out/.test(said), said.match(/[^.]*left out/)?.[0]);

  // ---- a set, kept for every document ----
  await app.clickText('dialog [data-file-choices] button', 'Save as…');
  await app.waitFor('dialog .sets input', 3000);
  await app.type('dialog .sets input', 'The printer');
  await app.clickText('dialog .sets button', 'Save');
  await app.waitFor('dialog .sets select', 3000);
  const set = () => app.exec(`const s = document.querySelector('dialog .sets select'); return s.selectedOptions[0].textContent.trim()`);
  check('what is chosen is saved under a name, and is that set', (await set()) === 'The printer', await set());

  // ---- in the text, for Writer ----
  await kind('odt');
  await choose('Boxes', 'In the text');
  await choose('Lines here', 'Left out');
  check('what is chosen otherwise is no set', (await set()) === 'Sets', await set());
  ({ text, said } = await made('text.odt'));
  check('in the text what the box shows comes after its paragraph, in no frame', !text.includes('draw:text-box') && words(text).indexOf('Table0') < words(text).indexOf('Aurora5'));
  await closed();

  // ---- kept with the document ----
  await opened();
  now = await rows();
  check('the same is chosen the next time, for Word too', now.includes('Boxes: In the text') && now.some((row) => /^Paragraphs here: In the line, Before, 2 spaces$/.test(row)), now.join(' | '));
  await app.exec(`const s = document.querySelector('dialog .sets select'); s.value = 'The printer'; s.dispatchEvent(new Event('change', { bubbles: true }));`);
  await sleep(200);
  now = await rows();
  check('a set is chosen by its name', now.includes('Boxes: Near the text') && now.includes('Lines here: In frames'), now.join(' | '));
  await app.clickText('dialog [data-file-choices] button', 'Delete');
  await sleep(200);
  check('and is deleted, and what it chose stays', (await rows()).join() === now.join() && (await app.exec(`return [...document.querySelectorAll('dialog .sets option')].every((o) => o.textContent.trim() !== 'The printer')`)));
  await closed();

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('export-choices-failure').catch(() => {});
  console.error('page errors:', await app.pageErrors().catch(() => []));
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
