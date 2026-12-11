// The phone's role on a computer, the app that collects
// (docs/plans/the-inbox-on-the-phone.md): `glaukopis --phone` with the
// phone's own page, in no home. Before it starts, a thing is laid into its
// inbox as the Android part lays what is shared while the app runs (the kind
// `shared`, its words, the app it came from). The role starts with one
// window, labelled `phone`, no wider than 420, at its first place, the
// Inbox: the thing is made a document in the folder that receives, the
// Inbox itself, its top holding the words, and listed there; the phone's
// inbox no longer holds it, and nothing of Snippets is written. The
// commands of the library's references, the trash, the surfaces, Snippets
// and the notebook are refused; the synchronization says off, and the
// device's name is given. No errors in the page.
// Screenshots in e2e/output/phone-role-<n>-<what>.png.

import { existsSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

async function until(what, fn, ms = 10000) {
  const start = Date.now();
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(200);
  }
}

const tryInvoke = (app, command, args = {}) =>
  app.execAsync(
    `try { return { ok: await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]) }; } catch (e) { return { refused: String(e?.message ?? e) }; }`,
    command,
    args,
  );

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-phone-'));
const inbox = join(dataDir, 'notebook', 'inbox');
const id = `${Date.now()}-a1b2c3d4`;
mkdirSync(join(inbox, id), { recursive: true });
writeFileSync(
  join(inbox, id, 'item.json'),
  JSON.stringify({ kind: 'shared', title: '', when: new Date().toISOString(), text: 'Shared from a browser\nA second line', app: 'Firefox' }),
);
const inboxIds = () => (existsSync(inbox) ? readdirSync(inbox).filter((n) => !n.startsWith('.')) : []);

let phone;
try {
  phone = await App.launch({ args: ['--phone'], dataDir, keepData: true, width: 412, height: 915 });
  await phone.installErrorHook();

  await phone.waitFor('[data-phone-inbox]', 15000);
  const shown = await phone.execAsync(
    `return { label: window.__TAURI_INTERNALS__.metadata.currentWindow.label, width: window.innerWidth };`,
  );
  check('one window, labelled phone', shown.label === 'phone', shown.label);
  check('no wider than 420', shown.width <= 420, String(shown.width));
  const first = await phone.exec(
    `const p = document.querySelector('[data-phone-inbox]'); return { folder: p.dataset.folder, title: document.querySelector('[data-phone-bar]')?.textContent.trim() ?? '' }`,
  );
  check('it opens at the Inbox', first.folder === 'inbox' && first.title.includes('Inbox'), JSON.stringify(first));
  check('with no place Collected', !(await phone.exists('[data-phone-collected]')));

  // ---- the thing shared, a document ----
  const made = await until('the thing shared made a document', async () => {
    const got = await tryInvoke(phone, 'project_list');
    return (got.ok ?? []).find((p) => (p.description ?? '').includes('Shared from a browser'));
  }, 15000).catch(() => null);
  check('the thing shared is a document in the folder that receives, the Inbox', made?.folder === 'inbox', JSON.stringify(made));
  await phone.waitFor(`[data-phone-row="d:${made?.id}"]`, 8000).catch(() => {});
  const row = made ? await phone.exec(`return document.querySelector(arguments[0])?.textContent.trim() ?? ''`, `[data-phone-row="d:${made.id}"]`) : '';
  check('it is listed in the Inbox by its name', !!made && row.includes(made.name), `${row} / ${made?.name}`);
  check('the phone\'s inbox no longer holds it', !inboxIds().includes(id), inboxIds().join(', '));
  check('nothing of Snippets is written', !existsSync(join(dataDir, 'snippets', 'state.bin')) && !existsSync(join(dataDir, 'notebook', 'state.bin')));
  await phone.screenshot('phone-role-1-inbox');

  for (const command of ['library_list', 'project_trash', 'surface_list', 'notebook_load', 'snippets_load', 'notebook_sweep']) {
    const got = await tryInvoke(phone, command, {});
    check(`${command} is not the phone's`, !!got.refused && /not found/i.test(got.refused), got.refused ?? 'answered');
  }
  const status = await tryInvoke(phone, 'sync_status');
  check('the synchronization says off', status.ok?.state === 'off', JSON.stringify(status));
  const device = await tryInvoke(phone, 'sync_device');
  check('the device has a name to offer', typeof device.ok === 'string' && device.ok.length > 0, JSON.stringify(device));

  const errors = await phone.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  check('the script ran to its end', false, error.stack ?? String(error));
} finally {
  await phone?.close().catch(() => {});
}

const failed = checks.filter((c) => !c.ok).length;
console.log(`${checks.length - failed} of ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
