// What has to do with writing in the text. A tab is put in from the menu + and
// by Ctrl+Tab, has its sign where such are shown, and leads to the tab stop on
// the pages. The foot says what Alt+Enter makes where the cursor is. A right
// click on an image, an equation or a table is about that, and not about the
// element, also in a text that nothing was written in yet. Part in the menu +
// can be used from within a name. On the pages a paragraph is given its kind.
// In a book by several, the header says who wrote the chapter, and what a title
// block and a contents print is seen in the text, where a press leads to where
// it is said.
//
//     node e2e/writing-in-the-text.mjs
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { broughtIn, clickInto, drawn, remade, takenNow, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-writing-'));
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(desk, 'Harbour.jpg'));
writeFileSync(
  join(desk, 'menu.md'),
  [
    '---',
    'title: The harbour',
    '---',
    '',
    '# Lunch',
    '',
    'Soupwords ninety',
    '',
    '![A view of the harbour](Harbour.jpg)',
    '',
    'Betweenwords stand here.',
    '',
    '$$a^2 + b^2 = c^2$$',
    '',
    '| Leader | Ships |',
    '|--------|-------|',
    '| Nestor | 90    |',
    '',
    'Lastwords.',
    '',
    '# Dinner',
    '',
    'Fishwords.',
    '',
  ].join('\n'),
);

const words = 'the owl looked out over a sleeping city and nothing that stirred escaped its eyes'.split(' ');
const prose = (from) => Array.from({ length: 90 }, (_, n) => words[(from + n * 3) % words.length]).join(' ') + '.';
const element = (id, title, properties, text = []) =>
  `** ${title}\n:PROPERTIES:\n:ID: ${id}\n${properties.map((one) => `${one}\n`).join('')}:END:\n\n${text.join('\n\n')}\n`;
const chapter = (start) => Array.from({ length: 12 }, (_, n) => `${n ? 'Then' : start} ${prose(n)}`);
const head = (id) => ({ carries: { element: id }, same: true, inner: 0, outer: 0, top: -28, height: 14 });
const design = {
  'pages/text/boxes/head': head('chapterhead'),
  'pages/text/left/boxes/head': head('authorhead'),
  'uses/level-1/begins': 'page',
};
const book = join(desk, 'Essays');
mkdirSync(book);
writeFileSync(
  join(book, 'project.org'),
  [
    '#+TITLE: Essays on the owl\n#+LANGUAGE: en\n\n* Essays on the owl\n:PROPERTIES:\n:ID: project\n:SUBTITLE: Seven nights\n:EDITORS: Eva Editor\n:LANGUAGE: en\n:END:',
    `#+BEGIN_SRC json :pages\n${JSON.stringify({ design }, null, 2)}\n#+END_SRC\n`,
    element('block', 'Title block', [':AS: title-page']),
    element('contents', 'Contents', [':AS: contents']),
    element('intro', 'Introduction', [], chapter('Introwords')),
    element('one', 'The first night', [':AUTHORS: Ann Owl / Oslo'], chapter('Firstwords')),
    element('two', 'The second night', [':AUTHORS: Bo Wren'], chapter('Secondwords')),
    '** Boxes :noexport:\n:PROPERTIES:\n:ID: boxes\n:BOXES: t\n:END:\n',
    '***\n:PROPERTIES:\n:ID: authorhead\n:END:\n\n{{{author}}}\n',
    '***\n:PROPERTIES:\n:ID: chapterhead\n:END:\n\n{{{name(1)}}}\n',
  ].join('\n'),
);

const app = await App.launch({ width: 1440, height: 900, panel: true });
const plain = (said) => said.replace(/[\u00a0\s]+/g, ' ').trim();
const foot = async () => plain(await app.text('.text-view footer .keys'));
/** A paragraph of the text, by words in it: the name of a run may stand before them. */
const paragraph = (start) =>
  app.exec(`return [...document.querySelectorAll('.text-view .body p')].find((p) => p.textContent.includes(arguments[0])) ?? null`, start);
const names = () =>
  app.exec(
    `return [...document.querySelectorAll('.text-view .section .heading')].map((h) => h.querySelector('.prose')?.textContent.trim() ?? '')`,
  );
const heading = (name) =>
  app.exec(
    `return [...document.querySelectorAll('.text-view .section .heading .prose')].find((h) => h.textContent.trim() === arguments[0]) ?? null`,
    name,
  );
/** What the menu that is open has, from the top. */
const menu = async () => {
  await app.waitFor('.menu [role^="menuitem"], .menu [role="menuitemcheckbox"]', 4000);
  return app.exec(
    `return [...document.querySelectorAll('.menu')].at(-1) && [...[...document.querySelectorAll('.menu')].at(-1).querySelectorAll('[role^="menuitem"]')].map((i) => i.querySelector('.label .truncate')?.textContent.trim() ?? i.textContent.trim())`,
  );
};
const choose = async (name) => {
  await app.click(
    await app.exec(
      `const all = [...document.querySelectorAll('.menu')].at(-1).querySelectorAll('[role^="menuitem"]');
       return [...all].find((i) => (i.querySelector('.label .truncate')?.textContent.trim() ?? i.textContent.trim()) === arguments[0])`,
      name,
    ),
  );
  await sleep(400);
};
const count = (css) => app.count(`.text-view ${css}`);

try {
  await app.installErrorHook();
  await broughtIn(app, 'The harbour', join(desk, 'menu.md'));
  await app.view('text');
  await until('the image in the text', async () => (await count('figure.figure img[src^="blob:"]')) === 1, 20000);
  await sleep(600);

  // ---- a right click, in a text that nothing was written in yet ----
  for (const [css, name, has] of [
    ['figure.figure .picture', 'an image', ['Caption', 'Cut', 'Copy', 'Delete']],
    ['.equation', 'an equation', ['Caption', 'Cut', 'Copy', 'Delete']],
    ['.tabular td', 'a table', ['A row above', 'Remove the table']],
  ]) {
    await app.rightClick(`.text-view ${css}`);
    const items = await menu();
    const isElement = items.includes('Set as') || items.includes('Status');
    check(`a right click on ${name} is about that`, has.every((one) => items.includes(one)) && !isElement, items.slice(0, 8).join(' | '));
    if (name === 'an image') await app.screenshot('writing-in-the-text-1-image');
    await app.press('Escape');
    await sleep(200);
    // To the other element, so that the next is asked for in a text that is only drawn again.
    await app.click(await paragraph('Fishwords'));
    await sleep(300);
  }
  await app.rightClick('.text-view figure.figure .picture');
  await menu();
  await choose('Delete');
  check('Delete takes the image away with its caption, and nothing else', (await count('figure.figure')) === 0 && !(await paragraph('A view of')) && !!(await paragraph('Betweenwords')) && (await names()).includes('Lunch'));
  await app.keys(['Control', 'z']);
  await sleep(500);
  check('and one undo brings both back', (await count('figure.figure')) === 1 && !!(await paragraph('A view of')));

  // ---- a tab ----
  await app.click(await paragraph('Soupwords'));
  await app.press('Home');
  for (let n = 0; n < 'Soupwords'.length; n++) await app.press('ArrowRight');
  await app.keys(['Control', 'Tab']);
  await sleep(300);
  const said = async () => app.exec(`return arguments[0].textContent`, await paragraph('Soupwords'));
  check('Ctrl+Tab writes a tab', (await said()).startsWith('Soupwords\t ninety'), JSON.stringify(await said()));
  await app.keys(['Control', 'z']);
  await sleep(300);
  // By its whole name, which another begins with.
  await app.barMenu('data-insert');
  await menu();
  await choose('Tab');
  check('and so does Tab in the menu +', (await said()).startsWith('Soupwords\t ninety'), JSON.stringify(await said()));
  if (!(await app.exec(`return document.documentElement.dataset.marks === 'on'`))) {
    await app.barMenu('data-whitespace', 'Formatting marks');
    await sleep(300);
  }
  const sign = await app.exec(`return getComputedStyle(document.querySelector('.text-view .tab-space'), '::after').content`);
  check('it has its sign where such are shown', sign.includes('→'), sign);
  await app.screenshot('writing-in-the-text-2-tab');
  // The sign of the paragraph's end does not take the place of the parenthesis it ends in.
  await app.paragraphKind('More…');
  await sleep(300);
  await app.clickText('.menu [role^="menuitem"]', 'Parenthetical');
  await sleep(300);
  const ends = await app.exec(`return getComputedStyle(arguments[0], '::after').content`, await paragraph('Soupwords'));
  check('a parenthetical ends in its parenthesis while the signs are shown', ends.includes(')'), ends);
  await app.keys(['Control', 'z']);
  await sleep(300);

  // ---- what the foot says ----
  check('in a paragraph with words the foot says that it is made an element', (await foot()).includes('make the paragraph an element'), await foot());
  await app.press('End');
  await app.press('Enter');
  await sleep(300);
  check('and in an empty one, a new element', (await foot()).includes('new element') && !(await foot()).includes('make the'), await foot());
  await app.press('Backspace');

  // ---- a part from within a name ----
  await app.click(await heading('Lunch'));
  await sleep(300);
  await app.insert('Part');
  await sleep(300);
  await choose('Epigraph');
  let now = await names();
  check('Part from within a name puts one after its element', now.indexOf('Epigraph') === now.indexOf('Lunch') + 1, now.join(' | '));
  await app.insert('Part');
  await sleep(300);
  await choose('Appendix');
  now = await names();
  check('and another after that, the cursor being in its name', now.indexOf('Appendix') === now.indexOf('Epigraph') + 1, now.join(' | '));

  // ---- on the pages ----
  await app.view('pages');
  await drawn(app);
  const placeOf = async (start) => {
    const [at] = await app.execAsync(`for (let n = 1; ; n++) { const all = await window.__glaukopisPages.word(n, arguments[0]); if (all.length || n > 20) return all; }`, start);
    return at;
  };
  const [soup, price] = [await placeOf('Soupwords'), await placeOf('ninety')];
  check('on the pages what comes after the tab stands at a half inch', price && price.y === soup.y && price.x - soup.x > 36, JSON.stringify([soup?.x, price?.x]));
  await clickInto(app, await wordAt(app, 'Fishwords'));
  const kind = app.panel.within('[data-row="kind"] button');
  const isOf = async () => plain(await app.exec(`return document.querySelector(arguments[0])?.textContent ?? ''`, kind));
  check('Kind is the first row for a paragraph, and says which it is', (await isOf()) === 'Text', await isOf());
  await app.screenshot('writing-in-the-text-3-kind');
  await app.click(kind);
  await menu();
  await remade(app, () => choose('Quotation'));
  check('it is given another there', (await isOf()) === 'Quotation' && (await takenNow(app))?.name === 'Quotation', JSON.stringify((await takenNow(app))?.name));

  // ---- a book by several ----
  await until('the hooks of the scripts', () => app.exec(`return !!window.__glaukopisOrg`), 30000);
  await app.exec(`void window.__glaukopisOrg.open(arguments[0])`, book);
  await until('the document opened', () => app.exec(`return document.querySelector('.project')?.textContent.includes('Essays on the owl')`), 30000);
  await sleep(1500);
  await app.view('text');
  await app.waitFor('.text-view [data-made]', 15000);
  const made = () =>
    app.exec(`return [...document.querySelectorAll('.text-view [data-made]')].map((of) => [...of.querySelectorAll('button')].map((b) => b.textContent))`);
  await until('what is made of the names', async () => (await made()).length === 2, 8000);
  const [block, contents] = await made();
  check('the title block says in the text what it prints', block.join('|') === 'Essays on the owl|Seven nights|Edited by Eva Editor', block.join(' | '));
  check('and so does the contents', contents.join('|') === 'Introduction|The first night|The second night', contents.join(' | '));
  await app.screenshot('writing-in-the-text-4-made');
  await app.click(await app.exec(`return [...document.querySelectorAll('.text-view [data-made] button')].find((b) => b.textContent === 'The second night')`));
  await sleep(600);
  check('a press on a line of it goes to that heading', (await app.exec(`return document.activeElement?.textContent.trim()`)) === 'The second night');
  await app.click(await app.exec(`return document.querySelector('.text-view [data-made] button')`));
  await app.waitFor('dialog[open] nav', 5000);
  check('and one on the title opens Document properties', true);
  await app.closeAbout();
  await app.view('pages');
  await drawn(app);
  await wordAt(app, 'Secondwords');
  await app.screenshot('writing-in-the-text-5-heads');
  // As they are printed: what a field says is put there as the page is drawn.
  const printed = await app.pages();
  const of = (word) => printed.findIndex((words) => words.includes(word)) + 1;
  const heads = printed.map((words, n) => (n % 2 ? ['Ann Owl', 'Bo Wren'].filter((name) => words.includes(name)).join() : 'right'));
  const left = (from, to) => heads.slice(from - 1, to - 1).filter((words) => words !== 'right');
  const [first, second] = [of('Firstwords'), of('Secondwords')];
  const told = JSON.stringify({ first, second, heads });
  check(
    'the left pages of each chapter say who wrote it',
    left(first, second).length > 0 && left(first, second).every((name) => name === 'Ann Owl') && left(second, printed.length + 1).length > 0 && left(second, printed.length + 1).every((name) => name === 'Bo Wren'),
    told,
  );
  check('and those of the introduction nobody, since the book has only an editor', left(1, first).length > 0 && left(1, first).every((name) => name === ''), told);

  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('writing-in-the-text-failure').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
