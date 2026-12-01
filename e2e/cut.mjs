// A part of the screen cut as an image snippet (record 0164), off-screen in
// Xvfb by the way of X11: a picture of known pixels is set as the
// background of the display's root window, and `glaukopis --cut` started
// with the application not running. The window that marks shows the still
// screen over the monitor, one pixel to one (a picture of the display taken
// then is the picture itself), within about half a second of the start,
// said in the log; a rectangle pressed and dragged with the pointer through
// WebDriver's actions has its size said beside it, and letting go ends the
// process with the part in the inbox of the data folder as a thing of the
// kind screen, its PNG compared pixel by pixel with that part of the
// picture. Esc gives the cut up, and so does a press of the other button:
// the process ends and nothing more lies in the inbox. On two monitors set
// by RandR (1920×1080 and 1280×1024 side by side, as set-monitors.py of the
// trial sets them), a window lies over each, showing its part, and a
// rectangle marked on the second is cut from the picture where that monitor
// lies. The application started in the same folder takes the parts in as
// image snippets cut from the screen, with no source, of the parts' size;
// and A part of the screen… in the menu of the + of Snippets hides the
// window, starts the cut as a child (marked with xdotool on the run's
// display, since the child is no window of the driver's), brings the window
// back, and the part is a snippet within a few seconds. No errors in the
// pages. Screenshots in e2e/output/cut-<n>-<what>.png.

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import zlib from 'node:zlib';
import { App, root, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** Waits, at most `ms`, until `probe` gives what `ok` takes; gives the last it gave. */
async function until(probe, ok, ms = 8000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(150);
    got = await probe();
  }
  return got;
}

/** The colour of each pixel of the known picture: red its column, green its row, blue what part of the screen it is in. */
const colour = (x, y) => [x & 255, y & 255, ((x >> 8) * 37 + (y >> 8) * 101 + 17) & 255];

/** A PNG of `width` by `height` in the known colours, written here. */
function knownPicture(width, height) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  let at = 0;
  for (let y = 0; y < height; y++) {
    raw[at++] = 0;
    for (let x = 0; x < width; x++) {
      const [r, g, b] = colour(x, y);
      raw[at++] = r;
      raw[at++] = g;
      raw[at++] = b;
    }
  }
  const chunk = (type, data) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(zlib.crc32(body) >>> 0);
    return Buffer.concat([length, body, crc]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head[8] = 8;
  head[9] = 2;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', head),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/** A picture's pixels, three bytes each, read by ImageMagick. */
function pixelsOf(path) {
  const size = execFileSync('magick', ['identify', '-format', '%w %h', path], { encoding: 'utf8' }).trim().split(' ').map(Number);
  const rgb = execFileSync('magick', [path, '-depth', '8', 'rgb:-'], { maxBuffer: 1 << 28 });
  return { width: size[0], height: size[1], rgb };
}

/** How many pixels of `picture` differ from the known picture's at the rectangle's place (all of them where it is not of that size). */
function differing(picture, rect) {
  if (picture.width !== rect.width || picture.height !== rect.height) return picture.width * picture.height || 1;
  let off = 0;
  for (let y = 0; y < rect.height; y++)
    for (let x = 0; x < rect.width; x++) {
      const [r, g, b] = colour(rect.x + x, rect.y + y);
      const at = (y * rect.width + x) * 3;
      if (picture.rgb[at] !== r || picture.rgb[at + 1] !== g || picture.rgb[at + 2] !== b) off++;
    }
  return off;
}

const outputDir = join(root, 'e2e', 'output');
mkdirSync(outputDir, { recursive: true });
const work = mkdtempSync(join(tmpdir(), 'glaukopis-cut-'));
const dataDir = join(work, 'data');
mkdirSync(dataDir, { recursive: true });

/** The things in the inbox of the data folder, with what each is. */
function inbox() {
  const dir = join(dataDir, 'notebook', 'inbox');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((n) => !n.startsWith('.'))
    .sort()
    .map((id) => ({ id, dir: join(dir, id), item: JSON.parse(readFileSync(join(dir, id, 'item.json'), 'utf8')) }));
}

/** On the run's display, as a program of the display: never any other. */
const onTheDisplay = (display) => ({ env: { PATH: process.env.PATH, DISPLAY: display }, encoding: 'utf8', timeout: 20000 });

/** Sets the known picture, of the display's size, as the background of its root window. */
function setBackground(display, width, height) {
  const path = join(work, `known-${width}x${height}.png`);
  writeFileSync(path, knownPicture(width, height));
  // It sets the background and says it failed: it is the picture of the display that tells.
  spawnSync('display', ['-display', display, '-window', 'root', path], onTheDisplay(display));
}

/** A picture of the whole display as it is now. */
function displayPicture(display, name) {
  const path = join(outputDir, `${name}.png`);
  execFileSync('import', ['-display', display, '-window', 'root', path], onTheDisplay(display));
  return path;
}

/** Whether the program the driver started has ended, within `ms`. */
async function ended(app, ms = 10000) {
  const pids = app.appPids();
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const alive = pids.some((pid) => {
      try {
        return !/\) Z /.test(readFileSync(`/proc/${pid}/stat`, 'utf8'));
      } catch {
        return false;
      }
    });
    if (!alive) return true;
    await sleep(150);
  }
  return false;
}

/** The milliseconds from the start the log says the still screen was shown in, for each window. */
const shownTimes = (log) => [...log.replace(/\x1b\[[0-9;]*m/g, '').matchAll(/the still screen is shown[^\n]*?ms=(\d+)|ms=(\d+)[^\n]*?the still screen is shown/g)].map((m) => Number(m[1] ?? m[2]));

/** Starts `glaukopis --cut` on a display of `width` by `height`, the known picture its background, `monitors` set by RandR first. */
async function cut(width, height, monitors = []) {
  const started = Date.now();
  const app = await App.launch({
    dataDir,
    keepData: true,
    args: ['--cut'],
    width,
    height,
    place: false,
    onDisplay: (display) => {
      setBackground(display, width, height);
      if (monitors.length)
        execFileSync('python3', ['-I', join(root, 'scripts', 'try-screen', 'set-monitors.py'), ...monitors], onTheDisplay(display));
    },
  });
  await app.installErrorHook();
  const shown = await until(
    () => app.exec(`return !!window.__glaukopisCut?.view() && document.visibilityState === 'visible'`).catch(() => false),
    (v) => v === true,
    15000,
  );
  const wall = Date.now() - started;
  await until(() => shownTimes(app.log.join('')).length, (n) => n >= Math.max(1, monitors.length), 5000);
  return { app, shown, wall };
}

/** Presses at one point of the window the driver holds and lets go at another, the pointer moving between. */
async function mark(app, from, to) {
  const steps = [
    { type: 'pointerMove', origin: 'viewport', x: from.x, y: from.y },
    { type: 'pointerDown', button: 0 },
    { type: 'pause', duration: 60 },
  ];
  for (let i = 1; i <= 5; i++)
    steps.push({
      type: 'pointerMove',
      origin: 'viewport',
      x: Math.round(from.x + ((to.x - from.x) * i) / 5),
      y: Math.round(from.y + ((to.y - from.y) * i) / 5),
      duration: 30,
    });
  await app.cmd('POST', '/actions', { actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: steps }] });
  await sleep(150);
}

async function letGo(app) {
  await app
    .cmd('POST', '/actions', { actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pointerUp', button: 0 }] }] })
    .catch(() => {});
}

let app = null;
try {
  // ---- One monitor: the still screen, a rectangle marked, the part in the inbox ----
  const W = 1920;
  const H = 1080;
  let run = await cut(W, H);
  app = run.app;
  check('the window that marks shows the still screen', run.shown === true);
  const view = await app.exec(`return window.__glaukopisCut.view()`);
  check('it shows the whole monitor, one pixel to one', view?.width === W && view?.height === H && view?.fitted === false, JSON.stringify(view));
  const times = shownTimes(app.log.join(''));
  // What the role said of its start, with the times, to see where the time goes.
  for (const line of app.log.join('').replace(/\x1b\[[0-9;]*m/g, '').split('\n'))
    if (/glaukopis_app::(cut|screen)|the window is on the screen|compositor/.test(line)) console.log(`      ${line.slice(0, 200)}`);
  console.log(`      time from the start to the still screen: ${times.join(', ')} ms (the log); ${run.wall} ms from the harness's launch, with the driver's start`);
  check('the still screen is shown within about half a second of the start', times.length === 1 && times[0] < 800, `${times[0]} ms`);
  const still = pixelsOf(displayPicture(app.display, 'cut-1-the-still-screen'));
  const stillOff = differing(still, { x: 0, y: 0, width: W, height: H });
  check('the screen seems to have stopped: a picture of the display taken now is the picture itself', stillOff === 0, `${stillOff} pixels differ`);
  const rect = { x: 100, y: 120, width: 300, height: 180 };
  await mark(app, { x: 400, y: 300 }, { x: rect.x, y: rect.y });
  const size = await app.exec(`return document.querySelector('[data-cut-size]')?.textContent.trim() ?? ''`);
  check('the size of the rectangle is said beside it in pixels', size === '300 × 180', size);
  const marked = await app.exec(`return (() => { const r = document.querySelector('[data-cut-marked]')?.getBoundingClientRect(); return r ? [r.left, r.top, r.width, r.height] : null; })()`);
  check('the rectangle is drawn where it is marked', JSON.stringify(marked) === JSON.stringify([100, 120, 300, 180]), JSON.stringify(marked));
  await app.screenshot('cut-2-marked');
  const markingErrors = await app.pageErrors();
  check('no errors in the page that marks', markingErrors.length === 0, markingErrors.join(' | '));
  await letGo(app);
  check('letting go makes the cut and ends the process', await ended(app));
  await app.close();
  app = null;
  let things = inbox();
  check('the part lies in the inbox as a thing of the screen', things.length === 1 && things[0].item.kind === 'screen', JSON.stringify(things.map((t) => t.item)));
  const first = things[0];
  const held = first?.item.files?.[0];
  check('with when, its one file beside it, and no page', !!first?.item.when && held?.name === 'screen.png' && !first?.item.url && !first?.item.title, JSON.stringify(first?.item));
  const part = held ? pixelsOf(join(first.dir, 'files', held.hash)) : { width: 0, height: 0, rgb: Buffer.alloc(0) };
  const off = differing(part, rect);
  check('the part is that of the picture, pixel by pixel', off === 0, `${part.width}×${part.height}, ${off} pixels differ`);

  // ---- Esc, and the other button ----
  run = await cut(W, H);
  app = run.app;
  // The process ends on it, before the driver has its answer.
  await app.press('Escape').catch(() => {});
  check('Esc gives the cut up and ends the process', await ended(app));
  await app.close();
  app = null;
  run = await cut(W, H);
  app = run.app;
  await app
    .cmd('POST', '/actions', {
      actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [
        { type: 'pointerMove', origin: 'viewport', x: 500, y: 400 },
        { type: 'pointerDown', button: 2 },
        { type: 'pointerUp', button: 2 },
      ] }],
    })
    .catch(() => {});
  check('a press of the other button gives it up too', await ended(app));
  await app.close();
  app = null;
  check('and nothing more lies in the inbox', inbox().length === 1, String(inbox().length));

  // ---- Two monitors ----
  run = await cut(3200, 1080, ['left:1920x1080+0+0', 'right:1280x1024+1920+0']);
  app = run.app;
  const handles = await app.cmd('GET', '/window/handles').catch(() => []);
  const laidLine = app.log.join('').split('\n').find((l) => l.includes('the windows that mark are laid')) ?? '';
  check('a window lies over each monitor', handles.length === 2 && shownTimes(app.log.join('')).length === 2, `${handles.length} windows the driver knows; ${laidLine.slice(0, 400)}`);
  const twoStill = pixelsOf(displayPicture(app.display, 'cut-3-two-monitors'));
  const shownOff =
    differing(
      { width: 1920, height: 1080, rgb: Buffer.concat(Array.from({ length: 1080 }, (_, y) => twoStill.rgb.subarray(y * 3200 * 3, (y * 3200 + 1920) * 3))) },
      { x: 0, y: 0, width: 1920, height: 1080 },
    ) +
    differing(
      { width: 1280, height: 1024, rgb: Buffer.concat(Array.from({ length: 1024 }, (_, y) => twoStill.rgb.subarray((y * 3200 + 1920) * 3, (y * 3200 + 3200) * 3))) },
      { x: 1920, y: 0, width: 1280, height: 1024 },
    );
  check('each shows its own part of the picture, one pixel to one', shownOff === 0, `${shownOff} pixels differ`);
  // The second, over the right monitor.
  let onSecond = false;
  for (const handle of handles) {
    await app.cmd('POST', '/window', { handle });
    const label = await app.exec(`return window.__TAURI_INTERNALS__?.metadata?.currentWindow?.label ?? ''`).catch(() => '');
    if (label === 'cut-1') {
      onSecond = true;
      break;
    }
  }
  check('the driver reaches the window over the second monitor', onSecond);
  const secondView = await app.exec(`return window.__glaukopisCut?.view() ?? null`).catch(() => null);
  check('it shows that monitor, one pixel to one', secondView?.width === 1280 && secondView?.height === 1024 && !secondView?.fitted, JSON.stringify(secondView));
  const rect2 = { x: 50, y: 900, width: 400, height: 100 };
  await mark(app, { x: rect2.x, y: rect2.y }, { x: rect2.x + rect2.width, y: rect2.y + rect2.height });
  await letGo(app);
  check('the cut on the second monitor ends the process', await ended(app));
  await app.close();
  app = null;
  things = inbox();
  const second = things[1];
  const held2 = second?.item.files?.[0];
  const part2 = held2 ? pixelsOf(join(second.dir, 'files', held2.hash)) : { width: 0, height: 0, rgb: Buffer.alloc(0) };
  const off2 = differing(part2, { ...rect2, x: 1920 + rect2.x });
  check('the part is cut from the picture where that monitor lies, pixel by pixel', off2 === 0, `${part2.width}×${part2.height}, ${off2} pixels differ`);

  // ---- The application takes them in ----
  app = await App.launch({ dataDir, keepData: true, width: W, height: H, onDisplay: (display) => setBackground(display, W, H) });
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis', 15000).catch(() => {});
  await app.go('#/notebook');
  await app.waitFor('[data-new-note-from]', 10000);
  let read = await until(
    () => app.exec(`return window.__glaukopisNotebook?.read() ?? null`),
    (r) => (r?.snippets ?? []).length >= 2,
    10000,
  );
  const cuts = (read?.snippets ?? []).filter((s) => s.about?.way === 'screen');
  check('the parts are image snippets cut from the screen', cuts.length === 2 && cuts.every((s) => s.kind === 'image'), JSON.stringify((read?.snippets ?? []).map((s) => [s.kind, s.about])));
  check('with no source', cuts.every((s) => s.sources.length === 0));
  check(
    'of the parts’ size',
    JSON.stringify(cuts.map((s) => [s.about?.pixels?.width, s.about?.pixels?.height]).sort()) === JSON.stringify([[300, 180], [400, 100]].sort()),
    JSON.stringify(cuts.map((s) => s.about?.pixels)),
  );
  check('the inbox is empty, the parts taken', inbox().length === 0);
  await app.screenshot('cut-4-in-snippets');

  // ---- From the application ----
  await app.click('[data-new-note-from]');
  await app.waitFor('.menu [role="menuitem"]', 3000);
  const items = await app.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((m) => m.textContent.trim())`);
  check('A part of the screen… is in the menu of the + of Snippets, first', items[0] === 'A part of the screen…', items.join(' | '));
  const before = app.log.join('').length;
  // Pressed by the page's own click, not the driver's: the driver puts the window it
  // clicks in back on the screen while its click is answered, which is the driver's alone.
  await app.exec(
    `Array.from(document.querySelectorAll('.menu [role="menuitem"]')).find((m) => m.textContent.trim() === 'A part of the screen…').click(); return null;`,
  );
  const childShown = await until(() => shownTimes(app.log.join('').slice(before)).length, (n) => n >= 1, 15000);
  check('the cut is started as a child, its window shown', childShown >= 1);
  const fromApp = pixelsOf(displayPicture(app.display, 'cut-5-from-the-application'));
  const fromAppOff = differing(fromApp, { x: 0, y: 0, width: W, height: H });
  check('the window of the application is put away: what is shown to be cut is the screen without it', fromAppOff === 0, `${fromAppOff} pixels differ`);
  const xdo = (...args) => execFileSync('xdotool', args.map(String), onTheDisplay(app.display));
  xdo('mousemove', 600, 500);
  await sleep(100);
  xdo('mousedown', 1);
  for (let i = 1; i <= 5; i++) {
    xdo('mousemove', 600 + i * 40, 500 + i * 20);
    await sleep(40);
  }
  xdo('mouseup', 1);
  const back = await until(
    () => differing(pixelsOf(displayPicture(app.display, 'cut-6-from-the-application')), { x: 0, y: 0, width: W, height: H }),
    (off) => off > W * H * 0.5,
    10000,
  );
  check('the window of the application comes back', back > W * H * 0.5, `${back} pixels of the display are not the background`);
  read = await until(
    () => app.exec(`return window.__glaukopisNotebook?.read() ?? null`),
    (r) => (r?.snippets ?? []).filter((s) => s.about?.way === 'screen').length >= 3,
    10000,
  );
  const third = (read?.snippets ?? []).filter((s) => s.about?.way === 'screen').find((s) => s.about?.pixels?.width === 200);
  check('the part is a snippet within a few seconds', !!third && third.about.pixels.height === 100, JSON.stringify((read?.snippets ?? []).map((s) => s.about?.pixels)));
  for (const line of app.log.join('').slice(before).replace(/\x1b\[[0-9;]*m/g, '').split('\n'))
    if (/glaukopis_app::(cut|screen|commands::cut|starting)/.test(line)) console.log(`      ${line.slice(0, 220)}`);
  await app.screenshot('cut-7-the-application-again');
  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
  await app.quit();
  app = null;
} catch (error) {
  check('the script ran to its end', false, error?.stack ?? String(error));
} finally {
  if (app) await app.close().catch(() => {});
  rmSync(work, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
