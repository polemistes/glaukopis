// The three document types that are made for the pages (typesetting anew,
// step 12), each chosen for a real document in the window: a novel, whose
// chapters begin their own pages and whose unnamed chapter has its number
// alone; a textbook, with its chapters and sections numbered and its notes in
// the margin; and an article in two columns. An element is the level as deep as
// it stands, and is set as another by Set as in its menu, which has the levels
// of the type. A larger text takes its quotations and headings
// with it. And the writer is told, before another type is chosen, what she
// adjusted in an element that does nothing there.
//
//     node e2e/types.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { bar, broughtIn, click, drawn, letGo, maps, remade, says, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-types-'));
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const words =
  'the owl of Athena looked out over a sleeping city and nothing that stirred beneath its battlements escaped those extraordinary luminous eyes for wisdom as philosophers never tired of repeating begins to fly only when day is already ending whatever morning had left unexplained was considered carefully without haste'.split(
    ' ',
  );
const near = (a, b) => Math.abs(a - b) < 0.003;
const prose = (count, from) =>
  Array.from({ length: count }, (_, n) => words[(from + n * n * 7 + n * 3) % words.length]).join(' ') + '.';

/** What is said under a heading: paragraphs, with a note in one of them, a quotation, and something deeper. */
const chapter = (n, name, deep) => {
  let out = `${deep} ${name}\n\n`;
  for (let p = 1; p <= 6; p++) out += `Paragraph${n}x${p} begins${p === 2 ? `[^${n}]` : ''}, ${prose(90, n * 9 + p)}\n\n`;
  return `${out}> Quoted${n} words, ${prose(30, n)}\n\n${deep}# Measured ${n}\n\nSection${n} begins, ${prose(120, n + 4)}\n\n[^${n}]: Noted${n} here, ${prose(12, n)}\n\n`;
};
const book =
  '---\ntitle: The Sea\n---\n\n# The North\n\n' +
  chapter(1, 'The tides', '##') +
  chapter(2, 'The winds', '##') +
  '# The South\n\n' +
  chapter(4, 'The shores', '##');
const paper = '---\ntitle: On Tides\n---\n\n' + chapter(5, 'Introduction', '#') + chapter(6, 'What was found', '#');
writeFileSync(join(desk, 'paper.md'), paper);
writeFileSync(join(desk, 'book.md'), book);

const app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true });
const page = () => app.exec(`const p = document.querySelector('.pages-view'); return Number(p.dataset.pages)`);
const size = async () => {
  const b = await app.exec(`const b = document.querySelector('[data-page="1"]').getBoundingClientRect(); return b.width / b.height`);
  return Math.round(b * 1000) / 1000;
};
/** What every thing of a style says, and how large it is. */
const texts = (style) =>
  app.execAsync(
    `const out = [];
     for (let n = 1; n <= Number(document.querySelector('.pages-view').dataset.pages); n++) {
       const map = await window.__glaukopisPages.map(n);
       for (const box of map.boxes) for (const thing of box.things) if (thing.style === arguments[0] && thing.lines?.length) {
         const told = await window.__glaukopisPages.told(thing);
         out.push({ page: n, box: box.name, words: told?.words, size: told?.look.size });
       }
     }
     return out;`,
    style,
  );
const said = (all) => all.map((one) => one.words?.replace(/\s+/g, ' ').trim()).join(' | ');
/** Each name with the number that is printed before it, with the word that comes with it. */
const numbersOf = async (all) => {
  const printed = (await app.printed()).replace(/\s+/g, ' ');
  return all.map((one) => new RegExp(`(?:Part [IVX]+|[\\d.]+) ${one.words.trim()}`).exec(printed)?.[0] ?? `no number: ${one.words}`).join(' | ');
};
const choose = async (name) => {
  await remade(app, () => app.chooseWhat(name));
  await drawn(app);
};
/** What the menu of an element offers it to be, with one of them chosen where that is asked. */
const partMenu = async (name, choice) => {
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.elementMenu(name, 'Set as');
  await sleep(300);
  const all = await app.exec(
    `const menus = document.querySelectorAll('.menu'); return [...menus[menus.length - 1].querySelectorAll('[role="menuitem"]')].map((i) => i.textContent.trim())`,
  );
  await app.choosePart(choice);
  await sleep(400);
  return all;
};

/** What is brought in is an element with all of it under it: that is the document. */
const asDocument = async (name) => {
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.elementMenu(name, 'Typeset from here');
  await app.view('pages');
  await drawn(app);
  await sleep(500);
};

try {
  await app.installErrorHook();
  await broughtIn(app, 'All of it', join(desk, 'book.md'));
  await asDocument('The Sea');
  const plain = { pages: await page(), size: await size() };

  // ==== a novel ====
  await choose('Novel');
  const novel = { pages: await page(), size: await size() };
  check('a novel has small pages, and more of them', near(novel.size, 0.641) && novel.pages > plain.pages, JSON.stringify({ plain, novel }));
  // An element is the level as deep as it stands (levels.md): at the top of a novel the parts, and under them the
  // chapters; what stands deeper than its last level, Measured, is a chapter too, and is left out here.
  const named = (all) => all.filter((one) => !/^Measured/.test(one.words ?? ''));
  let parts = await texts('heading-part');
  check('what stands at the top are parts, each with its name alone on a page at the right', said(parts) === 'The North | The South' && parts.every((p) => p.page % 2 === 1), JSON.stringify(parts));
  let chapters = named(await texts('heading-chapter'));
  check('and what stands under them are the chapters', said(chapters) === 'The tides | The winds | The shores' && chapters[0].page === parts[0].page + 1, JSON.stringify(chapters));
  await app.screenshot('types-novel');

  const offered = await partMenu('The North', 'Chapter');
  check('Set as in the menu of an element has As it stands, then the levels of a novel', offered[0]?.startsWith('As it stands') && offered[1] === 'Part' && offered[2] === 'Chapter', offered.slice(0, 4).join(' | '));
  await app.view('pages');
  await drawn(app);
  await until('it to be a chapter', async () => (await texts('heading-part')).length === 1).catch(() => {});
  chapters = named(await texts('heading-chapter'));
  check('set as a chapter, it is one, and what stood under it follows as chapters', said(chapters).startsWith('The North | The tides') && said(await texts('heading-part')) === 'The South', said(chapters));
  await partMenu('The North', 'As it stands');
  await app.view('pages');
  await drawn(app);
  await until('the parts', async () => (await texts('heading-part')).length === 2);
  parts = await texts('heading-part');
  check('As it stands takes it back to its place', said(parts) === 'The North | The South', JSON.stringify(parts));
  chapters = named(await texts('heading-chapter'));

  // A larger text has its quotations with it, whose size is a part of its own. The names of the chapters have theirs in points.
  const before = { quote: (await texts('quote'))[0].size, chapter: named(await texts('heading-chapter'))[0].size };
  await click(app, await wordAt(app, 'Paragraph1x1'));
  if ((await bar(app)).on !== 'size') await app.click('[data-taken-bar] [data-dial="size"]');
  for (let i = 0; i < 2; i++) await remade(app, () => app.click('[data-taken-bar] [data-more]'));
  const larger = await bar(app);
  await letGo(app);
  const after = { quote: (await texts('quote'))[0].size, chapter: named(await texts('heading-chapter'))[0].size };
  check('the text asked to be larger is so, with its quotations, and not with the names of its chapters', /11\.5/.test(larger.value) && after.quote > before.quote + 0.5 && after.chapter === before.chapter, `${says(larger)}: ${JSON.stringify({ before, after })}`);
  await app.screenshot('types-novel-larger');

  // The names of the chapters made smaller in one of the parts, which an article has nothing of.
  await click(app, await wordAt(app, 'tides'));
  if ((await bar(app)).on !== 'size') await app.click('[data-taken-bar] [data-dial="size"]');
  await app.click('[data-taken-bar] [data-holds]');
  await app.waitFor('.menu [role^="menuitem"]');
  await app.clickText('.menu [role^="menuitem"]', 'In “The North”');
  await sleep(250);
  await remade(app, () => app.click('[data-taken-bar] [data-less]'));
  await letGo(app);
  chapters = named(await texts('heading-chapter'));
  check('the names of the chapters in one part are smaller than in the other', chapters[0].size < chapters[2].size && chapters[0].size === chapters[1].size, JSON.stringify(chapters));

  // ==== a textbook ====
  await app.openChooser();
  const chooserEntry = app.chooserEntry('Journal article');
  await app.click(await app.exec(`const e = ${chooserEntry}; e.scrollIntoView({ block: 'center' }); return e.querySelector('.choose');`));
  const question = await until('the question', () =>
    app.exec(`return [...document.querySelectorAll('dialog[open]')].find((d) => d.querySelector('.message'))?.textContent`),
  );
  await app.screenshot('types-question');
  check(
    'before an article is chosen the writer is told what goes, and what does nothing there',
    /Paragraph: Size/.test(question) && /does nothing in the document type you choose/.test(question) && /The North: Heading: Size/.test(question) && /The rest of what you have adjusted/.test(question),
    question.replace(/\s+/g, ' '),
  );
  await app.press('Escape');
  await sleep(400);
  await app.closeChooser();

  const confirmed = async (name) => {
    await app.openChooser();
    const entry = app.chooserEntry(name);
    await app.click(await app.exec(`const e = ${entry}; e.scrollIntoView({ block: 'center' }); return e.querySelector('.choose');`));
    await until('the question', () => app.exec(`return !!document.querySelector('dialog[open] .message')`));
    await remade(app, () => app.exec(`[...document.querySelectorAll('dialog[open]')].find((d) => d.querySelector('.message')).querySelector('footer button:last-child').click()`));
    await app.closeChooser();
    await drawn(app);
  };
  await confirmed('Textbook');
  chapters = await texts('heading-chapter');
  const sections = await texts('heading-section');
  let numbers = await numbersOf([...chapters, ...sections]);
  check('a textbook has its chapters and its sections numbered', said(chapters) === 'The tides | The winds | The shores' && said(sections) === 'Measured 1 | Measured 2 | Measured 4' && numbers === '1 The tides | 2 The winds | 3 The shores | 1.1 Measured 1 | 2.1 Measured 2 | 3.1 Measured 4', numbers);
  const inTwo = await texts('heading-part');
  numbers = await numbersOf(inTwo);
  check('and its parts with the word for them', numbers === 'Part I The North | Part II The South', numbers);
  const all = await maps(app);
  const notes = all.flatMap((map) => map.boxes.filter((box) => box.name === 'notes').map((box) => ({ map, box })));
  const beside = notes.every(({ map, box }) => {
    const text = map.boxes.find((b) => b.name === 'text');
    return map.left ? box.x + box.width <= text.x : box.x >= text.x + text.width;
  });
  check('its notes stand in the outer margin', notes.length === 3 && beside, `${notes.length}`);
  await wordAt(app, 'tides');
  await app.screenshot('types-textbook');
  await wordAt(app, 'South');
  await app.screenshot('types-textbook-part');

  // ==== an article ====
  await broughtIn(app, 'A paper', join(desk, 'paper.md'));
  await asDocument('On Tides');
  await choose('Journal article');
  const article = { pages: await page(), size: await size(), texts: (await maps(app)).map((map) => map.boxes.filter((box) => box.name === 'text').length) };
  check('an article is on A4', near(article.size, 0.707) && article.pages === 2, JSON.stringify(article));
  const columns = (await maps(app))[0].boxes.flatMap((box) => (box.name === 'text' ? box.things.map((thing) => Math.round(thing.x)) : []));
  check('its text stands in two columns', new Set(columns.map((x) => (x > 300 ? 'right' : 'left'))).size === 2, [...new Set(columns)].join(' '));
  numbers = await numbersOf([...(await texts('heading-section')), ...(await texts('heading-subsection'))]);
  check('its sections are numbered', numbers === '1 Introduction | 2 What was found | 1.1 Measured 5 | 2.1 Measured 6', numbers);
  await app.screenshot('types-article');

  const errors = await app.pageErrors();
  console.log(errors.join('\n'));
  check('nothing failed in the page', errors.length === 0);
} catch (error) {
  check(`the script went through: ${error.message}`, false);
  await app.screenshot('types-failed').catch(() => {});
  console.log(error.stack);
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length}`);
process.exit(failed.length ? 1 : 0);
