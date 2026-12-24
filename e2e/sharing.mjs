// Working together: the real server, and the application running twice,
// each with a data directory of its own. Where things came from does not go
// to the others unless it is asked for: an element copied
// from another document, and a picture that says who made it, are shared
// with the box not ticked, and the one who joins sees the element and no
// Where it came from…, and is given the picture without what it said; the
// server holds none of it; the owner still sees it, and has it back in the
// document when the sharing ends.

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { crc32 } from 'node:zlib';
import { App, root, sleep, freePort } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** A picture of four points by three that says, in a text of its own, who made it. */
function pictureThatSays(who) {
  const png = Buffer.from(
    '89504e470d0a1a0a0000000d49484452000000040000000308020000003b963991000000104944415478da633811a00147' +
      '0c3839002c360f014aa9e8d20000000049454e44ae426082',
    'hex',
  );
  const text = Buffer.concat([Buffer.from('tEXtAuthor\0'), Buffer.from(who)]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(text.length - 4);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crc32(text));
  const end = png.length - 12;
  return Buffer.concat([png.subarray(0, end), length, text, sum, png.subarray(end)]);
}
const MAKER = 'Ada Lovelace';
/** Whether any file under a folder holds the words. */
function anyHolds(dir, words) {
  if (!existsSync(dir)) return [];
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...anyHolds(path, words));
    else if (readFileSync(path).includes(words)) found.push(path);
  }
  return found;
}

const titles = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('.diagram .node .caption')).map((e) => e.textContent.trim())`);

async function until(what, fn, ms = 8000) {
  const start = Date.now();
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(120);
  }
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
      const r = await fetch(`http://${address}/api/info`);
      if (r.ok) return;
    } catch {
      await sleep(100);
    }
  }
  throw new Error(`the server did not answer:\n${serverLog.join('')}`);
}

let server = startServer();
await serverAnswers();

let owner;
let guest;
try {
  owner = await App.launch({ width: 1280, height: 820 });
  guest = await App.launch({ width: 1280, height: 820 });
  await owner.installErrorHook();
  await guest.installErrorHook();

  // A work in the library of the owner, with what the owner has written about it.
  await owner.execAsync(
    `const invoke = window.__TAURI_INTERNALS__.invoke;
     const plan = await invoke('import_bib_text', { text: arguments[0] });
     await invoke('import_apply', { plan });`,
    '@book{lord1960, author={Lord, Albert B.}, title={The Singer of Tales}, date={1960}, annotation={Formula and theme.}}',
  );

  // ---- a document of the owner's notes, with an element to be copied from it ----
  await owner.beginProject();
  await owner.waitFor('dialog input');
  await owner.type('dialog input', 'Notes at home');
  await owner.clickText('dialog footer button', 'Create');
  await owner.waitFor('.text-view .section', 8000);
  await owner.view('diagram');
  await owner.waitFor('.diagram .node.root', 8000);
  await sleep(300);
  await owner.click('.diagram .node.root');
  await owner.keys(['Alt', 'Shift', 'Enter']);
  await owner.waitFor('.diagram .node.renaming .prose', 3000);
  await sleep(120);
  await owner.keys('A harbour at dawn');
  await owner.press('Enter');
  await owner.waitGone('.diagram .node.renaming', 3000);
  await sleep(300);

  // ---- the owner makes a document and shares it ----
  await owner.beginProject();
  await owner.waitFor('dialog input');
  await owner.type('dialog input', 'Wrath and the hero');
  await owner.clickText('dialog footer button', 'Create');
  // A new document opens as text: the diagram is turned to.
  await owner.waitFor('.text-view .section', 8000);
  await owner.view('diagram');
  await owner.waitFor('.diagram .node.root', 8000);
  await sleep(300);
  await owner.click('.diagram .node.root');
  const add = async (app, where, name) => {
    // A new element under the one selected, or after it: the keys of the tree.
    await app.keys(where === 'under' ? ['Alt', 'Shift', 'Enter'] : ['Alt', 'Enter']);
    await app.waitFor('.diagram .node.renaming .prose', 3000);
    await sleep(120);
    await app.keys(name);
    await app.press('Enter');
    await app.waitGone('.diagram .node.renaming', 3000);
    await sleep(80);
  };
  await add(owner, 'under', 'The word mênis');
  await add(owner, 'after', 'Reception');

  // An element copied from the notes, which remembers where it came from, and a picture that says who made it.
  const openNamed = async (app, name) => {
    await app.click(
      await app.exec(
        `return Array.from(document.querySelectorAll('[data-projects-pane] [data-project]')).find((r) => r.textContent.includes(arguments[0])) || null`,
        name,
      ),
    );
    await until(`${name} open`, async () => (await app.exec(`return document.querySelector('[data-projects-pane] [data-current]')?.textContent ?? ''`)).includes(name));
    await app.waitFor('[data-bar] [data-view]', 8000);
    await sleep(500);
    await app.view('diagram');
    await app.waitFor('.diagram .node.root', 8000);
    await sleep(400);
  };
  await openNamed(owner, 'Notes at home');
  await owner.click(await owner.findByText('.diagram .node', 'A harbour at dawn'));
  await sleep(150);
  await owner.keys(['Control', 'c']);
  await sleep(200);
  await openNamed(owner, 'Wrath and the hero');
  await owner.click('.diagram .node.root');
  await sleep(150);
  await owner.keys(['Control', 'v']);
  await until('the pasted element', async () => (await titles(owner)).includes('A harbour at dawn'));
  await sleep(300);
  const whenceIn = async (app, name) => {
    await app.rightClick(await app.findByText('.diagram .node', name));
    await app.waitFor('.menu');
    await sleep(200);
    const has = await app.exec(
      `return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).some((m) => m.textContent.includes('Where it came from…'))`,
    );
    // The pointer may lie on an entry with a menu of its own, which Escape would close first.
    for (let i = 0; i < 3 && (await app.exists('.menu')); i++) {
      await app.press('Escape');
      await sleep(200);
    }
    return has;
  };
  check('an element copied from the notes says where it came from', await whenceIn(owner, 'A harbour at dawn'));
  const photoDesk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
  writeFileSync(join(photoDesk, 'harbour.png'), pictureThatSays(MAKER));
  {
    const at = await owner.exec(
      `const n = Array.from(document.querySelectorAll('.diagram .node')).find((e) => e.textContent.includes('Reception'));
       const r = n.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`,
    );
    await owner.execAsync(
      `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
       const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
       await emit('tauri://drag-enter', { paths: [arguments[0]], position });
       await emit('tauri://drag-over', { position });
       await emit('tauri://drag-drop', { paths: [arguments[0]], position });`,
      join(photoDesk, 'harbour.png'),
      at.x,
      at.y,
    );
  }
  await until('the picture in the library', () => anyHolds(join(owner.dataDir, 'library'), MAKER).length > 0, 8000);
  check('the picture in the document says who made it', true);

  await owner.shareWindow();
  await owner.waitForText('dialog h2', 'Share this document');
  await owner.screenshot('sharing-1-share');
  await owner.type('dialog input[placeholder="glaukopis.example.org"]', address);
  await owner.click('dialog input[data-your-name]');
  await owner.waitFor('dialog input[type="password"]', 5000);
  check('the server is found, and asks for its password', await owner.exists('dialog .found'));
  await owner.keys('Robert');
  check(
    'Include sources and metadata is offered, not ticked',
    (await owner.exec(`const b = document.querySelector('dialog [data-whence] input'); return b ? b.checked : null`)) === false,
  );
  await owner.type('dialog input[type="password"]', 'wrong');
  await owner.clickText('dialog footer button', 'Share');
  await owner.waitForText('dialog', 'not the one the server asks for', 5000);
  check('a wrong password is refused, in words', true);
  await owner.exec(`const i = document.querySelector('dialog input[type="password"]'); i.focus(); i.select();`);
  await owner.keys('sesame');
  await owner.screenshot('sharing-2-password');
  await owner.clickText('dialog footer button', 'Share');
  await owner.waitForText('dialog h2', 'Shared document', 8000);
  await owner.waitForText('dialog .state', 'Connected', 8000);
  check('the document is shared, and connected', true);
  check(
    'the panel says that where things came from is left out, and the owner can change it',
    (await owner.exec(`const b = document.querySelector('dialog [data-whence] input'); return b ? !b.checked && !b.disabled : null`)) === true,
  );

  // ---- an invitation ----
  await owner.clickText('dialog button', 'Make an invitation code');
  await owner.waitFor('dialog .code', 5000);
  const code = (await owner.text('dialog .code')).trim();
  check('a code is made', /^[2-9A-Z]{4}-[2-9A-Z]{4}-[2-9A-Z]{4}$/.test(code), code);
  await owner.screenshot('sharing-3-invitation');
  await owner.clickText('dialog footer button', 'Done');
  await owner.waitGone('dialog[open]');

  // The token is nowhere the window can see it.
  const told = await owner.execAsync(
    `return JSON.stringify(await window.__TAURI_INTERNALS__.invoke('project_list'));`,
  );
  const token = readFileSync(
    join(owner.dataDir, 'projects', JSON.parse(told).find((p) => p.name === 'Wrath and the hero').id, 'sharing.key'),
    'utf8',
  ).trim();
  check('the token is kept on disk, and not told to the window', token.length === 64 && !told.includes(token));
  const shared = JSON.parse(told).find((p) => p.name === 'Wrath and the hero').id;
  const keptHere = join(owner.dataDir, 'projects', shared, 'kept.json');
  check(
    'where things came from is kept on the owner’s computer',
    existsSync(keptHere) && readFileSync(keptHere, 'utf8').includes('Notes at home'),
  );
  check('and the owner still sees it', await whenceIn(owner, 'A harbour at dawn'));

  // ---- the guest joins ----
  await guest.waitForText('h2', 'Welcome to Glaukopis');
  await guest.clickText('button', 'Join a shared document');
  await guest.waitForText('dialog h2', 'Join a shared document');
  await guest.type('dialog input[name="server"]', address);
  await guest.type('dialog input[name="code"]', 'AAAA-BBBB-CCCC');
  await guest.type('dialog input[data-your-name]', 'Anna Lind');
  await guest.clickText('dialog footer button', 'Join');
  await guest.waitForText('dialog', 'The code is not valid', 5000);
  check('a wrong code is refused, in words', true);
  await guest.exec(`const i = document.querySelector('dialog input[name="code"]'); i.focus(); i.select();`);
  await guest.keys(code.toLowerCase().replaceAll('-', ' '));
  await guest.screenshot('sharing-4-join');
  await guest.clickText('dialog footer button', 'Join');
  await guest.waitFor('.diagram .node.root', 10000);
  const fetched = await until('the map to arrive', async () => {
    const t = await titles(guest);
    return t.length === 4 ? t : null;
  });
  check('the one who joins is given the document', fetched.includes('The word mênis') && fetched.includes('Reception'), fetched.join(' | '));
  const shownName = await guest.exec(`return document.title.replace(/^Glaukopis – /, '')`);
  check('under its name', shownName === 'Wrath and the hero', shownName);
  await guest.screenshot('sharing-5-joined');

  // ---- where things came from did not go ----
  check('the one who joins has the copied element and no Where it came from…', !(await whenceIn(guest, 'A harbour at dawn')));
  const room0 = JSON.parse(told).find((p) => p.name === 'Wrath and the hero').id;
  await until('the server to be given the picture', () => existsSync(join(serverData, 'rooms', room0, 'files')) && readdirSync(join(serverData, 'rooms', room0, 'files')).length > 0, 15000);
  const onServer = [...anyHolds(join(serverData, 'rooms', room0), 'Notes at home'), ...anyHolds(join(serverData, 'rooms', room0), MAKER)];
  check('the server holds nothing of where things came from, nor what the picture said', onServer.length === 0, onServer.join(', '));
  await guest.doubleClick(await guest.findByText('.diagram .node', 'Reception'));
  await guest.waitFor('.box .text figure.figure', 10000);
  await until('the picture to be shown to the guest', () =>
    guest.exec(`const i = document.querySelector('.box .text figure img'); return !!i && i.complete && i.naturalWidth > 0`),
    30000,
  );
  check(
    'the one who joins is given the picture, which says nothing of who made it',
    anyHolds(join(guest.dataDir, 'library'), MAKER).length === 0 && anyHolds(join(guest.dataDir, 'projects'), 'Notes at home').length === 0,
  );
  // First the image that is selected in it is let go of, and then the box closes.
  await guest.press('Escape');
  await sleep(300);
  if (await guest.exists('.box')) await guest.press('Escape');
  await guest.waitGone('.box');
  rmSync(photoDesk, { recursive: true, force: true });

  // ---- each sees the other ----
  // In the head of the document pane, a small sign of how many others are here, which names them on hover.
  await owner.documentPane('references');
  await guest.documentPane('references');
  await until('the owner to see the guest', () => owner.exists('[data-document-pane] [data-presence]'));
  await until('the guest to see the owner', () => guest.exists('[data-document-pane] [data-presence]'));
  const sign = (app) =>
    app.exec(
      `const s = document.querySelector('[data-document-pane] [data-presence]');
       return { count: s.dataset.presence, names: s.getAttribute('aria-label') };`,
    );
  const ownerSees = await sign(owner);
  const guestSees = await sign(guest);
  check(
    'the owner sees, in the head of the document pane, that one other is here, and who',
    ownerSees.count === '1' && /^Here now: \S/.test(ownerSees.names) && !(await owner.exists('[data-document-pane] .presence .avatar')),
    JSON.stringify(ownerSees),
  );
  check('and so does the guest', guestSees.count === '1' && /^Here now: \S/.test(guestSees.names), JSON.stringify(guestSees));
  await owner.keys(['Control', 'Shift', 'r']);
  await guest.keys(['Control', 'Shift', 'r']);
  await owner.waitGone('[data-document-pane]', 3000).catch(() => {});
  await guest.waitGone('[data-document-pane]', 3000).catch(() => {});

  // ---- what one writes, the other sees ----
  await guest.click(await guest.findByText('.diagram .node', 'Reception'));
  await add(guest, 'under', 'Virgil');
  await until('the owner to see what the guest added', async () => (await titles(owner)).includes('Virgil'));
  check('an element added by one appears with the other', true);
  const where = await until('the owner to see where the guest is', () =>
    owner.exec(`const o = document.querySelector('.diagram .node .others .other');
                return o ? o.closest('.node').querySelector('.caption').textContent.trim() + ':' + o.textContent.trim() : null`),
  );
  check('and the element the other is at is marked', where === 'Virgil:AL', where);
  await owner.screenshot('sharing-5b-where');

  // Deleting where the other is at work is asked about first.
  await owner.click(await owner.findByText('.diagram .node', 'Virgil'));
  await owner.press('Delete');
  await owner.waitForText('dialog h2', 'Someone is writing here', 3000);
  const asked = await owner.exec(`return document.querySelector('dialog[open]')?.textContent ?? ''`);
  check('deleting what another is at work in is asked about first', asked.includes('Anna Lind is at work'), asked.replace(/\s+/g, ' '));
  await owner.screenshot('sharing-5c-asked');
  await owner.clickText('dialog footer button', 'Cancel');
  await owner.waitGone('dialog[open]');
  check('and left as it is when not confirmed', (await titles(owner)).includes('Virgil'));

  await owner.doubleClick(await owner.findByText('.diagram .node', 'The word mênis'));
  await owner.waitFor('.box .text .prose');
  await sleep(250);
  await owner.keys('The first word of the Iliad names a wrath.');
  await guest.doubleClick(await guest.findByText('.diagram .node', 'The word mênis'));
  await guest.waitFor('.box .text .prose');
  await until('the text to reach the guest', async () =>
    /names a wrath/.test(await guest.text('.box .text .prose')),
  );
  check('text written by one is read by the other', true);
  await sleep(300);
  await guest.click('.box .text .prose');
  await guest.keys([ 'Control', 'End' ]);
  await guest.keys(' It belongs to gods.');
  await until('the text to reach the owner', async () =>
    /belongs to gods/.test(await owner.text('.box .text .prose')),
  );
  const both = await owner.text('.box .text .prose');
  check('two write in the same text', /names a wrath/.test(both) && /belongs to gods/.test(both), both);
  await until('the cursor of the other', () => owner.exists('.box .ProseMirror-yjs-cursor'), 5000).then(
    () => check('the cursor of the other is shown, with the name', true),
    () => check('the cursor of the other is shown, with the name', false),
  );
  await owner.screenshot('sharing-6-together');
  await guest.screenshot('sharing-7-together-guest');

  // Undo takes back one's own, and not the other's.
  await owner.click('.box .text .prose');
  await owner.keys(['Control', 'z']);
  await sleep(400);
  const undone = await guest.text('.box .text .prose');
  check('undo takes back what one wrote oneself, and leaves the rest', /belongs to gods/.test(undone) && !/names a wrath/.test(undone), undone);
  await owner.keys(['Control', 'Shift', 'z']);
  await sleep(300);
  await owner.press('Escape');
  await guest.press('Escape');
  await owner.waitGone('.box');
  await guest.waitGone('.box');

  // ---- what the owner has written about a work goes with the document ----
  await owner.doubleClick(await owner.findByText('.diagram .node', 'Reception'));
  await owner.waitFor('.box .text .prose');
  await sleep(300);
  await owner.click('.box [data-insert]');
  await owner.clickText('.menu [role="menuitem"]', 'Citation');
  await owner.waitFor('.picker input');
  await owner.keys('singer');
  await sleep(400);
  await owner.press('Enter');
  await owner.waitFor('.editor .locator input');
  await owner.press('Enter');
  await owner.waitGone('.editor');
  await sleep(300);
  await owner.press('Escape');
  await owner.waitGone('.box');
  await guest.doubleClick(await guest.findByText('.diagram .node', 'Reception'));
  await guest.waitFor('.box .text .citation', 8000);
  await sleep(500);
  await guest.click('.box .text .citation');
  await guest.waitFor('.editor .note-button.has', 5000);
  await guest.exec(`document.querySelector('.editor .note-button').click()`);
  await guest.waitFor('.notes textarea', 3000);
  await sleep(300);
  const came = await guest.exec(
    `return Array.from(document.querySelectorAll('.notes textarea')).map((t) => t.dataset.scope + ':' + t.value)`,
  );
  check('a note of the owner comes with the document, as a note of the document', came.join('|') === 'project:Formula and theme.', came.join('|'));
  await guest.click('.notes textarea');
  await guest.keys([ 'Control', 'End' ]);
  await guest.keys(' And the singer?');
  await guest.screenshot('sharing-7b-note');
  await guest.press('Escape');
  await guest.waitGone('.notes');
  await guest.press('Escape');
  await sleep(200);
  await guest.press('Escape');
  await guest.waitGone('.box');
  // The owner sees what the guest wrote, as a note of the document; the owner's own is as it was.
  await owner.keys(['Control', 'Shift', 'r']);
  await owner.waitFor('.panel .item', 5000);
  await sleep(300);
  await owner.exec(`document.querySelector('.panel .item .note-button').click()`);
  await owner.waitFor('.notes textarea', 3000);
  await sleep(400);
  const back = await owner.exec(
    `return Array.from(document.querySelectorAll('.notes textarea')).map((t) => t.dataset.scope + ':' + t.value)`,
  );
  check(
    'what a collaborator adds is a note of the document for both',
    back.join('|') === 'project:Formula and theme. And the singer?|all:Formula and theme.',
    back.join('|'),
  );
  await owner.press('Escape');
  await owner.waitGone('.notes');
  await owner.keys(['Control', 'Shift', 'r']);
  await sleep(300);

  // ---- a picture of one reaches the other ----
  const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
  const drawing =
    '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="120" viewBox="0 0 240 120"><rect width="240" height="120" fill="#f4efe6"/><circle cx="120" cy="60" r="40" fill="#7a2e2e"/></svg>';
  writeFileSync(join(desk, 'The shield.svg'), drawing);
  const dropOn = async (app, path, words) => {
    const at = await app.exec(
      `const n = Array.from(document.querySelectorAll('.diagram .node')).find((e) => e.textContent.includes(arguments[0]));
       const r = n.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`,
      words,
    );
    await app.execAsync(
      `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
       const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
       await emit('tauri://drag-enter', { paths: [arguments[0]], position });
       await emit('tauri://drag-over', { position });
       await emit('tauri://drag-drop', { paths: [arguments[0]], position });`,
      path,
      at.x,
      at.y,
    );
  };
  const room = room0;
  const kept = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => !f.startsWith('.')) : []);
  await dropOn(owner, join(desk, 'The shield.svg'), 'Virgil');
  await until('the server to be given the picture', () => kept(join(serverData, 'rooms', room, 'files')).length === 2, 15000);
  check('a picture put into a shared document is sent to the server', true);
  await guest.doubleClick(await guest.findByText('.diagram .node', 'Virgil'));
  await guest.waitFor('.box .text figure.figure', 10000);
  await until('the picture to be shown to the guest', () =>
    guest.exec(`const i = document.querySelector('.box .text figure img'); return !!i && /^blob:/.test(i.src) && i.complete && i.naturalWidth > 0`),
    30000,
  );
  check('and is shown to the one who did not have it', true);
  // Among the files of the guest's library, as figures name it.
  const theirRecord = JSON.parse(readFileSync(join(guest.dataDir, 'library', 'files.json'), 'utf8')).files;
  const theirs = theirRecord.filter((f) => f.name.toLowerCase().endsWith('.svg'));
  check(
    'who has it as it was, under the name of what it holds',
    theirs.length === 1 && readFileSync(join(guest.dataDir, 'library', theirs[0].path), 'utf8') === drawing,
    theirRecord.map((f) => f.name).join(', '),
  );
  // The one who was given it writes beside it: its caption, which the other sees.
  await guest.click('.box .text figure .picture');
  await guest.waitFor('.figure-panel [data-caption-switch]', 3000);
  await sleep(250);
  await guest.click('.figure-panel [data-caption-switch]');
  await guest.waitGone('.figure-panel');
  await guest.keys('The shield');
  await guest.screenshot('sharing-7c-figure');
  await guest.press('Escape');
  await sleep(200);
  await guest.press('Escape');
  await guest.waitGone('.box');
  rmSync(desk, { recursive: true, force: true });

  // ---- without the server ----
  server.kill('SIGTERM');
  await until('the owner to notice', async () => (await owner.attr('.top [data-path] [data-crumb="project"] .badge', 'data-status')) === 'offline', 15000);
  await until('the guest to notice', async () => (await guest.attr('.top [data-path] [data-crumb="project"] .badge', 'data-status')) === 'offline', 15000);
  check('both notice that the server is gone', true);
  await owner.click(await owner.findByText('.diagram .node', 'Reception'));
  await add(owner, 'under', 'Milton');
  await guest.click(await guest.findByText('.diagram .node', 'The word mênis'));
  await add(guest, 'under', 'The scholia');
  check('work goes on without it', (await titles(owner)).includes('Milton') && (await titles(guest)).includes('The scholia'));
  await owner.screenshot('sharing-8-offline');

  server = startServer();
  await serverAnswers();
  await until('the owner to be given what the guest wrote', async () => (await titles(owner)).includes('The scholia'), 45000);
  await until('the guest to be given what the owner wrote', async () => (await titles(guest)).includes('Milton'), 45000);
  check('when the server is back, each is given what the other wrote meanwhile', true);

  // ---- a highlight in a shared document: both know the second form of the texts, and go on ----
  // They tell the server so: neither is let go when the document comes to be of it.
  await owner.view('text');
  await owner.click('.text-view .section .body');
  await owner.keys(['Control', 'End']);
  await owner.keys('Shared words');
  await owner.keys(['Control', 'Shift', 'ArrowLeft']);
  await owner.keys(['Control', 'Alt', 'h']);
  await owner.waitFor('.text-view .prose mark[data-ground]', 5000);
  await guest.view('text');
  await until('the highlight to reach the guest', async () => ((await guest.exec(`return document.querySelector('.text-view mark[data-ground]')?.textContent ?? ''`)) ?? '') === 'words', 15000);
  check('the highlight is with the other, and both stay connected', (await owner.attr('.top [data-path] [data-crumb="project"] .badge', 'data-status')) === 'connected' && (await guest.attr('.top [data-path] [data-crumb="project"] .badge', 'data-status')) === 'connected');
  await owner.view('diagram');
  await guest.view('diagram');
  await owner.waitFor('.diagram .node.root', 8000);
  await guest.waitFor('.diagram .node.root', 8000);

  // ---- the owner sees who has the document, and removes the guest ----
  await owner.shareWindow();
  await owner.waitForText('dialog .people', 'Anna Lind', 8000);
  await owner.screenshot('sharing-9-people');
  await owner.click('dialog .people button[aria-label="Remove Anna Lind"]');
  await owner.waitForText('dialog h2', 'Remove Anna Lind?');
  await sleep(300);
  await owner.clickText('dialog footer button', 'Remove');
  await guest.waitForText('dialog h2', 'You are no longer among the collaborators', 10000);
  await guest.screenshot('sharing-10-removed');
  await guest.clickText('dialog footer button', 'Understood');
  await guest.waitGone('dialog[open]');
  check('the one removed is told, and keeps the document', (await titles(guest)).includes('Milton'));
  // The badge of the document in the path says how it is shared, and nothing where it is not.
  check('which is no longer shared there', !(await guest.attr('.top [data-path] [data-crumb="project"] .badge', 'data-status')));

  // ---- the owner stops sharing ----
  await owner.waitGone('dialog .people button[aria-label="Remove Anna Lind"]', 8000);
  await owner.clickText('dialog footer button', 'Stop sharing');
  await owner.waitForText('dialog h2', 'Stop sharing this document?');
  await sleep(300);
  // The question lies over the panel, which has a button of the same name.
  await owner.exec(`
    const asked = Array.from(document.querySelectorAll('dialog[open]')).find((d) => d.textContent.includes('Stop sharing this document?'));
    Array.from(asked.querySelectorAll('footer button')).find((b) => b.textContent.includes('Stop sharing')).click();`);
  await until('the sharing to end', async () => !(await owner.attr('.top [data-path] [data-crumb="project"] .badge', 'data-status')));
  const info = await fetch(`http://${address}/api/info`).then((r) => r.json());
  check('the server is still there', info.name === 'glaukopis-server');
  check('and holds the document no more', !existsSync(join(serverData, 'rooms', room0)));
  await owner.screenshot('sharing-11-ended');
  check(
    'the owner is not told that the one who shared it took it off the server',
    !(await owner.exists('dialog[open]')) ||
      !(await owner.exec(`return Array.from(document.querySelectorAll('dialog[open]')).some((d) => d.textContent.includes('no longer shared'))`)),
  );
  check(
    'shared no more, where things came from is in the owner’s document again',
    !existsSync(keptHere) && (await whenceIn(owner, 'A harbour at dawn')),
  );

  for (const [who, app] of [['owner', owner], ['guest', guest]]) {
    const errors = (await app.pageErrors()).filter((e) => !/WebSocket|websocket|Failed to load resource/.test(e));
    check(`no errors in the window of the ${who}`, errors.length === 0, errors.join(' ‖ '));
  }
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await owner?.screenshot('sharing-failure-owner').catch(() => {});
  await guest?.screenshot('sharing-failure-guest').catch(() => {});
  console.error(serverLog.slice(-20).join(''));
} finally {
  await owner?.close();
  await guest?.close();
  server.kill('SIGTERM');
  await sleep(200);
  rmSync(serverData, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
