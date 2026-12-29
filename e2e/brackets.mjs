// What stands in the left margin of a text while the formatting marks are shown, measured: the name of a run of one kind,
// at its first line, and where a numbering is started and stopped, each with the name of the numbering. They stand on the
// sheet, outside the numbers and never over the text, and there is no line beside the paragraphs. Three cases, with a
// numbering that is on only from where it is started. Six paragraphs of prose, of which it is turned on for the third and
// the fourth: they have the name of text once, the start is seen at the third and the stop at the fifth. A verse of four
// lines with a speaker between, numbered, which ends the text: the speaker has its name, and the verse after it its own
// again, its stop stands after its last paragraph, and a line added after it with Enter is not numbered. And a verse of
// three paragraphs of which the last two are numbered: its name stands in line with the others, outside the numbers. Then what is seen without the formatting marks, which is nothing, and the same in a text
// that has no editor, the menu of a name of which is opened.
//
// It is turned on in Numbering, in the right-click menu of the text, for the paragraphs that are selected.

import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** The text of the element written in: found by its section once it is made. */
let prose = '.text-view .section .body .prose';

/** The words of the text in a paragraph, without the widgets of the numbers and the margin. */
const TEXT_NODES = `(p) => {
  const out = [];
  const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode()))
    if (!node.parentElement.closest('.line-number, .line-margin')) out.push(node);
  return out;
}`;

/** Puts the cursor at the end of the paragraph of that index, and gives the editor time to take it up. */
async function toEndOf(i) {
  await app.exec(
    `const nodes = (${TEXT_NODES})(document.querySelectorAll(arguments[0] + ' > p')[arguments[1]]);
     const last = nodes[nodes.length - 1];
     getSelection().collapse(last, last.data.length);`,
    prose,
    i,
  );
  await sleep(200);
}

/** Selects the paragraphs from the one of index `from` to the one of index `to`, their words whole. */
async function selectParagraphs(from, to) {
  await app.exec(
    `const ps = document.querySelectorAll(arguments[0] + ' > p');
     const first = (${TEXT_NODES})(ps[arguments[1]])[0];
     const lasts = (${TEXT_NODES})(ps[arguments[2]]);
     const last = lasts[lasts.length - 1];
     getSelection().setBaseAndExtent(first, 0, last, last.data.length);`,
    prose,
    from,
    to,
  );
  await sleep(250);
}

/** Opens the kind menu and chooses a kind; under More… where it is not in hand. */
async function chooseKind(name, more = false) {
  await app.click('.pane-bar [data-paragraph-kind]');
  await app.waitFor('.menu', 3000);
  await sleep(150);
  if (more) {
    await app.clickText('[role^="menuitem"]', 'More…');
    await sleep(200);
  }
  await app.exec(
    `const item = Array.from(document.querySelectorAll('.menu [role^="menuitem"], .menu [role="menuitemradio"], .menu [role="menuitemcheckbox"]'))
       .filter((i) => i.offsetParent !== null)
       .reverse()
       .find((i) => (i.querySelector('.label > .truncate') ?? i).textContent.replace(/\\s+/g, ' ').trim() === arguments[0]);
     if (!item) throw new Error('no kind ' + arguments[0] + ' in the menu');
     item.click();`,
    name,
  );
  await sleep(300);
}

/** Turns the numbering on for the lines of what is selected, from the right-click menu of the text. */
async function numberHere() {
  await app.textMenu('Numbering', 'Lines of these');
  await sleep(200);
}

/**
 * Every paragraph of the text as it is drawn: its words' beginning, its
 * kind, and where its name ends and begins and its first number begins
 * in the margin, in pixels from the left edge of the text; nothing where it has none. And the starts and stops of
 * numberings that are seen at it, each with its name, which line of the paragraph it is said at and where it stands.
 */
const drawn = () =>
  app.exec(
    `const root = document.querySelector(arguments[0]);
     const edge = root.getBoundingClientRect().left;
     const sheet = document.querySelector('.text-view .page').getBoundingClientRect().left - edge;
     const at = (el) => (el ? Math.round((el.getBoundingClientRect().left - edge) * 10) / 10 : null);
     return Array.from(root.querySelectorAll(':scope > p')).map((p) => ({
       words: (${TEXT_NODES})(p).map((n) => n.data).join('').slice(0, 18),
       kind: p.getAttribute('data-kind') ?? 'text',
       numbers: !!p.querySelector('.line-number'),
       name: ((el) => el && {
         words: el.dataset.name,
         left: at(el),
         right: Math.round((el.getBoundingClientRect().right - edge) * 10) / 10,
         onSheet: el.getBoundingClientRect().left - edge >= sheet,
         cut: el.scrollWidth > el.clientWidth,
         atFirstLine: Math.abs(el.getBoundingClientRect().top - p.getBoundingClientRect().top) < 8,
         seen: getComputedStyle(el).opacity === '1' && el.getBoundingClientRect().width > 8,
       })(p.querySelector(':scope > .run-label')),
       number: at(p.querySelector('.line-number:not([data-unshown])')),
       turns: Array.from(p.querySelectorAll('[data-numbering-turn]')).map((el) => {
         const [box, its] = [el.getBoundingClientRect(), p.getBoundingClientRect()];
         return {
           is: el.dataset.numberingTurn,
           name: el.dataset.name,
           line: el.parentElement.dataset.line,
           right: Math.round((box.right - edge) * 10) / 10,
           top: Math.round(box.top - its.top),
           fromEnd: Math.round(its.bottom - box.bottom),
           seen: getComputedStyle(el.closest('.numbering-turns')).opacity === '1' && box.width > 4,
         };
       }),
     }));`,
    prose,
  );

/** The names at these paragraphs, "-" at one that has none, as one line. */
const named = (ps) => ps.map((p) => p.name?.words ?? '-').join(', ');

/** Which of these paragraphs have a name, and where each ends, with the starts and stops that are seen at them, as one line for the log. */
const places = (ps) =>
  ps
    .map((p) => {
      const name = p.name ? `${p.name.words} ${p.name.left}..${p.name.right}${p.name.cut ? ' (cut)' : ''}` : '-';
      return name + p.turns.map((turn) => ` ${turn.is} of ${turn.name} at the ${turn.line} line, ${turn.top} down, to ${turn.right}`).join('');
    })
    .join(' | ');

/** The starts and stops at each of these paragraphs, as one line. */
const turned = (ps) => ps.map((p) => p.turns.map((turn) => `${turn.is}:${turn.line}`).join('+') || '-').join(' ');

/** Whether a start or a stop is seen in the margin, outside the numbers that stand there and never over the text. */
const turnStands = (p, turn) => !!turn && turn.seen && turn.right <= 0 && (p.number === null || turn.right <= p.number + 0.5);

/** Whether a name is seen in the margin at the first line of its paragraph: on the sheet, and outside the numbers that stand there. */
const stands = (p) =>
  !!p.name && p.name.seen && p.name.atFirstLine && p.name.onSheet && p.name.right < 0 && (p.number === null || p.name.right < p.number);

const app = await App.launch({ width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Brackets');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.click('.diagram .node.root');
  await app.keys(['Alt', 'Shift', 'Enter']);
  await app.waitFor('.diagram .node.renaming .prose', 3000);
  await sleep(120);
  await app.keys('The measures');
  await app.press('Enter');
  await app.waitGone('.diagram .node.renaming', 3000);
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await sleep(400);
  const body = await app.exec(
    `const s = Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading')?.textContent.includes('measures'));
     return s.querySelector('.body');`,
  );
  const section = await app.exec(
    `return Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading')?.textContent.includes('measures')).dataset.section`,
  );
  prose = `.text-view .section[data-section="${section}"] .body .prose`;
  await app.click(body);
  await app.waitFor(`${prose}[contenteditable="true"]`);
  await sleep(200);

  await app.addNumberings({ id: 'here', name: 'Lines of these', numbers: 'lines', chosen: true, every: 1, kinds: { speaker: false } });

  // --- Six paragraphs of prose, the third and the fourth numbered ---
  const prosaic = [
    'The first paragraph of prose.',
    'The second paragraph of prose.',
    'The third paragraph, numbered.',
    'The fourth paragraph, numbered.',
    'The fifth paragraph of prose.',
    'The sixth paragraph of prose.',
  ];
  for (const [i, words] of prosaic.entries()) {
    if (i) await app.press('Enter');
    await app.keys(words);
  }
  await sleep(200);
  await selectParagraphs(2, 3);
  await numberHere();
  let ps = await drawn();
  const text = ps.slice(0, 6);
  console.log(`prose: names ${places(text)}; numbers at ${text.map((p) => p.number ?? '-').join(' ')}`);
  check(
    'the third and fourth of six paragraphs of prose are numbered',
    text.map((p) => (p.numbers ? '#' : '-')).join('') === '--##--',
    text.map((p) => p.numbers).join(' '),
  );
  check(
    'text has the name of its kind once, at its first line, and where it is numbered no other',
    named(text) === 'Text, -, -, -, -, -' && stands(text[0]),
    places(text),
  );
  check(
    'where the numbering is started and where it is stopped is seen, each with its name: at the third paragraph and at the fifth',
    turned(text) === '- - start:first - stop:first -' && text.flatMap((p) => p.turns).every((turn) => turn.name === 'Lines of these'),
    places(text),
  );
  check(
    'they stand in the margin at the first lines, outside the numbers',
    turnStands(text[2], text[2].turns[0]) && turnStands(text[4], text[4].turns[0]) && text[2].turns[0].top < 16 && text[4].turns[0].top < 16,
    places(text),
  );
  check('there is no line beside the paragraphs', !(await app.exists(`${prose} .run-line`)));
  await app.screenshot('brackets-1-prose');

  // --- A verse of four lines with a speaker between, numbered, and a fifth line added after with Enter ---
  await toEndOf(5);
  await app.press('Enter');
  await app.keys('Strophe, the first line,');
  await app.keys(['Shift', 'Enter']);
  await app.keys('the second line of it;');
  await app.press('Enter');
  await app.keys('Chorus');
  await app.press('Enter');
  await app.keys('the third line, after the speaker,');
  await app.keys(['Shift', 'Enter']);
  await app.keys('and the fourth line.');
  await sleep(200);
  await selectParagraphs(6, 8);
  await chooseKind('Verse', true);
  await toEndOf(7);
  await chooseKind('Speaker');
  await selectParagraphs(6, 8);
  await numberHere();
  await toEndOf(8);
  await app.press('Enter');
  await app.keys('A fifth line, added after.');
  await sleep(400);
  ps = await drawn();
  const verse = ps.slice(6, 10);
  console.log(`verse: names ${places(verse)}; numbers at ${verse.map((p) => p.number ?? '-').join(' ')}`);
  check(
    'the speaker in the verse is not numbered, nor is the line that was written after the stop',
    verse.map((p) => `${p.kind}${p.numbers ? '#' : ''}`).join(' ') === 'line# speaker line# line',
    verse.map((p) => `${p.kind}${p.numbers ? '#' : ''}`).join(' '),
  );
  check(
    'its start is seen under the name of its kind, and its stop at the last line of the paragraph that it stands after',
    turned(verse) === 'start:first - stop:last -' &&
      turnStands(verse[0], verse[0].turns[0]) &&
      verse[0].turns[0].top >= 16 &&
      turnStands(verse[2], verse[2].turns[0]) &&
      verse[2].turns[0].fromEnd < 16 &&
      verse[2].turns[0].top >= 16,
    places(verse),
  );
  check(
    'the verse has its name, the speaker its own, and the verse after it its name again, each at its first line',
    named(verse) === 'Verse, Speaker, Verse, -' && verse.slice(0, 3).every(stands),
    places(verse),
  );
  // Where there is no room for the whole name it is said where one points at it.
  // The first name is that of the prose, and the second that of the verse.
  await app.hover(await app.exec(`return document.querySelectorAll(arguments[0] + ' .run-label')[1]`, prose));
  await sleep(200);
  const title = await app.exec(`return document.querySelectorAll(arguments[0] + ' .run-label')[1].title`, prose);
  check('a name that is cut is said whole where one points at it', title === (verse[0].name.cut ? 'Verse' : ''), `${title}; ${places(verse)}`);
  await app.screenshot('brackets-2-verse');

  // --- A verse of three paragraphs, its last two numbered ---
  await toEndOf(9);
  await app.press('Enter');
  await app.press('Enter');
  await sleep(200);
  await app.keys('Prose between the two verses.');
  const antistrophe = ['Antistrophe, the first line,', 'the second line, numbered,', 'the third line, numbered.'];
  for (const words of antistrophe) {
    await app.press('Enter');
    await app.keys(words);
  }
  await sleep(200);
  await selectParagraphs(11, 13);
  await chooseKind('Verse', true);
  await selectParagraphs(12, 13);
  await numberHere();
  ps = await drawn();
  const between = ps[10];
  const second = ps.slice(11, 14);
  console.log(`second verse: names ${places(second)}; numbers at ${second.map((p) => p.number ?? '-').join(' ')}`);
  check(
    'the prose between the two verses is not numbered, and has its name',
    between.kind === 'text' && !between.numbers && between.name?.words === 'Text' && stands(between),
    JSON.stringify(between),
  );
  check(
    'the second verse has one name, its last two paragraphs numbered',
    second.map((p) => `${p.kind}${p.numbers ? '#' : ''}`).join(' ') === 'line line# line#' && named(second) === 'Verse, -, -',
    `${second.map((p) => `${p.kind}${p.numbers ? '#' : ''}`).join(' ')}; ${named(second)}`,
  );
  check(
    'its name stands outside the numbers, in line with the first, though its first paragraph is not numbered',
    stands(second[0]) && Math.abs(second[0].name.right - verse[0].name.right) <= 1,
    `${places(second)}; the first verse ${places([verse[0]])}`,
  );
  await app.screenshot('brackets-3-partly-numbered');

  // --- Without the formatting marks ---
  await app.barMenu('data-whitespace', 'Formatting marks');
  await sleep(300);
  check(
    'without the formatting marks no name is seen, nor a start or a stop',
    (await drawn()).every((p) => !p.name?.seen && p.turns.every((turn) => !turn.seen)),
    places(await drawn()),
  );
  await app.screenshot('brackets-4-without-marks');
  await app.barMenu('data-whitespace', 'Formatting marks');
  await sleep(300);

  // --- In a text that has no editor, as the texts of a document have before one writes in them ---
  const were = places(await drawn());
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await app.view('text');
  await app.waitFor(`${prose}.static`, 8000);
  await sleep(400);
  const without = await drawn();
  check('a text without an editor has the same names, starts and stops in the same places', places(without) === were, `${places(without)} for ${were}`);
  await app.screenshot('brackets-5-drawn');
  // That of the second verse, which is the last.
  await app.click(await app.exec(`return Array.from(document.querySelectorAll(arguments[0] + ' .run-label')).at(-1)`, prose));
  await app.waitFor('.menu', 3000);
  await sleep(300);
  const items = await app.exec(`return Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).map((i) => i.textContent.replace(/\\s+/g, ' ').trim()).join(' | ')`);
  check(
    'its name pressed opens the menu, and the text has its editor',
    items.includes('Select these paragraphs') && (await app.exists(`${prose}[contenteditable="true"]`)),
    items,
  );
  await app.screenshot('brackets-6-menu');
  await app.press('Escape');
  await app.waitGone('.menu', 3000);

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('brackets-failure').catch(() => {});
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
