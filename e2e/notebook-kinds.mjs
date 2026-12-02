// Snippets of one kind (docs/plans/snippets-and-stacks.md, stage 3, the page):
// a text snippet made by New snippet, named, with the first words under its
// name in the list and About saying it was written here; an image snippet
// taken in by the hook of Add files, shown as its picture under its name,
// with From naming its file and About; a picture pasted into the text of a
// text snippet made an image snippet of its own beside it, said in a
// message, the text holding no figure; the filter Image showing the images
// alone; Join offered for two texts, and for a text and an image, beside Stack
// (any snippets are joined, as elements are, since 2026-11-29); what
// names begin with set in Settings › Snippets, and a new snippet named with
// it; a text snippet given a web page as its source, dropped into a text of
// a project as plain paragraphs with no reference made, and Put in as a
// quotation from the menu of its card in the document pane making the
// quotation with its citation and the reference. Screenshots in
// e2e/output/notebook-kinds-<n>-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** Waits, at most `ms`, until `probe` gives what `ok` takes; gives the last it gave. */
async function until(probe, ok, ms = 6000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(150);
    got = await probe();
  }
  return got;
}

/** A picture of rings, as PNG, as notebook-out.mjs draws one. */
function png(width, height) {
  const crcTable = new Int32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c;
  });
  const crc = (buffer) => {
    let c = -1;
    for (const b of buffer) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
  };
  const chunk = (type, data) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([length, body, sum]);
  };
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * 3 + 1);
    for (let x = 0; x < width; x++) {
      const d = Math.hypot(x - width / 2, y - height / 2);
      raw[row + 1 + x * 3] = (150 + 90 * Math.cos(d / 14)) & 0xff;
      raw[row + 2 + x * 3] = (110 + x / 5) & 0xff;
      raw[row + 3 + x * 3] = (90 + y / 3) & 0xff;
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
writeFileSync(join(desk, 'Owl.png'), png(320, 200));
/** Another picture, pasted into a text: other bytes, so another file. */
const PASTED = [...png(200, 120)];

const PAGE = 'https://owls.example/night';
const WORDS = 'Owls hunt by sound, and fly without a noise.';
/** A name made of the time: `2026-11-24 14:32:07`, after what names begin with where something is set. */
const TIME_NAME = /\d{4}-\d\d-\d\d \d\d:\d\d:\d\d/;

const page = '[data-notebook]';
const ROWS = '[data-notes] [role="option"]';
const pane = '.panel[aria-label="Snippets"]';
const body = '.text-view .section .body';

/** Each row of the list: its title, its line under it, and whether it shows a picture. */
const rows = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${ROWS}')).map((r) => ({
       id: r.dataset.note ?? '',
       title: r.querySelector('.title')?.textContent.trim() ?? '',
       line: r.querySelector('[data-snippet-line]')?.textContent.trim() ?? '',
       picture: !!r.querySelector('.thumb'),
     }))`,
  );
/** The row of the snippet with this id. */
const row = (id) => `${ROWS}[data-note="${id}"]`;
/** Chooses a snippet by its id, and waits until it stands at the right. */
async function choose(app, id) {
  await app.click(row(id));
  await app.waitFor(`[data-note-editor="${id}"]`, 4000);
  await sleep(300);
}
/** A press with a key held, where nothing moves: as notebook-stacks.mjs presses with Ctrl. */
const pressWith = (app, target, key) => app.drag(target, { dx: 0, dy: 0 }, { keys: [key] });
/** The items of the menu open now. */
async function menuItems(app) {
  await app.waitFor('.menu [role="menuitem"]', 3000);
  await sleep(150);
  return app.exec(
    `return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((m) => m.textContent.trim())`,
  );
}
/** What the lists under the snippet chosen say: About as lines, From as its sources' words. */
const about = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('[data-snippet-about] dd')).map((d) => d.textContent.trim())`);
const from = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('[data-snippet-from] [data-source]')).map((s) => s.textContent.replace(/\\s+/g, ' ').trim())`);
/** Opens a list under the snippet chosen, where it is folded. */
async function unfold(app, which) {
  const button = `[data-${which}-fold]`;
  if ((await app.attr(button, 'aria-expanded')) !== 'true') await app.click(button);
  await sleep(200);
}

const app = await App.launch({ width: 1360, snippetsAsList: true, height: 900 });
try {
  await app.installErrorHook();
  const invoke = (command, args = {}) =>
    app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, command, args);
  const read = () => app.exec(`return window.__glaukopisNotebook?.read() ?? null`);

  await app.go('#/notebook');
  await app.waitFor('[data-notebook-empty]', 10000);

  // ---- a text snippet ----
  await app.clickText('[data-notebook-empty] button', 'New snippet');
  await app.waitFor(`${page} [data-note-text] .ProseMirror`, 5000);
  await sleep(300);
  await app.keys(WORDS);
  await sleep(500);
  let listed = await until(() => rows(app), (r) => r.length === 1);
  check('a new snippet is named by the time it was made', TIME_NAME.test(listed[0]?.title ?? ''), listed[0]?.title);
  check('and the list shows its first words under its name', listed[0]?.line.startsWith('Owls hunt'), listed[0]?.line);
  await app.click('[data-note-name]');
  await app.keys(['Control', 'a']);
  await app.keys('Owls at night');
  await app.press('Enter');
  listed = await until(() => rows(app), (r) => r[0]?.title === 'Owls at night');
  check('its name is changed as any name', listed[0]?.title === 'Owls at night', listed[0]?.title);
  const text = listed[0].id;
  await unfold(app, 'about');
  const aboutText = await about(app);
  check('About under a text says it was written here', aboutText.includes('Written here'), aboutText.join(' | '));
  await app.screenshot('notebook-kinds-1-text');

  // ---- an image snippet, by the hook of Add files ----
  await app.execAsync(`return await window.__glaukopisNotebook.addFiles(arguments[0]);`, [join(desk, 'Owl.png')]);
  listed = await until(() => rows(app), (r) => r.length === 2, 10000);
  const image = (await read())?.snippets.find((s) => s.kind === 'image');
  check('a picture added is an image snippet', !!image, JSON.stringify((await read())?.snippets.map((s) => s.kind)));
  if (image) {
    check('with a name', !!image.name, image.name);
    check('and its row shows its picture small', !!listed.find((r) => r.id === image.id)?.picture);
    await choose(app, image.id);
    await app.waitFor('[data-snippet-image] img', 5000).catch(() => {});
    check('the image snippet is shown as its picture', await app.exists('[data-snippet-image] img'));
    check(
      'with its name above it, in the field of the name',
      (await app.exec(`return document.querySelector('[data-note-name]')?.value ?? ''`)) === image.name,
    );
    check('and no text to write in', !(await app.exists('[data-note-text]')));
    const sources = await until(() => from(app), (s) => s.length > 0);
    check('From, open under an image, names its file', sources.some((s) => s.includes('Owl.png')), sources.join(' | '));
    const lines = await about(app);
    check('About, open under an image, says when it was collected and how it came', lines.length >= 2, lines.join(' | '));
    check('and Read text is offered', await app.exists('[data-snippet-image] [data-read-text]'));
    await app.screenshot('notebook-kinds-2-image');
  }

  // ---- a picture pasted into the text of a text snippet ----
  await choose(app, text);
  await app.click(`${page} [data-note-text] .ProseMirror`);
  await app.keys(['Control', 'End']);
  await app.exec(
    `const file = new File([new Uint8Array(arguments[1])], 'pasted.png', { type: 'image/png' });
     const data = new DataTransfer();
     data.items.add(file);
     document.querySelector(arguments[0]).dispatchEvent(
       new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true, composed: true }));
     return true;`,
    `${page} [data-note-text] .ProseMirror`,
    PASTED,
  );
  listed = await until(() => rows(app), (r) => r.length === 3, 10000);
  const images = (await read())?.snippets.filter((s) => s.kind === 'image') ?? [];
  check('a picture pasted into a text snippet is an image snippet of its own', listed.length === 3 && images.length === 2, `${listed.length} rows, ${images.length} images`);
  check('said in a message', /The picture is a snippet of its own/.test(await app.exec(`return document.querySelector('.toaster')?.textContent ?? ''`)));
  check('and the text holds no figure', !(await app.exists(`${page} [data-note-text] figure`)));
  check('the text keeps its words', (await app.text(`${page} [data-note-text]`)).includes('Owls hunt'));
  await app.screenshot('notebook-kinds-3-pasted');

  // ---- the filter Image ----
  await app.click('[data-notebook-filter]');
  await app.waitFor('[data-notebook-filters]', 3000);
  await app.click('[data-notebook-filters] [data-kind="image"]');
  let filtered = await until(() => rows(app), (r) => r.length === 2);
  check('the filter Image shows the images alone', filtered.length === 2 && filtered.every((r) => r.picture), JSON.stringify(filtered));
  await app.click('[data-notebook-filters] [data-kind="text"]');
  filtered = await until(() => rows(app), (r) => r.length === 1);
  check('and Text the texts alone', filtered.length === 1 && filtered[0].id === text, JSON.stringify(filtered));
  await app.screenshot('notebook-kinds-4-filter');
  await app.click('[data-notebook-filters] [data-action="clear"]');
  await app.press('Escape');
  await until(() => rows(app), (r) => r.length === 3);

  // ---- Join, for any snippets ----
  await app.newSnippet();
  await sleep(400);
  await app.keys('Herons wait at the shore.');
  listed = await until(() => rows(app), (r) => r.length === 4);
  const other = listed.find((r) => r.line.startsWith('Herons'))?.id;
  if (other && image) {
    await app.click(row(text));
    await pressWith(app, row(other), 'Control');
    await sleep(300);
    await app.rightClick(row(other));
    let items = await menuItems(app);
    check('Join is offered for two text snippets', items.some((m) => m.startsWith('Join')), items.join(' | '));
    await app.press('Escape');
    await sleep(200);
    await app.click(row(text));
    await pressWith(app, row(image.id), 'Control');
    await sleep(300);
    await app.rightClick(row(image.id));
    items = await menuItems(app);
    check('and for a text and an image, beside Stack', items.some((m) => m.startsWith('Join')) && items.some((m) => m.startsWith('Stack')), items.join(' | '));
    await app.press('Escape');
    await sleep(200);
  } else check('the second text and the image to join', false);

  // ---- what names begin with, in the settings ----
  await app.keys(['Control', ',']);
  await app.waitForText('dialog[open] header h2', 'Settings');
  await app.waitFor('[data-snippets-prefix]', 8000);
  const settingsText = await app.text('dialog[open] [data-snippets]');
  check('the settings have a section Snippets, with the box that receives', settingsText.includes('Snippets from outside come into'), settingsText.replace(/\s+/g, ' '));
  await app.type('[data-snippets-prefix]', 'Field');
  await app.press('Tab');
  await sleep(300);
  await app.press('Escape');
  await app.waitGone('dialog[open]', 3000);
  await app.newSnippet();
  await sleep(500);
  const named = await app.exec(`return document.querySelector('[data-note-name]')?.value ?? ''`);
  check('a new snippet is named with what names begin with', /^Field \d{4}-\d\d-\d\d \d\d:\d\d:\d\d/.test(named), named);
  await app.screenshot('notebook-kinds-5-prefix');

  // ---- a source given to the text snippet: a page of the web ----
  await choose(app, text);
  await unfold(app, 'from');
  await app.click('[data-source-add]');
  await app.waitFor('[data-source-dialog]', 3000);
  await app.click('[data-source-url]');
  await app.keys(PAGE);
  await app.click('[data-source-title]');
  await app.keys('Owls at night, a page');
  await app.click('[data-source-apply]');
  await app.waitGone('dialog[open]', 3000);
  const given = await until(() => from(app), (s) => s.some((w) => w.includes('owls.example')));
  check('a source added under From is the snippet’s', given.some((w) => w.includes(PAGE)), given.join(' | '));

  // ---- into a text of a project ----
  await app.keys(['Control', '1']);
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Birds of the night');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor(body, 8000);
  await app.click(body);
  await app.waitFor(`${body} .ProseMirror`, 5000);
  await sleep(200);
  await app.keys('Opening words. ');
  await sleep(500);
  await app.documentPane('references');
  await app.documentPane('notes');
  await app.waitFor(`${pane} [data-note]`, 8000);
  const cardOf = (id) => `${pane} [data-note="${id}"]`;
  const cardSays = await app.exec(`return document.querySelector(arguments[0])?.textContent ?? ''`, cardOf(text));
  check('the row of a text shows its first words', cardSays.includes('Owls hunt'), cardSays);
  if (image) check('the row of an image shows its picture', await app.exists(`${cardOf(image.id)} .thumb`));
  const quotes = () =>
    app.exec(
      `return Array.from(document.querySelectorAll(arguments[0] + ' p[data-kind="quote"]')).map((p) => ({ text: p.textContent, cited: !!p.querySelector('.citation') }))`,
      body,
    );
  await app.drag(cardOf(text), `${body} .ProseMirror`);
  await until(() => app.text(body), (w) => w.includes('Owls hunt'), 8000);
  check('a text snippet dropped into a text arrives as its words', (await app.text(body)).includes(WORDS));
  check('as plain paragraphs, no quotation', (await quotes()).length === 0, JSON.stringify(await quotes()));
  let online = (await invoke('library_list')).entries.filter((e) => e.type === 'online');
  check('and no reference is made of its source', online.length === 0, String(online.length));
  await app.screenshot('notebook-kinds-6-plain');

  await app.click(`${body} .ProseMirror`);
  await app.keys(['Control', 'End']);
  await app.press('Enter');
  await app.rightClick(cardOf(text));
  const offered = await menuItems(app);
  check('the menu of the row offers Put in as a quotation and Make a reference', offered.includes('Put in as a quotation') && offered.includes('Make a reference'), offered.join(' | '));
  await app.clickText('.menu [role="menuitem"]', 'Put in as a quotation');
  const quoted = await until(quotes, (q) => q.length === 1, 10000);
  check('Put in as a quotation makes a quotation with its citation', quoted.length === 1 && quoted[0].text.includes('Owls hunt') && quoted[0].cited, JSON.stringify(quoted));
  online = (await invoke('library_list')).entries.filter((e) => e.type === 'online');
  check('and the page is made a reference of the library first', online.length === 1, String(online.length));
  await app.screenshot('notebook-kinds-7-quotation');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('notebook-kinds-failure').catch(() => {});
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await Promise.race([app.close().catch(() => {}), sleep(5000)]);
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
