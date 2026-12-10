// Look by the thing pointed at (stage 12 of the plan of a general writing
// program, record 0151). A heading pressed on the pages, and its chip
// pressed, puts the heading at the top of Look with the rows of its look,
// for all that is typeset; its size changed there, every heading of that
// level follows, on the pages and in the Typst of the preview. The cursor
// put in the name of an element in the text puts the heading of its level at
// the top; in a paragraph, the kind of the paragraph or the text; in the
// name of an element a level down, the heading of that level. The size
// changed from the cursor is set too.

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1440, height: 900 });

/** The Typst of the preview, as last made; nothing before it is. */
function typst() {
  const found = execFileSync('find', [app.dataDir, '-name', 'document.typ'], { encoding: 'utf8' }).trim().split('\n')[0];
  return found ? readFileSync(found, 'utf8') : '';
}
/** Waits until the Typst of the preview holds what is asked, or not. */
async function typstHas(pattern, yes = true, ms = 20000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if (pattern.test(typst()) === yes) return true;
    await sleep(300);
  }
  return false;
}
/** The size the preview sets a level of heading in. */
const levelSize = (level) =>
  new RegExp(`#show heading\\.where\\(level: ${level}\\): it => \\{\\n  set text\\(size: (\\d+(?:\\.\\d+)?)pt`).exec(typst())?.[1] ?? null;
/** What stands at the top of Look: what is pointed at, its name and where its rows hold; nothing where nothing is. */
const pointed = () =>
  app.exec(
    `const p = document.querySelector('.side .look .pointed');
     return p ? { what: p.dataset.pointed, name: p.querySelector('h3').textContent.trim(), where: p.querySelector('[data-pointed-where]').textContent.trim() } : null;`,
  );
/** Waits until what is pointed at is this. */
async function pointedAt(what, ms = 5000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if ((await pointed())?.what === what) return true;
    await sleep(150);
  }
  return false;
}
/** Writes the size in the rows of what is pointed at. */
const writeSize = (size) =>
  app.exec(
    `const row = Array.from(document.querySelectorAll('.side .look .pointed .row')).find((r) => r.querySelector('.what')?.firstChild?.textContent.trim() === 'Size');
     const i = row.querySelector('input');
     i.value = arguments[0];
     i.dispatchEvent(new Event('input', { bubbles: true }));`,
    String(size),
  );
/** The heights of the lines on the pages that hold these words. */
const heights = (words) =>
  app.exec(
    `return Array.from(document.querySelectorAll('.preview .page .line')).filter((l) => l.textContent.includes(arguments[0])).map((l) => Math.round(l.getBoundingClientRect().height))`,
    words,
  );
/** The section of the text of an element, by its name. */
const sectionOf = async (name) =>
  `.text-view .section[data-section="${await app.exec(
    `return Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading')?.textContent.includes(arguments[0])).dataset.section`,
    name,
  )}"]`;

/** Makes a new element under the one selected on the diagram, by its name. */
async function child(name) {
  await app.keys(['Alt', 'Shift', 'Enter']);
  await app.waitFor('.diagram .node.renaming .prose', 3000);
  await sleep(120);
  await app.keys(name);
  await app.press('Enter');
  await app.waitGone('.diagram .node.renaming', 3000);
  await sleep(200);
}

try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Odyssey');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.click('.diagram .node.root');
  await child('Book one');
  await app.click('.diagram .node.root');
  await child('Book two');
  await app.click(await app.findByText('.diagram .node', 'Book one'));
  await child('The Cyclops');
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await sleep(400);
  for (const [name, words] of [
    ['Book one', 'Tell me, Muse, of the man of many ways.'],
    ['Book two', 'When the early-born rose-fingered Dawn appeared.'],
  ]) {
    const body = `${await sectionOf(name)} .body`;
    await app.click(body);
    await app.waitFor(`${body} .prose[contenteditable="true"]`);
    await sleep(150);
    await app.keys(words);
  }
  await app.keys(['Control', 't']);
  await app.waitFor('.preview .page .line[data-what="heading:1"]', 30000);
  await sleep(800);

  // --- A heading pressed on the pages ---
  const before = levelSize(1);
  const was = await heights('Book one');
  await app.click('.preview .page .line[data-what="heading:1"]');
  await app.waitFor('.preview .page .chip', 3000);
  await app.click('.preview .page .chip');
  await app.waitFor('.side .look', 8000);
  check('the chip of a heading puts the heading at the top of Look', await pointedAt('heading:1'), JSON.stringify(await pointed()));
  let top = await pointed();
  // Pressed on the first heading, where what is typeset begins, there being no title at its head (record 0181),
  // it holds for all that is typeset, as before record 0155.
  check('named as the chip names it, and said to hold for all that is typeset', top?.name === 'Heading 1' && top?.where === 'In all that is typeset', JSON.stringify(top));
  await app.exec(
    `const s = document.querySelector('.side .look select.scope'); s.value = ''; s.dispatchEvent(new Event('change', { bubbles: true }));`,
  );
  await sleep(500);
  top = await pointed();
  check('and, all that is typeset chosen, said to hold for all that is typeset', top?.name === 'Heading 1' && top?.where === 'In all that is typeset', JSON.stringify(top));
  check(
    'with the rows of its look, before the first rows',
    await app.exec(
      `const p = document.querySelector('.side .look .pointed');
       const labels = Array.from(p.querySelectorAll('.row .what')).map((w) => w.firstChild.textContent.trim());
       return ['Font', 'Colour', 'Size', 'Placement'].every((l) => labels.includes(l)) && !!(p.compareDocumentPosition(document.querySelector('.side .look [data-first]')) & Node.DOCUMENT_POSITION_FOLLOWING);`,
    ),
  );
  await app.screenshot('look-pointed-1-heading');
  await writeSize(20);
  check('its size changed, the preview sets the level in it', await typstHas(/#show heading\.where\(level: 1\): it => \{\n  set text\(size: 20pt/), `${before} → ${levelSize(1)}`);
  await sleep(1500);
  const one = await heights('Book one');
  const two = await heights('Book two');
  check('and every heading of the level follows on the pages', one[0] > was[0] && one[0] === two[0], `${was} → ${one} and ${two}`);
  await app.screenshot('look-pointed-2-larger');

  // --- The cursor in the text ---
  await app.click(`${await sectionOf('Book two')} .body .prose`);
  check('the cursor in a paragraph of text puts the text at the top', await pointedAt('text'), JSON.stringify(await pointed()));
  check('with the font among its rows', await app.exists('.side .look .pointed select[data-font]'));
  await app.click(`${await sectionOf('The Cyclops')} .heading`);
  check('the cursor in the name of an element a level down puts the heading of that level at the top', await pointedAt('heading:2'), JSON.stringify(await pointed()));
  await app.click(`${await sectionOf('Book two')} .heading`);
  check('in the name of an element of the first level, the heading of the first level', await pointedAt('heading:1'), JSON.stringify(await pointed()));
  await writeSize(16);
  check('its size changed from there, the preview sets the level in it', await typstHas(/#show heading\.where\(level: 1\): it => \{\n  set text\(size: 16pt/), levelSize(1));
  await app.screenshot('look-pointed-3-cursor');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  check('the script ran to its end', false, String(error?.stack ?? error));
  await app.screenshot('look-pointed-failed').catch(() => {});
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok).length;
console.log(failed ? `\n${failed} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
