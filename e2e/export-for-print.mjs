// A PDF exported for a printing press and for an archive (typesetting anew,
// step 26): a letter whose pages have a ground that reaches their edges and
// a photograph of few dots. Export… asks what a PDF is made for; for a press,
// what the document lacks is said before the file is written, a line taking
// the writer to its page; the file for a press has the profile of the press
// and the marks, the one for an archive says that it is PDF/A. A profile of
// one's own is added and chosen, and is the press the next time, also when
// the dialog is in Norwegian, which has no English in it.
// Screenshots in e2e/output/print-<what>.png.

import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { broughtIn, drawn, remade, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-print-'));
const data = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-print-data-'));
let words = '---\ntitle: A Letter\n---\n\nDear reader,\n\n';
for (let p = 1; p <= 30; p++) words += `Paragraph${p} begins, ${'and it says no more than that of the sea, which nobody has seen. '.repeat(6)}\n\n`;
writeFileSync(join(desk, 'letter.md'), words);
// A profile as a printer sends one: one of those that come with Glaukopis, under another name.
const own = join(desk, 'From the printer.icc');
copyFileSync(join(root, 'resources/press/SWOP_TR005_coated_5.icc'), own);
// And a file that is no profile of a press.
writeFileSync(join(desk, 'Not a profile.icc'), 'nothing of colours');

const invoke = (app, command, args = {}) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1])`, command, args);

/** What a PDF says of itself and of its pages, its streams unpacked. */
const read = (path) => {
  const out = join(desk, 'read.pdf');
  spawnSync('qpdf', ['--qdf', '--object-streams=disable', path, out]);
  return readFileSync(out, 'latin1');
};
const box = (said, name) =>
  [...said.matchAll(new RegExp(`/${name}\\s*\\[\\s*([-\\d.]+)\\s+([-\\d.]+)\\s+([-\\d.]+)\\s+([-\\d.]+)\\s*\\]`, 'g'))].map((m) => m.slice(1).map(Number));

/** The dialog of the export, with PDF chosen and made for what is said. */
async function exportDialog(app, made) {
  await app.keys(['Control', 'e']);
  await app.waitFor('dialog .kinds', 10000);
  await app.exec(
    `const pdf = document.querySelector('dialog .kinds input[value="pdf"]'); pdf.checked = true; pdf.dispatchEvent(new Event('change', { bubbles: true }));`,
  );
  await app.waitFor('dialog [data-pdf-for]', 5000);
  if (made) await app.clickText('dialog [data-pdf-for] [role="radio"]', made);
}
const lacksShown = (app) =>
  until('what the document lacks to be said', () =>
    app.exec(`const l = [...document.querySelectorAll('dialog [data-lacks] li')].map((li) => li.textContent.trim()); return l.length ? l : null;`),
  30000);
async function exportTo(app, path) {
  await app.exec(`window.__glaukopisExportTo(arguments[0])`, path);
  await app.clickText('dialog footer button', 'Export…');
  await app.waitFor('dialog .done', 60000);
}
const pressChosen = (app) =>
  app.exec(`const s = document.querySelector('dialog [data-press] select'); return s ? { value: s.value, shown: s.selectedOptions[0]?.textContent.trim() } : null;`);

let app = await App.launch({ width: 1440, height: 900, dataDir: data, keepData: true });
try {
  await app.installErrorHook();
  await broughtIn(app, 'A Letter', join(desk, 'letter.md'));
  const photo = await invoke(app, 'files_add_image', {
    name: 'harbour.jpg',
    content: readFileSync(join(root, 'e2e/fixtures/photograph.jpg')).toString('base64'),
    folder: null,
  });
  // A ground on every page, to its edges, which are printed past nowhere; and a photograph of 48 dots two inches wide.
  await remade(app, () =>
    app.exec(`window.__glaukopisPages.design(arguments[0])`, {
      'pages/text/ground': '#e9dcc0',
      'pages/text/boxes/photo': { carries: { image: { file: photo.hash, extension: 'jpg', alt: 'The harbour' } }, from: 'page', inner: 72, top: 60, width: 144 },
    }),
  );
  const count = await app.exec(`return window.__glaukopisPages.stamps().length`);

  // ---- for a screen, as before ----
  await exportDialog(app);
  const fors = await app.exec(`return [...document.querySelectorAll('dialog [data-pdf-for] [role="radio"]')].map((b) => b.textContent.trim() + (b.getAttribute('aria-checked') === 'true' ? '*' : ''))`);
  check('a PDF is asked what it is made for, a screen first and chosen', fors.join() === 'A screen*,A printing press,An archive,A booklet', fors.join());
  check('nothing of a press is asked for a screen', !(await app.exec(`return !!document.querySelector('dialog [data-press]')`)));

  // ---- for a press ----
  await app.clickText('dialog [data-pdf-for] [role="radio"]', 'A printing press');
  const lacks = await lacksShown(app);
  check(
    'the picture of few dots is said, with its name and how many dots it has',
    lacks.some((l) => /^Pages? 1.*: a picture, harbour\.jpg, has \d+ dots to an inch, and a press asks for 300\.$/.test(l)),
    lacks.join(' | '),
  );
  check(
    'the ground that reaches the edge of every page is said once, with all the pages',
    count >= 3 && lacks.some((l) => l.startsWith(`Pages 1–${count}:`) && l.includes('of the page, and the pages are not printed past their edge.')),
    `${count} pages: ${lacks.join(' | ')}`,
  );
  const press = await pressChosen(app);
  check('the press is the usual one in Europe', press?.value === 'included:FOGRA39L_coated' && press.shown === 'Coated paper (FOGRA39)', JSON.stringify(press));
  const options = await app.exec(`return [...document.querySelectorAll('dialog label.option')].map((l) => l.textContent.trim() + (l.querySelector('input').checked ? '*' : ''))`);
  check('marks for cutting and black printed over are on from the start; nothing is folded', options.join() === 'Marks for cutting*,Black printed over what is under it*', options.join());
  check('the dialog says the pages are not printed past their edge', (await app.text('dialog [data-past]')) === 'The pages are not printed past their edge.');
  await app.screenshot('print-1-press');

  const forPress = join(desk, 'for-press.pdf');
  await exportTo(app, forPress);
  let said = read(forPress);
  check('the file for a press has the profile of the press in it', /\/OutputIntents/.test(said) && /GTS_PDFX/.test(said) && /FOGRA39/.test(said));
  const [trim] = box(said, 'TrimBox'), [media] = box(said, 'MediaBox');
  check(
    'every page says where it is cut, and has room outside it for the marks',
    !!trim && !!media && media[2] - media[0] > trim[2] - trim[0] && box(said, 'TrimBox').length === count,
    `${JSON.stringify(media)} ${JSON.stringify(trim)}`,
  );
  spawnSync('pdftoppm', ['-r', '50', '-png', '-f', '1', '-l', '1', forPress, join(root, 'e2e/output/print-press-page')]);
  await app.clickText('dialog footer button', 'Export another');

  // ---- for an archive ----
  await app.waitFor('dialog [data-pdf-for]', 5000);
  await app.clickText('dialog [data-pdf-for] [role="radio"]', 'An archive');
  const forArchive = join(desk, 'for-archive.pdf');
  await exportTo(app, forArchive);
  said = read(forArchive);
  check('the file for an archive says that it is PDF/A', /pdfaid:part/.test(said) && /GTS_PDFA1/.test(said));
  await app.clickText('dialog footer button', 'Export another');

  // ---- a profile of one's own ----
  await app.waitFor('dialog [data-pdf-for]', 5000);
  await app.clickText('dialog [data-pdf-for] [role="radio"]', 'A printing press');
  await lacksShown(app);
  await app.execAsync(`await window.__glaukopisExportProfile(arguments[0])`, join(desk, 'Not a profile.icc'));
  const refused = await app.exec(`return document.querySelector('dialog [data-pdf-for] .failed')?.textContent.trim() ?? ''`);
  check('a file that is no profile of a press is not taken, and it is said why', refused.includes('Not a profile.icc'), refused);
  await app.execAsync(`await window.__glaukopisExportProfile(arguments[0])`, own);
  await sleep(300);
  const ownPress = await pressChosen(app);
  check('the profile of one’s own is added and chosen, called what it says it is', ownPress?.value.startsWith('own:') && /TR005|SWOP/i.test(ownPress.shown ?? ''), JSON.stringify(ownPress));
  const forOwn = join(desk, 'for-own.pdf');
  await exportTo(app, forOwn);
  said = read(forOwn);
  check('the file is made for that press', /TR005|SWOP/.test(said) && !/FOGRA39/.test(said));
  await app.clickText('dialog footer button', 'Close');
  await app.waitGone('dialog[open]', 5000);

  // ---- the choice there the next time, and a line that leads to its page ----
  await exportDialog(app);
  const again = await app.exec(`return document.querySelector('dialog [data-pdf-for] [role="radio"][aria-checked="true"]')?.textContent.trim()`);
  const pressAgain = await pressChosen(app);
  check('the next time a press is asked again, the writer’s own', again === 'A printing press' && pressAgain?.value === ownPress?.value, `${again} ${JSON.stringify(pressAgain)}`);
  const lines = await lacksShown(app);
  await app.clickText('dialog [data-lacks] button', lines.find((l) => l.includes('harbour.jpg')));
  await app.waitGone('dialog[open]', 5000);
  await until('the place to be marked on the pages', () => app.exec(`return !!document.querySelector('.pages-view [data-lit]')`), 8000);
  check('a line takes the writer to its page, where it is marked', true);
  await drawn(app);
  await app.screenshot('print-2-led-there');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
  await app.quit();

  // ---- in Norwegian ----
  app = await App.launch({ width: 1440, height: 900, dataDir: data, keepData: true, env: { GLAUKOPIS_LANGUAGE: 'nb-NO' } });
  await app.installErrorHook();
  await app.openProject('A Letter');
  await app.waitFor('[data-bar] [data-view]', 10000);
  await sleep(1500);
  await exportDialog(app);
  const norwegian = await lacksShown(app);
  const shown = await app.exec(`return document.querySelector('dialog').innerText`);
  const english = /\b(the|and|of|with|page|pages|press|picture|marks|printed|screen|archive|Add|Export|Cancel|Made for)\b/;
  check('the dialog is in Norwegian, with no English in it', !english.test(shown.replace(/harbour\.jpg|FOGRA\d+|SWOP[^)]*|PDF\/X-4|GRACoL[^)]*|SNAP[^)]*|IFRA\d+|Glaukopis/g, '')), shown.match(english)?.[0] ?? '');
  check('and what is lacking is said in Norwegian', norwegian.some((l) => l.includes('punkter per tomme')), norwegian.join(' | '));
  await app.screenshot('print-3-norwegian');
  await app.press('Escape');
} catch (error) {
  console.error(error);
  await app.screenshot('print-failure').catch(() => {});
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
