// The authors of a chapter: a book of three elements made in the window, as an
// academic book, and set as chapters, whose own author is written in its Document
// properties, and one chapter's author in that chapter's own. The chapters
// show the book's author in grey there, and only the chapter that says one
// has a line of its authors on the pages, under its name, in the byline
// style; the book's author is under no chapter. No element is put into the
// tree for it. Exported to Word, the line stands under the chapter's name
// there too. No errors in the page. Screenshots in
// e2e/output/pages-authors-<what>.png.

import { execFileSync } from 'node:child_process';
import { App, sleep } from './harness.mjs';
import { drawn, thingsOn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const words = (id) => `${id} begins, ${'and the ice lay still about the ship until the day was ending. '.repeat(6)}`;

/** Adds an element under the document, and writes its text. */
async function element(app, name, text) {
  await app.newElementUnder();
  await app.keys(name);
  await app.press('Enter');
  await sleep(400);
  await app.press('Escape');
  await sleep(300);
  const id = await app.exec(
    `return Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading .prose')?.textContent.trim() === arguments[0])?.dataset.section ?? null`,
    name,
  );
  const body = `.text-view .section[data-section="${id}"] .body`;
  await app.click(body);
  await app.waitFor(`${body} .prose[contenteditable="true"]`, 5000);
  await sleep(200);
  await app.keys(text);
  await sleep(300);
  await app.press('Escape');
  await sleep(300);
}

/** Writes the name of the first contributor in Document properties. */
async function author(app, name) {
  await app.clickText('dialog[open] button', 'Add a contributor');
  await sleep(200);
  await app.click('dialog[open] [data-contributor="1"] input');
  await app.keys(['Control', 'a']);
  await app.keys(name);
  await sleep(500);
}

const app = await App.launch({ width: 1440, height: 900 });
try {
  await app.installErrorHook();
  await app.beginProject();
  await app.type('dialog input', 'The North');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  for (const name of ['The aurora', 'The bear', 'The return']) await element(app, name, words(name));
  check('the academic book is chosen', await app.chooseWhat('Academic book'));
  // What stands straight under an academic book is a part of it, and only chapters have a line of authors.
  for (const name of ['The aurora', 'The bear', 'The return']) {
    await app.elementMenu(name, 'Set as');
    await sleep(250);
    await app.choosePart('Chapter');
    await sleep(400);
  }

  // ---- the book's author, and one chapter's own ----
  await app.openAbout('Details');
  await author(app, 'Robert Book');
  await app.closeAbout(true);
  await sleep(400);
  const elements = () => app.exec(`return document.querySelectorAll('.text-view .section').length`);
  const before = await elements();
  await app.elementMenu('The bear', 'Document properties…');
  await app.waitForText('dialog[open] h2', 'Document properties', 5000);
  await app.documentSection('Details');
  const grey = await app.exec(`return document.querySelector('dialog[open]')?.innerHTML.includes('Robert Book') ?? false`);
  check("the chapter shows the book's author, in grey", grey);
  await author(app, 'Ann Owl');
  await app.screenshot('pages-authors-properties.png');
  await app.closeAbout(true);
  await sleep(400);
  check('no element is put into the tree for it', (await elements()) === before, `${before} → ${await elements()}`);

  // ---- on the pages ----
  await app.view('pages');
  await drawn(app);
  const all = await until('the line of authors', async () => {
    const things = await thingsOn(app);
    return things.some((thing) => thing.style === 'byline') ? things : null;
  }, 30000);
  const lines = all.filter((thing) => thing.style === 'byline');
  check('one chapter has a line of authors', lines.length === 1, lines.map((line) => line.words).join(' | '));
  check('it says its own author', lines[0]?.words === 'Ann Owl', lines[0]?.words);
  const name = all.findIndex((thing) => thing.place?.steps?.[0] === 'name' && thing.words.includes('The bear'));
  const line = all.findIndex((thing) => thing.style === 'byline');
  check('it stands under the chapter’s name, on its page', name >= 0 && line === name + 1 && all[line].page === all[name].page, `${name} ${line}`);
  check("the book's author is under no chapter", !all.some((thing) => thing.words.includes('Robert Book')));
  await app.execAsync(
    `const at = document.querySelector('.pages-view [data-page="' + arguments[0] + '"]'); at?.scrollIntoView({ block: 'start' });`,
    all[line]?.page ?? 1,
  );
  await sleep(800);
  await app.screenshot('pages-authors-page.png');

  // ---- in Word ----
  const { path } = await app.exportAs('docx');
  const xml = execFileSync('unzip', ['-p', path, 'word/document.xml'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const paragraphs = xml.split('</w:p>').map((p) => p.replace(/<[^>]+>/g, '').trim()).filter(Boolean);
  const at = paragraphs.findIndex((p) => p.endsWith('The bear'));
  check('in Word the line stands under the chapter’s name', at >= 0 && paragraphs[at + 1] === 'Ann Owl', paragraphs.slice(at, at + 2).join(' | '));
  check("and the book's author under none", !paragraphs.slice(1).some((p) => p === 'Robert Book'));

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('pages-authors-failed.png').catch(() => {});
} finally {
  await app.close();
  await sleep(200);
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
