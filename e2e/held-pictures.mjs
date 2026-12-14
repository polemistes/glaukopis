// Pictures that a design holds of its own (typesetting anew, step 18): a
// letter whose pages have a mark at their head and something pale behind all
// that is on them. They are on every page, taken by a click and adjusted as a
// box is, in the bar and in everything about it, here and on every page; the
// images of the document, which say where they are used; in the Word and the
// Writer files at their head; and with those the document is shared with, who
// had neither picture and have the same pages, page by page.
// Screenshots in e2e/output/held-<what>.png.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, freePort, root, sleep } from './harness.mjs';
import { bar, broughtIn, click, drawn, letGo, maps, remade, says, scroller, stamps, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-held-'));
let words = '---\ntitle: A Letter\n---\n\nDear reader,\n\n';
for (let p = 1; p <= 14; p++) words += `Paragraph${p} begins, ${'and it says no more than that of the sea, which nobody has seen. '.repeat(5 + (p % 4))}\n\n`;
writeFileSync(join(desk, 'letter.md'), words);
const moon = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><circle cx="150" cy="150" r="148" fill="#39506b"/><circle cx="105" cy="110" r="26" fill="#a0b4c8"/><circle cx="190" cy="180" r="38" fill="#a0b4c8"/></svg>`;

const invoke = (app, command, args = {}) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1])`, command, args);
const infoOf = async (app, name) => (await invoke(app, 'project_list')).find((p) => p.name === name);
const keep = (app, name, bytes) => invoke(app, 'files_add_image', { name, content: Buffer.from(bytes).toString('base64'), folder: null });
const design = (app, changes) => remade(app, () => app.exec(`window.__glaukopisPages.design(arguments[0])`, changes));
/** Where a part of a page stands in the window, told in points of the page. */
const spotOn = (app, page, x, y) =>
  app.execAsync(
    `const b = document.querySelector('[data-page="' + arguments[0] + '"]').getBoundingClientRect();
     const svg = await window.__glaukopisPages.svg(arguments[0]);
     const wide = Number(/viewBox="[\\d.-]+ [\\d.-]+ ([\\d.]+)/.exec(svg)[1]);
     return { x: b.left + (arguments[1] * b.width) / wide, y: b.top + (arguments[2] * b.width) / wide };`,
    page, x, y,
  );

// ---- the server ----
const binary = join(root, 'target', 'debug', 'glaukopis-server');
if (!existsSync(binary)) throw new Error(`No server at ${binary}. Build it first: cargo build -p glaukopis-server`);
const serverData = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-server-'));
const address = `127.0.0.1:${await freePort()}`;
const server = spawn(binary, ['--listen', address, '--data', serverData], { stdio: 'ignore' });
await until('the server to answer', () => fetch(`http://${address}/api/info`).then((r) => r.ok, () => false), 8000);

const app = await App.launch({ width: 1440, height: 900 });
let other;
try {
  await app.installErrorHook();
  await broughtIn(app, 'A Letter', join(desk, 'letter.md'));
  const plain = await stamps(app);
  const mark = await keep(app, 'moon.svg', moon);
  const photo = await keep(app, 'harbour.jpg', readFileSync(join(root, 'e2e/fixtures/photograph.jpg')));
  const image = (file, extension, alt) => ({ image: { file: file.hash, extension, alt } });
  await design(app, {
    'pages/text/boxes/mark': { carries: image(mark, 'svg', 'The moon'), from: 'page', inner: 60, width: 44, top: 24 },
    'pages/text/boxes/behind': {
      carries: image(photo, 'jpg', 'The harbour'), from: 'page', inner: 0, outer: 0, top: 0, foot: 0, order: -1, tone: 'ink', ink: '#39506b30',
    },
  });
  const all = (await stamps(app)).split(',');
  check('every page is another', all.length > 1 && all.every((stamp) => !plain.split(',').includes(stamp)));
  const boxes = (await maps(app)).map((map) => map.boxes.map((box) => `${box.name} ${box.carries}`));
  check('both are on every page, the one behind first', boxes.every((of) => of[0] === 'behind image' && of.includes('mark image')), JSON.stringify(boxes[0]));
  await app.exec(`${scroller}.scrollTop = 0`);
  await drawn(app);
  await app.screenshot('held-letter.png');

  // ---- taken and adjusted ----
  const of = (await maps(app, [1]))[0].boxes.find((box) => box.name === 'mark');
  check('it is as high as it is at its width', of.height === of.width && of.width === 44, `${of.width} ${of.height}`);
  await click(app, await spotOn(app, 1, of.x + 20, of.y + 20));
  let now = await bar(app);
  check('a click takes the mark', now?.is === 'box' && now.path.endsWith('Image') && !says(now).includes('Contains'), says(now));
  await app.screenshot('held-taken.png');
  await app.click('[data-taken-bar] [data-everything-open]');
  const P = '[data-everything]';
  await app.waitFor(P);
  await sleep(500);
  const groups = await app.exec(`return [...document.querySelectorAll('${P} [data-group-head]')].map((g) => g.querySelector('.what').textContent.trim())`);
  check('everything about it has what is shown and its colours', groups.includes('What is shown') && groups.includes('Colours'), groups.join(', '));
  await app.click(`${P} [data-group-head="tones"]`);
  await sleep(200);
  const tone = (value) => app.exec(
    `const f = document.querySelector('${P} [data-setting="tone"] select'); f.value = arguments[0]; f.dispatchEvent(new Event('change', { bubbles: true }));`, value);
  await app.click(`${P} [data-holds]`);
  await app.waitFor('.menu [role^="menuitem"]');
  const places = await app.exec(`return [...document.querySelectorAll('.menu [role^="menuitem"]')].map((e) => e.textContent.trim())`);
  await app.clickText('.menu [role^="menuitem"]', places.at(-1));
  await sleep(250);
  await remade(app, () => tone('grey'));
  const grey = (await stamps(app)).split(',');
  check('printed in grey it is so on every page', grey.every((stamp, n) => stamp !== all[n]), places.join(', '));
  await app.screenshot('held-everything.png');
  await remade(app, () => app.keys(['Control', 'z']));
  check('which is undone', (await stamps(app)) === all.join());
  await app.press('Escape');
  await letGo(app).catch(() => {});
  if (await app.exec(`return !!document.querySelector('${P}')`)) await app.press('Escape');
  await drawn(app);
  // In the margin under the text there is nothing but what lies behind.
  const behind = (await maps(app, [1]))[0].boxes[0];
  await click(app, await spotOn(app, 1, 12, 300));
  now = await bar(app);
  check('a click in the margin takes what lies behind', now?.is === 'box' && now.path.endsWith('Image') && behind.x === 0, says(now));
  await letGo(app);

  // ---- in the other kinds of file ----
  for (const [target, name] of [['docx', 'letter.docx'], ['odt', 'letter.odt']]) {
    const path = join(desk, name);
    await app.execAsync(`return await window.__glaukopisExport.to(arguments[0], arguments[1])`, path, target);
    const listed = spawnSync('unzip', ['-l', path], { encoding: 'utf8' }).stdout;
    check(`the file ${name} has the mark at its head`, (listed.match(/mark-[0-9a-f]+\.png/g) ?? []).length === 1, listed.match(/\S*mark-\S*/g)?.join(' '));
  }

  // ---- images of the document ----
  const info = await infoOf(app, 'A Letter');
  await app.go('#/files');
  await app.waitForText('body', 'moon.svg', 10000);
  const used = await until('the list to know them', async () => {
    const pictures = (await infoOf(app, 'A Letter')).pictures ?? [];
    return pictures.includes(mark.hash) && pictures.includes(photo.hash) ? pictures : null;
  }, 15000).catch(() => null);
  check('the document says that it shows both', !!used);

  // ---- shared: who joins has the same pages, and the pictures ----
  await app.go(`#/project/${info.id}`);
  await app.waitFor('[data-bar] [data-view]', 10000);
  await app.view('pages');
  await drawn(app);
  await app.shareWindow();
  await app.waitForText('dialog h2', 'Share this document');
  await app.type('dialog input[placeholder="glaukopis.example.org"]', address);
  await app.click('dialog input[placeholder="As the others know you"]');
  await app.keys('Robert');
  await sleep(600);
  await app.clickText('dialog footer button', 'Share');
  await app.waitForText('dialog .state', 'Connected', 10000);
  await app.clickText('dialog button', 'Make an invitation code');
  await app.waitFor('dialog .code', 5000);
  const code = (await app.text('dialog .code')).trim();
  await app.clickText('dialog footer button', 'Done');
  await app.waitGone('dialog[open]');

  other = await App.launch({ width: 1280, height: 860 });
  await other.installErrorHook();
  await other.waitForText('h2', 'Welcome to Glaukopis');
  await other.clickText('button', 'Join a shared document');
  await other.waitForText('dialog h2', 'Join a shared document');
  await other.type('dialog input[name="server"]', address);
  await other.type('dialog input[name="code"]', code);
  await other.type('dialog input[placeholder="As the others know you"]', 'Anna Lind');
  await other.clickText('dialog footer button', 'Join');
  await other.waitFor('[data-bar] [data-view]', 15000);
  await other.view('pages');
  // The pictures may come after the text, and the pages are then made again. A photograph that says where and with what it
  // was taken is given a copy that does not before it is sent, which takes its place in the design too.
  const same = await until('the pages of the one who joined to be those of the other', async () => (await stamps(other)) === (await stamps(app)), 60000).catch(() => false);
  check('who joins has the same pages, page by page', !!same, `${(await stamps(other)).slice(0, 80)} / ${(await stamps(app)).slice(0, 80)}`);
  await drawn(other);
  await other.screenshot('held-joined.png');
  const given = (await invoke(other, 'files_list')).files.map((file) => file.hash);
  const held = (await maps(app, [1]))[0].boxes.filter((box) => box.carries === 'image').length;
  check('and the files of both pictures, and no others', held === 2 && given.length === 2 && given.includes(mark.hash) && !given.includes(photo.hash), given.length);
  const svg = await other.execAsync(`return await window.__glaukopisPages.svg(1)`);
  check('which are seen there', (svg.match(/<image /g) ?? []).length === 2 && !svg.includes('#d9d9d9'));
  const errors = (await app.pageErrors()).filter((e) => !/Failed to load resource/.test(e));
  check('nothing failed in the pages', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('held-failure').catch(() => {});
} finally {
  await app.close();
  await other?.close();
  server.kill('SIGTERM');
  await sleep(200);
  for (const dir of [serverData, desk]) rmSync(dir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
