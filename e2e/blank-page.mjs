// A plain document is a blank page (record 0181). A new document has no name
// over its text, and the cursor is in its text, also back from the diagram,
// where its empty text takes a press, a press on the sheet below it, and
// typing; typeset, its page is blank:
// no title, no date, no page number. Text written, the page holds that text
// and nothing else. An element added, from the menu a right-click on the last
// crumb of the path opens, its name is the first heading, after the text. A
// title block added from Add a part in Look stands before the text, and is
// printed there, first.
// Entered, an element has no name over its text either. The name of where one
// is is renamed in the path: Escape leaves it as it was, Enter keeps it, and
// the document renamed there is renamed in the list of documents. No errors
// in the page. Screenshots in e2e/output/blank-page-<n>-<what>.png.

import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** The lines of the pages of the preview, as they are drawn: each with its text and what it is. */
const lines = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('.preview .page')).map((p, page) =>
       Array.from(p.querySelectorAll('.line')).map((l) => ({ page, text: l.textContent.trim(), what: l.dataset.what ?? '' })).filter((l) => l.text)).flat()`,
  );
/** Waits until the lines of the pages are as asked, and gives them. */
const linesWhen = async (app, test, ms = 20000) => {
  const from = Date.now();
  let now = await lines(app);
  while (!test(now) && Date.now() - from < ms) {
    await sleep(300);
    now = await lines(app);
  }
  return now;
};
const words = (list) => list.map((l) => l.text).join(' | ');
/** The name the last crumb of the path gives where one is. */
const lastCrumb = (app) => app.exec(`return ${app.path}?.querySelector('[data-crumb-last] .name')?.textContent.trim() ?? null`);

const app = await App.launch({ width: 1500, height: 920 });
try {
  await app.installErrorHook();
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'A blank page');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section.level-0', 8000);
  await sleep(600);

  // --- The text view: no name over the text, the cursor in it ---
  check('a new document has no name over its text', !(await app.exists('.text-view .section .heading')));
  check('its name stands in the path', (await lastCrumb(app)) === 'A blank page', String(await lastCrumb(app)));
  const focus = await app.exec(
    `const a = document.activeElement; return { part: a?.closest?.('[data-part]')?.dataset.part ?? null, level0: !!a?.closest?.('.section.level-0') };`,
  );
  check('and the cursor is in its text', focus.part === 'body' && focus.level0, JSON.stringify(focus));

  // --- To the diagram and back by Ctrl+D: the empty text is there, takes the cursor, a press and typing ---
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(300);
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section.level-0', 8000);
  await sleep(600);
  const back = await app.exec(
    `const a = document.activeElement;
     const b = document.querySelector('.text-view .section.level-0 .body')?.getBoundingClientRect();
     return { part: a?.closest?.('[data-part]')?.dataset.part ?? null, level0: !!a?.closest?.('.section.level-0'), height: b ? Math.round(b.height) : 0 };`,
  );
  check('back in the text from the diagram, its empty text is there and has the cursor', back.height > 0 && back.part === 'body' && back.level0, JSON.stringify(back));
  await app.exec(`document.activeElement?.blur?.()`);
  await sleep(200);
  await app.click('.text-view .section.level-0 .body');
  await sleep(300);
  await app.keys('Pressed. ');
  await sleep(300);
  // A press on the empty sheet below it goes to it as well, at its end.
  await app.exec(`document.activeElement?.blur?.()`);
  await sleep(200);
  const sheet = await app.exec(
    `const r = document.querySelector('.text-view .page').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height * 0.7) };`,
  );
  await app.cmd('POST', '/actions', {
    actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [
      { type: 'pointerMove', x: sheet.x, y: sheet.y, origin: 'viewport' },
      { type: 'pointerDown', button: 0 },
      { type: 'pointerUp', button: 0 },
    ] }],
  });
  await app.cmd('DELETE', '/actions');
  await sleep(300);
  await app.keys('Below.');
  await sleep(400);
  const typedBack = await app.exec(`return document.querySelector('.text-view .section.level-0 .body')?.textContent.trim() ?? ''`);
  check('it takes a press, and a press on the empty sheet below it, and typing', typedBack === 'Pressed. Below.', typedBack);
  // Emptied again, for what follows.
  await app.keys(['Control', 'a']);
  await app.press('Backspace');
  await sleep(300);

  // --- Typeset: a blank page ---
  await app.keys(['Control', 't']);
  await app.waitFor('.preview .page', 30000);
  await sleep(2500);
  let now = await lines(app);
  const pages = await app.count('.preview .page');
  check('typeset, it is one page', pages === 1, String(pages));
  check('and the page is blank: no title, no date, no page number', now.length === 0, words(now));
  await app.screenshot('blank-page-1-blank');

  // --- Text written: that and nothing else ---
  await app.click('.text-view .page');
  await sleep(300);
  await app.keys('Plain words on the page.');
  now = await linesWhen(app, (l) => l.some((x) => x.text.includes('Plain words')));
  check('with text written, the page holds that text and nothing else', words(now) === 'Plain words on the page.', words(now));
  await app.screenshot('blank-page-2-text');

  // --- An element added from the menu of the last crumb: its name is the first heading ---
  await app.thisElement('Add child element');
  await sleep(300);
  await app.keys('First part');
  await app.press('Enter');
  await sleep(300);
  await app.keys('Its own words.');
  now = await linesWhen(app, (l) => l.some((x) => x.text === 'First part') && l.some((x) => x.text.includes('Its own words')));
  const at = (text) => now.findIndex((l) => l.text === text || l.text.includes(text));
  const heading = now.find((l) => l.text === 'First part');
  check('an element added, its name is the first heading', !!heading && /^heading/.test(heading.what), JSON.stringify(heading));
  check('after the plain text, and before its own', at('Plain words') < at('First part') && at('First part') < at('Its own words'), words(now));
  check('and still no title', !now.some((l) => l.text.includes('A blank page')), words(now));
  await app.screenshot('blank-page-3-element');

  // --- A title page added: printed where it stands ---
  await app.addPart('Title block');
  now = await linesWhen(app, (l) => l.some((x) => x.text.includes('A blank page')));
  check('a title page added, the title is printed', at('A blank page') >= 0, words(now));
  check('where its element stands, before the text', at('A blank page') === 0 && at('Plain words') === 1 && at('First part') > 1, words(now));
  await app.screenshot('blank-page-4-title-page');
  await app.click('.side.typesetting [data-look]').catch(() => {});
  await sleep(300);

  // --- Entered, an element has no name over its text ---
  await app.openMap('First part');
  await app.waitFor('.text-view .section.level-0', 8000);
  await sleep(400);
  check('entered, an element has no name over its text', !(await app.exists('.text-view .section.level-0 .heading')));
  check('its text begins the view', /Its own words/.test((await app.exec(`return document.querySelector('.text-view .section.level-0 .body')?.textContent ?? ''`)) ?? ''));
  check('and the path names it', (await lastCrumb(app)) === 'First part', String(await lastCrumb(app)));

  // --- Renamed in the path ---
  const rename = async (name, key) => {
    await app.click(await app.exec(`return ${app.path}?.querySelector('[data-crumb-last]')`));
    await app.waitFor('[data-crumb-rename]', 3000);
    await sleep(150);
    await app.keys(['Control', 'a']);
    await app.keys(name);
    await app.press(key);
    await app.waitGone('[data-crumb-rename]', 3000);
    await sleep(500);
  };
  await rename('Not this', 'Escape');
  check('Escape in the name in the path leaves it as it was', (await lastCrumb(app)) === 'First part', String(await lastCrumb(app)));
  await rename('The first part', 'Enter');
  check('Enter keeps the new name', (await lastCrumb(app)) === 'The first part', String(await lastCrumb(app)));
  await app.screenshot('blank-page-5-renamed-element');

  // The document's own name, at its top, is the name in the list.
  await app.click(await app.exec(`return ${app.path}?.querySelector('[data-crumb="project"]')`));
  await app.waitUntil(`return !!${app.path}?.querySelector('[data-crumb="project"][data-crumb-last]')`, 5000, 'the top in view');
  await sleep(400);
  check('at the top of the document, there is no name over the text either', !(await app.exists('.text-view .section.level-0 .heading')));
  await rename('A page renamed', 'Enter');
  if (!(await app.exists('[data-projects-pane]'))) await app.click('[data-projects-button]');
  const listed = await app.waitUntil(
    `return Array.from(document.querySelectorAll('[data-projects-pane] .row.project .name')).some((n) => n.textContent.trim() === 'A page renamed')`,
    8000,
    'the document renamed in the list',
  ).then(() => true, () => false);
  check('the document renamed in the path is renamed in the list', listed && (await lastCrumb(app)) === 'A page renamed', String(await lastCrumb(app)));
  await app.screenshot('blank-page-6-renamed-document');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.log(String(error.stack ?? error));
  await app.screenshot('blank-page-failed').catch(() => {});
  check('the script ran to its end', false);
} finally {
  await app.close();
}

console.log(`\n${checks.filter((c) => c.ok).length} of ${checks.length} checks passed`);
process.exit(checks.every((c) => c.ok) ? 0 : 1);
