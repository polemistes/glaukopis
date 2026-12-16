// The profile of a press that a printer sent, carried as a font is (typesetting
// anew, step 27f): a document exported for a press of the writer's own, added
// in the dialog of the export, carries its profile; the files of the library
// say that the document uses it; the document copied with Ctrl into another,
// with its settings, takes the profile along, and the other carries it too,
// so that the files then say two documents use it. No errors in the page.
// Screenshots in e2e/output/profiles-carried-<what>.png.

import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { broughtIn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-profiles-'));
const data = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-profiles-data-'));
let words = '---\ntitle: A Letter\n---\n\nDear reader,\n\n';
for (let p = 1; p <= 6; p++) words += `Paragraph${p} says no more than that of the sea, which nobody has seen.\n\n`;
writeFileSync(join(desk, 'letter.md'), words);
// A profile as a printer sends one: one of those that come with Glaukopis, under another name.
const own = join(desk, 'From the printer.icc');
copyFileSync(join(root, 'resources/press/SWOP_TR005_coated_5.icc'), own);

const invoke = (app, command, args = {}) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1])`, command, args);
const infoOf = async (app, name) => (await invoke(app, 'project_list')).find((p) => p.name === name);
const profilesOf = async (app, name) => (await infoOf(app, name))?.profiles ?? [];

const LIST = '[data-projects-pane] .list';
const rowOf = (app, name) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${LIST} .row.project')).find((r) => r.querySelector('.name')?.textContent.trim() === arguments[0]) ?? null`,
    name,
  );

const app = await App.launch({ width: 1440, height: 900, dataDir: data, keepData: true });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await invoke(app, 'project_create', { name: 'Book', id: null, folder: null });
  await app.exec('location.reload();');
  await app.waitFor(`${LIST} .row.project`, 10000);
  await sleep(400);
  await broughtIn(app, 'A Letter', join(desk, 'letter.md'));

  // ---- exported for a press of one's own ----
  await app.keys(['Control', 'e']);
  await app.waitFor('dialog .kinds', 10000);
  await app.exec(
    `const pdf = document.querySelector('dialog .kinds input[value="pdf"]'); pdf.checked = true; pdf.dispatchEvent(new Event('change', { bubbles: true }));`,
  );
  await app.waitFor('dialog [data-pdf-for]', 5000);
  await app.clickText('dialog [data-pdf-for] [role="radio"]', 'A printing press');
  await app.waitFor('dialog [data-press] select', 10000);
  await app.execAsync(`await window.__glaukopisExportProfile(arguments[0])`, own);
  await sleep(300);
  const chosen = await app.exec(`return document.querySelector('dialog [data-press] select')?.value ?? ''`);
  check('the profile of one’s own is added and chosen', chosen.startsWith('own:'), chosen);
  const hash = chosen.slice('own:'.length);
  await app.exec(`window.__glaukopisExportTo(arguments[0])`, join(desk, 'for-own.pdf'));
  await app.clickText('dialog footer button', 'Export…');
  await app.waitFor('dialog .done', 60000);
  await app.clickText('dialog footer button', 'Close');
  await app.waitGone('dialog[open]', 5000);
  const file = (await invoke(app, 'files_list')).files.find((f) => f.name === 'From the printer.icc');
  check('the profile is among the files of the library', file?.hash === hash, JSON.stringify(file ?? null));

  // ---- the library says the document uses it ----
  // What the list knows of a document is written as it is closed.
  await app.go('#/files');
  await until('the document to say it carries the profile', async () => (await profilesOf(app, 'A Letter')).includes(hash) || null, 20000).then(
    () => check('the document says that it carries the profile', true),
    async () => check('the document says that it carries the profile', false, JSON.stringify(await profilesOf(app, 'A Letter'))),
  );
  await app.waitForText('body', 'From the printer.icc', 10000);
  await until('the files to say where the profile is used', () => app.exec(`return document.body.textContent.includes('A press profile in A Letter') || null`), 20000).then(
    () => check('the list of files says in which document it is the profile of a press', true),
    () => check('the list of files says in which document it is the profile of a press', false),
  );
  await app.screenshot('profiles-carried-1-files');

  // ---- copied with its settings into another document ----
  await app.home();
  await sleep(600);
  check('the profile is not carried by the other document before', !(await profilesOf(app, 'Book')).includes(hash));
  await app.drag(await rowOf(app, 'A Letter'), await rowOf(app, 'Book'), { keys: ['Control'] });
  await until('the other document to carry the profile', async () => (await profilesOf(app, 'Book')).includes(hash) || null, 20000).then(
    () => check('the document it was copied into carries the profile too', true),
    async () => check('the document it was copied into carries the profile too', false, JSON.stringify(await infoOf(app, 'Book'))),
  );
  check('and the one it was copied from still does', (await profilesOf(app, 'A Letter')).includes(hash));
  await app.screenshot('profiles-carried-2-copied');

  await app.go('#/files');
  await app.waitForText('body', 'From the printer.icc', 10000);
  await until('the files to say two documents use the profile', () => app.exec(`return document.body.textContent.includes('A press profile in 2 documents') || null`), 20000).then(
    () => check('the list of files says that two documents use it', true),
    () => check('the list of files says that two documents use it', false),
  );
  await app.screenshot('profiles-carried-3-files');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('profiles-carried-failure').catch(() => {});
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
