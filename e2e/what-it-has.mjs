// What a document has of its type (typesetting anew, step 17), under the type
// in use in the tab Document type of Document properties: how many parts,
// chapters and sections it comes to, and the parts that the type lists, each
// with a check or with Add, which puts it where the type has it, one Undo
// taking it away. The type in use is in view as the tab is opened; chosen, a
// type stays where it was pressed, and what it has is right at once. A type
// that is taken from an element over this one says nothing of it here; a
// document of its own within another is told of by itself. And in another
// language than the interface, the words are those of the document.
// Screenshots in e2e/output/what-it-has-<n>-<what>.png.
//
//     node e2e/what-it-has.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const prose = 'The owl of Athena looked out over a sleeping city, and nothing escaped those eyes.\n\n';
const chapter = (name) => `# ${name}\n\n${prose}## First of ${name}\n\n${prose}## Second of ${name}\n\n${prose}`;
writeFileSync(
  join(desk, 'book.md'),
  `---\ntitle: The Sea\n---\n\nA book of tides, by one who has seen them.\n\n${['Introduction', 'The tides', 'The winds', 'The shores', 'Conclusion'].map(chapter).join('')}# Works cited\n\n${prose}`,
);

const app = await App.launch({ width: 1440, height: 900 });
/** What is said under the type in use: how many of each division, and each part with whether it is there; and whether all of it is in view. */
const has = () =>
  app.exec(
    `const entry = document.querySelector('dialog[open] .template.chosen');
     const box = entry?.querySelector('.in-document');
     if (!entry) return null;
     const pane = entry.closest('.form').getBoundingClientRect();
     const search = document.querySelector('dialog[open] .chooser .top').getBoundingClientRect();
     const at = entry.getBoundingClientRect();
     const parts = [...(box?.querySelectorAll('li') ?? [])];
     const name = (li) => li.querySelector('.name').textContent.trim();
     return {
       type: entry.querySelector('.name').textContent.trim(),
       said: !!box,
       comes: (box?.querySelector('[data-comes-to]')?.textContent ?? '').replace(/[\\u2068\\u2069]/g, '').trim(),
       there: parts.filter((li) => li.matches('.there') && li.querySelector('svg')).map(name),
       missing: parts.filter((li) => li.querySelector('button')?.textContent.trim() === 'Add').map(name),
       inView: at.top >= search.bottom - 1 && at.bottom <= pane.bottom + 1,
       top: Math.round(at.top),
     };`,
  );
const comes = (words) =>
  app.waitUntil(
    `return document.querySelector('dialog[open] [data-comes-to]')?.textContent.replace(/[\\u2068\\u2069]/g, '').trim() === ${JSON.stringify(words)}`,
    8000,
    `the document to come to ${words}`,
  ).then(
    () => true,
    () => false,
  );
const add = async (part) => {
  await app.click(
    await app.exec(
      `return [...document.querySelectorAll('dialog[open] .in-document li')].find((li) => li.querySelector('.name').textContent.trim() === arguments[0])?.querySelector('button')`,
      part,
    ),
  );
  await sleep(350);
};
/** The elements under The Sea, with the names of the texts that have none as a dash. */
const sections = () =>
  app.exec(
    `return [...document.querySelectorAll('.text-view .section .heading')].map((h) => h.querySelector('.prose')?.textContent.trim() || '—').map((name) => (name === 'Name of the element' ? '—' : name)).filter((name) => !/^(First|Second) of /.test(name))`,
  );
const asText = async () => {
  await app.view('text');
  await app.waitFor('.text-view .section', 8000);
  await sleep(500);
};

try {
  await app.installErrorHook();
  await broughtIn(app, 'All of it', join(desk, 'book.md'));
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.elementMenu('The Sea', 'Typeset from here');
  await asText();

  // ==== chosen ====
  await app.openChooser();
  const before = await has();
  check('a type that is taken from the element over this one says nothing of it here', before.type === 'Plain document' && !before.said, JSON.stringify(before));
  await app.chooseWhat('Textbook', { close: false });
  check('a textbook is chosen, and the document comes to six chapters, by its own rules', await comes('No parts · 6 chapters · 10 sections'), JSON.stringify(await has()));
  const book = await has();
  check(
    'it lists the parts of the type in its order, none of which are there',
    book.there.length === 0 && book.missing.length === 13 && book.missing.slice(0, 3).join() === 'Half title,Title block,Copyright page' && !book.missing.some((p) => /text|notes/i.test(p)),
    book.missing.join(' | '),
  );
  check('all of it is in view', book.inView, JSON.stringify(book));
  await app.screenshot('what-it-has-1-textbook');

  // ==== added ====
  await add('Title block');
  await add('Table of contents');
  await add('Bibliography');
  const after = await has();
  check('what was added is there, and the window stays', after.there.join() === 'Title block,Table of contents,Bibliography' && after.missing.length === 10, JSON.stringify(after));
  check('the text of the top, made an element without a name, is no chapter, and the parts are none', await comes('No parts · 6 chapters · 10 sections'), after.comes);
  check('nothing moved under the pointer', after.top === book.top, `${book.top}, ${after.top}`);
  await app.screenshot('what-it-has-2-added');
  await app.closeChooser();
  let now = await sections();
  check(
    'each stands where the type has it: the title and the contents before the text, the bibliography at the end',
    now.join(' | ').endsWith('Title block | Contents | — | Introduction | The tides | The winds | The shores | Conclusion | Works cited | Bibliography'),
    now.join(' | '),
  );
  await app.screenshot('what-it-has-3-in-the-text');

  // ==== a part said of an element ====
  await app.elementMenu('Works cited', 'Part');
  await sleep(250);
  await app.choosePart('Glossary');
  await sleep(400);
  await app.openChooser();
  const again = await has();
  check('opened anew, the type in use is in view with what it has', again.inView && again.there.includes('Glossary'), JSON.stringify(again));
  check('and there is a chapter fewer', await comes('No parts · 5 chapters · 10 sections'), (await has()).comes);
  await app.screenshot('what-it-has-4-opened-anew');

  // ==== another type ====
  const top = await app.exec(
    `const e = ${app.chooserEntry('Novel')}; e.scrollIntoView({ block: 'center' }); return Math.round(e.getBoundingClientRect().top)`,
  );
  await app.click(await app.exec(`return ${app.chooserEntry('Novel')}.querySelector('.choose')`));
  await app.waitUntil(`return document.querySelector('dialog[open] .template.chosen .name')?.textContent.trim() === 'Novel'`, 5000, 'the novel to be chosen');
  const novel = await has();
  check('a novel chosen, its own parts are listed at once', novel.there.join() === 'Title block,Table of contents' && novel.missing[0] === 'Cover' && !novel.missing.includes('Bibliography'), JSON.stringify(novel));
  check('it stays where it was pressed, and is in view', novel.inView && Math.abs(novel.top - top) < 3, `${top}, ${novel.top}`);
  check('and what it comes to follows: a chapter without a name is one there', await comes('No parts · 6 chapters'), (await has()).comes);
  await app.screenshot('what-it-has-5-novel');

  // ==== a type with no divisions ====
  // The letter: the academic book divides a document into parts, chapters and sections since the types of books were made anew.
  await app.chooseWhat('Letter', { close: false });
  const letter = await has();
  check('a type that divides a document into nothing says nothing of it', letter.said && letter.comes === '' && !(await app.exists('dialog[open] [data-comes-to]')), JSON.stringify(letter));
  await app.screenshot('what-it-has-6-letter');

  // ==== a double click ====
  await app.doubleClick(await app.exec(`const e = ${app.chooserEntry('Textbook')}; e.scrollIntoView({ block: 'center' }); return e.querySelector('.choose')`));
  await app.waitGone('dialog[open] .chooser', 5000);
  check('a double click chooses and closes', (await app.whatIs()) === 'Textbook', await app.whatIs());

  // ==== another language ====
  await app.openAbout('Language');
  await app.exec(
    `const s = document.querySelector('dialog[open] .settings select'); s.value = 'nb'; s.dispatchEvent(new Event('change', { bubbles: true }));`,
  );
  await sleep(300);
  await app.documentSection('Document type');
  check('in another language than the interface, the words are the document’s', await comes('Del: 0 · Kapittel: 5 · Avsnitt: 10'), (await has())?.comes);
  await app.screenshot('what-it-has-7-norwegian');
  await app.closeChooser();

  // ==== undone ====
  await app.click('.text-view .section .body');
  for (let n = 0; n < 12 && (await sections()).includes('Title block'); n++) {
    await app.keys(['Control', 'z']);
    await sleep(350);
  }
  now = await sections();
  check('undone, the parts are away and the text is the top’s again', !now.includes('—') && !now.includes('Contents') && now.includes('Introduction'), now.join(' | '));

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  check('the script ran to its end', false, error.stack ?? String(error));
  await app.screenshot('what-it-has-failed').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok).length;
console.log(`\n${checks.length - failed} of ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
