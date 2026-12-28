// A document type of one's own (typesetting anew, step 22), made in the window alone, nothing written by hand in a
// file: a document of the general Manuscript is made into what a journal asks for, on its pages: its font and size,
// its line spacing, its margins, its lines numbered, the name of the journal at the top of every page, and a
// reference style of its own made by New style…; and a choice of its own, of which one option has another margin. It is
// saved by Save as a type of your own… as The Journal of Northern Studies, with a description, and its pages are as they were. A second document of the same text, given that type, has the
// same pages. The type is renamed from its menu, and deleted, with the second document's pages unchanged and its type
// kept in it. Screenshots in e2e/output/own-type-<n>-<what>.png.
//
//     node e2e/type-of-ones-own.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { takenNow, boxWords, broughtIn, click, clickInto, drawn, maps, remade, scroller, stamps, thingsOn, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const NAME = 'The Journal of Northern Studies';
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-own-type-'));
const words =
  'the reindeer moved north along the river as the snow went and the herders followed them over the fells to the coast where the summer grazing was good and the calves were marked'.split(
    ' ',
  );
const prose = (count, from) =>
  Array.from({ length: count }, (_, n) => words[(from + n * n * 7 + n * 3) % words.length]).join(' ') + '.';
let text = '---\ntitle: On the reindeer\n---\n\n';
for (const [n, name] of ['The spring move', 'The summer land'].entries()) {
  text += `# ${name}\n\n`;
  for (let p = 1; p <= 7; p++) text += `Paragraph${n}x${p} begins, ${prose(80, n * 9 + p)}\n\n`;
}
writeFileSync(join(desk, 'reindeer.md'), text);
writeFileSync(join(desk, 'again.md'), text);

const app = await App.launch({ width: 1440, height: 900, panel: true });
const P = app.panel.at;
const hook = (call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const panelName = () => app.exec(`return document.querySelector('${P} [data-taken-name]')?.textContent ?? null`);
const row = async (id) => {
  await app.panel.to(id);
  return (await app.panel.whole()).rows.find((one) => one.id === id)?.raw ?? null;
};
const open = (group) => app.panel.group(group);
const menuWords = () => app.exec(`return [...document.querySelectorAll('.menu [role^="menuitem"]')].map((e) => e.textContent.trim())`);
/** Where what the panel says holds, chosen in its menu by the first of some words that it has. */
const hold = (name) => app.panel.applies(name);
const say = (id, value) => remade(app, () => app.panel.say(id, value));
/** What the pages are, made comparable between two documents: every box with where it stands, and every text with its words, its place and its look. */
const pagesAre = async () => {
  const things = await thingsOn(app);
  const boxes = (await maps(app)).map((map) =>
    map.boxes.map((box) => `${box.name}:${[box.x, box.y, box.width, box.height].map(Math.round).join(',')}`).join(' '),
  );
  return JSON.stringify({
    boxes,
    things: things.map((t) => [t.page, t.box, t.words, Math.round(t.x), Math.round(t.y), t.look.font, t.look.size]),
  });
};

/** The entry of the Document type tab of a type, by the name it shows: what it is, and what is said under it. */
const entry = (name) =>
  app.exec(
    `const e = ${app.chooserEntry(name)}; if (!e) return null;
     const at = e.getBoundingClientRect(), pane = e.closest('.form')?.getBoundingClientRect();
     return { id: e.dataset.template, chosen: e.matches('.chosen'), mine: !!e.querySelector('[data-type-menu]'),
       inView: !!pane && at.top >= pane.top - 1 && at.top <= pane.bottom - 20,
       group: e.parentElement.querySelector('h4')?.textContent ?? '', said: [...e.querySelectorAll('.description')].map((d) => d.textContent.trim()) };`,
  );
const ownListed = () =>
  app.exec(
    `const all = [...document.querySelectorAll('dialog[open] .chooser .templates > *')];
     const at = all.findIndex((e) => e.tagName === 'H4' && e.textContent.trim() === 'Your own');
     if (at < 0) return [];
     const out = []; for (const e of all.slice(at + 1)) { if (!e.matches('.template')) break; out.push(e.querySelector('.name').textContent.trim()); }
     return out;`,
  );
const naming = async (name) => {
  await app.waitFor('[data-type-naming] input');
  await app.exec(`document.querySelector('[data-type-naming] input').select()`);
  await app.keys(name);
  await sleep(150);
};
const ownMenu = async (name) => {
  await app.click(await app.exec(`return ${app.chooserEntry(name)}.querySelector('[data-type-menu]')`));
  await app.waitFor('.menu [role^="menuitem"]');
  return menuWords();
};

try {
  await app.installErrorHook();
  await broughtIn(app, 'On the reindeer', join(desk, 'reindeer.md'));
  check('a document is a manuscript', await app.chooseWhat('Manuscript'));
  await drawn(app);
  await sleep(1000);
  const plain = await pagesAre();

  // ---- the text: its font, its size and its line spacing, everywhere ----
  await clickInto(app, await wordAt(app, 'Paragraph0x2'));
  await sleep(500);
  await hold('All text');
  await app.panel.fonts();
  await app.keys('Liberation Sans');
  await sleep(300);
  await remade(app, () => app.click('[data-font="Liberation Sans"]'));
  await sleep(300);
  await say('size', '11');
  await say('lineSpacing', '22');
  const text = (await thingsOn(app)).find((t) => t.words.startsWith('Paragraph0x3'));
  check('the text is in Liberation Sans, of 11 points', text?.look.font === 'Liberation Sans' && text.look.size === 11, `${text?.look.font} ${text?.look.size}`);
  check('and its lines are 22 points apart', (await row('lineSpacing'))?.startsWith('22'), await row('lineSpacing'));

  // ---- the margins of every page ----
  await app.panel.find('Top margin');
  await app.panel.found('setting top');
  await until('the page to be taken', async () => /^Page/.test((await panelName()) ?? ''));
  await sleep(400);
  await hold('All pages');
  for (const [margin, size] of [['top', '30 mm'], ['foot', '30 mm'], ['inner', '35 mm'], ['outer', '35 mm']]) await say(margin, size);
  const textBox = (await maps(app, [2]))[0].boxes.find((box) => box.name === 'text');
  check('the text of every page stands 35 mm from the sides', Math.abs(textBox.x - (35 * 72) / 25.4) < 1, `${textBox.x}`);
  await app.screenshot('own-type-1-margins.png');

  // ---- its lines numbered ----
  await app.press('Escape');
  await until('nothing to be taken', () => app.panel.nothing());
  await app.openAbout('Numbering');
  await app.click('dialog[open] [data-numbering-new]');
  await app.waitFor('dialog[open] [data-numbering-setting="numbers"]');
  await app.documentChoose('Number', 'page-lines');
  await app.click('dialog[open] [data-numbering-setting="every"] input');
  await app.keys(['Control', 'a']);
  await app.keys('1');
  await app.press('Enter');
  await sleep(300);
  const numbered = await app.exec(
    `const row = document.querySelector('dialog[open] [data-numbering]');
     return [row?.querySelector('.name span')?.textContent, ...[...row.querySelectorAll('[data-numbering-setting] :is(input, select)')].map((f) => f.value)].join()`,
  );
  check('the lines of every page are numbered', numbered === 'Lines on the page,page-lines,1,left', numbered);
  await app.screenshot('own-type-1-numbering.png');
  await app.closeAbout();
  await sleep(800);
  await drawn(app);

  // ---- a choice of its own: the top margin, as it is and wider ----
  await app.panel.group('choices');
  const C = `${P} [data-group="choices"]`;
  const writeIn = async (css, words) => {
    await app.click(css);
    await app.keys(['Control', 'a']);
    await app.keys(words);
    await app.press('Enter');
    await sleep(200);
  };
  // The type has choices of its own, and this is the last.
  const last = `[...document.querySelectorAll('${C} [data-choice-of]')].at(-1).querySelector('select')`;
  const chosen = () => app.exec(`const s = ${last}; return s?.selectedOptions[0]?.textContent.trim() ?? null`);
  const textTop = async () => Math.round((await maps(app, [2]))[0].boxes.find((box) => box.name === 'text').y);
  const top = await textTop();
  await app.click(`${C} > [data-add]`);
  await app.waitFor(`${C} .open input`);
  await writeIn(`${C} .open input[aria-label="Name"]`, 'Top of the page');
  await writeIn(`${C} [data-option] input`, 'Narrow');
  await app.click(`${C} .more [data-add]`);
  await app.waitFor(`${C} [data-option]:nth-of-type(3)`);
  const wide = await app.exec(`return [...document.querySelectorAll('${C} [data-option]')].at(-1).dataset.option`);
  await writeIn(`${C} [data-option="${wide}"] input`, 'Wide');
  check('a choice is made, with two options, and the document has the first', (await chosen()) === 'Narrow', await chosen());
  await app.click(`${C} [data-option="${wide}"] [data-option-change]`);
  await app.waitForText('.pages-view [data-option-changed]', 'Top of the page: Wide', 5000);
  await clickInto(app, await wordAt(app, 'Paragraph0x2'));
  const written = (await thingsOn(app)).map((thing) => thing.words).join(' ');
  await remade(app, () => app.keys('Meanwhile '));
  check('one writes on the pages while an option is changed', (await thingsOn(app)).some((thing) => thing.words.includes('Meanwhile ')) && (await app.exists('.pages-view [data-option-changed]')));
  // Taken back, since the text is to be that of the other document.
  const words = async () => (await thingsOn(app)).map((thing) => thing.words).join(' ');
  for (let i = 0; i < 20 && (await words()) !== written; i++) await remade(app, () => app.keys(['Control', 'z']));
  check('and it is undone there', (await words()) === written);
  await app.panel.find('Top margin');
  await app.panel.found('setting top');
  await until('the page to be taken', async () => /^Page/.test((await panelName()) ?? ''));
  await sleep(400);
  await hold('All pages');
  await say('top', '50 mm');
  await app.click('.pages-view [data-option-done]');
  await app.waitGone('.pages-view [data-option-changed]', 5000);
  await app.press('Escape');
  await until('nothing to be taken', () => app.panel.nothing());
  await app.panel.group('choices');
  check('the option that was changed has what was said meanwhile', (await chosen()) === 'Wide' && (await textTop()) > top + 40, `${await chosen()}: ${await textTop()} over ${top}`);
  await remade(app, () =>
    app.exec(
      `const s = ${last};
       s.value = [...s.options].find((o) => o.textContent.trim() === 'Narrow').value;
       s.dispatchEvent(new Event('change', { bubbles: true }));`,
    ),
  );
  check('and the other has what was there before', (await chosen()) === 'Narrow' && (await textTop()) === top, `${await chosen()}: ${await textTop()} for ${top}`);

  // ---- the name of the journal at the top of every page ----
  let head;
  const journal = await boxWords(app, NAME, 'Header');
  await remade(app, async () => {
    head = await hook('draw(arguments[0], arguments[1])', 1, { ...journal, top: -40, height: 16, inner: 0, width: 200 });
  });
  const named = (await maps(app, [1]))[0].boxes.map((box) => box.name);
  check('a box is drawn over the text of the first page', named.includes(head), `${head} among ${named.join(', ')}`);
  const headAt = await app.execAsync(
    `const map = await window.__glaukopisPages.map(1); const box = map.boxes.find((b) => b.name === arguments[0]);
     const [word] = await window.__glaukopisPages.word(1, '');
     const page = document.querySelector('.pages-view [data-page="1"]'); page.scrollIntoView({ block: 'start' }); document.querySelector('.pages-view .scroller').scrollTop -= 20;
     const r = page.getBoundingClientRect(), k = r.width / word.page.width;
     return { x: Math.round(r.left + (box.x + 10) * k), y: Math.round(r.top + (box.y + box.height / 2) * k) };`,
    head,
  );
  await drawn(app);
  await click(app, headAt);
  await until('something to be taken', () => takenNow(app));
  if ((await takenNow(app)).is !== 'box') await app.panel.step('box');
  await until('the box to be taken', async () => (await takenNow(app))?.is === 'box');
  await hold('All pages');
  await sleep(500);
  const all = await maps(app);
  const heads = all.filter((map) => map.boxes.some((box) => box.carries === 'element' && box.said === journal.carries.element && box.things.length > 0 && box.y < 72));
  check(
    'the name of the journal stands at the top of every page',
    heads.length === all.length && all.length > 1,
    `${heads.length} of ${all.length}: ${JSON.stringify(all[1].boxes.map((box) => [box.name, box.carries, box.said, Math.round(box.y)]))}`,
  );
  await app.press('Escape');
  await sleep(300);

  // ---- a reference style of its own ----
  await app.openAbout('Reference style');
  await app.click('dialog[open] [data-new-style]');
  await app.waitFor('[data-new-style-name]');
  await app.type('[data-new-style-name]', 'Northern Studies');
  await app.click('[data-shape="author-date"]');
  await app.click('[data-create-style]');
  await app.waitFor('dialog .editor .form', 10000);
  await app.clickText('dialog footer button', 'Cancel');
  await app.waitGone('dialog .editor', 8000);
  check('a style of its own is made and chosen', (await app.styleChosen()) === 'northern-studies');
  await app.closeAbout();
  await sleep(800);
  await drawn(app);
  await app.exec(`${scroller}.scrollTop = 0`);
  await drawn(app);
  await app.screenshot('own-type-2-as-the-journal-asks.png');
  const asked = await pagesAre();
  check('the pages are what the journal asks for, and no longer those of the manuscript', asked !== plain);

  // ---- saved as a type of one's own ----
  await app.openChooser();
  await app.click('dialog[open] [data-save-type]');
  await naming(NAME);
  await app.click('[data-type-naming] [data-type-description]');
  await app.keys('What the journal asks for');
  const taken = await app.exec(`return [...document.querySelectorAll('[data-type-numbering]')].map((l) => [l.textContent.trim(), l.querySelector('input').checked].join(' ')).join()`);
  check('the numbering of its lines is ticked, to go with it', taken === 'Lines on the page true', taken);
  await app.screenshot('own-type-3-name.png');
  await app.clickText('dialog[open] footer button', 'Save');
  await app.waitGone('[data-type-naming]', 15000);
  await until('the type to be chosen', async () => (await entry(NAME))?.chosen);
  const saved = await entry(NAME);
  check('saved, it is the type of the document, first among those of one\'s own, and in view', saved.chosen && saved.mine && saved.inView && (await ownListed())[0] === NAME, JSON.stringify(saved));
  check('its description stands under its name', saved.said[0] === 'What the journal asks for', saved.said[0]);
  check('it says what it brings: its pages, its style', saved.said.some((s) => /Liberation Sans 11/.test(s) && /Northern Studies/.test(s)), saved.said.join(' | '));
  await app.screenshot('own-type-4-saved.png');
  await app.closeChooser();
  await sleep(1500);
  await drawn(app);
  // The numbering of the lines is the type's now, and so the pages are told of anew, though they look as they did.
  check('and the pages of the document are as they were', (await pagesAre()) === asked);
  check('and the same', (await pagesAre()) === asked);
  check('the style is still its own', (await app.styleChosen()) === 'northern-studies');

  // ---- a second document of the same text, given that type ----
  await broughtIn(app, 'Again', join(desk, 'again.md'));
  check('a second document is a plain one first', (await pagesAre()) !== asked);
  check('and is given the type of one\'s own', await app.chooseWhat(NAME));
  await sleep(1000);
  await drawn(app);
  await app.exec(`${scroller}.scrollTop = 0`);
  await drawn(app);
  await app.screenshot('own-type-5-second-document.png');
  const again = await pagesAre();
  check('its pages are those of the first', again === asked, again === asked ? '' : `${again.slice(0, 300)} | ${asked.slice(0, 300)}`);
  const second = await stamps(app);

  // ---- renamed ----
  await app.openChooser();
  const entries = await ownMenu(NAME);
  check('the type of one\'s own has a menu: Rename…, Save as a file… and Delete', entries.join() === 'Rename…,Save as a file…,Delete', entries.join(', '));
  await app.screenshot('own-type-6-menu.png');
  await app.clickText('.menu [role^="menuitem"]', 'Rename…');
  await naming('Northern Studies (2027)');
  await app.clickText('dialog[open] footer button', 'Rename');
  await app.waitGone('[data-type-naming]', 15000);
  await until('the new name', async () => (await entry('Northern Studies (2027)'))?.chosen);
  check('renamed, it is listed by its new name, and is still the type of the document', (await ownListed()).join() === 'Northern Studies (2027)', (await ownListed()).join());

  // ---- deleted ----
  await ownMenu('Northern Studies (2027)');
  await app.clickText('.menu [role^="menuitem"]', 'Delete');
  await app.waitForText('dialog[open] h2', 'Delete the document type', 5000);
  await app.screenshot('own-type-7-delete.png');
  await app.clickText('dialog[open] footer button', 'Delete');
  await until('it to be gone from the computer', async () => !(await app.exec(`return !!document.querySelector('dialog[open] [data-type-menu]')`)));
  // As the document holds it, by the name it had when it was given to the document.
  const kept = await entry(NAME);
  check('deleted, the document keeps it, as one this computer has not', kept?.chosen && !kept.mine && kept.said.some((s) => /Kept in the document/.test(s)), JSON.stringify(kept));
  await app.screenshot('own-type-8-kept.png');
  await app.closeChooser();
  await sleep(1500);
  await drawn(app);
  check('and its pages are unchanged', (await stamps(app)) === second);

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('own-type-failure.png').catch(() => {});
  console.error('page errors:', await app.pageErrors().catch(() => []));
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length}`);
process.exit(failed.length ? 1 : 0);
