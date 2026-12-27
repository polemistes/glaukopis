// The whole way from a file to the document that is printed, in as few steps as it takes a writer, by which the
// plan measures it (docs/old/typesetting-anew/plan.md, *From a file to the document that is printed*): a Word file
// with a heading for everything, e2e/fixtures/tides.docx, made a book with a title block, an abstract, a table of
// contents, an introduction, nine chapters in three parts, a conclusion and a bibliography. The type is chosen as
// the file is brought in, and the numbers written into the names are left out; the title block and the contents are
// added in the panel of levels that Levels and parts… opens where the type is chosen; the introduction and the
// conclusion, which stand beside the parts, are set as chapters at once, and the abstract as a part of the writer's
// own where it stands (levels.md: an element is the level as deep as it stands until the writer sets it otherwise);
// the contents that came written is deleted; and three names are to have no number. Nothing is named anew by hand.
// The pages are read for all of it, and for the numbers of the chapters, which go on through the parts.
// Screenshots in e2e/output/whole-way-<n>-<what>.png.
//
//     node e2e/whole-way.mjs
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { drawn, thingsOn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}
const app = await App.launch({ width: 1600, height: 1000 });
const menu = () =>
  app.exec(
    `return [...document.querySelectorAll('.menu')].at(-1) ? [...[...document.querySelectorAll('.menu')].at(-1).querySelectorAll('[role^="menuitem"]')].map((i) => (i.querySelector('.check svg') ? '✓ ' : '') + i.querySelector('.label')?.textContent.trim()) : []`,
  );
/** Chooses in the menu that is open, by the whole of what an entry says; the next menu where it has one. */
const choose = async (...path) => {
  for (const [n, label] of path.entries()) {
    const item = await until(`“${label}” in the menu`, () =>
      app.exec(
        `const all = [...document.querySelectorAll('.menu')]; if (all.length <= arguments[1]) return null;
         return [...all.at(-1).querySelectorAll('[role^="menuitem"]')].find((i) => i.querySelector('.label')?.textContent.trim() === arguments[0]) ?? null`,
        label,
        n,
      ),
    );
    await app.click(item);
    await sleep(250);
  }
};
/** Presses something with Ctrl held, which chooses it with those that are. */
const ctrlClick = async (target) => {
  const { x, y } = await app.exec(`const b = arguments[0].getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }`, target);
  await app.cmd('POST', '/actions', {
    actions: [
      { type: 'key', id: 'keyboard', actions: [{ type: 'keyDown', value: '\uE009' }, { type: 'pause' }, { type: 'pause' }, { type: 'pause' }, { type: 'keyUp', value: '\uE009' }] },
      { type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pause' }, { type: 'pointerMove', origin: 'viewport', x, y }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }, { type: 'pause' }] },
    ],
  });
  await sleep(200);
};
const boxOf = (name) =>
  app.exec(
    `return [...document.querySelectorAll('.diagram .node')].find((n) => n.querySelector('.caption .name')?.textContent.trim() === arguments[0]) ?? null`,
    name,
  );
/** What each box of the diagram says it is. */
const inDiagram = () =>
  app.exec(
    `return Object.fromEntries([...document.querySelectorAll('.diagram .node')].map((n) => [n.querySelector('.caption .name')?.textContent.trim(), n.querySelector('[data-what-it-is]')?.dataset.whatItIs ?? '']))`,
  );
const chosenWith = async (...names) => {
  await app.click(await boxOf(names[0]));
  for (const name of names.slice(1)) await ctrlClick(await boxOf(name));
};
const pressWord = async (name) => {
  await app.click(await app.exec(`return arguments[0].querySelector('[data-what-it-is]')`, await boxOf(name)));
  await app.waitFor('.menu');
};
let steps = 0;
const step = (what) => console.log(`--- step ${++steps}: ${what}`);

try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');

  step('the file is brought in, and its type chosen');
  const at = await app.exec(
    `const r = document.querySelector('[data-start]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 };`,
  );
  await app.execAsync(
    `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
     const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
     await emit('tauri://drag-enter', { paths: [arguments[0]], position });
     await emit('tauri://drag-over', { position });
     await emit('tauri://drag-drop', { paths: [arguments[0]], position });`,
    join(root, 'e2e/fixtures/tides.docx'),
    at.x,
    at.y,
  );
  await app.waitFor('dialog [data-fact="words"]', 20000);
  await app.waitFor('dialog [data-type-choose]:not(:disabled)', 20000);
  await sleep(300);
  await app.click('dialog [data-type-choose]');
  await app.waitFor('dialog [data-choosing] [data-type="textbook"]', 20000);
  await app.click('dialog [data-choosing] [data-type="textbook"]');
  await app.click('dialog [data-choosing-use]:not(:disabled)');
  await app.waitGone('dialog [data-choosing]', 20000);
  // The numbers written into the names, *1. The sea*, are left out where that is checked, which it is not until it is.
  check('Leave out the numbers is not checked until the writer checks it', (await app.exec(`return document.querySelector('dialog [data-numbers] input[type=checkbox]')?.checked ?? null`)) === false);
  await app.click('dialog [data-numbers] input[type=checkbox]');
  await sleep(300);
  await app.clickText('dialog footer button:not(:disabled)', 'Make the document');
  await app.waitGone('dialog[open]', 30000);
  await app.waitFor('.text-view .section', 15000);
  check('the document is what the file was, and not an element of it', (await app.exec(`return [...document.querySelectorAll('.text-view .section:not(.level-0) .heading .prose')].map((n) => n.textContent.trim())`))[0] === 'Abstract');

  step('what the type has and the file had not is added in the panel of levels, from where the type is chosen');
  await app.openChooser();
  await app.click('dialog[open] .chooser [data-levels-and-parts]');
  await app.waitGone('dialog[open]', 5000);
  await app.waitFor('[data-levels-panel]', 10000);
  await drawn(app);
  const levels = await app.exec(`return [...document.querySelectorAll('[data-levels-panel] [data-level] .called')].map((e) => e.textContent.trim())`);
  check('the panel has the levels of the type', levels.join(' | ') === 'Part | Chapter | Section | Subsection', levels.join(' | '));
  await app.click('[data-levels-panel] [data-others]');
  for (const part of ['title-page', 'contents']) {
    await app.click(await app.waitFor(`[data-levels-panel] [data-other-add="${part}"]`));
    await sleep(500);
  }
  await app.screenshot('whole-way-1-type');
  await app.click('[data-levels-panel] [data-levels-close]');
  await sleep(300);

  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await app.click('[data-side-by-side]');
  await app.waitFor('.menu');
  await app.screenshot('whole-way-2-beside');
  await choose('This element, as diagram and text');
  await app.waitFor('.text-view .section', 8000);
  await app.exec(`document.querySelector('.text-view').closest('[data-side-key]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))`);
  await sleep(200);
  await app.view('pages');
  await drawn(app);
  await sleep(800);

  step('the introduction and the conclusion, which stand beside the parts, are set as chapters at once');
  const PARTS = ['Part One: The shore', 'Part Two: The tables', 'Part Three: The reasons'];
  let says = await inDiagram();
  check('as deep as they stand, the parts are parts, and so are the introduction and the conclusion', PARTS.every((name) => says[name] === 'Part') && says['Introduction'] === 'Part' && says['The sea'] === 'Chapter', JSON.stringify(says));
  await chosenWith('Introduction', 'Conclusion');
  await pressWord('Introduction');
  await choose('Chapter');
  await until('the chapters', async () => (await inDiagram())['Conclusion'] === 'Chapter');
  says = await inDiagram();
  check('both at once', says['Introduction'] === 'Chapter' && says['Conclusion'] === 'Chapter' && PARTS.every((name) => says[name] === 'Part'), JSON.stringify(says));

  step('the abstract is made a part of the writer\'s own, which the textbook has not');
  await pressWord('Abstract');
  await choose('A part of your own…');
  await app.waitFor('[data-own-part] input');
  await app.type('[data-own-part] input', 'Abstract');
  await app.clickText('dialog[open] footer button', 'Create');
  await app.waitGone('[data-own-part]', 5000);
  await until('the abstract', async () => (await inDiagram())['Abstract'] === 'Abstract').catch(() => {});
  check('it is an abstract', (await inDiagram())['Abstract'] === 'Abstract', JSON.stringify(await inDiagram()));

  step('the contents that came written is deleted');
  await app.click(await boxOf('Contents'));
  check('there is the one that was written and the one that is made', (await app.exec(`return [...document.querySelectorAll('.diagram .node .caption .name')].filter((n) => n.textContent.trim() === 'Contents').length`)) === 2);
  await app.click(
    await app.exec(
      `return [...document.querySelectorAll('.diagram .node')].find((n) => n.querySelector('.caption .name')?.textContent.trim() === 'Contents' && n.querySelector('[data-what-it-is]')?.dataset.is !== 'contents')`,
    ),
  );
  await app.keys(['Delete']);
  await sleep(500);
  if (await app.exists('dialog[open]')) await app.clickText('dialog[open] footer button', 'Delete');
  await sleep(500);

  step('three names are to have no number');
  await chosenWith('Introduction', 'Conclusion', 'Bibliography');
  await app.exec(
    `const b = arguments[0].getBoundingClientRect(); arguments[0].dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: b.left + 20, clientY: b.top + 10 }));`,
    await boxOf('Introduction'),
  );
  await app.waitFor('.menu');
  await choose('Number', 'Without a number');
  await sleep(1200);
  await drawn(app);
  await app.screenshot('whole-way-3-made');
  says = await inDiagram();
  check('nothing was named anew by hand: it took six steps', steps === 6);

  // ---- what came of it ----
  const all = await thingsOn(app);
  const names = ['Introduction', 'The sea', 'The moon over the harbour', 'A stick in the sand', 'Those who counted', 'The secret of the port', 'Printed waters', 'The pull of the moon', 'The shape of the basin', 'The machine', 'Conclusion', 'Bibliography', 'Abstract'];
  const contentsPage = all.find((t) => /^1 The sea/.test(t.words))?.page ?? 2;
  const contents = all.filter((t) => t.page === contentsPage).map((t) => t.words.replace(/ 00$/, ''));
  check(
    'the nine chapters are counted through the three parts',
    names.slice(1, 10).every((name, n) => contents.includes(`${n + 1} ${name}`)),
    contents.join(' | '),
  );
  check('what stands before and after them has no number', ['Introduction', 'Conclusion', 'Bibliography', 'Abstract'].every((name) => contents.includes(name)));
  const first = (words) => all.find((t) => t.page > contentsPage && t.words === words)?.page;
  check(
    'and all of it has its pages, in the order of a book',
    first('Abstract') < first('Introduction') && first('Introduction') < first('Part One: The shore') && first('The machine') < first('Conclusion') && first('Conclusion') < first('Bibliography'),
  );
  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | ').slice(0, 400));
} catch (error) {
  await app.screenshot('whole-way-failed');
  check('went through to the end', false, String(error).slice(0, 400));
} finally {
  await app.close();
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exitCode = failed.length ? 1 : 0;
