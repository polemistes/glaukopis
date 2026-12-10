// A document holds the reference styles it uses (record 0183). A citation
// put into a new document is set as author and date, Harvard's, the plain
// document's style, and the document then holds that style. New style…,
// under the reference style in Look, makes a style of one's own from each
// of the three shapes, which opens in the editor, and the document takes
// it and sets its citation by it. A style of one's own changed on disk
// under the same id does not change the pages; chosen again in Look, it
// does.

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1500, height: 920 });

/** The Typst of the preview, as last made; nothing before it is. */
function typst() {
  const found = execFileSync('find', [app.dataDir, '-path', '*preview*', '-name', 'document.typ'], {
    encoding: 'utf8',
  })
    .trim()
    .split('\n')[0];
  return found ? readFileSync(found, 'utf8').replace(/\s+/g, ' ') : '';
}
/** Waits until the Typst of the preview holds what is asked. */
async function typstHas(pattern, ms = 25000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if (pattern.test(typst())) return true;
    await sleep(300);
  }
  return false;
}
/** Where the citation stands in the Typst, for the log. */
const around = () => {
  const t = typst();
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
  await app.keys(['Control', 't']);
  await app.waitFor('.preview .page', 20000);
  check(
    'a citation in a new document is set by author and date, as Harvard sets it',
    await typstHas(/Nagy, 1979, p\. 73/),
    around(),
  );
  await sleep(2500);
  const held = await onDisk(id);
  check(
    'the document then holds its style, Harvard (Cite Them Right)',
    held.includes('Cite Them Right') && held.includes('<citation'),
  );
  await app.screenshot('styles-held-1-harvard');

  // --- New style… from each shape ---
  await app.click('.preview header [data-look]');
  await app.waitFor('.side .look .chips', 15000);
  await sleep(300);
  const shapes = [
    ['author-date', 'By author', /\(Nagy 1979, 73\)/],
    ['numeric', 'By number', /\\?\[1, p\. 73\\?\]/],
    ['note', 'In notes', /#footnote\[Gregory Nagy, (#emph\[)?The Best of the Achaeans/],
  ];
  for (const [shape, name, set] of shapes) {
    await app.lookSection('Notes and citations');
    await app.click('.side .look [data-new-style]');
    await app.waitFor('[data-new-style-name]');
    await app.type('[data-new-style-name]', name);
    await app.click(`[data-shape="${shape}"]`);
    await sleep(150);
    if (shape === 'author-date') await app.screenshot('styles-held-2-new-style');
    await app.click('[data-create-style]');
    const opened = await app
      .waitFor('dialog .editor .form', 10000)
      .then(() => true, () => false);
    check(`New style… from the shape ${shape} opens the style in the editor`, opened);
    await app.waitFor('dialog .sample dd', 20000).catch(() => {});
    if (shape === 'note') await app.screenshot('styles-held-3-editor');
    await app.clickText('dialog footer button', 'Cancel');
    await app.waitUntil(`return !document.querySelector('dialog[open]')`, 8000, 'the editor to go');
    const chosen = await app.lookChosen('Reference style');
    check(
      `the document takes the style made from ${shape}, and sets its citation by it`,
      chosen === name.toLowerCase().replace(/ /g, '-') && (await typstHas(set)),
      `${chosen}: ${around()}`,
    );
  }

  // --- A style of one's own changed on disk under the same id ---
  await app.lookSection('Notes and citations');
  await app.lookChoose('Reference style', 'by-author');
  check('chosen again, the style by author sets the citation', await typstHas(/\(Nagy 1979, 73\)/), around());
  const file = join(app.dataDir, 'styles', 'by-author.csl');
  const xml = readFileSync(file, 'utf8');
  const changed = xml.replace('<layout prefix="(" suffix=")" delimiter="; ">', '<layout prefix="«" suffix="»" delimiter="; ">');
  writeFileSync(file, changed);
  check('the style is changed on the computer', changed !== xml);
  // Something written, so that the pages are made anew.
  await app.click('.text-view .section .body');
  await app.keys(['End']);
  await app.keys(' More.');
  await sleep(4000);
  check(
    'the pages are made anew with the style the document holds, not the computer’s',
    (await typstHas(/More\./)) && /\(Nagy 1979, 73\)/.test(typst()) && !/«Nagy/.test(typst()),
    around(),
  );
  await app.lookSection('Notes and citations');
  await app.lookChoose('Reference style', 'by-author');
  check('chosen again in Look, the style is taken as the computer has it now', await typstHas(/«Nagy 1979, 73»/), around());
  await app.screenshot('styles-held-4-taken-again');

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
