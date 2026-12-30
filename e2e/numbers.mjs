// The numbers of headings as the document prints them, before the names in
// the map, the text view and the outline: nothing in a plain
// document, whose headings have no numbers; in a document of a type that
// numbers them, level by level; hidden by the settings, in the text view and
// in the diagram each on its own.
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** What a document type brings for the boxes on its pages, which is no part of the text. */
const OF_BOXES = ['Title', 'Page number'];
const withoutBoxes = (names) => names.filter((name) => !OF_BOXES.includes(name));
/** The name of every box of the map, with the number before it: "I Part one", "Alpha". */
const mapNumbers = async () =>
  withoutBoxes(await app.exec(
    `return Array.from(document.querySelectorAll('.diagram .node')).filter((n) => !n.querySelector('[data-only-in-boxes]')).map((n) => ((n.querySelector('.caption .number')?.textContent.trim() ?? '') + ' ' + (n.querySelector('.caption .name')?.textContent.trim() ?? '')).trim()).sort()`,
  ));
const app = await App.launch({ width: 1440, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'A book in parts');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);

  // --- Two parts of two chapters, from the keyboard ---
  await app.click('.diagram .node.root');
  const add = async (where, name) => {
    await app.keys(where === 'under' ? ['Alt', 'Shift', 'Enter'] : ['Alt', 'Enter']);
    await app.waitFor('.diagram .node.renaming .prose', 3000);
    await sleep(120);
    await app.keys(name);
    await app.press('Enter');
    await app.waitGone('.diagram .node.renaming', 3000);
    await sleep(80);
  };
  await add('under', 'Part one');
  await add('under', 'Alpha');
  await add('after', 'Beta');
  await app.clickText('.diagram .node .caption .name', 'Part one');
  await sleep(150);
  await add('after', 'Part two');
  await add('under', 'Gamma');
  await add('after', 'Delta');
  const plain = await mapNumbers();
  check(
    'the boxes of the map carry no number where the document type does not number the headings',
    same(plain, ['A book in parts', 'Alpha', 'Beta', 'Delta', 'Gamma', 'Part one', 'Part two']),
    plain.join(' | '),
  );

  // --- A type that numbers the headings: 1, 1.1 ---
  await app.chooseWhat('Journal article');
  await app.waitUntil(`return !!document.querySelector('.diagram .node .caption .number')`, 8000, 'numbers in the map');
  await sleep(200);
  const numbered = await mapNumbers();
  check(
    'each box of the map has its number before its name, as the document prints it',
    same(numbered, ['1 Part one', '1.1 Alpha', '1.2 Beta', '2 Part two', '2.1 Gamma', '2.2 Delta', 'A book in parts']),
    numbered.join(' | '),
  );
  await app.screenshot('numbers-1-map');

  // --- The same numbers before the headings of the text view ---
  await app.view('text');
  await app.waitFor('.text-view .section', 5000);
  await sleep(300);
  const inText = await app.exec(
    `return Array.from(document.querySelectorAll('.text-view .section')).filter((s) => !s.querySelector('[data-only-in-boxes]')).map((s) => ((s.querySelector('.heading .number')?.textContent.trim() ?? '') + ' ' + (s.querySelector('.heading .prose')?.textContent.trim() ?? '')).trim())`,
  );
  // The document in view has no heading over its text: the path names it, with no number.
  const crumb = await app.exec(`return ${app.path}?.querySelector('[data-crumb-last]')?.textContent.trim() ?? null`);
  check(
    'the headings of the text view carry the same numbers, the title of the document none',
    same(withoutBoxes(inText), ['', '1 Part one', '1.1 Alpha', '1.2 Beta', '2 Part two', '2.1 Gamma', '2.2 Delta']) &&
      (await app.inView()) === 'A book in parts' &&
      !/\d/.test(crumb ?? '1'),
    `${crumb}: ${inText.join(' | ')}`,
  );
  check(
    'the number stands beside the name, on its line',
    await app.exec(
      `const h = Array.from(document.querySelectorAll('.text-view .section')).find((s) => s.querySelector('.heading .number'))?.querySelector('.heading');
       const n = h.querySelector('.number').getBoundingClientRect(), p = h.querySelector('.prose').getBoundingClientRect();
       return n.right <= p.left + 1 && Math.abs(n.bottom - p.bottom) < n.height`,
    ),
  );

  // --- And in the outline ---
  await app.keys(['Control', 'Shift', 'o']);
  await app.waitFor('.outline', 3000);
  await sleep(200);
  const outlined = await app.exec(
    `return Array.from(document.querySelectorAll('.outline [data-outline]')).map((b) => ((b.querySelector('.number')?.textContent.trim() ?? '') + ' ' + (b.querySelector('.name')?.textContent.trim() ?? '')).trim())`,
  );
  check(
    'the outline lists each element with its number',
    // What the type brings for its boxes stands after all of the text.
    same(outlined.slice(0, 7), ['A book in parts', '1 Part one', '1.1 Alpha', '1.2 Beta', '2 Part two', '2.1 Gamma', '2.2 Delta']),
    outlined.join(' | '),
  );
  await app.screenshot('numbers-2-text-outline');

  // --- Hidden by the settings, in the text view and in the diagram each on its own; the outline keeps them ---
  const hideOrShow = async (view, word) => {
    // From the diagram, where Ctrl+, is not the key of lowered text.
    await app.view('diagram');
    await app.waitFor('.diagram .node.root', 8000);
    await sleep(200);
    await app.keys(['Control', ',']);
    await app.waitForText('dialog[open] header h2', 'Settings', 5000);
    await app.waitFor('[data-heading-numbers]', 8000);
    await app.exec(`document.querySelector('[data-heading-numbers]').scrollIntoView({ block: 'center' })`);
    await sleep(200);
    await app.clickText(`[data-heading-numbers-view="${view}"] [role="radio"]`, word);
    await sleep(200);
    if (view === 'diagram' && word === 'Hidden') await app.screenshot('numbers-3-setting');
    await app.press('Escape');
    await app.waitGone('dialog[open]', 5000);
  };
  const textNumbered = async () => {
    await app.view('text');
    await app.waitFor('.text-view .section', 5000);
    await sleep(300);
    return app.exists('.text-view .heading .number');
  };
  await hideOrShow('text', 'Hidden');
  await app.waitFor('.diagram .node .caption .number', 8000);
  const textOnly = await mapNumbers();
  check('hidden in the text view alone, the diagram keeps its numbers', same(textOnly, numbered), textOnly.join(' | '));
  check('while the headings of the text view carry none', !(await textNumbered()));
  if (!(await app.exists('.outline'))) {
    await app.keys(['Control', 'Shift', 'o']);
    await app.waitFor('.outline', 3000);
    await sleep(200);
  }
  check('and the outline keeps its numbers', await app.exists('.outline .number'));
  await app.screenshot('numbers-4-hidden-in-text');
  await hideOrShow('diagram', 'Hidden');
  await app.waitUntil(`return !document.querySelector('.diagram .node .caption .number')`, 8000, 'the numbers hidden in the diagram');
  const hidden = await mapNumbers();
  check(
    'hidden in the diagram too, the boxes of the map carry the name alone',
    same(hidden, ['A book in parts', 'Alpha', 'Beta', 'Delta', 'Gamma', 'Part one', 'Part two']),
    hidden.join(' | '),
  );
  check('and the text view still none', !(await textNumbered()));
  await hideOrShow('diagram', 'As the document prints them');
  await app.waitUntil(`return !!document.querySelector('.diagram .node .caption .number')`, 8000, 'the numbers shown again');
  const shown = await mapNumbers();
  check('shown again in the diagram, the numbers are back as they were', same(shown, numbered), shown.join(' | '));
  check('while the text view is still without them', !(await textNumbered()));
  await hideOrShow('text', 'As the document prints them');
  await app.view('text');
  await app.waitFor('.text-view .section', 5000);
  await app.waitUntil(`return !!document.querySelector('.text-view .heading .number')`, 8000, 'the numbers back in the text view');

  // --- Numbered no more: the numbers go ---
  await app.chooseWhat('Plain document');
  await app.waitUntil(`return !document.querySelector('.text-view .heading .number')`, 8000, 'the numbers gone');
  check('the numbers go when the document is a plain one again', !(await app.exists('.outline .number')));

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (e) {
  console.error(e);
  await app.screenshot('numbers-failed').catch(() => {});
  checks.push({ name: 'the script ran through', ok: false });
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(failed.length ? `\n${failed.length} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
