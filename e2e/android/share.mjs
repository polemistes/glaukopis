// What another app hands to Glaukopis on the emulator (stage 3 of
// docs/plans/an-app-for-android.md, part C; stage 5 of
// docs/plans/snippets-and-stacks.md, *A thing shared is kept silently*):
// Share and the menu over selected words, read by StartActivity and kept
// through the door, with nothing of Glaukopis opened.
//
// With the app not running (its page ended), words are shared with a
// subject: the launcher stays in front, the page of Glaukopis is not in front at
// any moment (StartActivity, which reads the share, is drawn as nothing), no
// press is asked; the notebook's document on the device holds
// the words, the way `shared` and the app it came from before the app is
// opened (read from the app's own folder), and the inbox is empty; started
// from the launcher, the snippets show it at the top, not looked at, named by
// its time, with no source, and its About says the app. An address with a
// subject: kept so, a snippet named by the subject whose source is the page.
// With the app behind the others (its page running): words shared, the app
// does not come to the front, and its page has them when it is brought to
// the front, with the app under About. The words of the selection's menu
// from the shell: kept so. Then once by taps in Chrome, on a page this script
// serves from this machine (through adb reverse, so that nothing is fetched
// from elsewhere): a word selected, the ⋮ of the menu over it, Glaukopis:
// Chrome stays in front, and its task holds no activity of Glaukopis; the
// word is a snippet. A picture shared by taps in the app of files: the app of
// files stays in front, an image snippet is in the list, and
// notebook/sharing of the app's folder is empty. A PDF shared so: no snippet,
// and what the screen says is written down. A share of nothing: the app does
// not come to the front. A picture larger than 50 MB: no snippet. Each share
// takes no press after Glaukopis is chosen.
// Run with the new emulator up and the debug app installed:
//   node e2e/android/share.mjs
// Screenshots in e2e/output/android-share-<n>-<what>.png.

import { createServer } from 'node:http';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  PACKAGE,
  adb,
  endPage,
  inFront,
  onScreen,
  page,
  processText,
  screenshot,
  share,
  shareFile,
  shell,
  sleep,
  start,
  tap,
  tapWords,
  until,
} from './device.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push(ok);
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

let port = 9350;
/** The rows of the snippets, as the page says them, once the snippets are shown: the title, the words, whether looked at, and every row's id. */
async function rows() {
  const p = await page(port++);
  try {
    await until(() => p.evaluate(`!!document.querySelector('[data-phone-notes]')`), 'the notes', 15000);
    await sleep(800);
    return await p.evaluate(`Array.from(document.querySelectorAll('[data-phone-row], [data-phone-stack-row]')).map((r) => ({
      id: r.dataset.phoneRow ?? r.dataset.phoneStackRow,
      stack: r.hasAttribute('data-phone-stack-row'),
      title: r.querySelector('[data-phone-row-title]')?.textContent.trim() ?? '',
      words: r.textContent.replace(/\\s+/g, ' ').trim(),
      unseen: r.hasAttribute('data-unseen'),
      picture: !!r.querySelector('img'),
    }))`);
  } finally {
    p.close();
  }
}

/** A snippet opened from the list, as the page shows it: its name, its words, its sources and its About. */
async function opened(id) {
  const p = await page(port++);
  try {
    await p.evaluate(`document.querySelector('[data-phone-row="${id}"]')?.click()`);
    await until(() => p.evaluate(`!!document.querySelector('[data-phone-note="${id}"]')`), 'the snippet', 10000);
    await sleep(500);
    const got = await p.evaluate(`(() => {
      const note = document.querySelector('[data-phone-note]');
      const line = (key) => note.querySelector('[data-phone-known-line="' + key + '"] .line-value')?.textContent.trim() ?? null;
      return {
        name: note.querySelector('[data-phone-name]')?.value ?? '',
        text: note.querySelector('[data-phone-text] .ProseMirror')?.textContent ?? '',
        sources: Array.from(note.querySelectorAll('[data-phone-source]')).map((s) => s.textContent.replace(/\\s+/g, ' ').trim()),
        picture: !!note.querySelector('[data-phone-picture] img'),
        way: line('way'),
        app: line('app'),
        device: line('device'),
      };
    })()`);
    await p.evaluate(`document.querySelector('[data-phone-back]')?.click()`);
    await sleep(400);
    return got;
  } finally {
    p.close();
  }
}

/** Which app is in front; none for a moment when Android has none resumed, as between two. */
const where = () => inFront().catch(() => '');
const front = async () => (await where()) === PACKAGE;
const home = async () => {
  await shell('input keyevent KEYCODE_HOME');
  await sleep(1200);
};
const back = () => shell('input keyevent 4');
const own = (command) => shell(`run-as ${PACKAGE} sh -c "${command}"`);
const sharing = () => own('ls -A files/data/notebook/sharing 2>/dev/null');
const inbox = () => own('ls -A files/data/notebook/inbox 2>/dev/null');
/** The notebook's document on the device, as bytes: its state and its log, read from the app's own folder. */
const documentBytes = async () => {
  const { stdout } = await import('node:child_process').then(({ execFile }) =>
    new Promise((done, failed) =>
      execFile(
        process.env.ADB || 'adb',
        ['-s', process.env.ANDROID_SERIAL || 'emulator-5584', 'exec-out', 'run-as', PACKAGE, 'sh', '-c', 'cat files/data/notebook/state.bin files/data/notebook/updates.log 2>/dev/null'],
        { encoding: 'buffer', maxBuffer: 256 * 1024 * 1024 },
        (error, stdout) => (error ? failed(error) : done({ stdout })),
      ),
    ),
  );
  return stdout;
};
const holds = (bytes, words) => bytes.includes(Buffer.from(words, 'utf8'));

/** Whether the page of Glaukopis is the activity in front: what StartActivity, drawn as nothing, starts where the app is opened. */
const pageInFront = async () =>
  /topResumedActivity=ActivityRecord\{\S+ \S+ org\.glaukopis\.app\/\.MainActivity/.test(
    await shell('dumpsys activity activities | grep -m1 topResumedActivity').catch(() => ''),
  );

/**
 * Whether the page of Glaukopis came to the front at any moment while `act`
 * and a while after it ran: asked again and again, so that a moment in front
 * is seen. StartActivity, which reads what was shared, is in front for that
 * moment, and is drawn as nothing.
 */
async function neverInFront(act, ms = 4000) {
  let seen = false;
  let done = false;
  const looking = (async () => {
    while (!done) {
      if (await pageInFront()) seen = true;
      await sleep(150);
    }
  })();
  await act();
  await sleep(ms);
  done = true;
  await looking;
  return !seen;
}

// ---- anew, the app's page ended ----
await shell(`pm clear ${PACKAGE}`).catch(() => {});
await start();
await rows();
await home();
await endPage();

// ---- 1. words with a subject, the app not running ----
const launcher = await where();
let quiet = await neverInFront(() => share({ text: 'Owls see in the dark.', subject: 'About owls' }));
check('words shared with the app not running: nothing of Glaukopis comes to the front, and no press is asked', quiet && (await where()) === launcher, await where());
await screenshot('share-1-words-kept');
let bytes = await documentBytes();
check(
  'before the app is opened, the notebook’s document holds the words, the way they came and the app they came from',
  holds(bytes, 'Owls see in the dark.') && holds(bytes, 'shared') && holds(bytes, 'Shell'),
  `${bytes.length} bytes`,
);
check('and the inbox is empty', !(await inbox()).trim(), await inbox());
await shell(`am start -n ${PACKAGE}/.StartActivity`);
let listed = await rows();
check('started from the launcher, the snippets show it at the top, not looked at', listed[0]?.words.includes('Owls see in the dark.') && listed[0].unseen, JSON.stringify(listed[0]));
let shown = await opened(listed[0].id);
check('it is named by its time, and the subject is nowhere in it', /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/.test(shown.name) && !shown.text.includes('About owls'), JSON.stringify(shown));
check('it has no source', shown.sources.length === 0, shown.sources.join(' | '));
check('its About says it was shared from an app, and which', shown.way === 'Shared from an app' && !!shown.app, JSON.stringify(shown));
console.log(`      the app Android said: ${shown.app}; the device: ${shown.device}`);
await screenshot('share-2-words-in-the-list');

// ---- 2. an address with a subject, the app not running ----
await home();
await endPage();
quiet = await neverInFront(() => share({ text: 'https://example.org/owls', subject: 'The owl of Athena' }));
check('an address shared: nothing of Glaukopis comes to the front', quiet, await where());
await shell(`am start -n ${PACKAGE}/.StartActivity`);
listed = await rows();
const address = listed.find((r) => r.title === 'The owl of Athena');
check('an address alone is a snippet named by the subject', !!address, JSON.stringify(listed.slice(0, 3)));
if (address) {
  shown = await opened(address.id);
  check('and its source is the page', shown.sources.some((s) => s.includes('The owl of Athena') || s.includes('example.org')), shown.sources.join(' | '));
}

// ---- 3. the app behind, its page running ----
await home();
const running = (await shell(`pidof ${PACKAGE} || true`)).trim();
quiet = await neverInFront(() => share({ text: 'Shared with the app behind.' }));
check('with the app behind, a share does not bring it to the front', quiet && !!running, await where());
check('and its process is the one that ran', (await shell(`pidof ${PACKAGE} || true`)).trim() === running);
await shell(`am start -n ${PACKAGE}/.StartActivity`);
listed = await until(async () => {
  const r = await rows();
  return r[0]?.words.includes('Shared with the app behind.') ? r : null;
}, 'the snippet in the list', 15000).catch(() => rows());
check('brought to the front, the page has it at the top', listed[0]?.words.includes('Shared with the app behind.'), JSON.stringify(listed[0]));
shown = await opened(listed[0].id);
check('with the app under About, as the page was told it', !!shown.app, JSON.stringify(shown));
check('and the inbox is empty', !(await inbox()).trim(), await inbox());

// ---- 4. the selection's menu, from the shell ----
await home();
quiet = await neverInFront(() => processText('Words of the selection menu'));
check('the words of the selection’s menu are kept, with nothing opened', quiet, await where());
await shell(`am start -n ${PACKAGE}/.StartActivity`);
listed = await rows();
check('and are a snippet', listed.some((r) => r.words.includes('Words of the selection menu')), JSON.stringify(listed.slice(0, 3)));

// ---- 5. the selection's menu by taps in Chrome ----
const pageServed = createServer((_, answer) => {
  answer.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  answer.end('<!doctype html><meta name="viewport" content="width=device-width"><title>A page of owls</title><h1>Owls</h1><p style="font-size:24px">Athena kept an owl beside her.</p>');
});
await new Promise((done) => pageServed.listen(8766, '127.0.0.1', done));
await adb('reverse', 'tcp:8766', 'tcp:8766');
await shell('echo "chrome --disable-fre --no-default-browser-check --no-first-run" > /data/local/tmp/chrome-command-line');
await shell('am set-debug-app --persistent com.android.chrome');
await shell('am force-stop com.android.chrome');
await shell('am start -a android.intent.action.VIEW -d http://127.0.0.1:8766/ -n com.android.chrome/com.google.android.apps.chrome.Main');
await sleep(5000);
// Chrome's first questions, where it asks them.
await tapWords('No thanks', { exact: true, most: 3000 }).catch(() => {});
const words = await until(async () => (await onScreen()).find((n) => n.text.includes('Athena kept an owl')), 'the words of the page', 15000).catch(() => null);
let chromeQuiet = false;
if (words) {
  // Chrome draws the menu over a selection, and the menu of its ⋮, itself:
  // neither is in the window's dump, so both are found by their places,
  // as the trials of stage 3 found them on this device.
  const width = Number(/(\d+)x\d+/.exec(await shell('wm size'))[1]);
  await shell(`input swipe ${Math.round(width * 0.12)} ${words.y} ${Math.round(width * 0.12)} ${words.y} 1200`);
  await sleep(1500);
  const more = { x: width * 0.8, y: words.y - 122 };
  await tap(more.x, more.y);
  await sleep(1500);
  await screenshot('share-3-selection-menu');
  chromeQuiet = await neverInFront(() => tap(more.x - 90, more.y + 254));
}
check('a word selected in Chrome and given to Glaukopis by the menu over it: Chrome stays in front', !!words && chromeQuiet && (await where()) === 'com.android.chrome', await where());
// Chrome's task: its line, and the activities under it until the next task.
const tasks = (await shell('dumpsys activity activities')).split('\n');
const at = tasks.findIndex((line) => /\* Task\{.*A=\d+:com\.android\.chrome /.test(line));
const chromeHolds = [];
for (let i = at + 1; at >= 0 && i < tasks.length && !/\* Task\{/.test(tasks[i]); i++) if (/\* Hist/.test(tasks[i])) chromeHolds.push(tasks[i].trim());
check('and its task holds no activity of Glaukopis', at >= 0 && !chromeHolds.some((h) => h.includes(PACKAGE)), chromeHolds.join(' | '));
await shell('am clear-debug-app');
await shell('rm -f /data/local/tmp/chrome-command-line');
await adb('reverse', '--remove', 'tcp:8766');
pageServed.close();
await shell(`am start -n ${PACKAGE}/.StartActivity`);
listed = await rows();
const selected = listed[0];
check('the word selected in Chrome is a snippet at the top', !!selected && !selected.stack && /Athena|kept|owl|beside/.test(selected.words), JSON.stringify(selected));
console.log(`      the selection's menu handed over: ${JSON.stringify(selected?.words)}`);

// ---- 6. a picture shared by taps in the app of files ----
const scratch = mkdtempSync(join(tmpdir(), 'glaukopis-android-share-'));
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
writeFileSync(join(scratch, 'owl-dot.png'), png);
writeFileSync(join(scratch, 'paper.pdf'), '%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');
for (const name of ['owl-dot.png', 'paper.pdf']) {
  await adb('push', join(scratch, name), `/sdcard/Download/${name}`);
  await shell(`am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Download/${name}`);
}
await home();
const filesQuiet = await neverInFront(() => shareFile('owl-dot.png'));
check('a picture shared from the app of files: the app of files stays in front', filesQuiet && (await where()) === 'com.google.android.documentsui', await where());
check('and nothing is left in notebook/sharing', !(await sharing()).trim(), await sharing());
await shell(`am start -n ${PACKAGE}/.StartActivity`);
listed = await rows();
check('it is an image snippet at the top of the list', listed[0]?.picture === true, JSON.stringify(listed[0]));
shown = await opened(listed[0].id);
check('which shows its picture, its file its source', shown.picture && shown.sources.some((s) => s.includes('owl-dot.png')), JSON.stringify(shown));
await screenshot('share-4-picture');

// ---- 7. a PDF shared: refused in words ----
const before = (await rows()).length;
await home();
const pdfQuiet = await neverInFront(async () => {
  await shareFile('paper.pdf');
  await sleep(600);
  const said = (await onScreen()).map((n) => n.text).filter(Boolean).join(' | ');
  console.log(`      the screen after a PDF shared: ${said.slice(0, 300)}`);
  await screenshot('share-5-pdf');
});
check('a PDF shared: nothing of Glaukopis comes to the front', pdfQuiet, await where());
await shell(`am start -n ${PACKAGE}/.StartActivity`);
check('and no snippet is made of it', (await rows()).length === before, '');

// ---- 8. a share of nothing ----
await home();
quiet = await neverInFront(() => shell(`am start -a android.intent.action.SEND -t text/plain -n ${PACKAGE}/.StartActivity`), 3000);
check('a share of nothing: the app does not come to the front', quiet, await where());

// ---- 9. a picture larger than 50 MB ----
await shell('dd if=/dev/zero of=/sdcard/Download/too-large.png bs=1048576 count=51 2>/dev/null');
await shell('am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Download/too-large.png');
await shell(`am start -n ${PACKAGE}/.StartActivity`);
const notesBefore = (await rows()).length;
await home();
await shareFile('too-large.png');
await sleep(2500);
await screenshot('share-6-too-large');
check('a picture larger than 50 MB: the app of files stays in front', (await where()) === 'com.google.android.documentsui', await where());
await shell(`am start -n ${PACKAGE}/.StartActivity`);
check('and no snippet is made of it', (await rows()).length === notesBefore, '');
await shell('rm -f /sdcard/Download/too-large.png /sdcard/Download/owl-dot.png /sdcard/Download/paper.pdf');

const failed = checks.filter((ok) => !ok).length;
console.log(`\n${checks.length - failed} of ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
