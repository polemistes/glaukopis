// The bar of a side on one line (record 0171): in a wide window everything
// stands in the bar but Print…, Print as a booklet… and Export…, which are in More at its end and
// still open the print dialog's pages and the dialog of the kinds of file.
// Narrowed step by step, the bar keeps its height: the least used go into
// More one group at a time, the marks of whitespace, spelling, Find, undo
// and redo, then the menus of kinds show their icon, then the outline's
// button; each is found in More in its turn. Narrower still, the bar is cut
// before its end, and Document and More stay in sight. Find chosen from More
// opens the search. Wide again, everything is back in the bar. No errors in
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
  await app.waitFor('.menu [role="menuitem"]', 3000);
  await sleep(150);
  const rows = await app.exec(
    `return Array.from(document.querySelector('.menu').querySelectorAll('[role="menuitem"]')).map((m) => m.querySelector('.label')?.textContent.trim() ?? m.textContent.trim())`,
  );
  if (item) await app.clickText('.menu [role="menuitem"]', item);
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
  ];
  const seen = new Map();
  let deepest = 0;
  let level = 0;
  let steady = true;
  let moreShown = true;
  for (let width = 1400; width >= 420; width -= 60) {
    await resize(app, width);
    const now = await barNow(app);
    if (now.height !== wide.height) steady = false;
    if (now.level < level) steady = false;
    if (!now.moreShown) moreShown = false;
    level = now.level;
    if (!seen.has(now.level)) seen.set(now.level, { width, rows: await more(app), now });
    deepest = Math.max(deepest, now.level);
  }
  check('narrowed, the bar keeps its height and folds deeper, never back, as the window narrows', steady, [...seen.keys()].join(' '));
  check('it comes to fold everything it can', deepest === 6, String(deepest));
  check('More stays in sight at every width, the end of the bar whole', moreShown);
  for (const [label, at] of EXPECTED) {
    const first = [...seen.entries()].find(([l]) => l >= at);
    const before = [...seen.entries()].filter(([l]) => l < at);
    check(
      `${label} goes into More at its level, not before`,
      !!first && first[1].rows.some((r) => r.startsWith(label)) && before.every(([, s]) => !s.rows.some((r) => r.startsWith(label))),
      first ? `${first[0]} at ${first[1].width}: ${first[1].rows.join(' | ')}` : 'not reached',
    );
  }
  check(
    'folded so deep, the menus of kinds show their icon, not the kind',
    await app.exec(`return document.querySelector('${BAR} .tools').classList.contains('narrow')`),
  );
  await app.screenshot('bars-2-narrow');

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
  await app.screenshot('bars-3-wide-again');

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
