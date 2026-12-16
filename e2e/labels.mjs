// Labels of images, tables and formulas (typesetting anew, step 27c). A
// document is brought in with five images, a table and an equation, none of
// which has a label. In the text one image is given the label Figure, one a
// label of the writer's own, Map, written in its panel, and another Figure;
// the table Table, in the menu of a cell; and the equation its number. Words
// point to them. The text and the pages show the same labels and numbers,
// each label counted by itself. On the pages an image that has none is taken,
// and All images given the label Figure; that one alone is then said to have
// none. The text follows, and so do the words that point.
//
//     node e2e/labels.mjs
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { bar, broughtIn, click, drawn, remade, says, scroller, thingsOn, until, wordAt } from './on-pages.mjs';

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
  join(desk, 'labels.md'),
  [
    '---',
    'title: The coast',
    '---',
    '',
    '# The harbour',
    '',
    `Openingwords of the text, ${prose(1)}`,
    '',
    '![Harbourwords at noon](Harbour.jpg)',
    '',
    '![Shieldwords of bronze](Harbour.jpg)',
    '',
    '![Coastwords drawn by hand](Harbour.jpg)',
    '',
    '![Vasewords painted](Harbour.jpg)',
    '',
    '![Islandwords far away](Harbour.jpg)',
    '',
    'Table: Shipwords counted',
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

const app = await App.launch({ width: 1440, height: 900 });
/** What stands before what is said of each image, and of each table, in the text. */
const inText = (what) =>
  app.exec(
    `return [...document.querySelectorAll('.text-view figure.' + arguments[0] + ' figcaption')].map((f) => (f.dataset.label || '').replace(/\\u00a0/g, ' ').trim().replace(/\\.$/, ''))`,
    what,
  );
const pointersInText = () =>
  app.exec(`return [...document.querySelectorAll('.text-view .crossref')].map((c) => c.textContent.replace(/\\u00a0/g, ' '))`);
/** The words of the captions on the pages, and of the paragraph that points. */
const onPages = async () => {
  const things = await thingsOn(app);
  return {
    captions: things.filter((t) => t.kind === 'caption').map((t) => t.words),
    pointing: things.find((t) => t.words.startsWith('Pointingwords'))?.words ?? '',
    equation: things.filter((t) => t.kind === 'formula').length,
  };
};
/** The label a caption on the pages begins with: `Figure 1` of `Figure 1. Shieldwords of bronze`; nothing of one that has none. */
const labelOf = (caption, words) => {
  const at = caption.indexOf(words);
  return at < 0 ? null : caption.slice(0, at).trim().replace(/\.$/, '');
};
const CAPTIONS = ['Harbourwords', 'Shieldwords', 'Coastwords', 'Vasewords', 'Islandwords'];
/** The labels on the pages, in the order of the images, and of the table. */
const labelsOnPages = (captions) => [...CAPTIONS, 'Shipwords'].map((w) => labelOf(captions.find((c) => c.includes(w)) ?? '', w));

/** Gives the n-th image of the text a label in its panel; one of the writer's own is written. */
const labelImage = async (n, value, written) => {
  const picture = () => app.exec(`return document.querySelectorAll('.text-view figure.figure .picture')[arguments[0]]`, n);
  await app.click(await picture());
  // The first press of a text that is not being written in begins writing in it, as a hand finds: press once more,
  // at the picture as it is drawn then.
  try {
    await app.waitFor('.figure-panel #figure-label', 1500);
  } catch {
    await sleep(300);
    await app.click(await picture());
    await app.waitFor('.figure-panel #figure-label', 4000);
  }
  await sleep(200);
  const options = await app.exec(`return [...document.querySelectorAll('.figure-panel #figure-label option')].map((o) => o.textContent.trim())`);
  await app.exec(
    `const s = document.querySelector('.figure-panel #figure-label'); s.value = [...s.options].find((o) => o.textContent.trim() === arguments[0]).value; s.dispatchEvent(new Event('change', { bubbles: true }));`,
    value,
  );
  if (written) {
    await app.waitFor('.figure-panel [data-label-written]', 3000);
    await sleep(200);
    await app.keys(written);
    await app.press('Enter');
  }
  await sleep(300);
  await app.press('Escape');
  await app.waitGone('.figure-panel', 3000);
  await sleep(200);
  return options;
};
/** Points from the end of the last paragraph to what is found by some words. */
const pointTo = async (found) => {
  await app.keys(['Control', 'Alt', 'r']);
  await app.waitFor('.targets input', 3000);
  await sleep(250);
  await app.keys(found);
  await sleep(300);
  await app.press('Enter');
  await app.waitGone('.targets');
  await sleep(200);
};

try {
  await app.installErrorHook();
  await broughtIn(app, 'The coast', join(desk, 'labels.md'));
  await app.view('text');
  await until('the images in the text', async () => (await app.count('.text-view figure.figure img[src^="blob:"]')) === 5, 20000);
  await sleep(800);
  check('brought in, no image and no table has a label', (await inText('figure')).every((l) => l === '') && (await inText('tabular')).every((l) => l === ''), [...(await inText('figure')), ...(await inText('tabular'))].join('|'));

  // ---- labels given in the text ----
  const offered = await labelImage(1, 'Figure');
  check('an image is given a label in its panel: none, Figure, Table, or a new one', offered.join(' | ') === 'No label | Figure | Table | New label…', offered.join(' | '));
  await labelImage(2, 'New label…', 'Map');
  const again = await labelImage(3, 'Figure');
  check('a label of one’s own is then in the list for the rest of the document', again.includes('Map'), again.join(' | '));
  await app.rightClick('.text-view figure.tabular td');
  await app.waitFor('.menu');
  await sleep(150);
  await app.clickText('.menu [role="menuitem"], .menu [role="menuitemcheckbox"], .menu button', 'Table');
  await sleep(300);
  await app.click('.text-view .equation');
  await app.waitFor('.formula-panel select.counted', 3000);
  await app.exec(`const s = document.querySelector('.formula-panel select.counted'); s.value = 'equation'; s.dispatchEvent(new Event('change', { bubbles: true }));`);
  await app.exec(`document.querySelector('.formula-panel textarea').focus()`);
  await app.press('Enter');
  await app.waitGone('.formula-panel');
  await until('the number of the equation', () => app.exec(`return document.querySelector('.text-view .equation').dataset.number === '(1)'`));

  // ---- words that point ----
  const last = await app.exec(`return [...document.querySelectorAll('.text-view .ProseMirror.body p')].find((p) => p.textContent.startsWith('Pointingwords'))`);
  await app.click(last);
  await app.keys(['Control', 'End']);
  await app.keys(' See ');
  await pointTo('Vasewords');
  await app.keys(', ');
  await pointTo('Coastwords');
  await app.keys(', ');
  await pointTo('Shipwords');
  await app.keys(' and ');
  await pointTo('c^2');
  await app.keys('.');
  await sleep(1200);

  const figures = await inText('figure');
  check('each label is counted by itself: Figure 1, Map 1, Figure 2 among images without', figures.join('|') === '|Figure 1|Map 1|Figure 2|', figures.join('|'));
  check('the table is Table 1', (await inText('tabular')).join('|') === 'Table 1', (await inText('tabular')).join('|'));
  const pointed = await pointersInText();
  check('the words point to them by their labels', pointed.join('|') === 'Figure 2|Map 1|Table 1|(1)', pointed.join('|'));
  await app.screenshot('labels-1-text');

  let pages = await (async () => {
    await app.view('pages');
    await drawn(app);
    return onPages();
  })();
  // What stands before a caption is drawn by the engine and is no word of the writer's: it is read in the PDF of the pages.
  const printedLabels = async () =>
    labelsOnPages(execFileSync('pdftotext', [(await app.exportAs('pdf')).path, '-'], { encoding: 'utf8' }).split('\n')).join('|');
  let labels = await printedLabels();
  check('on the pages the same labels and numbers', labels === '|Figure 1|Map 1|Figure 2||Table 1', labels);
  check('and the same words that point', /See Figure 2, Map 1, Table 1 and \(1\)\./.test(pages.pointing), pages.pointing);
  await wordAt(app, 'Coastwords');
  await app.screenshot('labels-2-pages');

  // ---- All images, on the pages ----
  /** Where the picture over a caption stands in the window, on the page that has it in view. */
  const pictureOver = async (start) => {
    await wordAt(app, start);
    return app.execAsync(
      `const s = ${scroller};
       const sizes = window.__glaukopisPages.sizes();
       for (let n = 1; n <= sizes.length; n++) {
         const [at] = await window.__glaukopisPages.word(n, arguments[0]);
         if (!at) continue;
         const map = await window.__glaukopisPages.map(n);
         const over = map.boxes.flatMap((b) => b.things).filter((t) => t.kind === 'picture' && t.y + t.height <= at.y + 2);
         const picture = over.sort((a, b) => b.y + b.height - (a.y + a.height))[0];
         const page = s.querySelector('[data-page="' + n + '"]').getBoundingClientRect();
         const scale = page.width / sizes[n - 1][0];
         return { x: Math.round(page.left + (picture.x + picture.width / 2) * scale), y: Math.round(page.top + (picture.y + picture.height / 2) * scale) };
       }
       return null;`,
      start,
    );
  };
  const takeLabel = async (start) => {
    const at = await pictureOver(start);
    await click(app, at);
    await until('the image to be taken', async () => (await bar(app))?.facts.some((f) => f.startsWith('Label')));
    if ((await bar(app)).on !== 'label') await app.click('[data-taken-bar] [data-dial="label"]');
    await sleep(200);
    return bar(app);
  };
  const choose = (label) =>
    remade(app, () =>
      app.exec(
        `const s = document.querySelector('[data-taken-bar] [data-dial="label"] select'); s.value = [...s.options].find((o) => o.textContent.trim() === arguments[0]).value; s.dispatchEvent(new Event('change', { bubbles: true }));`,
        label,
      ),
    );
  const hold = async (name) => {
    await app.click('[data-taken-bar] [data-holds]');
    await app.waitFor('.menu [role^="menuitem"]');
    const all = await app.exec(`return [...document.querySelectorAll('.menu [role^="menuitem"]')].map((i) => i.textContent.trim())`);
    await app.clickText('.menu [role^="menuitem"]', name);
    await sleep(300);
    return all;
  };

  let b = await takeLabel('Harbourwords');
  check('an image taken on the pages has its label in the bar', b?.on === 'label' && b.value === '', says(b));
  const where = await hold('All images');
  check('which can hold for all images of the document', where.at(-1) === 'All images', where.join(' | '));
  await choose('Figure');
  await app.screenshot('labels-3-all-images');
  pages = await onPages();
  check(
    'said of all images, those that say none have the label Figure, counted among the others',
    (labels = await printedLabels()) === 'Figure 1|Figure 2|Map 1|Figure 3|Figure 4|Table 1',
    labels,
  );
  check('and the words that point follow', /See Figure 3, Map 1, Table 1 and \(1\)\./.test(pages.pointing), pages.pointing);

  // ---- one by itself without ----
  b = await takeLabel('Harbourwords');
  check('taken again, it has the label of all images', b?.value === 'figure' && b.holds === 'All images', says(b));
  await hold('Only here');
  await choose('No label');
  pages = await onPages();
  check(
    'one by itself can still have none',
    (labels = await printedLabels()) === '|Figure 1|Map 1|Figure 2|Figure 3|Table 1',
    labels,
  );
  await wordAt(app, 'Harbourwords');
  await app.screenshot('labels-4-one-without');

  // ---- the text says the same ----
  await app.view('text');
  await sleep(1500);
  const after = await inText('figure');
  check('the text shows the same labels and numbers', after.join('|') === '|Figure 1|Map 1|Figure 2|Figure 3', after.join('|'));
  check('and the same words that point', (await pointersInText()).join('|') === 'Figure 2|Map 1|Table 1|(1)', (await pointersInText()).join('|'));
  await app.click(await app.exec(`return document.querySelectorAll('.text-view figure.figure .picture')[4]`));
  await app.waitFor('.figure-panel #figure-label', 4000);
  await sleep(200);
  const head = await app.exec(`return document.querySelector('.figure-panel #figure-label').selectedOptions[0].textContent.trim()`);
  check('the panel of one that says none of its own says what all images have', head === 'As for all images: Figure', head);
  await app.screenshot('labels-5-panel');
  await app.press('Escape');

  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('labels-failure').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
