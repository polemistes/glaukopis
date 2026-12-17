// From a file to the document that is printed (docs/plans/typesetting-anew/plan.md): a Word file with a heading
// for everything, e2e/fixtures/tides.docx, dropped among the documents. In the dialog the type is chosen, the usual
// one until then, in the groups of Document properties; and the numbers written into the names of its chapters are
// said by one check, Leave out the numbers, which is off until the writer checks it (step 29), with what becomes of
// them shown once it is checked; left out, or left where the check is off. The document has the type and the
// names, also in Document properties and on its pages. Names that are nothing but a number, Chapter 1, go where the
// type has chapters without a name, a novel, and stay where not. Brought into a document, a file is a part of it and
// is asked no type. No errors in the page. Screenshots in e2e/output/from-a-file-<n>-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { drawn, thingsOn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const book = join(root, 'e2e/fixtures/tides.docx');
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-from-a-file-'));
const novel = join(desk, 'ebb.md');
writeFileSync(
  novel,
  `---\ntitle: Ebb\n---\n\n${[1, 2, 3, 4]
    .map((n) => `# Chapter ${n}\n\n${'She went down to the water and it was not there. '.repeat(30)}\n`)
    .join('\n')}`,
);

const app = await App.launch({ width: 1440, height: 920 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  const drop = async (path, selector) => {
    const at = await app.exec(
      `const r = document.querySelector(arguments[0]).getBoundingClientRect();
       return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`,
      selector,
    );
    await app.execAsync(
      `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
       const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
       await emit('tauri://drag-enter', { paths: [arguments[0]], position });
       await emit('tauri://drag-over', { position });
       await emit('tauri://drag-drop', { paths: [arguments[0]], position });`,
      path,
      at.x,
      at.y,
    );
    await app.waitFor('dialog [data-fact="words"]', 20000);
    await sleep(400);
  };
  /** What the dialog says of the numbers: the check, whether it is on, and what becomes of them. */
  const numbers = () =>
    app.exec(
      `const at = document.querySelector('dialog [data-numbers]');
       return at && {
         says: at.querySelector('label').textContent.trim(),
         on: at.querySelector('input').checked,
         examples: [...at.querySelectorAll('li')].map((li) => li.textContent.replace(/\\s+/g, ' ').trim()),
       };`,
    );
  const choose = (id) =>
    app.exec(
      `const s = document.querySelector('dialog [data-type] select'); s.value = arguments[0];
       s.dispatchEvent(new Event('change', { bubbles: true }));`,
      id,
    );
  const make = async () => {
    await app.clickText('dialog footer button:not(:disabled)', 'Make the document');
    await app.waitGone('dialog[open]', 30000);
    await app.waitFor('.text-view .section', 15000);
    await sleep(800);
  };
  const names = () =>
    app.exec(
      `return [...document.querySelectorAll('.text-view .section .heading .prose.title')].map((e) => e.textContent.trim())`,
    );

  // ---- the book ----
  await drop(book, '[data-start]');
  const types = await app.exec(
    `const s = document.querySelector('dialog [data-type] select');
     return { now: s.selectedOptions[0].textContent, first: s.querySelector('option').textContent,
              groups: [...s.querySelectorAll('optgroup')].map((g) => g.label), all: s.options.length };`,
  );
  check('the type is asked, the usual one until another is chosen', types.now === 'Plain document', JSON.stringify(types));
  check('every type is offered, in its groups', types.all > 35 && types.groups.length > 5 && types.first === 'Plain document');
  const said = await numbers();
  check(
    'the numbers written into nine names are said by one check, which is off until the writer checks it',
    said && !said.on && /Leave out the numbers \(9\)/.test(said.says) && said.examples.length === 0,
    JSON.stringify(said),
  );
  await app.click('dialog [data-numbers] input');
  await sleep(200);
  check('checked, what becomes of them is shown by one from the file', (await numbers())?.examples.join() === '1. The sea → The sea', JSON.stringify(await numbers()));
  await choose('textbook');
  await sleep(200);
  await app.screenshot('from-a-file-1-dialog');
  await make();
  const made = await names();
  check(
    'the chapters have their names without the numbers, and nothing else is changed',
    made.includes('The sea') && made.includes('The machine') && made.includes('Part One: The shore') && !made.some((n) => /^\d/.test(n)),
    made.join(' | '),
  );
  await app.screenshot('from-a-file-2-made');
  check('the document is of the type chosen', (await app.whatIs()) === 'Textbook', await app.whatIs());
  await app.view('pages');
  await drawn(app);
  await sleep(1500);
  await app.screenshot('from-a-file-3-pages');
  const headings = (await thingsOn(app)).filter((thing) => /^(\S+ )?(The sea|Part One: The shore)$/.test(thing.words));
  check('and its pages are made by it', headings.length > 0, headings.map((h) => `${h.page}: ${h.words}`).join(' | '));
  await app.exec(
    `const s = document.querySelector('.pages-view .scroller');
     document.querySelector('.pages-view [data-page="${headings.at(-1)?.page ?? 1}"]')?.scrollIntoView({ block: 'start' }) ?? (s.scrollTop = s.scrollHeight / 4);`,
  );
  await sleep(800);
  await drawn(app);
  await app.screenshot('from-a-file-4-chapter');

  // ---- the same, its numbers left where they are ----
  await app.home();
  await sleep(500);
  await drop(book, '[data-start]');
  check('left off, nothing is shown to become of them', !(await numbers()).on && (await numbers()).examples.length === 0, JSON.stringify(await numbers()));
  await app.screenshot('from-a-file-5-off');
  await make();
  const kept = await names();
  check('and the names are as they were written', kept.includes('1. The sea') && kept.includes('9. The machine'), kept.join(' | '));
  check('the document is of the usual type, where none was chosen', (await app.whatIs()) === 'Plain document');

  // ---- chapters that are nothing but a number ----
  await app.home();
  await sleep(500);
  await drop(novel, '[data-start]');
  check('a name that is nothing but a number stays, where no chapter may be without one', (await numbers()) === null);
  await choose('novel');
  await until('the type to be heard', numbers);
  if (!(await numbers()).on) await app.click('dialog [data-numbers] input');
  await sleep(200);
  const chapters = await numbers();
  check(
    'and goes where one may, where the writer checks it',
    /Leave out the numbers \(4\)/.test(chapters.says) && chapters.examples.join() === 'Chapter 1 → no name',
    JSON.stringify(chapters),
  );
  await app.screenshot('from-a-file-6-novel');
  await make();
  await app.screenshot('from-a-file-7-novel-made');
  await app.view('diagram');
  await sleep(1500);
  await app.screenshot('from-a-file-8-novel-diagram');
  await app.view('pages');
  await drawn(app);
  await sleep(1500);
  await app.screenshot('from-a-file-9-novel-pages');

  // ---- into a document ----
  await app.view('diagram');
  await sleep(500);
  await drop(book, '.project .work .panes');
  check('a file brought into a document is a part of it, and is asked no type', !(await app.exists('dialog [data-type]')));
  check('its numbers are said there too', /Leave out the numbers \(9\)/.test((await numbers())?.says ?? ''));
  await app.screenshot('from-a-file-10-into');
  await app.clickText('dialog footer button', 'Cancel');
  await app.waitGone('dialog[open]');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | ').slice(0, 400));
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exitCode = failed.length ? 1 : 0;
