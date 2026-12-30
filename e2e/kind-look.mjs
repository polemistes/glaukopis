// How a kind looks, said in one place: a kind of one's own is made from the
// kind menu, and Look in its dialog opens everything that can be said of it on
// the pages, of the kind itself and of the whole document; it is given italics
// and bold there. The paragraph that the cursor was in is given the kind, and
// is italic and bold in the text, on the pages and in a Word file. And the look
// of a quotation is said from the submenu Look of the kinds, in a document that
// has none, and the paragraph made one has it. What stands about the words of a kind is said there too, and is drawn about a
// paragraph, a point of a list and a stretch of words of which some are bold, in the text and on the pages; the kind of one's
// own is made the ordinary paragraph; and a kind that is said not to be printed is on no page.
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

const app = await App.launch({ width: 1440, height: 900, panel: true });
/** The panel as it is read: what it is of, its path, and where what is said holds. */
const panel = () => app.panel.whole();
/** Says a setting of the panel: a box is pressed, a field is given the value. Where something is of what it is said of, the pages are made anew. */
const say = (id, value, anew = true) =>
  (anew ? (does) => remade(app, does) : async (does) => (await does(), await sleep(600)))(() =>
    app.panel.say(id, value),
  );
/** The paragraphs of the text, without the widgets of the numbers. */
const paragraphsJs = `Array.from(document.querySelectorAll('.text-view .body .prose > p')).map((p) => {
     const c = p.cloneNode(true);
     c.querySelectorAll('.line-number, .line-margin').forEach((w) => w.remove());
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
    await app.waitFor('.menu [role^="menuitem"]');
    const done = await app.exec(
      `const item = Array.from(document.querySelectorAll('.menu [role^="menuitem"]'))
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

  // ---- a kind made, and its look said ----
  await cursorAtEnd('Dear reader');
  await app.click('.pane-bar [data-paragraph-kind]');
  await menuItem('Make a kind…');
  await app.waitForText('dialog[open]', 'A kind of your own', 3000);
  check(
    'the dialog of a kind has its name, what it is based on, what one begins with, its key, its four ticks and Look, and no rows of how it looks',
    await app.exec(
      `const d = document.querySelector('dialog[open]');
       const ticks = Array.from(d.querySelectorAll('[data-kind-said]')).map((one) => one.dataset.kindSaid + ':' + one.querySelector('input').checked).join(' ');
       return ['begins', 'key'].every((of) => d.querySelector('[data-kind-' + of + ']')) && ticks === 'printed:true asWritten:false menu:true wordsMenu:false' && !!d.querySelector('[data-kind-look]') && !d.querySelector('.settings .row + .row, h4');`,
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
  const marked = await app.exec(`return document.querySelectorAll('.pages-view [data-marked]').length`);
  await app.screenshot('kind-look-1-panel.png');
  check('Look shows the kind in the panel, by its name', ofKind?.name === 'Letter', JSON.stringify(ofKind));
  check('its path is the document, and then the kind, named at the head', ofKind?.path.length === 1 && ofKind.is === 'kind', ofKind?.path.join(' › '));
  check('nothing is marked on the pages', marked === 0, String(marked));
  check('its settings are those of a paragraph', ['font', 'size', 'align'].every((id) => ofKind?.rows.some((one) => one.id === id)), ofKind?.rows.map((one) => one.id).join(' '));
  await app.panel.group('letters');
  await say('italic', true, false);
  await say('weight', '700', false);
  await app.screenshot('kind-look-2-said.png');
  const said = await panel();
  check(
    'what is said is said in the panel',
    ['italic', 'weight'].every((id) => said.rows.find((one) => one.id === id)?.said),
  );
  check(
    'what is said is said of every paragraph of the kind',
    /^every letter$/i.test((await panel())?.holds ?? ''),
    String((await panel())?.holds),
  );
  await app.press('Escape');
  await sleep(300);

  // ---- the paragraph that the cursor was in was given the kind, in the text, on the pages and in Word ----
  await app.view('text');
  await app.waitFor('.text-view .section .body .prose[contenteditable="true"]', 8000);
  await sleep(300);
  const dear = await onScreen('Dear reader');
  check('the paragraph is of the kind that was made by Look', !!dear?.kind && !/^[a-z]+$/.test(dear.kind), JSON.stringify(dear));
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

  // ---- a quotation's look said in a document that has the kind, and no text that is of it ----
  await cursorAtEnd('The harbour');
  await app.chooseKind('Quotation');
  await app.chooseKind('Text');
  await app.click('.pane-bar [data-paragraph-kind]');
  await menuItem('Look', 'Quotation');
  await until('the panel of the quotation', async () => (await panel())?.name === 'Quotation', 30000);
  await drawn(app);
  await sleep(400);
  check('Look of the kinds shows a quotation in the panel, though nothing is one', (await panel())?.name === 'Quotation');
  await app.panel.group('letters');
  await say('weight', '700', false);
  await app.press('Escape');
  await sleep(300);
  await app.view('text');
  await app.waitFor('.text-view .section .body .prose[contenteditable="true"]', 8000);
  await cursorAtEnd('The harbour');
  await app.chooseKind('Quotation');
  await sleep(500);
  const quote = await onScreen('The harbour');
  check('the paragraph made a quotation is bold in the text', quote?.kind === 'quote' && quote.weight >= 600, JSON.stringify(quote));
  const quoted = (await shownOnPages(app)).find((thing) => thing.words.startsWith('The harbour'));
  check('and on the pages', quoted?.look.weight === 700, JSON.stringify(quoted?.look));
  await app.screenshot('kind-look-4-quotation.png');

  // ---- what stands about the words of a kind ----
  /** Chooses a sign for what is taken in the panel, one that is offered. */
  const sign = async (id, one) => {
    await app.click(`[data-setting="${id}"] .face`);
    await app.waitFor('.offered [data-sign]');
    await app.exec(`document.querySelector('.offered [data-sign="' + arguments[0] + '"]').click()`, one);
    await sleep(500);
  };
  /** Shows the panel of a kind, by its name, from the submenu Look of the menu of paragraphs. */
  const lookOf = async (name) => {
    await app.click('.pane-bar [data-paragraph-kind]');
    await menuItem('Look', name);
    await until(`the panel of ${name}`, async () => (await panel())?.name === name, 30000);
    await drawn(app);
    await sleep(400);
  };
  const toText = async () => {
    await app.press('Escape');
    await sleep(300);
    await app.view('text');
    await app.waitFor('.text-view .section .body .prose[contenteditable="true"]', 8000);
    await sleep(300);
  };
  /** Selects some words of the text, the first that are so within what is named. */
  const select = async (within, words) => {
    await app.exec(
      `const walk = document.createTreeWalker(document.querySelector(arguments[0]), NodeFilter.SHOW_TEXT);
       let text = walk.nextNode();
       while (text && !text.data.includes(arguments[1])) text = walk.nextNode();
       const at = text.data.indexOf(arguments[1]);
       getSelection().setBaseAndExtent(text, at, text, at + arguments[1].length);`,
      within,
      words,
    );
    await sleep(200);
  };
  /** What the style sheet draws before the words of something and after them; and of a point of a list what stands in the line before them. */
  const about = (selector) =>
    app.exec(
      `return Array.from(document.querySelectorAll('.text-view .body .prose ' + arguments[0])).map((e) => {
         const s = getComputedStyle(e);
         const at = (side) => getComputedStyle(e, '::' + side).content;
         return { words: e.textContent, before: at('before'), after: at('after'), item: s.display === 'list-item' ? s.listStyleType : '' };
       });`,
      selector,
    );
  await cursorAtEnd('The harbour');
  await lookOf('Letter');
  await app.panel.group('signs');
  await sign('signBefore', '(');
  await sign('signAfter', ')');
  await app.panel.fold('signs');
  check('the panel says what stands about its words', (await app.exec(`return document.querySelector('[data-group-head="signs"]').textContent`)).includes('(…)'));
  await app.screenshot('kind-look-5-signs.png');
  await toText();
  await cursorAtEnd('The harbour');
  await app.press('Enter');
  await app.chooseKind('Text');
  await app.keys('They call the wall the old stones here.');
  await sleep(300);
  await select('.text-view .body .prose', 'the old stones');
  await app.chooseKind('Mention', { type: 'Journal article', words: true });
  await select('.text-view .body .prose .kind[data-kind="mention"]', 'old');
  await app.keys(['Control', 'b']);
  await sleep(500);
  await cursorAtEnd('They call');
  await app.press('Enter');
  await app.chooseKind('List');
  await app.keys('A point of a list');
  await sleep(500);
  const letter = (await about('> p')).find((one) => one.words.includes('Dear reader'));
  check('a paragraph of the kind stands between its signs in the text', letter?.before === '"("' && letter.after === '")"', JSON.stringify(letter));
  const mentions = await about('.kind[data-kind="mention"]');
  check(
    'words of a kind of which some are bold stand once in the quotation marks of the language',
    mentions.length === 1 && mentions[0].words === 'the old stones' && mentions[0].before.includes('“') && mentions[0].after.includes('”'),
    JSON.stringify(mentions),
  );
  const signed = (await shownOnPages(app)).map((one) => one.words.trim());
  check('and so they do on the pages', signed.some((words) => words.includes('“the old stones”')), JSON.stringify(signed));
  // What is told of a paragraph begins with its first letter, and so without the sign before that.
  check('as the paragraph does', signed.some((words) => /^Dear reader.*\)$/.test(words)), JSON.stringify(signed));
  await cursorAtEnd('A point of a list');
  await lookOf('List');
  await app.panel.group('signs');
  await sign('signBefore', '[');
  await sign('signAfter', ']');
  await toText();
  const point = (await about('> p[data-sign]'))[0];
  check('a point of a list has them after its bullet', point?.item.includes('[') && point.after === '"]"' && point.before.includes('•'), JSON.stringify(point));
  await app.screenshot('kind-look-6-signs-in-the-text.png');

  // ---- the ordinary paragraph, and a kind that is not printed ----
  await app.view('pages');
  await drawn(app);
  await app.press('Escape');
  await sleep(300);
  await app.panel.group('styles');
  const ordinary = await app.exec(
    `const s = document.querySelector('[data-row="ordinary"] select');
     return [s.value, ...Array.from(s.options).map((o) => o.textContent)];`,
  );
  check(
    'the ordinary paragraph is Text, among the kinds of paragraph that the document has',
    ordinary[0] === 'text' && ['Letter', 'Quotation'].every((name) => ordinary.includes(name)) && !['Mention', 'List'].some((name) => ordinary.includes(name)),
    ordinary.join(', '),
  );
  await app.exec(
    `const s = document.querySelector('[data-row="ordinary"] select');
     s.value = Array.from(s.options).find((o) => o.textContent === 'Letter').value;
     s.dispatchEvent(new Event('change', { bubbles: true }));`,
  );
  await sleep(600);
  await toText();
  await cursorAtEnd('A point of a list');
  await app.press('Enter');
  await app.press('Enter');
  await app.keys('An ordinary one');
  await sleep(400);
  const now = await onScreen('An ordinary one');
  check('Enter on an empty point makes a paragraph of the kind that is the ordinary one', now?.kind === dear.kind, JSON.stringify(now));
  await lookOf('Quotation');
  await app.panel.group('kind');
  await app.exec(`document.querySelector('[data-group="kind"] [data-kind-said="printed"] input').click()`);
  await sleep(600);
  await toText();
  const printed = (await shownOnPages(app)).map((one) => one.words);
  check(
    'a kind that is said not to be printed is on no page',
    printed.some((words) => words.includes('They call')) && !printed.some((words) => words.includes('The harbour')),
    JSON.stringify(printed),
  );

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
