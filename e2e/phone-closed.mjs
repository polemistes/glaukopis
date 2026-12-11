// A thing shared and a round of the synchronization with the phone's app
// closed (docs/plans/the-inbox-on-the-phone.md; the door of the shell,
// src-tauri/src/door.rs): as Android's part hands over what another app
// shared and WorkManager runs a round, tried on a computer as `glaukopis
// --phone --share <said> <from>` and `glaukopis --phone --round`, which end
// with what the door gives (a round: 0 for done, 1 for to be tried again).
// With the real server, the application as a computer and the phone's role,
// each in a folder of the run.
//
// In a folder that is in no home, the round ends with 0 and the folder
// holds nothing new. The phone joins the computer's home, and both settle.
// The server is ended and the role ended; words and a picture are shared:
// the door makes them a document in the phone's Inbox at once, with no
// window, and nothing waits in the phone's inbox. The round ends with 1:
// the server was not reached. The server is started again on the same
// folder and port: the round ends with 0, its log says it had no window,
// and the document is on the computer, in its Inbox, saying the phone and
// the app it was shared from, its picture byte for byte, the role never
// started. With the phone's role running, the round ends with 1 (the folder
// is the role's, in another process) and harms nothing; a thing shared then
// waits in the phone's inbox, and when the page is told of it, as the
// Android part tells it, it is made a document, sent by the role's own
// round and is on the computer. No errors in either page.
// Screenshots in e2e/output/phone-closed-<n>-<what>.png.

import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, freePort, root, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${String(detail).replace(/\s*\n\s*/g, ' / ')})` : ''}`);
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

const binaryOfApp = process.env.GLAUKOPIS_E2E_BINARY ?? join(root, 'target', 'debug', 'glaukopis');

/** `glaukopis --phone --round` in the folder: what it ended with. */
function round(dataDir) {
  const ran = spawnSync(binaryOfApp, ['--phone', '--round'], {
    env: { ...process.env, GLAUKOPIS_DATA_DIR: dataDir, GLAUKOPIS_LANGUAGE: 'en', GLAUKOPIS_LOG: 'info' },
    encoding: 'utf8',
    timeout: 120000,
  });
  return { code: ran.status, said: `${ran.stdout ?? ''}${ran.stderr ?? ''}` };
}

/** The names under a folder, with their folders, sorted. */
function namesUnder(dir) {
  const found = [];
  const walk = (at, prefix) => {
    if (!existsSync(at)) return;
    for (const entry of readdirSync(at, { withFileTypes: true })) {
      found.push(prefix + entry.name);
      if (entry.isDirectory()) walk(join(at, entry.name), `${prefix}${entry.name}/`);
    }
  };
  walk(dir, '');
  return found.sort();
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

// The picture of one dot of `contract.rs`.
const DOT = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');

/**
 * Words, and pictures where given, shared into the phone's folder as the
 * Android part hands them to the door: `glaukopis --phone --share`. What
 * the door gave: the thing's name in the inbox, or a problem.
 */
function share(dataDir, words, pictures = []) {
  const from = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-sharing-'));
  const files = pictures.map((bytes, i) => {
    writeFileSync(join(from, `picture${i}`), bytes);
    return { at: `picture${i}`, name: `picture${i}.png` };
  });
  const ran = spawnSync(binaryOfApp, ['--phone', '--share', JSON.stringify({ text: words, app: 'Firefox', files }), from], {
    env: { ...process.env, GLAUKOPIS_DATA_DIR: dataDir, GLAUKOPIS_LANGUAGE: 'en', GLAUKOPIS_LOG: 'info' },
    encoding: 'utf8',
    timeout: 60000,
  });
  const line = (ran.stdout ?? '').trim().split('\n').filter((l) => l.startsWith('{')).pop() ?? '{}';
  return { code: ran.status, put: JSON.parse(line), said: `${ran.stdout ?? ''}${ran.stderr ?? ''}` };
}

/** What lies in the phone's inbox, by name. */
const waiting = (dataDir) => {
  const dir = join(dataDir, 'notebook', 'inbox');
  return existsSync(dir) ? readdirSync(dir).filter((n) => !n.startsWith('.')) : [];
};

/** The documents of the phone's folder, read from the disk: their ids. */
const documentsOn = (dataDir) => {
  const dir = join(dataDir, 'projects');
  return existsSync(dir) ? readdirSync(dir).filter((n) => /^[0-9a-f-]{36}$/.test(n)) : [];
};

const phoneData = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-phone-'));
const nowhere = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-phone-nowhere-'));

let desk;
let phone;
try {
  // ---- 1. a folder in no home ----
  const before = namesUnder(nowhere);
  const alone = round(nowhere);
  check('in a folder that is in no home, the round ends with 0', alone.code === 0, `${alone.code}: ${alone.said.slice(-300)}`);
  check('and the folder holds nothing new', JSON.stringify(namesUnder(nowhere)) === JSON.stringify(before), namesUnder(nowhere).join(', '));

  // ---- 2. the phone joins the computer's home ----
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
  check('the phone has joined the computer\'s home', (await invoke(phone, 'sync_status')).on);
  const phoneErrors = await phone.pageErrors();

  // ---- 3. the server ended, the role ended, a thing shared ----
  await endServer();
  await phone.close();
  phone = null;
  const had = documentsOn(phoneData);
  const shared = share(phoneData, 'Shared with the server away', [DOT]);
  check('the door keeps what was shared', shared.code === 0 && !!shared.put.id && !shared.put.problem, `${shared.code}: ${JSON.stringify(shared.put)} ${shared.said.slice(-300)}`);
  const made = documentsOn(phoneData).filter((id) => !had.includes(id));
  check('it is made a document in the phone\'s folder at once, with no window', made.length === 1, made.join(', '));
  check('and nothing waits in the phone\'s inbox', waiting(phoneData).length === 0, waiting(phoneData).join(', '));
  const away = round(phoneData);
  check('with the server away, the round ends with 1: to be tried again', away.code === 1, `${away.code}: ${away.said.slice(-300)}`);

  // ---- 4. the server back: the round sends the document, with no window ----
  server = startServer();
  await serverAnswers();
  const back = round(phoneData);
  check('with the server back, the round ends with 0', back.code === 0, `${back.code}: ${back.said.slice(-300)}`);
  check('the round said in its log that it had no window', /a round of the synchronization with no window/.test(back.said), back.said.slice(-400));
  const arrived = await until('the document of the phone on the computer', async () => {
    await invoke(desk, 'sync_now').catch(() => {});
    const found = (await desk.takenIn().catch(() => [])).filter((e) => e.document === made[0]);
    return found.some((e) => e.pictures.length === 1) && found.some((e) => e.words.includes('Shared with the server away')) ? found : null;
  }, 45000).catch(() => []);
  check('the document is on the computer, in its Inbox, its words and its picture, the role never started again', arrived.length >= 2 && arrived.every((e) => e.folder === 'inbox'), JSON.stringify(arrived));
  const part = arrived.find((e) => e.pictures.length === 1);
  check('it says the phone it was collected on, and the app it was shared from', part?.about?.device === 'Phone' && part?.about?.app === 'Firefox', JSON.stringify(part?.about));
  // The file follows its record, at a round after it.
  const kept = part ? await until("the picture's file on the computer", async () => {
    await invoke(desk, 'sync_now').catch(() => {});
    const path = await invoke(desk, 'file_path', { hash: part.pictures[0] }).catch(() => null);
    return path && existsSync(path) ? path : null;
  }, 30000).catch(() => null) : null;
  check('its picture is on the computer byte for byte', !!kept && sha(readFileSync(kept)) === sha(DOT), String(kept));
  await desk.screenshot('phone-closed-2-on-the-computer');

  // ---- 5. a round, and a thing shared, while the role runs ----
  phone = await App.launch({ args: ['--phone'], dataDir: phoneData, keepData: true, width: 412, height: 915 });
  await phone.installErrorHook();
  await phone.waitUntil(`return !!window.__glaukopisPhone`, 15000, 'the hooks of the page');
  await phone.waitFor(`[data-phone-row="d:${made[0]}"]`, 10000).catch(() => {});
  check('the phone\'s page lists the document the door made', await phone.exists(`[data-phone-row="d:${made[0]}"]`));
  await phone.screenshot('phone-closed-3-the-phone');
  const beside = round(phoneData);
  check('with the role running, the round ends with 1: the folder is the role\'s', beside.code === 1, `${beside.code}: ${beside.said.slice(-300)}`);
  const later = share(phoneData, 'Shared after a round beside');
  check('a thing shared while the role runs waits in the phone\'s inbox for its page', !!later.put.id && waiting(phoneData).includes(later.put.id), `${JSON.stringify(later.put)} ${waiting(phoneData).join(', ')}`);
  await phone.execAsync(`await window.__glaukopisPhone.asked({ kept: { [arguments[0]]: 'Firefox' } });`, later.put.id);
  const second = await until('the second thing on the computer', async () => {
    await invoke(phone, 'sync_now').catch(() => {});
    await invoke(desk, 'sync_now').catch(() => {});
    const found = (await desk.takenIn().catch(() => [])).filter((e) => e.words.includes('Shared after a round beside'));
    return found.length ? found : null;
  }, 45000).catch(() => []);
  check('told of it, the page makes it a document, which the role sends to the computer', second.length === 1 && second[0].folder === 'inbox' && waiting(phoneData).length === 0, JSON.stringify(second));
  await desk.screenshot('phone-closed-4-after-a-round-beside');

  const deskErrors = await desk.pageErrors();
  const laterErrors = await phone.pageErrors();
  check('no errors in the pages of the phone', phoneErrors.length === 0 && laterErrors.length === 0, [...phoneErrors, ...laterErrors].join(' | '));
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
