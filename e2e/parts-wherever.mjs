// What Glaukopis makes is about the element it stands under, wherever that
// is (record 0182). A document of two chapters, each citing and each with
// an element Bibliography under it, and a table of contents under the
// first: the pages show each chapter's own bibliography with its own works,
// and the first chapter's contents list its sections alone; typeset from
// the first chapter, the same; a bibliography added at the top of the
// document lists every work. No errors in the page. Screenshots in
// e2e/output/parts-wherever-<n>-<what>.png.

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1500, height: 920 });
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
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);

  /** Adds an element under the one pressed in the diagram, named. */
  const addUnder = async (target, name) => {
    await app.click(target);
    await app.keys(['Alt', 'Shift', 'Enter']);
    await app.waitFor('.diagram .node.renaming .prose', 3000);
    await sleep(120);
    await app.keys(name);
    await app.press('Enter');
    await app.waitGone('.diagram .node.renaming', 3000);
    await sleep(200);
  };
  /** A node of the diagram by its name, all of the diagram shown first. */
  const node = async (name) => {
    await app.click('.diagram');
    await app.keys(['Control', '0']);
    await sleep(400);
    return app.findByText('.diagram .node', name);
  };
  /** Makes an element of a kind, by the Kind of its menu in the diagram. */
  const kindOf = async (name, kind) => {
    await app.rightClick(await node(name));
    await app.waitFor('.menu');
    await sleep(150);
    await app.clickText('.menu [role="menuitem"]', 'Kind');
    await sleep(250);
    await app.click(
      await app.exec(
        `const menus = document.querySelectorAll('.menu');
         return Array.from(menus[menus.length - 1].querySelectorAll('[role="menuitem"]')).find((i) => i.querySelector('.label .truncate')?.textContent.trim() === arguments[0])`,
        kind,
      ),
    );
    await sleep(400);
  };

  await addUnder('.diagram .node.root', 'Achilles');
  await addUnder('.diagram .node.root', 'Hector');
  await addUnder(await node('Achilles'), 'In this chapter');
  await addUnder(await node('Achilles'), 'The shield');
  await addUnder(await node('Achilles'), 'Works on Achilles');
  await addUnder(await node('Hector'), 'Works on Hector');
  await kindOf('In this chapter', 'Table of contents');
  await kindOf('Works on Achilles', 'Bibliography');
  await kindOf('Works on Hector', 'Bibliography');
  await app.screenshot('parts-wherever-1-the-tree');

  // --- The text, with its citations ---
  await app.click('.diagram .node.root');
  await sleep(200);
  await app.view('text');
  await sleep(400);
  /** The body of the text of an element, by its name. */
  const bodyOf = async (name) =>
    app.exec(
      `const s = Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading .prose')?.textContent.trim() === arguments[0]);
       return s?.querySelector('.body .ProseMirror') ?? s?.querySelector('.body') ?? null`,
      name,
    );
  /** Writes in the text of an element, and cites a work found by some words. */
  const write = async (name, words, work) => {
    await app.click(await bodyOf(name));
    await sleep(250);
    await app.keys(words);
    await app.keys('@');
    await app.waitFor('.picker input');
    await app.keys(work);
    await sleep(300);
    await app.press('Enter');
    await app.waitFor('.editor .locator input');
    await app.press('Enter');
    await app.waitGone('.editor');
    await app.keys('.');
    await sleep(200);
  };
  await write('Achilles', 'Achilles is the hero ', 'nagy best');
  await write('The shield', 'The shield is made ', 'west rise');
  await write('Hector', 'Hector is the other ', 'west rise');
  await app.screenshot('parts-wherever-2-the-text');

  // --- The pages of the whole document ---
  await app.keys(['Control', 't']);
  await app.waitFor('.preview .page', 20000);
  /** The text of the pages. */
  const pagesText = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('.side.typesetting .preview .page .texts span')).map((s) => s.textContent).join(' ')`,
    );
  /** Waits until the text of the pages is as asked, and gives it. */
  const pagesWhen = async (test, ms = 30000) => {
    const from = Date.now();
    let text = await pagesText();
    while (!test(text) && Date.now() - from < ms) {
      await sleep(400);
      text = await pagesText();
    }
    return text;
  };
  /** From where some words stand last, the heading after any line of contents, up to where others do, or to the end. */
  const between = (text, from, to) => {
    const start = text.lastIndexOf(from);
    if (start < 0) return '';
    const end = to ? text.indexOf(to, start + from.length) : -1;
    return text.slice(start, end < 0 ? text.length : end);
  };
  const count = (text, words) => text.split(words).length - 1;
  /** The Typst the preview was made of. */
  const typ = () => {
    const work = join(app.dataDir, 'work');
    return readFileSync(join(work, readdirSync(work)[0], 'preview', 'document.typ'), 'utf8');
  };

  let text = await pagesWhen((t) => t.includes('Works on Hector') && t.includes('West'));
  const ofAchilles = between(text, 'Works on Achilles', 'Hector');
  const ofHector = between(text, 'Works on Hector', null);
  check(
    "the first chapter's bibliography lists the works cited in it, Nagy and West",
    ofAchilles.includes('Nagy') && ofAchilles.includes('West'),
    ofAchilles.slice(0, 300),
  );
  check(
    "the second chapter's lists West, the one work cited in it, and not Nagy",
    ofHector.includes('West') && !ofHector.includes('Nagy'),
    ofHector.slice(0, 300),
  );
  check(
    "the first chapter's contents list its sections, and nothing of the second chapter",
    count(text, 'The shield') === 3 && count(text, 'Works on Hector') === 1 && count(text, 'Works on Achilles') === 2,
    `${count(text, 'The shield')} ${count(text, 'Works on Hector')} ${count(text, 'Works on Achilles')}`,
  );
  check('the contents are an outline bounded by the chapter', /#outline\(title: none[^\n]*\.after\(<gk-from-\d+>\)\.before\(<gk-to-\d+>\)/.test(typ()));
  await app.screenshot('parts-wherever-3-the-pages');

  // --- Typeset from the first chapter ---
  await app.elementMenu('Achilles', 'Typeset from here');
  text = await pagesWhen((t) => !t.includes('Hector') && t.includes('Works on Achilles'));
  const alone = between(text, 'Works on Achilles', null);
  check(
    'typeset from the chapter, its bibliography lists its works, and its contents its sections',
    !text.includes('Hector') && alone.includes('Nagy') && alone.includes('West') && count(text, 'The shield') === 3,
    text.slice(0, 400),
  );
  await app.screenshot('parts-wherever-4-from-the-chapter');
  await app.elementMenu('Achilles', 'Typeset from here');
  await pagesWhen((t) => t.includes('Hector'));

  // --- A bibliography of the whole document lists every work ---
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await addUnder('.diagram .node.root', 'Works of the book');
  await kindOf('Works of the book', 'Bibliography');
  text = await pagesWhen((t) => t.includes('Works of the book') && between(t, 'Works of the book', null).includes('West'));
  const ofBook = between(text, 'Works of the book', null);
  check('a bibliography at the top lists every work cited in the document', ofBook.includes('Nagy') && ofBook.includes('West'), ofBook.slice(0, 300));
  check(
    "and the second chapter's still lists its own alone",
    !between(text, 'Works on Hector', 'Works of the book').includes('Nagy'),
    between(text, 'Works on Hector', 'Works of the book').slice(0, 300),
  );
  await app.screenshot('parts-wherever-5-the-book');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.log(String(error.stack ?? error));
  check('the script ran to its end', false);
} finally {
  await app.close();
}

console.log(`\n${checks.filter((c) => c.ok).length} of ${checks.length} checks passed`);
process.exit(checks.every((c) => c.ok) ? 0 : 1);
