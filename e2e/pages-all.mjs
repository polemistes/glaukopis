// All pages of a document, small (typesetting anew, step 20; sketches 17, 24, 24a
// and 24b): chosen in the menu of the zoom and by its key, left by Escape and by
// a page pressed, which is then read where it was; pages laid by hand from the
// menu of a page, added after and before, their boxes copied, given elements,
// moved by a drag (and by the hook of the drag), taken away; the pages in
// groups, *Laid by hand* and *Not placed yet* with what stands there; a page
// found by its number and by words of its text; *Look at these* where a box
// has more than room; and a document of some hundred pages, which stays quick,
// with only what is in view drawn.
// Screenshots in e2e/output/all-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, drawn, remade, thingsOn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-all-'));
const told = (word, count) =>
  Array.from(
    { length: count },
    (_, p) => `${word}${p} begins, ${'and the dogs run over the ice while the long night goes on and on. '.repeat(4 + (p % 3))}`,
  ).join('\n\n');
const names = ['The aurora', 'The dogs let loose', 'The bear', 'The song of the bugs', 'At table', 'The long night', 'The Fram in the ice', 'Snow-shoes', 'From the log'];
writeFileSync(
  join(desk, 'north.md'),
  `---\ntitle: The North\n---\n\n${names.map((name, i) => `# ${name}\n\n${told(`Word${i}x`, 8)}\n`).join('\n')}${'\nIcebergwords stand here at the end.\n'}`,
);
let book = '---\ntitle: A long book\n---\n\n';
for (let c = 1; c <= 32; c++) book += `# Chapter ${c}\n\n${told(`Long${c}x`, 60)}\n\n`;
writeFileSync(join(desk, 'long.md'), book);

/** What the scripts read of all pages. */
const all = (app) =>
  app.exec(`
    const view = document.querySelector('[data-all-pages]');
    if (!view) return null;
    return {
      drawn: view.querySelectorAll('[data-all-page]').length,
      groups: window.__glaukopisAllPages.groups(),
      marked: window.__glaukopisAllPages.marked(),
      headings: [...view.querySelectorAll('[data-all-heading]')].map((h) => h.textContent.replace(/\\s+/g, ' ').trim()),
      listed: [...view.querySelectorAll('[data-all-group]')].map((e) => e.textContent.replace(/\\s+/g, ' ').trim()),
      zoom: document.querySelector('[data-pages-zoom]')?.textContent.trim(),
    };`);
const laid = (app) => app.exec(`return window.__glaukopisPages.laid()`);
const count = (app) => app.exec(`return window.__glaukopisPages.stamps().length`);
const design = (app, changes) => remade(app, () => app.exec(`window.__glaukopisPages.design(arguments[0])`, changes));

/** The pages shown small, from the menu of the zoom. */
async function open(app) {
  await app.click('[data-pages-zoom]');
  await app.clickText('.menu [role^="menuitem"]', 'All pages');
  await app.waitFor('[data-all-pages]', 5000);
  await allDrawn(app);
}
/** Waits until the small pages in view are drawn. */
const allDrawn = (app) =>
  until('the small pages in view to be drawn', () =>
    app.exec(`
      const s = document.querySelector('[data-all-scroller]'); if (!s) return false;
      const box = s.getBoundingClientRect();
      const seen = [...s.querySelectorAll('[data-all-page]')].filter((p) => { const b = p.getBoundingClientRect(); return b.bottom > box.top + 4 && b.top < box.bottom - 4; });
      return seen.length > 0 && seen.every((p) => p.querySelector('canvas[data-drawn]'));`), 60000);
/** Brings a small page into view, and says where its middle is. */
const pageAt = (app, n) =>
  app.exec(
    `const p = document.querySelector('[data-all-page="' + arguments[0] + '"]');
     if (!p) { const s = document.querySelector('[data-all-scroller]'); return null; }
     p.scrollIntoView({ block: 'center' });
     const b = p.getBoundingClientRect();
     return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2), width: b.width, height: b.height };`,
    n,
  );
/** Chooses an entry of the menu of a page, by its three dots. */
async function fromMenu(app, n, item) {
  const at = await pageAt(app, n);
  await app.hover(`[data-all-page="${n}"]`);
  await sleep(150);
  await app.click(`[data-all-menu="${n}"]`);
  await app.clickText('.menu [role^="menuitem"]', item);
  return at;
}
/** Does something to the pages, and waits until they are made with it and the small ones in view are drawn. */
const laidAnew = async (app, does) => {
  await remade(app, does);
  await sleep(300);
  await allDrawn(app);
};

const app = await App.launch({ width: 1440, height: 900 });
try {
  await app.installErrorHook();
  await broughtIn(app, 'The North', join(desk, 'north.md'));
  const things = await thingsOn(app);
  const id = (name) => things.find((thing) => thing.words.startsWith(name))?.place.element;
  const ids = Object.fromEntries(names.map((name) => [name, id(name)]));
  check('each text is an element of its own', Object.values(ids).every(Boolean), JSON.stringify(ids).slice(0, 200));
  const pagesAtFirst = await count(app);

  // ---- shown, and left ----
  await open(app);
  let now = await all(app);
  check('all pages are shown, chosen where the zoom is chosen, which says so', now?.zoom === 'All pages' && now.drawn === pagesAtFirst, JSON.stringify(now));
  check('with nothing laid by hand, they are one group with no heading', now.groups.length === 1 && now.groups[0].kind === 'none' && !now.headings.length);
  await app.screenshot('all-first.png');
  await app.press('Escape');
  await app.waitGone('[data-all-pages]', 3000);
  check('Escape reads the pages again', !(await app.exists('[data-all-pages]')));
  await app.exec(`document.querySelector('.pages-view .scroller').focus()`);
  await app.keys(['Control', 'Shift', 'a']);
  await app.waitFor('[data-all-pages]', 3000).catch(() => {});
  check('its key shows them too', await app.exists('[data-all-pages]'));
  await allDrawn(app);

  // ---- pages laid by hand, from the menu of a page ----
  // The text goes on from the first page, so it is asked where: after this page, or after all of the text.
  await laidAnew(app, () => fromMenu(app, 1, 'After this page'));
  let ofPages = await laid(app);
  check('a page is added after the first, empty, with a design of its own', (await count(app)) === pagesAtFirst + 1 && ofPages[1]?.own && ofPages[1]?.once, JSON.stringify(ofPages.slice(0, 3)));
  check('and is the page gone to', (await all(app)).marked === 2);
  await laidAnew(app, () => fromMenu(app, 2, 'Add page before'));
  ofPages = await laid(app);
  const [second, third] = [ofPages[1].design, ofPages[2].design];
  check('a page is added before another', (await count(app)) === pagesAtFirst + 2 && ofPages[1].own && ofPages[2].own && second !== third, `${second} ${third}`);
  // Elements given to boxes on them, as the design says them.
  const box = (element, inner, width) => ({ carries: { element }, inner, width, top: 0, foot: 0, style: { size: 9, lineSpacing: 12 } });
  await design(app, {
    [`pages/${second}/boxes/a`]: box(ids['The aurora'], 0, 200),
    [`pages/${second}/boxes/b`]: box(ids['The bear'], 220, 200),
    [`pages/${third}/boxes/c`]: box(ids['The dogs let loose'], 0, 420),
  });
  await allDrawn(app);
  // The boxes of the second copied by its own menu, at the pointer.
  await laidAnew(app, async () => {
    await pageAt(app, 2);
    await app.rightClick(`[data-all-page="2"] button`);
    await app.clickText('.menu [role^="menuitem"]', 'Duplicate');
  });
  ofPages = await laid(app);
  const copied = ofPages[2].design;
  const said = await app.exec(`return window.__glaukopisPages.map(3)`).catch(() => null);
  const copiedBoxes = await app.execAsync(`const map = await window.__glaukopisPages.map(3); return map.boxes.map((b) => b.name + ' ' + b.carries)`);
  check('its boxes are copied to a new page after it, empty', ofPages[2].own && copied !== second && copiedBoxes.some((b) => b.startsWith('a ')) && copiedBoxes.some((b) => b.startsWith('b ')), copiedBoxes.join(', '));
  void said;
  await design(app, {
    [`pages/${copied}/boxes/a`]: box(ids['The song of the bugs'], 0, 200),
    [`pages/${copied}/boxes/b`]: box(ids['At table'], 220, 200),
  });
  await allDrawn(app);
  now = await all(app);
  const kinds = now.groups.map((g) => `${g.kind}:${g.pages[0]}-${g.pages.at(-1)}`);
  check('the pages laid by hand are a group, and those after them another', kinds.join() === `none:1-1,laid:2-4,rest:5-${await count(app)}`, kinds.join());
  const rest = now.groups.find((g) => g.kind === 'rest');
  check('what is not placed yet says what stands there', rest && ['The long night', 'The Fram in the ice', 'Snow-shoes', 'From the log'].every((n) => rest.beside.includes(n)) && !rest.beside.includes('The aurora'), rest?.beside);
  check('the headings and the list say them', now.headings.some((h) => h.startsWith('Laid by hand') && h.includes('pages 2 to 4')) && now.listed.some((l) => l.startsWith('Not placed yet')), `${now.headings.join(' | ')} || ${now.listed.join(' | ')}`);
  await app.exec(`document.querySelector('[data-all-scroller]').scrollTop = 0`);
  await allDrawn(app);
  await app.screenshot('all-laid.png');

  // ---- moved ----
  const before = (await laid(app)).map((l) => l?.design);
  const single = await app.exec(`return !document.querySelector('[data-all-page] ~ [data-all-page]') || null`);
  void single;
  // Page 4 is dragged to stand before page 2, by the pointer; the line shows where.
  const from = await pageAt(app, 4);
  const to = await pageAt(app, 2);
  let line = null;
  await laidAnew(app, async () => {
    await app.cmd('POST', '/actions', {
      actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [
        { type: 'pointerMove', origin: 'viewport', x: from.x, y: from.y },
        { type: 'pointerDown', button: 0 },
        { type: 'pause', duration: 60 },
        { type: 'pointerMove', origin: 'viewport', x: from.x - 20, y: from.y, duration: 60 },
        { type: 'pointerMove', origin: 'viewport', x: Math.round(to.x - to.width / 2 + 4), y: to.y, duration: 200 },
      ] }],
    });
    line = await app.exec(`return document.querySelector('[data-all-line]')?.dataset.allLine ?? null`);
    await app.screenshot('all-moving.png');
    await app.cmd('POST', '/actions', { actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pointerUp', button: 0 }] }] });
    await app.cmd('DELETE', '/actions');
  });
  const after = (await laid(app)).map((l) => l?.design);
  check('a page is dragged, the line showing where it will stand', line === '2', `line before ${line}`);
  const moved = before[3];
  check('and stands there when it is let go', after[1] === moved && after.indexOf(moved) === 1, `${before.slice(0, 5)} -> ${after.slice(0, 5)}`);
  // Two that face each other, where both are laid by hand, go together: by the hook of the drag.
  const pair = await app.exec(`return [...document.querySelectorAll('[data-all-page]')].some((p) => p.classList.contains('left'))`);
  if (pair) {
    const was = (await laid(app)).map((l) => l?.design);
    await laidAnew(app, () => app.execAsync(`return await window.__glaukopisAllPages.move(2, 5)`));
    const is = (await laid(app)).map((l) => l?.design);
    check('two that face each other are moved together', is[2] === was[1] && is[3] === was[2], `${was.slice(0, 5)} -> ${is.slice(0, 5)}`);
  }
  // Escape lets go of a page that is dragged, unmoved.
  const still = (await laid(app)).map((l) => l?.design).join();
  const held = await pageAt(app, 4);
  await app.cmd('POST', '/actions', {
    actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [
      { type: 'pointerMove', origin: 'viewport', x: held.x, y: held.y },
      { type: 'pointerDown', button: 0 },
      { type: 'pointerMove', origin: 'viewport', x: held.x - 120, y: held.y, duration: 120 },
    ] }],
  });
  await app.press('Escape');
  await app.cmd('POST', '/actions', { actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pointerUp', button: 0 }] }] });
  await app.cmd('DELETE', '/actions');
  await sleep(1200);
  check('Escape lets go of a page that is dragged, and it stays', (await laid(app)).map((l) => l?.design).join() === still && (await app.exists('[data-all-pages]')));

  // ---- taken away ----
  const away = (await laid(app))[2].design;
  const boxedThere = await app.execAsync(`const map = await window.__glaukopisPages.map(3); return map.boxes.flatMap((b) => b.things.length ? [b.name] : [])`);
  /** The pages where the words of the element that stood there are. */
  const dogsOn = async () =>
    app.execAsync(`const on = []; for (let n = 1; n <= arguments[0]; n++) if ((await window.__glaukopisPages.word(n, 'Word1x0')).length) on.push(n); return on;`, await count(app));
  const dogsBefore = await dogsOn();
  await laidAnew(app, () => fromMenu(app, 3, 'Delete'));
  const left = (await laid(app)).map((l) => l?.design);
  const restNow = (await all(app)).groups.find((g) => g.kind === 'rest')?.beside ?? '';
  const dogsAfter = await dogsOn();
  check('a page is taken away with its boxes', !left.includes(away) && boxedThere.length > 0, `${away} ${boxedThere}`);
  check('and what they had is not printed, nor among what is not placed yet', dogsBefore.length > 0 && !dogsAfter.length && restNow && !restNow.includes('The dogs let loose'), `${dogsBefore} | ${dogsAfter} | ${restNow}`);
  const offered = await app.exec(`return window.__glaukopisAllPages.menu(arguments[0])`, (await count(app)));
  check('a page made as all the rest are cannot be deleted', offered.length && !offered.includes('Delete'), offered.join(', '));

  // ---- found ----
  await app.type('[data-all-find]', '3');
  await app.press('Enter');
  await sleep(400);
  check('a page is found by its number', (await all(app)).marked === 3);
  await app.exec(`const f = document.querySelector('[data-all-find]'); f.value = ''; f.dispatchEvent(new Event('input', { bubbles: true }))`);
  await app.type('[data-all-find]', 'Icebergwords');
  await app.press('Enter');
  const last = await count(app);
  const where = await until('the words found', async () => {
    const marked = (await all(app)).marked;
    return marked !== 3 ? marked : null;
  }, 8000).catch(() => null);
  const onPage = await app.execAsync(`for (let n = 1; n <= arguments[0]; n++) { const [at] = await window.__glaukopisPages.word(n, 'Icebergwords'); if (at) return n; } return null;`, last);
  check('a page is found by words of its text', where !== null && where === onPage, `${where} ${onPage}`);
  await allDrawn(app);
  await app.screenshot('all-found.png');

  // ---- what is to be looked at ----
  await design(app, { [`pages/${(await laid(app))[1].design}/boxes/small`]: { carries: { element: ids['From the log'] }, inner: 0, width: 120, top: 400, height: 40, style: { size: 9, lineSpacing: 12 } } });
  await allDrawn(app);
  await app.click('[data-all-showing="look"]');
  await sleep(300);
  now = await all(app);
  const looked = now.groups.flatMap((g) => g.pages);
  check('To check shows only the pages where something has no room', looked.length >= 1 && looked.includes(2) && now.drawn === looked.length, `${looked} ${now.drawn}`);
  check('with the sign at them', await app.exists('[data-all-look]'));
  await app.screenshot('all-look.png');
  await app.click('[data-all-showing="adjusted"]');
  await sleep(200);
  check('Adjusted by hand says where there is none', await app.exists('[data-all-none]'));
  await app.click('[data-all-showing="all"]');
  await sleep(300);

  // ---- Design… goes to the page, taken ----
  await app.exec(`document.querySelector('[data-all-find]').blur()`);
  await fromMenu(app, 2, 'Design…');
  await app.waitGone('[data-all-pages]', 3000).catch(() => {});
  const taken = await until('the page taken', () => app.exec(`return document.querySelector('${app.panel.at}')?.dataset.panelOf ?? null`), 5000).catch(() => null);
  check('Design… goes to the page and takes it', !(await app.exists('[data-all-pages]')) && taken === 'page', String(taken));
  await app.screenshot('all-design.png');
  await app.press('Escape');
  await sleep(300);
  await open(app);

  // ---- a page pressed ----
  const pressed = (await count(app)) - 1;
  const target = await pageAt(app, pressed);
  await app.cmd('POST', '/actions', { actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [
    { type: 'pointerMove', origin: 'viewport', x: target.x, y: target.y },
    { type: 'pointerDown', button: 0 },
    { type: 'pointerUp', button: 0 },
  ] }] });
  await app.cmd('DELETE', '/actions');
  await app.waitGone('[data-all-pages]', 3000).catch(() => {});
  await drawn(app);
  const read = await app.exec(`return Number(document.querySelector('[data-pages-go]').dataset.pageNow)`);
  check('a page pressed is read where it is', !(await app.exists('[data-all-pages]')) && read === pressed, `${read} ${pressed}`);
  await app.screenshot('all-back.png');

  // ---- a long book ----
  await broughtIn(app, 'A long book', join(desk, 'long.md'));
  const long = await count(app);
  const began = Date.now();
  await open(app);
  const opened = Date.now() - began;
  now = await all(app);
  check('a long book is shown small at once', long >= 150 && opened < 8000, `${long} pages in ${opened} ms`);
  check('and only what is in view and near it is there', now.drawn < long / 2, `${now.drawn} of ${long}`);
  await app.screenshot('all-long.png');
  // Each chapter on pages of its own: the pages are in a group for each.
  await app.press('Escape');
  await design(app, { 'pages/opening': { top: 120 }, 'uses/level-2': { page: 'opening' } });
  await open(app);
  now = await all(app);
  const chapters = now.groups.filter((g) => g.kind === 'element');
  check('the pages of each element that has pages of its own are a group, by its name', chapters.length === 32 && chapters[0].name === 'Chapter 1' && now.listed[1]?.startsWith('Chapter 2'), `${chapters.length} ${now.listed.slice(0, 3).join(' | ')}`);
  await app.exec(`window.__glaukopisAllPages.adjusted(arguments[0])`, [5, 9]);
  await sleep(300);
  check('a dot is under a page that was adjusted by hand', (await app.count('[data-all-adjusted]')) === 2);
  await app.screenshot('all-chapters.png');
  await app.click('[data-all-showing="adjusted"]');
  await sleep(300);
  now = await all(app);
  check('Adjusted by hand shows only those', now.groups.flatMap((g) => g.pages).join() === '5,9', JSON.stringify(now.groups.map((g) => g.pages)));
  await app.screenshot('all-adjusted.png');
  await app.click('[data-all-showing="all"]');
  await sleep(300);
  const longAt = await count(app);
  const scrolled = Date.now();
  await app.exec(`const s = document.querySelector('[data-all-scroller]'); s.scrollTop = s.scrollHeight`);
  await sleep(100);
  await allDrawn(app);
  const atEnd = await app.exec(`return [...document.querySelectorAll('[data-all-page]')].map((p) => Number(p.dataset.allPage))`);
  check('its last pages are drawn when it is scrolled there', atEnd.includes(longAt), `${Date.now() - scrolled} ms, ${atEnd.length} there`);
  await app.screenshot('all-long-end.png');
  const markedBefore = (await all(app)).marked;
  await app.type('[data-all-find]', 'Long25x30');
  await app.press('Enter');
  const longFound = await until('the words found in the long book', async () => {
    const marked = (await all(app)).marked;
    return marked !== markedBefore ? marked : null;
  }, 8000).catch(() => null);
  const longOn = await app.execAsync(`for (let n = arguments[0]; n >= 1; n--) { const [at] = await window.__glaukopisPages.word(n, 'Long25x30'); if (at) return n; } return null;`, longAt);
  check('words are found in it', longFound !== null && longFound === longOn && longFound > longAt / 2, `${longFound} ${longOn}`);
  await allDrawn(app);
  await app.screenshot('all-long-found.png');
  const errors = await app.pageErrors();
  check('nothing went wrong in the page', !errors.length, JSON.stringify(errors).slice(0, 400));
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('all-failed.png').catch(() => {});
} finally {
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
