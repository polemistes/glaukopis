// A snippet on the phone (stage 2 of docs/plans/an-app-for-android.md, part D,
// and the second round of stage 3 of docs/plans/snippets-and-stacks.md),
// through `glaukopis --phone` at 412 by 915. A text snippet made by the hook is
// opened from the list; it is named by the time, which is replaced by a name
// written, and the row of the list has it.
// Words written; Bold pressed, words, Bold again: the middle words are bold
// and the cursor stayed in the text; List, two points; To do, and the point
// ticked by a press on its box; Undo in the row takes the tick away. A tag
// added by Enter, by a comma typed, and by a comma that comes in the
// field's words as a phone's keyboard sends it, and one taken away by its
// x. The box: its sheet, New box, and the snippet is in it. A picture, by the
// hook, as the button Picture puts one: it is not in the text, it is an image
// snippet beside it, the message at the foot says so with Show, which opens it:
// its picture as wide as the screen under its name, From with the file as its
// source, About with how it came; the row of the list shows the picture small,
// and the text snippet's row none. A snippet that has a page of the web as its
// source, made by the hook: a line under From says Web page and the title; the
// sheet of the source; a title changed, the line says it; a snippet that has no
// source has no From, and a Written is told under About. More, Delete: the snippets,
// without it, and the line with Undo, which brings it back; More, Redo
// after an undo. A snippet deleted while it is shown (by the hook): the view
// goes back. Then started once more at 320 by 568 on the same folder: a
// snippet shown, nothing lies outside the window and every button of its rows
// is within it, and an image snippet, its picture within the window. No errors
// in the page.
//
// What it presses and reads: of part C, data-phone-notes, data-phone-row,
// data-phone-back and the hooks box, snippet and remove of
// window.__glaukopisPhone; of part D, data-phone-note, data-phone-name,
// data-phone-text, data-phone-tool, data-phone-more, data-phone-box and the
// hook picture, and beside them data-phone-tools (the row of tools),
// data-phone-redo and data-phone-delete (in the sheet of More),
// data-phone-boxes, data-phone-box-name and data-phone-box-new (the sheet
// of the boxes), data-phone-source (a line under From, by the source's id, with
// its `.line-name` and `.line-value`), data-phone-known-line (a line under
// About, by what it says: made, way, device, writer, caption),
// data-phone-picture and data-phone-source-sheet, data-phone-source-url,
// data-phone-source-title and data-phone-source-apply (the sheet of a source);
// and the field of tags of the notebook, data-tag-field and data-tag.
// Screenshots in e2e/output/phone-note-<n>-<what>.png.

import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

async function until(what, fn, ms = 8000) {
  const start = Date.now();
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(150);
  }
}

// A picture of one dot.
const PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

const TEXT = '[data-phone-text] .ProseMirror';

/** Makes a snippet through the hook of the page, and gives its id. */
const makeNote = (app, made) =>
  app.execAsync(`return window.__glaukopisPhone.note(arguments[0]);`, made);

/** Opens a snippet from the list. */
async function openNote(app, id) {
  await app.waitFor(`[data-phone-row="${id}"]`, 5000);
  await app.click(`[data-phone-row="${id}"]`);
  await app.waitFor(`[data-phone-note="${id}"]`, 5000);
  await sleep(300);
}

/** Android's Back: closes what lies over the place, or goes to the place before; a computer has no key for it. */
const hookBack = async (app) => {
  await app.exec(`window.__glaukopisPhone.back(); return true;`);
  await sleep(400);
};

/** Back to the snippets by the button of the row at the top. */
async function back(app) {
  await app.click('[data-phone-back]');
  await app.waitFor('[data-phone-notes]', 5000);
  await sleep(200);
}

/** The paragraphs of the text of the snippet shown: their kind, whether ticked, and their words. */
const paragraphs = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll(arguments[0] + ' > p')).map((p) => ({
       kind: p.dataset.kind ?? 'text', done: p.hasAttribute('data-done'),
       // The words alone: not the label the editor draws at the head of a run of points.
       text: Array.from(p.childNodes).filter((n) => !(n.nodeType === 1 && n.getAttribute('contenteditable') === 'false')).map((n) => n.textContent).join('') }));`,
    TEXT,
  );

/** Whether what has the focus is in the text of the snippet. */
const inText = (app) =>
  app.exec(`return !!document.activeElement?.closest?.(arguments[0]);`, TEXT);

/** Presses the box of the point to tick whose words hold these, where the style sheet draws it. */
async function pressBox(app, words) {
  const at = await app.exec(
    `const p = Array.from(document.querySelectorAll(arguments[0] + ' p[data-kind="todo"]'))
       .find((e) => e.textContent.includes(arguments[1]));
     if (!p) return null;
     p.scrollIntoView({ block: 'center' });
     const r = p.getBoundingClientRect();
     const s = getComputedStyle(p);
     const em = parseFloat(s.fontSize);
     return { x: Math.round(r.left + parseFloat(s.paddingLeft) - 0.7 * em), y: Math.round(r.top + 0.8 * em) };`,
    TEXT,
    words,
  );
  if (!at) throw new Error(`no point to tick holds ${words}`);
  await app.cmd('POST', '/actions', {
    actions: [
      {
        type: 'pointer',
        id: 'mouse',
        parameters: { pointerType: 'mouse' },
        actions: [
          { type: 'pointerMove', origin: 'viewport', x: at.x, y: at.y },
          { type: 'pointerDown', button: 0 },
          { type: 'pointerUp', button: 0 },
        ],
      },
    ],
  });
  await app.cmd('DELETE', '/actions');
}

/** The tags of the snippet shown. */
const tags = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('[data-tag]')).map((c) => c.dataset.tag);`);

/** The lines under From, by their marks: the source's id and what its line says it is called. */
const chips = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('[data-phone-source]')).map((c) => c.dataset.phoneSource + ':' + (c.querySelector('.line-value')?.textContent.trim() ?? ''));`,
  );

/** What kind of source each line under From says. */
const kinds = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('[data-phone-source] .line-name')).map((c) => c.textContent.trim());`,
  );

/** Whether nothing lies outside the window: the page is not wider, and every button of the rows is within it. */
const fits = (app) =>
  app.exec(
    `const w = window.innerWidth;
     const out = Array.from(document.querySelectorAll('[data-phone-bar] button, [data-phone-tools] button'))
       .filter((b) => { const r = b.getBoundingClientRect(); return r.left < 0 || r.right > w + 0.5; })
       .map((b) => b.getAttribute('aria-label') ?? b.textContent.trim());
     return { width: w, scroll: document.documentElement.scrollWidth, out };`,
  );

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-phone-note-'));
let phone;
try {
  phone = await App.launch({ args: ['--phone'], width: 412, height: 915, dataDir, keepData: true });
  await phone.installErrorHook();
  await phone.waitFor('[data-phone-notes]', 15000);

  // ---- 1. a snippet opened from the list, and its name ----
  const first = await makeNote(phone, { words: 'Seen at the Acropolis' });
  await openNote(phone, first);
  check('a note opens from the list', await phone.exists(`[data-phone-note="${first}"]`));
  const given = await phone.exec(`return document.querySelector('[data-phone-name]').value`);
  check(
    'a snippet made with no name is named by the time',
    /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}( \d+)?$/.test(given),
    given,
  );
  await phone.click('[data-phone-name]');
  // The name there is replaced, not added to.
  await phone.keys(['Control', 'a']);
  await phone.keys('Owls of Athens');
  await sleep(400);
  await back(phone);
  // Read from the page: the driver's text of an element leaves out the row's title.
  const row = await phone.exec(`return document.querySelector('[data-phone-row="${first}"]')?.textContent ?? ''`);
  check('the row of the list has the name written', row.includes('Owls of Athens'), row);
  await openNote(phone, first);
  await phone.screenshot('phone-note-1-opened');

  // ---- 2. the row of tools ----
  await phone.click(TEXT);
  await phone.keys(['Control', 'End']);
  await phone.press('Enter');
  await phone.keys('Plain ');
  await phone.click('[data-phone-tool="bold"]');
  await phone.keys('strong');
  await phone.click('[data-phone-tool="bold"]');
  await phone.keys(' plain');
  await sleep(300);
  const bold = await phone.exec(
    `return Array.from(document.querySelectorAll(arguments[0] + ' strong')).map((s) => s.textContent).join('|');`,
    TEXT,
  );
  check('Bold, words, Bold: the middle words are bold', bold === 'strong', bold);
  check('the cursor stayed in the text', await inText(phone));
  const boldOn = await phone.attr('[data-phone-tool="bold"]', 'aria-pressed');
  check('Bold is shown as off again', boldOn === 'false', String(boldOn));

  await phone.press('Enter');
  await phone.click('[data-phone-tool="list"]');
  await phone.keys('Bread');
  await phone.press('Enter');
  await phone.keys('Olives');
  await sleep(300);
  let got = await paragraphs(phone);
  const items = got.filter((p) => p.kind === 'item').map((p) => p.text);
  check('List: two points', items.join('|') === 'Bread|Olives', JSON.stringify(got));
  check('List is shown as on', (await phone.attr('[data-phone-tool="list"]', 'aria-pressed')) === 'true');

  await phone.press('Enter');
  await phone.click('[data-phone-tool="todo"]');
  await phone.keys('Feed the owl');
  await sleep(900);
  await pressBox(phone, 'Feed the owl');
  await sleep(300);
  got = await paragraphs(phone);
  const point = got.find((p) => p.text === 'Feed the owl');
  check('To do: a point to tick, ticked by a press on its box', point?.kind === 'todo' && point.done, JSON.stringify(point));
  await phone.screenshot('phone-note-2-tools');

  await phone.click('[data-phone-tool="undo"]');
  await sleep(300);
  got = await paragraphs(phone);
  const untick = got.find((p) => p.text === 'Feed the owl');
  check('Undo takes the last away: the tick', untick?.kind === 'todo' && !untick.done, JSON.stringify(untick));

  // ---- 3. tags ----
  await phone.click('[data-tag-field]');
  await phone.keys('owls');
  await phone.press('Enter');
  await phone.keys('athena,');
  await sleep(200);
  // As a phone's keyboard sends a comma: in the words, with no key for it.
  await phone.exec(
    `const f = document.querySelector('[data-tag-field]');
     f.value = 'pallas,';
     f.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: ',' }));
     return true;`,
  );
  await sleep(200);
  let shownTags = await tags(phone);
  check('tags added by Enter, by a comma typed, and by a comma in the words', ['athena', 'owls', 'pallas'].every((t) => shownTags.includes(t)), shownTags.join(', '));
  await phone.click('[data-tag="owls"] button');
  await sleep(200);
  shownTags = await tags(phone);
  check('a tag taken away by its x', !shownTags.includes('owls') && shownTags.length === 2, shownTags.join(', '));

  // ---- 4. the box ----
  await phone.click('[data-phone-box]');
  await phone.waitFor('[data-phone-boxes]', 3000);
  await phone.screenshot('phone-note-3-boxes');
  await phone.click('[data-phone-box-name]');
  await phone.keys('Later');
  await phone.click('[data-phone-box-new]');
  await phone.waitGone('[data-phone-boxes]', 3000).catch(() => {});
  const box = await phone.text('[data-phone-box]');
  check('New box: the note is in it, and the sheet closed', box.includes('Later') && !(await phone.exists('[data-phone-boxes]')), box);

  // ---- 5. a picture, beside the snippet ----
  await phone.execAsync(`await window.__glaukopisPhone.picture('dot.png', arguments[0]);`, PNG);
  const said5 = await until('the message that a picture was added', async () => {
    const now = await phone.exec(
      `return [...document.querySelectorAll('.toaster .message')].map((m) => m.textContent.trim());`,
    );
    return now.includes('Picture added') ? now : null;
  }, 10000).catch(() => []);
  check('a picture put in by the hook: the message at the foot says it was added', said5.includes('Picture added'), said5.join(' | '));
  check('and it is not in the text of the snippet', !(await phone.exists(`${TEXT} figure`)));
  const show = await phone.findByText('.toaster button.action', 'Show').catch(() => null);
  check('the message has Show', !!show);
  if (show) {
    await phone.click(show);
    await phone.waitFor('[data-phone-picture]', 5000).catch(() => {});
  }
  const image = await phone.exec(
    `const note = document.querySelector('[data-phone-note]');
     const picture = note?.querySelector('[data-phone-picture]');
     const from = note?.querySelector('[data-phone-source] .line-value')?.textContent.trim() ?? null;
     const way = note?.querySelector('[data-phone-known-line="way"] .line-value')?.textContent.trim() ?? null;
     return { id: note?.dataset.phoneNote ?? null, name: note?.querySelector('[data-phone-name]')?.value ?? '',
              picture: !!picture?.querySelector('img'), text: !!note?.querySelector('[data-phone-text]'), from, way,
              tools: [...document.querySelectorAll('[data-phone-tool]')].map((b) => b.dataset.phoneTool) };`,
  );
  check('Show opens an image snippet: its picture, and no text to write in', image.picture && !image.text && image.id !== first, JSON.stringify(image));
  check(
    'named by the time, with the file as its source and how it came told under About',
    /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}( \d+)?$/.test(image.name) && image.from === 'dot.png' && image.way === 'A file',
    JSON.stringify(image),
  );
  check('and the row of tools has Picture, Photograph and Undo alone', image.tools.join(',') === 'file,photograph,undo', image.tools.join(','));
  await phone.screenshot('phone-note-4-picture');
  // The arrow leads back to the snippet it was made beside, and once more to the list.
  await phone.click('[data-phone-back]');
  await phone.waitFor(`[data-phone-note="${first}"]`, 5000);
  await sleep(300);
  await back(phone);
  await sleep(1200);
  check('the row of the list shows the picture small, and the row of the text none', (await phone.exists(`[data-phone-row="${image.id}"] img`)) && !(await phone.exists(`[data-phone-row="${first}"] img`)));

  // ---- 6. where a snippet came from, and the sheet of its source ----
  await openNote(phone, first);
  check('a snippet that has no source has no From', !(await phone.exists('[data-phone-sources]')));
  const wrote = await phone.exec(`return document.querySelector('[data-phone-known-line="way"] .line-value')?.textContent.trim() ?? null`);
  check('and About says how it came: Written', wrote === 'Written', String(wrote));
  await back(phone);
  const second = await makeNote(phone, {
    words: 'The owl of Athena was a sign of wisdom.',
    source: { url: 'https://owls.example/athena', title: 'The owl of Athena' },
  });
  await openNote(phone, second);
  let said = await chips(phone);
  check('a snippet with a page as its source: a line under From says its title', said.length === 1 && said[0].endsWith(':The owl of Athena'), said.join(' | '));
  check('and what the source is: Web page', (await kinds(phone)).join('|') === 'Web page', (await kinds(phone)).join('|'));
  await phone.click('[data-phone-source]');
  await phone.waitFor('[data-phone-source-sheet]', 3000);
  await phone.click('[data-phone-source-title]');
  await phone.keys(['Control', 'a']);
  await phone.keys('Athena’s owl');
  await phone.screenshot('phone-note-5-source');
  await phone.click('[data-phone-source-apply]');
  await phone.waitGone('[data-phone-source-sheet]', 3000).catch(() => {});
  said = await until('the line of the changed title', async () => {
    const now = await chips(phone);
    return now.some((c) => c.endsWith(':Athena’s owl')) ? now : null;
  }, 4000).catch(async () => chips(phone));
  check('a title changed: the line says it', said.length === 1 && said[0].endsWith(':Athena’s owl'), said.join(' | '));
  await back(phone);

  // ---- 7. More: Delete, and Undo; Redo ----
  await openNote(phone, first);
  await phone.click('[data-phone-more]');
  await phone.waitFor('[data-phone-delete]', 3000);
  await phone.screenshot('phone-note-6-more');
  await phone.click('[data-phone-delete]');
  await phone.waitFor('[data-phone-notes]', 4000);
  await sleep(300);
  check('Delete: the notes, without it', !(await phone.exists(`[data-phone-row="${first}"]`)));
  const undoLine = await phone.findByText('.toaster button.action', 'Undo').catch(() => null);
  check('the line that says it has Undo', !!undoLine);
  if (undoLine) {
    await phone.click(undoLine);
    await phone.waitFor(`[data-phone-row="${first}"]`, 4000).catch(() => {});
  }
  check('Undo brings it back', await phone.exists(`[data-phone-row="${first}"]`));

  await openNote(phone, first);
  await phone.click('[data-tag-field]');
  await phone.keys('again');
  await phone.press('Enter');
  await sleep(800);
  await phone.click('[data-phone-tool="undo"]');
  await sleep(300);
  check('Undo in the row takes the tag away', !(await tags(phone)).includes('again'));
  await phone.click('[data-phone-more]');
  await phone.waitFor('[data-phone-redo]', 3000);
  const redoOff = await phone.exec(`return document.querySelector('[data-phone-redo]').disabled;`);
  check('Redo is there to be pressed after an undo', redoOff === false);
  await phone.click('[data-phone-redo]');
  await sleep(300);
  check('Redo brings the tag back', (await tags(phone)).includes('again'));

  // ---- 8. a snippet deleted while it is shown ----
  await phone.execAsync(`window.__glaukopisPhone.remove(arguments[0]);`, first);
  await phone.waitFor('[data-phone-notes]', 4000).catch(() => {});
  check('a note deleted while it is shown: the view goes back', (await phone.exists('[data-phone-notes]')) && !(await phone.exists('[data-phone-note]')));

  const errors = await phone.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
  await phone.close();
  phone = null;

  // ---- 9. at 320 by 568 ----
  phone = await App.launch({ args: ['--phone'], width: 320, height: 568, dataDir, keepData: true });
  await phone.installErrorHook();
  await phone.waitFor('[data-phone-notes]', 15000);
  await openNote(phone, second);
  await phone.click(TEXT);
  await sleep(300);
  const narrow = await fits(phone);
  check('at 320, nothing lies outside the window', narrow.scroll <= narrow.width && narrow.out.length === 0, JSON.stringify(narrow));
  await phone.screenshot('phone-note-7-narrow');
  await phone.click('[data-phone-box]');
  await phone.waitFor('[data-phone-boxes]', 3000);
  const sheet = await fits(phone);
  check('at 320, the sheet of the boxes lies within it', sheet.scroll <= sheet.width, JSON.stringify(sheet));
  await phone.screenshot('phone-note-8-narrow-boxes');
  // Back closes the sheet, and once more leaves the snippet for the list.
  await hookBack(phone);
  await hookBack(phone);
  const picture = await phone.exec(`return [...document.querySelectorAll('[data-phone-row]')].find((r) => r.querySelector('img'))?.dataset.phoneRow ?? null`);
  if (picture) {
    await openNote(phone, picture);
    await sleep(500);
    const wide = await phone.exec(
      `const w = window.innerWidth;
       const r = document.querySelector('[data-phone-picture]')?.getBoundingClientRect();
       return { w, left: r?.left ?? null, right: r?.right ?? null, scroll: document.documentElement.scrollWidth };`,
    );
    check(
      'at 320, the picture of an image snippet is within the window, and the page does not scroll sideways',
      wide.left !== null && wide.left >= -0.5 && wide.right <= wide.w + 0.5 && wide.scroll <= wide.w,
      JSON.stringify(wide),
    );
    await phone.screenshot('phone-note-9-narrow-picture');
  } else check('at 320, an image snippet is in the list', false);
  const narrowErrors = await phone.pageErrors();
  check('no errors in the page at 320', narrowErrors.length === 0, narrowErrors.join(' | '));
} catch (error) {
  check('the script ran to its end', false, error.stack ?? String(error));
  await phone?.screenshot('phone-note-9-failed').catch(() => {});
} finally {
  await phone?.close().catch(() => {});
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(`${dataDir}-config`, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok).length;
console.log(`${checks.length - failed} of ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
