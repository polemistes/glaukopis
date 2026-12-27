// The row over the window: no rail; the
// places of the window in the row at its top, the house and the list's button
// at its start, Help (where it is offered), the keys and the settings at its end, in that
// order, in every view: the start screen with the list shown (the start in
// the list's head) and hidden (the start in the row over it), a document with
// the list shown and hidden, the references and the files. Each place is lit
// where it should be and goes where it goes. The pane at the left has three
// lists, chosen by their names or by Ctrl+1, 2 and 4, and choosing one changes
// nothing else. The search through everything is no place of the row:
// Ctrl+Shift+F shows the list of documents with the cursor in its field, wherever one is. Screenshots of each view, and of a document with two sides in the
// light, the dark and the mellow theme.

import { App, helpOffered, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const invoke = (app, cmd, args) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, cmd, args);

/** The places of the row, in the order they stand from left to right: name, whether lit, whether disabled, and the part of the window they stand in. */
const places = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('[data-row-start] .place, [data-row-end] .place'))
       .map((p) => ({ el: p, left: p.getBoundingClientRect().left }))
       .sort((a, b) => a.left - b.left)
       .map(({ el }) => ({
         place: el.dataset.place,
         lit: el.classList.contains('current'),
         disabled: !!el.disabled,
         in: el.closest('[data-projects-pane]') ? 'list' : el.closest('.project > .top') ? 'project' : el.closest('[data-top-row]') ? 'row' : '?',
       }));`,
  );
/** The end of the row: with Help where Help is offered (it is not, for now: the harness reads the switch). */
const END = helpOffered ? ['help', 'keys', 'settings'] : ['keys', 'settings'];
const ORDER = ['start', 'list', ...END].join(' ');
const order = (shown) => shown.map((p) => p.place).join(' ');
const lit = (shown) => shown.filter((p) => p.lit).map((p) => p.place).join(' ');
const at = (shown, place) => shown.find((p) => p.place === place);
/** Whether the places stand in one line, as high as the row, at the top of the window. */
const inOneLine = (app) =>
  app.exec(
    `const ps = Array.from(document.querySelectorAll('[data-row-start] .place, [data-row-end] .place')).map((p) => p.getBoundingClientRect());
     const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar-h'));
     return ps.length === ${2 + END.length} && ps.every((r) => r.top >= 0 && r.bottom <= bar + 2 && Math.abs(r.top - ps[0].top) < 2);`,
  );
const noRail = (app) => app.exec(`return !document.querySelector('.rail, nav.rail')`);

const app = await App.launch({ width: 1360, height: 880 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  const homer = await invoke(app, 'project_create', { name: 'Homer', id: null, folder: null });
  await app.exec('location.reload();');
  await app.waitFor('[data-start]', 10000);
  await app.waitFor('[data-projects-pane] .row.project', 10000);
  await sleep(400);

  // ---- the start screen, the list shown: the start of the row in its head ----
  let shown = await places(app);
  check('no rail', await noRail(app));
  check('the places, in their order', order(shown) === ORDER, order(shown));
  check('in one line at the top of the window', await inOneLine(app));
  check(
    'on the start screen with the list shown, the start of the row is in the list\'s head, the end in the row over the start screen',
    ['start', 'list'].every((p) => at(shown, p)?.in === 'list') && END.every((p) => at(shown, p)?.in === 'row'),
    JSON.stringify(shown.map((p) => `${p.place}:${p.in}`)),
  );
  check('the house and the list\'s button are lit', lit(shown) === 'start list', lit(shown));
  check(
    'the list\'s head has no word Documents and no ×, but its + and ⋯',
    await app.exec(`const h = document.querySelector('[data-projects-pane] header');
      return !h.querySelector('h2') && !!h.querySelector('[data-projects-new]') && !!h.querySelector('[data-projects-more]') && !Array.from(h.querySelectorAll('button')).some((b) => b.getAttribute('aria-label') === 'Close the list of documents');`),
  );
  check('the row over the start screen has a line under it', await app.exec(`const r = document.querySelector('[data-top-row]'); return !!r && parseFloat(getComputedStyle(r).borderBottomWidth) > 0`));
  await app.screenshot('window-row-1-start');

  // ---- the start screen, the list hidden: the start of the row in the row over it ----
  await app.click('[data-projects-button]');
  await app.waitGone('[data-projects-pane]', 3000);
  await sleep(300);
  shown = await places(app);
  check(
    'the list hidden, the whole row stands over the start screen, the list\'s button no longer lit',
    order(shown) === ORDER && shown.every((p) => p.in === 'row') && lit(shown) === 'start' && !at(shown, 'list').disabled,
    JSON.stringify(shown),
  );
  await app.screenshot('window-row-2-start-no-list');
  await app.click('[data-projects-button]');
  await app.waitFor('[data-projects-pane]', 3000);
  await sleep(300);
  check('and its button shows it again', await app.exists('[data-projects-pane] header [data-row-start]'));

  // ---- a document, the list shown ----
  await app.openProject('Homer');
  await app.waitFor('.top [data-path]', 10000);
  await sleep(400);
  shown = await places(app);
  check(
    'in a document with the list shown, the start of the row is in the list\'s head, the end at the right of the document\'s top row',
    order(shown) === ORDER && ['start', 'list'].every((p) => at(shown, p).in === 'list') && END.every((p) => at(shown, p).in === 'project'),
    JSON.stringify(shown.map((p) => `${p.place}:${p.in}`)),
  );
  check('the list\'s button is lit, and the house not', lit(shown) === 'list', lit(shown));
  check('in one line at the top of the window', await inOneLine(app));
  check(
    'the list\'s head and the document\'s top row are as high, their lines meeting',
    await app.exec(`const h = document.querySelector('[data-projects-pane] header').getBoundingClientRect(), t = document.querySelector('.project > .top').getBoundingClientRect();
      return Math.abs(h.bottom - t.bottom) < 1 && Math.abs(h.top - t.top) < 1;`),
  );
  check(
    'the end of the row stands at the right end of the window',
    await app.exec(`const e = document.querySelector('.project > .top [data-row-end]').getBoundingClientRect(); return Math.abs(window.innerWidth - e.right) < 2;`),
  );
  check('Split view stands in the cell, before the ×', await app.exists('.top .cell .close [data-side-by-side] + [data-close-side]'));
  check(
    'the × is called Close view',
    (await app.exec(`return document.querySelector('.top .cell [data-close-side]')?.getAttribute('aria-label')`)) === 'Close view',
    await app.exec(`return document.querySelector('.top .cell [data-close-side]')?.getAttribute('aria-label')`),
  );
  await app.screenshot('window-row-3-project');

  // ---- a document, the list hidden ----
  await app.keys(['Control', 'Shift', 'l']);
  await app.waitGone('[data-projects-pane]', 3000);
  await sleep(400);
  shown = await places(app);
  check(
    'in a document with the list hidden, the whole row is the document\'s top row, the list\'s button no longer lit',
    order(shown) === ORDER && shown.every((p) => p.in === 'project') && lit(shown) === '',
    JSON.stringify(shown),
  );
  const leftEdge = await app.exec(`const s = document.querySelector('.project > .top [data-row-start]').getBoundingClientRect(), p = document.querySelector('.pane').getBoundingClientRect(), c = document.querySelector('.top .cell').getBoundingClientRect(), e = document.querySelector('.project > .top [data-row-end]').getBoundingClientRect();
    // With no pane at the right, the end of the row stands over the side's end, and the cell gives way to it.
    return { start: Math.round(s.left), pane: Math.round(p.left), cellLeft: Math.round(c.left - s.right), cellRight: Math.round(Math.abs(c.right - Math.min(p.right, e.left))) };`);
  check(
    'the start of the row at the left edge of the window, the cell after it and ending where the end of the row begins',
    leftEdge.start < 2 && leftEdge.pane < 2 && Math.abs(leftEdge.cellLeft) < 3 && leftEdge.cellRight < 4,
    JSON.stringify(leftEdge),
  );
  await app.screenshot('window-row-4-project-no-list');

  // Two sides, in the three themes, the list hidden.
  await app.click('.top [data-side-by-side]');
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  await sleep(150);
  await app.clickText('.menu [role^="menuitem"]', 'This element, as diagram and text');
  await app.waitUntil(`return document.querySelectorAll('.pane').length === 2`, 5000, 'two sides');
  await sleep(500);
  check('two sides: Split view on the join of the cells', (await app.exists('.top .join [data-side-by-side]')) && !(await app.exists('.top .cell [data-side-by-side]')));
  for (const theme of ['light', 'dark', 'mellow']) {
    await app.setTheme(theme);
    await sleep(300);
    await app.screenshot(`window-row-5-two-sides-no-list-${theme}`);
  }
  await app.setTheme('light');
  await app.keys(['Control', 'Shift', 'l']);
  await app.waitFor('[data-projects-pane]', 3000);
  await sleep(400);
  for (const theme of ['light', 'dark', 'mellow']) {
    await app.setTheme(theme);
    await sleep(300);
    await app.screenshot(`window-row-6-two-sides-${theme}`);
  }
  await app.setTheme('light');

  // ---- the keys and the settings, lit while they are open ----
  await app.click('[data-place="keys"]');
  await app.waitForText('dialog[open] h2', 'Keyboard shortcuts', 3000);
  check('the keyboard opens the keys, and is lit while they are shown', await app.exists('[data-place="keys"].current'));
  await app.press('Escape');
  await app.waitGone('dialog[open]', 3000);
  await app.click('[data-place="settings"]');
  await app.waitForText('dialog[open] header h2', 'Settings', 3000);
  check('the gear opens the settings, and is lit while they are open', await app.exists('[data-place="settings"].current'));
  await app.press('Escape');
  await app.waitGone('dialog[open]', 3000);
  await sleep(200);

  // ---- the three lists, by their names and their keys: the document stays in view ----
  const names = () => app.exec(`return Array.from(document.querySelectorAll('[data-list-names] [role="radio"]')).map((b) => b.getAttribute('aria-label') + (b.getAttribute('aria-checked') === 'true' ? '*' : '')).join(' ')`);
  const place = await app.exec('return location.hash');
  check('the pane has the names of three lists, the documents shown', (await names()) === 'Documents* References Files', await names());
  await app.list('References');
  check('the collections in the place of the documents', (await names()) === 'Documents References* Files' && (await app.exists('[data-collections]')) && !(await app.exists('[data-projects-new]')), await names());
  check('and the document as it was', (await app.exec('return location.hash')) === place && (await app.exists('.project')));
  await app.screenshot('window-row-7-references-listed');
  await app.keys(['Control', '4']);
  await sleep(400);
  check('Ctrl+4 shows the files, the first row with the focus', (await names()) === 'Documents References Files*' && (await app.exec(`return document.activeElement?.closest('[data-file-folders]') && document.activeElement.classList.contains('all')`)), await names());
  await app.keys(['Control', 'Shift', 'l']);
  await app.waitGone('[data-projects-pane]', 3000);
  await app.keys(['Control', '1']);
  await app.waitFor('[data-projects-pane]', 3000);
  await sleep(600);
  check('Ctrl+1 shows the documents, and the pane where it was hidden, the document in view with the focus', (await names()) === 'Documents* References Files' && (await app.exec(`return !!document.activeElement?.closest('.row.project[data-current]')`)), await names());
  check('nothing else is changed', (await app.exec('return location.hash')) === place);

  // ---- the references ----
  await app.keys(['Control', '2']);
  await sleep(300);
  await app.press('Enter');
  await app.waitFor('.library', 8000);
  await sleep(400);
  shown = await places(app);
  check('a row pressed opens it', (await app.exec('return location.hash')) === '#/library' && (await app.exists('[data-collections] .item.all.selected')), await app.exec('return location.hash'));
  check(
    'the references stand at the left of the document, which stays, the list\'s button lit',
    order(shown) === ORDER && ['start', 'list'].every((p) => at(shown, p).in === 'list') && !at(shown, 'list').disabled && lit(shown) === 'list',
    JSON.stringify(shown),
  );
  check('in one line at the top of the window', await inOneLine(app));
  await app.screenshot('window-row-7-library');

  // ---- the files ----
  await app.list('Files');
  await app.clickText('[data-file-folders] .item.all', 'All files');
  await app.waitFor('.files-view', 8000);
  await sleep(400);
  shown = await places(app);
  check('over the files the same row', order(shown) === ORDER && lit(shown) === 'list', JSON.stringify(shown));
  await app.screenshot('window-row-8-files');

  // ---- the house goes to the start screen, and from there back to what was in view ----
  const inView = await app.exec('return location.hash');
  await app.click('[data-place="start"]');
  await app.waitFor('[data-start]', 8000);
  await sleep(300);
  check('the house goes to the start screen, and is lit there', lit(await places(app)) === 'start list' && (await app.exec('return location.hash')) === '#/', await app.exec('return location.hash'));
  await app.click('[data-place="start"]');
  await app.waitFor('.files-view', 8000);
  await sleep(300);
  check('and from there back to what was in view', (await app.exec('return location.hash')) === inView, await app.exec('return location.hash'));
  check('no rail anywhere', await noRail(app));

  // ---- the search is the field of the list of documents ----
  await app.go('#/library');
  await app.waitFor('.library', 8000);
  await sleep(300);
  check('no search among the places', !(await app.exists('[data-place="search"]')));
  await app.keys(['Control', 'Shift', 'f']);
  await app.waitFor('[data-projects-pane] input[data-list-field="texts"]', 8000);
  await sleep(400);
  check(
    'Ctrl+Shift+F shows the list of documents, the cursor in its field, and the references stay',
    (await app.exec('return location.hash')) === '#/library' && (await app.exists('.library')) &&
      (await app.exec(`return document.activeElement === document.querySelector('[data-projects-pane] input[data-list-field]')`)),
    await app.exec('return location.hash'),
  );
  await app.screenshot('window-row-9-search');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('window-row-failure').catch(() => {});
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
