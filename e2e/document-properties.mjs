// Document properties where it is easy to find: its button at
// the end of the row over the text, before Document, opens the window for
// what is typeset of the side, from the text and from the diagram; of two
// sides, each button opens it for its own, and in narrow sides the button
// still stands whole within the row. In the menu of a document in the list
// at the left Document properties… stands after Rename: of a document that
// is not open it opens the document and the window, from the start screen
// too, and of one that is open the window alone, where the writer is, for
// the document whole. Of an element in the document it is called Properties,
// in the menu, on the button and over the window. No errors in the page. Screenshots in
// e2e/output/document-properties-<n>-<what>.png.

import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1360, height: 880 });
const LIST = '[data-projects-pane] .list';
const invoke = (cmd, args) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, cmd, args);
/** What the window is of, by the name its title shows where none is written; null where it is closed. */
const about = () =>
  app.exec(
    `const d = document.querySelector('dialog[open]');
     if (!d?.querySelector('.window nav')) return null;
     const title = d.querySelector('.details input');
     return title ? title.value || title.placeholder : '';`,
  );
/** What the open window is called, and what the button of the first side says. */
const called = () =>
  app.exec(
    `return [document.querySelector('dialog[open] h2')?.textContent.trim(), document.querySelector('[data-document-properties]')?.getAttribute('aria-label')]`,
  );
const opened = async () => {
  await app.waitFor('dialog[open] .window .details', 8000);
  await sleep(250);
  return about();
};
/** The button of side `n`, and how it stands in its row. */
const button = (n) => app.exec(`return document.querySelectorAll('.pane [data-bar]')[arguments[0]]?.querySelector('[data-document-properties]') ?? null`, n);
const standing = () =>
  app.exec(
    `return Array.from(document.querySelectorAll('.pane')).filter((p) => p.querySelector('[data-bar]')).map((p) => {
       const pane = p.getBoundingClientRect();
       const bar = p.querySelector('[data-bar]');
       const b = bar.querySelector('[data-document-properties]')?.getBoundingClientRect();
       const t = bar.querySelector('[data-document]').getBoundingClientRect();
       const more = bar.querySelector('[data-bar-more]').getBoundingClientRect();
       const views = bar.querySelector('.views').getBoundingClientRect();
       return { width: Math.round(pane.width), level: bar.dataset.barLevel, shown: !!b && b.width > 10,
         before: !!b && b.right <= t.left + 1, clear: !!b && b.left >= views.right, within: more.right <= pane.right + 0.5 };
     });`,
  );
const row = (name) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${LIST} .row.project')).find((r) => r.querySelector('.name')?.textContent.trim() === arguments[0]) ?? null`,
    name,
  );
const menuOf = async (name) => {
  await app.rightClick(await row(name));
  await app.waitFor('.menu');
  await sleep(200);
  return app.exec(`return Array.from(document.querySelectorAll('.menu [role^="menuitem"] .label')).map((l) => l.textContent.trim())`);
};

try {
  await app.installErrorHook();
  for (const name of ['Iliad', 'Odyssey', 'Notes']) await invoke('project_create', { name, id: null, folder: null });
  await app.exec('location.reload();');
  await app.waitFor(`${LIST} .row.project`, 10000);
  await app.installErrorHook();
  await sleep(400);

  // ---- from the list, on a document that is not open, with nothing open ----
  const items = await menuOf('Iliad');
  const at = items.findIndex((i) => i.startsWith('Rename'));
  check('Document properties… stands after Rename in the menu of a document', items[at + 1]?.startsWith('Document properties…'), items.join(' · '));
  await app.screenshot('document-properties-1-menu');
  await app.clickText('.menu [role^="menuitem"]', 'Document properties…');
  check('it opens the document and the window with it', (await opened()) === 'Iliad', String(await about()));
  check('the document is open under the window', await app.exists('.project .pane'));
  await app.closeAbout();

  // ---- the button, in the text and in the diagram ----
  await app.view('text');
  await app.newElementUnder();
  await app.keys('Book one');
  await app.press('Enter');
  await sleep(400);
  await app.press('Escape');
  await sleep(300);
  const label = await app.exec(`return document.querySelector('[data-document-properties]')?.getAttribute('aria-label')`);
  check('the button says what it opens', label === 'Document properties', String(label));
  let stands = await standing();
  check('it stands before Document', stands[0]?.shown && stands[0].before && stands[0].clear, JSON.stringify(stands));
  await app.hover(await button(0));
  await sleep(900);
  await app.screenshot('document-properties-2-text');
  await app.click(await button(0));
  check('from the text it opens the window', (await opened()) === 'Iliad', String(await about()));
  await app.closeAbout();
  await app.view('diagram');
  await sleep(300);
  await app.click(await button(0));
  check('and from the diagram', (await opened()) === 'Iliad', String(await about()));
  await app.screenshot('document-properties-3-diagram');
  await app.closeAbout();
  await app.view('text');

  // ---- an element in view: the button opens the document it is in, and it itself where it is typeset ----
  await app.openMap('Book one');
  await app.click(await button(0));
  check('within an element, it is of the document that is typeset', (await opened()) === 'Iliad', String(await about()));
  await app.closeAbout();
  await app.thisElement('Properties…');
  check('from the menu of the element it is of that', (await opened()) === 'Book one', String(await about()));
  check('and is called Properties, while the button is of the document', String(await called()) === 'Properties,Document properties', String(await called()));
  await app.screenshot('document-properties-5-element');
  await app.closeAbout();
  await app.typesetHere();
  await app.click(await button(0));
  check('where the element in view is typeset by itself, it is of that element', (await opened()) === 'Book one', String(await about()));
  check('and both are called Properties', String(await called()) === 'Properties,Properties', String(await called()));
  await app.closeAbout();
  const hash = await app.exec('return location.hash');

  // ---- from the list, on the document that is open: the window alone, of the document whole ----
  await menuOf('Iliad');
  await app.clickText('.menu [role^="menuitem"]', 'Document properties…');
  check('from the list it is of the document whole', (await opened()) === 'Iliad', String(await about()));
  await app.closeAbout();
  check('and what was in view is in view still', (await app.exec('return location.hash')) === hash, `${hash} → ${await app.exec('return location.hash')}`);

  // ---- another beside it, and the sides narrow ----
  await app.click('.top [data-side-by-side]');
  await app.waitFor('.menu');
  await sleep(200);
  await app.clickText('.menu [role^="menuitem"]', 'Another document…');
  await app.waitFor('dialog [data-beside-chooser] .row.project', 5000);
  await app.clickText('dialog [data-beside-chooser] .row.project', 'Odyssey');
  await app.waitUntil(`return document.querySelectorAll('.pane [data-bar]').length === 2`, 8000, 'two sides');
  await sleep(600);
  await app.click(await button(1));
  check('of two sides the button of the second opens it for its own', (await opened()) === 'Odyssey', String(await about()));
  await app.closeAbout();
  await app.documentPane();
  await sleep(800);
  stands = await standing();
  check(
    'in narrow sides it stands whole in the row, before Document',
    stands.length === 2 && stands.every((s) => s.shown && s.before && s.clear && s.within),
    JSON.stringify(stands),
  );
  await app.screenshot('document-properties-4-narrow');

  // ---- one open in the other side, and one that is not open while others are ----
  await app.click(await app.exec(`return document.querySelectorAll('.pane')[1].querySelector('[data-view="text"]')`));
  await sleep(300);
  await menuOf('Iliad');
  await app.clickText('.menu [role^="menuitem"]', 'Document properties…');
  check('of the document in the other side, the window is of it', (await opened()) === 'Iliad', String(await about()));
  check('and that side has the focus, so that what is pressed in the window opens there', await app.exec(`return document.querySelectorAll('.pane')[0].classList.contains('focused')`));
  await app.closeAbout();
  await menuOf('Notes');
  await app.clickText('.menu [role^="menuitem"]', 'Document properties…');
  check('one that is not open is opened with the window', (await opened()) === 'Notes', String(await about()));
  await app.closeAbout();

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('document-properties-failure').catch(() => {});
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
