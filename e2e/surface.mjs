// The surface of an element (the plan of the surface anew, part 2): a small
// book opens on its surface with its chapters waiting in the pile, Not
// placed; Spread out places them and Ctrl+Z takes them back; a line dragged
// out of a stack lies on the ground and stays in its stack (the plan of the
// surface without frames), counted and marked there, and dropped back on its
// stack lies on the ground no more; a card dragged to a
// place lies there, and every other card and stack is where it was before, to
// the pixel, and as many are drawn as before (read before, while and after
// the drag, with a screenshot while it is held); a card dropped into a stack
// at a line is under that chapter at that place, as the outline says; a card
// dropped on a card makes a stack of the two; two chosen and Stack pressed
// make one; a stack of two hundred (files dropped) scrolls and draws few
// lines; a picture's card made larger keeps its proportions; no card shows
// the handle of an association until it is chosen, and from the handle of
// the one chosen an association is drawn to another card. Screenshots in
// e2e/output/surface-<n>-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

async function until(what, fn, ms = 8000) {
  const start = Date.now();
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(150);
  }
}

const SURFACE = '[data-element-surface]';
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-surface-desk-'));
const app = await App.launch({ width: 1440, height: 900 });

/** Every card and stack on the surface, as it is drawn: name, where, how large; copies that follow the pointer apart. */
const drawn = () =>
  app.exec(
    `return Array.from(document.querySelectorAll('${SURFACE} [data-card], ${SURFACE} [data-stack]')).map((k) => {
       const r = k.getBoundingClientRect();
       return { id: k.dataset.card ?? k.dataset.stack, name: k.getAttribute('aria-label'), x: Math.round(r.left * 10) / 10, y: Math.round(r.top * 10) / 10, w: Math.round(r.width), h: Math.round(r.height) };
     });`,
  );
/** The lines of a stack, or of the pile, by the stack's name. */
const lines = (name) =>
  app.exec(
    `const s = name => name === 'pile' ? document.querySelector('${SURFACE} [data-pile]') : Array.from(document.querySelectorAll('${SURFACE} [data-stack]')).find((k) => k.getAttribute('aria-label') === name);
     const stack = s(arguments[0]);
     return stack ? Array.from(stack.querySelectorAll('[data-stack-line]')).map((l) => l.querySelector('.words').textContent.trim()) : null;`,
    name,
  );
const named = async (name) => (await drawn()).find((k) => k.name === name);
const card = (name) => app.findByText(`${SURFACE} [data-card]`, name);
const line = (stack, name) =>
  app.exec(
    `const stack = arguments[0] === 'pile' ? document.querySelector('${SURFACE} [data-pile]') : Array.from(document.querySelectorAll('${SURFACE} [data-stack]')).find((k) => k.getAttribute('aria-label') === arguments[0]);
     return Array.from(stack.querySelectorAll('[data-stack-line]')).find((l) => l.querySelector('.words').textContent.trim() === arguments[1]);`,
    stack,
    name,
  );
/** What the outline shows, in its order. */
const outline = () =>
  app.exec(`return Array.from(document.querySelectorAll('[data-outline]')).map((r) => r.textContent.replace(/\\s+/g, ' ').trim())`);

/** A drag held: the pointer pressed on an element and moved by steps, not let go until `letGo`. */
async function hold(from, dx, dy, fromX = 0, fromY = 0) {
  const a = await app.el(from);
  const steps = [
    { type: 'pointerMove', origin: { 'element-6066-11e4-a52e-4f735466cecf': a }, x: fromX, y: fromY },
    { type: 'pointerDown', button: 0 },
    { type: 'pause', duration: 60 },
  ];
  for (let i = 1; i <= 6; i++)
    steps.push({ type: 'pointerMove', origin: 'pointer', x: Math.round(dx / 6), y: Math.round(dy / 6), duration: 30 });
  await app.cmd('POST', '/actions', { actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: steps }] });
}
async function letGo() {
  await app.cmd('POST', '/actions', {
    actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pointerUp', button: 0 }] }],
  });
  await app.cmd('DELETE', '/actions');
}
/** Drags from the middle of an element to a point of the window. */
async function dragTo(from, x, y, fromX = 0, fromY = 0) {
  const ref = typeof from === 'string' ? { 'element-6066-11e4-a52e-4f735466cecf': await app.el(from) } : from;
  const r = await app.exec(`const r = arguments[0].getBoundingClientRect(); return { x: r.left + r.width / 2 + arguments[1], y: r.top + r.height / 2 + arguments[2] }`, ref, fromX, fromY);
  await hold(from, x - r.x, y - r.y, fromX, fromY);
  await sleep(150);
  await letGo();
  await sleep(500);
}
/** Files dropped from the desktop at a point of the window, as the system tells of it. */
const drop = (paths, x, y) =>
  app.execAsync(
    `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
     const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
     await emit('tauri://drag-enter', { paths: arguments[0], position });
     await emit('tauri://drag-over', { position });
     await emit('tauri://drag-drop', { paths: arguments[0], position });`,
    paths,
    x,
    y,
  );

try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'A small book');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.click('.diagram .node.root');
  const add = async (where, name) => {
    await app.keys(where === 'under' ? ['Alt', 'Shift', 'Enter'] : ['Alt', 'Enter']);
    await app.waitFor('.diagram .node.renaming .prose', 3000);
    await sleep(120);
    await app.keys(name);
    await app.press('Enter');
    await app.waitGone('.diagram .node.renaming', 3000);
    await sleep(80);
  };
  await add('under', 'One');
  await add('under', 'First');
  await add('after', 'Second');
  await app.clickText('.diagram .node .caption .name', 'One');
  await sleep(150);
  await add('after', 'Two');
  await add('under', 'Third');
  await app.click('.diagram .node.root');
  await sleep(200);

  // ---- the pile, Spread out ----
  await app.keys(['Control', 'Shift', 'u']);
  await app.waitFor(SURFACE, 5000);
  await sleep(800);
  check(
    'a small book opens on its surface with its chapters waiting in the pile, Not placed, and nothing placed',
    JSON.stringify(await lines('pile')) === JSON.stringify(['One', 'Two']) &&
      (await app.exec(`return document.querySelector('${SURFACE} [data-pile] .name').textContent.trim()`)) === 'Not placed' &&
      (await drawn()).length === 0,
    JSON.stringify(await lines('pile')),
  );
  await app.screenshot('surface-1-pile');
  await app.click(`${SURFACE} [data-spread-out]`);
  await sleep(600);
  let all = await drawn();
  check(
    'Spread out places them: two stacks side by side, the pile gone',
    all.length === 2 && all.every((k) => k.y === all[0].y) && !(await app.exists(`${SURFACE} [data-pile]`)),
    JSON.stringify(all),
  );
  await app.click(SURFACE);
  await app.keys(['Control', 'z']);
  await sleep(500);
  check('Ctrl+Z takes them back into the pile', (await drawn()).length === 0 && (await app.exists(`${SURFACE} [data-pile]`)));
  await app.click(`${SURFACE} [data-spread-out]`);
  await sleep(600);
  await app.click(`${SURFACE} .controls button[aria-label="Show it all"]`);
  await sleep(600);
  check('the stack One shows its lines in the order of the tree', JSON.stringify(await lines('One')) === JSON.stringify(['First', 'Second']), JSON.stringify(await lines('One')));
  await app.screenshot('surface-2-spread');

  // ---- a line dragged out ----
  const one = await named('One');
  await dragTo(await line('One', 'First'), one.x + 120, one.y + 190);
  const marked = () => app.exec(`return !!document.querySelector('${SURFACE} [data-stack-line][data-lies-out]')`);
  const counted = () => app.exec(`return Array.from(document.querySelectorAll('${SURFACE} [data-stack]')).find((k) => k.getAttribute('aria-label') === 'One')?.querySelector('[data-stack-count]').textContent.trim()`);
  check(
    'a line dragged out of a stack lies on the ground as a card, and is still a line of its stack, counted and marked',
    !!(await named('First')) && JSON.stringify(await lines('One')) === JSON.stringify(['First', 'Second']) && (await counted()) === '2' && (await marked()),
    JSON.stringify(await drawn()),
  );
  if (!(await app.exists('[data-outline]'))) await app.keys(['Control', 'Shift', 'o']);
  await app.waitFor('[data-outline]', 5000);
  await sleep(300);
  let rows = await outline();
  check('and is still under its chapter, as the outline says', rows.indexOf('First') > rows.indexOf('One') && rows.indexOf('First') < rows.indexOf('Second'), rows.join(' | '));
  await app.screenshot('surface-2b-line-out');
  // Dropped back onto its stack: no card, the line no longer marked. The outline opened beside: where One is now.
  const oneHere = await named('One');
  await dragTo(await card('First'), oneHere.x + 60, oneHere.y + 41);
  check(
    'dropped back onto its stack, it lies on the ground no more, and its line is not marked',
    !(await named('First')) && !(await marked()) && JSON.stringify(await lines('One')) === JSON.stringify(['First', 'Second']),
    `${JSON.stringify(await lines('One'))} ${!!(await named('First'))} ${await marked()}`,
  );
  await app.screenshot('surface-2c-dropped-back');
  await dragTo(await line('One', 'First'), oneHere.x + 120, oneHere.y + 190);

  // ---- a card moved: nothing else moves ----
  const before = await drawn();
  const first = await card('First');
  await hold(first, 260, -40);
  await sleep(250);
  const during = await drawn();
  await app.screenshot('surface-3-while-dragged');
  const ghost = await app.exists(`${SURFACE} [data-ghost]`);
  const outlined = await app.exists(`${SURFACE} [data-drop-outline]`);
  await letGo();
  await sleep(500);
  const after = await drawn();
  const others = (list) => JSON.stringify(list.filter((k) => k.name !== 'First'));
  check(
    'while a card is dragged, every other card and stack is where it was, to the pixel, and as many are drawn; a copy follows the pointer and an outline shows where it lies',
    others(during) === others(before) && during.length === before.length && ghost && outlined,
    `${others(before)} / ${others(during)}`,
  );
  const moved = after.find((k) => k.name === 'First');
  const was = before.find((k) => k.name === 'First');
  check(
    'let go, it lies there, and the others are still where they were',
    others(after) === others(before) && Math.abs(moved.x - was.x - 260) <= 2 && Math.abs(moved.y - was.y + 40) <= 2,
    `${JSON.stringify(was)} → ${JSON.stringify(moved)}`,
  );

  // ---- into a stack at a line ----
  const two = await named('Two');
  // Between the head and the first line of Two: before Third.
  await dragTo(await card('First'), two.x + 60, two.y + 41);
  check('a card dropped into a stack at a line goes in there, before the line pointed at', JSON.stringify(await lines('Two')) === JSON.stringify(['First', 'Third']), JSON.stringify(await lines('Two')));
  rows = await outline();
  check('the outline says so', rows.indexOf('First') > rows.indexOf('Two') && rows.indexOf('First') < rows.indexOf('Third'), rows.join(' | '));
  check('and it lies on the ground no more', !(await named('First')));
  await app.screenshot('surface-4-into-a-stack');

  // ---- a card on a card ----
  const oneNow = await named('One');
  await dragTo(await line('Two', 'First'), oneNow.x + 100, oneNow.y + 240);
  await dragTo(await line('One', 'Second'), oneNow.x + 420, oneNow.y + 240);
  const target = await named('First');
  await dragTo(await card('Second'), target.x + 60, target.y + 60);
  const made = await drawn();
  const stackOfTwo = await app.exec(
    `return Array.from(document.querySelectorAll('${SURFACE} [data-stack]')).map((k) => [k.getAttribute('aria-label'), Array.from(k.querySelectorAll('[data-stack-line] .words')).map((w) => w.textContent.trim())]).find(([, l]) => l.includes('First'))`,
  );
  check('a card dropped on a card makes a stack of the two, the card dropped on first', JSON.stringify(stackOfTwo?.[1]) === JSON.stringify(['First', 'Second']), JSON.stringify(made));

  // ---- Stack, by the button ----
  const byName = (name) =>
    app.exec(`return Array.from(document.querySelectorAll('${SURFACE} [data-card], ${SURFACE} [data-stack]')).find((k) => k.getAttribute('aria-label') === arguments[0])`, name);
  await app.click(await byName('One'));
  await sleep(100);
  const twoHead = await app.exec(`return arguments[0].querySelector('[data-stack-head]')`, await byName('Two'));
  await app.drag(twoHead, { dx: 0, dy: 0 }, { keys: ['Control'] });
  await sleep(300);
  check('with two chosen, the button Stack stands over the surface', await app.exists(`${SURFACE} [data-make-stack]`));
  await app.click(`${SURFACE} [data-make-stack]`);
  await sleep(500);
  const holds = await app.exec(
    `return Array.from(document.querySelectorAll('${SURFACE} [data-stack]')).map((k) => Array.from(k.querySelectorAll('[data-stack-line] .words')).map((w) => w.textContent.trim()))`,
  );
  check('pressed, it makes a stack of the two', holds.some((h) => JSON.stringify(h) === JSON.stringify(['One', 'Two'])), JSON.stringify(holds));
  await app.screenshot('surface-5-stacked');
  await app.click(SURFACE);
  await app.keys(['Control', 'z']);
  await sleep(400);

  // ---- a stack of two hundred ----
  const paths = [];
  for (let i = 1; i <= 200; i++) {
    const path = join(desk, `Page ${String(i).padStart(3, '0')}.txt`);
    writeFileSync(path, `Page ${i}\n`);
    paths.push(path);
  }
  const box = await app.exec(`const r = document.querySelector('${SURFACE}').getBoundingClientRect(); return { x: Math.round(r.right - 200), y: Math.round(r.top + 120) }`);
  await drop(paths, box.x, box.y);
  // Made where they were let go, one under another, and chosen: Stack makes a stack of them.
  await until('the files dropped, chosen', () => app.exists(`${SURFACE} [data-make-stack]`), 60000);
  await sleep(800);
  await app.click(`${SURFACE} [data-make-stack]`);
  await until('a stack of two hundred', () => app.exec(`return Array.from(document.querySelectorAll('${SURFACE} [data-stack-count]')).some((c) => c.textContent.trim() === '200')`), 10000);
  const long = await app.exec(
    `const s = Array.from(document.querySelectorAll('${SURFACE} [data-stack]')).find((k) => k.querySelector('[data-stack-count]').textContent.trim() === '200');
     const rows = s.querySelector('[data-stack-rows]');
     const drawnBefore = s.querySelectorAll('[data-stack-line]').length;
     rows.scrollTop = 4000;
     return { id: s.dataset.stack, drawnBefore, scrollable: rows.scrollHeight > rows.clientHeight };`,
  );
  await sleep(300);
  const afterScroll = await app.exec(
    `const s = document.querySelector('${SURFACE} [data-stack="' + arguments[0] + '"]');
     return { lines: s.querySelectorAll('[data-stack-line]').length, shown: Array.from(s.querySelectorAll('[data-stack-line] .words')).map((w) => w.textContent.trim()) };`,
    long.id,
  );
  check(
    'a stack of two hundred scrolls inside, and draws only a few of its lines',
    long.scrollable && long.drawnBefore < 40 && afterScroll.lines < 40 && afterScroll.shown.includes('Page 145'),
    `${long.drawnBefore} lines, then ${afterScroll.lines}: ${afterScroll.shown.slice(0, 3).join(', ')}`,
  );
  await app.screenshot('surface-6-long-stack');
  // The stack, the places, the elements made of the files: three steps back.
  await app.click(SURFACE);
  for (let i = 0; i < 3; i++) {
    await app.keys(['Control', 'z']);
    await sleep(400);
  }
  check('undone, the files dropped are gone again', !(await app.exists(`${SURFACE} [data-pile]`)));

  // ---- a picture made larger ----
  const url = await app.exec(
    `const c = document.createElement('canvas'); c.width = 800; c.height = 400;
     const g = c.getContext('2d'); g.fillStyle = '#e8d8b0'; g.fillRect(0, 0, 800, 400); g.fillStyle = '#333'; g.fillRect(40, 40, 320, 320);
     return c.toDataURL('image/png');`,
  );
  const picture = join(desk, 'Wide.png');
  writeFileSync(picture, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
  await drop([picture], box.x - 300, box.y + 300);
  const pic = await until('the picture', () => app.exec(`const k = Array.from(document.querySelectorAll('${SURFACE} [data-card]')).find((c) => c.querySelector('img')); return k ? k.dataset.card : null`), 20000);
  await sleep(800);
  await app.click(`${SURFACE} [data-card="${pic}"]`);
  await sleep(200);
  await app.drag(`${SURFACE} [data-card="${pic}"] [data-card-edge]`, { dx: 160, dy: 0 });
  await sleep(500);
  const sized = await app.exec(
    `const k = document.querySelector('${SURFACE} [data-card="' + arguments[0] + '"]');
     const img = k.querySelector('img').getBoundingClientRect();
     return { w: k.offsetWidth, h: k.offsetHeight, img: img.width / img.height };`,
    pic,
  );
  check('a picture’s card made wider is made higher by its proportions, and the picture fills it whole', sized.w > 300 && Math.abs(sized.img - 2) < 0.08, JSON.stringify(sized));
  await app.screenshot('surface-7-picture');

  // ---- the handle of an association ----
  await app.click(SURFACE);
  await sleep(200);
  check('no card shows the handle of an association until it is chosen', (await app.exec(`return document.querySelectorAll('${SURFACE} [data-link-handle]').length`)) === 0);
  await app.click(await card('One'));
  await sleep(200);
  const handles = await app.exec(`return document.querySelectorAll('${SURFACE} [data-link-handle]').length`);
  await app.drag(`${SURFACE} [data-link-handle]`, `${SURFACE} [data-card="${pic}"]`);
  await sleep(500);
  const curves = await app.exec(`return document.querySelectorAll('${SURFACE} svg.lines g.association').length`);
  check('the one chosen shows its handle, and from it an association is drawn to another card, as a line', handles === 1 && curves === 1, `${handles} handle, ${curves} lines`);
  await app.screenshot('surface-8-association');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (e) {
  console.error(e);
  await app.screenshot('surface-failed').catch(() => {});
  checks.push({ name: 'the script ran through', ok: false });
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(failed.length ? `\n${failed.length} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
