// Collecting on the phone and finding it on a computer (stage 6 of
// docs/plans/a-general-writing-program.md): `glaukopis --phone` beside the
// application as a computer of the same writer and the real server, each in
// a folder of the run. The phone joins the computer's home; its settings
// list it as this device, beside the computer. A text written
// on the phone (New snippet, Done) and a picture collected as the picker
// hands one over go, at the phone's round, into the inbox of the home, and
// at the computer's into its Snippets: the text a text snippet with its
// words, the picture an image snippet whose file is the picture byte for
// byte, each saying the phone it was collected on. On the phone both say
// they are sent. With *Remove once sent* chosen in the phone's settings, a
// thing collected after leaves the phone once it is sent, and is on the
// computer. The phone's folder holds no Snippets. No errors in either page.
// Screenshots in e2e/output/phone-sync-<n>-<what>.png.

import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, freePort, root, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

async function until(what, fn, ms = 15000) {
  const start = Date.now();
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(250);
  }
}

const invoke = (app, command, args = {}) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, command, args);

async function lastSame(app) {
  const status = await invoke(app, 'sync_status');
  return status.last ? Date.parse(status.last) : 0;
}

async function settle(app, since, what) {
  await invoke(app, 'sync_now');
  await until(what, async () => (await lastSame(app)) > since, 30000);
}


// ---- the server ----
const binary = join(root, 'target', 'debug', 'glaukopis-server');
if (!existsSync(binary)) throw new Error(`No server at ${binary}. Build it first: cargo build -p glaukopis-server`);
const serverData = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-server-'));
const port = await freePort();
const address = `127.0.0.1:${port}`;
const serverLog = [];

function startServer() {
  const child = spawn(binary, ['--listen', address, '--data', serverData, '--password', 'sesame'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stderr.on('data', (d) => serverLog.push(String(d)));
  child.stdout.on('data', (d) => serverLog.push(String(d)));
  return child;
}

async function serverAnswers() {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(`http://${address}/api/info`)).ok) return;
    } catch {
      await sleep(100);
    }
  }
  throw new Error(`the server did not answer:\n${serverLog.join('')}`);
}

async function endServer() {
  const ended = new Promise((done) => server.once('exit', done));
  server.kill();
  await ended;
}

let server = startServer();
await serverAnswers();

/** The snippets of the computer, as its page reads them. */
const snippetsOf = async (app) =>
  (await app.exec(`return window.__glaukopisNotebook?.read() ?? null`))?.snippets ?? [];
const things = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('[data-phone-thing]')).map((t) => ({
    id: t.dataset.phoneThing, text: t.textContent.replace(/\\s+/g, ' ').trim(), unsent: !!t.querySelector('[data-phone-unsent]') }))`);

// The picture of one dot of `contract.rs`, and one of another colour.
const DOT = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');

/** The computer's Snippets shown, so that its page reads what came. */
async function deskSnippets(app) {
  if (await app.exists('[data-notebook]')) return;
  await app.click('[data-place="library"]');
  await app.waitFor('[data-top-row] [data-library-switch]', 8000);
  await app.clickText('[data-library-switch] [role="radio"]', 'Snippets');
  await app.waitFor('[data-notebook]', 8000);
}

/** Rounds on both until the computer's Snippets has what `found` looks for. */
async function arrives(desk, phone, what, found) {
  return until(what, async () => {
    await invoke(phone, 'sync_now');
    await invoke(desk, 'sync_now');
    const all = await snippetsOf(desk);
    return found(all);
  }, 60000).catch(() => null);
}

const phoneData = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-phone-'));

let desk;
let phone;
try {
  desk = await App.launch({ width: 1280, height: 860 });
  phone = await App.launch({ args: ['--phone'], dataDir: phoneData, keepData: true, width: 412, height: 915 });
  await desk.installErrorHook();
  await phone.installErrorHook();
  await phone.waitUntil(`return !!window.__glaukopisPhone`, 15000, 'the hooks of the page');
  await invoke(desk, 'sync_start', { server: address, name: 'Desk', password: 'sesame' });
  const { code } = await invoke(desk, 'sync_code');
  await invoke(phone, 'sync_join', { server: address, code, name: 'Phone' });
  await settle(desk, 0, 'the computer to settle');
  await settle(phone, 0, 'the phone to settle');
  await deskSnippets(desk);

  // ---- the settings say what the phone does ----
  await phone.click('[data-phone-settings-open]');
  await phone.waitFor('[data-synchronization]', 8000);
  const said = await phone.exec(`return document.querySelector('[data-synchronization]').textContent`);
  check('the settings list the phone as this device, and the computer', said.includes('Phone (this device)') && said.includes('Desk'), said.slice(0, 200));
  await phone.screenshot('phone-sync-1-settings');
  await phone.click('[data-phone-back]');
  await phone.waitFor('[data-phone-collected]', 8000);

  // ---- a text and a picture collected ----
  await phone.click('[data-phone-write]');
  await phone.waitFor('[data-phone-write-place] .ProseMirror', 8000);
  await phone.click('[data-phone-write-place] .ProseMirror');
  await phone.keys('Written on the phone');
  await sleep(600);
  await phone.click('[data-phone-done]');
  await phone.waitFor('[data-phone-collected]', 8000);
  await phone.execAsync(`return await window.__glaukopisPhone.collect([{ name: 'dot.png', content: arguments[0] }]);`, DOT.toString('base64'));
  const both = await arrives(desk, phone, 'the text and the picture on the computer', (all) => {
    const text = all.find((s) => s.words.includes('written on the phone'));
    const image = all.find((s) => s.kind === 'image' && s.image?.hash);
    return text && image ? { text, image } : null;
  });
  check('the text is a text snippet on the computer', both?.text?.kind === 'text', JSON.stringify(both?.text));
  check('it says the phone it was collected on', both?.text?.about?.device === 'Phone', JSON.stringify(both?.text?.about));
  check('the picture is an image snippet', !!both?.image, JSON.stringify(both?.image));
  const kept = both?.image ? await invoke(desk, 'file_path', { hash: both.image.image.hash }).catch(() => null) : null;
  check('its file is the picture byte for byte', !!kept && existsSync(kept) && sha(readFileSync(kept)) === sha(DOT), String(kept));
  await desk.screenshot('phone-sync-2-on-the-computer');
  const sent = await until('both said sent on the phone', async () => {
    const list = await things(phone);
    return list.length === 2 && list.every((t) => !t.unsent) ? list : null;
  }, 15000).catch(() => null);
  check('on the phone both say they are sent, and stay there', !!sent, JSON.stringify(await things(phone)));
  await phone.screenshot('phone-sync-3-sent');

  // ---- removed once sent ----
  await phone.click('[data-phone-settings-open]');
  await phone.waitFor('[data-phone-keeping]', 5000);
  await phone.clickText('[data-phone-keeping] button', 'Remove once sent');
  await sleep(800);
  await phone.click('[data-phone-back]');
  await phone.waitFor('[data-phone-collected]', 8000);
  const third = await phone.execAsync(`return await window.__glaukopisPhone.collect([{ name: 'again.png', content: arguments[0] }]);`, DOT.toString('base64'));
  await arrives(desk, phone, 'the third on the computer', (all) => (all.filter((s) => s.kind === 'image').length >= 2 ? all : null));
  const gone = await until('the third gone from the phone', async () => !(await things(phone)).some((t) => t.id === third), 15000).catch(() => false);
  check('with Remove once sent, a thing leaves the phone once it is sent', gone, JSON.stringify(await things(phone)));
  check('and it is on the computer', (await snippetsOf(desk)).filter((s) => s.kind === 'image').length >= 2);
  check('the phone\'s folder holds no Snippets', !existsSync(join(phoneData, 'snippets', 'state.bin')) && !existsSync(join(phoneData, 'notebook', 'state.bin')));

  const deskErrors = await desk.pageErrors();
  const phoneErrors = await phone.pageErrors();
  check('no errors in the phone\'s page', phoneErrors.length === 0, phoneErrors.join(' | '));
  check('no errors in the computer\'s page', deskErrors.length === 0, deskErrors.join(' | '));
} catch (error) {
  check('the script ran to its end', false, error.stack ?? String(error));
} finally {
  await phone?.close().catch(() => {});
  await desk?.close().catch(() => {});
  server.kill();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
