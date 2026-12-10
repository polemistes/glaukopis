// The phone's role on a computer, the app that collects (stage 6 of
// docs/plans/a-general-writing-program.md): `glaukopis --phone` with the
// phone's own page. Before it starts, a thing is laid into its inbox as the
// Android part lays what is shared (the kind `shared`, its words). The role
// starts with one window, labelled `phone`, no wider than 420, showing what
// was collected: the thing is listed, *Not sent*, and stays in the inbox,
// since the app holds no Snippets. The commands of the documents, of Snippets
// and of taking the inbox in are refused; the synchronization says off, and
// the device's name is given. No errors in the page.
// Screenshots in e2e/output/phone-role-<n>-<what>.png.

import { existsSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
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

let phone;
try {
  phone = await App.launch({ args: ['--phone'], dataDir, keepData: true, width: 412, height: 915 });
  await phone.installErrorHook();

  await phone.waitFor('[data-phone-collected]', 15000);
  const shown = await phone.execAsync(
    `return { label: window.__TAURI_INTERNALS__.metadata.currentWindow.label, width: window.innerWidth };`,
  );
  check('one window, labelled phone', shown.label === 'phone', shown.label);
  check('no wider than 420', shown.width <= 420, String(shown.width));

  await phone.waitFor(`[data-phone-thing="${id}"]`, 8000);
  const row = await phone.exec(`return document.querySelector(arguments[0]).textContent`, `[data-phone-thing="${id}"]`);
  check('the thing shared is listed with its words', row.includes('Shared from a browser'), row);
  check('and says that it is not sent', await phone.exists(`[data-phone-thing="${id}"] [data-phone-unsent]`));
  const left = existsSync(inbox) ? readdirSync(inbox).filter((n) => !n.startsWith('.')) : [];
  check('it stays in the inbox, to be sent', left.includes(id), left.join(', '));
  const line = await phone.text('[data-phone-collected-line]');
  check('the line says nothing is sent until the phone joins', /joins your computers/.test(line), line);
  await phone.screenshot('phone-role-1-collected');

  for (const command of ['project_list', 'notebook_load', 'snippets_load', 'notebook_inbox_take', 'notebook_sweep']) {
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
