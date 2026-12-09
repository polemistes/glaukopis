// A file larger than the server takes is told of as it is added (record
// 0120, the addendum of 2026-12-09): the real server, set to take files of
// one megabyte at the most, and the application in a home on it. A small
// file taken into the library says nothing; a large one is told of at the
// foot of the window, by its name and with the most the server takes, and
// the notice stays until it is dismissed. A large file that was there
// before the home is no notice, and out of the home nothing is told of any
// file.

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep, freePort } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

async function until(what, fn, ms = 8000) {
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

// ---- the server, which takes files of one megabyte ----
const binary = join(root, 'target', 'debug', 'glaukopis-server');
if (!existsSync(binary)) throw new Error(`No server at ${binary}. Build it first: cargo build -p glaukopis-server`);
const serverData = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-server-'));
const address = `127.0.0.1:${await freePort()}`;
const serverLog = [];
const server = spawn(binary, ['--listen', address, '--data', serverData, '--password', 'sesame', '--max-home-file-mb', '1'], {
  stdio: ['ignore', 'pipe', 'pipe'],
});
server.stderr.on('data', (d) => serverLog.push(String(d)));
server.stdout.on('data', (d) => serverLog.push(String(d)));
for (let i = 0; ; i++) {
  try {
    if ((await fetch(`http://${address}/api/info`)).ok) break;
  } catch {
    if (i > 60) throw new Error(`the server did not answer:\n${serverLog.join('')}`);
    await sleep(100);
  }
}

// ---- the files, on the desk ----
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const file = (name, bytes, fill) => {
  const path = join(desk, name);
  writeFileSync(path, Buffer.alloc(bytes, fill));
  return path;
};
const small = file('a small scan.pdf', 2000, 'a');
const large = file('a large scan.pdf', (3 << 20) / 2, 'b');
const before = file('large before the home.pdf', (3 << 20) / 2, 'c');
const after = file('large after the home.pdf', (3 << 20) / 2, 'd');
const second = file('another small scan.pdf', 3000, 'e');

let app;
try {
  app = await App.launch({ width: 1280, height: 860 });
  await app.installErrorHook();
  const takeIn = (path) => invoke(app, 'files_take_in', { paths: [path], folder: null, structure: false, ticket: null });
  /** What the notices at the foot of the window say. */
  const told = () => app.exec(`return Array.from(document.querySelectorAll('.toast .message')).map((t) => t.textContent)`);
  const toldOf = async (name) => (await told()).filter((words) => words.includes(name));
  /**
   * A round in which nothing went wrong, which is one after the server has
   * said what it takes: the round that finds a file too large says so and
   * is not counted as one in which everything was brought to be the same.
   */
  const round = async () => {
    const from = (await invoke(app, 'sync_status')).last;
    await invoke(app, 'sync_now');
    return until('a round', async () => {
      const status = await invoke(app, 'sync_status');
      return status.state === 'idle' && status.last && status.last !== from ? status : null;
    }, 20000);
  };

  // ---- in no home ----
  await takeIn(before);
  await sleep(1500);
  check('in no home nothing is told of a large file', (await toldOf('large before the home')).length === 0, JSON.stringify(await told()));

  // ---- in a home ----
  const started = await invoke(app, 'sync_start', { server: address, name: 'Desk', password: 'sesame' });
  check('the computer is in a home', started.on === true, JSON.stringify(started));
  await takeIn(small);
  await round();
  check('a small file says nothing as it is taken in', (await toldOf('a small scan')).length === 0, JSON.stringify(await told()));
  check('a large file that was there before the home is no notice at the foot of the window', (await toldOf('large before the home')).length === 0);

  await takeIn(large);
  const notice = await until('the notice', async () => (await toldOf('a large scan'))[0], 8000);
  check('a file larger than the server takes is told of as it is taken in', /“a large scan\.pdf” is larger than the server takes \(1 MB at the most\), and is not on your other devices\./.test(notice), notice);
  // Once it has come in.
  await sleep(600);
  await app.screenshot('file-too-large-1-told');
  await takeIn(second);
  await sleep(9500);
  check('the notice stays until it is dismissed', (await toldOf('a large scan')).length === 1, JSON.stringify(await told()));
  check('and nothing is told of a small file taken in after', (await toldOf('another small scan')).length === 0);
  await app.exec(
    `const toast = Array.from(document.querySelectorAll('.toast')).find((t) => t.textContent.includes('a large scan'));
     toast.querySelector('button.close').click(); return null;`,
  );
  await until('the notice to go', async () => (await toldOf('a large scan')).length === 0, 4000);
  check('dismissed, it is gone', true);
  const listed = await invoke(app, 'files_list');
  check('the file is in the library all the same', JSON.stringify(listed).includes('a large scan.pdf'));

  // ---- out of the home again ----
  const stopped = await invoke(app, 'sync_stop');
  check('the computer leaves its home', stopped.on === false, JSON.stringify(stopped));
  await takeIn(after);
  await sleep(1500);
  check('out of the home nothing is told of a large file', (await toldOf('large after the home')).length === 0, JSON.stringify(await told()));
  await app.screenshot('file-too-large-2-after');
} finally {
  await app?.close();
  server.kill();
  rmSync(serverData, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
