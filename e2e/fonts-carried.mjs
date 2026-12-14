// A document carries the fonts it is set in (typesetting anew, step 16): the
// real server, and the application running twice, each with a data directory
// and with fonts of its own. The one has a font that no other computer has,
// installed; the other has no fonts at all, as its file of fontconfig says,
// which the core and the web view both go by. A document set in that font
// comes to carry it, once, with its pages as they were; it is among the files,
// as a font, used in the document; shared, the one who joins is given the
// file, and the pages there are the same, page by page; and where the font is
// no longer asked for and nothing can be undone, it is let go.
// Screenshots in e2e/output/fonts-carried-<what>.png.

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, freePort, root, sleep } from './harness.mjs';
import { broughtIn, drawn, remade, stamps, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const OWN = 'Own Letters X';
/** A font with another name in its file, as one of a writer's own: as `crates/core/tests/common/own_font.rs` makes it. */
function renamed(file) {
  const bytes = readFileSync(file);
  const wide = (text) => Buffer.from(text, 'utf16le').swap16();
  for (const [from, to] of [
    ['Courier Prime', OWN],
    ['CourierPrime', 'OwnLettersXY'],
  ])
    for (const as of [Buffer.from, wide])
      for (let at = bytes.indexOf(as(from)); at >= 0; at = bytes.indexOf(as(from), at + 1)) as(to).copy(bytes, at);
  return bytes;
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-fonts-'));
/** The fonts that a computer has, as its file of fontconfig says. */
function computer(name, fonts) {
  const dir = join(desk, name);
  mkdirSync(dir);
  for (const [file, of] of Object.entries(fonts)) writeFileSync(join(dir, file), renamed(join(root, 'resources/fonts/courier-prime', of)));
  const says = join(desk, `${name}.conf`);
  writeFileSync(says, `<?xml version="1.0"?><fontconfig><dir>${dir}</dir><cachedir>${join(desk, `${name}-cache`)}</cachedir></fontconfig>\n`);
  return { FONTCONFIG_FILE: says };
}
const withFont = computer('with', { 'own.ttf': 'CourierPrime-Regular.ttf', 'own-italic.ttf': 'CourierPrime-Italic.ttf' });
const without = computer('without', {});

let words = '---\ntitle: The Sea\n---\n\n';
for (let p = 1; p <= 24; p++) words += `Paragraph${p} begins, ${'and it says no more than that of the sea, which it has *never* seen. '.repeat(4 + (p % 4))}\n\n`;
writeFileSync(join(desk, 'sea.md'), words);

// ---- the server ----
const binary = join(root, 'target', 'debug', 'glaukopis-server');
if (!existsSync(binary)) throw new Error(`No server at ${binary}. Build it first: cargo build -p glaukopis-server`);
const serverData = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-server-'));
const port = await freePort();
const address = `127.0.0.1:${port}`;
const serverLog = [];
const server = spawn(binary, ['--listen', address, '--data', serverData], { stdio: ['ignore', 'pipe', 'pipe'] });
server.stderr.on('data', (d) => serverLog.push(String(d)));
server.stdout.on('data', (d) => serverLog.push(String(d)));
await until('the server to answer', () => fetch(`http://${address}/api/info`).then((r) => r.ok, () => false), 8000);

const invoke = (app, command, args = {}) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1])`, command, args);
/** The fonts among the files of a computer. */
const fontsOf = async (app) => (await invoke(app, 'files_list')).files.filter((file) => file.kind === 'font');
const infoOf = async (app, name) => (await invoke(app, 'project_list')).find((p) => p.name === name);
const design = (app, changes) => remade(app, () => app.exec(`window.__glaukopisPages.design(arguments[0])`, changes));

let owner;
let guest;
const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-fonts-owner-'));
try {
  owner = await App.launch({ width: 1280, height: 860, env: withFont, dataDir, keepData: true });
  guest = await App.launch({ width: 1280, height: 860, env: without });
  await owner.installErrorHook();
  await guest.installErrorHook();
  const there = async (app) => (await invoke(app, 'fonts_list')).filter((font) => font.whose === 'computer').map((font) => font.name);
  check('the one computer has the font and no other, and the other has none', (await there(owner)).join() === OWN && (await there(guest)).length === 0);

  // ---- a document set in the font ----
  await broughtIn(owner, 'The Sea', join(desk, 'sea.md'));
  const plain = await stamps(owner);
  check('in fonts of Glaukopis, it carries none', (await fontsOf(owner)).length === 0);
  await design(owner, { 'styles/text/font': OWN });
  const set = await stamps(owner);
  check('in the font, its pages are others', set !== plain);
  const kept = await until('the font to be among the files', async () => {
    const all = await fontsOf(owner);
    return all.length >= 2 ? all : null;
  });
  check('the files of it are among those of the library', kept.map((file) => file.name).sort().join() === 'own-italic.ttf,own.ttf', kept.map((file) => file.name).join());
  // The pages are made once more, with what the document carries.
  await sleep(4000);
  await drawn(owner);
  check('and its pages are as they were', (await stamps(owner)) === set);
  check('taken in once', (await fontsOf(owner)).length === 2);
  await owner.screenshot('fonts-carried-owner');

  // ---- it is shared ----
  await owner.shareWindow();
  await owner.waitForText('dialog h2', 'Share this document');
  await owner.type('dialog input[placeholder="glaukopis.example.org"]', address);
  await owner.click('dialog input[placeholder="As the others know you"]');
  await owner.keys('Robert');
  await sleep(600);
  await owner.clickText('dialog footer button', 'Share');
  await owner.waitForText('dialog .state', 'Connected', 10000);
  await owner.clickText('dialog button', 'Make an invitation code');
  await owner.waitFor('dialog .code', 5000);
  const code = (await owner.text('dialog .code')).trim();
  await owner.clickText('dialog footer button', 'Done');
  await owner.waitGone('dialog[open]');

  await guest.waitForText('h2', 'Welcome to Glaukopis');
  await guest.clickText('button', 'Join a shared document');
  await guest.waitForText('dialog h2', 'Join a shared document');
  await guest.type('dialog input[name="server"]', address);
  await guest.type('dialog input[name="code"]', code);
  await guest.type('dialog input[placeholder="As the others know you"]', 'Anna Lind');
  await guest.clickText('dialog footer button', 'Join');
  await guest.waitFor('[data-bar] [data-view]', 15000);
  await guest.view('pages');
  await until('the pages of the one who joined to be those of the other', async () => (await stamps(guest)) === set, 60000).then(
    () => check('the one who joins has the same pages, page by page', true),
    async () => check('the one who joins has the same pages, page by page', false, `${(await stamps(guest)).slice(0, 120)} / ${set.slice(0, 120)}`),
  );
  await drawn(guest);
  await guest.screenshot('fonts-carried-guest');
  const given = await fontsOf(guest);
  check('and the files of the font', given.map((file) => file.hash).sort().join() === kept.map((file) => file.hash).sort().join(), given.map((file) => file.name).join());
  check('which is still not installed there', (await there(guest)).length === 0);

  // ---- among the files ----
  await owner.go('#/files');
  await owner.waitForText('body', 'own.ttf', 10000);
  await until('the files to say where the font is used', () => owner.exec(`return document.body.textContent.includes('A font in The Sea')`), 20000).then(
    () => check('the list of files says in which document it is a font', true),
    () => check('the list of files says in which document it is a font', false),
  );
  await owner.screenshot('fonts-carried-files');
  const errors = [...(await owner.pageErrors()), ...(await guest.pageErrors())].filter((e) => !/WebSocket|websocket|Failed to load resource/.test(e));
  check('nothing failed in the pages', errors.length === 0, errors.join(' ‖ '));
  await guest.close();
  guest = null;

  // ---- another font is chosen, and the document opened again ----
  await owner.go(`#/project/${(await infoOf(owner, 'The Sea')).id}`);
  await owner.waitFor('[data-bar] [data-view]', 10000);
  await owner.view('pages');
  await drawn(owner);
  await design(owner, { 'styles/text/font': 'Literata' });
  await sleep(3000);
  const carries = async () => (await infoOf(owner, 'The Sea')).fonts?.length ?? 0;
  await owner.close();
  owner = await App.launch({ width: 1280, height: 860, env: withFont, dataDir, keepData: true });
  await owner.installErrorHook();
  check('a font no longer used is kept while the choice could be undone', (await carries()) === 2, String(await carries()));
  await owner.go(`#/project/${(await infoOf(owner, 'The Sea')).id}`);
  await owner.waitFor('[data-bar] [data-view]', 10000);
  await owner.view('pages');
  await drawn(owner);
  await sleep(1000);
  // What the list knows of a document is written as it is closed.
  await owner.go('#/files');
  await until('the font to be let go', async () => (await carries()) === 0, 8000).then(
    () => check('and let go when the document was opened again', true),
    async () => check('and let go when the document was opened again', false, String(await carries())),
  );
  check('while its files stay among those of the library', (await fontsOf(owner)).length === 2);
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await owner?.screenshot('fonts-carried-failure-owner').catch(() => {});
  await guest?.screenshot('fonts-carried-failure-guest').catch(() => {});
  console.error(serverLog.slice(-20).join(''));
} finally {
  await owner?.close();
  await guest?.close();
  server.kill('SIGTERM');
  await sleep(200);
  for (const dir of [serverData, desk, dataDir]) rmSync(dir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
