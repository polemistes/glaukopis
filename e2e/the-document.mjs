// What is typeset, which is saved in the document: the top always is, and
// Typeset from here in an element's menu has a part of a book be so by itself.
// Where nothing else is, a chapter that is entered has the number that the book
// gives it and its pages are the book's, and the item is checked and grey at the
// top. A part typeset by itself has the sign on its box in the diagram, on its
// crumb in the path and on its row in the list, and what is within it has its
// numbers and its pages; with a document type of its own it is as that says. An
// element beside it is the book's still. Chosen again, the item takes that off,
// and chosen once more the part has the type that it had. It is in the document
// when the application is opened again.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-the-document-'));

/**
 * The number of the element in view, or null: in the diagram, at its centre,
 * since the text draws no name over the text of the element in view.
 * The text is shown again after.
 */
const titleNumber = async (app) => {
  await app.view('diagram');
  await app.waitFor('.pane .diagram .node.root', 8000);
  await sleep(300);
  const n = await app.exec(`return document.querySelector('.pane .diagram .node.root .caption .number')?.textContent.trim() ?? null`);
  await app.view('text');
  await app.waitFor('.pane .text-view .section.level-0', 8000);
  await sleep(300);
  return n;
};
/** The words of the pages, as the document of the side is exported. */
const pagesText = async (app) => (await app.pages()).join(' ');
/** The names of the crumbs of the path that carry the sign. */
const signedCrumbs = (app) =>
  app.exec(
    `return Array.from(${app.path}?.querySelectorAll('[data-crumb]') ?? []).filter((c) => c.querySelector('[data-document-sign]')).map((c) => c.querySelector('.name')?.textContent.trim())`,
  );
/** The names of the rows of the list that carry the sign. */
const signedRows = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('[data-projects-pane] .row')).filter((r) => r.querySelector('[data-document-sign]')).map((r) => r.querySelector('.name')?.textContent.trim())`,
  );
/** The names of the boxes of the diagram that carry the sign. */
const signedNodes = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('.pane .diagram .node')).filter((n) => n.querySelector('[data-document-sign]')).map((n) => n.querySelector('.caption .name')?.textContent.trim())`,
  );
/** Goes up to the document, by its crumb, which the path always shows. */
const toTop = async (app) => {
  const crumb = await app.exec(`return ${app.path}?.querySelector('[data-crumb="project"]') ?? null`);
  if (!crumb || (await app.exec(`return !!${app.path}?.querySelector('[data-crumb="project"][data-crumb-last]')`))) return;
  await app.click(crumb);
  await app.waitUntil(`return !!${app.path}?.querySelector('[data-crumb="project"][data-crumb-last]')`, 5000, 'the document in view');
  await sleep(300);
};
/** Enters the elements named, one under another, from the element in view. */
const enter = async (app, ...names) => {
  for (const name of names) await app.openMap(name);
};
/** Shows the text view and waits for its title. */
const inText = async (app) => {
  await app.view('text');
  await app.waitFor('.pane .text-view .section.level-0', 8000);
  await sleep(300);
};

let app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true });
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

  // --- Two parts of two chapters, and notes beside them ---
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
  await app.clickText('.diagram .node .caption .name', 'Part two');
  await sleep(150);
  await add('after', 'Notes');

  // --- A type that numbers the headings: 1, 1.1 ---
  await app.chooseWhat('Journal article');
  await app.waitUntil(`return !!document.querySelector('.diagram .node .caption .number')`, 8000, 'numbers in the map');

  // --- Only the top is typeset: a chapter entered is the book's ---
  await enter(app, 'Part one', 'Alpha');
  await inText(app);
  let number = await titleNumber(app);
  check('a chapter entered has the number that the book gives it', number === '1.1', String(number));
  let pages = await pagesText(app);
  check('and the pages are the book’s', pages.includes('Beta') && pages.includes('Gamma'), pages.slice(0, 80));
  check('nothing carries the sign', !(await app.exists('[data-document-sign]')));
  await toTop(app);
  await inText(app);
  await app.thisElement();
  const item = await app.exec(
    `const item = Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).find((i) => i.textContent.trim() === 'Typeset from here');
     return item && { checked: !!item.querySelector('.check svg'), grey: !!item.disabled || item.getAttribute('aria-disabled') === 'true' };`,
  );
  check('at the top the item is checked, and grey', !!item?.checked && item.grey, JSON.stringify(item));
  await app.closeMenu();

  // --- A part typeset by itself, from its heading in the text view ---
  await app.elementMenu('Part one', 'Typeset from here');
  await app.waitUntil(`return !!document.querySelector('[data-projects-pane] .row.element [data-document-sign]')`, 5000, 'the sign in the list');
  check('a part typeset by itself has the sign on its row', JSON.stringify(await signedRows(app)) === '["Part one"]', JSON.stringify(await signedRows(app)));
  await app.view('diagram');
  await app.waitFor('.pane .diagram .node [data-document-sign]', 5000);
  check('and on its box in the diagram, the document’s box having none', JSON.stringify(await signedNodes(app)) === '["Part one"]', JSON.stringify(await signedNodes(app)));
  await app.screenshot('the-document-1-sign-on-a-part');
  await enter(app, 'Part one', 'Alpha');
  await inText(app);
  check('the part’s crumb has the sign', JSON.stringify(await signedCrumbs(app)) === '["Part one"]', JSON.stringify(await signedCrumbs(app)));
  number = await titleNumber(app);
  check('it is a plain document, which has no numbers', number === null && (await app.whatIs()) === 'Plain document', String(number));
  pages = await pagesText(app);
  check('the pages are the part’s', pages.includes('Beta') && !pages.includes('Gamma'), pages.slice(0, 80));
  await app.chooseWhat('Journal article');
  await sleep(600);
  number = await titleNumber(app);
  check('with a type of its own, the chapter is numbered as the part prints it', number === '1', String(number));
  await app.openMap('Notes');
  await inText(app);
  number = await titleNumber(app);
  check('the notes beside it have the number that the book gives them', number === '3', String(number));
  check('and the pages are the book’s there', (await pagesText(app)).includes('Gamma'));

  // --- Chosen again, it is off; and once more, it has the type that it had ---
  await toTop(app);
  await inText(app);
  await app.elementMenu('Part one', 'Typeset from here');
  await app.waitGone('[data-projects-pane] [data-document-sign]', 5000);
  await enter(app, 'Part one', 'Alpha');
  await inText(app);
  number = await titleNumber(app);
  check('chosen again it is off, and the chapter is the book’s', number === '1.1' && (await pagesText(app)).includes('Gamma'), String(number));
  await toTop(app);
  await inText(app);
  await app.elementMenu('Part one', 'Typeset from here');
  await sleep(300);
  await enter(app, 'Part one', 'Alpha');
  await inText(app);
  number = await titleNumber(app);
  check('and once more, it has the type that it had', number === '1' && (await app.whatIs()) === 'Journal article', String(number));
  await app.screenshot('the-document-2-a-type-of-its-own');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
  await app.quit();
} catch (e) {
  console.error(e);
  await app.screenshot('the-document-failed').catch(() => {});
  checks.push({ name: 'the first run ran through', ok: false });
  await app.close();
}

// --- Opened again: it is in the document ---
app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true });
try {
  await app.installErrorHook();
  await app.waitFor('.project', 10000).catch(async () => {
    await app.openProject('A book in parts');
  });
  await app.waitFor('[data-path]', 10000);
  await sleep(600);
  await toTop(app);
  await enter(app, 'Part one', 'Alpha');
  await inText(app);
  check('opened again, the part’s crumb carries the sign', JSON.stringify(await signedCrumbs(app)) === '["Part one"]', JSON.stringify(await signedCrumbs(app)));
  const again = await titleNumber(app);
  check('and the chapter has the number that the part gives it', again === '1', String(again));
  const errors = await app.pageErrors();
  check('no errors in the page opened again', errors.length === 0, errors.join(' | '));
  await app.quit();
} catch (e) {
  console.error(e);
  await app.screenshot('the-document-failed-again').catch(() => {});
  checks.push({ name: 'the second run ran through', ok: false });
  await app.close();
}
rmSync(dataDir, { recursive: true, force: true });

const failed = checks.filter((c) => !c.ok);
console.log(failed.length ? `\n${failed.length} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
