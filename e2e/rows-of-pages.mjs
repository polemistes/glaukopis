// The row of pages, and what of a text is not in line: each thing once, as a writer does it beside
// the pages. A page added after another and after all of a text, moved by the panel and by the tab
// under it, one that repeats and all that came of it moved and deleted, one that follows the text,
// pages of its own for a chapter, the first page at the left and the spine at the right; and an image
// at the top and the foot of its page, across it, on the page of the text after it, and in line again.
// Screenshots in e2e/output/rows-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, drawn, maps, stamps, thingsOn, until, clickInto } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-rows-'));
writeFileSync(
  join(desk, 'moon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><circle cx="150" cy="100" r="98" fill="#39506b"/></svg>`,
);
const told = (word, count) =>
  Array.from({ length: count }, (_, p) => `${word}${p} begins, ${'and the owl looks out over the sleeping city until the day is ending. '.repeat(3 + (p % 3))}`).join('\n\n');
writeFileSync(
  join(desk, 'winter.md'),
  `---\ntitle: Winter\n---\n\n# The Night\n\n${told('Night', 24)}\n\n![](moon.svg)\n\n${told('Dark', 24)}\n\n# Letters\n\n${told('Letter', 24)}\n`,
);

const laid = (app) => app.exec(`return window.__glaukopisPages.laid()`);
const names = async (app) => (await laid(app)).map((one) => one?.design ?? '-');
/** Does something, and waits until the pages are others: as they look, or as they are told, since two empty ones look the same. */
const remade = async (app, does) => {
  const now = async () => (await stamps(app)) + JSON.stringify(await laid(app));
  const was = await now();
  await does();
  await until('the pages to be made anew', async () => (await now()) !== was, 20000);
  await drawn(app);
  await sleep(250);
};
/** Takes a page by the tab under it. */
const take = async (app, n) => {
  await app.exec(`document.querySelector('.pages-view .scroller').scrollTop = 0`);
  // The tabs that were drawn before go a moment after.
  await sleep(300);
  await app.execAsync(`const s = document.querySelector('.pages-view .scroller'); for (let i = 0; i < 80 && !document.querySelector('[data-page-tab="' + arguments[0] + '"]'); i++) { s.scrollTop += 500; await new Promise((r) => setTimeout(r, 60)); }`, n);
  await app.exec(`document.querySelector('[data-page-tab="' + arguments[0] + '"]').scrollIntoView({ block: 'center' })`, n);
  await sleep(200);
  await app.click(`[data-page-tab="${n}"]`);
  await sleep(300);
};
const does = async (app, id) => {
  await remade(app, () => app.panel.do(id));
  await drawn(app);
};
/** Chooses in a row of its own of the panel. */
const choose = async (app, row, value) => {
  await app.waitFor(app.panel.within(`${row} select`));
  await remade(app, () =>
    app.exec(
      `const s = document.querySelector(arguments[0]); s.value = arguments[1]; s.dispatchEvent(new Event('change', { bubbles: true }));`,
      app.panel.within(`${row} select`), value,
    ),
  );
};
const rowNow = (app, row) =>
  app.exec(`const s = document.querySelector(arguments[0]); return s ? { value: s.value, off: s.disabled, options: [...s.options].map((o) => [o.value, o.disabled]) } : null`, app.panel.within(`${row} select`));
const undo = async (app) => {
  await remade(app, () => app.exec(`document.querySelector('.pages-view .scroller').focus()`).then(() => app.keys(['Control', 'z'])));
  await drawn(app);
};

const app = await App.launch({ width: 1440, height: 900, panel: true });
try {
  await app.installErrorHook();
  await broughtIn(app, 'Winter', join(desk, 'winter.md'));
  const first = await names(app);
  check('there are pages enough, all of one that repeats', first.length > 4 && new Set(first).size === 1, first.join(' '));

  // ---- added ----
  await take(app, 2);
  let now = await laid(app);
  check('the pages that the program added are told of so', !now[0].added && now[1].added && now[1].repeats === 'one', JSON.stringify(now.slice(0, 2)));
  const tab = (n) => app.exec(`const t = document.querySelector('[data-page-tab="' + arguments[0] + '"]'); return t ? { added: !!t.querySelector('.added'), grip: !!t.querySelector('[data-grip]'), repeats: !!t.querySelector('[data-repeats]') } : null`, n);
  check('and seen so under them', (await tab(2))?.added && !(await tab(2)).grip, JSON.stringify(await tab(2)));
  await app.click(app.panel.action('add'));
  await app.waitFor('.menu [role^="menuitem"]');
  const asked = await app.exec(`return [...document.querySelectorAll('.menu [role^="menuitem"]')].map((e) => e.textContent.trim())`);
  check('it is asked where a page is added', asked.length === 2 && asked[0] === 'After this page' && asked[1] === 'After “Winter”', asked.join(' | '));
  await remade(app, () => app.clickText('.menu [role^="menuitem"]', 'After this page'));
  now = await laid(app);
  check('a page is added after this one', now.length === first.length + 1 && now[2].own && now[2].once, JSON.stringify(now[2]));
  check('and is taken', (await app.panel.read())?.is === 'page');
  const own = now[2].design;
  await app.screenshot('rows-added.png');
  // From a page after it, on which the text goes on as far as it is long.
  await take(app, 4);
  await app.click(app.panel.action('add'));
  await remade(app, () => app.clickText('.menu [role^="menuitem"]', 'After “Winter”'));
  now = await laid(app);
  const last = now.at(-1).design;
  check('a page is added after all of the text', now.at(-1).own && last !== own, last);

  // ---- moved ----
  await take(app, 3);
  check('a page of one’s own has its grip', (await tab(3))?.grip);
  await does(app, 'later');
  check('it is moved past all the pages of the text after it, which hang together', (await names(app)).at(-2) === own, (await names(app)).join(' '));
  await does(app, 'later');
  check('and past the one after that', (await names(app)).at(-1) === own, (await names(app)).join(' '));
  await does(app, 'earlier');
  check('and back before the one before it', (await names(app)).at(-2) === own, (await names(app)).join(' '));
  await undo(app);
  await undo(app);
  await undo(app);
  check('each is one step of undo', (await names(app))[2] === own);
  // By its tab, to before the first page: the line shows where.
  await take(app, 3);
  await app.exec(`document.querySelector('[data-page-tab="3"]').scrollIntoView({ block: 'center' })`);
  await sleep(300);
  const at = (css) => app.exec(`const e = document.querySelector(arguments[0]); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2), top: Math.round(b.top) }`, css);
  const from = await at('[data-page-tab="3"]');
  const to = await at('[data-page="2"]');
  let line = null;
  await remade(app, async () => {
    await app.cmd('POST', '/actions', {
      actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [
        { type: 'pointerMove', origin: 'viewport', x: from.x, y: from.y },
        { type: 'pointerDown', button: 0 },
        { type: 'pointerMove', origin: 'viewport', x: from.x - 12, y: from.y - 12, duration: 60 },
        { type: 'pointerMove', origin: 'viewport', x: to.x, y: Math.max(to.top - 6, 150), duration: 200 },
        { type: 'pause', duration: 500 },
      ] }],
    });
    line = await app.exec(`return document.querySelector('[data-page-line]')?.dataset.pageLine ?? null`);
    await app.screenshot('rows-moving.png');
    await app.cmd('POST', '/actions', { actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pointerUp', button: 0 }] }] });
    await app.cmd('DELETE', '/actions');
  });
  const dropped = (await names(app)).indexOf(own) + 1;
  check('a page is dragged by its tab to where the line is', line !== null && dropped < 3 && dropped === Number(line), `line ${line}, now ${dropped}`);
  await undo(app);

  // ---- a box has pages added ----
  await take(app, 3);
  check('whether a page repeats is not said at the page', !(await app.exists(app.panel.within('[data-add-pages]'))));
  const hook = (call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
  const letters_ = (await thingsOn(app)).find((thing) => thing.words.startsWith('Letters')).place.element;
  await remade(app, () => hook('onlyInBoxes([arguments[0]])', letters_));
  let run;
  await remade(app, async () => (run = await hook('draw(3, arguments[0])', { carries: { element: letters_ }, inner: 0, top: 0, width: 220, height: 260 })));
  const once = await names(app);
  await take(app, 3);
  await app.panel.layer(run);
  await app.waitFor(app.panel.within('[data-add-pages] select'));
  check('a box that is new has none added', (await rowNow(app, '[data-add-pages]')).value === 'not', JSON.stringify(await rowNow(app, '[data-add-pages]')));
  check('and says that it is full', await app.exists(`[data-go-on="${run}"]`));
  await choose(app, '[data-add-pages]', 'one');
  now = await laid(app);
  const come = now.filter((one) => one.design === now[2].design).length;
  check('pages are added for its text, as many as that needs', come > 1 && now[2].repeats === 'one' && !now[2].added && now[3].added && !(await app.exists(`[data-go-on="${run}"]`)), (await names(app)).join(' '));
  await app.screenshot('rows-add-pages.png');
  await until('the box to say so', async () => (await rowNow(app, '[data-add-pages]'))?.value === 'one');
  await choose(app, '[data-add-pages]', 'not');
  check('and no longer', JSON.stringify(await names(app)) === JSON.stringify(once), (await names(app)).join(' '));
  for (let i = 0; i < 4; i++) await undo(app);

  // ---- follows the text ----
  await take(app, 3);
  check('a page is always this page from the start', (await rowNow(app, '[data-page-follows]'))?.value === 'page');
  await choose(app, '[data-page-follows]', 'text');
  now = await laid(app);
  check('it follows the text, where it stood, with its own design', !!now[2].follows && now[2].design === own, JSON.stringify(now[2]));
  await does(app, 'later');
  check('and is moved after the next page with text', (await laid(app))[3].design === own && !!(await laid(app))[3].follows, (await names(app)).join(' '));
  await take(app, 4);
  await choose(app, '[data-page-follows]', 'page');
  now = await laid(app);
  check('it is always this page again, where it stands', now[3].design === own && !now[3].follows, JSON.stringify(now[3]));
  await does(app, 'delete');
  check('it is deleted', !(await names(app)).includes(own));

  // ---- pages of its own ----
  const letters = (await thingsOn(app)).find((thing) => thing.words.startsWith('Letters'));
  await take(app, letters.page);
  check('the chapter whose name is on the page can have pages of its own', await app.exists(app.panel.within(`[data-own-pages="${letters.place.element}"]`)));
  const chapter = app.panel.within('[data-own-pages] input');
  await remade(app, () => app.click(chapter));
  now = await laid(app);
  check('the first of them is taken, with the same under Pages of its own', (await app.exec(`return document.querySelector(arguments[0]).checked`, chapter)));
  check('it has a first page and one that repeats', now.some((one) => /^design-.*-2$/.test(one?.design ?? '')) || now.filter((one) => /^design-/.test(one?.design ?? '')).length === 1, (await names(app)).join(' '));
  await app.screenshot('rows-chapter.png');
  await remade(app, () => app.click(chapter));
  check('and has those of the others again', !(await names(app)).some((name) => name.startsWith('design-')), (await names(app)).join(' '));

  // ---- the last page that repeats, with a page after it, is moved whole ----
  await take(app, 1);
  check('the page that repeats has its grip, now that there is another in the row', (await tab(1))?.grip && (await tab(1)).repeats, JSON.stringify(await tab(1)));
  await does(app, 'later');
  check('it is moved with all that came of it', (await names(app))[0] === last, (await names(app)).join(' '));
  await undo(app);

  // ---- the first page and the spine ----
  await app.exec(`document.querySelector('.pages-view .scroller').scrollTop = 0`);
  await app.panel.find('spine');
  await app.panel.found('setting boundRight');
  // The pages look as they did, each at the other side of the spine.
  const sides = async () => (await maps(app, [1, 2])).map((map) => (map.left ? 'left' : 'right')).join(' ');
  check('the first page stands at the right', (await sides()) === 'right left', await sides());
  await app.panel.choose('boundRight', 'right');
  await until('the pages at the other side', async () => (await sides()) !== 'right left');
  check('bound at the right it stands at the left', (await sides()) === 'left right', await sides());
  await app.screenshot('rows-sides.png');
  await app.exec(`document.querySelector('.pages-view .scroller').focus()`);
  await app.keys(['Control', 'z']);
  await until('the pages as they were', async () => (await sides()) === 'right left');

  // ---- an image of the text ----
  await take(app, 1);
  const moon = (await thingsOn(app)).find((thing) => thing.kind === 'picture');
  const image = await app.execAsync(`const map = await window.__glaukopisPages.map(arguments[0]); const box = map.boxes.find((b) => b.things.some((t) => t.kind === 'picture')); const t = box.things.find((t) => t.kind === 'picture'); return { x: t.x, y: t.y, width: t.width, height: t.height }`, moon.page);
  const press = async (n) => {
    await take(app, n);
    const point = await app.exec(`const p = document.querySelector('[data-page="' + arguments[0] + '"]'); const [w] = window.__glaukopisPages.sizes()[arguments[0] - 1]; const scale = p.getBoundingClientRect().width / w; p.scrollIntoView({ block: 'center' }); const b = p.getBoundingClientRect(); return { x: Math.round(b.left + arguments[1] * scale), y: Math.round(b.top + arguments[2] * scale) }`, n, image.x + image.width / 2, image.y + image.height / 2);
    await clickInto(app, point);
  };
  await press(moon.page);
  check('an image is in line from the start', (await rowNow(app, '[data-position]'))?.value === 'line', JSON.stringify(await rowNow(app, '[data-position]')));
  const placed = async () => {
    const all = await maps(app);
    const map = all.find((one) => one.boxes.some((box) => box.carries === 'figure'));
    const box = map?.boxes.find((one) => one.carries === 'figure');
    return box ? { page: map.number, box, map } : null;
  };
  await choose(app, '[data-position]', 'top');
  let where = await placed();
  check('it stands at the top of the text of its page', where?.page === moon.page && Math.abs(where.box.y - where.map.margins.top) < 1, JSON.stringify(where && [where.page, where.box.y]));
  await app.screenshot('rows-image-top.png');
  await choose(app, '[data-position]', 'foot');
  where = await placed();
  const [, height] = (await app.exec(`return window.__glaukopisPages.sizes()`))[0];
  check('and at its foot', Math.abs(where.box.y + where.box.height - (height - where.map.margins.foot)) < 1, JSON.stringify(where.box));
  check('its text can be the one after it', (await rowNow(app, '[data-position-page]'))?.options.every(([, off]) => !off), JSON.stringify(await rowNow(app, '[data-position-page]')));
  // That is on the same page here, so that nothing on it moves.
  await app.exec(`const s = document.querySelector(arguments[0]); s.value = 'after'; s.dispatchEvent(new Event('change', { bubbles: true }));`, app.panel.within('[data-position-page] select'));
  await sleep(1500);
  check('it goes with the text after it', (await rowNow(app, '[data-position-page]'))?.value === 'after' && !!(await placed()));
  await choose(app, '[data-position]', 'line');
  check('and stands in line again', !(await placed()), JSON.stringify(await rowNow(app, '[data-position]')));
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('rows-failed.png').catch(() => {});
} finally {
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
