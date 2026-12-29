// The numbers along a text, in an editor and at rest. Ten lines of verse in two stanzas have a numbering of
// their lines, every fifth printed: the count goes on across the stanzas. The third is pressed where it shows
// none, and given 1234, from which the count goes on; Escape leaves a number as it was. The menu of a number
// has what can be done with it: a line is not counted, two that are selected are counted as one, and what was
// changed is let go again. A number is dragged to another line, and what it passes has none. A line has words
// beside it, by Annotation. Numbering, in the menu of the text, turns the numbering off for a stanza, and one
// more numbering, which holds only where it is turned on, on for it. At rest the numbers stand where they
// stood, those that are not printed are there to be pointed at, and one is pressed without the text getting an
// editor. What was changed is seen by a line under it, with the signs of formatting. And the pages have
// beside each line the number that the text shows there.

import { rmSync } from 'node:fs';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1360, height: 900, keepData: true });

/** The text of the element written in: found by its section once it is made. */
let prose = '.text-view .section .body .prose';

/** Puts the cursor at the end of the line of verse given, counted through every paragraph, and gives the editor time to take it up. */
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

/** The numbers of the lines, one after the other: "-" where none is printed, "!" where something was changed by hand. */
const numbers = (n = 0) => app.numbersAlong(prose, n);

/** The number of a line, by how manieth it is, as it is drawn. */
const numberOf = (nth, n = 0) =>
  app.exec(
    `return Array.from(document.querySelectorAll(arguments[0] + ' .line-number')).filter((el) => el.dataset.number === String(arguments[2]))[arguments[1]]`,
    prose,
    nth,
    n,
  );

/** Asks for the menu of the number of a line, and goes through it by these names. */
async function menuOf(nth, ...names) {
  await app.rightClick(await numberOf(nth));
  await app.waitFor('.menu', 3000);
  await sleep(150);
  await app.chooseInMenu(...names);
}

/** Where the numbers and the first words of the lines stand, from the left of the text and from its top. */
const places = () =>
  app.exec(
    `const root = document.querySelector(arguments[0]).getBoundingClientRect();
     return Array.from(document.querySelectorAll(arguments[0] + ' .line-number:not([data-unshown])')).map((el) => {
       const r = el.getBoundingClientRect(); return [el.dataset.n, Math.round(r.right - root.left), Math.round(r.top - root.top)]; });`,
    prose,
  );

try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Medea');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.click('.diagram .node.root');
  await app.keys(['Alt', 'Shift', 'Enter']);
  await app.waitFor('.diagram .node.renaming .prose', 3000);
  await sleep(120);
  await app.keys('The nurse');
  await app.press('Enter');
  await app.waitGone('.diagram .node.renaming', 3000);
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await sleep(400);
  const body = await app.exec(
    `const s = Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading')?.textContent.includes('nurse'));
     return s.querySelector('.body');`,
  );
  prose = `.text-view .section[data-section="${await app.exec(
    `return Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading')?.textContent.includes(arguments[0])).dataset.section`,
    'nurse',
  )}"] .body .prose`;
  await app.click(body['element-6066-11e4-a52e-4f735466cecf']);
  await app.waitFor('.text-view .section .body .prose[contenteditable="true"]');
  await sleep(200);

  // --- Ten lines in two stanzas, typed with Shift+Enter and Enter, made verse ---
  const lines = [
    'If only the Argo had never flown',
    'through the dark Clashing Rocks',
    'to the land of Colchis,',
    'nor the pine been felled',
    'in the glens',
    'of Pelion, nor the heroes',
    'had taken oars in hand',
    'who went for the golden fleece',
    'for Pelias. Then my lady',
    'would not have sailed',
  ];
  for (const [i, line] of lines.entries()) {
    if (i === 5) await app.press('Enter');
    else if (i) await app.keys(['Shift', 'Enter']);
    await app.keys(line);
  }
  await sleep(200);
  await app.keys(['Control', 'a']);
  await app.click('.pane-bar [data-paragraph-kind]');
  await app.clickText('[role^="menuitem"]', 'More…');
  await sleep(200);
  await app.clickText('[role^="menuitem"]', 'Verse');
  await sleep(300);
  check(
    'two paragraphs of verse, of five lines each',
    (await app.exec(`return Array.from(document.querySelectorAll(arguments[0] + ' > p[data-kind="line"]')).map((p) => p.querySelectorAll('.hard-break').length + 1).join(',')`, prose)) === '5,5',
  );

  // --- A numbering of the lines, every fifth printed ---
  await app.addNumberings({ id: 'verse', name: 'Verse lines', numbers: 'lines' });
  check('every fifth line has its number, across the stanzas', (await numbers()) === '- - - - 5 - - - - 10', await numbers());
  check(
    'they stand in the margin, outside the text, and the name of the kind outside them',
    await app.exec(
      `const p = document.querySelectorAll(arguments[0] + ' > p')[0]; const n = p.querySelector('.line-number:not([data-unshown])').getBoundingClientRect();
       const name = p.querySelector('.run-label').getBoundingClientRect();
       return n.right < p.getBoundingClientRect().left && name.width > 0 && name.right < n.left;`,
      prose,
    ),
  );
  check(
    'the name is that of the kind where the verse is numbered',
    (await app.exec(`return document.querySelector(arguments[0] + ' .run-label')?.dataset.name`, prose)) === 'Verse',
  );

  // --- A number typed where none is printed, and one left as it was ---
  const third = await numberOf(2);
  await app.hover(third);
  await sleep(150);
  await app.screenshot('line-numbers-0-pointed-at');
  await app.typeNumber(prose, 2, '1234');
  check('a number that is typed is printed, and the count goes on from it', (await numbers()) === '- - 1234! 1235 - - - - 1240 -', await numbers());
  await app.click(await numberOf(3));
  await app.waitFor('[data-number-field]', 3000);
  check('the field holds the number', (await app.exec(`return document.querySelector('[data-number-field]').value`)) === '1235');
  await app.screenshot('line-numbers-1-field');
  await app.keys('9');
  await app.press('Escape');
  await app.waitGone('[data-number-field]', 3000);
  await sleep(200);
  check('Escape leaves it as it was, and the text has the cursor again', (await numbers()) === '- - 1234! 1235 - - - - 1240 -' && (await app.exec(`return document.activeElement === document.querySelector(arguments[0])`, prose)));
  await app.typeNumber(prose, 2, '');
  check('with nothing in the field it is counted as before', (await numbers()) === '- - - - 5 - - - - 10', await numbers());
  await app.typeNumber(prose, 2, '1234');

  // --- The menu of a number, and that of the lines that are selected ---
  // Nothing is selected: else it is for all that is.
  await toLine(4);
  await app.rightClick(await numberOf(4));
  await app.waitFor('.menu', 3000);
  await sleep(150);
  const items = await app.inMenu();
  check(
    'the menu of a number has what can be done with it',
    items.join(' | ') === 'Part of the one before | +Numbered | Shown | Position | Begin again here | As counted (off) | Settings…',
    items.join(' | '),
  );
  await app.screenshot('line-numbers-2-menu');
  await app.chooseInMenu('Numbered');
  check('a line that is not numbered is passed over by the count', (await numbers()) === '- - 1234! 1235 -! - - - - 1240', await numbers());
  await menuOf(4, 'As counted');
  check('and is counted again', (await numbers()) === '- - 1234! 1235 - - - - 1240 -', await numbers());
  // The fourth and the fifth, from the words of the one to those of the other.
  await app.exec(
    `const p = document.querySelectorAll(arguments[0] + ' > p')[0]; const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); const all = []; let n;
     while ((n = w.nextNode())) if (!n.parentElement.closest('.line-number, .line-margin')) all.push(n);
     const [first, last] = all.slice(-2); getSelection().setBaseAndExtent(first, 2, last, 3);`,
    prose,
  );
  await sleep(200);
  await app.textMenu('These numbers', 'Part of the one before');
  check('two lines that are selected are part of the one before, in one step', (await numbers()) === '- - 1234! -! -! 1235 - - - -', await numbers());
  await app.keys(['Control', 'z']);
  await sleep(300);
  check('which is undone as one', (await numbers()) === '- - 1234! 1235 - - - - 1240 -', await numbers());

  // --- A number dragged two lines down ---
  await app.drag(await numberOf(2), await numberOf(4));
  await sleep(400);
  check('a number that is dragged down leaves what it passes without one', (await numbers()) === '- - -! -! 1234! 1235 - - - -', await numbers());
  await app.keys(['Control', 'z']);
  await sleep(300);
  check('and is taken back in one step', (await numbers()) === '- - 1234! 1235 - - - - 1240 -', await numbers());

  // --- Words beside a line ---
  await toLine(5);
  await app.textMenu('Annotation…');
  await app.waitForText('dialog[open] h2', 'Annotation', 3000);
  await sleep(200);
  check(
    'the window of an annotation has the words of the line, and names the margin that it stands in',
    (await app.exec(`return document.querySelector('dialog[open] .words')?.textContent`)) === 'of Pelion, nor the heroes' &&
      (await app.exec(`return Array.from(document.querySelectorAll('dialog[open] label')).map((l) => l.textContent.trim()).join()`)).includes('Right margin'),
  );
  await app.exec(`document.querySelector('dialog[open] input[data-annotation]').focus()`);
  await app.keys('ia. trim.');
  await app.clickText('dialog[open] footer button', 'Apply');
  await app.waitGone('dialog[open]', 3000);
  await sleep(300);
  check(
    'the words stand beside their line, across from the numbers',
    await app.exec(
      `const w = document.querySelector(arguments[0] + ' .line-margin'); const p = w.closest('p').getBoundingClientRect(); const r = w.getBoundingClientRect();
       return w.textContent === 'ia. trim.' && r.width > 0 && r.left > p.right;`,
      prose,
    ),
  );

  // --- Started and stopped at a stanza, with the cursor alone: from that paragraph on ---
  await app.addNumberings({ id: 'other', name: 'Other lines', numbers: 'lines', chosen: true, every: 1, position: 'right' });
  await toLine(7);
  await app.textMenu('Numbering', 'Other lines');
  check('one that is started at a stanza numbers the lines from there on', (await numbers(1)) === '1 2 3 4 5', await numbers(1));
  await toLine(7);
  await app.textMenu('Numbering', 'Verse lines');
  check('and one that is stopped there numbers those before it alone', (await numbers()) === '- - 1234! 1235 -', await numbers());
  await toLine(7);
  await app.textMenuAtCursor();
  await app.chooseInMenu('Numbering');
  const held = await app.inMenu();
  check('those that are on there are ticked', held.includes('Verse lines') && held.includes('+Other lines') && held.includes('New…'), held.join(' | '));
  await app.screenshot('line-numbers-3-numbering');
  await app.closeMenu();
  await toLine(7);
  await app.textMenu('Numbering', 'Verse lines');
  await toLine(7);
  await app.textMenu('Numbering', 'Other lines');
  check('and all is as it was', (await numbers()) === '- - 1234! 1235 - - - - 1240 -' && (await numbers(1)) === '', `${await numbers()}; ${await numbers(1)}`);

  // --- What was changed by hand, with the signs of formatting ---
  const underlined = () =>
    app.exec(`return getComputedStyle(document.querySelector(arguments[0] + ' .line-number[data-set]'), '::before').textDecorationLine`, prose);
  await app.exec(`document.documentElement.dataset.marks = 'off'`);
  const without = await underlined();
  await app.exec(`document.documentElement.dataset.marks = 'on'`);
  check('what was changed by hand has a line under it, with the signs of formatting alone', without === 'none' && (await underlined()) === 'underline', `${without}, ${await underlined()}`);
  await app.exec(`document.documentElement.dataset.marks = 'off'`);

  // --- At rest ---
  const written = await places();
  await app.view('diagram');
  await sleep(500);
  await app.view('text');
  await sleep(900);
  check('come back to, the text has no editor', await app.exists(`${prose}.static`));
  const rested = await places();
  check(
    'and its numbers stand where they stood',
    written.length === rested.length && written.every(([n, x, y], i) => rested[i][0] === n && Math.abs(rested[i][1] - x) <= 1 && Math.abs(rested[i][2] - y) <= 1),
    `${JSON.stringify(written)}, at rest ${JSON.stringify(rested)}`,
  );
  await app.hover(`${prose} > p`);
  await sleep(200);
  check('those that are not printed are there when the pointer comes', (await numbers()) === '- - 1234! 1235 - - - - 1240 -', await numbers());
  await app.typeNumber(prose, 6, '7a');
  check(
    'a number is typed there too, and the text has no editor for it',
    (await numbers()) === '- - 1234! 1235 - - 7a! - - 10' && (await app.exists(`${prose}.static`)),
    await numbers(),
  );
  await app.screenshot('line-numbers-4-at-rest');

  // --- The document made a file ---
  const { warnings } = await app.exportAs('pdf');
  check('the document is made a PDF without remark', warnings.length === 0, warnings.join(' | '));
  /**
   * What stands beside each line of the pages, from the top down: the number
   * in the margin at the left, "-" where none, the first words of the line,
   * and what stands at the right of the text.
   */
  const beside = async (file) => {
    const pages = await app.piecesOnPages(file);
    return pages.flatMap((page) => {
      // The number of the page stands alone at its foot.
      const pieces = page.pieces.filter((piece) => piece.top < page.height - 100);
      const left = Math.min(...pieces.filter((piece) => /\p{L}{2}/u.test(piece.words)).map((piece) => piece.left));
      const size = Math.max(...pieces.map((piece) => Math.min(piece.size, 10.5)));
      const numbers = pieces.filter((piece) => piece.right < left);
      const lines = [];
      for (const piece of pieces.filter((piece) => piece.left >= left && piece.size > size - 1)) {
        const line = lines.find((one) => Math.abs(one.bottom - piece.bottom) < 2);
        if (line) line.words += piece.words;
        else lines.push({ words: piece.words, bottom: piece.bottom, top: piece.top, left: piece.left, right: piece.right });
      }
      return lines
        .sort((one, other) => one.top - other.top)
        .map(({ words, top, bottom, left, right }) => {
          const on = (piece) => piece.top > top - 2 && piece.bottom < bottom + 2;
          return {
            words: words.trim(),
            left,
            number: numbers.filter(on).map((piece) => piece.words.trim()).join(' ') || '-',
            aside: pieces.filter((piece) => piece.left > right + 60 && on(piece)).map((piece) => piece.words.trim()).join(' '),
          };
        });
    });
  };
  const inText = (await numbers()).replace(/!/g, '').split(' ');
  const onPage = (await beside()).filter((line) => line.words !== 'The nurse');
  check(
    'the pages have beside each line the number that the text shows there',
    onPage.length === 10 && onPage.map((line) => line.number).join(' ') === inText.join(' '),
    `in the text ${inText.join(' ')} | on the page ${onPage.map((line) => `${line.number} ${line.words.slice(0, 16)}`).join(', ')}`,
  );
  check('the annotation beside its line', onPage.filter((line) => line.aside).map((line) => `${line.words}: ${line.aside}`).join() === 'of Pelion, nor the heroes: ia. trim.', JSON.stringify(onPage.filter((line) => line.aside)));

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('line-numbers-failure').catch(() => {});
  checks.push({ name: 'the run completed', ok: false });
} finally {
  const data = app.dataDir;
  await app.close();
  rmSync(data, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
