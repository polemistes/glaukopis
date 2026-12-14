// A type of one's own given to others as a file (typesetting anew, step 22):
// the application running twice, each with a data directory of its own. The
// first has a font of its own installed, and a type of the writer's own set
// in it, which this script writes into `types/` of its data directory (as a
// type saved of a document would be written there). A document is given the
// type, and comes to carry the font; the type is saved as a file, which holds
// the files of the font; it is deleted, and taken in again from the file,
// listed at once under the writer's own. The second has no fonts at all, as
// its file of fontconfig says: *Take in a type…* stands where the types are
// listed, the type is taken in from the file, listed at once, its font among
// the files of the library; and a document given it has the pages of the
// first, page by page, in the font that came with the type.
// Screenshots in e2e/output/type-as-a-file-<n>-<what>.png.
//
//     node e2e/type-as-a-file.mjs

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { broughtIn, drawn, stamps, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const OWN = 'Own Letters X';
/** A font with another name in its file, as one of a writer's own: as `crates/core/tests/common/own_font.rs` makes it. */
function renamed(file) {
  const bytes = readFileSync(file);
  const wide = (text) => Buffer.from(text, 'utf16le').swap16();
  for (const [from, to] of [
    ['Courier Prime', OWN],
    ['CourierPrime', 'OwnLettersXY'],
  ])
    for (const as of [Buffer.from, wide])
      for (let at = bytes.indexOf(as(from)); at >= 0; at = bytes.indexOf(as(from), at + 1)) as(to).copy(bytes, at);
  return bytes;
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-type-file-'));
const font = {
  'own.ttf': renamed(join(root, 'resources/fonts/courier-prime/CourierPrime-Regular.ttf')),
  'own-italic.ttf': renamed(join(root, 'resources/fonts/courier-prime/CourierPrime-Italic.ttf')),
};
const hashes = Object.values(font).map((bytes) => createHash('sha256').update(bytes).digest('hex')).sort();
/** The fonts that a computer has, as its file of fontconfig says. */
function computer(name, files) {
  const dir = join(desk, name);
  mkdirSync(dir);
  for (const file of files) writeFileSync(join(dir, file), font[file]);
  const says = join(desk, `${name}.conf`);
  writeFileSync(says, `<?xml version="1.0"?><fontconfig><dir>${dir}</dir><cachedir>${join(desk, `${name}-cache`)}</cachedir></fontconfig>\n`);
  return { FONTCONFIG_FILE: says };
}
const withFont = computer('with', Object.keys(font));
const without = computer('without', []);

let words = '---\ntitle: The Sea\n---\n\n';
for (let p = 1; p <= 16; p++) words += `Paragraph${p} begins, ${'and it says no more than that of the sea, which it has *never* seen. '.repeat(4 + (p % 4))}\n\n`;
writeFileSync(join(desk, 'sea.md'), words);

// The writer's own type, as a type saved of a document is written: the novel, set in their own font, which it carries.
const ID = 'own-sea-book';
const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-type-file-first-'));
mkdirSync(join(dataDir, 'types'));
writeFileSync(
  join(dataDir, 'types', `${ID}.json`),
  JSON.stringify({ id: ID, name: 'Sea book', basedOn: 'novel', design: { styles: { text: { font: OWN, size: 11 } } }, fonts: hashes }, null, 2),
);
const file = join(desk, 'Sea book.glaukopis-type');

const invoke = (app, command, args = {}) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1])`, command, args);
/** The fonts among the files of a computer, by their hashes. */
const fontsOf = async (app) =>
  (await invoke(app, 'files_list')).files.filter((f) => f.kind === 'font').map((f) => f.hash).sort().join();
/** The writer's own types, as the core lists them. */
const ownTypes = async (app) => (await invoke(app, 'templates_list')).filter((t) => t.group === 'own').map((t) => `${t.id} ${t.name}`);
/** The names the tab Type lists under the writer's own, as it stands now. */
const listedAsOwn = (app) =>
  app.exec(
    `const all = [...document.querySelectorAll('dialog[open] .chooser .templates > *')];
     const at = all.findIndex((e) => e.matches('h4') && e.textContent.trim() === 'Your own');
     if (at < 0) return [];
     const out = [];
     for (const e of all.slice(at + 1)) { if (!e.matches('.template')) break; out.push(e.querySelector('.name').textContent.trim()); }
     return out;`,
  );
/** The parts of a file of a type, by their names. */
const partsOf = (path) =>
  execFileSync('python3', ['-I', '-c', 'import sys, zipfile; print("\\n".join(zipfile.ZipFile(sys.argv[1]).namelist()))', path], { encoding: 'utf8' })
    .trim()
    .split('\n');

let first;
let second;
try {
  // ==== the first computer: a document given the type, and the type saved as a file ====
  first = await App.launch({ width: 1280, height: 860, env: withFont, dataDir, keepData: true });
  await first.installErrorHook();
  await broughtIn(first, 'The Sea', join(desk, 'sea.md'));
  await first.openChooser();
  check('the type of the writer’s own is listed first, under their own', (await listedAsOwn(first)).join() === 'Sea book', (await listedAsOwn(first)).join());
  await first.chooseWhat('Sea book');
  await until('the font to be among the files', async () => (await fontsOf(first)) === hashes.join(), 30000).then(
    () => check('given the type, the document comes to carry its font', true),
    async () => check('given the type, the document comes to carry its font', false, await fontsOf(first)),
  );
  await sleep(3000);
  await drawn(first);
  const set = await stamps(first);
  await first.screenshot('type-as-a-file-1-first');

  const saved = await first.execAsync(`return await window.__glaukopisTypeFile.save(arguments[0], arguments[1])`, ID, file);
  check('the type is saved as a file', saved && existsSync(file));
  const parts = existsSync(file) ? partsOf(file) : [];
  check(
    'the file holds the type and the files of its font',
    parts.includes('type.json') && hashes.every((hash) => parts.includes(`fonts/${hash}.ttf`)),
    parts.join(' '),
  );
  const said = existsSync(file) ? JSON.parse(execFileSync('python3', ['-I', '-c', 'import sys, zipfile; print(zipfile.ZipFile(sys.argv[1]).read("type.json").decode())', file], { encoding: 'utf8' })) : {};
  check('it is the type whole', said.name === 'Sea book' && said.basedOn === 'novel' && said.design?.styles?.text?.font === OWN && (said.contents ?? []).length > 0, JSON.stringify(said).slice(0, 200));

  // ==== deleted, and taken in again ====
  await invoke(first, 'templates_delete_own', { id: ID });
  check('deleted, it is no longer among the writer’s own', (await ownTypes(first)).length === 0, (await ownTypes(first)).join());
  await first.openChooser();
  await first.waitFor('dialog[open] [data-take-in]', 5000);
  const taken = await first.execAsync(`return await window.__glaukopisTypeFile.takeIn(arguments[0])`, file);
  check('taken in from the file, it is the same type, under its id', taken?.id === ID && taken?.name === 'Sea book', JSON.stringify(taken));
  await until('the type to be listed', async () => (await listedAsOwn(first)).join() === 'Sea book', 5000).then(
    () => check('and listed at once among the writer’s own', true),
    async () => check('and listed at once among the writer’s own', false, (await listedAsOwn(first)).join()),
  );
  check('the files of the font are there once', (await fontsOf(first)) === hashes.join(), await fontsOf(first));
  await first.screenshot('type-as-a-file-2-taken-in-again');
  await first.closeChooser();

  // ==== the second computer, which has no fonts ====
  second = await App.launch({ width: 1280, height: 860, env: without });
  await second.installErrorHook();
  check('the second computer has neither the type nor the font', (await ownTypes(second)).length === 0 && (await fontsOf(second)) === '');
  await broughtIn(second, 'The Sea', join(desk, 'sea.md'));
  await second.openChooser();
  const button = await second.exec(`const b = document.querySelector('dialog[open] [data-take-in]'); b?.scrollIntoView({ block: 'center' }); return b?.textContent.trim() ?? null`);
  check('Take in a type… stands where the types are listed', button === 'Take in a type…', String(button));
  await sleep(300);
  await second.screenshot('type-as-a-file-3-take-in');
  const there = await second.execAsync(`return await window.__glaukopisTypeFile.takeIn(arguments[0])`, file);
  check('the type is taken in', there?.id === ID, JSON.stringify(there));
  await until('the type to be listed', async () => (await listedAsOwn(second)).join() === 'Sea book', 5000).then(
    () => check('and listed at once, first, among the writer’s own', true),
    async () => check('and listed at once, first, among the writer’s own', false, (await listedAsOwn(second)).join()),
  );
  check('its font came with it, among the files of the library', (await fontsOf(second)) === hashes.join(), await fontsOf(second));
  await second.screenshot('type-as-a-file-4-listed');
  await second.chooseWhat('Sea book');
  await until('the pages of the second to be those of the first', async () => (await stamps(second)) === set, 60000).then(
    () => check('a document given it has the pages of the first, page by page, in the font that came with it', true),
    async () => check('a document given it has the pages of the first, page by page, in the font that came with it', false, `${(await stamps(second)).slice(0, 120)} / ${set.slice(0, 120)}`),
  );
  await drawn(second);
  await second.screenshot('type-as-a-file-5-second');
  const fonts = (await invoke(second, 'fonts_list')).filter((f) => f.whose === 'computer').map((f) => f.name);
  check('the font is still not installed there', fonts.length === 0, fonts.join());

  const errors = [...(await first.pageErrors()), ...(await second.pageErrors())];
  check('no errors in the pages', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await first?.screenshot('type-as-a-file-failure-first').catch(() => {});
  await second?.screenshot('type-as-a-file-failure-second').catch(() => {});
} finally {
  await first?.close();
  await second?.close();
  for (const dir of [desk, dataDir]) rmSync(dir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
