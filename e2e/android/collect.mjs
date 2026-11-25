// What is caught in the app itself on the emulator (stage 3 of
// docs/plans/an-app-for-android.md; stage 5 of docs/plans/snippets-and-stacks.md,
// *Catching on the phone*): New snippet on the icon held down, and the row of
// ways at the foot of the snippets, each pressed by taps and its presses
// counted, so that none grows.
//
// New snippet asked for as the icon's shortcut asks, with the app not running
// (its page ended): a new snippet with Done and the keyboard up; Back: the app
// is left, and the snippet, left empty, is not kept. With the app behind: a
// new snippet, a word typed, Done: the app is left, and the snippet is in the
// list when the app is opened. Write: the keyboard up, words typed, Done: the
// snippets, the words at the top (two presses). Photograph: Android asks once
// whether the app may use the camera (wry's chrome client asks, at run time),
// and the camera screen of the page's own opens, with what the emulator's
// camera gives written down; the shutter three times, the count says 3
// photographs, the last shown small pressed and deleted, the count says 2, the
// shutter once more, Done: a stack of three image snippets at the top, each
// photographed (six presses for four photographs, the deleting apart).
// Photograph where the camera screen was found too small (said so in the
// page's own memory, as a phone whose camera is too small leaves it): the
// emulator's own camera app at once, its Shutter and its Done, and an image
// snippet of the photograph at the top (one press, and the camera app's own).
// Picture: two pictures chosen in the system's picker by taps (Android's
// photo picker: the first two pressed, then Done): a stack of two at the top
// (one press, and the picker's own).
// Run with the new emulator up and the debug app installed:
//   node e2e/android/collect.mjs
// Screenshots in e2e/output/android-collect-<n>-<what>.png.

import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PACKAGE, adb, endPage, inFront, onScreen, page, screenshot, shell, sleep, start, tap, tapWords, until } from './device.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push(ok);
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const keyboardUp = async () =>
  /mInputShown=true|isInputViewShown=true/.test(await shell('dumpsys input_method | grep -E "mInputShown|isInputViewShown"'));
const newNote = () => shell(`am start -a org.glaukopis.app.NEW_NOTE -n ${PACKAGE}/.StartActivity`);
const front = async () => (await inFront()) === PACKAGE;

let port = 9370;
/** One connection to the page for each process of the app; where the page begins on the screen is found once, at the snippets. */
let connected = null;
async function withPage(fn) {
  const pid = (await shell(`pidof ${PACKAGE} || true`)).trim();
  if (!connected || connected.pid !== pid) {
    connected?.p.close();
    const p = await page(port++);
    connected = { pid, p, measured: false };
  }
  return fn(connected.p);
}
async function measure() {
  await withPage(async (p) => {
    if (connected.measured) return;
    await until(() => p.evaluate(`!!document.querySelector('[data-phone-notes]')`), 'the notes', 15000);
    await p.middle('[data-phone-notes] [data-phone-ways]');
    connected.measured = true;
  });
}
const evaluate = (expression) => withPage((p) => p.evaluate(expression));
const notesShown = () => withPage((p) => until(() => p.evaluate(`!!document.querySelector('[data-phone-notes]')`), 'the notes', 15000));
/** The rows of the list, a snippet's or a stack's, in their order. */
const rows = () =>
  evaluate(`Array.from(document.querySelectorAll('[data-phone-row], [data-phone-stack-row]')).map((r) => ({
    id: r.dataset.phoneRow ?? r.dataset.phoneStackRow,
    stack: r.hasAttribute('data-phone-stack-row'),
    words: r.textContent.replace(/\\s+/g, ' ').trim(),
    picture: !!r.querySelector('img'),
  }))`);
let presses = 0;
/** Taps what the page shows by its selector, counted as a press of the writer's. */
async function press(selector) {
  await withPage(async (p) => {
    const at = await p.middle(selector);
    await tap(at.x, at.y);
  });
  presses++;
  await sleep(600);
}
const count = () => evaluate(`document.querySelector('[data-phone-camera-count]')?.textContent.trim() ?? ''`);

// ---- anew ----
await shell(`pm clear ${PACKAGE}`).catch(() => {});
await start();
await notesShown();
await measure();
check('the shortcut New snippet is named by the system', (await shell('dumpsys shortcut')).includes('new_note'));

// ---- 1. New snippet, the app not running ----
// Where a round of WorkManager keeps the process after the task is gone, it is stopped.
await endPage().catch(() => shell(`am force-stop ${PACKAGE}`));
await newNote();
await until(() => evaluate(`!!document.querySelector('[data-phone-note] [data-phone-done]')`), 'a new snippet with Done', 20000);
await sleep(1500);
check('New snippet with the app not running: a new snippet with Done, and the keyboard up', await keyboardUp());
await screenshot('collect-1-new-snippet');
await shell('input keyevent 4');
await sleep(800);
if (await front()) {
  // The first Back put the keyboard away.
  await shell('input keyevent 4');
  await sleep(1200);
}
check('Back: the app is left', !(await front()), await inFront());

// ---- 2. New snippet, the app behind, a word and Done ----
await newNote();
await until(() => evaluate(`!!document.querySelector('[data-phone-note] [data-phone-done]')`), 'a new snippet with Done', 20000);
await sleep(1500);
await shell('input text Tawny');
await sleep(800);
connected.measured = true;
await press('[data-phone-done]');
await sleep(1200);
check('Done from a new snippet asked for from outside: the app is left', !(await front()), await inFront());
await shell(`am start -n ${PACKAGE}/.StartActivity`);
await notesShown();
await sleep(800);
let listed = await rows();
check('the snippet written is in the list, and the one left empty is not', listed.length === 1 && listed[0].words.includes('Tawny'), JSON.stringify(listed));

// ---- 3. Write ----
presses = 0;
await press('[data-phone-way="write"]');
await until(() => evaluate(`!!document.querySelector('[data-phone-note] [data-phone-done]')`), 'the new snippet', 10000);
await sleep(1200);
check('Write: a new snippet with the keyboard up', await keyboardUp());
await shell('input text Barn%sowl');
await sleep(800);
await press('[data-phone-done]');
await notesShown();
await sleep(800);
listed = await rows();
check('Done: the snippets, the one written at the top', listed[0]?.words.includes('Barn owl'), JSON.stringify(listed[0]));
check('Write takes two presses', presses === 2, String(presses));

// ---- 4. Photograph, the camera screen ----
presses = 0;
await press('[data-phone-way="photograph"]');
// Android asks once, for the web view's camera, by wry's chrome client.
const asked = await until(async () => (await onScreen()).find((n) => /While using the app/.test(n.text)), 'Android asking for the camera', 15000).catch(() => null);
check('Android asks whether the app may use the camera, the first time', !!asked);
await screenshot('collect-2-camera-asked');
if (asked) {
  await tap(asked.x, asked.y);
  await sleep(2000);
}
const mode = await until(() => evaluate(`document.querySelector('[data-phone-camera]')?.dataset.phoneCamera ?? null`).then((m) => (m && m !== 'opening' ? m : null)), 'the camera screen', 20000).catch(() => null);
const gives = await evaluate(`(async () => {
  const t = document.querySelector('[data-phone-camera] video')?.srcObject?.getVideoTracks?.()[0];
  const s = t?.getSettings?.() ?? {};
  return JSON.stringify({ width: s.width, height: s.height, label: t?.label ?? null });
})()`);
console.log(`      the emulator's camera, as the camera screen has it: ${gives}`);
check('the camera screen of the page’s own is open', mode === 'open', String(mode));
for (let i = 0; i < 3; i++) await press('[data-phone-shutter]');
await until(async () => (await count()) === '3 photographs', 'three photographs', 15000).catch(() => {});
check('the shutter three times: the count says 3 photographs, the last shown small', (await count()) === '3 photographs' && (await evaluate(`!!document.querySelector('[data-phone-camera-last] img')`)), await count());
await screenshot('collect-3-camera');
const pressesBefore = presses;
await press('[data-phone-camera-last]');
await press('[data-phone-camera-delete]');
presses = pressesBefore;
check('the last looked at and deleted: 2 photographs', (await count()) === '2 photographs', await count());
await press('[data-phone-shutter]');
await sleep(1500);
await press('[data-phone-camera-done]');
await notesShown();
listed = await until(async () => {
  const r = await rows();
  return r[0]?.stack ? r : null;
}, 'a stack at the top', 30000).catch(() => rows());
check('Done: a stack of the photographs at the top of the list', listed[0]?.stack && /3/.test(listed[0].words), JSON.stringify(listed[0]));
check('Photograph takes one press, one for each photograph and one to end: six for four, the deleting apart', presses === 6, String(presses));
const stackWay = await evaluate(`(async () => {
  document.querySelector('[data-phone-stack-row]').click();
  await new Promise((r) => setTimeout(r, 800));
  const row = document.querySelector('[data-phone-stack] [data-phone-row]');
  row?.click();
  await new Promise((r) => setTimeout(r, 800));
  const way = document.querySelector('[data-phone-known-line="way"] .line-value')?.textContent.trim() ?? null;
  const picture = !!document.querySelector('[data-phone-picture] img');
  document.querySelector('[data-phone-back]')?.click();
  await new Promise((r) => setTimeout(r, 400));
  document.querySelector('[data-phone-back]')?.click();
  await new Promise((r) => setTimeout(r, 400));
  return { way, picture };
})()`);
check('each is an image snippet, said to be photographed', stackWay.way === 'Photographed' && stackWay.picture, JSON.stringify(stackWay));
await screenshot('collect-4-photographs');

// ---- 5. Photograph, where the camera screen was found too small ----
await evaluate(`localStorage.setItem('glaukopis-phone-camera', 'system'), true`);
presses = 0;
const before = (await rows()).length;
await press('[data-phone-way="photograph"]');
await until(async () => (await inFront()) === 'com.android.camera2', 'the camera app', 15000);
check('the emulator’s own camera app opens at once', (await inFront()) === 'com.android.camera2', await inFront());
await tapWords('Shutter', { said: true, exact: true, most: 15000 });
await tapWords('Done', { said: true, exact: true, most: 15000 }).catch(() => tapWords('Done', { exact: true }));
await until(front, 'the app again', 15000);
await notesShown();
listed = await until(async () => {
  const r = await rows();
  return r.length === before + 1 ? r : null;
}, 'the photograph in the list', 20000).catch(() => rows());
const shownSmall = await until(async () => ((await rows())[0]?.picture ? true : null), 'its picture in its row', 15000).catch(() => false);
check('its photograph is an image snippet at the top of the list, shown small', listed.length === before + 1 && !listed[0].stack && shownSmall, JSON.stringify(listed[0]));
check('one press, and the camera app’s own', presses === 1, String(presses));
await evaluate(`localStorage.removeItem('glaukopis-phone-camera'), true`);

// ---- 6. Picture ----
const scratch = mkdtempSync(join(tmpdir(), 'glaukopis-android-collect-'));
const dot = (b64) => Buffer.from(b64, 'base64');
writeFileSync(join(scratch, 'plate.png'), dot('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP4z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='));
writeFileSync(join(scratch, 'shard.png'), dot('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='));
// The pictures the emulator's media know of are these two alone: what earlier
// runs left (files since removed stand there as pictures that cannot be read)
// is forgotten first.
await shell('content delete --uri content://media/external/images/media').catch(() => {});
for (const name of ['plate.png', 'shard.png']) await adb('push', join(scratch, name), `/sdcard/Download/${name}`);
await shell('content call --uri content://media --method scan_volume --arg external_primary').catch(() => {});
await sleep(1500);
presses = 0;
const stacksBefore = (await rows()).filter((r) => r.stack).length;
await press('[data-phone-way="picture"]');
await until(async () => /documentsui|photopicker|providers\.media/.test(await inFront()), 'the picker', 15000);
console.log(`      the picker: ${await inFront()}`);
await sleep(2000);
await screenshot('collect-5-picker');
// Android's photo picker: the pictures by what they say to a reader of the
// screen, the first two pressed, then Done; the older picker of documents by
// the names of the files, the first held down.
const pictures = (await onScreen()).filter((n) => /^Photo|^Image/.test(n.said) || /plate|shard/.test(n.text));
if (pictures.length >= 2) {
  if (/documentsui/.test(await inFront())) await shell(`input swipe ${pictures[0].x} ${pictures[0].y} ${pictures[0].x} ${pictures[0].y} 1200`);
  else await tap(pictures[0].x, pictures[0].y);
  await sleep(800);
  await tap(pictures[1].x, pictures[1].y);
  await sleep(800);
  await tapWords('Done', { exact: true, most: 5000 }).catch(() => tapWords('Select', { exact: true }));
}
await until(front, 'the app again', 15000).catch(() => {});
await notesShown();
listed = await until(async () => {
  const r = await rows();
  return r.filter((x) => x.stack).length > stacksBefore ? r : null;
}, 'a stack of two at the top', 20000).catch(() => rows());
check('two pictures chosen: a stack of two at the top of the list', listed[0]?.stack && /2/.test(listed[0].words), JSON.stringify(listed[0]));
check('one press, and the picker’s own', presses === 1, String(presses));
await screenshot('collect-6-caught');
await shell('rm -f /sdcard/Download/plate.png /sdcard/Download/shard.png');
await shell('content delete --uri content://media/external/images/media').catch(() => {});

connected?.p.close();
const failed = checks.filter((ok) => !ok).length;
console.log(`\n${checks.length - failed} of ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
