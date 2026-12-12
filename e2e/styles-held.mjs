// A document holds the reference styles it uses (record 0183). A citation
// put into a new document is set as author and date, Harvard's, the plain
// document's style, and the document then holds that style. New style…,
// under Reference style in Document properties, makes a style of one's own
// from each of the three shapes, which opens in the editor, and the document
// takes it and sets its citation by it. A style of one's own changed on disk
// under the same id does not change the document; chosen again there, it
// does; and with no style of its own the document has that of its type
// again.

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1500, height: 920 });

/** The document as Typst, its lines made one; and where the citation stands in it, for the log. */
const typst = async () => (await app.typst()).replace(/\s+/g, ' ');
const around = (t) => {
  const at = t.indexOf('wrath');
  return at < 0 ? t.slice(0, 200) : t.slice(at, at + 160);
};
/** The document as it is on disk, its state and changes as words, where the styles it holds are read. */
async function onDisk(id) {
  const loaded = await app.projectLoad(id);
  return [loaded.state, ...loaded.updates]
    .filter(Boolean)
    .map((b) => Buffer.from(b, 'base64').toString('latin1'))
    .join('\n');
}

try {
  await app.installErrorHook();
  const bib = readFileSync(join(root, 'e2e/fixtures/sample.bib'), 'utf8');
  await app.execAsync(
    `const plan = await window.__TAURI_INTERNALS__.invoke('import_bib_text', { text: arguments[0] });
     await window.__TAURI_INTERNALS__.invoke('import_apply', { plan });`,
    bib,
  );

  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Wrath');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  const id = await app.execAsync(
    `const list = await window.__TAURI_INTERNALS__.invoke('project_list');
     return list.find((p) => p.name === 'Wrath')?.id ?? null;`,
  );
  await sleep(1500);
  check('a new document that cites nothing holds no style', !(await onDisk(id)).includes('<citation'));

  // --- A citation in a new document: by author and date ---
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.keys('It names a wrath ');
  await app.keys('@');
  await app.waitFor('.picker input');
  await app.keys('nagy best');
  await sleep(250);
  await app.press('Enter');
  await app.waitFor('.editor .locator input');
  await app.keys('73');
  await app.press('Enter');
  await app.waitGone('.editor');
  await app.keys('.');
  let set = await typst();
  check('a citation in a new document is set by author and date, as Harvard sets it', /Nagy, 1979, p\. 73/.test(set), around(set));
  await sleep(2500);
  const held = await onDisk(id);
  check(
    'the document then holds its style, Harvard (Cite Them Right)',
    held.includes('Cite Them Right') && held.includes('<citation'),
  );

  // --- New style… from each shape ---
  const shapes = [
    ['author-date', 'By author', /\(Nagy 1979, 73\)/],
    ['numeric', 'By number', /\\?\[1, p\. 73\\?\]/],
    ['note', 'In notes', /#footnote\[Gregory Nagy, (#emph\[)?The Best of the Achaeans/],
  ];
  for (const [shape, name, pattern] of shapes) {
    await app.openAbout('Reference style');
    await app.click('dialog[open] [data-new-style]');
    await app.waitFor('[data-new-style-name]');
    await app.type('[data-new-style-name]', name);
    await app.click(`[data-shape="${shape}"]`);
    await sleep(150);
    if (shape === 'author-date') await app.screenshot('styles-held-1-new-style');
    await app.click('[data-create-style]');
    const opened = await app
      .waitFor('dialog .editor .form', 10000)
      .then(() => true, () => false);
    check(`New style… from the shape ${shape} opens the style in the editor`, opened);
    await app.waitFor('dialog .sample dd', 20000).catch(() => {});
    if (shape === 'note') await app.screenshot('styles-held-2-editor');
    await app.clickText('dialog footer button', 'Cancel');
    await app.waitGone('dialog .editor', 8000);
    const chosen = await app.styleChosen();
    await app.closeAbout();
    set = await typst();
    check(
      `the document takes the style made from ${shape}, and sets its citation by it`,
      chosen === name.toLowerCase().replace(/ /g, '-') && pattern.test(set),
      `${chosen}: ${around(set)}`,
    );
  }

  // --- A style of one's own changed on disk under the same id ---
  await app.chooseStyle('by-author');
  set = await typst();
  check('chosen again, the style by author sets the citation', /\(Nagy 1979, 73\)/.test(set), around(set));
  const file = join(app.dataDir, 'styles', 'by-author.csl');
  const xml = readFileSync(file, 'utf8');
  const changed = xml.replace('<layout prefix="(" suffix=")" delimiter="; ">', '<layout prefix="«" suffix="»" delimiter="; ">');
  writeFileSync(file, changed);
  check('the style is changed on the computer', changed !== xml);
  set = await typst();
  check('the document is made with the style it holds, not the computer’s', /\(Nagy 1979, 73\)/.test(set) && !/«Nagy/.test(set), around(set));
  await app.chooseStyle('by-author');
  set = await typst();
  check('chosen again, the style is taken as the computer has it now', /«Nagy 1979, 73»/.test(set), around(set));

  // --- No style of its own ---
  const ofType = await app.chooseStyle('', { close: false });
  check('the first in the list is the style of the document type, by its name', ofType && /Harvard/.test(await app.exec(`return document.querySelector('dialog[open] select[data-style] option').textContent`)));
  await app.closeAbout();
  set = await typst();
  check('and chosen, the document is set by it again', /Nagy, 1979, p\. 73/.test(set), around(set));

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('styles-held-failure').catch(() => {});
  console.error('page errors:', await app.pageErrors().catch(() => []));
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
