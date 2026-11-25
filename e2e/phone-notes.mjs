// The phone's page, its frame and its snippets (stage 2 of
// docs/plans/an-app-for-android.md, part C), through `glaukopis --phone`.
// The empty notebook says so. New snippet: the snippet is shown with the cursor
// in its text; words written; Back (the button): the snippet is a text snippet
// named by the time it was made (`2026-11-25 14:32:07`), and its row says that
// name, how it begins on the line under it, and the day. By the hook: a box,
// and three snippets more, one with a name, one in the box, one with a tag; the
// rows say each. Found by a word,
// and the × shows all again. The filter: its button opens the sheet from
// the bottom; the box chosen shows its snippet alone and the button says it is
// on; a tag on; All snippets again. The steps, as Android's Back takes them
// (the hook `back`, since a computer has no key for it): with the sheet
// open, Back closes the sheet and the snippets stay; from a snippet it goes to
// the snippets; a sheet closed by Done and a snippet opened at once ends in the
// snippet, and one step back is the snippets; at the snippets Back changes nothing.
// The settings' button goes to the settings, and Back comes back. The
// line: none while the device is in no home. A second start with Bokmål
// and dark set in the phone's settings.json: the words are Bokmål, the root
// says dark, and the snippets are there. A third start at 320 by 568: the
// snippets, the filter, a snippet and the settings are each shown, and nothing
// lies outside the window. No errors in the page. A fourth start, at 412 by
// 915 again: stacks (stage 2 of docs/plans/snippets-and-stacks.md). A stack of
// three snippets made by the hook `stack` (the phone makes none itself) is a
// row among the snippets with its name and its count, of the height of any
// row, and what lies in it is not in the list. Pressed, the stack opens with
// its name at the top and its snippets in order; a snippet in it is opened;
// Back leads to the stack and Back again to the list. A loose snippet is put
// in the stack by More, Put in a stack, and stands last in it, the button
// beside the box naming the stack; the count is four; opened again from the
// stack, its button opens the sheet, which marks the stack and has Take out of
// the stack, and the snippet is loose again, the count three. A search shows
// the snippets found flat, each saying its stack, and no stack row. A fifth
// start, at 412 by 915 (the second round of stage 3 of
// docs/plans/snippets-and-stacks.md): the two settings of Snippets. The settings
// have a section Snippets, with the box that receives, chosen among the boxes,
// and what names begin with, a field that shows a name as one made now would
// be; Birds is chosen and `Idea` typed, and Back; the round + makes a text
// snippet in Birds named `Idea ` and the time; the phone is closed and started
// again on the same folder, and the settings say Birds and `Idea`, since both
// were written into the document of the snippets and not kept in the window.
//
// What it presses and reads beside the attributes of the plan:
// `data-phone-empty` (why there are no rows: empty, nothing-found,
// unreadable), `data-phone-find-clear` (the × of the field),
// `data-phone-filter-box` and `data-phone-filter-tag` (the rows of the
// filter's sheet), `data-phone-filter-done`, `data-phone-row-title`,
// `data-phone-row-day`, `data-phone-row-tags`, and `data-on` on the
// filter's button while a filter is on; of the stacks, `data-phone-stack-row`
// (a stack's row in a list, by its id) with `data-phone-row-count`, and
// `data-phone-row-stack` (the stack a snippet's row says it lies in),
// `data-phone-stack` (the place of a stack opened), `data-phone-stack-put` (in
// More), `data-phone-in-stack` (the stack's button beside the box),
// `data-phone-stacks`, `data-phone-stack-choice`, `data-phone-stack-take-out`
// and `data-phone-stack-none` (the sheet of the stacks), and the hooks
// `stack`, `held` and `lies` of window.__glaukopisPhone; of a row, the line of
// what a snippet holds, `data-phone-row-words`; of the settings,
// `data-phone-snippets` (the section), `data-phone-receives` (the chooser of
// the box) and `data-phone-prefix` (the field).
// Screenshots in e2e/output/phone-notes-<n>-<what>.png.

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

async function until(what, fn, ms = 10000) {
  const start = Date.now();
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(150);
  }
}

/** A word of the Bokmål interface, as its file says it. */
function bokmal(name) {
  const file = readFileSync(join(root, 'locales', 'nb', 'notebook.ftl'), 'utf8');
  return new RegExp(`^${name} = (.*)$`, 'm').exec(file)?.[1].trim() ?? null;
}

/** The phone's settings.json, changed in part. */
function setSettings(dataDir, change) {
  const path = join(dataDir, 'settings.json');
  let kept = {};
  try {
    kept = JSON.parse(readFileSync(path, 'utf8'));
  } catch {}
  writeFileSync(path, JSON.stringify({ ...kept, ...change }));
}

const hook = (app, name, ...args) =>
  app.exec(`return window.__glaukopisPhone[arguments[0]](...arguments[1]);`, name, args);

/** The rows of the list as they read: title, the line of what it holds, day, tags. */
const rows = (app) =>
  app.exec(`return [...document.querySelectorAll('[data-phone-row]')].map((r) => ({
    id: r.dataset.phoneRow,
    title: r.querySelector('[data-phone-row-title]')?.textContent.trim() ?? '',
    words: r.querySelector('[data-phone-row-words]')?.textContent.trim() ?? '',
    day: r.querySelector('[data-phone-row-day]')?.textContent.trim() ?? '',
    tags: r.querySelector('[data-phone-row-tags]')?.textContent.trim() ?? '',
    unseen: r.hasAttribute('data-unseen'),
  }));`);
const titles = async (app) => (await rows(app)).map((r) => r.title);

/** Whether nothing of the page lies outside the window: nothing scrolls sideways, and every button of a row is within it. */
const withinWindow = (app) =>
  app.exec(`const w = window.innerWidth;
    const out = [...document.querySelectorAll('[data-phone-bar] button, [data-phone-sheet] button, [data-phone-new], [data-phone-line]')]
      .filter((b) => { const r = b.getBoundingClientRect(); return r.width && (r.left < -0.5 || r.right > w + 0.5); })
      .map((b) => b.getAttribute('aria-label') || b.textContent.trim());
    return { wide: document.documentElement.scrollWidth, w, out };`);

async function noneOutside(app, where) {
  const seen = await withinWindow(app);
  check(
    `at 320, ${where}: nothing lies outside the window`,
    seen.wide <= seen.w && seen.out.length === 0,
    `scrollWidth ${seen.wide}, width ${seen.w}${seen.out.length ? `, outside: ${seen.out.join(', ')}` : ''}`,
  );
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-phone-notes-'));
setSettings(dataDir, { theme: 'light' });
let phone;
try {
  phone = await App.launch({ args: ['--phone'], width: 412, height: 915, dataDir });
  await phone.installErrorHook();

  // ---- 1. the empty notebook ----
  await phone.waitFor('[data-phone-notes]', 15000);
  await phone.waitFor('[data-phone-empty="empty"]', 15000);
  check('the empty notebook says so', await phone.exists('[data-phone-empty="empty"]'));
  check(
    'the root says light, as the settings do',
    (await phone.exec(`return document.documentElement.dataset.theme`)) === 'light',
  );
  check('the line is not there while the device is in no home', !(await phone.exists('[data-phone-line]')));
  await phone.screenshot('phone-notes-1-empty');

  // ---- 2. a new snippet ----
  await phone.click('[data-phone-new]');
  await phone.waitFor('[data-phone-note]', 5000);
  const inText = await until(
    'the cursor in the note’s text',
    () => phone.exec(`return !!document.activeElement?.closest('[data-phone-note] .ProseMirror')`),
    5000,
  ).catch(() => false);
  check('a new snippet is shown, with the cursor in its text', inText);
  await phone.keys('Seen on the way home');
  await sleep(500);
  await phone.screenshot('phone-notes-2-new-note');
  await phone.click('[data-phone-back]');
  await phone.waitFor('[data-phone-row]', 5000);
  const [made] = await rows(phone);
  check(
    'Back: the row is named by the time the snippet was made',
    /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(made?.title ?? ''),
    made?.title,
  );
  check('and says how the snippet begins on the line under the name', made?.words === 'Seen on the way home', made?.words);
  check('and the day', !!made?.day, made?.day);

  // ---- 3. snippets by the hook ----
  const box = await hook(phone, 'box', 'Birds');
  await hook(phone, 'note', { name: 'Owls of Athens' });
  await hook(phone, 'note', { name: 'Kept in the box', words: 'Kept in the box', box });
  await hook(phone, 'note', { name: 'Tagged words', words: 'Tagged words', tags: ['athena'] });
  await until('four rows', async () => (await rows(phone)).length === 4);
  const all = await rows(phone);
  check(
    'the rows say each, newest first, by name; the one given none by its time',
    JSON.stringify(all.map((r) => r.title)) ===
      JSON.stringify(['Tagged words', 'Kept in the box', 'Owls of Athens', made.title]),
    all.map((r) => r.title).join(' | '),
  );
  check(
    'and under each name what it holds: its words, and nothing for the one that has none',
    JSON.stringify(all.map((r) => r.words)) ===
      JSON.stringify(['Tagged words', 'Kept in the box', '', 'Seen on the way home']),
    all.map((r) => r.words).join(' | '),
  );
  check('each row says the day', all.every((r) => r.day));
  check('the row of the tagged note says its tag', all[0].tags === 'athena', all[0].tags);
  await phone.screenshot('phone-notes-3-rows');

  // ---- 4. found by a word ----
  await phone.type('[data-phone-find]', 'owls');
  await until('one row found', async () => (await rows(phone)).length === 1).catch(() => {});
  check('found by a word', JSON.stringify(await titles(phone)) === JSON.stringify(['Owls of Athens']));
  await phone.screenshot('phone-notes-4-found');
  await phone.click('[data-phone-find-clear]');
  await until('all rows again', async () => (await rows(phone)).length === 4).catch(() => {});
  check('the × shows all again', (await rows(phone)).length === 4);

  // ---- 5. the filter ----
  await phone.click('[data-phone-filter]');
  await phone.waitFor('[data-phone-sheet]', 3000);
  await sleep(400);
  const sheet = await phone.exec(
    `const r = document.querySelector('[data-phone-sheet]').getBoundingClientRect();
     return { bottom: r.bottom, left: r.left, width: r.width, h: window.innerHeight, w: window.innerWidth };`,
  );
  check(
    'the filter opens a sheet from the bottom, as wide as the window',
    Math.abs(sheet.bottom - sheet.h) < 2 && sheet.left === 0 && Math.abs(sheet.width - sheet.w) < 2,
    JSON.stringify(sheet),
  );
  await phone.screenshot('phone-notes-5-filter');
  await phone.click(`[data-phone-filter-box="${box}"]`);
  await sleep(300);
  check('the box chosen shows its note alone', JSON.stringify(await titles(phone)) === JSON.stringify(['Kept in the box']));
  check('the filter’s button says it is on', await phone.exists('[data-phone-filter][data-on]'));
  await phone.click('[data-phone-filter-box="all"]');
  await phone.click('[data-phone-filter-tag="athena"]');
  await sleep(300);
  check('a tag on shows the notes that have it', JSON.stringify(await titles(phone)) === JSON.stringify(['Tagged words']));
  await phone.click('[data-phone-filter-tag="athena"]');
  await sleep(300);
  check('All snippets, and the tag off: all again', (await rows(phone)).length === 4);
  check('the filter’s button is off again', !(await phone.exists('[data-phone-filter][data-on]')));

  // ---- 6. the steps, as Android's Back takes them ----
  await hook(phone, 'back');
  await sleep(300);
  check('Back with the sheet open closes the sheet', !(await phone.exists('[data-phone-sheet]')));
  check('and the notes stay', await phone.exists('[data-phone-notes]'));

  await phone.click(`[data-phone-row="${all[2].id}"]`);
  await phone.waitFor(`[data-phone-note="${all[2].id}"]`, 3000);
  await hook(phone, 'back');
  await sleep(300);
  check('Back from a note goes to the notes', await phone.exists('[data-phone-notes]'));

  await phone.click('[data-phone-filter]');
  await phone.waitFor('[data-phone-sheet]', 3000);
  await phone.click('[data-phone-filter-done]');
  await phone.click(`[data-phone-row="${all[1].id}"]`);
  await phone.waitFor(`[data-phone-note="${all[1].id}"]`, 3000).catch(() => {});
  check('a sheet closed by Done and a note opened at once: the note', await phone.exists(`[data-phone-note="${all[1].id}"]`));
  await hook(phone, 'back');
  await sleep(300);
  check('and one step back is the notes', await phone.exists('[data-phone-notes]'));

  await hook(phone, 'back');
  await sleep(300);
  check('Back at the notes changes nothing', (await phone.exists('[data-phone-notes]')) && (await rows(phone)).length === 4);

  // ---- 7. the settings ----
  await phone.click('[data-phone-to-settings]');
  await phone.waitFor('[data-phone-settings]', 3000).catch(() => {});
  check('the settings’ button goes to the settings', await phone.exists('[data-phone-settings]'));
  check('and have the section Snippets', await phone.exists('[data-phone-snippets]'));
  await phone.screenshot('phone-notes-6-settings');
  await phone.click('[data-phone-back]');
  await phone.waitFor('[data-phone-notes]', 3000).catch(() => {});
  check('and Back comes back', await phone.exists('[data-phone-notes]'));

  const errors = await phone.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
  await phone.close();
  phone = null;

  // ---- 8. Bokmål and dark, at a second start ----
  setSettings(dataDir, { language: 'nb', theme: 'dark' });
  phone = await App.launch({ args: ['--phone'], width: 412, height: 915, dataDir });
  await phone.installErrorHook();
  await phone.waitFor('[data-phone-row]', 15000);
  const said = await phone.exec(
    `return { lang: document.documentElement.lang, theme: document.documentElement.dataset.theme,
       find: document.querySelector('[data-phone-find]')?.getAttribute('placeholder') };`,
  );
  check('the words of the page are Bokmål', said.lang === 'nb' && said.find === bokmal('notebook-search'), JSON.stringify(said));
  check('the root says dark', said.theme === 'dark', said.theme);
  check('the notes are there after a new start', (await rows(phone)).length === 4);
  await phone.screenshot('phone-notes-7-bokmal-dark');
  const errorsAgain = await phone.pageErrors();
  check('no errors in the page at the second start', errorsAgain.length === 0, errorsAgain.join(' | '));
  await phone.close();
  phone = null;

  // ---- 9. at 320 by 568 ----
  setSettings(dataDir, { language: 'en', theme: 'light' });
  phone = await App.launch({ args: ['--phone'], width: 320, height: 568, dataDir });
  await phone.installErrorHook();
  await phone.waitFor('[data-phone-row]', 15000);
  check('at 320, the window is 320 wide', (await phone.exec(`return window.innerWidth`)) <= 320);
  await noneOutside(phone, 'the notes');
  await phone.screenshot('phone-notes-8-narrow-notes');
  await phone.click('[data-phone-filter]');
  await phone.waitFor('[data-phone-sheet]', 3000);
  await sleep(400);
  await noneOutside(phone, 'the filter');
  await phone.screenshot('phone-notes-9-narrow-filter');
  await phone.click('[data-phone-filter-done]');
  await sleep(300);
  const [first] = await rows(phone);
  await phone.click(`[data-phone-row="${first.id}"]`);
  await phone.waitFor('[data-phone-note]', 3000);
  await sleep(400);
  await noneOutside(phone, 'a note');
  await phone.screenshot('phone-notes-10-narrow-note');
  await phone.click('[data-phone-back]');
  await phone.waitFor('[data-phone-notes]', 3000);
  await phone.click('[data-phone-to-settings]');
  await phone.waitFor('[data-phone-settings]', 3000);
  await sleep(400);
  await noneOutside(phone, 'the settings');
  const snippetSettings = await phone.exec(
    `const w = window.innerWidth;
     return ['[data-phone-receives]', '[data-phone-prefix]'].map((q) => {
       const r = document.querySelector(q)?.getBoundingClientRect();
       return { q, ok: !!r && r.width > 0 && r.left >= -0.5 && r.right <= w + 0.5 };
     });`,
  );
  check(
    'at 320, the chooser of the box and the field of the names’ beginning are within the window',
    snippetSettings.every((x) => x.ok),
    JSON.stringify(snippetSettings),
  );
  await phone.screenshot('phone-notes-11-narrow-settings');
  const errorsNarrow = await phone.pageErrors();
  check('no errors in the page at 320', errorsNarrow.length === 0, errorsNarrow.join(' | '));
  await phone.close();
  phone = null;

  // ---- 10. stacks, at a fourth start ----
  setSettings(dataDir, { language: 'en', theme: 'light' });
  phone = await App.launch({ args: ['--phone'], width: 412, height: 915, dataDir });
  await phone.installErrorHook();
  await phone.waitFor('[data-phone-row]', 15000);
  const before = (await rows(phone)).length;

  // Three snippets in a stack by the hook, and one loose to be put in by hand.
  const grey = await hook(phone, 'note', { name: 'Grey owl' });
  const little = await hook(phone, 'note', { name: 'Little owl' });
  const barn = await hook(phone, 'note', { name: 'Barn owl' });
  const stack = await hook(phone, 'stack', [grey, little, barn], 'Owls');
  const tawny = await hook(phone, 'note', { name: 'Tawny owl' });
  await phone.waitFor(`[data-phone-stack-row="${stack}"]`, 5000);
  await until('the loose snippet in the list', async () => (await titles(phone)).includes('Tawny owl'));
  const listed = await titles(phone);
  check(
    'the stack is a row among the snippets, and what lies in it is not',
    !['Grey owl', 'Little owl', 'Barn owl'].some((name) => listed.includes(name)) &&
      listed.length === before + 1,
    listed.join(' | '),
  );
  const countOf = (id) =>
    phone.exec(
      `return document.querySelector('[data-phone-stack-row="' + arguments[0] + '"] [data-phone-row-count]')?.textContent.trim() ?? null`,
      id,
    );
  const stackRow = await phone.exec(
    `const r = document.querySelector('[data-phone-stack-row="' + arguments[0] + '"]');
     return { title: r.querySelector('[data-phone-row-title]').textContent.trim(),
              height: r.getBoundingClientRect().height,
              other: document.querySelector('[data-phone-row]').getBoundingClientRect().height };`,
    stack,
  );
  check(
    'the stack’s row says its name and how many it holds',
    stackRow.title === 'Owls' && (await countOf(stack)) === '3 snippets',
    JSON.stringify(stackRow),
  );
  check(
    'the stack’s row is of the height of a snippet’s row',
    Math.abs(stackRow.height - stackRow.other) < 0.5,
    `${stackRow.height} and ${stackRow.other}`,
  );
  await sleep(800);
  await phone.screenshot('phone-notes-12-stack-row');

  // The stack opened.
  await phone.click(`[data-phone-stack-row="${stack}"]`);
  await phone.waitFor(`[data-phone-stack="${stack}"]`, 5000);
  await sleep(300);
  const inStack = await titles(phone);
  check(
    'the stack opened shows its snippets in order',
    JSON.stringify(inStack) === JSON.stringify(['Grey owl', 'Little owl', 'Barn owl']),
    inStack.join(' | '),
  );
  check(
    'its name is at the top',
    (await phone.exec(`return document.querySelector('[data-phone-bar] h1')?.textContent.trim()`)) === 'Owls',
  );
  await phone.screenshot('phone-notes-13-stack-open');

  // A snippet in it opened, and Back out in two steps.
  const [, second] = await rows(phone);
  await phone.click(`[data-phone-row="${second.id}"]`);
  await phone.waitFor(`[data-phone-note="${second.id}"]`, 5000);
  await sleep(300);
  check(
    'a snippet in the stack opens',
    (await phone.exec(`return document.querySelector('[data-phone-name]')?.value`)) === 'Little owl',
  );
  await hook(phone, 'back');
  await sleep(300);
  check('Back leads to the stack', await phone.exists(`[data-phone-stack="${stack}"]`));
  await hook(phone, 'back');
  await sleep(300);
  check(
    'and Back again to the list',
    (await phone.exists('[data-phone-notes]')) && !(await phone.exists('[data-phone-stack]')),
  );

  // A loose snippet put in by its menu.
  await phone.click(`[data-phone-row="${tawny}"]`);
  await phone.waitFor(`[data-phone-note="${tawny}"]`, 5000);
  await sleep(300);
  await phone.click('[data-phone-more]');
  await phone.waitFor('[data-phone-stack-put]', 3000);
  await phone.click('[data-phone-stack-put]');
  await phone.waitFor('[data-phone-stacks]', 3000);
  await sleep(400);
  check(
    'Put in a stack in More opens the stacks of the box, with the stack among them and no Take out',
    (await phone.exists(`[data-phone-stack-choice="${stack}"]`)) &&
      !(await phone.exists('[data-phone-stack-take-out]')),
  );
  const sheetSeen = await withinWindow(phone);
  check(
    'the sheet of the stacks lies within the window',
    sheetSeen.wide <= sheetSeen.w && sheetSeen.out.length === 0,
    JSON.stringify(sheetSeen),
  );
  await phone.screenshot('phone-notes-14-stack-sheet');
  await phone.click(`[data-phone-stack-choice="${stack}"]`);
  await sleep(400);
  const held = await hook(phone, 'held', stack);
  check(
    'the snippet is last in the stack',
    held?.snippets.length === 4 && held.snippets.at(-1) === tawny,
    JSON.stringify(held),
  );
  check(
    'the stack stands beside the box, and the sheet is closed',
    (await phone.exec(`return document.querySelector('[data-phone-in-stack]')?.textContent.trim()`)) === 'Owls' &&
      !(await phone.exists('[data-phone-stacks]')),
  );
  await phone.screenshot('phone-notes-15-in-stack');
  await hook(phone, 'back');
  const afterPut = await titles(phone);
  check('Back: the snippet is not in the list now', !afterPut.includes('Tawny owl'), afterPut.join(' | '));
  check('and the stack says four', (await countOf(stack)) === '4 snippets');

  // Taken out again, from the stack.
  await phone.click(`[data-phone-stack-row="${stack}"]`);
  await phone.waitFor(`[data-phone-stack="${stack}"]`, 5000);
  await sleep(300);
  const four = await rows(phone);
  check(
    'the stack opened shows it last',
    four.length === 4 && four[3].title === 'Tawny owl',
    four.map((r) => r.title).join(' | '),
  );
  await phone.click(`[data-phone-row="${tawny}"]`);
  await phone.waitFor(`[data-phone-note="${tawny}"]`, 5000);
  await sleep(300);
  await phone.click('[data-phone-in-stack]');
  await phone.waitFor('[data-phone-stacks]', 3000);
  await sleep(400);
  check(
    'the stack’s button opens the sheet, which marks the stack and has Take out of the stack',
    (await phone.exec(
      `return document.querySelector('[data-phone-stack-choice="' + arguments[0] + '"]')?.getAttribute('aria-current')`,
      stack,
    )) === 'true' && (await phone.exists('[data-phone-stack-take-out]')),
  );
  await phone.screenshot('phone-notes-16-stack-take-out');
  await phone.click('[data-phone-stack-take-out]');
  await sleep(400);
  check(
    'Take out of the stack: the snippet is loose, and the stack holds three',
    (await hook(phone, 'lies', tawny)) === null &&
      (await hook(phone, 'held', stack))?.snippets.length === 3 &&
      !(await phone.exists('[data-phone-in-stack]')),
  );
  await hook(phone, 'back');
  await sleep(300);
  check(
    'Back leads to the stack, which holds three',
    (await phone.exists(`[data-phone-stack="${stack}"]`)) && (await rows(phone)).length === 3,
  );
  await hook(phone, 'back');
  await sleep(300);
  check(
    'and to the list, where the snippet is loose again and the stack says three',
    (await titles(phone)).includes('Tawny owl') && (await countOf(stack)) === '3 snippets',
  );

  // A search is flat, and says the stack.
  await phone.type('[data-phone-find]', 'owl');
  await until('the search shows no stack row', async () => !(await phone.exists('[data-phone-stack-row]'))).catch(() => {});
  const flat = await phone.exec(
    `return [...document.querySelectorAll('[data-phone-row]')].map((r) => ({
       title: r.querySelector('[data-phone-row-title]')?.textContent.trim() ?? '',
       stack: r.querySelector('[data-phone-row-stack]')?.textContent.trim() ?? null }));`,
  );
  check(
    'a search shows the snippets found flat, each saying its stack, and no stack row',
    !(await phone.exists('[data-phone-stack-row]')) &&
      flat.filter((r) => r.stack === 'Owls').length === 3 &&
      flat.some((r) => r.title === 'Tawny owl' && r.stack === null),
    JSON.stringify(flat),
  );
  await phone.screenshot('phone-notes-17-stack-search');
  await phone.click('[data-phone-find-clear]');
  const errorsStacks = await phone.pageErrors();
  check('no errors in the page with stacks', errorsStacks.length === 0, errorsStacks.join(' | '));
  await phone.close();
  phone = null;

  // ---- 11. the two settings of Snippets, at a fifth start ----
  phone = await App.launch({ args: ['--phone'], width: 412, height: 915, dataDir });
  await phone.installErrorHook();
  await phone.waitFor('[data-phone-row]', 15000);
  const birds = box;
  await phone.click('[data-phone-to-settings]');
  await phone.waitFor('[data-phone-snippets]', 5000);
  const options = await phone.exec(
    `return [...document.querySelector('[data-phone-receives]').options].map((o) => ({ value: o.value, text: o.textContent.trim() }));`,
  );
  check(
    'the chooser offers every box, the first as Unsorted, and Birds among them',
    options.length >= 2 && options[0].text === 'Unsorted' && options.some((o) => o.value === birds && o.text === 'Birds'),
    JSON.stringify(options),
  );
  check(
    'the box that receives is the first until another is chosen',
    (await phone.exec(`return document.querySelector('[data-phone-receives]').value`)) === options[0].value,
  );
  await phone.exec(
    `const select = document.querySelector('[data-phone-receives]');
     select.value = arguments[0];
     select.dispatchEvent(new Event('change', { bubbles: true }));
     return true;`,
    birds,
  );
  await phone.type('[data-phone-prefix]', 'Idea');
  await sleep(400);
  const example = await phone.exec(
    `return document.querySelector('[data-phone-prefix]').closest('.field').querySelector('.message')?.textContent.trim() ?? ''`,
  );
  check(
    'the field says what a name would be, as it is typed',
    /^For example Idea \d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(example),
    example,
  );
  await phone.screenshot('phone-notes-18-snippet-settings');
  await phone.click('[data-phone-back]');
  await phone.waitFor('[data-phone-notes]', 3000);

  // A new snippet, with all snippets shown: in the box that receives, named by the prefix and the time.
  await phone.click('[data-phone-new]');
  await phone.waitFor('[data-phone-note]', 5000);
  await sleep(400);
  const fresh = await phone.exec(
    `return { name: document.querySelector('[data-phone-name]')?.value ?? '',
              box: document.querySelector('[data-phone-box]')?.textContent.trim() ?? '' };`,
  );
  check(
    'a new snippet is named by what names begin with and the time',
    /^Idea \d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(fresh.name),
    fresh.name,
  );
  check('and lies in the box that receives', fresh.box === 'Birds', fresh.box);
  // Something is written in it: one left empty is not kept (stage 5 of the plan for Snippets).
  await phone.keys('An idea');
  await sleep(400);
  await phone.click('[data-phone-back]');
  await phone.waitFor('[data-phone-row]', 5000);
  const [newest] = await rows(phone);
  check('its row says that name', newest.title === fresh.name, newest.title);
  await phone.close();
  phone = null;

  // Both were written into the document: a start later, they are as they were set.
  phone = await App.launch({ args: ['--phone'], width: 412, height: 915, dataDir });
  await phone.installErrorHook();
  await phone.waitFor('[data-phone-row]', 15000);
  await phone.click('[data-phone-to-settings]');
  await phone.waitFor('[data-phone-snippets]', 5000);
  const kept = await phone.exec(
    `const select = document.querySelector('[data-phone-receives]');
     return { box: select.selectedOptions[0]?.textContent.trim() ?? '', prefix: document.querySelector('[data-phone-prefix]').value };`,
  );
  check('a start later, the box that receives is Birds and the names begin with Idea', kept.box === 'Birds' && kept.prefix === 'Idea', JSON.stringify(kept));
  const errorsSettings = await phone.pageErrors();
  check('no errors in the page with the settings of Snippets', errorsSettings.length === 0, errorsSettings.join(' | '));
} catch (error) {
  check('the script ran to its end', false, error.stack ?? String(error));
  await phone?.screenshot('phone-notes-failed').catch(() => {});
} finally {
  await phone?.close().catch(() => {});
  if (!process.env.GLAUKOPIS_E2E_KEEP) {
    rmSync(dataDir, { recursive: true, force: true });
    rmSync(`${dataDir}-config`, { recursive: true, force: true });
  }
}

const failed = checks.filter((c) => !c.ok).length;
console.log(`${checks.length - failed} of ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
