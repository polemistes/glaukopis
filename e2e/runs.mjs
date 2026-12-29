// Runs and what is said of them: paragraphs of one kind standing
// together are one run, with the name of the kind in the left margin at its
// first line while the formatting marks are shown; the name's menu, which begins a new run
// at a paragraph, joins it again and makes a run text, its line breaks
// kept; the numbers in the margin, of a numbering of the lines, one of them
// typed in its place, the name then saying "numbered"; page and column breaks from Insert, seen in the
// text and in what the document is exported as, where the page break begins
// a page.

import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1360, height: 900 });

/** The text of the element written in: found by its section once it is made. */
let prose = '.text-view .section .body .prose';

/** Puts the cursor at the end of a line, counted through every paragraph of the text, and gives the editor time to take it up. */
async function toLine(i) {
  await app.exec(
    `const lines = [];
     for (const p of document.querySelectorAll(arguments[0] + ' > p')) {
       let line = [];
       lines.push(line);
       const walker = document.createTreeWalker(p, NodeFilter.SHOW_ALL);
       let node;
       while ((node = walker.nextNode())) {
         if (node.nodeType === 1 && node.classList.contains('hard-break')) lines.push((line = []));
         if (node.nodeType === 3 && !node.parentElement.closest('.line-number, .line-margin')) line.push(node);
       }
     }
     const line = lines[arguments[1]];
     const last = line[line.length - 1];
     getSelection().collapse(last, last.data.length);`,
    prose,
    i,
  );
  await sleep(200);
}

/** The paragraphs of the text, as their kind, their run and how many lines they have: "line@line*:2" for the first of a run of verse. */
const shape = () =>
  app.exec(
    `return Array.from(document.querySelectorAll(arguments[0] + ' > p')).map((p) =>
       (p.getAttribute('data-kind') ?? 'text') + (p.hasAttribute('data-run') ? '@' + p.getAttribute('data-run') + (p.hasAttribute('data-run-first') ? '*' : '') : '') +
       ':' + (p.querySelectorAll('.hard-break').length + 1)).join(' ')`,
    prose,
  );

/** The numbers of the lines, one after the other: "-" where none is printed, "!" where something was changed by hand. */
const shownNumbers = () => app.numbersAlong(prose);

/** The names of the runs, in their order. */
const labels = () =>
  app.exec(
    `return Array.from(document.querySelectorAll(arguments[0] + ' > p[data-run-first] .run-label')).map((l) => l.dataset.name)`,
    prose,
  );

/** The words of the items of the menu that is open, with whether each can be chosen. */
const menuItems = () =>
  app.exec(
    `return Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).map((i) => (i.querySelector('.label > .truncate') ?? i).textContent.replace(/\\s+/g, ' ').trim() + (i.disabled || i.getAttribute('aria-disabled') === 'true' ? ' (off)' : ''))`,
  );

/** Opens the menu of a run from its name: the first run, or the one given. */
async function runMenu(n = 0) {
  const all = await app.findAll(`${prose} > p[data-run-first] .run-label`);
  await app.exec(`arguments[0].click();`, { 'element-6066-11e4-a52e-4f735466cecf': all[n] });
  await app.waitFor('.menu', 3000);
  await sleep(150);
}

/** Chooses in the menu that is open, and waits for it to go. */
async function choose(words) {
  await app.clickText('.menu [role^="menuitem"]', words);
  await app.waitGone('.menu', 3000);
  await sleep(300);
}

try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Odes');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.click('.diagram .node.root');
  await app.keys(['Alt', 'Shift', 'Enter']);
  await app.waitFor('.diagram .node.renaming .prose', 3000);
  await sleep(120);
  await app.keys('The first ode');
  await app.press('Enter');
  await app.waitGone('.diagram .node.renaming', 3000);
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await sleep(400);
  const body = await app.exec(
    `const s = Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading')?.textContent.includes('first ode'));
     return s.querySelector('.body');`,
  );
  prose = `.text-view .section[data-section="${await app.exec(
    `return Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading')?.textContent.includes('first ode')).dataset.section`,
  )}"] .body .prose`;
  await app.click(body);
  await app.waitFor('.text-view .section .body .prose[contenteditable="true"]');
  await sleep(200);

  // --- Three stanzas of two lines, made verse ---
  const words = [
    'Maecenas atavis edite regibus,',
    'o et praesidium et dulce decus meum,',
    'sunt quos curriculo pulverem Olympicum',
    'collegisse iuvat metaque fervidis',
    'evitata rotis palmaque nobilis',
    'terrarum dominos evehit ad deos;',
  ];
  for (const [i, line] of words.entries()) {
    if (i % 2) await app.keys(['Shift', 'Enter']);
    else if (i) await app.press('Enter');
    await app.keys(line);
  }
  await sleep(200);
  await app.keys(['Control', 'a']);
  await app.click('.pane-bar [data-paragraph-kind]');
  await app.clickText('[role^="menuitem"]', 'More…');
  await sleep(200);
  await app.clickText('[role^="menuitem"]', 'Verse');
  await sleep(300);
  check('the three stanzas are one run of verse', (await shape()) === 'line@line*:2 line@line:2 line@line:2', await shape());

  // --- The name of the run, in the margin while the formatting marks are shown ---
  await toLine(2);
  const nameNow = () =>
    app.exec(
      `const names = document.querySelectorAll(arguments[0] + ' span.run-label[role="button"]');
       const l = names[0];
       const box = l?.getBoundingClientRect();
       const p = l?.closest('p').getBoundingClientRect();
       return { count: names.length, name: l?.dataset.name ?? null, told: l?.getAttribute('aria-label') ?? null,
                inMargin: !!box && box.width > 0 && box.right < p.left && box.left >= document.querySelector('.text-view .page').getBoundingClientRect().left,
                atFirstLine: !!box && Math.abs(box.top - p.top) < 8, seen: !!l && getComputedStyle(l).opacity !== '0' };`,
      prose,
    );
  const name = await nameNow();
  check(
    'the verse has one name, at its first line in the left margin',
    name.count === 1 && name.name === 'Verse' && name.inMargin && name.atFirstLine && name.seen,
    JSON.stringify(name),
  );
  await app.screenshot('runs-1-name');
  await app.barMenu('data-whitespace', 'Formatting marks');
  await sleep(300);
  const hidden = await nameNow();
  check('without the formatting marks it is not seen, and still told to who hears the text', !hidden.seen && hidden.told === 'Verse', JSON.stringify(hidden));
  await app.barMenu('data-whitespace', 'Formatting marks');
  await sleep(300);
  check('and is there again with them', (await nameNow()).seen);

  // --- A numbering of the lines, and one of the numbers typed in its place ---
  await toLine(0);
  await app.addNumberings({ id: 'verse', name: 'Verse lines', numbers: 'lines' });
  check('the verse is counted from 1, every 5', (await shownNumbers()) === '- - - - 5 -', await shownNumbers());
  check('the name says the run is numbered', (await labels()).join(' | ') === 'Verse · numbered', (await labels()).join(' | '));
  await app.typeNumber(prose, 2, '44');
  const given = await app.exec(
    `return document.querySelectorAll(arguments[0] + ' > p')[1].querySelector('span.linemark')?.getAttribute('data-numbers') ?? null`,
    prose,
  );
  check(
    'Enter gives the line the number, and the count goes on from it',
    /"number":"44"/.test(given) && (await shownNumbers()) === '- - 44! 45 - -',
    `${given}; ${await shownNumbers()}`,
  );
  await app.screenshot('runs-3-numbered');

  // --- The menu of the run ---
  await toLine(2);
  await runMenu();
  const items = await menuItems();
  check(
    'the name opens the menu of the run',
    ['Numbering', 'Language', 'Select these paragraphs', 'Make it text', 'Begin a new passage here', 'Join with the passage before (off)'].every((w) => items.includes(w)),
    items.join(' | '),
  );
  await app.screenshot('runs-4-menu');
  await choose('Begin a new passage here');
  check(
    'a new run begins at the second stanza, the numbers as they were',
    (await shape()) === 'line@line*:2 line@line*:2 line@line:2' &&
      (await app.exists(`${prose} > p:nth-of-type(2)[data-new]`)) &&
      (await labels()).join(' | ') === 'Verse · numbered | Verse · numbered' &&
      (await shownNumbers()) === '- - 44! 45 - -',
    `${await shape()}; ${(await labels()).join(' | ')}; ${await shownNumbers()}`,
  );
  await app.screenshot('runs-5-begun');

  // Joined again from the second run's menu, then begun anew.
  await runMenu(1);
  await choose('Join with the passage before');
  check('joined with the run before, the verse is one run again', (await shape()) === 'line@line*:2 line@line:2 line@line:2', await shape());
  await toLine(2);
  await runMenu();
  await choose('Begin a new passage here');

  // The second run is made text: the kind is all that changes.
  await toLine(3);
  await runMenu(1);
  await choose('Make it text');
  check(
    'made text, the second run keeps its line breaks and its numbers, and has no name',
    (await shape()) === 'line@line*:2 text:2 text:2' &&
      (await labels()).join(' | ') === 'Verse · numbered' &&
      (await shownNumbers()) === '- - 44! 45 - -',
    `${await shape()}; ${(await labels()).join(' | ')}; ${await shownNumbers()}`,
  );

  // --- Numbers belong where they are done: those of the lines in the right-click menu of the text, one at a place in Insert ---
  // (The lines of the page are numbered in the properties of the document.)
  await toLine(0);
  check('the bar has no menu of numbers', !(await app.exists('.pane-bar .tools button.lines')));
  await app.click('.pane-bar [data-insert]');
  await app.waitFor('.menu', 3000);
  const insertItems = await menuItems();
  check('Insert offers a number', insertItems.some((w) => w.startsWith('Number')), insertItems.join(' | '));
  await app.press('Escape');
  await app.waitGone('.menu', 3000);
  await toLine(0);
  await app.textMenuAtCursor();
  const textItems = await menuItems();
  check(
    'the right-click menu of a paragraph offers its numberings, the number of the line and an annotation',
    ['Numbering', 'This number', 'Annotation…'].every((w) => textItems.includes(w)),
    textItems.join(' | '),
  );
  await app.closeMenu();

  // --- A page break and a column break, from Insert ---
  await toLine(5);
  await app.click('.pane-bar [data-insert]');
  await app.waitFor('.menu');
  await choose('Page break');
  await app.keys('After the page break.');
  await app.click('.pane-bar [data-insert]');
  await app.waitFor('.menu');
  await choose('Column break');
  await app.keys('After the column break.');
  await sleep(300);
  const breaks = await app.exec(
    `return Array.from(document.querySelectorAll(arguments[0] + ' > div.pagebreak')).map((b) => {
       const box = b.getBoundingClientRect();
       return b.getAttribute('data-what') + ':' + (b.querySelector('span.pagebreak-label')?.textContent.trim() ?? '') + ':' + (box.height > 0) + ':' + (b.nextElementSibling?.textContent.trim() ?? '');
     })`,
    prose,
  );
  check(
    'the breaks stand in the text as dashed lines with their names, the text going on after each',
    breaks.length === 2 &&
      /^page:Page break:true:After the page break\.$/.test(breaks[0]) &&
      /^column:Column break:true:After the column break\.$/.test(breaks[1]),
    breaks.join(' | '),
  );
  await app.screenshot('runs-6-breaks');

  // --- The document made a file, with its breaks ---
  const { warnings } = await app.exportAs('pdf');
  check('the document is made a PDF without remark', warnings.length === 0, warnings.join(' | '));
  const pages = await app.pages();
  const pageOf = (words) => pages.findIndex((p) => p.includes(words));
  check('the page break begins a new page', pageOf('After the page break') === pageOf('Maecenas') + 1, `${pages.length} pages`);
  // With one column on a page, the next column is that of the next page.
  check('and so does the column break, where a page has one column', pageOf('After the column break') === pageOf('After the page break') + 1, `${pages.length} pages`);

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('runs-failure').catch(() => {});
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
