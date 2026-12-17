// What a document has of its type (typesetting anew, step 17; since step 29 in
// the panel of levels, `levels.md`): under the type in use in the tab Document
// type of Document properties stands Levels and parts…, which closes the window
// and opens the panel beside the pages. There stand the levels of the type, each
// with an example of its number, and the other parts it lists, in its order,
// each with how many the document has or with Add, which puts it where the type
// has it, one Undo taking it away. The type in use is in view as the tab is
// opened; chosen, a type stays where it was pressed. A part set by the writer is
// counted with those added, and a type with one level, the letter, has it alone.
// Screenshots in e2e/output/what-it-has-<n>-<what>.png.
//
//     node e2e/what-it-has.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, drawn } from './on-pages.mjs';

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
const L = '[data-levels-panel]';
/** The entry of the type in use in the tab Document type: its name, whether Levels and parts… stands under it, and whether it is in view. */
const inUse = () =>
  app.exec(
    `const entry = document.querySelector('dialog[open] .template.chosen');
     if (!entry) return null;
     const pane = entry.closest('.form').getBoundingClientRect();
     const search = document.querySelector('dialog[open] .chooser .top').getBoundingClientRect();
     const at = entry.getBoundingClientRect();
     return {
       type: entry.querySelector('.name').textContent.trim(),
       levels: !!entry.parentElement.querySelector('[data-levels-and-parts]'),
       inView: at.top >= search.bottom - 1 && at.bottom <= pane.bottom + 1,
       top: Math.round(at.top),
     };`,
  );
/** What the panel says: the levels, each called as it is with its example, and the other parts, each with how many the document has or Add. */
const panel = () =>
  app.exec(
    `const p = document.querySelector('${L}'); if (!p) return null;
     const row = (e) => ({ id: e.dataset.level ?? e.dataset.other, called: e.querySelector('.called')?.textContent.trim(), aside: e.querySelector('.aside')?.textContent.trim() ?? '', add: !!e.querySelector('[data-other-add]') });
     return { levels: [...p.querySelectorAll('[data-level]')].map(row), others: [...p.querySelectorAll('[data-other]')].map(row), none: !!p.querySelector('.none') };`,
  );
const openOthers = async () => {
  if (!(await app.exists(`${L} [data-other]`))) await app.click(`${L} [data-others]`);
  await app.waitFor(`${L} [data-other]`);
  await sleep(200);
};
const add = async (id) => {
  await app.click(`${L} [data-other-add="${id}"]`);
  await sleep(600);
};
/** Opens the panel from where the type is chosen, by Levels and parts…. */
const fromTheType = async () => {
  await app.click('dialog[open] .chooser [data-levels-and-parts]');
  await app.waitGone('dialog[open]', 5000);
  await app.waitFor(L, 10000);
  await drawn(app);
  await sleep(300);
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
  await app.chooseWhat('Textbook', { close: false });
  const book = await inUse();
  check('a textbook is chosen, and Levels and parts… stands under it', book?.type === 'Textbook' && book.levels, JSON.stringify(book));
  check('all of it is in view', book?.inView, JSON.stringify(book));
  await app.screenshot('what-it-has-1-textbook');

  // ==== the panel ====
  await fromTheType();
  let now = await panel();
  check(
    'Levels and parts… opens the panel beside the pages, with the levels of the type',
    now?.levels.map((l) => l.called).join(' | ') === 'Part | Chapter | Section | Subsection',
    JSON.stringify(now?.levels),
  );
  await openOthers();
  now = await panel();
  check(
    'and the parts that the type lists, in its order, none of which the document has',
    now.others.slice(0, 3).map((o) => o.id).join() === 'half-title,title-page,copyright' && now.others.every((o) => o.add && !o.aside),
    JSON.stringify(now.others),
  );
  await app.screenshot('what-it-has-2-panel');

  // ==== added ====
  for (const id of ['title-page', 'contents', 'bibliography']) await add(id);
  now = await panel();
  const had = now.others.filter((o) => o.aside === '1').map((o) => o.id);
  check('what was added is there, and the others still have Add', had.join() === 'title-page,contents,bibliography' && now.others.filter((o) => o.add).length === now.others.length - 3, JSON.stringify(now.others));
  await app.screenshot('what-it-has-3-added');
  await app.click(`${L} [data-levels-close]`);
  await asText();
  now = await sections();
  check(
    'each stands where the type has it: the title and the contents before the text, the bibliography at the end',
    now.join(' | ').endsWith('Title block | Contents | — | Introduction | The tides | The winds | The shores | Conclusion | Works cited | Bibliography'),
    now.join(' | '),
  );
  await app.screenshot('what-it-has-4-in-the-text');

  // ==== a part set by the writer ====
  await app.elementMenu('Works cited', 'Set as');
  await sleep(250);
  await app.choosePart('Glossary');
  await sleep(400);
  await app.openChooser();
  const again = await inUse();
  check('opened anew, the type in use is in view', again?.inView, JSON.stringify(again));
  await fromTheType();
  await openOthers();
  check('and the panel counts the glossary that was set', (await panel()).others.find((o) => o.id === 'glossary')?.aside === '1', JSON.stringify((await panel()).others));
  await app.click(`${L} [data-levels-close]`);
  await sleep(300);

  // ==== another type ====
  await app.openChooser();
  const top = await app.exec(
    `const e = ${app.chooserEntry('Novel')}; e.scrollIntoView({ block: 'center' }); return Math.round(e.getBoundingClientRect().top)`,
  );
  await app.click(await app.exec(`return ${app.chooserEntry('Novel')}.querySelector('.choose')`));
  await app.waitUntil(`return document.querySelector('dialog[open] .template.chosen .name')?.textContent.trim() === 'Novel'`, 5000, 'the novel to be chosen');
  // Another type asks first where the document says something that goes with it.
  const question = await app.exec(`return [...document.querySelectorAll('dialog[open]')].some((d) => d.querySelector('.message'))`);
  if (question)
    await app.exec(`[...document.querySelectorAll('dialog[open]')].find((d) => d.querySelector('.message')).querySelector('footer button:last-child').click()`);
  await sleep(400);
  const novel = await inUse();
  check('a novel chosen, it stays where it was pressed, and is in view', novel?.type === 'Novel' && novel.inView && Math.abs(novel.top - top) < 3, `${top}, ${JSON.stringify(novel)}`);
  await fromTheType();
  now = await panel();
  check('its own levels and parts are there at once', now.levels.map((l) => l.called).join(' | ') === 'Part | Chapter', JSON.stringify(now.levels));
  await openOthers();
  now = await panel();
  check('the novel has no bibliography among its parts', !now.others.some((o) => o.id === 'bibliography') && now.others.find((o) => o.id === 'title-page')?.aside === '1', JSON.stringify(now.others));
  await app.screenshot('what-it-has-5-novel');
  await app.click(`${L} [data-levels-close]`);
  await sleep(300);

  // ==== a type with one level ====
  check('a letter is chosen', await app.chooseWhat('Letter', { close: false }));
  await fromTheType();
  now = await panel();
  check('a letter has one level', now.levels.length === 1, JSON.stringify(now.levels));
  await app.screenshot('what-it-has-6-letter');
  await app.click(`${L} [data-levels-close]`);
  await sleep(300);

  // ==== a double click ====
  await app.openChooser();
  await app.doubleClick(await app.exec(`const e = ${app.chooserEntry('Textbook')}; e.scrollIntoView({ block: 'center' }); return e.querySelector('.choose')`));
  await app.waitGone('dialog[open] .chooser', 5000).catch(() => {});
  if (await app.exists('dialog[open] .message'))
    await app.exec(`[...document.querySelectorAll('dialog[open]')].find((d) => d.querySelector('.message')).querySelector('footer button:last-child').click()`);
  await sleep(400);
  check('a double click chooses and closes', (await app.whatIs()) === 'Textbook', await app.whatIs());

  // ==== undone ====
  await asText();
  await app.click('.text-view .section .body');
  for (let n = 0; n < 16 && (await sections()).includes('Title block'); n++) {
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
