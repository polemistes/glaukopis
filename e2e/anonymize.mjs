// Anonymize, a setting of the document (record 0191): a document with an
// author whose name stands in its preface and in a note of a chapter.
// Without Anonymize the author is on the pages. Checked in Document
// properties under Details, the window names the two elements at once; the
// name of another contributor written there is looked for too, and the line
// is gone without the box. The preface pressed: the details are kept, and
// the text is there; the author is no longer on the title block, while the
// preface still has the name. The checklist says the same of the same
// elements. The name taken out of both, the window opened again says
// nothing. Exported to Word and to PDF, with the request the application
// itself makes, no file names the author; the document keeps its
// contributor, and with Anonymize off it is named again. No errors in the
// page. Screenshots in e2e/output/anonymize-<n>-<what>.png.

import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}
/** Waits, at most `ms`, until `probe` gives what `ok` takes; gives the last it gave. */
async function until(probe, ok, ms = 15000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(250);
    got = await probe();
  }
  return got;
}

const app = await App.launch({ width: 1500, height: 920 });
const NAMES = '[data-names-in-text]';
/** The places the window names under the box; null where it says nothing. */
const named = () =>
  app.exec(
    `const line = document.querySelector('dialog[open] ${NAMES}');
     return line ? Array.from(line.querySelectorAll('button')).map((b) => b.textContent.trim()) : null;`,
  );
const anonymized = () => app.exec(`return document.querySelector('dialog[open] [data-anonymize] input')?.checked ?? null`);
/** Writes the name of the first contributor in the window, in the place of what it was. */
async function author(name) {
  await app.click('dialog[open] [data-contributor="1"] input');
  await app.keys(['Control', 'a']);
  await app.keys(name);
}
/** The words on the pages of the typesetting. */
const pages = () => app.exec(`return Array.from(document.querySelectorAll('.preview .page .line')).map((l) => l.textContent.trim()).join(' / ')`);
/** The body of the section of an element in the text, by its name. */
const bodyOf = async (name) => {
  const id = await app.exec(
    `return Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading .prose')?.textContent.trim() === arguments[0])?.dataset.section ?? null`,
    name,
  );
  return `.text-view .section[data-section="${id}"] .body`;
};
/** Adds an element under the document, and writes its text. */
async function element(name, words) {
  await app.newElementUnder();
  await app.keys(name);
  await app.press('Enter');
  await sleep(400);
  await app.press('Escape');
  await sleep(300);
  const body = await bodyOf(name);
  await app.click(body);
  await app.waitFor(`${body} .prose[contenteditable="true"]`, 5000);
  await sleep(200);
  await app.keys(words);
  return body;
}

try {
  await app.installErrorHook();
  await app.beginProject();
  await app.type('dialog input', 'Wrath');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await element('Preface', 'My thanks to the Bergstrand family.');
  await element('Chapter', 'Sing, goddess, of the wrath');
  await app.keys(['Control', 'Alt', 'f']);
  await sleep(400);
  await app.keys('As Bergstrand, Anna has shown.');
  await sleep(300);
  await app.press('Escape');
  await sleep(400);
  await app.addPart('Title block');

  // ---- the author, on the pages ----
  await app.openAbout('Details');
  await app.clickText('dialog[open] button', 'Add a contributor');
  await sleep(200);
  await author('Anna Bergstrand');
  check('Anonymize stands under Details, and is off', (await anonymized()) === false);
  check('nothing is said of names while it is off', (await named()) === null);
  await app.closeAbout(true);
  if (!(await app.exists('.side.typesetting .preview'))) await app.typeset();
  const before = await until(pages, (p) => p.includes('Anna Bergstrand'), 40000);
  check('the author stands on the title block', /Anna Bergstrand/.test(before), before.slice(0, 200));

  // ---- checked: said at once ----
  await app.openAbout('Details');
  await app.click('dialog[open] [data-anonymize] input');
  let places = await until(named, (n) => n?.length === 2, 4000);
  check('checked, the window names the elements at once, in the order of the document', places?.join() === 'Chapter,Preface', JSON.stringify(places));
  check('in its words', (await app.text(`dialog[open] ${NAMES}`)).includes('The names of the contributors stand in the text of:'));
  await app.screenshot('anonymize-1-named');
  // Another name written in the window, and not kept.
  await author('Carl Nobody');
  places = await until(named, (n) => n === null, 4000);
  check('a name written there is looked for as it stands', places === null, JSON.stringify(places));
  await author('Anna Bergstrand');
  await until(named, (n) => n?.length === 2, 4000);
  await app.click('dialog[open] [data-anonymize] input');
  check('unchecked, nothing is said', (await until(named, (n) => n === null, 3000)) === null);
  await app.click('dialog[open] [data-anonymize] input');
  await until(named, (n) => n?.length === 2, 4000);

  // ---- an element pressed: kept, and there ----
  await app.clickText(`dialog[open] ${NAMES} button`, 'Preface');
  await app.waitGone('dialog[open]', 5000);
  await sleep(600);
  const there = await app.exec(
    `const top = document.querySelector('.text-view')?.getBoundingClientRect();
     const s = Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.textContent.includes('Bergstrand family'));
     const b = s?.getBoundingClientRect();
     return !!b && b.top >= top.top - 2 && b.top < top.bottom;`,
  );
  check('the preface is in the text', there);
  const after = await until(pages, (p) => p && !p.includes('Anna Bergstrand'), 30000);
  check('the details were kept: the author is off the title block', !/Anna Bergstrand/.test(after) && /Wrath/.test(after), after.slice(0, 200));
  check('and the text is as it was', /Bergstrand family/.test(after));
  await app.screenshot('anonymize-2-pages');

  // ---- the checklist ----
  await app.openAbout('Checklist');
  const remark = await app.exec(
    `const li = Array.from(document.querySelectorAll('dialog[open] .remarks li')).find((l) => l.textContent.includes('The names of the contributors'));
     return li ? Array.from(li.querySelectorAll('button')).map((b) => b.textContent.trim()) : null;`,
  );
  check('the checklist names the same elements', remark?.join() === 'Chapter,Preface', JSON.stringify(remark));
  await app.screenshot('anonymize-3-checklist');
  await app.closeAbout();

  // ---- the names taken out ----
  const preface = await bodyOf('Preface');
  await app.click(preface);
  await sleep(300);
  await app.keys(['Control', 'a']);
  await app.keys('My thanks to everyone.');
  await sleep(400);
  const chapter = await bodyOf('Chapter');
  await app.click(chapter);
  await sleep(300);
  await app.keys(['Control', 'a']);
  await app.keys('Sing, goddess, of the wrath.');
  await sleep(600);
  await app.openAbout('Details');
  check('opened again, it is anonymized', (await anonymized()) === true);
  await sleep(600);
  check('and says nothing of names', (await named()) === null, JSON.stringify(await named()));
  const kept = await app.exec(`return Array.from(document.querySelectorAll('dialog[open] [data-contributor] input')).map((i) => i.value).filter(Boolean)`);
  check('the contributor is still in the document', kept.join() === 'Anna Bergstrand', JSON.stringify(kept));
  await app.closeAbout();

  // ---- what is made ----
  const exported = async (name, target) => {
    const path = join(app.dataDir, name);
    await app.execAsync(`await window.__glaukopisExport.to(arguments[0], arguments[1]); return true;`, path, target);
    return path;
  };
  const inWord = (path) => execFileSync('unzip', ['-p', path], { encoding: 'latin1', maxBuffer: 1 << 26 });
  const word = await exported('anonymous.docx', 'docx');
  check('the file for Word has the text, and no author', /Sing, goddess/.test(inWord(word)) && !/Bergstrand/.test(inWord(word)));
  const pdf = await exported('anonymous.pdf', 'pdf');
  const read = (path) => {
    const of = (tool, args) => {
      try {
        return execFileSync(tool, args, { encoding: 'utf8' });
      } catch {
        return null;
      }
    };
    return { words: of('pdftotext', [path, '-']), says: of('pdfinfo', [path]) };
  };
  check('a PDF is made', existsSync(pdf));
  const said = read(pdf);
  if (said.words !== null) check('with the text, and no author on its pages or in what it says of itself', /Sing, goddess/.test(said.words) && !/Bergstrand/.test(said.words + said.says), (said.says ?? '').split('\n').slice(0, 3).join(' | '));

  // ---- off again ----
  await app.openAbout('Details');
  await app.click('dialog[open] [data-anonymize] input');
  await app.closeAbout(true);
  const named2 = await exported('named.docx', 'docx');
  check('turned off, the author is in the file again', /Anna Bergstrand/.test(inWord(named2)));

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('anonymize-failure').catch(() => {});
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
