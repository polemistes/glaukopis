// What the app that collects collects (stage 6 of
// docs/plans/a-general-writing-program.md), through `glaukopis --phone` at
// 412 by 915, in no home. Before the role starts, a thing is laid into its
// inbox as the Android part lays what is shared: words, and a picture under
// files/ by the SHA-256 of what it holds. The role starts: the thing is
// listed with its words and its picture small, *Not sent*. New snippet:
// words written; the row over the keyboard is the one row of every text
// (record 0163), for a finger, in one line that cannot be scrolled: the
// kinds, Bold, Italic, Undo, Redo, More, Picture and Photograph, whole
// within the window at 412 and at 360; a word made bold by the button Bold,
// at one press, the text keeping the cursor; the highlighter reached through
// More, whose submenu opens at a press, the text keeping the cursor while
// the menus are open. Done: back at the list, the text is the
// newest thing, a thing of the kind `note` in the inbox, the word bold. A picture collected as the picker
// hands one over (the hook `collect`): listed with its picture small. The
// thing shared deleted, after the question: gone from the list and the
// inbox. The settings: *Remove once sent* is kept in the settings file.
// Then at 320 by 568: nothing of the list lies outside the window. No
// errors in the page. Screenshots in e2e/output/phone-collect-<n>-<what>.png.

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

const things = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('[data-phone-thing]')).map((t) => ({
    id: t.dataset.phoneThing, text: t.textContent.replace(/\\s+/g, ' ').trim(),
    unsent: !!t.querySelector('[data-phone-unsent]'), pictures: t.querySelectorAll('img').length }))`);
const inboxIds = () => (existsSync(inbox) ? readdirSync(inbox).filter((n) => !n.startsWith('.')) : []);

let phone;
try {
  phone = await App.launch({ args: ['--phone'], dataDir, keepData: true, width: 412, height: 915 });
  await phone.installErrorHook();
  await phone.waitFor('[data-phone-collected]', 15000);

  // ---- the thing shared ----
  const first = await until('the thing shared and its picture', async () => {
    const list = await things(phone);
    return list.find((t) => t.id === shared && t.pictures === 1);
  });
  check('the thing shared is listed with its subject and words', first.text.includes('An owl') && first.text.includes('Seen on the roof'), first.text);
  check('with its picture small, and not sent', first.pictures === 1 && first.unsent);
  await phone.screenshot('phone-collect-1-shared');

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
  await phone.screenshot('phone-collect-2-row');
  // As narrow as a phone is: 360 wide.
  await phone.cmd('POST', '/window/rect', { x: 0, y: 0, width: 360, height: 915 }).catch(() => {});
  await sleep(600);
  const narrow = await rowAt();
  check('at 360 too the row is whole within the window and cannot be scrolled', narrow.width <= 361 && whole(narrow), JSON.stringify(narrow));
  await phone.screenshot('phone-collect-3-row-360');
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
  await phone.screenshot('phone-collect-4-written');
  await phone.click('[data-phone-done]');
  await phone.waitFor('[data-phone-collected]', 8000);
  const afterText = await until('the text in the list', async () => {
    const list = await things(phone);
    return list[0]?.text.includes('Grey-eyed Athena') ? list : null;
  });
  check('the text is the newest thing in the list, not sent', afterText[0].unsent, afterText[0].text);
  const note = inboxIds().find((id) => id !== shared && JSON.parse(readFileSync(join(inbox, id, 'item.json'), 'utf8')).kind === 'note');
  check('it is a thing of the kind note in the inbox', !!note, inboxIds().join(', '));
  check('with the word bold in its text', !!note && JSON.stringify(JSON.parse(readFileSync(join(inbox, note, 'item.json'), 'utf8')).doc ?? {}).includes('"strong"'));

  // ---- a picture, as the picker hands one over ----
  const picked = await phone.execAsync(
    `return await window.__glaukopisPhone.collect([{ name: 'plate.png', content: arguments[0] }]);`,
    DOT.toString('base64'),
  );
  const withPicture = await until('the picture in the list', async () => {
    const list = await things(phone);
    return list.find((t) => t.id === picked && t.pictures === 1);
  });
  check('a picture chosen is a thing of its own, shown small', !!withPicture);
  await phone.screenshot('phone-collect-5-picture');

  // ---- the thing shared deleted ----
  await phone.click(`[data-phone-thing="${shared}"] [data-phone-thing-delete]`);
  await phone.waitFor('dialog', 5000);
  const question = await phone.exec(`return document.querySelector('dialog').textContent`);
  check('the question says it will not reach the computers', /will not reach your computers/.test(question), question);
  await phone.clickText('dialog footer button', 'Delete');
  await until('the thing gone', async () => !(await things(phone)).some((t) => t.id === shared));
  check('it is gone from the list and the inbox', !inboxIds().includes(shared), inboxIds().join(', '));

  // ---- the settings ----
  await phone.click('[data-phone-settings-open]');
  await phone.waitFor('[data-phone-keeping]', 5000);
  await phone.clickText('[data-phone-keeping] button', 'Remove once sent');
  await until('the setting kept', async () => {
    try {
      return JSON.parse(readFileSync(join(dataDir, 'settings.json'), 'utf8')).collectorKeep === false;
    } catch {
      return false;
    }
  });
  check('Remove once sent is kept in the settings', true);
  await phone.screenshot('phone-collect-6-settings');

  const errors = await phone.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
  await phone.close();

  // ---- a small phone ----
  phone = await App.launch({ args: ['--phone'], dataDir, keepData: true, width: 320, height: 568 });
  await phone.waitFor('[data-phone-thing]', 15000);
  const wide = await phone.exec(`return Math.max(...Array.from(document.querySelectorAll('[data-phone-collected] *')).map((e) => e.getBoundingClientRect().right))`);
  check('nothing of the list lies outside a window of 320', wide <= 321, String(wide));
  await phone.screenshot('phone-collect-7-small');
} catch (error) {
  check('the script ran to its end', false, error.stack ?? String(error));
} finally {
  await phone?.close().catch(() => {});
}

const failed = checks.filter((c) => !c.ok).length;
console.log(`${checks.length - failed} of ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
