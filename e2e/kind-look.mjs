// How a kind looks, said in one place (step 28b of the typesetting): a kind of
// one's own is made from the kind menu, and Look in its dialog opens everything
// that can be said of it on the pages, of the kind itself and of the whole
// document, before any paragraph is of it; it is given italics and bold there.
// A paragraph then given the kind is italic and bold in the text, on the pages
// and in a Word file. And the look of a quotation is said from the submenu Look
// of the kinds, in a document that has none, and the paragraph made one has it.
//
//     node e2e/kind-look.mjs
import { execFileSync } from 'node:child_process';
import { copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { drawn, remade, shownOnPages, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1440, height: 900 });
const P = '[data-everything]';
/** The panel as it is read: what it is of, its path, and where what is said holds. */
const panel = () =>
  app.exec(`
    const at = document.querySelector('${P}'); if (!at) return null;
    return {
      is: at.dataset.everything, name: at.querySelector('[data-taken-name]')?.textContent.trim(),
      path: [...at.querySelectorAll('[data-step]')].map((e) => e.textContent.trim()),
      holds: at.querySelector('[data-holds] span')?.textContent ?? at.querySelector('[data-holds]')?.textContent.trim() ?? null,
      rows: [...at.querySelectorAll('[data-setting]')].map((row) => row.dataset.setting),
      marked: document.querySelectorAll('.pages-view [data-marked]').length,
    };`);
/** Says a setting of the panel: a box is pressed, a field is given the value. Where something is of what it is said of, the pages are made anew. */
const say = (id, value, anew = true) =>
  (anew ? (does) => remade(app, does) : async (does) => (await does(), await sleep(600)))(() =>
    app.exec(
      `const f = document.querySelector('${P} [data-setting="${id}"]').querySelector('input, select');
       if (f.type === 'checkbox') { f.click(); return; }
       f.focus(); f.value = arguments[0];
       f.dispatchEvent(new Event('input', { bubbles: true }));
       f.dispatchEvent(new Event('change', { bubbles: true }));
       f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));`,
      value,
    ),
  );
const openGroup = async (group) => {
  if (!(await app.exec(`return document.querySelector('${P} [data-group-head="${group}"]')?.ariaExpanded === 'true'`)))
    await app.click(`${P} [data-group-head="${group}"]`);
  await sleep(150);
};
/** The paragraphs of the text, without the widgets of the bracket and the numbers. */
const paragraphsJs = `Array.from(document.querySelectorAll('.text-view .body .prose > p')).map((p) => {
     const c = p.cloneNode(true);
     c.querySelectorAll('.run-line, .line-number, .line-margin').forEach((w) => w.remove());
     return { p, words: c.textContent.trim() };
   })`;
const cursorAtEnd = async (words) => {
  await app.exec(
    `const p = ${paragraphsJs}.find((e) => e.words.includes(arguments[0]))?.p;
     if (!p) throw new Error('no paragraph holding ' + arguments[0]);
     p.closest('[contenteditable]')?.focus();
     const s = getSelection(); s.selectAllChildren(p); s.collapseToEnd();`,
    words,
  );
  await sleep(200);
};
/** How a paragraph of the text is set on screen. */
const onScreen = (words) =>
  app.exec(
    `const p = ${paragraphsJs}.find((e) => e.words.includes(arguments[0]))?.p;
     if (!p) return null;
     const s = getComputedStyle(p);
     return { kind: p.getAttribute('data-kind'), style: s.fontStyle, weight: Number(s.fontWeight) };`,
    words,
  );
/** Chooses an item of the menu that is open by its words, in a submenu where one is named. */
const menuItem = async (...path) => {
  for (const words of path) {
    await app.waitFor('.menu [role="menuitem"]');
    const done = await app.exec(
      `const item = Array.from(document.querySelectorAll('.menu [role="menuitem"]'))
         .filter((i) => i.offsetParent !== null)
         .reverse()
         .find((i) => (i.querySelector('.label > .truncate') ?? i).textContent.replace(/\\s+/g, ' ').trim() === arguments[0]);
       if (!item) return false;
       item.click();
       return true;`,
      words,
    );
    if (!done) throw new Error('no ' + words + ' in the menu');
    await sleep(250);
  }
};
/** The styles of a Word file, by their names, each with whether it is italic and bold. */
const wordStyles = (path) => {
  const xml = execFileSync('unzip', ['-p', path, 'word/styles.xml'], { encoding: 'utf8' });
  return Object.fromEntries(
    [...xml.matchAll(/<w:style\b[^>]*>([\s\S]*?)<\/w:style>/g)].flatMap(([, inner]) => {
      const name = /<w:name w:val="([^"]+)"/.exec(inner)?.[1];
      const run = /<w:rPr>([\s\S]*?)<\/w:rPr>/.exec(inner)?.[1] ?? '';
      return name ? [[name, { italic: /<w:i\s*\/>|<w:i w:val="(true|1|on)"/.test(run), bold: /<w:b\s*\/>|<w:b w:val="(true|1|on)"/.test(run) }]] : [];
    }),
  );
};

try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Letters from the island');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section .body', 8000);
  await sleep(400);
  await app.click('.text-view .section .body');
  await app.waitFor('.text-view .section .body .prose[contenteditable="true"]');
  await sleep(200);
  await app.keys('The sea was calm that morning, and the boats went out.');
  await app.press('Enter');
  await app.keys('Dear reader, I write to you from the island.');
  await app.press('Enter');
  await app.keys('The harbour is said to be the oldest on the coast.');
  await sleep(400);

  // ---- a kind made, and its look said before anything is of it ----
  await cursorAtEnd('Dear reader');
  await app.click('.pane-bar [data-paragraph-kind]');
  await menuItem('More…', 'Make a kind…');
  await app.waitForText('dialog[open]', 'A kind of your own', 3000);
  check(
    'the dialog of a kind has its name, what it is based on and Look, and no rows of how it looks',
    await app.exec(
      `const d = document.querySelector('dialog[open]');
       return d.querySelectorAll('select').length === 1 && !!d.querySelector('[data-kind-look]') && !d.querySelector('.settings .row + .row, h4');`,
    ),
  );
  await app.exec(`const i = document.querySelector('dialog[open] input'); i.focus(); i.select();`);
  await app.keys('Letter');
  await sleep(150);
  await app.click('dialog[open] [data-kind-look]');
  await app.waitGone('dialog[open]', 3000);
  await until('the panel of the kind', async () => (await panel())?.name === 'Letter', 30000);
  await drawn(app);
  await sleep(500);
  const ofKind = await panel();
  await app.screenshot('kind-look-1-panel.png');
  check('Look opens everything about the kind, by its name', ofKind?.name === 'Letter', JSON.stringify(ofKind));
  check('its path is the document, and then the kind, named at the head', ofKind?.path.length === 1 && ofKind.is === 'kind', ofKind?.path.join(' › '));
  check('nothing is marked on the pages', ofKind?.marked === 0, String(ofKind?.marked));
  check('its settings are those of a paragraph', ['font', 'size', 'align'].every((id) => ofKind?.rows.includes(id)), ofKind?.rows.join(' '));
  await openGroup('letters');
  await say('italic', true, false);
  await say('weight', '700', false);
  await app.screenshot('kind-look-2-said.png');
  check(
    'what is said is said in the panel, though nothing on the pages is of the kind',
    await app.exec(`return ['italic', 'weight'].every((id) => !!document.querySelector('${P} [data-setting="' + id + '"]')?.dataset.said)`),
  );
  check(
    'what is said is said of the whole document, everywhere like this',
    /everywhere/i.test((await panel())?.holds ?? ''),
    String((await panel())?.holds),
  );
  await app.click(`${P} [data-everything-close]`);
  await sleep(300);

  // ---- a paragraph given the kind has it in the text, on the pages and in Word ----
  await app.view('text');
  await app.waitFor('.text-view .section .body .prose[contenteditable="true"]', 8000);
  await sleep(300);
  const before = await onScreen('Dear reader');
  check('nothing was given the kind by Look', !before?.kind || before.kind === 'text', JSON.stringify(before));
  await cursorAtEnd('Dear reader');
  await app.click('.pane-bar [data-paragraph-kind]');
  await menuItem('More…', 'Letter');
  await sleep(800);
  const dear = await onScreen('Dear reader');
  check('the paragraph is of the kind', !!dear?.kind && !/^[a-z]+$/.test(dear.kind), JSON.stringify(dear));
  check('it is italic and bold in the text', dear?.style === 'italic' && dear.weight >= 600, JSON.stringify(dear));
  const plain = await onScreen('The sea was calm');
  check('a paragraph of the text is not', plain?.style === 'normal' && plain.weight < 600, JSON.stringify(plain));
  await app.screenshot('kind-look-3-text.png');
  const things = await shownOnPages(app);
  const onPage = things.find((thing) => thing.words.startsWith('Dear reader'));
  check('it is italic and bold on the pages', onPage?.look.italic === true && onPage.look.weight === 700, JSON.stringify(onPage?.look));
  const word = await app.exportAs('docx');
  copyFileSync(word.path, join(root, 'e2e/output/kind-look.docx'));
  const styles = wordStyles(word.path);
  check('its style in a Word file is italic and bold', styles.Letter?.italic && styles.Letter?.bold, JSON.stringify(styles.Letter));

  // ---- a quotation's look said in a document that has none ----
  await cursorAtEnd('The harbour');
  await app.click('.pane-bar [data-paragraph-kind]');
  await menuItem('More…', 'Look', 'Quotation');
  await until('the panel of the quotation', async () => (await panel())?.name === 'Quotation', 30000);
  await drawn(app);
  await sleep(400);
  check('Look of the kinds opens everything about a quotation, though nothing is one', (await panel())?.name === 'Quotation');
  await openGroup('letters');
  await say('weight', '700', false);
  await app.click(`${P} [data-everything-close]`);
  await sleep(300);
  await app.view('text');
  await app.waitFor('.text-view .section .body .prose[contenteditable="true"]', 8000);
  await cursorAtEnd('The harbour');
  await app.click('.pane-bar [data-paragraph-kind]');
  await menuItem('More…', 'Quotation');
  await sleep(800);
  const quote = await onScreen('The harbour');
  check('the paragraph made a quotation is bold in the text', quote?.kind === 'quote' && quote.weight >= 600, JSON.stringify(quote));
  const quoted = (await shownOnPages(app)).find((thing) => thing.words.startsWith('The harbour'));
  check('and on the pages', quoted?.look.weight === 700, JSON.stringify(quoted?.look));
  await app.screenshot('kind-look-4-quotation.png');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('kind-look-failure.png').catch(() => {});
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
