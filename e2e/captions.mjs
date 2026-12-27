// Captions of images, tables and equations. A document is brought in with
// four images, a table and an equation; two of the images have words of
// their own, one of them with its number, *Figure 1:*, and so has the table.
// The words are paragraphs of the kind *Caption*, the numbers counts. In the
// text an image is given a caption in its panel, written in, and pointed to.
// On the pages the type says what captions begin with: *Caption* gives an
// image one and takes it away, *Add captions* gives one to all that have
// none, and a number to one that has words alone, each in one step of undo, and
// the text says the same.
//
//     node e2e/captions.mjs
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { broughtIn, click, clickInto, drawn, letGo, remade, scroller, takenNow, thingsOn, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(desk, 'Harbour.jpg'));
const words = 'the owl looked out over a sleeping city and nothing that stirred escaped its eyes'.split(' ');
const prose = (from) => Array.from({ length: 40 }, (_, n) => words[(from + n * 3) % words.length]).join(' ') + '.';
writeFileSync(
  join(desk, 'captions.md'),
  [
    '---',
    'title: The coast',
    '---',
    '',
    '# The harbour',
    '',
    `Openingwords of the text, ${prose(1)}`,
    '',
    '![Figure 1: Harbourwords at noon](Harbour.jpg)',
    '',
    `Betweenwords, ${prose(2)}`,
    '',
    '![](Harbour.jpg)',
    '',
    `Laterwords, ${prose(3)}`,
    '',
    '![](Harbour.jpg)',
    '',
    'Table: Table 1: Shipwords counted',
    '',
    '| Leader | Ships |',
    '|--------|-------|',
    '| Nestor | 90    |',
    '| Aias   | 12    |',
    '',
    '$$a^2 + b^2 = c^2$$',
    '',
    `Pointingwords begin here, ${prose(5)}`,
    '',
  ].join('\n'),
);

const app = await App.launch({ width: 1440, height: 900, panel: true });
const plain = (said) => said.replace(/[\u00a0\s]+/g, ' ').replace('¶', '').trim();
/** The captions of the text, those of tables with the others, in the order they stand in. */
const inText = async () =>
  (
    await app.exec(
      `return [...document.querySelectorAll('.text-view p:is([data-kind="caption"], [data-kind="table-caption"])')].map((p) => { const c = p.cloneNode(true); c.querySelectorAll('.run-line').forEach((e) => e.remove()); return c.textContent; })`,
    )
  ).map(plain);
/** What each caption of the text stands beside: an image or an equation before it, a table after it. */
const beside = () =>
  app.exec(
    `return [...document.querySelectorAll('.text-view p[data-kind="caption"]')].every((p) => /figure|equation/.test(p.previousElementSibling?.className ?? ''))
       && [...document.querySelectorAll('.text-view p[data-kind="table-caption"]')].every((p) => /tabular/.test(p.nextElementSibling?.className ?? ''))`,
  );
const pointersInText = async () =>
  (await app.exec(`return [...document.querySelectorAll('.text-view .crossref')].map((c) => c.textContent)`)).map(plain);
/** The captions of the pages, as they are printed there, and the paragraph that points. */
const onPages = async () => {
  const all = await app.execAsync(
    `const out = [];
     for (let n = 1; n <= window.__glaukopisPages.stamps().length; n++)
       for (const box of (await window.__glaukopisPages.map(n)).boxes) for (const thing of box.things) {
         const told = thing.lines ? await window.__glaukopisPages.told(thing) : null;
         if (told) out.push({ style: thing.style, words: told.printed ?? told.words ?? '', look: told.look ?? {} });
       }
     return out;`,
  );
  const captions = all.filter((t) => /^(table-)?caption(-|$)/.test(t.style));
  return {
    captions: captions.map((t) => plain(t.words)),
    /** How the first letter of each looks. */
    looks: captions.map((t) => t.look),
    pointing: plain(all.find((t) => t.words.startsWith('Pointingwords'))?.words ?? ''),
  };
};
/** Opens the panel of the n-th image of the text. */
const openPanel = async (n) => {
  const picture = () => app.exec(`return document.querySelectorAll('.text-view figure.figure .picture')[arguments[0]]`, n);
  await app.click(await picture());
  // The first press of a text that is not being written in begins writing in it, as a hand finds: press once more,
  // at the image as it is drawn then.
  try {
    await app.waitFor('.figure-panel [data-caption-switch]', 1500);
  } catch {
    await sleep(300);
    await app.click(await picture());
    await app.waitFor('.figure-panel [data-caption-switch]', 4000);
  }
};
/** Points from where the cursor is to what is found by some words. */
const pointTo = async (found) => {
  await app.keys(['Control', 'Alt', 'r']);
  await app.waitFor('.targets input', 3000);
  await sleep(250);
  await app.keys(found);
  await sleep(300);
  const rows = await app.exec(`return document.querySelectorAll('.targets [role="option"]').length`);
  await app.press('Enter');
  await app.waitGone('.targets');
  await sleep(200);
  return rows;
};
/** Takes the n-th image of the pages. */
const takeImage = async (n) => {
  const { page, x, y } = (await thingsOn(app)).filter((t) => t.kind === 'picture').map((t) => ({ page: t.page, x: t.x + t.width / 2, y: t.y + t.height / 2 }))[n];
  await app.exec(
    `const s = ${scroller}, p = s.querySelector('[data-page="' + arguments[0] + '"]').getBoundingClientRect();
     s.scrollTop += p.top + arguments[1] * p.width / window.__glaukopisPages.sizes()[arguments[0] - 1][0] - s.getBoundingClientRect().top - s.clientHeight / 2;`,
    page,
    y,
  );
  await sleep(500);
  await drawn(app);
  const at = await app.exec(
    `const p = document.querySelector('.pages-view [data-page="' + arguments[0] + '"]').getBoundingClientRect(), by = p.width / window.__glaukopisPages.sizes()[arguments[0] - 1][0];
     return { x: p.left + arguments[1] * by, y: p.top + arguments[2] * by };`,
    page,
    x,
    y,
  );
  // The box of the text first, and then the image in it.
  await clickInto(app, at, 'thing');
  await until('the image to be taken', async () => (await takenNow(app))?.name === 'Image');
};
const undo = async () => {
  await app.exec(`${scroller}.focus()`);
  await app.keys(['Control', 'z']);
};

try {
  await app.installErrorHook();
  await broughtIn(app, 'The coast', join(desk, 'captions.md'), { numbersOut: true });
  await app.view('text');
  await until('the images in the text', async () => (await app.count('.text-view figure.figure img[src^="blob:"]')) === 3, 20000);
  await sleep(800);
  let text = await inText();
  check('what is said of an image and a table is a paragraph, with a count for its number', text.join('|') === 'Figure 1: Harbourwords at noon|Table 1: Shipwords counted', text.join('|'));
  check('after the image, and before the table', await beside());

  // ---- given in the text ----
  await openPanel(1);
  await app.click('.figure-panel [data-caption-switch]');
  await sleep(300);
  await app.press('Escape');
  await app.waitGone('.figure-panel', 3000);
  text = await inText();
  check('an image is given a caption in its panel, empty where the type says nothing of captions', text.length === 3 && text[1] === '', text.join('|'));
  await app.click(await app.exec(`return document.querySelectorAll('.text-view p[data-kind="caption"]')[1]`));
  await app.keys('Shieldwords of bronze');
  await sleep(300);
  text = await inText();
  check('and it is written in as any paragraph', text[1] === 'Shieldwords of bronze', text.join('|'));

  // ---- pointed to ----
  await app.click(await app.exec(`return [...document.querySelectorAll('.text-view .ProseMirror.body p')].find((p) => p.textContent.startsWith('Pointingwords'))`));
  await app.keys(['Control', 'End']);
  await app.keys(' See ');
  const listed = await pointTo('Harbourwords');
  check('an image called by a count is listed once', listed === 1, `${listed}`);
  await app.keys(' and ');
  await pointTo('Shipwords');
  await app.keys('.');
  await sleep(1200);
  let pointed = await pointersInText();
  check('the words point by the count in the caption', pointed.join('|') === 'Figure 1|Table 1', pointed.join('|'));
  await app.screenshot('captions-1-text');

  // ---- on the pages, of a type that says what captions begin with ----
  check('the document is an article', await app.chooseWhat('Journal article'));
  await app.view('pages');
  await drawn(app);
  await sleep(800);
  let pages = await onPages();
  check('the pages have the captions of the text', pages.captions.join('|') === 'Figure 1: Harbourwords at noon|Shieldwords of bronze|Table 1: Shipwords counted', pages.captions.join('|'));
  check('and the words that point', /See Figure 1 and Table 1\./.test(pages.pointing), pages.pointing);

  await takeImage(2);
  await remade(app, () => app.panel.do('caption'));
  pages = await onPages();
  check('an image is given one that begins as the type says', pages.captions[2] === 'Figure 2.', pages.captions.join('|'));
  check('and stays taken', (await takenNow(app))?.name === 'Image');
  check('what it begins with is semibold, as the type says of that', pages.looks[2].weight === 600 && pages.looks[1].weight === 400, JSON.stringify(pages.looks.map((look) => look.weight)));
  await app.screenshot('captions-2-one-given');
  await remade(app, () => app.panel.do('caption'));
  pages = await onPages();
  check('and it is taken away again', pages.captions.length === 3, pages.captions.join('|'));
  await remade(app, undo);
  check('which is undone in one step', (await onPages()).captions[2] === 'Figure 2.');
  await remade(app, undo);

  // ---- Add captions ----
  await letGo(app);
  await remade(app, () => app.panel.do('captions'));
  pages = await onPages();
  check(
    'Add captions gives one to all that has none, a number to one that has words alone, and leaves the others',
    pages.captions.join('|') === 'Figure 1: Harbourwords at noon|Figure 2. Shieldwords of bronze|Figure 3.|Table 1: Shipwords counted|(1)',
    pages.captions.join('|'),
  );
  check('after which there is nothing to add', (await app.panel.can('captions')) === false);
  await wordAt(app, 'Harbourwords');
  await app.screenshot('captions-3-all');
  await app.view('text');
  await sleep(1200);
  text = await inText();
  check('the text says the same', text.join('|') === pages.captions.join('|'), text.join('|'));
  check('each beside its own', await beside());
  const numbers = await app.exec(
    `return [...document.querySelectorAll('.text-view .doc-field[data-field="count"], .text-view .crossref')].map((e) => {
       const n = e.querySelector('.counted'); const drawn = (of) => getComputedStyle(n, of).content.replaceAll('"', '');
       return n ? drawn('::before') + n.textContent + drawn('::after') : e.textContent; })`,
  );
  check('where one writes each number is in brackets, which are no part of the text', numbers.length > 5 && numbers.every((one) => /^\[\d+\]$/.test(one)), numbers.join(' '));
  await app.screenshot('captions-4-text');
  await app.view('pages');
  await drawn(app);
  await remade(app, undo);
  check('all undone in one step', (await onPages()).captions.length === 3);

  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('captions-failure').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
