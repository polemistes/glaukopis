// What the app that collects collects (docs/plans/the-inbox-on-the-phone.md),
// through `glaukopis --phone` at 412 by 915, in no home: each thing is made
// a document in the folder of the Inbox that receives. Before the role
// starts, a thing is laid into its inbox as the Android part lays what is
// shared while the app runs: a subject, words, and a picture under files/
// by the SHA-256 of what it holds. The role starts at the Inbox: the thing
// is a document there of a part for the words and a part for the picture
// (the subject names only an address shared alone), its picture byte for
// byte in the phone's library, listed by its name with its picture small,
// and opened it shows its text: each part under its name. New snippet: words
// written; the row over the keyboard is the one row of every text (record
// 0163), for a finger, in one line that cannot be scrolled: the kinds,
// Bold, Italic, Undo, Redo, More, Picture and Photograph, whole within the
// window at 412 and at 360; a word made bold by the button Bold, at one
// press, the text keeping the cursor; the highlighter reached through More,
// whose submenu opens at a press, the text keeping the cursor while the
// menus are open. Done: back at the Inbox, the text is the newest document,
// and opened it shows its words with the word bold and the highlight. A
// picture collected as the picker hands one over (the hook `collect`): a
// document of its own, listed with its picture small. The document of the
// thing shared chosen by a long press and deleted, after the question,
// which says the trash is on the computers: gone from the list. The
// settings have no section Collected (*Keep on the phone* / *Remove once
// sent*). Then at 320 by 568: nothing of the list lies outside the window.
// No errors in the page. Screenshots in
// e2e/output/phone-collect-<n>-<what>.png.

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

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
    await sleep(200);
  }
}

const invoke = (app, command, args = {}) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, command, args);

/** A long press, as a finger makes one: down, held most of a second, and up, where it was. */
async function hold(app, selector) {
  const id = await app.find(selector);
  await app.cmd('POST', '/actions', {
    actions: [{
      type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' },
      actions: [
        { type: 'pointerMove', origin: { 'element-6066-11e4-a52e-4f735466cecf': id }, x: 0, y: 0 },
        { type: 'pointerDown', button: 0 },
        { type: 'pause', duration: 800 },
        { type: 'pointerUp', button: 0 },
      ],
    }],
  });
  await app.cmd('DELETE', '/actions');
}

// The picture of one dot of `contract.rs`.
const DOT = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-phone-'));
const inbox = join(dataDir, 'notebook', 'inbox');
const shared = `${Date.now() - 60000}-a1b2c3d4`;
mkdirSync(join(inbox, shared, 'files'), { recursive: true });
writeFileSync(join(inbox, shared, 'files', sha(DOT)), DOT);
writeFileSync(
  join(inbox, shared, 'item.json'),
  JSON.stringify({
    kind: 'shared',
    title: 'An owl',
    when: new Date(Date.now() - 60000).toISOString(),
    text: 'Seen on the roof',
    files: [{ hash: sha(DOT), name: 'owl.png' }],
  }),
);

/** The documents listed in the folder shown, in their order, with whether each shows a picture small. */
const rows = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('[data-phone-row^="d:"]')).map((r) => ({
    id: r.dataset.phoneRow.slice(2), name: r.querySelector('[data-phone-document-name]')?.textContent.trim() ?? '',
    pictures: r.querySelectorAll('img').length }))`);
const inboxIds = () => (existsSync(inbox) ? readdirSync(inbox).filter((n) => !n.startsWith('.')) : []);

let phone;
try {
  phone = await App.launch({ args: ['--phone'], dataDir, keepData: true, width: 412, height: 915 });
  await phone.installErrorHook();
  await phone.waitFor('[data-phone-inbox]', 15000);

  // ---- the thing shared ----
  const list = () => invoke(phone, 'project_list');
  const owl = await until('the thing shared a document', async () => (await list()).find((p) => p.pictures?.length === 1 && p.words > 0 && p.maps?.length === 2), 15000).catch(() => null);
  check('the thing shared is a document in the Inbox, of its words and its picture', owl?.folder === 'inbox' && owl?.maps?.length === 2, JSON.stringify(owl));
  const owlFile = owl?.pictures?.[0] ? await invoke(phone, 'file_path', { hash: owl.pictures[0].replace(/\..*$/, '') }).catch(() => null) : null;
  check('the picture is in the phone\'s library byte for byte', !!owlFile && existsSync(owlFile) && sha(readFileSync(owlFile)) === sha(DOT), String(owlFile));
  const owlRow = await until('its row with its picture', async () => (await rows(phone)).find((r) => r.id === owl?.id && r.pictures === 1), 8000).catch(() => null);
  check('it is listed by its name with its picture small', !!owlRow && owlRow.name === owl.name, JSON.stringify(await rows(phone)));
  check('the phone\'s inbox no longer holds the thing', !inboxIds().includes(shared), inboxIds().join(', '));
  await phone.screenshot('phone-collect-1-shared');
  await phone.click(`[data-phone-row="d:${owl?.id}"]`);
  await phone.waitFor('[data-phone-document]', 10000);
  const owlOpened = await until('its texts', async () => phone.exec(
    `const t = document.querySelector('[data-phone-texts]');
     return t && t.textContent.includes('Seen on the roof') && t.querySelector('img') ? t.querySelectorAll('[data-phone-part-name]').length : null`,
  ), 8000).catch(() => null);
  check('opened, it is shown as its text: the words, then the picture, each part under its name', owlOpened === 2, String(owlOpened));
  await phone.screenshot('phone-collect-2-shared-opened');
  await phone.exec(`window.__glaukopisPhone.back()`);
  await phone.waitFor('[data-phone-inbox]', 8000);

  // ---- a text written ----
  await phone.click('[data-phone-write]');
  await phone.waitFor('[data-phone-write-place] .ProseMirror', 8000);
  await phone.click('[data-phone-write-place] .ProseMirror');
  await phone.keys('Grey-eyed Athena');
  await sleep(600);
  // The row over the keyboard is the one row of every text (record 0163), for a finger, with the phone's two at its end:
  // one line that cannot be scrolled, whole within the window (the addendum of 2026-12-01).
  const rowAt = () => phone.exec(
    `const row = document.querySelector('[data-phone-tools] [role="toolbar"]');
     const r = row.getBoundingClientRect();
     const right = (s) => row.querySelector(s)?.getBoundingClientRect().right ?? Infinity;
     return { finger: row.classList.contains('finger'), height: r.height, right: r.right, width: innerWidth,
       scroll: row.scrollWidth, client: row.clientWidth,
       picture: right('[data-phone-tool="file"]'), photograph: right('[data-phone-tool="photograph"]'),
       tools: ['[data-paragraph-kind]', '[data-mark="strong"]', '[data-mark="em"]', '[data-more]'].every((s) => row.querySelector(s)),
       under: ['[data-words-kind]', '[data-marks]', '[data-highlight]', '[data-insert]'].filter((s) => row.querySelector(s)).join(' '),
       phone: Array.from(row.querySelectorAll('[data-phone-tool]')).map((b) => b.dataset.phoneTool).join(' '),
       spelling: !!row.querySelector('[data-whitespace]') }`,
  );
  const whole = (row) => row.height < 60 && row.right <= row.width + 1 && row.picture <= row.width && row.photograph <= row.width && row.scroll <= row.client;
  const row = await rowAt();
  check('the row over the keyboard is the one row of the texts, for a finger', row.finger && row.tools && !row.spelling, JSON.stringify(row));
  check('the other menus are under More, not in the row', row.under === '', row.under);
  check('with Undo, Redo, Picture and Photograph of the phone', row.phone === 'undo redo file photograph', row.phone);
  check('in one line that lies within the window, Picture and Photograph in it, and cannot be scrolled', whole(row), JSON.stringify(row));
  await phone.screenshot('phone-collect-3-row');
  // As narrow as a phone is: 360 wide.
  await phone.cmd('POST', '/window/rect', { x: 0, y: 0, width: 360, height: 915 }).catch(() => {});
  await sleep(600);
  const narrow = await rowAt();
  check('at 360 too the row is whole within the window and cannot be scrolled', narrow.width <= 361 && whole(narrow), JSON.stringify(narrow));
  await phone.screenshot('phone-collect-4-row-360');
  await phone.cmd('POST', '/window/rect', { x: 0, y: 0, width: 412, height: 915 }).catch(() => {});
  await sleep(600);
  // A word made bold by the button Bold, at one press: the text keeps the cursor, so a phone's keyboard stays up.
  const selectWord = (word) => phone.exec(
    `const p = document.querySelector('[data-phone-write-place] .ProseMirror p');
     const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
     let n = walk.nextNode(); while (n && !n.data.includes(arguments[0])) n = walk.nextNode();
     const at = n.data.indexOf(arguments[0]);
     const r = document.createRange(); r.setStart(n, at); r.setEnd(n, at + arguments[0].length);
     const s = getSelection(); s.removeAllRanges(); s.addRange(r);`,
    word,
  );
  const inText = () => phone.exec(`return document.activeElement?.closest('[data-phone-write-place] .ProseMirror') != null`);
  await selectWord('Athena');
  await sleep(300);
  await phone.click('[data-phone-tools] [data-mark="strong"]');
  await sleep(300);
  check('Bold makes the word bold at one press, and the text still has the cursor',
    (await phone.exec(`return document.querySelector('[data-phone-write-place] .ProseMirror strong')?.textContent ?? ''`)) === 'Athena' && (await inText()));
  // The highlighter, through More: its submenu opens at a press, and the text keeps the cursor while the menus are open.
  await selectWord('Grey');
  await sleep(300);
  await phone.click('[data-phone-tools] [data-more]');
  await phone.waitFor('.menu', 3000).catch(() => {});
  const more = await phone.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((e) => e.textContent.trim())`);
  check('More holds Words kind, Marks, Highlight colour and Insert, and the text keeps the cursor', more.join(' | ') === 'Words kind | Marks | Highlight colour | Insert' && (await inText()), more.join(' | '));
  await phone.clickText('.menu [role="menuitem"]', 'Highlight colour');
  await until('the colours of the highlight', async () => (await phone.exec(`return document.querySelectorAll('.menu').length`)) === 2, 3000).catch(() => {});
  check('a press opens its submenu', (await phone.exec(`return document.querySelectorAll('.menu').length`)) === 2);
  await phone.clickText('.menu [role="menuitem"]', 'Green');
  await sleep(300);
  check('a colour chosen there stands behind the word, and the text still has the cursor',
    (await phone.exec(`const m = document.querySelector('[data-phone-write-place] .ProseMirror mark[data-ground]'); return m ? m.textContent : ''`)) === 'Grey' && (await inText()));
  await phone.screenshot('phone-collect-5-written');
  const before = new Set((await list()).map((p) => p.id));
  await phone.click('[data-phone-done]');
  await phone.waitFor('[data-phone-inbox]', 8000);
  const written = await until('the text a document', async () => (await list()).find((p) => !before.has(p.id) && p.words > 0), 15000).catch(() => null);
  check('Done makes the text a document in the Inbox', written?.folder === 'inbox' && (written?.description ?? '').includes('Grey-eyed Athena'), JSON.stringify(written));
  const order = await until('the text listed', async () => {
    const got = await rows(phone);
    return got[0]?.id === written?.id ? got : null;
  }, 8000).catch(() => null);
  check('back at the Inbox, it is the newest document of the list', !!order, JSON.stringify(await rows(phone)));
  await phone.screenshot('phone-collect-6-inbox');
  await phone.click(`[data-phone-row="d:${written?.id}"]`);
  await phone.waitFor('[data-phone-texts] .ProseMirror', 10000);
  const opened = await until('its words', async () => phone.exec(
    `const t = document.querySelector('[data-phone-texts]');
     return t && t.textContent.includes('Grey-eyed Athena') ? { bold: t.querySelector('strong')?.textContent ?? '', ground: t.querySelector('mark[data-ground]')?.textContent ?? '' } : null`,
  ), 8000).catch(() => null);
  check('opened, it shows its words, the word bold and the highlight kept', opened?.bold === 'Athena' && opened?.ground === 'Grey', JSON.stringify(opened));
  await phone.screenshot('phone-collect-7-opened');
  await phone.exec(`window.__glaukopisPhone.back()`);
  await phone.waitFor('[data-phone-inbox]', 8000);

  // ---- a picture, as the picker hands one over ----
  const [picked] = await phone.execAsync(
    `return await window.__glaukopisPhone.collect([{ name: 'plate.png', content: arguments[0] }]);`,
    DOT.toString('base64'),
  );
  const withPicture = await until('the picture in the list', async () => (await rows(phone)).find((r) => r.id === picked && r.pictures === 1), 10000).catch(() => null);
  check('a picture chosen is a document of its own, listed with its picture small', !!withPicture, JSON.stringify(await rows(phone)));
  const plate = (await list()).find((p) => p.id === picked);
  check("in the Inbox, the picture its top's own", plate?.folder === 'inbox' && plate?.pictures?.length === 1 && plate?.maps?.length === 0, JSON.stringify(plate));
  await phone.screenshot('phone-collect-8-picture');

  // ---- the document of the thing shared, deleted ----
  await hold(phone, `[data-phone-row="d:${owl?.id}"]`);
  await phone.waitFor('[data-phone-choosing]', 5000);
  check('a long press chooses it', (await phone.text('[data-phone-chosen-count]')).includes('1'), await phone.text('[data-phone-chosen-count]'));
  check('and opens nothing', await phone.exists('[data-phone-inbox]'));
  await phone.click('[data-phone-delete]');
  await phone.waitFor('dialog[open]', 5000);
  const question = await phone.exec(`return document.querySelector('dialog[open]').textContent`);
  check('the question says it goes to the trash on the computers', /trash of Glaukopis on your computers/.test(question), question);
  await phone.screenshot('phone-collect-9-delete');
  await phone.clickText('dialog[open] button', 'Delete document');
  await until('the document gone', async () => !(await rows(phone)).some((r) => r.id === owl?.id), 8000).catch(() => {});
  check('it is gone from the list and the phone', !(await rows(phone)).some((r) => r.id === owl?.id) && !(await list()).some((p) => p.id === owl?.id));

  // ---- the settings ----
  await phone.click('[data-phone-settings-open]');
  await phone.waitFor('[data-phone-settings]', 5000);
  const settingsText = await phone.text('[data-phone-settings]');
  check('the settings have no section Collected', !(await phone.exists('[data-phone-keeping]')) && !/Remove once sent|Keep on the phone/.test(settingsText), settingsText.slice(0, 200));
  await phone.screenshot('phone-collect-10-settings');
  await phone.click('[data-phone-back]');
  await phone.waitFor('[data-phone-inbox]', 5000);

  const errors = await phone.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
  await phone.close();

  // ---- a small phone ----
  phone = await App.launch({ args: ['--phone'], dataDir, keepData: true, width: 320, height: 568 });
  await phone.waitFor('[data-phone-row]', 15000);
  const wide = await phone.exec(`return Math.max(...Array.from(document.querySelectorAll('[data-phone-inbox] *')).map((e) => e.getBoundingClientRect().right))`);
  check('nothing of the list lies outside a window of 320', wide <= 321, String(wide));
  await phone.screenshot('phone-collect-11-small');
} catch (error) {
  check('the script ran to its end', false, error.stack ?? String(error));
} finally {
  await phone?.close().catch(() => {});
}

const failed = checks.filter((c) => !c.ok).length;
console.log(`${checks.length - failed} of ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
