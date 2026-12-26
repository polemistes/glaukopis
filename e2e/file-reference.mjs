// The reference of one file: the pane of a file that belongs
// to no reference offers Find its reference…, which opens a window of its
// own: what was read of the file, the works proposed with why, the words
// searched in a field, This one, Another reference… and New reference;
// choosing gives the file to the work, with Undo in the message after. The
// menu of one file has the same, among the tools of its pane in their order;
// that of several keeps Go through these N….
// And the going-through has the box Search by title where no number is
// found, never ticked when it opens.
//
// The services cannot be kept out of a run: a file whose name tells a work
// is searched for at them by the name's words. The checks are of a file
// matched to a work of the library, and of the window's look, not of what
// the services answer; the box of the going-through is not ticked.

import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';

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
    await sleep(120);
  }
}

// PDFs with nothing in them, so that only their names can say what they are.
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-file-reference-'));
const NAGY = 'Nagy 1979 - The Best of the Achaeans.pdf';
writeFileSync(join(desk, NAGY), '%PDF-1.4\n% by name\n%%EOF\n');
writeFileSync(join(desk, 'scan0001.pdf'), '%PDF-1.4\n% a scan\n%%EOF\n');

const app = await App.launch({ width: 1360, height: 880 });
try {
  await app.installErrorHook();
  const drop = (paths, x, y) =>
    app.execAsync(
      `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
       const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
       await emit('tauri://drag-enter', { paths: arguments[0], position });
       await emit('tauri://drag-over', { position });
       await emit('tauri://drag-drop', { paths: arguments[0], position });`,
      paths,
      x,
      y,
    );
  const middleOf = (selector) =>
    app.exec(
      `const r = document.querySelector(arguments[0]).getBoundingClientRect();
       return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`,
      selector,
    );
  const invoke = (cmd, args) => app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, cmd, args);
  const rows = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('[data-file-list] [data-hash]')).map((e) => ({
         hash: e.dataset.hash,
         name: e.querySelector('[data-cell="name"]')?.textContent.trim() || e.getAttribute('title') || '',
         // The reference by its short form, also once the style has written it.
         reference: (() => { const c = e.querySelector('[data-cell="reference"]'); return c?.dataset.short ?? c?.textContent.trim() ?? ''; })(),
       }))`,
    );
  const toasts = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('.toaster .toast')).map((e) => e.textContent.replace(/\\s+/g, ' ').trim())`,
    );
  const menuItems = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('[role="menu"] [role="menuitem"]')).map((e) => e.textContent.trim())`,
    );
  /** Waits until the window has found what it finds; the services may be asked. */
  const found = () => app.waitFor('dialog [data-find-reference][data-finding="no"] [data-proposals]', 40000);

  // ---- the library, and two files ----
  await app.go('#/library');
  await app.waitForText('h3', 'Your library is empty');
  const bib = readFileSync(join(root, 'e2e/fixtures/sample.bib'), 'utf8');
  await app.click('.split-more');
  await app.clickText('[role="menuitem"]', 'Paste references');
  await app.waitFor('dialog textarea');
  await app.exec(
    `const t = document.querySelector('dialog textarea');
     t.value = arguments[0];
     t.dispatchEvent(new Event('input', { bubbles: true }));`,
    bib,
  );
  await app.clickText('dialog footer button', 'Continue');
  await app.waitForText('dialog h2', 'Import references');
  await app.clickText('dialog footer button', 'Import');
  await app.waitGone('dialog', 10000);
  await app.list('Files');
  await app.clickText('[data-file-folders] .item.all', 'All files');
  await app.waitForText('h3', 'No files yet', 5000);
  const onView = await middleOf('.files-view .middle .body');
  await drop([join(desk, NAGY), join(desk, 'scan0001.pdf')], onView.x, onView.y);
  await until('the two files', async () => (await rows()).length === 2, 10000);
  const nagy = (await rows()).find((r) => r.name === NAGY);
  const scan = (await rows()).find((r) => r.name === 'scan0001.pdf');

  // ---- the pane of a file of no reference ----
  await app.click(`[data-file-list] [data-hash="${nagy.hash}"]`);
  await app.waitFor(`.file-pane[data-file="${nagy.hash}"]`, 5000);
  check(
    'the pane of a file of no reference has Find its reference…',
    (await app.text('.file-pane [data-find]').catch(() => '')).trim() === 'Find its reference…',
  );
  check('and Assign to a reference… beside it', await app.exists('.file-pane [data-assign]'));
  await app.screenshot('file-reference-0-pane');

  // ---- the window of one file ----
  await app.click('.file-pane [data-find]');
  await app.waitFor('dialog [data-find-reference]', 5000);
  check('the window is named for the file', /The reference of “Nagy 1979/.test(await app.text('dialog h2')));
  await found();
  const read = (await app.text('dialog [data-read]')).replace(/\s+/g, ' ');
  check('it says what was read of the file, from its name', /Achaeans/.test(read) && /Nagy/.test(read) && /1979/.test(read), read);
  const first = await app
    .exec(`return document.querySelector('dialog [data-option]')?.dataset.option ?? ''`)
    .catch(() => '');
  const why = await app
    .exec(`return document.querySelector('dialog [data-option="library"] [data-reasons]')?.textContent.replace(/\\s+/g, ' ').trim() ?? ''`)
    .catch(() => '');
  check('the work of the library stands first, as probable, named like it', first === 'library' && /probable/.test(why) && /named like it/.test(why), `${first}: ${why}`);
  check(
    'each proposal has This one',
    (await app.count('dialog [data-this-one]')) === (await app.count('dialog [data-option]')),
  );
  const words = await app.exec(`return document.querySelector('dialog [data-find-words]')?.value ?? ''`);
  check('the words searched stand in the field', /Achaeans/.test(words) && /Nagy/.test(words), words);
  check(
    'with Another reference… and New reference at the foot',
    (await app.exists('dialog [data-find-other]')) && (await app.exists('dialog [data-find-new]')),
  );
  await app.screenshot('file-reference-1-window');
  await app.setTheme('dark');
  await sleep(200);
  await app.screenshot('file-reference-1-window-dark');
  await app.setTheme('light');

  // This one: the file is given to the work, with Undo in the message after.
  await app.click('dialog [data-option="library"] [data-this-one]');
  await app.waitGone('dialog', 5000);
  const given = await until(
    'the message',
    async () => (await toasts()).find((t) => /Given to Nagy 1979/.test(t)),
    5000,
  ).catch(() => '');
  check('the message says to what it was given, with Undo', /Undo/.test(given), given);
  await until('the reference in the list', async () => (await rows()).find((r) => r.hash === nagy.hash)?.reference !== 'No reference', 5000).catch(() => {});
  const assigned = (await rows()).find((r) => r.hash === nagy.hash);
  check('the file belongs to the work', /Nagy/.test(assigned.reference), assigned.reference);
  check('and its pane is as it was, without Find its reference…', !(await app.exists('.file-pane [data-find]')));
  await app.clickText('.toaster .toast .action', 'Undo');
  await until('the file to be unassigned again', async () => (await rows()).find((r) => r.hash === nagy.hash)?.reference === 'No reference', 5000).catch(() => {});
  check('Undo takes it back', (await rows()).find((r) => r.hash === nagy.hash)?.reference === 'No reference');

  // ---- a file that says nothing of itself ----
  await app.click(`[data-file-list] [data-hash="${scan.hash}"]`);
  await app.waitFor(`.file-pane[data-file="${scan.hash}"] [data-find]`, 5000);
  await app.click('.file-pane [data-find]');
  await found();
  check('of a scan that says nothing, nothing is read', /Nothing could be read in it/.test(await app.text('dialog [data-read]')));
  check('and nothing found', await app.exists('dialog [data-nothing]'));
  check(
    'nothing was searched: the field is empty, and Search waits for words',
    (await app.exec(`return document.querySelector('dialog [data-find-words]').value`)) === '' &&
      (await app.exec(`return document.querySelector('dialog [data-find-search]').disabled`)),
  );
  await app.screenshot('file-reference-2-nothing');
  await app.press('Escape');
  await app.waitGone('dialog', 3000);

  // ---- the menus ----
  await app.click(`[data-file-list] [data-hash="${scan.hash}"]`);
  await app.waitFor(`.file-pane[data-file="${scan.hash}"] [data-actions]`, 5000);
  const ofPane = await app.exec(
    `return Array.from(document.querySelectorAll('.file-pane [data-actions] [data-action]')).map((e) => e.textContent.trim())`,
  );
  await app.rightClick(`[data-file-list] [data-hash="${scan.hash}"]`);
  await app.waitFor('[role="menu"]', 3000);
  await sleep(250);
  const ofOne = await menuItems();
  check(
    'the menu of one file has Find its reference… just before Assign to a reference…',
    ofOne.indexOf('Find its reference…') >= 0 && ofOne.indexOf('Find its reference…') + 1 === ofOne.indexOf('Assign to a reference…'),
    ofOne.join(' | '),
  );
  // One list of tools: the menu is the pane's tools, in their order, with the references' two.
  const menuTools = ofOne.filter((m) => m !== 'Find its reference…' && m !== 'Assign to a reference…');
  check(
    'and the tools of its pane, the same and in the same order',
    ofPane.length > 0 && ofPane.length === menuTools.length && ofPane.every((label, i) => menuTools[i].startsWith(label)),
    `${ofPane.join(' | ')} against ${menuTools.join(' | ')}`,
  );
  await app.press('Escape');
  await app.waitGone('[role="menu"]', 3000).catch(() => {});
  // Both chosen: the scan is, and the other is added with Ctrl held, as files.mjs chooses two.
  await app.click(`[data-file-list] [data-hash="${scan.hash}"]`);
  await app.exec(
    `const el = document.querySelector('[data-file-list] [data-hash="' + arguments[0] + '"]');
     const box = el.getBoundingClientRect();
     const common = { bubbles: true, cancelable: true, composed: true, clientX: box.left + box.width / 2, clientY: box.top + box.height / 2, view: window, ctrlKey: true, pointerType: 'mouse', isPrimary: true };
     el.dispatchEvent(new PointerEvent('pointerdown', { ...common, button: 0, buttons: 1 }));
     window.dispatchEvent(new PointerEvent('pointerup', { ...common, button: 0, buttons: 0 }));`,
    nagy.hash,
  );
  await until('the two to be chosen', () => app.exists('[data-go-through-chosen]'), 5000);
  await app.rightClick(`[data-file-list] [data-hash="${scan.hash}"]`);
  await app.waitFor('[role="menu"]', 3000);
  await sleep(250);
  const ofTwo = await menuItems();
  check('the menu of two keeps Go through these 2…', /Go through these 2/.test(ofTwo[0] ?? ''), ofTwo.join(' | '));
  await app.press('Escape');
  await app.waitGone('[role="menu"]', 3000).catch(() => {});

  // ---- dragged onto a reference that stands beside the files ----
  await app.click('.top [data-side-by-side]');
  await app.waitFor('.menu [role="menuitem"]', 3000);
  await sleep(200);
  await app.clickText('.menu [role="menuitem"]', 'References');
  await app.waitFor('[data-list-side="references"] [role="option"]', 8000);
  await sleep(300);
  const filesOf = async (id) => (await invoke('library_get', { id })).files.map((f) => f.name).sort();
  const target = await app.exec(`const r = document.querySelector('[data-list-side="references"] [role="option"]'); return { id: r.dataset.id, row: '[data-list-side="references"] [role="option"][data-id="' + r.dataset.id + '"]' }`);
  const had = await filesOf(target.id);
  const one = `[data-file-list] [data-hash="${scan.hash}"] [data-cell="name"]`;
  // Out of the selection of all, so that it is dragged alone.
  await app.click(`[data-file-list] [data-hash="${scan.hash}"]`);
  await app.drag(one, target.row);
  await until('the file to be given', async () => (await filesOf(target.id)).length === had.length + 1);
  check('a file dragged onto the row of a reference belongs to it', (await filesOf(target.id)).length === had.length + 1, (await filesOf(target.id)).join());
  const notice = await until('the notice', () => app.exec(`return Array.from(document.querySelectorAll('.toaster .toast')).map((e) => e.textContent.trim()).find((x) => /^One file added to/.test(x)) ?? null`), 5000).catch(() => null);
  check('and a notice says it', !!notice, String(notice));
  const said = await until('the row to say it', () => app.exec(`const t = document.querySelector('[data-file-list] [data-hash="' + arguments[0] + '"] [data-cell="reference"]')?.textContent.trim() ?? ''; return t && !/No reference/.test(t) ? t : null`, scan.hash), 5000).catch(() => '');
  check('the list of files says the reference at once', !!said, said);
  await app.click(target.row);
  await app.waitFor('[data-list-side="references"] .pane [data-add-files]', 5000);
  const second = await app.exec(`return Array.from(document.querySelectorAll('[data-list-side="references"] [role="option"]')).map((r) => r.dataset.id)[1]`);
  await app.click(`[data-list-side="references"] [role="option"][data-id="${second}"]`);
  await until('the pane of the second', () => app.exec(`return document.querySelector('[data-list-side="references"] [role="option"][aria-selected="true"]')?.dataset.id === arguments[0]`, second));
  await sleep(600);
  const hadSecond = (await filesOf(second)).length;
  await app.click(`[data-file-list] [data-hash="${scan.hash}"]`);
  await app.drag(one, '[data-list-side="references"] .pane header');
  await until('the file to be given to the second', async () => (await filesOf(second)).length === hadSecond + 1);
  check('onto what is said of a reference too, and the first keeps it', (await filesOf(target.id)).length === had.length + 1);
  await app.screenshot('file-reference-2b-dragged');
  // Several are asked about first.
  await app.exec(`document.querySelector('[data-file-list]').dispatchEvent(new KeyboardEvent('keydown', { key: 'a', code: 'KeyA', ctrlKey: true, bubbles: true }))`);
  await sleep(200);
  await app.drag(one, target.row);
  await app.waitFor('dialog[open]', 4000);
  const question = await app.exec(`return document.querySelector('dialog[open]').textContent.replace(/\\s+/g, ' ')`);
  check('several are asked about first', /^\s*Attach 2 files to “/.test(question), question.slice(0, 90));
  await sleep(300);
  await app.clickText('dialog[open] footer button', 'Cancel');
  await app.waitGone('dialog[open]', 3000);
  check('and not given where it is not said', (await filesOf(target.id)).length === had.length + 1);

  // ---- the box of the going-through ----
  await app.click('[data-go-through-chosen]');
  await app.waitFor('dialog [data-going="deciding"]', 20000);
  check(
    'the going-through has Search by title where no number is found, not ticked',
    (await app.exists('dialog [data-title-search-box]')) &&
      !(await app.exec(`return document.querySelector('dialog [data-title-search-box]').checked`)) &&
      /Search by title where no number is found/.test(await app.text('dialog [data-title-search]')),
  );
  check('and nothing was searched by title', !(await app.exists('dialog [data-sent]')));
  await app.screenshot('file-reference-3-going-through');
  await app.clickText('dialog footer button', 'Cancel');
  await app.waitGone('dialog', 3000);

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.slice(0, 3).join(' / '));
} catch (error) {
  console.error(error);
  console.error('page errors:', await app.pageErrors().catch(() => []));
  checks.push({ name: 'the script ran to its end', ok: false });
  await app.screenshot('file-reference-failure').catch(() => {});
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
