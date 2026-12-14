// An element marked as where the typesetting starts (record 0081): Typeset
// from here in an element's menu, on the document's own element and on a part
// of a book; with a mark, the element entered beneath it carries the number
// that what is typeset gives it in the diagram (the text draws no name over the
// text of the element in view, record 0181), what is exported from the side is
// what is marked, and the sign of the typesetting stands on the marked
// element's box in the diagram, on its crumb in the path and on its row in the
// list; an element outside what is typeset carries no number; chosen again on
// the marked element, the item is checked and takes the mark off, and the
// chapter entered is exported alone again; the mark comes back when the
// application is opened again.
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
 * since the text draws no name over the text of the element in view (record
 * 0181). The text is shown again after.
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
/** The number of the centre of the diagram, or null. */
const centreNumber = (app) =>
  app.exec(`return document.querySelector('.pane .diagram .node.root .caption .number')?.textContent.trim() ?? null`);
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

  // --- No mark: the chapter entered is what is typeset, printed alone ---
  await enter(app, 'Part one', 'Alpha');
  await inText(app);
  check('without a mark, the chapter entered carries no number', (await titleNumber(app)) === null);
  const alone = await pagesText(app);
  // The chapter's own title is that of what is typeset, which stands on a title
  // page only where the tree places one (record 0118): its pages hold nothing of
  // the rest of the book.
  check('and the pages are of the chapter alone', !alone.includes('Beta') && !alone.includes('Gamma'), alone.slice(0, 80));
  check('nothing carries the sign', !(await app.exists('[data-document-sign]')));

  // --- The document's own element marked: the book is what is typeset wherever one is ---
  await toTop(app);
  await inText(app);
  await app.thisElement('Typeset from here');
  await app.waitFor('[data-path] [data-document-sign]', 5000);
  check('marked, the document’s crumb carries the sign', JSON.stringify(await signedCrumbs(app)) === '["A book in parts"]', JSON.stringify(await signedCrumbs(app)));
  await app.view('diagram');
  await app.waitFor('.pane .diagram .node.root [data-document-sign]', 5000);
  check('and in the diagram the sign stands on the document’s box alone', JSON.stringify(await signedNodes(app)) === '["A book in parts"]', JSON.stringify(await signedNodes(app)));
  await app.screenshot('the-document-0-sign-in-diagram');
  await enter(app, 'Part one', 'Alpha');
  await inText(app);
  const chapterNumber = await titleNumber(app);
  check('the chapter entered under the marked book has its number', chapterNumber === '1.1', String(chapterNumber));
  check('the document’s crumb still carries the sign', (await signedCrumbs(app)).includes('A book in parts'));
  check('so does the document’s row in the list', (await signedRows(app)).includes('A book in parts'), JSON.stringify(await signedRows(app)));
  check('and the pages are the book’s', (await pagesText(app)).includes('Gamma'));
  await app.screenshot('the-document-1-chapter-in-book');
  await app.view('diagram');
  await app.waitFor('.pane .diagram .node.root', 5000);
  await sleep(300);
  check('the centre of the diagram carries the chapter’s number too', (await centreNumber(app)) === '1.1', String(await centreNumber(app)));
  await app.openMap('Notes');
  await inText(app);
  const notesNumber = await titleNumber(app);
  check('the notes, within the book, are numbered as the book prints them', notesNumber === '3', String(notesNumber));

  // --- The item checked on the marked element; chosen again, the mark is off ---
  await toTop(app);
  await inText(app);
  await app.thisElement();
  check(
    'the item is checked in the menu of the marked element',
    await app.exec(
      `const item = Array.from(document.querySelectorAll('.menu [role="menuitem"]')).find((i) => i.textContent.trim() === 'Typeset from here');
       return !!item?.querySelector('.check svg');`,
    ),
  );
  await app.clickText('.menu [role="menuitem"]', 'Typeset from here');
  await app.waitGone('[data-path] [data-document-sign]', 5000);
  check('chosen again, the mark is off', !(await app.exists('[data-document-sign]')));
  await enter(app, 'Part one', 'Alpha');
  await inText(app);
  check('and the chapter entered is printed alone again', (await titleNumber(app)) === null && !(await pagesText(app)).includes('Gamma'));

  // --- A part marked from its heading in the text view ---
  await toTop(app);
  await inText(app);
  await app.elementMenu('Part one', 'Typeset from here');
  await sleep(300);
  check('a part marked from its heading carries the sign on its row', (await signedRows(app)).includes('Part one'), JSON.stringify(await signedRows(app)));
  await app.view('diagram');
  await app.waitFor('.pane .diagram .node [data-document-sign]', 5000);
  check('and on its box in the diagram, the document’s box carrying none', JSON.stringify(await signedNodes(app)) === '["Part one"]', JSON.stringify(await signedNodes(app)));
  await app.screenshot('the-document-2-sign-on-a-part');
  await enter(app, 'Part one', 'Alpha');
  await inText(app);
  const inPart = await titleNumber(app);
  check('the chapter entered under the marked part is numbered as the part prints it', inPart === '1', String(inPart));
  check('the part’s crumb carries the sign', JSON.stringify(await signedCrumbs(app)) === '["Part one"]', JSON.stringify(await signedCrumbs(app)));
  const ofPart = await pagesText(app);
  check('the pages are the part’s', ofPart.includes('Beta') && !ofPart.includes('Gamma'), ofPart.slice(0, 80));
  await app.openMap('Notes');
  await inText(app);
  check('the notes, outside the marked part, carry no number', (await titleNumber(app)) === null);
  check('while the pages are still the part’s', (await pagesText(app)).includes('Beta'));

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
  await app.quit();
} catch (e) {
  console.error(e);
  await app.screenshot('the-document-failed').catch(() => {});
  checks.push({ name: 'the first run ran through', ok: false });
  await app.close();
}

// --- Opened again: the mark is back ---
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
  check('and the chapter has the number the part gives it', again === '1', String(again));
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
