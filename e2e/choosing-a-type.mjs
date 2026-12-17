// Choosing a document type on the pages (sketch 1 of the typesetting, step 22):
// a novel of a few chapters with a title block, opened with its pages; the
// choosing opened from the tab Document type of Document properties, which
// closes; every general type as a page of the document set in it, the novel
// taken with the options it has, and the page that stands for a type the first
// on which the running text stands, not the title block's; the textbook taken
// and three of its choices changed, its page seen to change with the page size and the numbers; Use this,
// the pages of the side then those of the textbook with the options taken, and
// the choosing opened anew from the menu of the size telling them again;
// Escape back to the pages, nothing chosen; undone, the novel's pages again;
// and a double click on a type, which chooses it. Every type with pages of its own looks
// otherwise than the plain document; with `options`, every type that names its choices is taken with other options.
// Screenshots in e2e/output/choosing-a-type-<n>-<what>.png.
//
//     node e2e/choosing-a-type.mjs           the document of a few chapters
//     node e2e/choosing-a-type.mjs long      measures how long each type takes with a book of some 200,000 words
//     node e2e/choosing-a-type.mjs options   each type with pages of its own chosen with other options, a picture of its pages
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, drawn, until } from './on-pages.mjs';

const long = process.argv[2] === 'long';
/** Each type with pages of its own chosen with other options, and its pages looked at, a picture of each. */
const looking = process.argv[2] === 'options';
const otherwise = {
  novel: [
    { page: '6x9in', font: 'literata', begins: 'right', numbers: 'top', head: 'chapter' },
    { page: '129x198mm', font: 'liberation-serif', numbers: 'none', head: 'title' },
  ],
  textbook: [
    { page: 'letter', font: 'inter', begins: 'right', numbers: 'foot', head: 'chapter' },
    { page: 'a4', font: 'literata', numbers: 'none', head: 'none' },
  ],
  article: [
    { page: 'letter', font: 'inter', numbers: 'foot', head: 'none' },
    { font: 'liberation-serif', numbers: 'none' },
  ],
  manuscript: [
    { page: 'letter', font: 'courier-prime', begins: 'next', numbers: 'top', head: 'title' },
    { font: 'liberation-sans', numbers: 'none' },
  ],
};
// Every other type that names its own choices is taken once with the second option of each (step 23).
for (const file of readdirSync(join(import.meta.dirname, '../resources/templates'))) {
  if (!file.endsWith('.json')) continue;
  const type = JSON.parse(readFileSync(join(import.meta.dirname, '../resources/templates', file), 'utf8'));
  if (otherwise[type.id] || !type.choices?.length) continue;
  otherwise[type.id] = [Object.fromEntries(type.choices.map((choice) => [choice.id, choice.options.at(1)?.id ?? choice.options[0].id]))];
}
/** The general types that have pages of their own, each of which looks otherwise than the plain document. */
const designed = ['novel', 'textbook', 'article', 'manuscript', 'non-fiction', 'book', 'poems', 'play', 'screenplay', 'paper', 'thesis', 'report', 'letter', 'story-collection'];
const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const prose =
  'The owl of Athena looked out over a sleeping city, and nothing escaped those eyes. The tide came in over the flats, and went out again before anyone woke. ';
let text = '---\ntitle: The Sea\nauthor: Ann Tide\n---\n\n';
if (long) {
  const words =
    'Sing, goddess, the wrath of Achilles son of Peleus, the accursed wrath which brought countless sorrows upon the Achaeans, and sent down to Hades many valiant souls of warriors. ';
  for (let h = 0; h < 60; h++) {
    text += `${h % 6 === 0 ? '#' : h % 3 === 0 ? '###' : '##'} Part ${h + 1}\n\n`;
    for (let i = 0; i < 34; i++) text += `${words.repeat(3)}*Emphasised.*\n\n`;
  }
} else {
  for (const name of ['The tides', 'The winds', 'The shores', 'The islands'])
    text += `# ${name}\n\n${`${prose.repeat(4)}\n\n`.repeat(9)}`;
}
writeFileSync(join(desk, 'book.md'), text);

const app = await App.launch({ width: 1600, height: 1000 });
/** What the choosing has made, by the type: its page and a sum of its picture; `coming` while it is made, `failed` where it could not be. */
const made = () => app.exec(`return window.__glaukopisChoosing?.made() ?? null`);
const general = ['plain', 'article', 'paper', 'report', 'book', 'non-fiction', 'textbook', 'thesis', 'novel', 'novel-manuscript', 'short-story', 'story-collection', 'poems', 'play', 'screenplay', 'blog-post', 'letter', 'manuscript', 'news-article', 'presentation'];
const typeEl = (id) => `document.querySelector('[data-choosing] [data-type="${id}"]')`;
const panel = () =>
  app.exec(
    `const p = document.querySelector('[data-choosing-panel]');
     if (!p) return null;
     return {
       name: p.querySelector('h2')?.textContent.trim(),
       choices: [...p.querySelectorAll('[data-choice]')].map((c) => ({
         id: c.dataset.choice,
         label: c.querySelector('label')?.textContent.trim(),
         value: c.querySelector('select').value,
         shown: c.querySelector('select').selectedOptions[0]?.textContent.trim(),
       })),
     };`,
  );
const sizes = () => app.exec(`return window.__glaukopisPages?.sizes() ?? []`);

try {
  await app.installErrorHook();
  await broughtIn(app, 'Choosing', join(desk, 'book.md'));
  // A novel, with a title block that stands on a page of its own before the text.
  // The title block is added in the panel of levels, which Levels and parts… under the type opens beside the pages.
  await app.chooseWhat('Novel', { close: false });
  await app.click('dialog[open] .chooser [data-levels-and-parts]');
  await app.waitGone('dialog[open]', 5000);
  await app.waitFor('[data-levels-panel]', 10000);
  await app.click('[data-levels-panel] [data-others]');
  await app.click(await app.waitFor('[data-levels-panel] [data-other-add="title-page"]'));
  await sleep(400);
  await app.click('[data-levels-panel] [data-levels-close]');
  const first = await until('the pages of the novel', async () => {
    const s = await sizes();
    return s.length > 1 && Math.round(s[0][0]) === 354 ? s : null;
  }, 60000);
  await drawn(app);
  check('the document is opened with its pages, a novel of 125 × 195 mm', Math.round(first[0][0]) === 354, JSON.stringify(first.slice(0, 2)));

  if (looking) {
    const fromSize = async () => {
      await app.click(await app.exec(`return document.querySelector('[data-pages-zoom]')`));
      await sleep(300);
      await app.click(
        await app.exec(
          `return [...[...document.querySelectorAll('.menu')].at(-1).querySelectorAll('[role^="menuitem"]')].find((i) => i.querySelector('.label')?.textContent.trim() === 'Document types')`,
        ),
      );
      await app.waitFor('[data-choosing]', 8000);
    };
    for (const [type, sets] of Object.entries(otherwise))
      for (const [n, set] of sets.entries()) {
        await fromSize();
        await app.exec(`${typeEl(type)}.scrollIntoView({ block: 'center' })`);
        await sleep(300);
        await app.click(await app.exec(`return ${typeEl(type)}`));
        await until(`the ${type} taken`, async () => (await panel())?.choices.length && (await app.exec(`return window.__glaukopisChoosing.taken()`)) === type);
        for (const [choice, option] of Object.entries(set))
          await app.exec(
            `const s = document.querySelector('[data-choosing-panel] [data-choice="${choice}"] select'); s.value = '${option}'; s.dispatchEvent(new Event('change', { bubbles: true }));`,
          );
        await sleep(300);
        const was = JSON.stringify(await sizes());
        await app.click(await app.exec(`return document.querySelector('[data-choosing-use]')`));
        await app.waitGone('[data-choosing]', 15000);
        await until('the pages made anew', async () => JSON.stringify(await sizes()) !== was || set.page === undefined, 60000);
        await sleep(1500);
        await app.click('[data-pages-go]');
        await app.type('[data-pages-go]', '4');
        await app.keys(['Enter']);
        await sleep(800);
        await drawn(app);
        await app.screenshot(`choosing-a-type-options-${type}-${n + 1}`);
        check(`${type} with ${Object.values(set).join(', ')}: its pages are made`, (await sizes()).length > 1);
        await app.exec(`document.querySelector('.pages-view .scroller').focus()`);
        await app.keys(['Control', 'z']);
        await sleep(1500);
      }
  } else {
  // ==== opened from Document properties ====
  await app.openChooser();
  await app.click(await app.exec(`return document.querySelector('dialog[open] [data-on-pages]')`));
  await app.waitFor('[data-choosing]', 8000);
  await app.waitGone('dialog[open]', 5000);
  check('See them on the pages closes Document properties and shows the types in the place of the pages', true);
  const opened = Date.now();
  await until('a type taken', () => app.exec(`return window.__glaukopisChoosing?.taken() ?? null`));
  await until('its choices', async () => (await panel())?.choices.length);
  const taken = await app.exec(`return window.__glaukopisChoosing.taken()`);
  const novel = await panel();
  check('the type the document has is taken as it opens', taken === 'novel' && novel?.name === 'Novel', `${taken}, ${novel?.name}`);
  check(
    'its five choices are at the right, each set to what the document has',
    novel.choices.map((c) => `${c.id}=${c.value}`).join(' ') === 'page=125x195mm font=libertinus-serif begins=next numbers=foot head=none',
    JSON.stringify(novel.choices),
  );
  check(
    'and named as the sketch names them',
    novel.choices.map((c) => c.label).join(' | ') === 'Page | Font | Chapters begin | Page numbers | Title at the top of pages' && novel.choices[0].shown === '125 × 195 mm',
    novel.choices.map((c) => `${c.label}: ${c.shown}`).join(' | '),
  );
  const listed = await app.exec(`return [...document.querySelectorAll('[data-choosing] [data-type]')].map((t) => t.dataset.type)`);
  check(
    'every general type is offered, and none of a journal, a publisher or a style guide',
    general.every((id) => listed.includes(id)) && !listed.some((id) => ['nature', 'mla-9', 'brill-books'].includes(id)),
    listed.join(' '),
  );

  // Each made after the other: when each comes is measured.
  const came = {};
  await until(
    'a page of each type',
    async () => {
      // A type's place says the page made, or `none`, once it is there.
      const now = await app.exec(`return Object.fromEntries([...document.querySelectorAll('[data-choosing] [data-type][data-made]')].map((t) => [t.dataset.type, t.dataset.made]))`);
      for (const id of Object.keys(now)) if (!(id in came)) came[id] = Date.now() - opened;
      return general.every((id) => id in came);
    },
    long ? 1800000 : 180000,
  );
  const all = await made();
  const order = Object.entries(came).sort((a, b) => a[1] - b[1]);
  console.log(`      made, in ms from the opening: ${order.map(([id, ms]) => `${id} ${ms}`).join(', ')}`);
  check('a page of every general type is made', general.every((id) => all[id]?.svg > 0), JSON.stringify(Object.fromEntries(general.map((id) => [id, all[id]?.page ?? all[id]]))));
  check('the type taken is made first', order[0][0] === 'novel', order[0][0]);
  check('the novel is stood for by the first page of its text, and not by its title page', all.novel.page > 1, `page ${all.novel.page}`);
  check('the article has its text on its first page, under the title', all.article.page === 1, `page ${all.article.page}`);
  check('the types with pages of their own each look otherwise than the plain document', designed.every((id) => all[id].sum !== all.plain.sum), designed.filter((id) => all[id].sum === all.plain.sum).join(' '));
  await app.exec(`${typeEl('plain')}.scrollIntoView({ block: 'start' })`);
  await sleep(600);
  await app.screenshot('choosing-a-type-1-opened');
  await app.exec(`${typeEl('poems')}.scrollIntoView({ block: 'center' })`);
  await sleep(600);
  await app.screenshot('choosing-a-type-2-more');
  if (long) {
    const slowest = order.at(-1);
    console.log(`      with a book of some 200,000 words: the last came after ${Math.round(slowest[1] / 1000)} s`);
  }

  // ==== another type taken, and a choice of it changed ====
  await app.click(await app.exec(`return ${typeEl('textbook')}`));
  await until('the textbook taken', async () => (await panel())?.name === 'Textbook');
  const textbook = await panel();
  check(
    'the textbook taken, its choices are those it has',
    textbook.choices.map((c) => `${c.id}=${c.value}`).join(' ') === 'page=180x240mm font=libertinus-serif begins=next numbers=top head=chapter-section',
    JSON.stringify(textbook.choices),
  );
  const before = all.textbook.sum;
  const set = (choice, option) =>
    app.exec(
      `const s = document.querySelector('[data-choosing-panel] [data-choice="${choice}"] select'); s.value = '${option}'; s.dispatchEvent(new Event('change', { bubbles: true }));`,
    );
  await set('page', 'a4');
  const again = await until('the textbook’s page made again', async () => {
    const m = (await made())?.textbook;
    return m?.sum && m.sum !== before ? m : null;
  }, 60000);
  check('a page size changed, the textbook’s page is set again with it', again.sum !== before, `${before} → ${again.sum}`);
  // The title at the top of pages is not on the page shown, the first of a chapter, which has none.
  await set('head', 'title');
  await set('numbers', 'foot');
  const numbered = await until('the textbook’s page made with its number at the foot', async () => {
    const m = (await made())?.textbook;
    return m?.sum && m.sum !== again.sum ? m : null;
  }, 60000);
  check('and again with its page number at the foot', numbered.sum !== again.sum);
  await app.exec(`${typeEl('textbook')}.scrollIntoView({ block: 'center' })`);
  await sleep(700);
  await app.screenshot('choosing-a-type-3-textbook-otherwise');

  // ==== Use this ====
  await app.click(await app.exec(`return document.querySelector('[data-choosing-use]')`));
  await app.waitGone('[data-choosing]', 15000);
  await until('the pages made in the textbook', async () => {
    const s = await sizes();
    return s.length && Math.round(s[0][0]) === 595 ? s : null;
  }, 60000);
  await drawn(app);
  const used = await sizes();
  check('Use this: the pages of the side are those of the textbook, on A4 as was chosen', Math.round(used[0][0]) === 595 && Math.round(used[0][1]) === 842, JSON.stringify(used[0]));
  check('and the document is a textbook', (await app.whatIs()) === 'Textbook');
  await app.screenshot('choosing-a-type-4-used');

  // ==== opened again, from the menu of the size, and left by Escape ====
  const fromMenu = async () => {
    await app.click(await app.exec(`return document.querySelector('[data-pages-zoom]')`));
    await sleep(300);
    const item = await app.exec(
      `return [...[...document.querySelectorAll('.menu')].at(-1).querySelectorAll('[role^="menuitem"]')].find((i) => i.querySelector('.label')?.textContent.trim() === 'Document types') ?? null`,
    );
    if (item) await app.click(item);
    return !!item;
  };
  check('Document types is in the menu of the size of the pages', await fromMenu());
  await app.waitFor('[data-choosing]', 8000);
  await until('the textbook taken', async () => (await panel())?.name === 'Textbook' && (await panel()).choices.length);
  const told = await panel();
  check(
    'opened anew, the textbook is taken with the options the document has',
    told.choices.map((c) => `${c.id}=${c.value}`).join(' ') === 'page=a4 font=libertinus-serif begins=next numbers=foot head=title',
    JSON.stringify(told.choices),
  );
  check('the button of the size says what is shown', (await app.exec(`return document.querySelector('[data-pages-zoom]').textContent.trim()`)) === 'Document types');
  await app.click(await app.exec(`return ${typeEl('manuscript')}`));
  await until('the manuscript taken', async () => (await panel())?.name === 'Manuscript');
  await app.keys(['Escape']);
  await app.waitGone('[data-choosing]', 5000);
  check('Escape goes back to the pages, nothing chosen', (await app.whatIs()) === 'Textbook' && Math.round((await sizes())[0][0]) === 595);

  // ==== undone ====
  await app.exec(`document.querySelector('.pages-view .scroller').focus()`);
  await app.keys(['Control', 'z']);
  const undone = await until('the pages as they were', async () => {
    const s = await sizes();
    return s.length && Math.round(s[0][0]) === 354 ? s : null;
  }, 60000).catch(() => null);
  await drawn(app);
  check('undone in one step, the pages are those of the novel again', !!undone && (await app.whatIs()) === 'Novel', JSON.stringify((await sizes())[0]));
  await app.screenshot('choosing-a-type-5-undone');

  // ==== a double click ====
  await fromMenu();
  await app.waitFor('[data-choosing]', 8000);
  await app.waitFor(`[data-choosing] [data-type="textbook"][data-made]`, 120000);
  await app.exec(`${typeEl('textbook')}.scrollIntoView({ block: 'center' })`);
  await sleep(400);
  await app.doubleClick(await app.exec(`return ${typeEl('textbook')}`));
  await app.waitGone('[data-choosing]', 15000);
  const doubled = await until('the pages of the textbook', async () => {
    const s = await sizes();
    return s.length && Math.round(s[0][0]) === 510 ? s : null;
  }, 60000).catch(() => null);
  check('a double click on a type is the same as Use this', !!doubled && (await app.whatIs()) === 'Textbook');

  }
  const errors = await app.exec(`return window.__glaukopisErrors ?? []`);
  check('no errors in the page', !errors.length, errors.join(' | '));
} catch (error) {
  console.log(`FAIL  ${error.message}`);
  checks.push({ name: error.message, ok: false });
  await app.screenshot('choosing-a-type-failed').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
