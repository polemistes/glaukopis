// Every page can be deleted, also the last. In a new project the box of the text is deleted, and its page
// stays and repeats no more; the page is deleted, and there is none: nothing is waited for, a page can be
// added, and nothing else be drawn. Undone, it is there again; and one that was added goes as well. Of a
// long text all pages go with the one that repeats; or, where the box of the text is deleted from all of
// them, one is left, which goes too. Screenshots in e2e/output/no-pages-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, click, drawn, letGo, maps, takenNow, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-none-'));
const told = Array.from({ length: 40 }, (_, p) => `Night${p} begins, ${'and the owl looks out over the sleeping city until the day is ending. '.repeat(4)}`).join('\n\n');
writeFileSync(join(desk, 'winter.md'), `---\ntitle: Winter\n---\n\n${told}\n`);

const laid = (app) => app.exec(`return window.__glaukopisPages.laid()`);
const count = async (app) => (await laid(app)).length;
const comes = (app, n) => until(`${n} pages`, async () => (await count(app)) === n, 20000);
const toTop = (app) => app.exec(`document.querySelector('.pages-view .scroller').scrollTop = 0`);
/** A point of the first page, in points of it. */
const at = (app, x, y) =>
  app.exec(
    `const r = document.querySelector('.pages-view .page').getBoundingClientRect(); const [w] = window.__glaukopisPages.sizes()[0]; return { x: r.x + (arguments[0] * r.width) / w, y: r.y + (arguments[1] * r.width) / w };`,
    x, y,
  );
const press = async (app, key) => {
  await app.exec(`document.querySelector('.pages-view .scroller').focus()`);
  await app.keys(key);
};
const takePage = async (app) => {
  await letGo(app);
  await toTop(app);
  await sleep(200);
  await click(app, await at(app, 15, 60));
  await until('the page to be taken', async () => (await takenNow(app))?.is === 'page');
};
const takeText = async (app) => {
  await letGo(app);
  await toTop(app);
  await sleep(200);
  await click(app, await at(app, 200, 300));
  await until('the box to be taken', async () => (await takenNow(app))?.is === 'box');
};
const DELETE = '\uE017';
const seen = (app) =>
  app.exec(`return { waits: !!document.querySelector('[data-pages-coming]'), signs: document.querySelectorAll('[data-repeats]').length, add: document.querySelector('[data-pages-add]').disabled }`);

const app = await App.launch({ width: 1440, height: 900, panel: true });
try {
  await app.installErrorHook();
  await app.home();
  await app.beginProject();
  await app.type('dialog input', 'The night');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('pages');
  await sleep(500);
  await drawn(app);
  check('a new project has one page, which repeats', (await count(app)) === 1 && (await laid(app))[0].repeats === 'one', JSON.stringify(await laid(app)));

  await takeText(app);
  await press(app, DELETE);
  await until('the box to go', async () => !(await maps(app))[0].boxes.some((box) => box.name === 'text'));
  let now = await laid(app);
  check('its box deleted, the page is there and repeats no more', now.length === 1 && !now[0].repeats && (await seen(app)).signs === 0, JSON.stringify(now));
  await app.screenshot('no-pages-bare.png');
  await takePage(app);
  await press(app, DELETE);
  await comes(app, 0);
  await sleep(400);
  now = await seen(app);
  check('the page deleted, there is none, and nothing is waited for', !now.waits, JSON.stringify(now));
  check('something can be added still', !now.add);
  await app.screenshot('no-pages-none.png');
  await app.click('[data-pages-add]');
  await sleep(300);
  const menu = await app.exec(`return [...document.querySelectorAll('[role^="menuitem"]')].map((one) => [one.textContent.trim(), one.getAttribute('aria-disabled') === 'true' || one.disabled])`);
  check('that is a page, and nothing that is drawn on one', !menu.at(-1)[1] && menu.slice(0, -1).every(([, off]) => off), JSON.stringify(menu));
  await app.screenshot('no-pages-add.png');
  await app.clickText('[role^="menuitem"]', menu.at(-1)[0]);
  await comes(app, 1);
  await sleep(300);
  now = await laid(app);
  check('a page is added, laid by hand and alone', now.length === 1 && now[0].own && !now[0].repeats, JSON.stringify(now));
  await takePage(app);
  await press(app, DELETE);
  await comes(app, 0);
  for (const n of [1, 0, 1]) {
    await press(app, ['Control', 'z']);
    await comes(app, n);
  }
  check('each is undone, one step for each', true);

  // ---- a box drawn while nothing is written goes with its page ----
  await app.home();
  await app.beginProject();
  await app.type('dialog input', 'The owl');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('pages');
  await sleep(500);
  await drawn(app);
  const drawnBoxes = async () => (await app.exec(`return window.__glaukopisPages.drawn()`)).length;
  const onFirst = async () => (await maps(app))[0].boxes.map((box) => box.name);
  const box = await app.execAsync(
    `return await window.__glaukopisPages.draw(1, { carries: 'nothing', empty: true, inner: 20, top: 60, width: 200, height: 120 })`,
  );
  await until('the box', async () => (await onFirst()).includes(box));
  await takePage(app);
  await press(app, DELETE);
  await comes(app, 0);
  check('a box drawn before anything is written goes with its page', (await drawnBoxes()) === 0);
  await press(app, ['Control', 'z']);
  await comes(app, 1);
  check('undone, it is there again', (await onFirst()).includes(box));
  await takePage(app);
  await press(app, DELETE);
  await comes(app, 0);
  await app.click('[data-pages-add]');
  await sleep(300);
  await app.clickText('[role^="menuitem"]', menu.at(-1)[0]);
  await comes(app, 1);
  await sleep(300);
  check('and the page that is added then has no box', (await onFirst()).length === 0, (await onFirst()).join());

  await broughtIn(app, 'Winter', join(desk, 'winter.md'));
  const many = await count(app);
  check('a long text has many pages', many > 3, String(many));
  await takePage(app);
  await press(app, DELETE);
  await comes(app, 0);
  check('all pages that came of one go with it', true);
  await press(app, ['Control', 'z']);
  await comes(app, many);
  await drawn(app);
  await takeText(app);
  const every = (await app.panel.places()).find((name) => /^(Every page (like this|of “.+”)|All pages)$/.test(name));
  check('the box can be said to be of every page', !!every, (await app.panel.places()).join(' | '));
  await app.panel.applies(every);
  await sleep(300);
  await press(app, DELETE);
  await comes(app, 1);
  now = await laid(app);
  check('the box deleted from all of them, one is left, which repeats no more', !now[0].repeats && !now[0].added, JSON.stringify(now));
  await takePage(app);
  await press(app, DELETE);
  await comes(app, 0);
  check('and it goes too', true);

  const errors = await app.pageErrors();
  check('no errors in the page', !errors.length, errors.join(' | ').slice(0, 400));
} catch (err) {
  await app.screenshot('no-pages-failed.png').catch(() => {});
  check('the script ran to its end', false, String(err?.stack ?? err).slice(0, 600));
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
