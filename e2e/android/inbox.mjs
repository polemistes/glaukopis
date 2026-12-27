// The Inbox on the emulator (docs/plans/the-inbox-on-the-phone.md, part C,
// *The emulator*): what only a real Android tries of the app that holds the
// Inbox.
//
// On the new Android (emulator-5584, the default):
// 1. the app started clean opens at the Inbox, with no Collected;
// 2. words and a picture shared from another app with the app not running
//    (the words by `am start` of a SEND, the picture by taps in the app of
//    files, which alone can give the app leave to read it): nothing of
//    Glaukopis comes to the front, and when the app is opened each is a
//    document in the Inbox, the picture's shown small in its row; then the
//    same once more with the app behind the others, its page running;
// 3. New snippet, words typed on Google's keyboard key by key, Done: a
//    document of the words;
// 4. the camera screen (Photograph; Android's question about the camera
//    answered where it is asked): upright, the shutter's row at the foot;
//    turned to the left (user_rotation 1) and to the right (3), the column of
//    the shutter, the last photograph and the count along the edge that is
//    the phone's bottom when upright (at the right, then at the left), with
//    the arrow and Done at its ends, the picture taking the rest, a
//    photograph taken in each, the camera not opened anew by the turning and
//    nothing taken lost; the phone locked (the key of sleep) and opened again
//    (wake, the lock screen dismissed): the camera shows a picture again, the
//    shutter works, the count goes on from where it was; Done: one document
//    of every photograph;
// 5. choosing: a folder made by New folder in the menu of the row at the
//    top; two documents chosen by a real long press (`input swipe` held in
//    one place) and a tap, Move to… into the folder: in the folder, out of
//    the Inbox.
// No errors in the page's log of the run.
//
// On Android 8.0 (ANDROID_SERIAL=emulator-5586), whose web view is older
// than the page can use: the app started says so and does not stop; words
// shared with the app not running are made a document of the Inbox by the
// core at the door, with nothing left waiting in its inbox; a picture shared
// by the app of files, where that app lets it be, the same.
//
// Run with the emulator up and the debug app installed:
//   node e2e/android/inbox.mjs
//   ANDROID_SERIAL=emulator-5586 node e2e/android/inbox.mjs
// Screenshots in e2e/output/android-inbox-<new|old>-<n>-<what>.png.

import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import {
  PACKAGE,
  START,
  adb,
  endPage,
  inFront,
  onScreen,
  page,
  screenText,
  screenshot,
  share,
  shareFile,
  shell,
  sleep,
  start,
  tap,
  until,
} from './device.mjs';
import { type } from './gboard.mjs';

const serial = process.env.ANDROID_SERIAL || 'emulator-5584';
const device = serial === 'emulator-5586' ? 'old' : 'new';

const checks = [];
function check(name, ok, detail = '') {
  checks.push(ok);
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${String(detail).replace(/\s*\n\s*/g, ' / ').slice(0, 500)})` : ''}`);
}
let shot = 0;
const picture = (what) => screenshot(`inbox-${device}-${++shot}-${what}`);

/** A PNG of `w` by `h` pixels, in stripes of two colours, so that it is seen when shown small. */
function png(w, h, [r1, g1, b1], [r2, g2, b2]) {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (kind, data) => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(data.length, 0);
    head.write(kind, 4, 'ascii');
    const tail = Buffer.alloc(4);
    tail.writeUInt32BE(crc(Buffer.concat([head.subarray(4), data])), 0);
    return Buffer.concat([head, data, tail]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    const row = y * (w * 3 + 1);
    for (let x = 0; x < w; x++) {
      const [r, g, b] = Math.floor(x / 12) % 2 ? [r1, g1, b1] : [r2, g2, b2];
      raw[row + 1 + x * 3] = r;
      raw[row + 2 + x * 3] = g;
      raw[row + 3 + x * 3] = b;
    }
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/** Puts pictures of the script's own under the device's Download, known to its media. */
async function pushPictures(names) {
  const scratch = mkdtempSync(join(tmpdir(), 'glaukopis-android-inbox-'));
  const colours = [
    [[200, 60, 40], [240, 220, 120]],
    [[40, 90, 200], [200, 230, 250]],
  ];
  for (const [i, name] of names.entries()) {
    writeFileSync(join(scratch, name), png(240, 160, ...colours[i % colours.length]));
    await adb('push', join(scratch, name), `/sdcard/Download/${name}`);
    await shell(`am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Download/${name}`).catch(() => {});
  }
  await sleep(1000);
}

const home = async () => {
  await shell('input keyevent KEYCODE_HOME');
  await sleep(1200);
};
const pageInFront = async () =>
  /topResumedActivity=ActivityRecord\{\S+ \S+ org\.glaukopis\.(snippets|app)\/\S*MainActivity/.test(
    await shell('dumpsys activity activities | grep -m1 topResumedActivity').catch(() => ''),
  );
/** Whether the page came to the front at any moment while `act` and a while after it ran. */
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
const own = (command) => shell(`run-as ${PACKAGE} sh -c "${command}"`);
const waiting = async () => (await own('ls -A files/data/notebook/inbox 2>/dev/null').catch(() => '')).trim();

/** The display as it stands: its size in pixels, turned where the screen is turned. */
async function display() {
  const size = /(\d+)x(\d+)/.exec(await shell('wm size'));
  const rotation = Number(/\smRotation=(\d)\b/.exec(await shell("dumpsys window displays"))?.[1] ?? 0);
  const turned = rotation === 1 || rotation === 3 || rotation === 90 || rotation === 270;
  const [w, h] = [Number(size[1]), Number(size[2])];
  return turned ? { w: h, h: w, rotation } : { w, h, rotation };
}

// ---- the page, reached through the web view's door ----
let port = 9420;
let connected = null;
async function thePage() {
  const pid = (await shell(`pidof ${PACKAGE} || true`)).trim();
  if (!connected || connected.pid !== pid) {
    connected?.p.close();
    connected = { pid, p: await page(port++) };
  }
  return connected;
}
const evaluate = async (expression) => (await thePage()).p.evaluate(expression);
const invoke = (command, args = {}) =>
  evaluate(`window.__TAURI_INTERNALS__.invoke(${JSON.stringify(command)}, ${JSON.stringify(args)})`);

/**
 * Where the page begins on the screen, for the screen as it is turned now:
 * found once for each way it stands, by a tap at `at` (somewhere nothing
 * answers a tap), which the page is asked where it felt. It is the web
 * view's place in the window, the same for every process of the app.
 */
const origins = {};
async function origin(at) {
  const { w, h, rotation } = await display();
  if (origins[rotation]) return origins[rotation];
  const place = at ?? { x: w / 2, y: h / 2 };
  await evaluate(`new Promise((done) => { window.__felt = null; document.addEventListener('pointerdown', (e) => { window.__felt = { x: e.clientX, y: e.clientY, ratio: devicePixelRatio }; }, { capture: true, once: true }); done(true); })`);
  await tap(place.x, place.y);
  const felt = await until(() => evaluate('window.__felt'), 'the page to feel a tap', 5000, 100);
  origins[rotation] = { x: place.x - felt.x * felt.ratio, y: place.y - felt.y * felt.ratio, ratio: felt.ratio };
  console.log(`      the page begins at ${Math.round(origins[rotation].x)},${Math.round(origins[rotation].y)} of the screen turned ${rotation}`);
  return origins[rotation];
}

/** The rectangle of the first element `expression` gives, on the screen, in its pixels; null where none. */
async function onTheScreen(expression) {
  const o = await origin();
  const r = await evaluate(`(() => {
    const e = ${expression};
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  })()`);
  if (!r) return null;
  const x = (v) => o.x + v * o.ratio;
  const y = (v) => o.y + v * o.ratio;
  const rect = { left: x(r.left), top: y(r.top), right: x(r.right), bottom: y(r.bottom) };
  return { ...rect, x: (rect.left + rect.right) / 2, y: (rect.top + rect.bottom) / 2 };
}
const query = (selector) => `document.querySelector(${JSON.stringify(selector)})`;
const byText = (selector, words) =>
  `Array.from(document.querySelectorAll(${JSON.stringify(selector)})).find((e) => e.textContent.trim() === ${JSON.stringify(words)})`;

/** A tap on what `selector` names, as a finger taps it; waits until it is there. */
async function press(selector, { expression } = {}) {
  const at = await until(() => onTheScreen(expression ?? query(selector)), `${selector} in the page`, 10000);
  await tap(at.x, at.y);
  await sleep(600);
  return at;
}
/** A long press, a finger held still most of a second where `selector` is. */
async function hold(selector) {
  const at = await until(() => onTheScreen(query(selector)), `${selector} in the page`, 10000);
  await shell(`input swipe ${Math.round(at.x)} ${Math.round(at.y)} ${Math.round(at.x)} ${Math.round(at.y)} 800`);
  await sleep(600);
}
const waitFor = (expression, what, most = 15000) => until(() => evaluate(expression), what, most);
const exists = (selector) => evaluate(`!!${query(selector)}`);

/** The documents of the phone, from its own command. */
const documents = () => invoke('project_list');
/** The rows of the folder shown: their keys, and of each document whether its picture is drawn small and how many pictures it says. */
const rows = () =>
  evaluate(`Array.from(document.querySelectorAll('[data-phone-row]')).map((r) => {
    const img = r.querySelector('.icon img');
    return {
      key: r.dataset.phoneRow,
      name: r.querySelector('[data-phone-document-name], [data-phone-folder-name]')?.textContent.trim() ?? '',
      small: !!img && img.complete && img.naturalWidth > 0,
      pictures: Number(r.querySelector('[data-phone-pictures]')?.textContent ?? 0) || null,
    };
  })`);
const shownFolder = () => evaluate(`document.querySelector('[data-phone-inbox]')?.dataset.folder ?? null`);
/** The document whose words hold `words`, by what the list says of it. */
const documentWith = async (words) =>
  (await documents()).find((p) => (p.description ?? '').toLowerCase().includes(words.toLowerCase()) || (p.name ?? '').includes(words)) ?? null;
const atInbox = () => waitFor(`!!document.querySelector('[data-phone-inbox][data-folder="inbox"]')`, 'the Inbox', 20000);

/** Turns the screen: 0 upright, 1 turned to the left, 3 turned to the right. */
async function turn(rotation) {
  await shell('settings put system accelerometer_rotation 0');
  await shell(`settings put system user_rotation ${rotation}`);
  await until(async () => (await display()).rotation === rotation, `the screen turned to ${rotation}`, 10000);
  await sleep(2000);
}

/** What the camera screen is now: its mode and edge, the screen's orientation, the track, the count, and where the column, the shutter and the picture stand. */
async function camera() {
  return evaluate(`(() => {
    const screen = document.querySelector('[data-phone-camera]:not(button)');
    const video = screen?.querySelector('video');
    const track = video?.srcObject?.getVideoTracks?.()[0];
    const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom), width: Math.round(r.width), height: Math.round(r.height) }; };
    return {
      mode: screen?.dataset.phoneCamera ?? null,
      edge: screen?.dataset.phoneCameraEdge ?? null,
      orientation: window.screen.orientation ? { type: window.screen.orientation.type, angle: window.screen.orientation.angle } : null,
      window: { width: innerWidth, height: innerHeight },
      track: track ? { id: track.id, state: track.readyState } : null,
      playing: !!video && video.readyState >= 2 && !video.paused && video.videoWidth > 0,
      size: video ? { width: video.videoWidth, height: video.videoHeight } : null,
      count: Number(screen?.querySelector('[data-phone-camera-count]')?.dataset.phoneCameraCount ?? 0),
      column: box(screen?.querySelector('[data-phone-camera-column]')),
      row: box(screen?.querySelector('.row')),
      shutter: box(screen?.querySelector('[data-phone-shutter]')),
      back: box(screen?.querySelector('[data-phone-camera-column] [data-phone-back]')),
      done: box(screen?.querySelector('[data-phone-camera-done]')),
      view: box(screen?.querySelector('.view')),
      shown: box(video),
      bar: !!screen?.querySelector('[data-phone-bar]'),
    };
  })()`);
}
const cameraOpen = () => until(async () => {
  const c = await camera();
  return c.mode === 'open' && c.playing ? c : null;
}, 'the camera to show a picture', 20000);
async function shoot() {
  const before = (await camera()).count;
  await press('[data-phone-shutter]');
  return until(async () => ((await camera()).count > before ? (await camera()).count : null), 'the count to go up', 15000).catch(async () => (await camera()).count);
}

// =========================================================================
if (device === 'new') {
  await shell(`pm clear ${PACKAGE}`).catch(() => {});
  await turn(0);
  await shell('content delete --uri content://media/external/images/media').catch(() => {});

  // ---- 1. started clean: the Inbox ----
  await start();
  await atInbox();
  await sleep(1500);
  // Where the page begins, found by a tap in the empty Inbox under its rows.
  const { w, h } = await display();
  await origin({ x: w / 2, y: h * 0.55 });
  const first = await evaluate(`({
    inbox: !!document.querySelector('[data-phone-inbox][data-folder="inbox"]'),
    collected: !!document.querySelector('[data-phone-notes], [data-phone-collected]') || /Collected/.test(document.body.innerText),
    title: document.querySelector('[data-phone-bar]')?.textContent.trim() ?? '',
    none: !!document.querySelector('[data-phone-inbox-none]'),
  })`);
  check('the app started clean opens at the Inbox, with no Collected', first.inbox && !first.collected, JSON.stringify(first));
  await picture('started');

  // ---- 2. shared from another app ----
  await pushPictures(['owl-red.png', 'owl-blue.png']);
  await home();
  await endPage().catch(() => shell(`am force-stop ${PACKAGE}`));
  let quiet = await neverInFront(() => share({ text: 'Owls see in the dark.' }));
  check('words shared with the app not running: nothing of Glaukopis comes to the front', quiet, await inFront());
  quiet = await neverInFront(() => shareFile('owl-red.png'));
  check('a picture shared from the app of files with the app not running: nothing of Glaukopis comes to the front', quiet, await inFront());
  check('nothing waits in the phone\'s inbox: the door made documents of both', !(await waiting()), await waiting());
  await shell(`am start -n ${PACKAGE}/${START}`);
  await atInbox();
  await sleep(1500);
  let words = await until(() => documentWith('Owls see in the dark.'), 'the document of the words', 15000).catch(() => null);
  let listed = await rows();
  check('opened, the words shared are a document in the Inbox', !!words && listed.some((r) => r.key === `d:${words.id}`), JSON.stringify(listed));
  let pictured = await until(async () => {
    const r = await rows();
    return r.find((x) => x.key.startsWith('d:') && x.small && x.key !== `d:${words?.id}`) ?? null;
  }, 'a row with its picture small', 15000).catch(() => null);
  check('and the picture shared is a document in the Inbox, its picture shown small in its row', !!pictured, JSON.stringify(await rows()));
  await picture('shared-closed');

  await home();
  const running = (await shell(`pidof ${PACKAGE} || true`)).trim();
  quiet = await neverInFront(() => share({ text: 'Shared with the app behind.' }));
  check('with the app behind, words shared do not bring it to the front', quiet && !!running, await inFront());
  quiet = await neverInFront(() => shareFile('owl-blue.png'));
  check('and a picture shared from the app of files does not either', quiet, await inFront());
  await shell(`am start -n ${PACKAGE}/${START}`);
  await atInbox();
  check('the app brought to the front is the process that ran', (await shell(`pidof ${PACKAGE} || true`)).trim() === running);
  words = await until(() => documentWith('Shared with the app behind.'), 'the document of the words shared with the app behind', 20000).catch(() => null);
  check('the words shared with the app behind are a document in the Inbox', !!words && (await rows()).some((r) => r.key === `d:${words.id}`), JSON.stringify(await rows()));
  const smallRows = await until(async () => {
    const r = (await rows()).filter((x) => x.small);
    return r.length >= 2 ? r : null;
  }, 'two rows with their pictures small', 20000).catch(async () => (await rows()).filter((x) => x.small));
  check('and the picture shared with the app behind is a document, shown small', smallRows.length >= 2, JSON.stringify(await rows()));
  check('and nothing is left waiting in the phone\'s inbox', !(await waiting()), await waiting());
  await picture('shared-behind');

  // ---- 3. New snippet, typed on Google's keyboard ----
  await press('[data-phone-write]');
  await waitFor(`!!document.querySelector('[data-phone-write-place] .ProseMirror')`, 'the place of writing', 10000);
  await sleep(800);
  await press('[data-phone-write-place] .ProseMirror');
  await until(async () => /mInputShown=true|isInputViewShown=true/.test(await shell('dumpsys input_method | grep -E "mInputShown|isInputViewShown"')), 'the keyboard', 8000).catch(() => {});
  await sleep(800);
  await type('barn owls hunt at night');
  await sleep(800);
  await picture('writing');
  const typed = await evaluate(`document.querySelector('[data-phone-write-place] .ProseMirror')?.textContent ?? ''`);
  console.log(`      typed, as the page has it: ${JSON.stringify(typed)}`);
  await press('[data-phone-done]');
  await atInbox();
  const written = await until(() => documentWith('owls hunt'), 'the document written', 15000).catch(() => null);
  check('New snippet, words typed on the keyboard, Done: a document of them in the Inbox', !!written && (await rows()).some((r) => r.key === `d:${written.id}`), `${typed} / ${JSON.stringify(written?.description)}`);

  // ---- 4. the camera screen ----
  const documentsBefore = new Set((await documents()).map((p) => p.id));
  await press('[data-phone-camera]');
  const asked = await until(async () => (await onScreen()).find((n) => /While using the app|Only this time|Allow/.test(n.text)), 'Android asking for the camera', 10000).catch(() => null);
  if (asked) {
    console.log('      Android asked for the camera; While using the app is pressed');
    await picture('camera-asked');
    const allow = (await onScreen()).find((n) => /While using the app/.test(n.text)) ?? asked;
    await tap(allow.x, allow.y);
  }
  let c = await cameraOpen().catch(async () => camera());
  check('the camera screen shows what the camera sees', c.mode === 'open' && c.playing, JSON.stringify({ mode: c.mode, size: c.size }));
  console.log(`      the emulator's camera gives ${c.size?.width}x${c.size?.height}`);
  check(
    'upright: the edge is below, the shutter\'s row at the foot, the head with Done at the top',
    c.edge === 'below' && !!c.row && c.row.bottom >= c.window.height - 2 && c.bar && !c.column,
    JSON.stringify({ edge: c.edge, row: c.row, window: c.window }),
  );
  let count = await shoot();
  check('a photograph upright: the count says 1', count === 1, String(count));
  await picture('camera-upright');
  const track = (await camera()).track?.id;

  /** The screen turned, the column looked at, a photograph taken. */
  async function turned(rotation, side, what) {
    await turn(rotation);
    const { w: tw, h: th } = await display();
    // Where the page begins with the screen so: a tap in the middle of the picture, where nothing answers.
    await origin({ x: tw / 2, y: th / 2 });
    const t = await cameraOpen().catch(async () => camera());
    console.log(`      turned ${what}: the screen says ${JSON.stringify(t.orientation)}, the window ${t.window.width}x${t.window.height}, the edge ${t.edge}, the column ${JSON.stringify(t.column)}, the picture's place ${JSON.stringify(t.view)}`);
    const atSide = !!t.column && (side === 'right' ? t.column.right >= t.window.width - 2 && t.column.left > t.window.width / 2 : t.column.left <= 2 && t.column.right < t.window.width / 2);
    check(`turned ${what}: the column stands at the ${side}, along the phone's bottom when upright`, t.edge === side && atSide, JSON.stringify({ edge: t.edge, column: t.column, window: t.window }));
    const ends = !!t.back && !!t.done && !!t.shutter && t.back.top < t.shutter.top && t.done.bottom > t.shutter.bottom && t.back.left >= t.column.left && t.done.right <= t.column.right;
    check(`and the arrow and Done stand at its ends, the shutter between, no row across the top`, ends && !t.bar, JSON.stringify({ back: t.back, shutter: t.shutter, done: t.done, bar: t.bar }));
    const rest = !!t.view && t.view.height >= t.window.height - 2 && t.view.width + (t.column?.width ?? 0) >= t.window.width - 2;
    check('and the picture takes the rest of the screen, the whole height', rest, JSON.stringify({ view: t.view, window: t.window }));
    check('turning did not open the camera anew', t.track?.id === track && t.track?.state === 'live', JSON.stringify(t.track));
    const before = t.count;
    const after = await shoot();
    check(`a photograph turned ${what}: the count goes from ${before} to ${before + 1}`, after === before + 1, String(after));
    await picture(`camera-turned-${what.replace(/ /g, '-')}`);
    return t;
  }
  await turned(1, 'right', 'to the left');
  await turned(3, 'left', 'to the right');
  await turn(0);
  c = await cameraOpen().catch(async () => camera());
  check('upright again: the edge is below, the camera the same, nothing lost', c.edge === 'below' && c.track?.id === track && c.count === 3, JSON.stringify({ edge: c.edge, count: c.count, track: c.track }));

  // ---- locked and opened again ----
  await shell('input keyevent 223');
  await sleep(3000);
  const hidden = await evaluate(`({ hidden: document.hidden, mode: document.querySelector('[data-phone-camera]:not(button)')?.dataset.phoneCamera ?? null, track: document.querySelector('[data-phone-camera]:not(button) video')?.srcObject?.getVideoTracks?.()[0]?.readyState ?? null })`).catch((e) => ({ error: e.message }));
  console.log(`      locked: the page says ${JSON.stringify(hidden)}`);
  check('the phone locked: the page is hidden and the camera let go', hidden.hidden === true && hidden.mode !== 'open', JSON.stringify(hidden));
  await shell('input keyevent 224');
  await sleep(1000);
  await shell('wm dismiss-keyguard').catch(() => {});
  await sleep(500);
  await shell('input keyevent 82').catch(() => {});
  await until(async () => /org\.glaukopis/.test(await shell('dumpsys activity activities | grep -m1 topResumedActivity').catch(() => '')), 'the app in front again', 10000).catch(async () => {
    // A lock screen that is swiped away.
    const { w: lw, h: lh } = await display();
    await shell(`input swipe ${lw / 2} ${lh * 0.85} ${lw / 2} ${lh * 0.2} 300`);
  });
  c = await cameraOpen().catch(async () => camera());
  check('opened again: the camera shows a picture again', c.mode === 'open' && c.playing, JSON.stringify({ mode: c.mode, playing: c.playing, track: c.track }));
  check('and what was taken before is kept', c.count === 3, String(c.count));
  await picture('camera-after-lock');
  count = await shoot();
  check('and the shutter works: the count goes to 4', count === 4, String(count));

  // ---- locked turned on its side, and opened again ----
  await turn(1);
  await cameraOpen().catch(() => {});
  await shell('input keyevent 223');
  await sleep(3000);
  await shell('input keyevent 224');
  await sleep(1000);
  await shell('wm dismiss-keyguard').catch(() => {});
  await sleep(500);
  await shell('input keyevent 82').catch(() => {});
  c = await cameraOpen().catch(async () => camera());
  check('locked turned to the left and opened again: a picture again, the column at the right, the count kept', c.mode === 'open' && c.playing && c.edge === 'right' && c.count === 4, JSON.stringify({ mode: c.mode, edge: c.edge, count: c.count }));
  await picture('camera-turned-after-lock');
  count = await shoot();
  check('and the shutter works turned: the count goes to 5', count === 5, String(count));
  await turn(0);
  await cameraOpen().catch(() => {});
  await press('[data-phone-camera-done]');
  await atInbox();
  const photographed = await until(async () => {
    const made = (await documents()).filter((p) => !documentsBefore.has(p.id));
    if (!made.length) return null;
    const row = (await rows()).find((r) => r.key === `d:${made[0].id}`);
    return row?.pictures === 5 && row.small ? { made, row } : null;
  }, 'the document of the photographs', 30000).catch(async () => ({ made: (await documents()).filter((p) => !documentsBefore.has(p.id)), row: await rows() }));
  check('Done: one document of the five photographs in the Inbox, its first picture small', photographed?.made.length === 1 && photographed.row.pictures === 5 && photographed.row.small, JSON.stringify(photographed));
  await picture('photographed');

  // ---- 5. choosing, and Move to… into a new folder ----
  await press('[data-phone-inbox-more]');
  await press('.menu [role^="menuitem"]', { expression: byText('.menu [role^="menuitem"]', 'New folder') });
  await press('[data-phone-name-field]');
  await shell('input text Letters');
  await sleep(500);
  await press('[data-phone-name-give]');
  const letters = await until(async () => (await rows()).find((r) => r.key.startsWith('f:') && r.name === 'Letters'), 'the folder Letters', 10000).catch(() => null);
  check('New folder in the menu of the row at the top: Letters stands in the Inbox', !!letters, JSON.stringify(await rows()));
  // Back puts the keyboard away, where it is still up.
  if (/mInputShown=true|isInputViewShown=true/.test(await shell('dumpsys input_method | grep -E "mInputShown|isInputViewShown"'))) {
    await shell('input keyevent 4');
    await sleep(800);
  }
  const docs = (await rows()).filter((r) => r.key.startsWith('d:'));
  const [a, b] = docs;
  await hold(`[data-phone-row="${a.key}"]`);
  const one = await evaluate(`({ choosing: !!document.querySelector('[data-phone-choosing]'), count: document.querySelector('[data-phone-chosen-count]')?.textContent.trim() ?? '', chosen: Array.from(document.querySelectorAll('[data-chosen]')).map((r) => r.dataset.phoneRow), place: document.querySelector('[data-phone-document]') ? 'document' : 'inbox' })`);
  check('a long press chooses the document, and does not open it', one.choosing && one.chosen.length === 1 && one.chosen[0] === a.key && one.place === 'inbox', JSON.stringify(one));
  await press(`[data-phone-row="${b.key}"]`);
  const two = await evaluate(`({ count: document.querySelector('[data-phone-chosen-count]')?.textContent.trim() ?? '', chosen: Array.from(document.querySelectorAll('[data-chosen]')).map((r) => r.dataset.phoneRow) })`);
  check('a tap then chooses a second', two.chosen.length === 2 && two.chosen.includes(b.key), JSON.stringify(two));
  await picture('chosen');
  await press('[data-phone-move]');
  await press(`[data-phone-move-to="${letters?.key.slice(2)}"]`);
  await sleep(1500);
  const after = await rows();
  check('Move to… Letters: both leave the Inbox, the choosing ended', !after.some((r) => r.key === a.key || r.key === b.key) && !(await exists('[data-phone-choosing]')), JSON.stringify(after));
  await press(`[data-phone-row="${letters?.key}"]`);
  await waitFor(`document.querySelector('[data-phone-inbox]')?.dataset.folder === ${JSON.stringify(letters?.key.slice(2))}`, 'Letters shown', 8000).catch(() => {});
  const inside = await rows();
  check('and both are in Letters', inside.some((r) => r.key === a.key) && inside.some((r) => r.key === b.key), JSON.stringify({ shown: await shownFolder(), inside }));
  await picture('moved');

  const log = await own('cat files/data/logs/* 2>/dev/null').catch(() => '');
  const errors = log.split('\n').filter((l) => /\bERROR\b|\[error\]|page error/i.test(l));
  check('no errors in the log of the run', errors.length === 0, errors.slice(0, 5).join(' | '));
  await shell(`rm -f /sdcard/Download/owl-red.png /sdcard/Download/owl-blue.png`);
  connected?.p.close();
} else {
  // ---- Android 8.0: the web view too old for the page ----
  const TITLE = /cannot start on this device yet|kan ikke starte på denne enheten/;
  await shell(`pm clear ${PACKAGE}`).catch(() => {});
  await start();
  await sleep(5000);
  const text = await screenText();
  check('the app started says why it cannot start, and has not stopped', text.some((t) => TITLE.test(t)) && !text.some((t) => /has stopped|keeps stopping/i.test(t)), text.join(' | '));
  await picture('started');

  const projectsBefore = (await own('ls files/data/projects 2>/dev/null').catch(() => '')).split(/\s+/).filter(Boolean);
  await home();
  await shell(`am force-stop ${PACKAGE}`);
  await share({ text: 'Owls on an old phone.' });
  await sleep(5000);
  await picture('shared');
  const after = (await own('ls files/data/projects 2>/dev/null').catch(() => '')).split(/\s+/).filter(Boolean);
  const made = after.filter((id) => !projectsBefore.includes(id));
  const holds = made.length ? await own(`cat files/data/projects/${made[0]}/* 2>/dev/null | grep -c 'Owls on an old phone' || true`) : '0';
  check('words shared with the app not running are made a document by the core at the door', made.length === 1 && Number(holds.trim()) > 0, `${made.join(',')} / ${holds.trim()}`);
  check('and nothing is left waiting in the phone\'s inbox', !(await waiting()), await waiting());

  await pushPictures(['owl-red.png']);
  const before = after;
  let tried = true;
  await shareFile('owl-red.png').catch((error) => {
    tried = false;
    console.log(`      a picture could not be shared from the app of files here: ${error.message}`);
  });
  await sleep(5000);
  await picture('picture-shared');
  if (tried) {
    const now = (await own('ls files/data/projects 2>/dev/null').catch(() => '')).split(/\s+/).filter(Boolean);
    const madeNow = now.filter((id) => !before.includes(id));
    const store = (await own('ls -R files/data/library 2>/dev/null | grep -c png || true').catch(() => '0')).trim();
    check('a picture shared from the app of files is made a document, its picture among the library\'s files', madeNow.length === 1 && Number(store) > 0, `${madeNow.join(',')} / ${store}`);
    check('and nothing is left waiting in the phone\'s inbox', !(await waiting()), await waiting());
  }
  await shell('rm -f /sdcard/Download/owl-red.png');
}

const failed = checks.filter((ok) => !ok).length;
console.log(`\n${checks.length - failed} of ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
