// What the phone collects (stage 3 of docs/plans/an-app-for-android.md, part
// B), through `glaukopis --phone` at 412 by 915. Before the role is started,
// three things of the kind `shared` are laid into `notebook/inbox/` of its
// folder as shared.rs lays them (an item.json, and under files/ each file by
// the SHA-256 of what it holds): words as Chrome hands a selection over,
// within straight quotation marks and with the subject `Including link: `;
// an address alone with a subject; a picture with words beside it and a
// subject. The role starts, and each thing shared is snippets of one kind
// (stage 3 of docs/plans/snippets-and-stacks.md), several of one thing a
// stack: two snippets and a stack in the list, newest first, none looked at,
// and the inbox empty. The first is a text snippet named by its time, its
// row saying how its words begin, with their quotation marks; it has no
// source, and the subject Including link is nowhere in it. The second is
// named by the subject, its text is the address, and its source is the page.
// The third is a stack named by its time, of a text snippet of the words,
// with no source, and an image snippet of the picture, whose row shows it
// small and whose source is the file; the file is in the store.
//
// Then, with the page running and `window.glaukopisAndroid` stood in for by
// the script (an object that counts how often `leave` and `photographed` are
// asked): a fourth thing laid into the inbox and asked({ kept: { [its name]:
// 'Chrome' } }), as the Android part tells the page of a thing shared while
// it runs (stage 5 of docs/plans/snippets-and-stacks.md: kept silently):
// nothing is shown, the snippets stay, the inbox is empty, and the new snippet
// is at the top, not looked at, its About saying the app. A snippet opened
// from the list, a fifth thing kept: the snippet stays shown, and the app is
// not asked to leave. asked({ note: true }): a new text snippet, with the
// cursor in its text and Done at its head, in the box that receives, named by
// the time it was made (a snippet is a text or an image, and a phone has no
// Files). In that snippet: the seven tools are in
// the row and within the window; file('plate.png', ...), which is the button
// Picture: not a figure in the text, but an image snippet beside the snippet,
// and the message at the foot says Picture added and has Show; file('paper.pdf',
// ...), and a file of two megabytes and a half of pseudo-random bytes (which
// would go in five pieces, counted by taking.test.ts: the page's calls cannot
// be counted from a script), are no pictures and are refused in words before
// any of them is sent: the store has neither and notebook/taking holds nothing;
// a photograph handed to the field of the camera, as the camera hands one: an
// image snippet, and the Android part is told once. Back: the snippets, and
// `leave` asked once, since the snippet was arrived at from outside; the list
// holds the two image snippets, each with its picture small, and the filter's
// Image shows them alone and Text the others.
//
// The ways of catching, at the foot of the snippets, each pressed and its
// presses counted (stage 5, *Catching on the phone*): Write, words typed and
// Done: a text snippet at the top of the list (two presses); Write and Done
// with nothing written: nothing kept. Photograph with a camera of the script's
// own of 4000 pixels: the camera screen, the shutter three times and the count
// says 3 photographs, the last pressed and deleted and the count says 2, the
// shutter once more, Done: a stack of three image snippets at the top, each
// said to be photographed (six presses for four photographs, and one for the
// deleting). Photograph
// with a camera of 1000 pixels: the system's camera in its place, which the
// script stands in for (its press counted, its file handed to the field), and a
// snippet of its photograph at the top of the list; the next Photograph goes to
// the system's camera at once. Picture: two pictures chosen (the system's
// choosing stood in for), a stack of two at the top (one press). The setting
// Photographs made Smaller in the phone's settings, and a photograph of 4000 by
// 3000 made in the page chosen: the store holds a JPEG of 3000 by 2250; a PNG of
// 3200 by 100 chosen: the store holds it as it came.
// An image snippet opened shows its picture, its file under From and how it
// came under About. The command `notebook_take_files` is refused, as the
// phone's list holds it. No errors in the page. Then once more at 320 by 568 on
// the same folder: a text snippet opened, the row of seven is within the window.
//
// What it presses and reads, beside the attributes of the plan: of the snippets,
// data-phone-row, data-phone-row-title, data-phone-row-words,
// data-phone-row-source and data-unseen, and of a stack data-phone-stack-row
// and, opened, data-phone-stack; of a snippet, data-phone-note, data-phone-name, data-phone-text,
// data-phone-box, data-phone-source (a line under From, with its `.line-value`,
// `none` for no source), data-phone-known-line (a line under About),
// data-phone-picture (the picture of an image snippet), data-phone-back and
// data-phone-tools; of the row of tools, data-phone-tool (`file`,
// `photograph`) and the hidden fields data-phone-input="file" and
// data-phone-input="photograph"; of the row of ways, data-phone-way (`write`,
// `photograph`, `picture`) and its hidden fields data-phone-way-input; of a
// snippet being written, data-phone-done; of the camera screen,
// data-phone-camera (`open`, `system`), data-phone-shutter,
// data-phone-camera-count, data-phone-camera-last, data-phone-camera-delete,
// data-phone-camera-done and data-phone-camera-input; of the settings,
// data-phone-to-settings and data-phone-photographs; of the filter, data-phone-filter,
// data-phone-filter-kind (`text`, `image`) and data-phone-filter-done; the
// messages at the foot, `.toaster .toast` with its `.message`, `.detail` and
// `button.action`; the hooks of window.__glaukopisPhone: asked, back, camera,
// file and note.
// Screenshots in e2e/output/phone-collect-<n>-<what>.png.

import { createHash, randomBytes } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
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
    await sleep(150);
  }
}

/** A picture of one colour, as a file: no other that the notebook holds is the same. */
function makePng(width, height, [red, green, blue]) {
  const table = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (bytes) => {
    let c = 0xffffffff;
    for (const b of bytes) c = table[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([length, body, sum]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bits
  header[9] = 2; // colour: red, green, blue
  const row = Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: width }, () => [red, green, blue]).flat())]);
  const raw = Buffer.concat(Array.from({ length: height }, () => row));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/**
 * Bytes that look random and are the same wherever this is run, the page
 * and here alike (xorshift): the page makes them and the script works out
 * what the store should hold, with nothing large sent between the two.
 */
function scrambled(size) {
  const bytes = new Uint8Array(size);
  let x = 2463534242;
  for (let i = 0; i < size; i++) {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    bytes[i] = (x >>> 8) & 0xff;
  }
  return bytes;
}

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');

/** Every file under a folder, but for those that begin with a dot. */
function filesUnder(dir) {
  const found = [];
  const walk = (at) => {
    if (!existsSync(at)) return;
    for (const entry of readdirSync(at, { withFileTypes: true })) {
      if (entry.isDirectory()) walk(join(at, entry.name));
      else if (!entry.name.startsWith('.')) found.push(join(at, entry.name));
    }
  };
  walk(dir);
  return found;
}

const OWL_PLATE = makePng(8, 8, [60, 120, 180]);
const PLATE = makePng(8, 8, [196, 64, 48]);
const PHOTO = makePng(8, 8, [40, 160, 80]);
const PAPER = Buffer.from('%PDF-1.4\n% a paper of one line\n%%EOF\n', 'latin1');
const SCAN = 2.5 * 1024 * 1024;

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-phone-collect-'));
const inbox = join(dataDir, 'notebook', 'inbox');
const store = join(dataDir, 'library', 'attachments');
const taking = join(dataDir, 'notebook', 'taking');
mkdirSync(inbox, { recursive: true });

/**
 * Lays a thing of the kind `shared` into the inbox as shared.rs does: whole,
 * as `.tmp-<id>` first and then named, with each file under `files/` by the
 * hash of what it holds. An id is thirteen digits of milliseconds, a dash and
 * eight signs; gives it, which is the name of the thing the page is told.
 */
let at = Date.now();
function lay({ text = '', subject = '', files = [] }, when) {
  const id = `${String(++at).padStart(13, '0')}-${randomBytes(4).toString('hex')}`;
  const writing = join(inbox, `.tmp-${id}`);
  mkdirSync(join(writing, 'files'), { recursive: true });
  const held = files.map(({ name, bytes }) => {
    const hash = sha(bytes);
    writeFileSync(join(writing, 'files', hash), bytes);
    return { hash, name };
  });
  writeFileSync(
    join(writing, 'item.json'),
    JSON.stringify({ kind: 'shared', url: '', title: subject, when, text, html: '', alt: '', name: '', files: held }),
  );
  renameSync(writing, join(inbox, id));
  return id;
}

/** A moment some minutes ago, one after another, so that the snippets stand in the order the things were laid. */
const minutesAgo = (n) => new Date(Date.now() - n * 60_000).toISOString();

const hook = (app, name, ...args) =>
  app.execAsync(`return await window.__glaukopisPhone[arguments[0]](...arguments[1]);`, name, args);

const tryInvoke = (app, command, args = {}) =>
  app.execAsync(
    `try { return { ok: await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]) }; } catch (e) { return { refused: String(e?.message ?? e) }; }`,
    command,
    args,
  );

/** The messages at the foot of the page, and their lines of detail. */
const toasts = (app) =>
  app.exec(`return [...document.querySelectorAll('.toaster .toast')].map((t) => ({
    message: t.querySelector('.message')?.textContent.trim() ?? '',
    detail: t.querySelector('.detail')?.textContent.trim() ?? '',
    action: t.querySelector('button.action')?.textContent.trim() ?? null,
  }));`);

/** The rows of snippets of the list as they read, newest first. */
const rows = (app) =>
  app.exec(`return [...document.querySelectorAll('[data-phone-row]')].map((r) => ({
    id: r.dataset.phoneRow,
    title: r.querySelector('[data-phone-row-title]')?.textContent.trim() ?? '',
    words: r.querySelector('[data-phone-row-words]')?.textContent.trim() ?? '',
    source: r.querySelector('[data-phone-row-source]')?.textContent.trim() ?? null,
    unseen: r.hasAttribute('data-unseen'),
    picture: !!r.querySelector('img'),
  }));`);

/** Every row of the list, a snippet's or a stack's, in its order: which it is, its id and its title. */
const allRows = (app) =>
  app.exec(`return [...document.querySelectorAll('[data-phone-row], [data-phone-stack-row]')].map((r) => ({
    stack: r.hasAttribute('data-phone-stack-row'),
    id: r.dataset.phoneRow ?? r.dataset.phoneStackRow,
    title: r.querySelector('[data-phone-row-title]')?.textContent.trim() ?? '',
  }));`);

/** A name made of the time a snippet or a stack was collected. */
const TIME_NAME = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}( \d+)?$/;

/** What the snippet shown holds: its id, name, words, the box it lies in, the chips of its sources, how many figures and which files (by their hashes) stand in its text. */
const shown = (app) =>
  app.exec(`const note = document.querySelector('[data-phone-note]');
    if (!note) return null;
    return {
      id: note.dataset.phoneNote,
      name: note.querySelector('[data-phone-name]')?.value ?? null,
      words: note.querySelector('[data-phone-text] .ProseMirror')?.textContent ?? '',
      box: note.querySelector('[data-phone-box]')?.textContent.trim() ?? '',
      chips: [...note.querySelectorAll('[data-phone-source]')].map((c) => c.dataset.phoneSource + ':' + (c.querySelector('.line-value')?.textContent.trim() ?? c.textContent.trim())),
      picture: !!note.querySelector('[data-phone-picture] img'),
      way: note.querySelector('[data-phone-known-line="way"] .line-value')?.textContent.trim() ?? null,
      figures: note.querySelectorAll('[data-phone-text] figure').length,
      files: [...note.querySelectorAll('[data-phone-text] .held-file')].map((f) => f.dataset.file ?? ''),
    };`);

/** Whether the cursor is in the text of the snippet shown. */
const inText = (app) =>
  app.exec(`return !!document.activeElement?.closest?.('[data-phone-note] [data-phone-text] .ProseMirror');`);

/** The row of tools: how many tools it has, and whether every one is within the window and the page does not scroll sideways. */
const toolRow = (app) =>
  app.exec(`const w = window.innerWidth;
    const buttons = [...document.querySelectorAll('[data-phone-tools] button')];
    return {
      count: buttons.length,
      names: buttons.map((b) => b.dataset.phoneTool),
      out: buttons.filter((b) => { const r = b.getBoundingClientRect(); return r.left < -0.5 || r.right > w + 0.5; }).map((b) => b.dataset.phoneTool),
      width: w,
      scroll: document.documentElement.scrollWidth,
    };`);

/** Stands in for the Android part: it counts how often it is asked to leave, and told of a photograph. */
const standIn = (app) =>
  app.exec(`window.glaukopisAndroid = {
      left: 0,
      told: 0,
      ground() {},
      asked() { return '{}'; },
      leave() { this.left++; },
      photographed() { this.told++; },
    };
    return true;`);
const told = (app) => app.exec(`return { left: window.glaukopisAndroid.left, photographed: window.glaukopisAndroid.told };`);

/** What is left in the inbox: everything in it, set aside or not. */
const inInbox = () => (existsSync(inbox) ? readdirSync(inbox) : []);

/** Opens a snippet from the list and waits for it. */
async function openNote(app, id) {
  await app.click(`[data-phone-row="${id}"]`);
  await app.waitFor(`[data-phone-note="${id}"]`, 5000);
  await sleep(300);
}

/** The arrow at the head of the snippet. */
async function arrow(app) {
  await app.click('[data-phone-back]');
  await sleep(300);
}

const idOfThing = {};
let phone;
try {
  // ---- 1. three things in the inbox, before the role starts ----
  const selection = '"Owls were sacred to Athena"';
  idOfThing.selection = lay({ text: selection, subject: 'Including link: ' }, minutesAgo(30));
  idOfThing.address = lay({ text: 'https://owls.example/athena', subject: 'The owl of Athena' }, minutesAgo(20));
  idOfThing.picture = lay(
    {
      text: 'The owl on the plate',
      subject: 'Photos from the museum',
      files: [{ name: 'owl-plate.png', bytes: OWL_PLATE }],
    },
    minutesAgo(10),
  );

  phone = await App.launch({ args: ['--phone'], width: 412, height: 915, dataDir, keepData: true });
  await phone.installErrorHook();
  await phone.waitFor('[data-phone-notes]', 15000);
  // Each thing shared is snippets of one kind: the words and the picture of the third a stack of two.
  const listed = await until('two snippets and a stack', async () => {
    const all = await allRows(phone);
    return all.length === 3 ? all : null;
  });
  const three = await rows(phone);
  check(
    'the three things made two snippets and a stack, the newest first',
    listed.length === 3 && listed[0].stack && !listed[1].stack && !listed[2].stack && three.length === 2,
    JSON.stringify(listed),
  );
  check('none of the snippets is looked at', three.every((r) => r.unseen), JSON.stringify(three));
  check('the inbox is empty', inInbox().length === 0, inInbox().join(', '));
  await phone.screenshot('phone-collect-1-notes');

  const [onAddress, onSelection] = three;
  const onStack = listed[0];
  check(
    'the first is named by its time, its row says how its words begin, with their quotation marks, and no source',
    TIME_NAME.test(onSelection.title) && onSelection.words.startsWith('"Owls were sacred') && onSelection.source === null,
    JSON.stringify(onSelection),
  );
  check(
    'the second is named by the subject, and its source says the page',
    onAddress.title === 'The owl of Athena' && onAddress.source === 'The owl of Athena',
    JSON.stringify(onAddress),
  );
  check('the third is a stack named by its time', TIME_NAME.test(onStack.title), JSON.stringify(onStack));

  await openNote(phone, onSelection.id);
  let note = await shown(phone);
  check('the words of a selection are kept with their marks, and the snippet is named by its time', note.words.includes(selection) && TIME_NAME.test(note.name ?? ''), JSON.stringify(note));
  check('the subject Including link is nowhere in it', !note.words.includes('Including') && !note.name.includes('Including'));
  check('it has no source', note.chips.length === 0, note.chips.join(' | '));
  await arrow(phone);

  await openNote(phone, onAddress.id);
  note = await shown(phone);
  check('the address alone is named by the subject, its text the address', note.name === 'The owl of Athena' && note.words.includes('https://owls.example/athena'), JSON.stringify(note));
  check('and its source is the page', note.chips.length === 1 && note.chips[0].endsWith(':The owl of Athena'), note.chips.join(' | '));
  await arrow(phone);

  // The stack of the picture shared: its words, and its picture.
  await phone.click(`[data-phone-stack-row="${onStack.id}"]`);
  await phone.waitFor(`[data-phone-stack="${onStack.id}"] [data-phone-row]`, 5000);
  await sleep(300);
  const inStack = await rows(phone);
  const stackText = inStack.find((r) => !r.picture);
  const stackPicture = inStack.find((r) => r.picture);
  check(
    'the stack holds a text snippet of the words and an image snippet of the picture, its row showing it small, neither looked at',
    inStack.length === 2 && !!stackText && !!stackPicture && inStack.every((r) => r.unseen),
    JSON.stringify(inStack),
  );
  await openNote(phone, stackText?.id ?? '');
  note = await shown(phone);
  check('the text snippet holds the words, no figure, and has no source', note.words.includes('The owl on the plate') && note.figures === 0 && note.chips.length === 0, JSON.stringify(note));
  await arrow(phone);
  await openNote(phone, stackPicture?.id ?? '');
  note = await shown(phone);
  check('the image snippet shows its picture, and the file is its source', note.picture && note.chips.some((c) => c.endsWith(':owl-plate.png')), JSON.stringify(note));
  check(
    'and the store holds the file',
    existsSync(join(store, sha(OWL_PLATE).slice(0, 2), sha(OWL_PLATE))),
    sha(OWL_PLATE),
  );
  await phone.screenshot('phone-collect-2-picture-shared');
  await arrow(phone);
  await arrow(phone);
  await phone.waitFor('[data-phone-notes]', 4000);

  // ---- 2. the page running, the Android part stood in for ----
  await standIn(phone);
  const before = (await rows(phone)).length;
  // The rows with a picture before anything is put beside a snippet: what the shared things made.
  const picturesBefore = new Set((await rows(phone)).filter((r) => r.picture).map((r) => r.id));

  // A thing kept while the page runs: nothing is shown, and its snippet is at the top.
  idOfThing.fourth = lay({ text: 'Shared while the page runs', subject: 'A subject' }, new Date().toISOString());
  await hook(phone, 'asked', { kept: { [idOfThing.fourth]: 'Chrome' } });
  await sleep(500);
  check('a thing kept while the page runs: nothing is shown, the snippets stay', !(await shown(phone)) && (await phone.exists('[data-phone-notes]')));
  check('and the inbox is empty again', inInbox().length === 0, inInbox().join(', '));
  const kept = await until('the snippet of the thing kept', async () => {
    const now = await rows(phone);
    return now.length === before + 1 ? now : null;
  }, 5000).catch(() => []);
  check('the notes hold the one more, at the top, not looked at', kept.length === before + 1 && kept[0].words.includes('Shared while the page runs') && kept[0].unseen, JSON.stringify(kept[0]));
  let said = await told(phone);
  check('and the app was not asked to leave', said.left === 0, JSON.stringify(said));
  await phone.screenshot('phone-collect-3-kept');
  await openNote(phone, kept[0]?.id ?? '');
  const app = await phone.exec(`return document.querySelector('[data-phone-known-line="app"] .line-value')?.textContent.trim() ?? null;`);
  check('its About says the app it was shared from', app === 'Chrome', String(app));
  await arrow(phone);

  // A snippet opened from the list, a thing kept meanwhile: the snippet stays.
  await openNote(phone, onSelection.id);
  idOfThing.fifth = lay({ text: 'Shared over a note', subject: '' }, new Date().toISOString());
  await hook(phone, 'asked', { kept: { [idOfThing.fifth]: '' } });
  await sleep(500);
  note = await shown(phone);
  check('a thing kept over a snippet: the snippet stays shown', note?.id === onSelection.id, JSON.stringify(note));
  check('and the inbox is empty again', inInbox().length === 0, inInbox().join(', '));
  await arrow(phone);
  check('the arrow: the notes', await phone.exists('[data-phone-notes]'));

  // A new snippet asked for from outside, and what is put beside it.
  await hook(phone, 'asked', { note: true });
  await phone.waitFor('[data-phone-note]', 5000);
  await until('the cursor in the new note', () => inText(phone), 5000).catch(() => {});
  note = await shown(phone);
  check('a new snippet asked for is shown with the cursor in its text', !!note && (await inText(phone)), JSON.stringify(note));
  check(
    'it lies in the box that receives, holds nothing, and is named by the time',
    note.box.includes('Unsorted') && note.words.trim() === '' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}( \d+)?$/.test(note.name ?? ''),
    JSON.stringify(note),
  );
  check('and says how it came: Written', note.way === 'Written', String(note.way));
  check('it has Done at its head', await phone.exists('[data-phone-done]'));
  await phone.screenshot('phone-collect-4-new-note');

  const row = await toolRow(phone);
  check(
    'the seven tools are in the row, and within the window',
    row.count === 7 && row.out.length === 0 && row.scroll <= row.width && row.names.includes('file') && row.names.includes('photograph'),
    JSON.stringify(row),
  );

  // The calls of the page to the shell cannot be counted from the page:
  // Tauri defines `invoke` and `ipc` of `__TAURI_INTERNALS__` unwritable and
  // frozen. How many pieces a file goes in is held by `taking.test.ts`
  // beside the code; here, what arrives and what is left.

  await hook(phone, 'file', 'plate.png', PLATE.toString('base64'));
  await until('the message that a picture was added', async () => (await toasts(phone)).some((m) => m.message === 'Picture added'), 10000).catch(() => {});
  note = await shown(phone);
  check('a picture by file(): not a figure in the text of the snippet', note.figures === 0, JSON.stringify(note));
  const added = (await toasts(phone)).find((m) => m.message === 'Picture added');
  check('the message at the foot says Picture added, with Show', !!added && added.action === 'Show', JSON.stringify(added));
  check(
    'and the store holds the picture',
    existsSync(join(store, sha(PLATE).slice(0, 2), sha(PLATE))),
    sha(PLATE),
  );

  await hook(phone, 'file', 'paper.pdf', PAPER.toString('base64'));
  await until('the message that a file was refused', async () => (await toasts(phone)).some((m) => m.detail.includes('paper.pdf')), 6000).catch(() => {});
  const refused1 = (await toasts(phone)).find((m) => m.detail.includes('paper.pdf'));
  check(
    'a file that is no picture is refused in words: a phone has no Files',
    refused1?.message === 'Some files could not be taken in' && refused1.detail === 'paper.pdf is not a picture. Only pictures can be added here.',
    JSON.stringify(refused1),
  );
  check('and none of it was sent: the store does not hold it', !existsSync(join(store, sha(PAPER).slice(0, 2), sha(PAPER))), sha(PAPER));
  note = await shown(phone);
  check('nor is it in the snippet', note.files.length === 0, JSON.stringify(note));
  await phone.screenshot('phone-collect-5-files');

  // A file of two megabytes and a half, made in the page and worked out here:
  // it is no picture, so it is refused before any piece of it is sent.
  const scan = Buffer.from(scrambled(SCAN));
  await phone.execAsync(
    `const make = ${scrambled.toString()};
     const bytes = make(arguments[0]);
     let binary = '';
     for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
     await window.__glaukopisPhone.file('scan.bin', btoa(binary));
     return true;`,
    SCAN,
  );
  await until('the message that the large file was refused', async () => (await toasts(phone)).some((m) => m.detail.includes('scan.bin')), 6000).catch(() => {});
  const hash = sha(scan);
  const stored = filesUnder(join(store, hash.slice(0, 2), hash));
  check('a large file that is no picture is refused: the store holds nothing of it', stored.length === 0, stored.join(', '));
  check('and nothing is left in notebook/taking', filesUnder(taking).length === 0, filesUnder(taking).join(', '));
  check(
    'and the words say so',
    (await toasts(phone)).some((m) => m.detail.includes('scan.bin is not a picture')),
    JSON.stringify(await toasts(phone)),
  );

  // A photograph, handed to the field of the camera as the camera hands it.
  await phone.exec(
    `const bytes = Uint8Array.from(atob(arguments[0]), (c) => c.charCodeAt(0));
     const data = new DataTransfer();
     data.items.add(new File([bytes], 'photo.png', { type: 'image/png' }));
     const field = document.querySelector('[data-phone-input="photograph"]');
     field.files = data.files;
     field.dispatchEvent(new Event('change', { bubbles: true }));
     return true;`,
    PHOTO.toString('base64'),
  );
  await until('the photograph in the store', async () => existsSync(join(store, sha(PHOTO).slice(0, 2), sha(PHOTO))), 8000).catch(() => {});
  await sleep(500);
  check('a photograph taken in is in the store', existsSync(join(store, sha(PHOTO).slice(0, 2), sha(PHOTO))), sha(PHOTO));
  note = await shown(phone);
  check('and no figure in the text of the snippet', note.figures === 0, JSON.stringify(note));
  said = await told(phone);
  check('and the Android part was told of it once', said.photographed === 1, JSON.stringify(said));
  await phone.screenshot('phone-collect-6-photograph');

  await hook(phone, 'back');
  await phone.waitFor('[data-phone-notes]', 4000);
  said = await told(phone);
  check('Back from the new snippet asked for from outside: the app was asked to leave once', said.left === 1 && (await phone.exists('[data-phone-notes]')), JSON.stringify(said));

  // The two image snippets are in the list, each with its picture small.
  const withPictures = await until('the two image snippets in the list', async () => {
    const now = (await rows(phone)).filter((r) => r.picture && !picturesBefore.has(r.id));
    return now.length >= 2 ? now : null;
  }, 8000).catch(() => []);
  check('the list holds the two image snippets, each with its picture small', withPictures.length === 2, JSON.stringify(withPictures));

  // The filter's Image shows them alone, and Text the others. The messages of
  // the last seconds, which stand over the foot of the page for some seconds
  // more, go first, as the writer would wait for them or close them.
  await until('the messages gone', async () => (await toasts(phone)).length === 0, 15000);
  await phone.click('[data-phone-filter]');
  await phone.waitFor('[data-phone-sheet]', 3000);
  await phone.click('[data-phone-filter-kind="image"]');
  await sleep(400);
  const images = await rows(phone);
  check(
    'the filter’s Image shows the image snippets alone',
    images.length >= 2 && images.every((r) => r.picture) && withPictures.every((m) => images.some((r) => r.id === m.id)),
    JSON.stringify(images),
  );
  await phone.click('[data-phone-filter-kind="text"]');
  await sleep(400);
  const texts = await rows(phone);
  check('and Text the others', texts.length >= 3 && texts.every((r) => !r.picture), JSON.stringify(texts));
  await phone.screenshot('phone-collect-6b-filter-kind');
  await phone.click('[data-phone-filter-kind="text"]');
  await phone.click('[data-phone-filter-done]');
  await sleep(300);

  // An image snippet opened: its picture, its file under From, how it came under About.
  await phone.click('[data-phone-filter]');
  await phone.waitFor('[data-phone-sheet]', 3000);
  await phone.click('[data-phone-filter-kind="image"]');
  await phone.click('[data-phone-filter-done]');
  await sleep(300);
  await openNote(phone, withPictures[0].id);
  note = await shown(phone);
  check('an image snippet opened shows its picture, and has no text', note.picture && note.words === '', JSON.stringify(note));
  check('its file is its source, and it came as the picture it was', note.chips.some((c) => c.endsWith(':plate.png') || c.endsWith(':photo.png')) && !!note.way, JSON.stringify(note));
  await phone.screenshot('phone-collect-6c-image-snippet');
  await arrow(phone);
  await phone.click('[data-phone-filter]');
  await phone.waitFor('[data-phone-sheet]', 3000);
  await phone.click('[data-phone-filter-kind="image"]');
  await phone.click('[data-phone-filter-done]');
  await sleep(300);

  // ---- 2b. the ways of catching, at the foot of the snippets ----
  // The system's choosing and camera, which no script can drive, are stood in
  // for: a press of a hidden field of files is counted and opens nothing, and
  // the files are handed to the field as the system hands them.
  await phone.exec(`window.__systemOpened = [];
    HTMLInputElement.prototype.click = function () {
      if (this.type === 'file') window.__systemOpened.push(this.dataset.phoneWayInput ?? (this.hasAttribute('data-phone-camera-input') ? 'camera' : this.dataset.phoneInput ?? ''));
    };
    return true;`);
  const systemOpened = () => phone.exec(`return [...window.__systemOpened];`);
  const hand = (selector, files) =>
    phone.execAsync(
      `const data = new DataTransfer();
       for (const [name, type, b64] of arguments[1]) {
         const bytes = b64 ? Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)) : await window.__made[name];
         data.items.add(new File([bytes], name, { type }));
       }
       const field = document.querySelector(arguments[0]);
       field.files = data.files;
       field.dispatchEvent(new Event('change', { bubbles: true }));
       return true;`,
      selector,
      files,
    );
  let presses = 0;
  const press = async (selector) => {
    await phone.click(selector);
    presses++;
    await sleep(250);
  };
  const top = async () => (await allRows(phone))[0];
  await until('the messages gone', async () => (await toasts(phone)).length === 0, 15000).catch(() => {});

  // Write: words, Done.
  const rowsBefore = (await allRows(phone)).length;
  presses = 0;
  await press('[data-phone-way="write"]');
  await phone.waitFor('[data-phone-note] [data-phone-done]', 5000);
  check('Write: a new snippet with the cursor in its text', await until('the cursor', () => inText(phone), 4000).catch(() => false));
  await phone.keys('Caught by Write');
  await sleep(400);
  await press('[data-phone-done]');
  await phone.waitFor('[data-phone-notes]', 4000);
  let first = await top();
  const writePresses = presses;
  check('Done: the snippets, the one written at the top', first && !first.stack && (await rows(phone))[0]?.words.includes('Caught by Write'), JSON.stringify(first));
  check('Write takes two presses: Write and Done', writePresses === 2, String(writePresses));

  // Write, Done, nothing written: nothing kept.
  await press('[data-phone-way="write"]');
  await phone.waitFor('[data-phone-note] [data-phone-done]', 5000);
  await press('[data-phone-done]');
  await phone.waitFor('[data-phone-notes]', 4000);
  await sleep(400);
  check('one left empty is not kept', (await allRows(phone)).length === rowsBefore + 1, String((await allRows(phone)).length));

  // Photograph, with a camera of the script's own of 4000 pixels.
  await hook(phone, 'camera', 4000);
  presses = 0;
  await press('[data-phone-way="photograph"]');
  await phone.waitFor('[data-phone-camera="open"]', 5000);
  await press('[data-phone-shutter]');
  await press('[data-phone-shutter]');
  await press('[data-phone-shutter]');
  const count = () => phone.exec(`return document.querySelector('[data-phone-camera-count]')?.textContent.trim() ?? '';`);
  check('the camera screen counts three photographs, the last shown small', (await count()) === '3 photographs' && (await phone.exists('[data-phone-camera-last] img')), await count());
  await phone.screenshot('phone-collect-9-camera');
  await phone.click('[data-phone-camera-last]');
  await phone.waitFor('[data-phone-camera-looking]', 3000);
  await phone.click('[data-phone-camera-delete]');
  await sleep(300);
  check('the last looked at and deleted: two', (await count()) === '2 photographs', await count());
  await press('[data-phone-shutter]');
  await press('[data-phone-camera-done]');
  await phone.waitFor('[data-phone-notes]', 4000);
  const photographPresses = presses;
  first = await until('a stack at the top', async () => {
    const r = await top();
    return r?.stack ? r : null;
  }, 10000).catch(() => null);
  check('Done: a stack of the photographs at the top of the list', !!first, JSON.stringify(first));
  if (first) {
    await phone.click(`[data-phone-stack-row="${first.id}"]`);
    await phone.waitFor(`[data-phone-stack="${first.id}"] [data-phone-row]`, 5000);
    await sleep(300);
    const inCamera = await rows(phone);
    check('the stack holds three image snippets', inCamera.length === 3 && inCamera.every((r) => r.picture), JSON.stringify(inCamera));
    await openNote(phone, inCamera[0].id);
    note = await shown(phone);
    check('each says it was photographed', note.way === 'Photographed', String(note.way));
    await arrow(phone);
    await arrow(phone);
    await phone.waitFor('[data-phone-notes]', 4000);
  }
  check('Photograph takes one press, one for each photograph and one to end: six for four, the deleting apart', photographPresses === 6, String(photographPresses));

  // Photograph, with a camera too small: the system's camera in its place.
  await hook(phone, 'camera', 1000);
  presses = 0;
  await press('[data-phone-way="photograph"]');
  await phone.waitFor('[data-phone-camera="system"]', 5000);
  check('a camera too small: the system’s camera is opened in its place', (await systemOpened()).at(-1) === 'camera', JSON.stringify(await systemOpened()));
  await phone.screenshot('phone-collect-10-system-camera');
  await hand('[data-phone-camera-input]', [['IMG_0001.png', 'image/png', makePng(8, 8, [10, 200, 220]).toString('base64')]]);
  await phone.waitFor('[data-phone-notes]', 4000);
  first = await until('the photograph at the top', async () => {
    const r = (await rows(phone))[0];
    return r?.picture && (await top())?.id === r.id ? r : null;
  }, 8000).catch(() => null);
  check('its photograph is an image snippet at the top of the list', !!first, JSON.stringify(first));
  const opened = (await systemOpened()).length;
  await press('[data-phone-way="photograph"]');
  check('the next Photograph opens the system’s camera at once, from the list', (await systemOpened()).length === opened + 1 && (await phone.exists('[data-phone-notes]')), JSON.stringify(await systemOpened()));
  await hook(phone, 'camera', null);

  // Picture: two chosen at once.
  presses = 0;
  await press('[data-phone-way="picture"]');
  check('Picture opens the system’s choosing', (await systemOpened()).at(-1) === 'picture', JSON.stringify(await systemOpened()));
  await hand('[data-phone-way-input="picture"]', [
    ['one.png', 'image/png', makePng(8, 8, [250, 10, 10]).toString('base64')],
    ['two.png', 'image/png', makePng(8, 8, [10, 250, 10]).toString('base64')],
  ]);
  first = await until('a stack of two at the top', async () => {
    const r = await top();
    return r?.stack && r.id !== first?.id ? r : null;
  }, 10000).catch(() => null);
  check('two pictures chosen: a stack of two at the top of the list', !!first, JSON.stringify(first));
  check('Picture takes one press, then the system’s choosing', presses === 1, String(presses));

  // The setting Photographs: Smaller, and a photograph of 4000 by 3000 chosen.
  await phone.click('[data-phone-to-settings]');
  await phone.waitFor('[data-phone-photographs]', 4000);
  await phone.exec(`[...document.querySelectorAll('[data-phone-photographs] [role="radio"]')].find((b) => b.textContent.trim() === 'Smaller').click(); return true;`);
  await sleep(300);
  check('Smaller says that the photograph as it came is not kept', await phone.exists('[data-phone-photographs-not-kept]'));
  await phone.screenshot('phone-collect-11-photographs');
  await arrow(phone);
  await phone.waitFor('[data-phone-notes]', 4000);
  await phone.execAsync(`const canvas = document.createElement('canvas');
    canvas.width = 4000; canvas.height = 3000;
    const c = canvas.getContext('2d');
    c.fillStyle = '#357'; c.fillRect(0, 0, 4000, 3000); c.fillStyle = '#c84'; c.fillRect(500, 500, 1000, 800);
    window.__made = { 'big.jpg': new Promise((done) => canvas.toBlob(async (b) => done(new Uint8Array(await b.arrayBuffer())), 'image/jpeg', 0.95)) };
    await window.__made['big.jpg'];
    return true;`);
  const storedBefore = new Set(filesUnder(store));
  await press('[data-phone-way="picture"]');
  await hand('[data-phone-way-input="picture"]', [['big.jpg', 'image/jpeg', null]]);
  const newer = await until('the smaller photograph in the store', async () => {
    const now = filesUnder(store).filter((f) => !storedBefore.has(f));
    return now.length ? now : null;
  }, 15000).catch(() => []);
  const jpegSize = (bytes) => {
    for (let i = 2; i + 9 < bytes.length; ) {
      if (bytes[i] !== 0xff) return null;
      const marker = bytes[i + 1];
      const length = bytes.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
        return { width: bytes.readUInt16BE(i + 7), height: bytes.readUInt16BE(i + 5) };
      i += 2 + length;
    }
    return null;
  };
  const sizes = newer.map((f) => jpegSize(readFileSync(f)));
  check('Smaller: the store holds a JPEG of 3000 by 2250, and not the photograph as it came', newer.length === 1 && sizes[0]?.width === 3000 && sizes[0]?.height === 2250, JSON.stringify(sizes));
  const wide = makePng(3200, 100, [90, 90, 90]);
  await press('[data-phone-way="picture"]');
  await hand('[data-phone-way-input="picture"]', [['wide.png', 'image/png', wide.toString('base64')]]);
  await until('the PNG in the store', async () => existsSync(join(store, sha(wide).slice(0, 2), sha(wide))), 10000).catch(() => {});
  check('a PNG is kept as it came', existsSync(join(store, sha(wide).slice(0, 2), sha(wide))), sha(wide));
  await phone.screenshot('phone-collect-12-caught');

  // ---- 3. the commands of the computer ----
  const refused = await tryInvoke(phone, 'notebook_take_files', { paths: [] });
  check('notebook_take_files is not the phone’s', !!refused.refused && /not found/i.test(refused.refused), refused.refused ?? 'answered');

  // But for the refusals of the files that are no pictures, which the script asked for and the page says as errors.
  const errors = (await phone.pageErrors()).filter((e) => !/is not a picture/.test(e));
  check('no errors in the page', errors.length === 0, errors.join(' | '));
  await phone.close();
  phone = null;

  // ---- 4. at 320 by 568 ----
  phone = await App.launch({ args: ['--phone'], width: 320, height: 568, dataDir, keepData: true });
  await phone.installErrorHook();
  await phone.waitFor('[data-phone-notes]', 15000);
  const all = await until('the rows', async () => ((await rows(phone)).length >= 5 ? rows(phone) : null));
  const withFiles = all.find((r) => !r.picture) ?? all[0];
  await openNote(phone, withFiles.id);
  const narrow = await toolRow(phone);
  check(
    'at 320, the row of seven is within the window',
    narrow.count === 7 && narrow.out.length === 0 && narrow.scroll <= narrow.width,
    JSON.stringify(narrow),
  );
  await phone.screenshot('phone-collect-7-narrow');
  const narrowErrors = await phone.pageErrors();
  check('no errors in the page at 320', narrowErrors.length === 0, narrowErrors.join(' | '));
} catch (error) {
  check('the script ran to its end', false, error.stack ?? String(error));
  await phone?.screenshot('phone-collect-8-failed').catch(() => {});
} finally {
  await phone?.close().catch(() => {});
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(`${dataDir}-config`, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok).length;
console.log(`${checks.length - failed} of ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
