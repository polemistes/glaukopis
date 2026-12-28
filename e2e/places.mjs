// Numbers at places in the text. The first is put by its key, where no numbering
// is there yet: the element is given one, and the number stands before the word.
// The next, from the menu Insert, is counted on from it. Then numbers are placed
// by pressing in the text: each press puts the next one, what is typed takes its
// place, Backspace takes it away, and Escape ends it. Verses that were typed in
// square brackets are made numbers all at once, but for a year among them, which
// is marked as not in order; and undone at once. Words that are made a target are
// referred to by the number of their verse. Spelling, search and the words that are
// copied pass over all of them.
//
//     node e2e/places.mjs

import { App, sleep } from './harness.mjs';
import { until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const PROSE = '.text-view .section .body .prose';
const app = await App.launch({ width: 1360, height: 900 });

/** What each number at a place in the text shows, `*` for one that is a sign alone. */
const places = () =>
  app.exec(`return [...document.querySelectorAll('.text-view .place-number')].map((e) => (e.dataset.as === 'number' ? e.dataset.words : '*')).join(' ')`);
/** The text with each number where it stands. */
const text = () =>
  app.exec(
    `const read = (node) => [...node.childNodes].map((child) =>
       child.nodeType === 3 ? child.data
       : child.classList?.contains('place-number') ? '{' + (child.dataset.words || '*') + '}'
       : child.classList?.contains('run-line') ? '' : read(child)).join('');
     return [...document.querySelectorAll('${PROSE} > p')].map(read).join(' / ')`,
  );
/** Where a letter of some words stands in the window. */
const letterOf = (words, n = 0) =>
  app.exec(
    `const walker = document.createTreeWalker(document.querySelector('${PROSE}'), NodeFilter.SHOW_TEXT);
     while (walker.nextNode()) {
       const at = walker.currentNode.data.indexOf(arguments[0]);
       if (at < 0) continue;
       const range = document.createRange();
       range.setStart(walker.currentNode, at + arguments[1]);
       range.setEnd(walker.currentNode, at + arguments[1] + 1);
       const r = range.getBoundingClientRect();
       return { x: r.left + r.width * 0.7, y: r.top + r.height / 2 };
     }
     return null`,
    words,
    n,
  );
/** Presses the first letter of some words, at its end, where the cursor would come after it. */
async function pressWord(words) {
  const { x, y } = await letterOf(words);
  await app.exec(
    `const on = document.elementFromPoint(arguments[0], arguments[1]);
     for (const type of ['mousedown', 'mouseup', 'click'])
       on.dispatchEvent(new MouseEvent(type, { clientX: arguments[0], clientY: arguments[1], button: 0, bubbles: true, cancelable: true }));`,
    x,
    y,
  );
  await sleep(250);
}
/** Selects some words of the text. */
async function select(words) {
  await app.exec(
    `const walker = document.createTreeWalker(document.querySelector('${PROSE}'), NodeFilter.SHOW_TEXT);
     while (walker.nextNode()) {
       const at = walker.currentNode.data.indexOf(arguments[0]);
       if (at < 0) continue;
       getSelection().setBaseAndExtent(walker.currentNode, at, walker.currentNode, at + arguments[0].length);
       return;
     }`,
    words,
  );
  await sleep(250);
}

try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Genesis');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('text');
  await app.click(`${PROSE}`);
  await sleep(300);

  // --- One at a time ---
  await app.keys(['Control', 'Alt', 'k']);
  await sleep(300);
  await app.keys('In the beginning God created the heaven. ');
  await app.insert('Number');
  await sleep(300);
  await app.keys('And the earth was without form and void.');
  await until('two numbers', async () => (await places()) === '1 2');
  check('the first is 1, and the next is counted on from it', true);
  check('they stand before the words', (await text()) === '{1}In the beginning God created the heaven. {2}And the earth was without form and void.', await text());

  // --- Pressed, another is typed ---
  await app.click('.text-view .place-number');
  await app.waitFor('input:focus', 3000);
  await app.keys(['Control', 'a']);
  await app.keys('16');
  await app.press('Enter');
  await until('the count to go on', async () => (await places()) === '16 17');
  check('one that is pressed has another typed, and the count goes on', true);
  await app.screenshot('places-1-typed');

  // --- Placed by pressing ---
  await app.insert('Place numbers');
  await app.waitFor('[data-asked="place-numbers"]', 3000);
  const waits = await app.text('[data-asked="place-numbers"]');
  check('it is seen that numbers are placed, and which is next', /Places: 18/.test(waits), waits);
  await pressWord('created');
  await pressWord('void');
  check('each press puts the next at the word', /God \{17\}created .* \{19\}void/.test(await text()), await text());
  await app.keys('30');
  await until('what is typed', async () => (await places()).endsWith('30'));
  check('what is typed takes its place', true);
  await pressWord('beginning');
  await app.press('Backspace');
  await sleep(250);
  check('Backspace takes away the one just put', !(await text()).includes('}beginning'), await text());
  await app.press('Escape');
  await app.waitGone('[data-asked="place-numbers"]', 3000);
  check('Escape ends it', true);
  await app.screenshot('places-2-placed');

  // --- Typed ones made numbers ---
  await app.press('End');
  await app.press('Enter');
  await app.keys('[1] And God said, [2] Let there be light: [1814] and there was light. [3] And God saw the light.');
  await sleep(300);
  await select('[1]');
  await app.insert('Make numbers of all like this…');
  await app.waitFor('[data-like-this]', 3000);
  const rows = await app.exec(
    `return [...document.querySelectorAll('[data-like-row]')].map((row) => (row.querySelector('input').checked ? '+' : '-') + row.querySelector('.typed').textContent + row.dataset.inOrder).join(' ')`,
  );
  check('all are found, and the year is not in order', rows === '+[1]true +[2]true -[1814]false +[3]true', rows);
  await app.screenshot('places-3-like-this');
  await app.click('[data-like-make]');
  await app.waitGone('[data-like-this]', 3000);
  await sleep(300);
  check('they are numbers where they stood', (await text()).includes('{1}And God said, {2}Let there be light: [1814] and there was light. {3}And God saw'), await text());
  await app.keys(['Control', 'z']);
  await until('all of them back', async () => (await text()).includes('[1] And God said, [2] Let'));
  check('all of it is undone at once', true);
  await app.keys(['Control', 'Shift', 'z']);
  await sleep(300);

  // --- What passes over them ---
  await app.keys(['Control', 'f']);
  await app.waitFor('.search-bar input', 3000);
  await app.keys('heaven. And');
  await sleep(800);
  const said = await app.text('.search-bar .said');
  check('search finds words on either side of one', /\b1\b/.test(said ?? ''), said);
  await app.press('Escape');

  // --- A cross-reference to one ---
  await select('light: ');
  await app.insert('Cross-reference target');
  await sleep(300);
  await app.exec(`const p = document.querySelector('${PROSE} > p:last-of-type'); getSelection().collapse(p, p.childNodes.length);`);
  await app.keys(' See verse ');
  await app.keys(['Control', 'Alt', 'r']);
  await app.waitFor('.targets input', 3000);
  await app.keys('light');
  await app.waitFor('[data-by-numbering]', 3000);
  const by = await app.exec(`return [...document.querySelector('[data-by-numbering]').options].map((one) => one.textContent).join(' | ')`);
  check('its page and the number of its verse are offered', by === 'Its page number | Places: 2', by);
  await app.exec(
    `const s = document.querySelector('[data-by-numbering]'); s.value = s.options[1].value;
     s.dispatchEvent(new Event('change', { bubbles: true })); document.querySelector('.targets input').focus();`,
  );
  await app.press('Enter');
  await app.waitGone('.targets', 3000);
  await until('the number in the text', () => app.exec(`return document.querySelector('.text-view .crossref')?.textContent === '2'`));
  check('the text says it', true);
  await app.screenshot('places-4-referred');

  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('places-failure').catch(() => {});
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
