// One chain of document types (record 0149): the reference style is a row
// of Look like any other, whose change is counted at the top and taken away
// by Reset; Look as in… takes what another type comes to into the document
// as its own changes; the plain document is the writer's to change: Edit in
// the chooser edits it in Look, every change written into the writer's
// changes of it (plain.json among their own types), which every type that
// does not say otherwise follows and a type that does say otherwise does
// not; Reset in the chooser takes them away; and the settings have no
// default look and no default citation style.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1500, height: 940 });

/** The Typst of the preview, as last made; nothing before it is. */
function typst() {
  const found = execFileSync('find', [app.dataDir, '-name', 'document.typ'], { encoding: 'utf8' }).trim().split('\n')[0];
  return found ? readFileSync(found, 'utf8') : '';
}
/** Waits until the Typst of the preview holds what is asked, or not. */
async function typstHas(pattern, yes = true, ms = 20000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if (pattern.test(typst()) === yes) return true;
    await sleep(300);
  }
  return false;
}
/** The writer's changes of the plain document, as kept; null where there are none. */
function plainKept() {
  const file = join(app.dataDir, 'templates', 'plain.json');
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
}
/** Waits until what the writer's changes of the plain document are passes the test. */
async function plainIs(test, ms = 15000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if (test(plainKept())) return true;
    await sleep(300);
  }
  return false;
}
/** The line under a row of Look that says where its value comes from; nothing where none. */
const fromOf = (label) =>
  app.exec(
    `const row = ${app.lookRow(label)};
     const next = row?.nextElementSibling;
     return next?.classList.contains('from') ? next.textContent.replace(/\\s+/g, ' ').trim() : null;`,
  );

try {
  await app.installErrorHook();
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Wrath and the hero');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await sleep(400);
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.keys('The wrath of Achilles as a word, and a word as a wrath.');
  await sleep(300);
  await app.keys(['Control', 't']);
  await app.waitFor('.preview .page', 20000);
  await app.click('.preview header [data-look]');
  await app.openLook();
  check('a new document is set on the plain page, in Libertinus Serif', await typstHas(/Libertinus Serif/));

  // --- The reference style is a row like the others ---
  await app.lookSection('Notes and citations');
  await sleep(300);
  check(
    'the reference style is the plain document’s, and says nothing of where it is from',
    (await app.lookChosen('Reference style')) === 'chicago-notes-bibliography' && (await fromOf('Reference style')) === null,
    String(await app.lookChosen('Reference style')),
  );
  await app.lookChoose('Reference style', 'apa');
  await sleep(1200);
  let top = await app.lookTop();
  check(
    'another style is a change of the document, counted at the top and said on its row',
    top.changes === 1 && (await fromOf('Reference style')) === 'Changed in this document · Reset',
    `${JSON.stringify(top)} ${await fromOf('Reference style')}`,
  );
  await app.click('.side .look .whole [data-reset]');
  await sleep(800);
  top = await app.lookTop();
  check(
    'Reset takes it away',
    top.changes === 0 && (await app.lookChosen('Reference style')) === 'chicago-notes-bibliography',
    JSON.stringify(top),
  );
  await app.screenshot('document-types-1-style');

  // --- Look as in… ---
  await app.lookSection('Document type');
  await sleep(300);
  check('Look as in… offers the types and chooses nothing', (await app.lookChosen('Look as in…')) === '');
  await app.lookChoose('Look as in…', 'manuscript');
  await sleep(1200);
  top = await app.lookTop();
  check(
    'Manuscript’s look is taken in as the document’s changes, the type staying the plain document',
    top.what === 'Plain document' && top.changes > 3 && (await app.lookChosen('Look as in…')) === '',
    JSON.stringify(top),
  );
  check('and the preview is in Times New Roman', await typstHas(/Times New Roman/));
  await app.screenshot('document-types-2-look-as');
  await app.click('.side .look .whole [data-reset]');
  await sleep(800);
  check('Reset brings the plain page back', (await app.lookTop()).changes === 0 && (await typstHas(/Libertinus Serif/)));

  // --- The plain document is the writer's to change ---
  await app.openChooser();
  check(
    'the plain document, chosen, has Edit, and no Reset while nothing of it is changed',
    (await app.exists('dialog[open] .chooser .about [data-edit-type]')) && !(await app.exists('dialog[open] [data-reset-plain]')),
  );
  await app.click('dialog[open] .chooser .about [data-edit-type]');
  await app.waitGone('dialog[open]', 8000);
  await app.waitFor('.side .look [data-editing]', 8000).catch(() => {});
  await sleep(500);
  top = await app.lookTop();
  check('Edit opens Look editing the plain document', top.editing === 'Editing the document type “Plain document”', JSON.stringify(top));
  await app.type('.side .look .search input', 'font');
  await sleep(300);
  await app.lookChoose('Font', 'Gentium Plus');
  check(
    'a change made while it is edited goes into the writer’s changes of the plain document',
    await plainIs((p) => p?.look?.font?.family === 'Gentium Plus'),
    JSON.stringify(plainKept()),
  );
  await sleep(1500);
  top = await app.lookTop();
  check('the document carries no change of its own', top.changes === 0, JSON.stringify(top));
  check('and the preview follows the plain document', await typstHas(/Gentium Plus/));
  await app.screenshot('document-types-3-plain-edited');
  await app.clickText('.side .look [data-editing] button', 'Done');
  await sleep(500);

  // --- Every type that does not say otherwise follows it ---
  await app.chooseWhat('Journal article');
  await sleep(500);
  check('a journal article, which says nothing of the font, follows the plain document', await typstHas(/Gentium Plus/));
  await app.chooseWhat('Manuscript');
  await sleep(500);
  check('Manuscript, which says its own font, keeps it', await typstHas(/Times New Roman/));
  await app.screenshot('document-types-4-manuscript');

  // --- Reset in the chooser ---
  await app.chooseWhat('Plain document', { close: false });
  await sleep(500);
  check('Reset stands beside Edit on the plain document', await app.exists('dialog[open] [data-reset-plain]'));
  await app.click('dialog[open] [data-reset-plain]');
  check('Reset takes the writer’s changes of the plain document away', await plainIs((p) => p === null));
  await sleep(300);
  await app.press('Escape');
  await app.waitGone('dialog[open]', 3000).catch(() => {});
  check('and the plain page is back', await typstHas(/Libertinus Serif/));

  // --- The settings have only the default type ---
  await app.keys(['Control', ',']);
  await app.waitForText('dialog[open] header h2', 'Settings', 5000);
  await sleep(300);
  const labels = await app.exec(
    `return Array.from(document.querySelectorAll('dialog[open] label')).map((l) => l.textContent.trim())`,
  );
  check(
    'the settings have Default document type, and no default look or citation style',
    labels.includes('Default document type') && !labels.includes('Default look') && !labels.includes('Default citation style'),
    labels.filter((l) => /Default/.test(l)).join(' | '),
  );
  await app.press('Escape');

  const errors = await app.pageErrors();
  check('no errors on the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  checks.push({ name: 'the script ran to its end', ok: false });
  await app.screenshot('document-types-error').catch(() => {});
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok).length;
console.log(failed ? `\n${failed} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
