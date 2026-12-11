// A part of the screen cut, Glaukopis image grab (record 0164), off-screen in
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
// lies. The same part again (stage 3): after the first cut the background
// is changed and `glaukopis --cut-again` started twice with no window to
// mark in; each cuts the rectangle remembered from the screen as it is
// then, of the first cut's series, and frames it for a moment in a window
// of its own, the focus left where it was; with the monitors changed it
// marks anew, and cuts nothing. The windows under the part (stage 4): with
// a window of a known title over the part and another beside it, a cut
// again is told the one over it, its program and title, and not the other.
// The application started in the same folder makes documents of the parts
// in the Inbox (docs/plans/the-inbox-and-surfaces.md, stage 4), each part a
// picture cut from the screen, with no source, of the part's size: the
// four cuts of one part one document, with an element for each in the order
// they were cut, the cut on the second monitor a document of its own. No
// errors in the pages. Screenshots in e2e/output/cut-<n>-<what>.png.

import { execFileSync, spawn, spawnSync } from 'node:child_process';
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

/**
 * The colour of each pixel of the known picture: red its column, green its
 * row, blue what part of the screen it is in, and which of the pictures
 * set one after another (`turn`) it is.
 */
const colour = (x, y, turn = 0) => [x & 255, y & 255, ((x >> 8) * 37 + (y >> 8) * 101 + 17 + turn * 53) & 255];

/** A PNG of `width` by `height` in the known colours, written here. */
function knownPicture(width, height, turn = 0) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  let at = 0;
  for (let y = 0; y < height; y++) {
    raw[at++] = 0;
    for (let x = 0; x < width; x++) {
      const [r, g, b] = colour(x, y, turn);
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
function differing(picture, rect, turn = 0) {
  if (picture.width !== rect.width || picture.height !== rect.height) return picture.width * picture.height || 1;
  let off = 0;
  for (let y = 0; y < rect.height; y++)
    for (let x = 0; x < rect.width; x++) {
      const [r, g, b] = colour(rect.x + x, rect.y + y, turn);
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
function setBackground(display, width, height, turn = 0) {
  const path = join(work, `known-${width}x${height}-${turn}.png`);
  writeFileSync(path, knownPicture(width, height, turn));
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

/**
 * Starts `glaukopis --cut-again` on the display of `app`, as the harness
 * starts the program but with no driver: there is no window to mark in.
 * Gives the process, and its log as it comes.
 */
function cutAgain(app) {
  const log = [];
  const child = spawn(app.binary, ['--cut-again'], {
    env: {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      DISPLAY: app.display,
      GDK_BACKEND: 'x11',
      WAYLAND_DISPLAY: '',
      XDG_SESSION_TYPE: 'x11',
      DBUS_SESSION_BUS_ADDRESS: app.busAddress,
      WEBKIT_DISABLE_DMABUF_RENDERER: '1',
      WEBKIT_DISABLE_COMPOSITING_MODE: '1',
      LIBGL_ALWAYS_SOFTWARE: '1',
      GLAUKOPIS_DATA_DIR: app.dataDir,
      XDG_CONFIG_HOME: app.configDir,
      GLAUKOPIS_LOG: 'info',
      GLAUKOPIS_E2E: '1',
      GLAUKOPIS_LANGUAGE: 'en',
      NO_AT_BRIDGE: '1',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout.on('data', (d) => log.push(String(d)));
  child.stderr.on('data', (d) => log.push(String(d)));
  const done = new Promise((resolve) => child.on('exit', (code) => resolve(code)));
  return { child, log, done, text: () => log.join('').replace(/\x1b\[[0-9;]*m/g, '') };
}

/** Waits, at most `ms`, for a process started by `cutAgain` to end; gives its exit code, or null where it did not. */
const exited = (run, ms = 20000) => Promise.race([run.done, sleep(ms).then(() => null)]);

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
  let things = inbox();
  check('the part lies in the inbox as a thing of the screen', things.length === 1 && things[0].item.kind === 'screen', JSON.stringify(things.map((t) => t.item)));
  const first = things[0];
  const held = first?.item.files?.[0];
  check('with when, its one file beside it, and no page', !!first?.item.when && held?.name === 'screen.png' && !first?.item.url && !first?.item.title, JSON.stringify(first?.item));
  const part = held ? pixelsOf(join(first.dir, 'files', held.hash)) : { width: 0, height: 0, rgb: Buffer.alloc(0) };
  const off = differing(part, rect);
  check('the part is that of the picture, pixel by pixel', off === 0, `${part.width}×${part.height}, ${off} pixels differ`);
  const series = first?.item.series ?? '';
  const remembered = existsSync(join(dataDir, 'cut.json')) ? JSON.parse(readFileSync(join(dataDir, 'cut.json'), 'utf8')) : null;
  check(
    'the part is remembered, in the picture’s pixels, of the series the cut has',
    !!series && remembered?.series === series && JSON.stringify(remembered?.rect) === JSON.stringify(rect) && remembered?.width === W,
    JSON.stringify(remembered),
  );

  // ---- The same part again, twice, the screen changed between ----
  // A program with the focus, away from the part, as a viewer whose pages are turned.
  const xterm = spawn('xterm', ['-geometry', '40x10+1300+700', '-title', 'Viewer', '-e', 'sleep', '600'], { env: { PATH: process.env.PATH, DISPLAY: app.display }, stdio: 'ignore' });
  const viewer = await until(
    () => spawnSync('xdotool', ['search', '--class', 'xterm'], onTheDisplay(app.display)).stdout?.trim() ?? '',
    (id) => !!id,
    8000,
  );
  spawnSync('xdotool', ['windowfocus', '--sync', viewer], onTheDisplay(app.display));
  const focusOf = () => spawnSync('xdotool', ['getwindowfocus'], onTheDisplay(app.display)).stdout?.trim();
  check('a program away from the part has the focus', !!viewer && focusOf() === viewer, `${viewer} / ${focusOf()}`);
  for (const turn of [1, 2]) {
    setBackground(app.display, W, H, turn);
    const again = cutAgain(app);
    const framed = await until(() => again.text(), (t) => /the still screen is shown[^\n]*cut-frame/.test(t), 15000);
    if (/the still screen is shown[^\n]*cut-frame/.test(framed)) {
      const seen = pixelsOf(displayPicture(app.display, `cut-2-the-frame-${turn}`));
      const at = (x, y) => [...seen.rgb.subarray((y * W + x) * 3, (y * W + x) * 3 + 3)];
      const mid = rect.y + rect.height / 2;
      const inside = at(rect.x + 20, mid);
      check(
        `the frame is drawn round the part, the part as it was cut within it (${turn})`,
        JSON.stringify(at(rect.x, mid)) === '[255,255,255]' &&
          JSON.stringify(at(rect.x + rect.width - 1, mid)) === '[255,255,255]' &&
          JSON.stringify(at(rect.x + 20, rect.y + rect.height - 1)) === '[255,255,255]' &&
          JSON.stringify(at(rect.x + 20, rect.y + rect.height)) === JSON.stringify(colour(rect.x + 20, rect.y + rect.height, turn)) &&
          JSON.stringify(at(rect.x + 2, mid)) === '[26,115,232]' &&
          JSON.stringify(inside) === JSON.stringify(colour(rect.x + 20, mid, turn)) &&
          JSON.stringify(at(rect.x - 1, mid)) === JSON.stringify(colour(rect.x - 1, mid, turn)),
        JSON.stringify({ edge: at(rect.x, mid), blue: at(rect.x + 2, mid), inside, outside: at(rect.x - 1, mid) }),
      );
      check(`and it takes no focus (${turn})`, focusOf() === viewer, `${focusOf()} has it`);
      const frameId = spawnSync('xdotool', ['search', '--name', '^Glaukopis, a part of the screen$'], onTheDisplay(app.display)).stdout?.trim().split('\n').pop();
      const hints = frameId ? spawnSync('xprop', ['-id', frameId, 'WM_HINTS'], onTheDisplay(app.display)).stdout ?? '' : '';
      check(`nor asks a window manager for it (${turn})`, /input focus: False/.test(hints), hints.trim().replace(/\s+/g, ' '));
    } else check(`and frames the part for a moment (${turn})`, false, framed.split('\n').filter((l) => /cut::|frame|panick/.test(l)).join(' / ').slice(0, 600));
    const code = await exited(again);
    const said = again.text();
    check(`the same part again ends by itself (${turn})`, code === 0, `exit ${code}`);
    check(`with no window to mark in (${turn})`, !said.includes('the windows that mark are laid'));
    things = inbox();
    const latest = things[things.length - 1];
    const heldAgain = latest?.item.files?.[0];
    const partAgain = heldAgain ? pixelsOf(join(latest.dir, 'files', heldAgain.hash)) : { width: 0, height: 0, rgb: Buffer.alloc(0) };
    const offAgain = differing(partAgain, rect, turn);
    check(`it is cut from the screen as it is now, pixel by pixel (${turn})`, things.length === 1 + turn && offAgain === 0, `${things.length} things; ${partAgain.width}×${partAgain.height}, ${offAgain} pixels differ`);
    check(`of the same series (${turn})`, latest?.item.series === series, latest?.item.series);
  }
  // ---- The windows under the part ----
  const over = spawn('xterm', ['-geometry', '40x10+300+200', '-title', 'Iliad.pdf - Viewer', '-e', 'sleep', '600'], { env: { PATH: process.env.PATH, DISPLAY: app.display }, stdio: 'ignore' });
  const beside = spawn('xterm', ['-geometry', '40x10+1000+100', '-title', 'Beside', '-e', 'sleep', '600'], { env: { PATH: process.env.PATH, DISPLAY: app.display }, stdio: 'ignore' });
  await until(
    () => spawnSync('xdotool', ['search', '--class', 'xterm'], onTheDisplay(app.display)).stdout?.trim().split('\n').length ?? 0,
    (n) => n >= 3,
    8000,
  );
  await sleep(500);
  const told = cutAgain(app);
  check('a cut again with windows on the screen ends by itself', (await exited(told)) === 0);
  things = inbox();
  const withWindows = things[things.length - 1]?.item;
  check(
    'it is told the window over the part, its program and title, and not the one beside it',
    JSON.stringify(withWindows?.windows) === JSON.stringify([{ program: 'XTerm', title: 'Iliad.pdf - Viewer' }]),
    JSON.stringify(withWindows?.windows),
  );
  displayPicture(app.display, 'cut-2-windows-under-the-part');
  over.kill('SIGTERM');
  beside.kill('SIGTERM');

  // The monitors changed: the part was marked on another screen, so it is marked anew.
  execFileSync('python3', ['-I', join(root, 'scripts', 'try-screen', 'set-monitors.py'), 'left:960x1080+0+0', 'right:960x1080+960+0'], onTheDisplay(app.display));
  const anew = cutAgain(app);
  await until(() => anew.text(), (t) => t.includes('the windows that mark are laid'), 15000);
  const anewSaid = anew.text();
  check('on another screen the same part again marks anew', anewSaid.includes('it is marked anew') && anewSaid.includes('the windows that mark are laid'), anewSaid.split('\n').filter((l) => /cut::/.test(l)).join(' / ').slice(0, 600));
  anew.child.kill('SIGTERM');
  await exited(anew, 5000);
  xterm.kill('SIGTERM');
  check('and cuts nothing', inbox().length === 4, String(inbox().length));
  await app.close();
  app = null;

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
  check('and nothing more lies in the inbox', inbox().length === 4, String(inbox().length));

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
  const second = things[4];
  const held2 = second?.item.files?.[0];
  const part2 = held2 ? pixelsOf(join(second.dir, 'files', held2.hash)) : { width: 0, height: 0, rgb: Buffer.alloc(0) };
  const off2 = differing(part2, { ...rect2, x: 1920 + rect2.x });
  check('the part is cut from the picture where that monitor lies, pixel by pixel', off2 === 0, `${part2.width}×${part2.height}, ${off2} pixels differ`);

  // ---- The application takes them in ----
  app = await App.launch({ dataDir, keepData: true, width: W, height: H, onDisplay: (display) => setBackground(display, W, H) });
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis', 15000).catch(() => {});
  // Two documents in the Inbox: the four cuts of one part, and the cut on the second monitor.
  const documents = await until(() => app.inInbox(), (d) => d.length >= 2, 15000);
  check('the parts are documents in the Inbox: one for the cuts of one part, one for the other', documents.length === 2, JSON.stringify(documents));
  const read = [];
  for (const d of documents) read.push(await app.readDocument(d.id));
  // Every element that shows a picture: the cuts.
  const cuts = read.flat().filter((e) => e.pictures.length === 1);
  check('each part is a picture cut from the screen', cuts.length === 5 && cuts.every((e) => e.about?.way === 'screen' && !e.words.trim()), JSON.stringify(read.flat().map((e) => [e.depth, e.pictures.length, e.about?.way])));
  check('with no source', cuts.every((e) => e.sources.length === 0));
  check(
    'of the parts’ size',
    JSON.stringify(cuts.map((e) => [e.about?.pixels?.width, e.about?.pixels?.height]).sort()) === JSON.stringify([[300, 180], [300, 180], [300, 180], [300, 180], [400, 100]].sort()),
    JSON.stringify(cuts.map((e) => e.about?.pixels)),
  );
  const ofOnePart = read.find((elements) => elements.length === 5) ?? [];
  const parts = ofOnePart.filter((e) => e.depth === 1);
  check(
    'the four cuts of one part are one document, with an element for each, in the order they were cut',
    parts.length === 4 && parts.every((e) => e.pictures.length === 1) && parts.every((e, i) => i === 0 || (parts[i - 1].made ?? '') <= (e.made ?? '')),
    JSON.stringify(read.map((elements) => elements.map((e) => [e.depth, e.made]))),
  );
  check(
    'the cut on the second monitor is a document of its own, whose text is the picture',
    read.some((elements) => elements.length === 1 && elements[0].pictures.length === 1 && elements[0].about?.pixels?.width === 400),
    JSON.stringify(read.map((elements) => elements.length)),
  );
  check(
    'and the one cut with a window over it says so under what is known of it',
    JSON.stringify(parts[3]?.about?.windows) === JSON.stringify([{ program: 'XTerm', title: 'Iliad.pdf - Viewer' }]),
    JSON.stringify(parts.map((e) => e.about?.windows ?? null)),
  );
  check('the inbox of what waits is empty, the parts taken', inbox().length === 0);
  await app.screenshot('cut-4-in-the-inbox');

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
