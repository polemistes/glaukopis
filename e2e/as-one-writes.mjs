// What one meets as one writes. An undo and a redo go to the place of what was
// undone, also where that is out of view or in another text: by the keys, by the
// buttons and from a panel, in the text, on the pages and in the diagram. Then
// how what is written stands: a citation, a formula and an inline number in the
// marks of the words about them, a caption in a preface, and the signs of lists,
// in the text as on the pages.
//
//     node e2e/as-one-writes.mjs
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { clickInto, drawn, letGo, remade, thingsOn, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-as-one-writes-'));
const words = 'the owl looked out over a sleeping city and nothing that stirred escaped its eyes'.split(' ');
const prose = (from) => Array.from({ length: 70 }, (_, n) => words[(from + n * 3) % words.length]).join(' ') + '.';
const chapter = (n, title, start) =>
  `** ${title}\n:PROPERTIES:\n:ID: chapter-${n}\n:END:\n\n${Array.from({ length: 9 }, (_, i) => `${i ? 'Then' : start} ${prose(n + i)}`).join('\n\n')}\n`;
const book = join(desk, 'nights');
mkdirSync(book);
writeFileSync(
  join(book, 'project.org'),
  `#+TITLE: Nights\n\n* Nights\n:PROPERTIES:\n:ID: project\n:END:\n\n${['First', 'Second', 'Third', 'Fourth'].map((name, n) => chapter(n + 1, `The ${name.toLowerCase()} night`, `${name}words`)).join('\n')}`,
);

// A preface with an image, and a chapter with another, words in marks and lists.
const signs = join(desk, 'signs');
mkdirSync(join(signs, 'pictures'), { recursive: true });
const image = 'a1'.repeat(32);
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(signs, 'pictures', `${image}.jpg`));
writeFileSync(join(signs, 'references.bib'), '@book{roland, title = {The Song of Roland}, year = {1978}, publisher = {Penn State}}\n');
const named = (id, is, title, body) => `** ${title}\n:PROPERTIES:\n:ID: ${id}\n:AS: ${is}\n:END:\n\n${body}\n`;
writeFileSync(
  join(signs, 'project.org'),
  `#+TITLE: Signs\n#+LANGUAGE: en-GB\n#+BIBLIOGRAPHY: references.bib\n\n* Signs\n:PROPERTIES:\n:ID: project\n:STYLE: apa\n:END:\n:PARAGRAPH_KINDS:\n- Steps :: id=own-steps based-on=numbered order=a0\n:END:\n\n${[
    named('before', 'preface', 'Preface', `Prefacewords.\n\n#+NAME: fig:one\n[[file:pictures/${image}.jpg]]`),
    named(
      'within',
      'chapter',
      'The signs',
      `Plainwords [cite:@roland], $x + 1$ and {#3:16}.\n\n/Slantwords [cite:@roland], $x + 1$ and {#3:16}./\n\n*Boldwords [cite:@roland], $x + 1$ and {#3:16}.*\n\n_Underwords [cite:@roland], $x + 1$ and {#3:16}._ and +strokewords [cite:@roland], $x + 1$ and {#3:16}.+\n\n#+NAME: fig:two\n[[file:pictures/${image}.jpg]]\n\nLastwords.`,
    ),
    named('alone', 'chapter', 'An image alone', `#+NAME: fig:three\n[[file:pictures/${image}.jpg]]`),
  ].join('\n')}`,
);

const app = await App.launch({ width: 1360, height: 860 });
try {
  await app.installErrorHook();
  await until('the hooks of the scripts', () => app.exec(`return !!window.__glaukopisOrg`), 30000);
  await app.exec(`void window.__glaukopisOrg.open(arguments[0])`, book);
  await until('the document opened', () => app.exec(`return document.querySelector('.project')?.textContent.includes('Nights')`), 30000);
  await sleep(1200);
  await app.view('text');
  await app.waitFor('.text-view [data-section="chapter-1"] .body');

  /** Puts the cursor at the beginning of the text of an element, brought into view first. */
  const into = async (section) => {
    await app.exec(`document.querySelector(arguments[0]).scrollIntoView({ block: 'start' })`, `[data-section="${section}"]`);
    await sleep(250);
    await app.click(await app.exec(`return document.querySelector(arguments[0])`, `[data-section="${section}"] .body p`));
    await app.waitFor(`[data-section="${section}"] .body .prose[contenteditable="true"]`);
    await until('the cursor there', async () => (await cursor())?.of === section, 4000);
    await sleep(300);
    await app.keys(['Control', 'Home']);
    await sleep(200);
  };
  /** Where the cursor is: in which element, the words before it in its line, whether it is seen, and whether the text has the keys. */
  const cursor = () =>
    app.exec(
      `const s = getSelection();
       const at = s.anchorNode && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement);
       const scroller = document.querySelector('.text-view');
       const p = at?.closest('p');
       if (!p) return null;
       const r = s.getRangeAt(0).getBoundingClientRect(), box = scroller.getBoundingClientRect(), b = r.height ? r : p.getBoundingClientRect();
       return { of: at.closest('[data-section]')?.dataset.section, text: p.textContent.slice(0, 24), selected: s.toString(), at: s.anchorOffset,
         seen: b.top >= box.top && b.bottom <= box.bottom, keys: !!document.activeElement?.closest('.ProseMirror') };`,
    );
  const undo = (key = 'z') => app.keys(['Control', key]).then(() => sleep(500));

  // ---- by the keys, in the text ----
  await into('chapter-1');
  await app.keys('Written. ');
  await sleep(900);
  await into('chapter-4');
  await undo();
  let at = await cursor();
  check('Ctrl+Z goes to what it takes back, in a text far from there', at?.of === 'chapter-1' && at.seen && at.keys && at.text.startsWith('Firstwords'), JSON.stringify(at));
  await app.screenshot('as-one-writes-1-undone');
  await into('chapter-4');
  await undo('y');
  at = await cursor();
  check('and so does Ctrl+Y', at?.of === 'chapter-1' && at.seen && at.text.startsWith('Written. First') && at.at === 9, JSON.stringify(at));

  // ---- a selection that was taken away is selected again ----
  await into('chapter-2');
  for (let i = 0; i < 11; i++) await app.keys(['Shift', 'ArrowRight']);
  await app.press('Delete');
  await sleep(700);
  await into('chapter-4');
  // By the button this time: the text keeps the keys.
  await app.click('[data-undo]');
  await sleep(500);
  at = await cursor();
  check('the button goes to words that come back, and they are selected', at?.of === 'chapter-2' && at.seen && at.keys && at.selected === 'Secondwords', JSON.stringify(at));

  // ---- an element ----
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(500);
  const node = (name) => app.findByText('.diagram .node', name);
  await app.click(await node('The third night'));
  await app.press('Delete');
  await sleep(600);
  await app.click(await node('The first night'));
  await undo();
  await app.waitFor('.diagram .node.selected', 3000);
  const chosen = await app.exec(`return [...document.querySelectorAll('.diagram .node.selected')].map((n) => n.textContent.trim())`);
  check('in the diagram an element that comes back is selected', chosen.length === 1 && chosen[0].includes('The third night'), chosen.join(' | '));

  // ---- on the pages ----
  await app.view('pages');
  await drawn(app);
  await clickInto(app, await wordAt(app, 'Firstwords'));
  await app.keys('zz');
  await sleep(1500);
  await clickInto(app, await wordAt(app, 'Fourthwords'));
  await sleep(500);
  const seenOn = () => app.exec(`return window.__glaukopisPages.cursor()`);
  const before = await seenOn();
  await undo();
  await sleep(1500);
  const after = await seenOn();
  check(
    'on the pages the cursor goes to what was undone in another text, and is seen',
    before?.at.element === 'chapter-4' && after?.at.element === 'chapter-1' && after.stand?.page < before.stand?.page,
    JSON.stringify([before?.at, before?.stand?.page, after?.at, after?.stand?.page]),
  );
  await app.screenshot('as-one-writes-2-on-the-pages');

  // ---- beside an image that is all a text has ----
  await app.exec(`void window.__glaukopisOrg.open(arguments[0])`, signs);
  await until('the second document opened', () => app.exec(`return [...document.querySelectorAll('.diagram .node')].some((n) => n.textContent.includes('An image alone'))`), 30000);
  await sleep(1200);
  await app.doubleClick(await node('An image alone'));
  await app.waitFor('.box .text .prose');
  await sleep(500);
  await app.click('.box [data-insert]');
  await app.clickText('.menu [role^="menuitem"]', 'Citation');
  await app.waitFor('.picker input');
  await app.keys('roland');
  await sleep(600);
  await app.press('Enter');
  await app.waitFor('.editor .locator input', 4000);
  await app.press('Enter');
  await app.waitGone('.editor');
  await sleep(300);
  await app.keys(' says so.');
  await sleep(400);
  const beside = await app.exec(`return [...document.querySelectorAll('.box .text .prose > *')].map((e) => (e.querySelector('.citation') ? 'cited ' : '') + (e.matches('p') ? e.textContent : e.tagName.toLowerCase()))`);
  check('a citation is put in after an image that is all a text has', beside.length === 2 && beside[0] === 'figure' && beside[1].startsWith('cited (') && beside[1].endsWith('says so.'), JSON.stringify(beside));
  await app.screenshot('as-one-writes-3-beside-an-image');
  await app.press('Escape');
  await app.waitGone('.box');

  // ---- how what is written stands ----
  check('it is a textbook', await app.chooseWhat('Textbook'));
  await app.view('text');
  await into('within');
  await app.keys(['Control', 'End']);
  await app.press('Enter');
  await app.exec(
    `const data = new DataTransfer(); data.setData('text/html', arguments[0]);
     document.activeElement.closest('.prose').dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));`,
    '<p>Listwords.</p>' + ['item', 'numbered', 'own-steps', 'todo'].map((kind) => ['One', 'Two'].flatMap((word) => [0, 1, 2].map((deep) => `<p data-kind="${kind}" data-indent="${deep}">${kind} ${word} ${deep}</p>`)).join('') + '<p>Betweenwords.</p>').join(''),
  );
  await sleep(800);
  /** The points of a kind in the text, each with what stands before it. */
  const signsInText = (kind) => app.exec(`return [...document.querySelectorAll('.text-view p[data-kind="' + arguments[0] + '"]')].map((p) => p.dataset.sign ?? (p.hasAttribute('data-box') ? 'box' : '')).join(' ')`, kind);
  const plain = [await signsInText('item'), await signsInText('numbered'), await signsInText('own-steps'), await signsInText('todo')];
  check(
    'the points of lists have the signs that the pages have, also those of a kind of one\'s own',
    plain.join(' | ') === '• – – • – – | 1. a. i. 2. a. i. | 1. a. i. 2. a. i. | box box box box box box',
    plain.join(' | '),
  );
  const looks = await app.exec(
    `const at = (word) => [...document.querySelectorAll('.text-view .body p')].find((p) => p.textContent.startsWith(word));
     const of = (word, what) => getComputedStyle(at(word).querySelector(what));
     return { slant: ['.citation', '.refmark'].map((w) => of('Slantwords', w).fontStyle), bold: ['.citation', '.refmark', 'math'].map((w) => Number(of('Boldwords', w).fontWeight) >= 600), under: ['.citation', '.refmark', '.math'].map((w) => !!at('Underwords').querySelector('u ' + w)) };`,
  );
  check(
    'a citation, an inline number and a formula are in the marks of the words about them',
    looks.slant.every((one) => one === 'italic') && looks.bold.every(Boolean) && looks.under.every(Boolean),
    JSON.stringify(looks),
  );
  await app.view('pages');
  await drawn(app);
  // An image in a preface and one in a chapter are given the caption that the type begins.
  await letGo(app);
  await remade(app, () => app.panel.do('captions'));
  const begun = (await thingsOn(app)).filter((t) => /^caption/.test(t.style)).map((t) => t.words);
  check('the caption in a preface has no number of a chapter, nor the stop after it', begun.join(' | ') === 'Figure 1. | Figure 1.1. | Figure 2.1.', begun.join(' | '));
  await remade(app, () => app.exec(`window.__glaukopisPages.design(arguments[0])`, { 'styles/item': { sign: '‣' }, 'styles/own-steps': { sign: '(A)' } }));
  await clickInto(app, await wordAt(app, 'Slantwords'));
  await sleep(500);
  await app.screenshot('as-one-writes-4-on-the-pages');
  await app.view('text');
  await sleep(800);
  const changed = [await signsInText('item'), await signsInText('own-steps')];
  check('and those that the design is given', changed.join(' | ') === '‣ – – ‣ – – | (A) (A) (A) (B) (A) (A)', changed.join(' | '));
  await app.exec(`document.querySelector('.text-view p[data-kind="own-steps"]').scrollIntoView({ block: 'center' })`);
  await sleep(500);
  await app.screenshot('as-one-writes-5-in-the-text');

  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('as-one-writes-failure').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
