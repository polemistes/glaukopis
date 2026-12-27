// The bar of a side on one line: in a wide window everything
// stands in the bar but Print…, Print as a booklet… and Export…, which are in More at its end and
// still open the print dialog's pages and the dialog of the kinds of file.
// Narrowed step by step, the bar keeps its height: the least used go into
// More one group at a time, the marks of whitespace, spelling, Find, undo
// and redo, then the menus of kinds show their icon, then the outline's
// button, the highlighter, Insert, the marks and the menus of kinds; each is found in More in its
// turn, and the bar is cut nowhere. What stands in More acts in the text, as Insert › Note does. The
// outline is put away where the text would have no room beside it, and comes back. Find chosen from More
// opens the search. Wide again, everything is back in the bar. While the pages are
// shown the sign that counts the warnings comes and goes without moving anything. No errors in
// the page. Screenshots in e2e/output/bars-<n>-<what>.png.

import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const BAR = '[data-side-key] [data-bar]';

/** The bar as it stands: its level, its height and that of its row, whether its row fits, and the buttons in it. */
const barNow = (app) =>
  app.exec(
    `const bar = document.querySelector('${BAR}');
     const row = bar.querySelector('.clip > .row');
     const end = bar.querySelector('.row.end');
     const has = (s) => !!bar.querySelector(s);
     const shown = (b) => b.getBoundingClientRect().right <= bar.getBoundingClientRect().right + 1;
     return {
       level: Number(bar.dataset.barLevel),
       height: bar.offsetHeight,
       rowHeight: row.offsetHeight,
       fits: row.offsetWidth + end.offsetWidth <= bar.clientWidth + 1,
       widths: [...row.children].map((c) => c.className.split(' ')[0] + ' ' + c.offsetWidth).concat('end ' + end.offsetWidth, 'of ' + bar.clientWidth).join(', '),
       moreShown: shown(bar.querySelector('[data-bar-more]')),
       outline: has('[data-outline-button]'),
       undo: has('[data-undo]'),
       find: has('[data-bar-find]'),
       spelling: has('[data-spelling]'),
       breaks: has('[data-whitespace]'),
       more: has('[data-bar-more]'),
     };`,
  );

/** Opens More, and gives the labels of its rows; chooses one where told, else closes it. */
async function more(app, item) {
  await app.click(`${BAR} [data-bar-more]`);
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  await sleep(150);
  const rows = await app.exec(
    `return Array.from(document.querySelector('.menu').querySelectorAll('[role^="menuitem"]')).map((m) => m.querySelector('.label')?.textContent.trim() ?? m.textContent.trim())`,
  );
  if (item) await app.clickText('.menu [role^="menuitem"]', item);
  else {
    await app.press('Escape');
    await sleep(150);
  }
  return rows;
}

const resize = async (app, width) => {
  await app.cmd('POST', '/window/rect', { width, height: 900 });
  await sleep(900);
};

const app = await App.launch({ width: 1500, height: 900 });
try {
  await app.installErrorHook();
  await app.beginProject();
  await app.type('dialog input', 'A bar');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.keys('The bar stands on one line, whatever the width.');
  await sleep(600);

  // ---- wide ----
  const wide = await barNow(app);
  check(
    'wide, everything stands in the bar, at level 0',
    wide.level === 0 && wide.outline && wide.undo && wide.find && wide.spelling && wide.breaks && wide.more && wide.fits,
    JSON.stringify(wide),
  );
  const wideRows = await more(app);
  check(
    'More holds Print…, Print as a booklet… and Export… alone',
    JSON.stringify(wideRows) === JSON.stringify(['Print…', 'Print as a booklet…', 'Export…']),
    JSON.stringify(wideRows),
  );
  await app.screenshot('bars-1-wide');

  await more(app, 'Export…');
  const kinds = await app.waitFor('dialog .kinds', 10000).then(() => true, () => false);
  check('Export… in More opens the dialog of the kinds of file', kinds);
  if (kinds) {
    await app.clickText('dialog footer button', 'Cancel');
    await app.waitGone('dialog', 3000).catch(() => {});
  }

  // ---- narrowed step by step ----
  const EXPECTED = [
    ['Breaks and whitespace', 1],
    ['Spelling', 2],
    ['Find', 3],
    ['Undo', 4],
    ['Outline', 6],
    ['Highlight', 7],
    ['Insert', 8],
    ['Marks', 9],
    ['Paragraph kind', 10],
    ['Words kind', 10],
  ];
  const seen = new Map();
  let deepest = 0;
  let level = 0;
  let steady = true;
  let moreShown = true;
  let whole = true;
  // The outline, shown while there is room, is put away in between.
  await app.click(`${BAR} [data-outline-button]`);
  await app.waitFor('.outline', 3000);
  const outlines = [];
  for (let width = 1400; width >= 480; width -= 40) {
    await resize(app, width);
    const now = await barNow(app);
    outlines.push(await app.exec(`const o = document.querySelector('.outline'); return [document.querySelector('.pane-body').clientWidth, !!o];`));
    if (!now.fits) whole = false;
    if (now.height !== wide.height) steady = false;
    if (now.level < level) steady = false;
    if (!now.moreShown) moreShown = false;
    level = now.level;
    if (!seen.has(now.level)) seen.set(now.level, { width, rows: await more(app), now });
    deepest = Math.max(deepest, now.level);
  }
  check('narrowed, the bar keeps its height and folds deeper, never back, as the window narrows', steady, [...seen.keys()].join(' '));
  check('in the narrowest window nothing of it is cut, and all it has no room for is in More', whole && deepest > 6, `level ${deepest}`);
  check(
    'the outline is put away where the text has no room beside it, and not before',
    outlines.some(([, shown]) => shown) && outlines.some(([, shown]) => !shown) && outlines.every(([wide, shown]) => shown === wide >= 400),
    outlines.map(([wide, shown]) => `${wide}${shown ? '' : ' away'}`).join(', '),
  );
  check('More stays in sight at every width, the end of the bar whole', moreShown);
  for (const [label, at] of EXPECTED) {
    const first = [...seen.entries()].find(([l]) => l >= at);
    const before = [...seen.entries()].filter(([l]) => l < at);
    check(
      `${label} goes into More at its level, not before`,
      (first ? first[1].rows.some((r) => r.startsWith(label)) : at > deepest) && before.every(([, s]) => !s.rows.some((r) => r.startsWith(label))),
      first ? `${first[0]} at ${first[1].width}: ${first[1].rows.join(' | ')}` : 'it has room for it at the narrowest',
    );
  }
  check(
    'folded so deep, the menus of kinds show their icon, not the kind',
    await app.exec(`return document.querySelector('${BAR} .tools').classList.contains('narrow')`),
  );
  await app.screenshot('bars-2-narrow');

  // A note, from Insert in More: it goes in where the cursor was.
  await app.click('.text-view .section .body');
  await sleep(200);
  await more(app, 'Insert');
  await app.waitFor('.menu ~ .menu', 3000);
  await app.clickText('.menu ~ .menu [role^="menuitem"]', 'Note');
  check('Insert in More puts a note in the text', await app.waitFor('.note-panel', 5000).then(() => true, () => false));
  await app.screenshot('bars-2b-a-note-from-more');
  await app.press('Escape');
  await sleep(300);

  // Find, from More.
  await app.click('.text-view .section .body');
  await sleep(200);
  await more(app, 'Find');
  check('Find chosen from More opens the search', await app.waitFor('.search-bar input', 3000).then(() => true, () => false));
  await app.press('Escape');
  await sleep(300);

  // ---- wide again ----
  await resize(app, 1500);
  await sleep(600);
  const again = await barNow(app);
  check(
    'wide again, everything is back in the bar',
    again.level === 0 && again.outline && again.undo && again.find && again.spelling && again.breaks,
    JSON.stringify(again),
  );
  check('and the outline is there again', await app.exists('.outline'));
  await app.click(`${BAR} [data-outline-button]`);
  await app.waitGone('.outline', 3000);
  await app.screenshot('bars-3-wide-again');

  // ---- on the pages the sign that counts the warnings has a place of its own ----
  await app.view('pages');
  await app.waitFor('.pages-view canvas[data-drawn]', 20000);
  const signed = (font) => app.exec(`window.__glaukopisPages.design(arguments[0])`, { 'styles/text/font': font });
  const placed = async () => {
    const left = await app.exec(
      `return Object.fromEntries(['levels', 'add', 'keep', 'panel'].map((of) => [of, Math.round(document.querySelector('[data-pages-' + of + ']')?.getBoundingClientRect().left ?? 0)]));`,
    );
    return { sign: await app.exists('[data-pages-trouble]'), at: JSON.stringify({ ...left, level: (await barNow(app)).level }) };
  };
  for (const width of [1500, 760]) {
    await resize(app, width);
    const none = await placed();
    await signed('No Such Font');
    await app.waitFor('[data-pages-trouble]', 20000);
    await sleep(300);
    const one = await placed();
    await app.screenshot(`bars-4-sign-${width}`);
    await signed(null);
    await app.waitGone('[data-pages-trouble]', 20000);
    await sleep(300);
    const gone = await placed();
    await app.screenshot(`bars-5-no-sign-${width}`);
    check(
      `${width} wide, nothing in the row is moved as the sign that counts the warnings comes and goes`,
      !none.sign && one.sign && !gone.sign && one.at === none.at && gone.at === none.at,
      `${none.at} ${one.at} ${gone.at}`,
    );
  }
  check(
    'in the narrow side all of the row is seen, since the switch that keeps the page breaks is in More',
    (await barNow(app)).fits && (await more(app)).includes('Keep page breaks') && !(await app.exists('[data-pages-keep]')),
    JSON.stringify(await barNow(app)),
  );

  // ---- and in the narrowest window ----
  await resize(app, 480);
  const least = await barNow(app);
  const rows = await more(app);
  check(
    'at the narrowest, Levels, Add, and Actions and settings are in More, and nothing is cut',
    least.fits && ['Levels', 'Add', 'Actions and settings'].every((one) => rows.includes(one)),
    `${JSON.stringify(least)} ${rows.join(' | ')}`,
  );
  await more(app, 'Actions and settings');
  check('and are reached there', await app.waitFor('[data-panel-of]', 5000).then(() => true, () => false));
  await app.screenshot('bars-6-pages-narrowest');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('bars-failure').catch(() => {});
  check('ran to the end', false, String(error?.message ?? error));
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
