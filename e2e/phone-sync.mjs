// Collecting on the phone and finding it on a computer
// (docs/plans/the-inbox-on-the-phone.md): `glaukopis --phone` beside the
// application as a computer of the same writer and the real server, each in
// a folder of the run. The phone joins the computer's home; its settings
// list it as this device, beside the computer. A text written on the phone
// (New snippet, Done) and a picture collected as the picker hands one over
// are made documents on the phone, in its Inbox, and at the rounds of both
// they are on the computer as those same documents, in its Inbox: the text
// a document of its words, the picture a document whose text is the
// picture, its file the picture byte for byte, each saying the phone it was
// collected on. On the phone neither is coloured once a round has sent it.
// The phone's folder holds no Snippets. No errors in either page.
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

/** What the computer took in: the elements of the documents of its Inbox. */
const takenOn = (app) => app.takenIn();
/** The documents listed on the phone in the folder shown, with whether each is coloured as not yet on the server. */
const rows = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('[data-phone-row^="d:"]')).map((r) => ({
    id: r.dataset.phoneRow.slice(2), unsent: !!r.querySelector('[data-unsent]') }))`);

// The picture of one dot of `contract.rs`.
const DOT = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');

/** Rounds on both until the computer's Inbox has what `found` looks for. */
async function arrives(desk, phone, what, found) {
  let last = null;
  return until(what, async () => {
    try {
      await invoke(phone, 'sync_now');
      await invoke(desk, 'sync_now');
      return found(await takenOn(desk));
    } catch (error) {
      // A round under way, or a document read while it arrives: asked again.
      if (String(error) !== last) console.log(`      (${what}: ${(last = String(error))})`);
      return null;
    }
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

  // ---- the settings say what the phone does ----
  await phone.click('[data-phone-settings-open]');
  await phone.waitFor('[data-synchronization]', 8000);
  const said = await phone.exec(`return document.querySelector('[data-synchronization]').textContent`);
  check('the settings list the phone as this device, and the computer', said.includes('Phone (this device)') && said.includes('Desk'), said.slice(0, 200));
  await phone.screenshot('phone-sync-1-settings');
  await phone.click('[data-phone-back]');

  // ---- a text and a picture collected ----
  await phone.waitFor('[data-phone-inbox]', 8000);
  await phone.click('[data-phone-write]');
  await phone.waitFor('[data-phone-write-place] .ProseMirror', 8000);
  await phone.click('[data-phone-write-place] .ProseMirror');
  await phone.keys('Written on the phone');
  await sleep(600);
  await phone.click('[data-phone-done]');
  await phone.waitFor('[data-phone-inbox]', 8000);
  // What the hook gives is what the taking under way made, the text among it, if the text is still being made: the documents are told apart by what they hold.
  await phone.execAsync(`return await window.__glaukopisPhone.collect([{ name: 'dot.png', content: arguments[0] }]);`, DOT.toString('base64'));
  const made = await until('both documents on the phone', async () => {
    const list = (await invoke(phone, 'project_list')).filter((p) => p.folder === 'inbox');
    const text = list.find((p) => (p.description ?? '').includes('Written on the phone'));
    const picture = list.find((p) => p.pictures?.length === 1);
    return text && picture ? { text: text.id, picture: picture.id } : null;
  }, 15000).catch(() => null);
  check('the text and the picture are documents in the phone\'s Inbox', !!made, JSON.stringify(await invoke(phone, 'project_list')));
  await phone.screenshot('phone-sync-2-made');
  const both = await arrives(desk, phone, 'the text and the picture on the computer', (all) => {
    const text = all.find((e) => e.document === made?.text && e.depth === 0);
    const image = all.find((e) => e.document === made?.picture && e.depth === 0);
    return text?.words.includes('Written on the phone') && image?.pictures.length === 1 ? { text, image } : null;
  });
  check('the text is the same document on the computer, of its words, in its Inbox', !!both?.text && both.text.pictures.length === 0 && both.text.folder === 'inbox', JSON.stringify(both?.text));
  check('it says the phone it was collected on', both?.text?.about?.device === 'Phone', JSON.stringify(both?.text?.about));
  check('the picture is the same document, whose text is the picture', !!both?.image && both.image.folder === 'inbox', JSON.stringify(both?.image));
  check('it says the phone too', both?.image?.about?.device === 'Phone', JSON.stringify(both?.image?.about));
  const kept = both?.image ? await invoke(desk, 'file_path', { hash: both.image.pictures[0] }).catch(() => null) : null;
  check('its file on the computer is the picture byte for byte', !!kept && existsSync(kept) && sha(readFileSync(kept)) === sha(DOT), String(kept));
  await desk.screenshot('phone-sync-3-on-the-computer');
  const sent = await until('neither coloured on the phone', async () => {
    await invoke(phone, 'sync_now');
    const list = await rows(phone);
    return list.length === 2 && list.every((t) => !t.unsent) ? list : null;
  }, 20000).catch(() => null);
  check('on the phone neither is coloured once a round has sent it', !!sent, JSON.stringify(await rows(phone)));
  await phone.screenshot('phone-sync-4-sent');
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
