// The plugin for Firefox, without Firefox (record 0102): the application is
// launched with GLAUKOPIS_FIREFOX_HOSTS_DIR, so that Firefox is set up in a
// folder of the script's own and never in the real ~/.mozilla. Settings ›
// Firefox says it is not set up; Set up writes org.glaukopis.notebook.json
// there, naming the application's own program and the plugin's id; the
// helper is started as Firefox starts it (the program the manifest names,
// with the path of the manifest and the plugin's id) and spoken to in frames
// (four bytes of length in the machine's byte order, then JSON): hello is
// answered with the version; a kind it does not know is not-understood; a
// selection with HTML that holds a link, a script and an image with an
// onerror is answered ok, the application says Added to the Inbox within a
// few seconds, Show opens the document made of it in the Inbox
// (docs/plans/the-inbox-and-surfaces.md, stage 4), whose text holds the
// words and the link made whole and nothing of the script, which says it
// came as a selection (how its words first read is not kept by a document
// made of one thing, and is not looked for), and whose source is the
// page, and which knows what the page said of itself (its author, when it was
// published, its site, its language, its DOI) and the address back to the
// words; a part of a page with a small PNG is a document whose text is the
// picture, cut as an area, the page its source; a page is a document named by
// its title (what a document holds is read by the hook
// `__glaukopisTakingIn.read`); a folder made in the Inbox and, from its menu,
// made the one that receives, has the tray for its mark, and a selection
// handed over then is a document in it; two cuts of one marked area (one
// series) are one document named by the page, with an element for each; a
// page whole of two texts, a PNG and an image that is no picture is answered
// with one left out and is a document named by its title with three elements
// in order, the first named by its heading, the image with its own address
// and caption; the helper ends when its input ends;
// Remove takes the manifest away; no errors in the page. Screenshots in
// e2e/output/notebook-plugin-<n>-<what>.png.

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { endianness, tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const inInbox = (app) => app.inInbox();
const readDocument = (app, id) => app.readDocument(id);

/** The document of the Inbox of this name, with what it holds, once it is there; none where it does not come. */
async function documentNamed(app, name, ms = 10000) {
  const found = await until(async () => (await inInbox(app)).find((d) => d.name === name) ?? null, Boolean, ms);
  return found ? { ...found, elements: await readDocument(app, found.id) } : null;
}

/**
 * The document the window shows, with the folder it is in and what it holds. A selection and a
 * part of a page have no name of their own and are named by the time they came: they are found
 * as what Show opened.
 */
async function documentShown(app) {
  const id = decodeURIComponent((await app.exec('return location.hash')).replace(/^#\/project\//, '').split(/[/?]/)[0]);
  const found = await until(async () => (await inInbox(app)).find((d) => d.id === id) ?? null, Boolean, 8000);
  return found ? { ...found, elements: await readDocument(app, found.id) } : null;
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

// The picture of one dot, as notebook.mjs has it.
const DOT = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
  0x89, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0xf8, 0xcf, 0xc0, 0xf0,
  0x1f, 0x00, 0x05, 0x00, 0x01, 0xff, 0x89, 0x99, 0x3d, 0x1d, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45,
  0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
]);

const MANIFEST_NAME = 'org.glaukopis.notebook.json';
const PLUGIN = 'notebook@glaukopis';

/**
 * The helper, started as Firefox starts it, and spoken to as Firefox speaks:
 * a frame is four bytes of length in the machine's byte order, then JSON.
 */
class Helper {
  constructor(program, manifest, env) {
    this.child = spawn(program, [manifest, PLUGIN], { env, stdio: ['pipe', 'pipe', 'pipe'] });
    this.buffer = Buffer.alloc(0);
    this.waiting = [];
    this.errors = '';
    this.ended = new Promise((resolve) => this.child.on('exit', (code) => resolve(code)));
    this.child.stderr.on('data', (d) => (this.errors += String(d)));
    this.child.stdout.on('data', (d) => {
      this.buffer = Buffer.concat([this.buffer, d]);
      for (;;) {
        if (this.buffer.length < 4) break;
        const length = endianness() === 'LE' ? this.buffer.readUInt32LE(0) : this.buffer.readUInt32BE(0);
        if (this.buffer.length < 4 + length) break;
        const answer = JSON.parse(this.buffer.subarray(4, 4 + length).toString('utf8'));
        this.buffer = this.buffer.subarray(4 + length);
        this.waiting.shift()?.(answer);
      }
    });
  }

  /** Sends one message, and gives the one answer to it (none within `ms`: null). */
  say(message, ms = 10000) {
    const body = Buffer.from(JSON.stringify(message), 'utf8');
    const head = Buffer.alloc(4);
    if (endianness() === 'LE') head.writeUInt32LE(body.length, 0);
    else head.writeUInt32BE(body.length, 0);
    const answered = new Promise((resolve) => this.waiting.push(resolve));
    this.child.stdin.write(Buffer.concat([head, body]));
    return Promise.race([answered, sleep(ms).then(() => null)]);
  }

  /** Ends its input, as Firefox does when the port closes; gives the code it ended with. */
  end(ms = 5000) {
    this.child.stdin.end();
    return Promise.race([this.ended, sleep(ms).then(() => 'still running')]);
  }
}

/** A thing as the plugin hands it over. */
const thing = (kind, page, parts = {}) => ({
  kind,
  url: page.url,
  title: page.title,
  when: new Date().toISOString(),
  text: parts.text ?? '',
  html: parts.html ?? '',
  alt: parts.alt ?? '',
  name: parts.name ?? '',
  ...(parts.image ? { image: parts.image } : {}),
});

// ---- what the script reads of the page ----
/** The words of the document shown, as its text shows them. */
const shownText = (app) => app.exec(`return document.querySelector('.text-view')?.textContent ?? ''`);
/** The folders of the Inbox in the list at the left, as their rows say them: the name, whether it has the tray, and whether it says that it receives. */
const boxes = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('[data-projects-pane] .row.folder')).map((r) => ({ name: r.querySelector('.name').textContent.trim(), tray: r.hasAttribute('data-receives') && !!r.querySelector('.receives svg'), says: r.querySelector('.receiving')?.textContent.trim() ?? '' }))`,
  );
/** The row of a folder by its name. */
const boxRow = (app, name) =>
  app.exec(
    `return Array.from(document.querySelectorAll('[data-projects-pane] .row.folder')).find((r) => r.querySelector('.name')?.textContent.trim() === arguments[0]) ?? null`,
    name,
  );
const toastText = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('.toaster .toast')).map((t) => t.textContent.replace(/\\s+/g, ' ').trim()).join(' | ')`,
  );
/** Presses Show in the message that says these words, and waits for the document it opens. */
async function show(app, words) {
  const was = await app.exec('return location.hash');
  await app.exec(
    `const toast = Array.from(document.querySelectorAll('.toaster .toast')).find((t) => t.textContent.includes(arguments[0]));
     toast.querySelector('.action').click();
     return null;`,
    words,
  );
  // Another document than the one shown before.
  await app.waitUntil(
    `return location.hash.startsWith('#/project/') && location.hash !== ${JSON.stringify(was)}`,
    5000,
    'the document shown',
  );
  await app.waitFor('.text-view', 10000);
  await sleep(400);
}
/** Opens the settings at the section of Firefox. */
async function settingsAtFirefox(app) {
  await app.keys(['Control', ',']);
  await app.waitForText('dialog[open] header h2', 'Settings');
  await app.waitFor('[data-firefox] [data-firefox-setup]', 5000);
  await app.exec(`document.querySelector('[data-firefox]').scrollIntoView({ block: 'center' }); return null;`);
  await sleep(300);
}
const firefoxState = (app) =>
  app.exec(`return document.querySelector('[data-firefox-setup]')?.getAttribute('data-firefox-setup') ?? ''`);

const hosts = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-firefox-hosts-'));
const manifestPath = join(hosts, MANIFEST_NAME);

const app = await App.launch({ env: { GLAUKOPIS_FIREFOX_HOSTS_DIR: hosts }, width: 1360, height: 900 });
let helper = null;
try {
  await app.installErrorHook();
  await app.waitFor('#app > *', 15000);

  // ---- Settings › Firefox: not set up, then set up ----
  await settingsAtFirefox(app);
  const before = await until(() => firefoxState(app), (s) => s !== '');
  check('Settings › Firefox says Firefox is not set up', before === 'none' && (await app.text('[data-firefox]')).includes('Firefox is not set up'), before);
  check(
    'with no words of help, and no file of the system said',
    !(await app.text('[data-firefox]')).includes('sends pages') &&
      !(await app.exists('[data-firefox-setup][data-firefox-system]')),
  );
  await app.screenshot('notebook-plugin-1-not-set-up');

  await app.click('[data-firefox-set-up]');
  const after = await until(() => firefoxState(app), (s) => s === 'installed');
  check('Set up sets it up', after === 'installed' && (await app.text('[data-firefox]')).includes('Firefox is set up'), after);
  check('the manifest is written in the script’s folder of hosts, and nowhere else', existsSync(manifestPath));
  let manifest = {};
  try {
    manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  } catch (error) {
    check('the manifest is JSON', false, String(error));
  }
  check(
    'the manifest names the helper, the application’s own program and the plugin',
    manifest.name === 'org.glaukopis.notebook' &&
      manifest.type === 'stdio' &&
      typeof manifest.path === 'string' &&
      existsSync(manifest.path) &&
      realpathSync(manifest.path) === realpathSync(app.binary) &&
      Array.isArray(manifest.allowed_extensions) &&
      manifest.allowed_extensions.includes(PLUGIN),
    JSON.stringify(manifest),
  );
  check(
    'the settings say where the manifest is',
    (await app.exec(`return document.querySelector('[data-firefox-manifest]')?.textContent.trim() ?? ''`)) === manifestPath,
  );
  await app.screenshot('notebook-plugin-2-set-up');
  await app.press('Escape');
  await app.waitGone('dialog[open]');

  // ---- The helper, as Firefox starts it ----
  helper = new Helper(manifest.path ?? app.binary, manifestPath, {
    ...process.env,
    GLAUKOPIS_DATA_DIR: app.dataDir,
    XDG_CONFIG_HOME: app.configDir,
    // The run's session, never the computer's (as the harness gives it).
    WAYLAND_DISPLAY: '',
    XDG_SESSION_TYPE: 'x11',
    DBUS_SESSION_BUS_ADDRESS: app.busAddress,
  });
  const hello = await helper.say({ kind: 'hello' });
  check('hello is answered with the version', hello?.ok === true && typeof hello.version === 'string' && hello.version.length > 0, JSON.stringify(hello));
  const strange = await helper.say({ kind: 'nonsense' });
  check('a kind it does not know is not understood', strange?.ok === false && strange.error === 'not-understood', JSON.stringify(strange));

  // ---- A selection, with a link, a script and an image that would run something ----
  const athena = { url: 'https://example.org/owls/athena', title: 'The owl of Athena' };
  // What the page says of itself, and the address back to the words, as the plugin sends them.
  const athenaSays = {
    author: 'A. Glaux; B. Noctua',
    published: '2026-11-01',
    site: 'Owls of the world',
    language: 'en',
    doi: '10.1234/owl.5',
    back: 'https://example.org/owls/athena#:~:text=The%20little%20owl,Read%20more.',
  };
  const selected = await helper.say({
    ...thing('selection', athena, {
      text: 'The little owl was hers.\nRead more.',
      html:
        '<p>The little owl was <em>hers</em>.</p>' +
        '<p>Read <a href="/owls/more">more</a>.<script>window.__glaukopisStolen = "script"</script>' +
        '<img src="x" onerror="window.__glaukopisStolen = \'image\'"></p>',
    }),
    meta: athenaSays,
  });
  check('a selection is answered ok', selected?.ok === true, JSON.stringify(selected));
  await app.waitForText('.toaster .toast', 'Added to the Inbox: The owl of Athena', 10000);
  check('the application says it was added, by the page’s title, with Show', /Added to the Inbox: The owl of Athena.*Show/.test(await toastText(app)), await toastText(app));
  await app.screenshot('notebook-plugin-3-arrived');
  await show(app, 'The owl of Athena');
  const selectedText = await until(() => shownText(app), (t) => t.includes('little owl'));
  check('Show opens the document, which holds the words selected', selectedText.includes('The little owl was hers.') && selectedText.includes('Read more.'), selectedText.slice(0, 300));
  // A text that is not being written in draws a link without where it leads: a press in it, and the text is the editor's.
  await app.click(await app.exec(`return Array.from(document.querySelectorAll('.text-view p')).find((p) => p.textContent.includes('Read')) ?? null`));
  const link = await until(() => app.exec(`return document.querySelector('.text-view a[href]')?.getAttribute('href') ?? ''`), Boolean, 5000);
  check(
    'and the link, made a whole address',
    link === 'https://example.org/owls/more',
    link || (await app.exec(`return Array.from(document.querySelectorAll('.text-view p')).find((p) => p.textContent.includes('Read'))?.outerHTML ?? 'no paragraph'`)),
  );
  check(
    'and nothing of the script or the image',
    !(await app.exec(`return window.__glaukopisStolen ?? null`)) &&
      !(await app.exists('.text-view script')) &&
      !(await app.exists('.text-view img')) &&
      !selectedText.includes('Stolen'),
  );
  check('no word of it is marked as taken', !(await app.exists('.text-view .taken')));
  const athenaDocument = await documentShown(app);
  const selection = athenaDocument?.elements[0] ?? null;
  check(
    'it is a document of the Inbox, named by the time it came, whose text is the selection',
    athenaDocument?.folder === 'inbox' && athenaDocument.elements.length === 1 && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/.test(athenaDocument.name) && selection?.words.includes('The little owl was hers.'),
    JSON.stringify(athenaDocument),
  );
  check(
    'it came as a selection, with one source',
    selection?.about?.way === 'selection' && selection.sources.length === 1,
    JSON.stringify(selection),
  );
  check(
    'its source is the page',
    selection?.sources[0]?.sort === 'web' && selection.sources[0].url === athena.url && selection.sources[0].title === 'The owl of Athena',
    JSON.stringify(selection?.sources),
  );
  check(
    'it knows what the page said of itself, and the address back to the words',
    // The same keys with the same values, in whatever order the document gives them.
    JSON.stringify(Object.entries(selection?.about?.page ?? {}).sort()) === JSON.stringify(Object.entries(athenaSays).sort()),
    JSON.stringify(selection?.about),
  );
  await app.screenshot('notebook-plugin-4-selection');

  // ---- A part of a page, as a picture ----
  const plates = { url: 'https://example.org/plates', title: 'Plates of owls' };
  const region = await helper.say(thing('region', plates, { image: DOT.toString('base64') }));
  check('a part of a page is answered ok', region?.ok === true, JSON.stringify(region));
  await app.waitForText('.toaster .toast', 'Added to the Inbox: Plates of owls', 10000);
  await show(app, 'Plates of owls');
  const area = (await documentShown(app))?.elements[0] ?? null;
  check(
    'it is a document whose text is the picture, cut as an area, with one source',
    area?.about?.way === 'area' && area.pictures.length === 1 && !area.words.trim() && area.sources.length === 1,
    JSON.stringify(area),
  );
  check('its source is the page', area?.sources[0]?.url === plates.url, JSON.stringify(area?.sources));
  check('the document shown shows the picture', await app.waitFor('.text-view img[src]', 8000).then(() => true, () => false));
  await app.screenshot('notebook-plugin-5-region');

  // ---- A page ----
  const coins = { url: 'https://example.org/coins', title: 'Owls in Greek coins' };
  const paged = await helper.say(
    thing('page', coins, {
      text: 'The tetradrachm of Athens shows an owl.\nIt was struck for centuries.',
      html: '<div id="readability-page-1" class="page"><p>The tetradrachm of Athens shows an owl.</p><p>It was struck for centuries.</p></div>',
    }),
  );
  check('a page is answered ok', paged?.ok === true, JSON.stringify(paged));
  await app.waitForText('.toaster .toast', 'Added to the Inbox: Owls in Greek coins', 10000);
  await show(app, 'Owls in Greek coins');
  const page = (await documentNamed(app, 'Owls in Greek coins'))?.elements[0] ?? null;
  check('a page is a document named by its title, that came as a page', page?.about?.way === 'page' && page.name === 'Owls in Greek coins', JSON.stringify(page));
  const pageText = await until(() => shownText(app), (t) => t.includes('tetradrachm'));
  check('it holds the page’s text', pageText.includes('It was struck for centuries.'), pageText.slice(0, 300));
  let all = await inInbox(app);
  check('there are three documents in the Inbox', all.length === 3 && all.every((d) => d.folder === 'inbox'), JSON.stringify(all));
  await app.screenshot('notebook-plugin-6-page');

  // ---- The folder that receives what comes from outside ----
  // Made from the menu of the Inbox, as the writer makes one.
  await app.rightClick(await boxRow(app, 'Inbox'));
  await app.waitFor('.menu [role="menuitem"]', 3000);
  await sleep(200);
  await app.clickText('.menu [role="menuitem"]', 'New folder here');
  await app.waitFor('dialog input');
  await app.type('dialog input', 'From the web');
  await app.clickText('dialog footer button', 'Create');
  let column = await until(() => boxes(app), (b) => b.some((x) => x.name === 'From the web'));
  const made = (await app.execAsync(`return await window.__TAURI_INTERNALS__.invoke('folders_list');`)).find((f) => f.name === 'From the web') ?? {};
  check(
    'the Inbox receives and has the tray, a folder made in it has not',
    column.find((b) => b.name === 'Inbox')?.tray === true && column.find((b) => b.name === 'From the web')?.tray === false,
    JSON.stringify(column),
  );
  await app.rightClick(await boxRow(app, 'From the web'));
  await app.waitFor('.menu [role="menuitem"]', 3000);
  await sleep(200);
  await app.screenshot('notebook-plugin-7-menu-of-a-folder');
  await app.clickText('.menu [role="menuitem"]', 'Receive here');
  column = await until(() => boxes(app), (b) => b.find((x) => x.name === 'From the web')?.tray === true);
  check(
    'made the one that receives, it has the tray, and the Inbox has not',
    column.find((b) => b.name === 'From the web')?.tray === true && column.find((b) => b.name === 'Inbox')?.tray === false,
    JSON.stringify(column),
  );
  check(
    'the folder that receives says Receives after its name, and no other does',
    column.filter((b) => b.says === 'Receives').map((b) => b.name).join(',') === 'From the web',
    JSON.stringify(column),
  );
  await app.rightClick(await boxRow(app, 'From the web'));
  await app.waitFor('.menu [role="menuitem"]', 3000);
  await sleep(200);
  check(
    'its menu says so with a tick',
    await app.exec(
      `return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).some((m) => m.textContent.includes('Receive here') && !!m.querySelector('.check svg'))`,
    ),
  );
  await app.screenshot('notebook-plugin-8-receiving');
  await app.press('Escape');
  await sleep(300);
  const night = { url: 'https://example.org/owls/night', title: 'Owls of the night' };
  const later = await helper.say(thing('selection', night, { text: 'They hunt at night.', html: '' }));
  check('a selection handed over then is answered ok', later?.ok === true, JSON.stringify(later));
  await app.waitForText('.toaster .toast', 'Added to the Inbox: Owls of the night', 10000);
  await show(app, 'Owls of the night');
  all = await inInbox(app);
  const nightDocument = await documentShown(app);
  check(
    'it is a document in that folder, and the Inbox itself holds what came before',
    !!made.id && nightDocument?.folder === made.id && all.filter((d) => d.folder === 'inbox').length === 3,
    JSON.stringify(all),
  );
  const nightText = await until(() => shownText(app), (t) => t.includes('hunt'));
  check('with its words', nightText.includes('They hunt at night.'), nightText.slice(0, 200));
  await app.screenshot('notebook-plugin-9-in-the-folder');

  // ---- Two cuts of one marked area: one document, named by the page ----
  const book = { url: 'https://example.org/book/viewer', title: 'A book of owls' };
  const firstCut = await helper.say({ ...thing('region', book, { image: DOT.toString('base64') }), series: 'area-e2e-1' });
  const secondCut = await helper.say({ ...thing('region', book, { image: DOT.toString('base64') }), series: 'area-e2e-1' });
  check('two cuts of one area are answered ok', firstCut?.ok === true && secondCut?.ok === true, JSON.stringify([firstCut, secondCut]));
  const cutDocument = await documentNamed(app, 'A book of owls');
  const cuts = (cutDocument?.elements ?? []).filter((e) => e.depth === 1);
  check(
    'they are one document named by the page, with an element for each, both pictures cut as an area',
    cutDocument?.elements.length === 3 && cuts.length === 2 && cuts.every((e) => e.pictures.length === 1 && e.about?.way === 'area'),
    JSON.stringify(cutDocument?.elements.map((e) => [e.depth, e.name, e.pictures.length, e.about?.way])),
  );
  check(
    'and nothing of that page is a document of its own',
    (await inInbox(app)).filter((d) => d.name === 'A book of owls').length === 1,
  );
  await app.screenshot('notebook-plugin-10-series');

  // ---- A page whole: its texts and its images in their order ----
  const art = { url: 'https://example.org/owls/art', title: 'The owl in art' };
  const whole = await helper.say({
    ...thing('page', art, {
      text: 'Owls are drawn everywhere.\nOn coins.\nAnd on vases.',
      html: '<div id="readability-page-1"><p>Owls are drawn everywhere.</p><p>On coins.</p><p>And on vases.</p></div>',
    }),
    meta: { site: 'Owls of the world' },
    parts: [
      { kind: 'text', name: 'Drawn owls', text: 'Owls are drawn everywhere.\nOn coins.', html: '<p>Owls are drawn everywhere.</p><p>On coins.</p>' },
      { kind: 'image', name: 'vase.jpg', alt: 'A vase', caption: 'An owl on a vase', src: 'https://example.org/i/vase.jpg', image: DOT.toString('base64') },
      { kind: 'image', name: 'moving.gif', image: Buffer.from('GIF89a').toString('base64') },
      { kind: 'text', name: 'Drawn owls', text: 'And on vases.', html: '<p>And on vases.</p>' },
    ],
  });
  check('a page whole is answered ok, with the image that is no picture left out', whole?.ok === true && whole.left === 1, JSON.stringify(whole));
  await app.waitForText('.toaster .toast', 'Added to the Inbox: The owl in art', 10000);
  const wholeDocument = await documentNamed(app, 'The owl in art');
  const wholeParts = (wholeDocument?.elements ?? []).filter((e) => e.depth === 1);
  check(
    'it is a document named by its title with three elements in their order: a text, the image, a text',
    wholeParts.length === 3 && wholeParts.map((e) => (e.pictures.length ? 'image' : 'text')).join(',') === 'text,image,text',
    JSON.stringify(wholeParts.map((e) => [e.name, e.pictures.length])),
  );
  check(
    'the first text is named by its heading, came as a page, and keeps how it first read',
    wholeParts[0]?.name === 'Drawn owls' && wholeParts[0]?.about?.way === 'page' && wholeParts[0]?.first === 'Owls are drawn everywhere.\nOn coins.',
    JSON.stringify(wholeParts[0]),
  );
  check(
    'the image is named by its file, with what it shows, its own address, its caption and what the page said',
    wholeParts[1]?.name === 'vase.jpg' &&
      wholeParts[1]?.alts[0] === 'A vase' &&
      wholeParts[1]?.about?.page?.image === 'https://example.org/i/vase.jpg' &&
      wholeParts[1]?.about?.page?.site === 'Owls of the world' &&
      wholeParts[1]?.about?.caption === 'An owl on a vase',
    JSON.stringify(wholeParts[1]),
  );
  check(
    'each has the page as its one source',
    wholeParts.every((e) => e.sources.length === 1 && e.sources[0]?.url === art.url),
    JSON.stringify(wholeParts.map((e) => e.sources)),
  );
  await app.screenshot('notebook-plugin-11-page-whole');

  const code = await helper.end();
  check('the helper ends when its input ends', code === 0, `${code} ${helper.errors.trim().slice(0, 300)}`);
  helper = null;

  // ---- Remove ----
  await settingsAtFirefox(app);
  await app.click('[data-firefox-remove]');
  const removed = await until(() => firefoxState(app), (s) => s === 'none');
  check('Remove takes the manifest away', removed === 'none' && !existsSync(manifestPath), removed);
  await app.screenshot('notebook-plugin-12-removed');
  await app.press('Escape');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('notebook-plugin-failure').catch(() => {});
  checks.push({ name: 'the script completed', ok: false });
} finally {
  if (helper) helper.child.kill('SIGTERM');
  await app.close().catch(() => {});
  rmSync(hosts, { recursive: true, force: true });
}

// ---- Set up by a package: a file in the system's place, for everyone, and nothing to press ----
const ofTheUser = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-firefox-hosts-'));
const ofTheSystem = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-firefox-system-'));
let packaged = null;
try {
  // The file as the packages install it, naming the program that is tried here in the place of /usr/bin/glaukopis.
  const file = JSON.parse(readFileSync(new URL('../packaging/linux/org.glaukopis.notebook.json', import.meta.url), 'utf8'));
  check('the file of the packages names /usr/bin/glaukopis and the plugin', file.path === '/usr/bin/glaukopis' && file.allowed_extensions?.[0] === 'notebook@glaukopis' && file.type === 'stdio', JSON.stringify(file));
  packaged = await App.launch({
    env: { GLAUKOPIS_FIREFOX_HOSTS_DIR: ofTheUser, GLAUKOPIS_FIREFOX_SYSTEM_HOSTS_DIR: ofTheSystem },
    width: 1360,
    height: 900,
  });
  writeFileSync(join(ofTheSystem, MANIFEST_NAME), JSON.stringify({ ...file, path: realpathSync(packaged.binary) }));
  await packaged.installErrorHook();
  await packaged.waitFor('#app > *', 15000);
  await settingsAtFirefox(packaged);
  const state = await until(() => firefoxState(packaged), (s) => s !== '');
  const said = await packaged.exec(
    `const f = document.querySelector('[data-firefox]');
     return {
       system: !!f.querySelector('[data-firefox-setup][data-firefox-system]'),
       text: f.textContent,
       file: f.querySelector('[data-firefox-manifest]')?.textContent.trim() ?? '',
       buttons: f.querySelectorAll('[data-firefox-set-up], [data-firefox-remove]').length,
     };`,
  );
  check(
    'with the file in the system’s place and none of the user’s, Firefox is set up and there is nothing to press',
    state === 'installed' && said.system && said.text.includes('Firefox is set up') && said.buttons === 0,
    JSON.stringify({ state, ...said }),
  );
  check('the file named is the system’s', said.file === join(ofTheSystem, MANIFEST_NAME), said.file);
  check('and nothing was written for the user', !existsSync(join(ofTheUser, MANIFEST_NAME)));
  await packaged.screenshot('notebook-plugin-6-by-the-package');
  const errors = await packaged.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await packaged?.screenshot('notebook-plugin-failure-package').catch(() => {});
  checks.push({ name: 'the part of the package completed', ok: false });
} finally {
  await packaged?.close().catch(() => {});
  rmSync(ofTheUser, { recursive: true, force: true });
  rmSync(ofTheSystem, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
