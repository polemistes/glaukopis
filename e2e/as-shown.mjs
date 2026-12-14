// What is seen is what is printed (typesetting anew, step 13): a document
// whose pages were adjusted by hand, a margin for all of them and the size of
// one paragraph, is exported as a PDF and printed, and each page of both is
// laid over the page that the window shows. What the file says of the
// document besides, its bookmarks and where its words lead; that an
// anonymized one names nobody; and that nothing is written for Typst on the way.
//
//     node e2e/as-shown.mjs
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, outputDir, root, sleep } from './harness.mjs';
import { broughtIn, click, letGo, maps, remade, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-as-shown-'));
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const words =
  'the owl of Athena looked out over a sleeping city and nothing that stirred beneath its battlements escaped those extraordinary luminous eyes for wisdom as philosophers never tired of repeating begins to fly only when day is already ending whatever morning had left unexplained was considered carefully without haste'.split(
    ' ',
  );
/** Words enough for a paragraph, never the same twice. */
const prose = (count, from) =>
  Array.from({ length: count }, (_, n) => words[(from + n * n * 7 + n * 3) % words.length]).join(' ') + '.';

let text = '---\ntitle: The Sea\n---\n\n';
for (const [n, name] of ['The tides', 'The winds', 'The shores'].entries()) {
  text += `# ${name}\n\n`;
  for (let p = 1; p <= 6; p++) text += `Paragraph${n}x${p} begins, ${prose(95, n * 9 + p)}\n\n`;
  if (n === 0)
    text +=
      '![Harbourwords at noon](Harbour.jpg)\n\nMore is told [elsewhere](https://example.org/sea) and in a note[^1], with *slanted* and **heavy** words, πόντος and $x_i \\leq \\alpha$.\n\n[^1]: Noted below, ' +
      prose(12, 4) +
      '\n\n';
  if (n === 1) text += '| Wind | Force |\n| --- | --- |\n| Boreas | 9 |\n| Zephyros | 3 |\n\n';
}
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(desk, 'Harbour.jpg'));
writeFileSync(join(desk, 'sea.md'), text);

const DPI = 96;
/** The pages of a PDF as pictures, in their order. */
function drawnFrom(pdf, name) {
  const at = join(desk, name);
  mkdirSync(at);
  execFileSync('pdftoppm', ['-r', String(DPI), '-png', '-cropbox', pdf, join(at, 'p')]);
  return readdirSync(at).sort().map((file) => join(at, file));
}
/** How far two pictures are from each other, from 0 to 1, each made somewhat dim, since the edges of letters are smoothed otherwise by each program. */
function apart(a, b) {
  const dim = ['-colorspace', 'gray', '-blur', '0x2', '-metric', 'RMSE', '-compare', '-format', '%[distortion]', 'info:'];
  return Number(execFileSync('magick', [a, b, ...dim], { encoding: 'utf8' }));
}
const size = (picture) => execFileSync('magick', ['identify', '-format', '%w %h', picture], { encoding: 'utf8' }).split(' ').map(Number);
const info = (pdf, ...args) => execFileSync('pdfinfo', [...args, pdf], { encoding: 'utf8', env: { ...process.env, LC_ALL: 'C' } });
/** The bookmarks of a PDF, each with the page it leads to and those under it. */
function bookmarks(pdf) {
  const { outlines } = JSON.parse(execFileSync('qpdf', ['--json=2', '--json-key=outlines', pdf], { encoding: 'utf8', maxBuffer: 1 << 26 }));
  const of = (all) => all.map((one) => ({ name: one.title, page: one.destpageposfrom1, under: of(one.kids ?? []) }));
  return of(outlines);
}
/** Everything there is in a folder, by its path in it. */
const everything = (at) => readdirSync(at, { recursive: true }).map(String);

const app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true, env: { LC_ALL: 'C' } });
try {
  await broughtIn(app, 'The Sea', join(desk, 'sea.md'));
  await remade(app, () => app.chooseWhat('Novel'));

  // ---- adjusted by hand ----
  const before = (await maps(app)).length;
  await remade(app, () => app.exec(`window.__glaukopisPages.design(arguments[0])`, { 'pages/text/inner': { by: 14 } }));
  await click(app, await wordAt(app, 'Paragraph1x2'));
  await app.click('[data-taken-bar] [data-dial="size"]').catch(() => {});
  await app.click('[data-taken-bar] [data-holds]');
  await app.waitFor('.menu [role^="menuitem"]');
  await app.clickText('.menu [role^="menuitem"]', 'Only here');
  await sleep(250);
  for (let i = 0; i < 4; i++) await remade(app, () => app.click('[data-taken-bar] [data-more]'));
  await app.screenshot('as-shown-adjusted');
  await letGo(app);
  const count = (await maps(app)).length;
  check('there are pages to be printed, adjusted by hand', count > 8, `${count}, ${before} before`);

  const shown = [];
  for (let n = 1; n <= count; n++) {
    const svg = join(desk, `shown-${String(n).padStart(3, '0')}.svg`);
    writeFileSync(svg, await app.execAsync(`return await window.__glaukopisPages.svg(arguments[0])`, n));
    const png = svg.replace('.svg', '.png');
    execFileSync('rsvg-convert', ['-d', String(DPI), '-p', String(DPI), '-b', 'white', '-o', png, svg]);
    shown.push(png);
  }

  // ---- laid over each other ----
  const laidOver = (what, pages) => {
    check(`${what} has as many pages as are shown`, pages.length === shown.length, `${pages.length} of ${shown.length}`);
    const same = pages.every((page, i) => shown[i] && size(page).every((n, j) => Math.abs(n - size(shown[i])[j]) <= 2));
    check(`of the same size`, same, `${size(pages[0])} ${size(shown[0])}`);
    const far = pages.map((page, i) => (shown[i] ? apart(page, shown[i]) : 1));
    // What two pages that are not the same come to, by which what is found is judged.
    const others = apart(pages[1], shown[2]);
    check(`and each is the page that is shown`, Math.max(...far) < others / 2, `${far.map((n) => n.toFixed(3)).join(' ')}; two others ${others.toFixed(3)}`);
  };
  const { path: pdf, warnings } = await app.exportAs('pdf');
  copyFileSync(pdf, join(outputDir, 'as-shown.pdf'));
  check('nothing is said to be wrong with it', warnings.length === 0, warnings.join(' | '));
  laidOver('the PDF', drawnFrom(pdf, 'exported'));
  const printed = join(outputDir, 'as-shown-printed.pdf');
  rmSync(printed, { force: true });
  const sent = await app.execAsync('return await window.__glaukopisPrint.toFile(arguments[0]);', printed);
  await sleep(1500);
  check('it is printed', sent?.count === count, JSON.stringify(sent));
  laidOver('what is printed', drawnFrom(printed, 'printed'));

  // ---- what the file says besides ----
  const marks = bookmarks(pdf);
  // What was brought in stands in an element of its own, with the rest under it.
  const told = marks.map((of) => `${of.name}: ${of.under.map((one) => `${one.name} ${one.page}`).join(', ')}`).join(' | ');
  check(
    'its bookmarks are the elements of the document, by their names, those under an element under it, each to its page',
    /^The Sea: The tides \d+, The winds \d+, The shores \d+$/.test(told) && marks[0].under.every((one, i, all) => one.page > 0 && (i === 0 || one.page > all[i - 1].page)),
    told,
  );
  check('what leads to an address does so in the file', info(pdf, '-url').includes('https://example.org/sea'));
  const read = execFileSync('pdftotext', [pdf, '-'], { encoding: 'utf8' });
  check('its words can be found, Greek among them', read.includes('Harbourwords') && read.normalize('NFC').includes('πόντος'));
  const checked = spawnSync('qpdf', ['--check', pdf], { encoding: 'utf8' });
  check('and the file is whole', checked.status === 0, checked.stderr.trim());

  // ---- who wrote it, and anonymized ----
  await app.openAbout('Details');
  await app.type('dialog[open] input[aria-label="Name of contributor 1"]', 'A. Scholar');
  await app.closeAbout(true);
  const says = info((await app.exportAs('pdf')).path);
  check('it says what the document is called and who wrote it', /^Title:\s+The Sea$/m.test(says) && /^Author:\s+A\. Scholar$/m.test(says) && /Glaukopis/.test(says), says.split('\n').slice(0, 8).join(' | '));
  await app.openAbout('Details');
  await app.click('dialog[open] [data-anonymize] input');
  await sleep(400);
  await app.closeAbout(true);
  const { path: nobody } = await app.exportAs('pdf');
  const inside = execFileSync('qpdf', ['--qdf', '--object-streams=disable', nobody, '-'], { maxBuffer: 1 << 28 }).toString('latin1');
  check('anonymized, the file names nobody, and its images say nothing of themselves', !/^Author:/m.test(info(nobody)) && !inside.includes('Scholar') && !inside.includes('Exif'));

  // ---- nothing is written for Typst ----
  const typst = everything(dataDir).filter((file) => file.endsWith('.typ'));
  check('nothing is written for Typst on the way', typst.length === 0, typst.join(' '));

  const errors = await app.pageErrors();
  check('nothing failed in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  checks.push({ name: String(error), ok: false });
  await app.screenshot('as-shown-failed').catch(() => {});
  console.log((await app.pageErrors().catch(() => [])).join('\n'));
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
