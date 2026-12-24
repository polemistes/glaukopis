// The pages of a document in a window of their own. In a window of its own, in
// the bar over the pages, opens it at the page that is read, and the side turns
// to its text. The window has the name of the document and the tools of the pages
// and nothing else. What is written in the first window comes to its pages; what
// is adjusted on them is seen in the first, and undone with Ctrl+Z there. A
// double click on a word selects it in the text of the first window, also from
// the library; Show on the page goes to the pages in the second; the side moved
// to an element that is typeset by itself, and to another document, is followed. Put back into the
// window closes it, and the side has its pages where they stood; its size is
// kept; closed as any window is, it is only gone; asked for again while it is
// there, it is the same one. The child that keeps the pages goes with it; and it
// closes with the window it belongs to, and saves what was adjusted.
//
//     node e2e/pages-window.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { takenNow, broughtIn, clickInto, drawn, remade, says, scroller, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-pages-window-'));
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const sentence =
  'However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families. ';
const book = (title, names, start) =>
  `---\ntitle: ${title}\n---\n\n` +
  names
    .map(
      (name, n) =>
        `# ${name}\n\n` +
        [1, 2, 3, 4, 5, 6, 7, 8].map((p) => `${start}${n}x${p} begins here. ${sentence.repeat(4)}\n\n`).join(''),
    )
    .join('');
writeFileSync(join(desk, 'sea.md'), book('The Sea', ['The tides', 'The winds', 'The shores'], 'Paragraph'));
writeFileSync(join(desk, 'night.md'), book('The Night', ['Dusk', 'Dawn'], 'Nightfall'));

/** What the row over the pages has: the page in view, how many there are, the name of the document and the buttons. */
const row = (app) =>
  app.exec(`
    const go = document.querySelector('[data-pages-go]');
    return {
      page: Number(go?.dataset.pageNow ?? 0),
      count: Number(document.querySelector('.pages-view')?.dataset.pages ?? 0),
      name: document.querySelector('[data-pages-window-name]')?.textContent ?? null,
      title: document.title,
      buttons: [...(document.querySelector('[data-pages-window-of] .row')?.querySelectorAll('button') ?? [])].map((b) => b.getAttribute('aria-label')),
    };`);
/** How the first side is shown, and how many there are. */
const side = (app) =>
  app.exec(
    `return { sides: document.querySelectorAll('[data-side-key]').length, mode: document.querySelector('[data-side-key] [data-view][aria-checked="true"]')?.dataset.view ?? null };`,
  );
const selected = (app) => app.exec(`return { words: String(getSelection()), writing: !!document.activeElement?.closest?.('.ProseMirror') };`);
const settings = async (app) =>
  (await app.execAsync(`return await window.__TAURI_INTERNALS__.invoke('settings_load');`)).settings;
const size = (app) => app.exec(`return [innerWidth, innerHeight]`);
/** The children of the core that keep pages. */
const children = (app) => app.memory().filter((p) => p.name === 'pages-serve').length;
const fieldOf = async (app) => Number(((await takenNow(app))?.facts.find((f) => /^Size /.test(f)) ?? '').replace(/[^\d.]/g, ''));
/** Two presses at a place of the pages. */
const doubleClickAt = (app, { x, y }) =>
  app.exec(
    `const el = document.elementFromPoint(arguments[0], arguments[1]);
     const at = { bubbles: true, cancelable: true, view: window, clientX: arguments[0], clientY: arguments[1] };
     for (const name of ['pointermove', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick'])
       el.dispatchEvent(name.startsWith('pointer') ? new PointerEvent(name, at) : new MouseEvent(name, at));`,
    x,
    y,
  );
/** Closes a window as its × does. */
const shut = (app, label) =>
  app.exec(`window.__TAURI_INTERNALS__.invoke('plugin:window|close', { label: arguments[0] }).catch(() => {}); return null;`, label);

let app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true, panel: true });
let first, second;
/** The window of the pages once it is there, its pages drawn. */
const toSecond = async () => {
  const two = await app.waitForWindows(2, 15000);
  second = two.find((h) => h !== first);
  await app.switchTo(second);
  await app.installErrorHook();
  await app.waitFor('[data-pages-window-of]', 15000);
  await drawn(app);
};
const errors = { first: [], second: [] };
const gather = async (which) => void errors[which].push(...(await app.pageErrors()));
try {
  await app.installErrorHook();
  first = await app.currentWindow();
  // The second document first, so that it is not the last opened.
  await broughtIn(app, 'The Night', join(desk, 'night.md'));
  await broughtIn(app, 'The Sea', join(desk, 'sea.md'));
  const seaAt = await app.exec('return location.hash');

  // --- taken out ---
  await app.exec(`const s = ${scroller}; s.scrollTop = s.scrollHeight / 2;`);
  await sleep(400);
  await drawn(app);
  const read = await row(app);
  check('one child keeps the pages of the side', children(app) === 1, String(children(app)));
  await app.screenshot('pages-window-1-in-the-side');
  await app.click('[data-pages-window]');
  await toSecond();
  let now = await row(app);
  await app.screenshot('pages-window-2-apart');
  check('Open in new window opens the pages in a second window', now.count === read.count, `${now.count} pages`);
  check('at the page that was read', Math.abs(now.page - read.page) <= 1, `${read.page}, ${now.page}`);
  check('the window is named by the document', now.name === 'The Sea' && now.title === 'Pages · The Sea', `${now.name} | ${now.title}`);
  console.log(`      its row: ${now.buttons.join(', ')}`);
  check('its row has the tools of the pages and Return to main window', now.buttons.at(-1) === 'Return to main window' && !now.buttons.includes('Open in new window') && now.buttons.includes('Zoom'));
  await app.switchTo(first);
  await app.waitFor('.text-view .section', 10000);
  await sleep(600);
  check('the side turned to its text', (await side(app)).mode === 'text');
  check('one child keeps the pages still, that of the window', (await until('one child', async () => children(app) === 1, 8000).catch(() => false)), String(children(app)));
  await app.screenshot('pages-window-3-text');

  // --- what is written comes to its pages ---
  await app.switchTo(second);
  const count = () => app.exec(`return window.__glaukopisPages.stamps().join()`);
  const before = await count();
  await app.switchTo(first);
  const para = await app.exec(`const p = [...document.querySelectorAll('.text-view p')].find((p) => p.textContent.startsWith('Paragraph0x1')); p?.scrollIntoView({ block: 'center' }); return p ?? document.querySelector('.text-view p');`);
  await app.click(para);
  await app.keys(['Control', 'Home']);
  await app.keys('Grapefruit ');
  await app.switchTo(second);
  await until('the pages to be others', async () => (await count()) !== before, 20000);
  await wordAt(app, 'Grapefruit');
  check('what is written in the first window is on the pages of the second', true);

  // --- what is adjusted there is the document's ---
  const word = await wordAt(app, 'Paragraph1x2');
  await clickInto(app, word);
  const was = await fieldOf(app);
  await remade(app, () => app.panel.more('size'));
  const more = await fieldOf(app);
  await app.screenshot('pages-window-4-adjusted');
  check('a paragraph is taken and asked to be larger in the window', more > was, `${was}, ${more}: ${says(await takenNow(app))}`);
  await app.switchTo(first);
  await app.view('pages');
  await drawn(app);
  await clickInto(app, await wordAt(app, 'Paragraph1x2'));
  check('and is so in the first window', (await fieldOf(app)) === more, says(await takenNow(app)));
  check('each has a child of its own', children(app) === 2, String(children(app)));
  await app.view('text');
  await app.waitFor('.text-view .section', 10000);
  await app.switchTo(second);
  await remade(app, () => app.keys(['Control', 'z']));
  check('Ctrl+Z in the window takes it back', (await fieldOf(app)) === was, says(await takenNow(app)));
  await remade(app, () => app.keys(['Control', 'Shift', 'z']));
  check('and Ctrl+Shift+Z does it again', (await fieldOf(app)) === more, says(await takenNow(app)));

  // --- to the text and back ---
  const toWord = async (start) => {
    await doubleClickAt(app, await wordAt(app, start));
    await app.switchTo(first);
    return until(`“${start}” in the text`, async () => {
      const is = await selected(app).catch(() => null);
      return is?.words.startsWith(start) ? is : null;
    }, 15000).catch(() => selected(app));
  };
  const chosen = await toWord('Paragraph2x3');
  await app.screenshot('pages-window-5-word-in-the-text');
  check('a double click selects the word in the text of the first window', chosen.words.startsWith('Paragraph2x3') && chosen.writing, JSON.stringify(chosen));
  check('which stays one side', (await side(app)).sides === 1);
  const inText = (start) => app.exec(`const p = [...document.querySelectorAll('.text-view p')].find((p) => p.textContent.includes(arguments[0])); p?.scrollIntoView({ block: 'center' }); return p;`, start);
  await inText('Paragraph0x3');
  await sleep(300);
  await app.rightClick(await inText('Paragraph0x3'));
  await app.clickText('.menu [role="menuitem"]', 'Show on the page');
  await app.switchTo(second);
  const lit = await until('the place to be lit', () => app.exec(`const l = document.querySelector('[data-lit]'); return l && Number(l.closest('[data-page]').dataset.page);`), 5000).catch(() => 0);
  await app.screenshot('pages-window-6-shown-on-page');
  check('Show on the page goes to the pages in the window', lit > 0 && lit === (await row(app)).page, `page ${lit}`);
  await app.switchTo(first);
  check('and the side keeps its text', (await side(app)).mode === 'text');

  await app.go('#/library');
  await app.waitGone('.text-view', 8000);
  await app.switchTo(second);
  const fromLibrary = await toWord('Paragraph1x4');
  check('from the library a double click goes to the text too', fromLibrary.words.startsWith('Paragraph1x4'), JSON.stringify(fromLibrary));

  // --- the side is followed ---
  await app.switchTo(first);
  // What was brought in stands under the document, with its chapters under it.
  await app.openMap('The Sea');
  await app.openMap('The winds');
  // Typeset by itself, it has pages of its own.
  await app.typesetHere();
  await app.switchTo(second);
  now = await until('the element of the side', async () => {
    const r = await row(app);
    return r.name === 'The winds' ? r : null;
  }).catch(() => row(app));
  await drawn(app);
  now = await row(app);
  await app.screenshot('pages-window-7-element');
  check('the side at an element that is typeset by itself is followed', now.name === 'The winds' && now.count > 0 && now.count < read.count, `${now.name}, ${now.count} pages of ${read.count}`);
  await app.switchTo(first);
  await app.go(seaAt);
  await app.switchTo(second);
  await until('the whole document again', async () => (await row(app)).name === 'The Sea');
  await drawn(app);
  await wordAt(app, 'Paragraph2x7');
  await sleep(400);
  await app.switchTo(first);
  const list = await app.execAsync(`return await window.__TAURI_INTERNALS__.invoke('project_list');`);
  await app.go(`#/project/${encodeURIComponent(list.find((p) => p.name === 'The Night').id)}`);
  await app.switchTo(second);
  now = await until('the other document', async () => {
    const r = await row(app);
    return r.name === 'The Night' ? r : null;
  }).catch(() => row(app));
  await drawn(app);
  now = await row(app);
  check('and begins where it was read itself', now.page === 1, `page ${now.page}`);
  await wordAt(app, 'Nightfall1x2');
  await app.screenshot('pages-window-8-document');
  check('another document in the side is followed', now.name === 'The Night', now.name);
  await app.switchTo(first);
  await app.go(seaAt);
  await app.switchTo(second);
  await until('the first document again', async () => (await row(app)).name === 'The Sea');
  await drawn(app);

  // --- put back ---
  await wordAt(app, 'Paragraph2x2');
  await sleep(400);
  const stood = await row(app);
  await app.cmd('POST', '/window/rect', { width: 900, height: 780 });
  await sleep(500);
  const sized = await size(app);
  await gather('second');
  await app.click('[data-pages-window-back]');
  await app.waitForWindows(1, 15000);
  await app.switchTo(first);
  await app.waitFor('.pages-view', 8000);
  await drawn(app);
  await sleep(300);
  now = await row(app);
  await app.screenshot('pages-window-9-put-back');
  check('Return to main window closes it, and the side has its pages', (await side(app)).mode === 'pages');
  check('at the page they stood at', Math.abs(now.page - stood.page) <= 1, `${stood.page}, ${now.page}`);
  check('one child is left', await until('one child', async () => children(app) === 1, 8000).catch(() => false), String(children(app)));
  const after = await settings(app);
  check('its size is kept', after.pagesWindow?.width === sized[0] && after.pagesWindow?.height === sized[1], `${sized} ${JSON.stringify(after.pagesWindow)}`);

  // --- and out again, asked for twice, and closed as any window ---
  await app.click('[data-pages-window]');
  await toSecond();
  check('it opens as large as it was', String(await size(app)) === String(sized), `${sized}, ${await size(app)}`);
  await app.switchTo(first);
  await app.waitFor('.text-view .section', 10000);
  await app.view('pages');
  await drawn(app);
  await wordAt(app, 'Paragraph0x2');
  await sleep(400);
  const asked = await row(app);
  await app.click('[data-pages-window]');
  await sleep(1500);
  check('asked for again, no other is made', (await app.windows()).length === 2);
  await app.switchTo(second);
  now = await row(app);
  check('and it goes to what it was asked for', Math.abs(now.page - asked.page) <= 1, `${asked.page}, ${now.page}`);
  await gather('second');
  await shut(app, 'pages-main');
  await app.waitForWindows(1, 15000);
  await app.switchTo(first);
  await sleep(800);
  check('closed as any window is, it is only gone', (await side(app)).mode === 'text');
  check('and no child keeps pages', await until('no child', async () => children(app) === 0, 8000).catch(() => false), String(children(app)));

  // --- with its own window, what was adjusted just before saved ---
  await app.view('pages');
  await drawn(app);
  await app.click('[data-pages-window]');
  await toSecond();
  await clickInto(app, await wordAt(app, 'Paragraph2x5'));
  const small = await fieldOf(app);
  await remade(app, () => app.panel.more('size'));
  const larger = await fieldOf(app);
  await gather('second');
  await app.switchTo(first);
  await gather('first');
  await app.quit();
  check('the window goes with the one it belongs to, and the application ends', true);
  app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true, panel: true });
  await app.installErrorHook();
  await app.openProject('The Sea');
  await app.view('pages');
  await drawn(app);
  await clickInto(app, await wordAt(app, 'Paragraph2x5'));
  check('what was adjusted in it just before is kept', larger > small && (await fieldOf(app)) === larger, `${small}, ${larger}: ${says(await takenNow(app))}`);
  check('it does not open by itself', (await app.windows()).length === 1);
  await gather('first');

  // --- one for each window ---
  first = await app.currentWindow();
  await app.execAsync(`await window.__TAURI_INTERNALS__.invoke('window_new', { open: arguments[0], list: null });`, seaAt);
  const other = (await app.waitForWindows(2, 15000)).find((h) => h !== first);
  await app.switchTo(other);
  await app.waitFor('.project [data-bar]', 15000);
  await app.view('pages');
  await drawn(app);
  const label = () => app.exec(`return window.__TAURI_INTERNALS__.metadata.currentWindow.label`);
  const of = await label();
  await app.click('[data-pages-window]');
  const third = (await app.waitForWindows(3, 15000)).find((h) => h !== first && h !== other);
  await app.switchTo(third);
  await app.waitFor('[data-pages-window-of]', 15000);
  await drawn(app);
  check('another window has one of its own', (await label()) === `pages-${of}` && of !== 'main', `${of}, ${await label()}`);
  await shut(app, 'main').catch(() => {});
  await app.waitForWindows(2, 15000);
  await sleep(500);
  check('which stays when the first window closes', (await app.windows()).includes(third));
  await app.switchTo(other);
  await shut(app, of);
  const gone = await until('every window to go', async () => !app.appPids().length, 15000).catch(() => false);
  check('and goes with its own', gone);

  check('nothing failed in the first window', !errors.first.length, errors.first.join('\n').slice(0, 600));
  check('nor in that of the pages', !errors.second.length, errors.second.join('\n').slice(0, 600));
} catch (error) {
  console.error(error);
  checks.push({ name: String(error), ok: false });
  await app.screenshot('pages-window-failed').catch(() => {});
  console.log((await app.pageErrors().catch(() => [])).join('\n'));
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
