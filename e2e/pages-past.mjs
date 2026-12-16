// Things beside each other that are higher than a page, and what stands past
// the page (typesetting anew, step 28b). A table of many rows is put beside a
// picture in the text: on the pages the two are set under each other, the
// table over as many pages as it needs and the picture after it, nothing
// stands past the foot of a page, and nothing is told of it. Then the tables
// are turned on their side in the design: a table whose head and first row
// are higher than the page is wide stands past the side of its page, and that
// is told, by a sign at it on the page with its words, and before the
// document is exported as a PDF or printed, a line that leads to it.
// Screenshots in e2e/output/pages-past-<what>.png.
//
//     node e2e/pages-past.mjs

import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, drawn, remade, scroller, thingsOn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-pages-past-'));
writeFileSync(
  join(desk, 'Owl.svg'),
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#f4efe6"/><circle cx="300" cy="200" r="150" fill="#2e4a7a"/></svg>',
);
const words = (count, seed) => {
  const all = ['owl', 'shore', 'a', 'lantern', 'of', 'the', 'evening', 'where', 'tide', 'comes', 'in', 'slowly'];
  return Array.from({ length: count }, (_, n) => all[(seed * 7 + n * 5) % all.length]).join(' ');
};
const rows = Array.from({ length: 60 }, (_, r) => `| ${1890 + r} | ${words(1 + (r % 5), r)} | ${(r * 37) % 100} | ${(r * 11) % 9} |`);
const high = `${words(2500, 3)}.`;
writeFileSync(
  join(desk, 'sea.md'),
  '---\ntitle: The Sea\n---\n\n# The tides\n\nBefore the table stands a line.\n\n' +
    `| Year | Where it was | Owls | Nests |\n| --- | --- | --- | --- |\n${rows.join('\n')}\n\n` +
    '![Beside the table](Owl.svg)\n\nAfter them the text goes on.\n\n' +
    // Its head is too high: the head is never parted from the first row, where a row of the body is divided between turned pages.
    `# The long one\n\nA table with a long head.\n\n| Place | ${high} |\n| --- | --- |\n| Harbourend | much |\n| Shoreline | little |\n\nThe end.\n`,
);

// GTK names its file printer by the locale: the application runs with LC_ALL=C, as in print.mjs.
const app = await App.launch({ width: 1440, height: 900, env: { LC_ALL: 'C' } });
const pagesHook = (call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const told = () => app.execAsync(`return await window.__glaukopisTold.told()`);
/** The lines of what is said before printing or exporting, in the dialog that is open, once there are. */
const shortShown = (where = 'dialog[open]') =>
  until(
    'what is not printed whole to be said',
    () => app.exec(`const l = [...document.querySelectorAll(arguments[0] + ' [data-short] li')].map((li) => li.textContent.trim()); return l.length ? l : null;`, where),
    30000,
  );
const chooseKind = (kind) =>
  app.exec(
    `const k = document.querySelector('dialog .kinds input[value="' + arguments[0] + '"]'); k.checked = true; k.dispatchEvent(new Event('change', { bubbles: true }));`,
    kind,
  );
const closed = () => app.waitGone('dialog[open]', 8000);
/** The pages as a selector says them; `scroller` is the element, as a script reads it. */
const PAGES = '.pages-view .scroller';
/** Brings a page into view: only those near the view are drawn, so the pages are gone through until it is. */
const toPage = async (n) => {
  for (let turn = 0; turn < 60; turn++) {
    const there = await app.exec(
      `const s = ${scroller}; const p = s.querySelector('[data-page="' + arguments[0] + '"]');
       if (p) { p.scrollIntoView({ block: 'start' }); return true; }
       s.scrollTop += s.clientHeight * 0.8; return false;`,
      n,
    );
    if (there) return;
    await sleep(150);
  }
  throw new Error('page ' + n + ' never came into view');
};
const marked = () => until('it to be marked on its page', () => app.exec(`return !!document.querySelector('.pages-view [data-lit]')`), 10000).then(() => true, () => false);

try {
  await app.installErrorHook();
  await broughtIn(app, 'The Sea', join(desk, 'sea.md'));
  // Brought in, the document shows its pages: the picture is put beside the table in its text.
  await app.view('text');
  await app.waitFor('.text-view figure .picture', 15000);

  // ---- the picture is put beside the table in the text ----
  // It stands under the long table, out of view.
  await app.exec(`document.querySelector('.text-view figure .picture').scrollIntoView({ block: 'center' })`);
  await sleep(600);
  // The first press makes the text one that is written in; the second opens what is said of the picture.
  await app.click('.text-view figure .picture');
  await sleep(400);
  await app.exec(
    `document.querySelector('.text-view figure .picture').dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 }))`,
  );
  await app.waitFor('.figure-panel', 5000);
  await sleep(300);
  await app.clickText('.figure-panel button', 'Put it beside the one before it');
  await until('the table and the picture in a row', async () => (await app.count('.text-view .row-of')) === 1, 5000);
  await app.press('Escape');
  await sleep(300);
  check('the table and the picture stand beside each other in the text', (await app.count('.text-view .row-of')) === 1);
  await app.screenshot('pages-past-1-text');

  // ---- on the pages they are set under each other ----
  await app.view('pages');
  await drawn(app);
  await sleep(500);
  const sizes = await pagesHook('sizes()');
  let things = await thingsOn(app);
  const tides = things.find((thing) => thing.words.startsWith('The tides'))?.place.element;
  const hung = things.filter((thing) => (thing.kind === 'table' || thing.kind === 'picture') && thing.place.element === tides);
  const past = hung.filter((thing) => thing.y + thing.height > sizes[thing.page - 1][1] + 0.5);
  check('nothing of them stands past the foot of a page', hung.length > 2 && past.length === 0, JSON.stringify(past.map(({ kind, page, y, height }) => ({ kind, page, y, height }))));
  const tablePages = [...new Set(hung.filter((thing) => thing.kind === 'table').map((thing) => thing.page))];
  check('the table goes on over the pages it needs', tablePages.length >= 2, tablePages.join(', '));
  const picture = hung.find((thing) => thing.kind === 'picture');
  check('the picture stands after the table', !!picture && picture.page >= Math.max(...tablePages), JSON.stringify({ picture: picture?.page, tablePages }));
  const cells = things.filter((thing) => thing.place.element === tides && thing.place.steps.some((step) => step.cell)).map((thing) => thing.words).join(' ');
  check('every row of it is printed', ['1890', '1920', '1949'].every((year) => cells.includes(year)));
  // The long table of the next part is too high for its page whichever way it stands: only these two are asked about.
  const ofTides = (await told()).filter((one) => one.kind === 'past' && one.place?.element === tides);
  check('nothing is told of them', ofTides.length === 0, JSON.stringify(ofTides));
  if (picture) {
    await toPage(picture.page);
    await drawn(app);
  }
  await app.screenshot('pages-past-2-under-each-other');

  // ---- the tables turned on their side: one is too high for it ----
  await remade(app, () => app.exec(`window.__glaukopisPages.design(arguments[0])`, { 'styles/table/sideways': true }), 60000);
  const turned = await until('a table turned past the side of its page to be told', async () => (await told()).find((one) => one.kind === 'past' && one.turned) ?? null, 30000).catch(() => null);
  check('a table turned on its side, too high for the page, is told', !!turned, JSON.stringify(await told()));
  const pastAll = (await told()).filter((one) => one.kind === 'past');
  check('it alone, and once', pastAll.length === 1, JSON.stringify(pastAll));
  things = await thingsOn(app);
  const longOne = things.find((thing) => thing.words.startsWith('The long one'))?.place.element;
  check('it is the table of The long one', !!turned && turned.place.element === longOne && turned.thing === 'table', JSON.stringify(turned));
  if (turned) {
    await toPage(turned.page);
    await drawn(app);
    await sleep(500);
    const mark = await until('its sign on the page', () => app.exec(`return !!document.querySelector('${PAGES} [data-told-mark="past"]')`), 10000).catch(() => false);
    check('a sign stands at it on its page', mark);
    if (mark) {
      await app.exec(`document.querySelector('${PAGES} [data-told-mark="past"]').click()`);
      const said = await until('its words', () => app.exec(`return document.querySelector('[data-told-words="past"]')?.textContent.replace(/\\s+/g, ' ').trim() ?? null`), 5000).catch(() => null);
      check(
        'pressed, it says what it is',
        !!said && said.includes('The head and the first row of this table, turned on its side, are higher than the page is wide, and stand past its side.'),
        said ?? '',
      );
    }
    await app.screenshot('pages-past-3-told');
  }
  const label = turned ? (await pagesHook('labels()'))[turned.page - 1] || String(turned.page) : '?';
  const expected = `Page ${label}: a table turned on its side in “The long one” stands past the side of the page.`;

  // ---- said before a PDF is exported ----
  await app.keys(['Control', 'e']);
  await app.waitFor('dialog .kinds', 10000);
  await chooseKind('pdf');
  let said = await shortShown().catch(() => []);
  check('with PDF chosen, it is said before the file is written', said.includes(expected), said.join(' | '));
  await app.screenshot('pages-past-4-export');
  await app.clickText('dialog footer button', 'Cancel');
  await closed();

  // ---- and before it is printed, the line leading to it ----
  const notPrinted = join(desk, 'not-printed.pdf');
  await app.exec(`window.__glaukopisPrint.toFile(arguments[0]); return true;`, notPrinted);
  said = await shortShown('dialog[open] [data-short-asked]').catch(() => []);
  check('printing says it first', said.includes(expected), said.join(' | '));
  await app.screenshot('pages-past-5-print');
  if (said.includes(expected)) {
    await app.clickText('dialog [data-short] button', expected);
    await closed();
    check('its line leads to it on its page', await marked());
    await sleep(1500);
    check('and nothing is printed', !existsSync(notPrinted));
  }

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('pages-past-failure').catch(() => {});
  checks.push({ name: 'ran to the end', ok: false });
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
