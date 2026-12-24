// Where figures and equations stand: at a side, with the text flowing around
// them, beside each other; and that the width of a figure can be set.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { shownOnPages } from './on-pages.mjs';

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
    await sleep(120);
  }
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const drawing = (colour) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300" viewBox="0 0 600 300"><rect width="600" height="300" fill="#f4efe6"/><circle cx="300" cy="150" r="110" fill="${colour}"/></svg>`;
writeFileSync(join(desk, 'The shield.svg'), drawing('#7a2e2e'));
writeFileSync(join(desk, 'A vase.svg'), drawing('#2e4a7a'));
const long =
  'The wrath of Achilles is the first word of the poem and its subject. It is a wrath that belongs to gods more than to men, and what it brings is told at once: pains without number, and the souls of heroes sent to Hades. ';

const app = await App.launch({ width: 1360, height: 900 });
try {
  await app.installErrorHook();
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
  const rect = (selector) =>
    app.exec(
      `const e = document.querySelector(arguments[0]); if (!e) return null; const r = e.getBoundingClientRect();
       return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom), width: Math.round(r.width), x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`,
      selector,
    );
  const figures = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('.text-view figure.figure')).map((f) => (f.dataset.stand || '-') + (f.hasAttribute('data-around') ? '+around' : '') + (f.parentElement.classList.contains('row-of') ? '+row' : ''))`,
    );
  const choose = async (panel, words) => {
    await app.clickText(`${panel} button`, words);
    await sleep(250);
  };

  /** Gives an image a caption in its panel, and leaves the cursor in it. */
  const captioned = async (figure, words) => {
    await app.exec(`Array.from(document.querySelectorAll('.text-view figure .picture')).at(arguments[0]).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }))`, figure);
    await app.waitFor('.figure-panel [data-caption-switch]', 3000);
    await sleep(300);
    await app.click('.figure-panel [data-caption-switch]');
    await app.waitGone('.figure-panel');
    await app.keys(words);
  };

  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Wrath and the hero');
  await app.clickText('dialog footer button', 'Create');
  // A new document opens as text: the diagram is turned to.
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(300);
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.keys(long);
  let at = await rect('.text-view .ProseMirror.body p');
  await drop([join(desk, 'The shield.svg')], at.x, at.bottom - 4);
  await until('the figure', () => app.exists('.text-view figure img[src^="blob:"]'), 10000);
  await sleep(200);
  await captioned(0, 'The shield');
  await app.press('Enter');
  await app.keys(long + long);
  check('a figure stands in the middle where the format has figures there', (await figures()).join('|') === 'center', (await figures()).join('|'));

  // ---- the width can be set with the bar ----
  await app.click('.text-view figure .picture');
  await app.waitFor('.figure-panel', 3000);
  await sleep(300);
  const before = await rect('.figure-panel');
  const picture = await rect('.text-view figure .picture');
  check('the panel stands beside the figure, and not over the picture', before.left >= picture.right || before.right <= picture.left || before.top >= picture.bottom, JSON.stringify({ before, picture }));
  // The bar is taken and moved, as by a hand: the panel must stay under it.
  const bar = await rect('.figure-panel input[type="range"]');
  const places = [];
  const track = async (dx) => {
    await app.cmd('POST', '/actions', {
      actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pointerMove', origin: 'pointer', x: dx, y: 0, duration: 40 }] }],
    });
    const r = await rect('.figure-panel');
    places.push(`${r.left},${r.top}`);
  };
  await app.cmd('POST', '/actions', {
    actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [
      { type: 'pointerMove', origin: 'viewport', x: bar.left + Math.round(bar.width * 0.45), y: bar.y },
      { type: 'pointerDown', button: 0 },
    ] }],
  });
  for (const dx of [-20, -20, -20, 30, 30]) await track(dx);
  const during = await app.exec(`return document.querySelector('.text-view figure .picture').style.width`);
  await app.cmd('POST', '/actions', {
    actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pointerUp', button: 0 }] }],
  });
  await app.cmd('DELETE', '/actions');
  await sleep(300);
  check('while the width is set, the panel stays where it is', new Set(places).size === 1 && places[0] === `${before.left},${before.top}`, places.join(' '));
  const after = await app.exec(`return document.querySelector('.text-view figure .picture').style.width`);
  const said = await app.exec(`return document.querySelector('.figure-panel .amount').textContent.trim()`);
  check('and the picture is as wide as the bar says', after === during && after === said && /^\d+%$/.test(after) && after !== '100%', `${during} ${after} ${said}`);
  await app.screenshot('placing-1-width');

  // ---- to the right, with the text flowing around it ----
  await choose('.figure-panel', 'Right');
  check('a figure is put to the right', (await figures()).join('|') === 'right', (await figures()).join('|'));
  await choose('.figure-panel', 'Flows around it');
  check('and the text flows around it', (await figures()).join('|') === 'right+around', (await figures()).join('|'));
  const figure = await rect('.text-view figure.figure');
  const text = await app.exec(
    `const ps = Array.from(document.querySelectorAll('.text-view .ProseMirror.body > p')); const r = ps[ps.length - 1].getBoundingClientRect(); return { top: Math.round(r.top), left: Math.round(r.left) }`,
  );
  check('beside it, where the text is written', text.top < figure.bottom && text.left < figure.left, JSON.stringify({ text, figure }));
  await app.screenshot('placing-2-around');
  await app.press('Escape');
  await app.waitGone('.figure-panel');

  // ---- an equation to the left ----
  await app.keys(['Control', 'End']);
  await app.press('Enter');
  await app.keys(['Control', 'Alt', 'e']);
  await app.waitFor('.formula-panel textarea', 3000);
  await sleep(200);
  await app.keys('a^2 + b^2 = c^2');
  await choose('.formula-panel', 'Left');
  await app.waitFor('.formula-panel textarea', 3000);
  const kept = await app.exec(`return document.querySelector('.formula-panel textarea').value`);
  check('an equation is put to the left, and what was written of it is kept', kept === 'a^2 + b^2 = c^2' && (await app.exec(`return document.querySelector('.text-view .equation').dataset.stand`)) === 'left', kept);
  await app.exec(`document.querySelector('.formula-panel textarea').focus()`);
  await app.press('Enter');
  await app.waitGone('.formula-panel');

  // ---- beside each other ----
  at = await rect('.text-view .ProseMirror.body > p:last-of-type');
  await drop([join(desk, 'A vase.svg')], at.x, at.y);
  await until('the second figure', async () => (await app.count('.text-view figure img[src^="blob:"]')) === 2, 10000);
  await sleep(200);
  await captioned(-1, 'A vase');
  await app.press('Enter');
  at = await rect('.text-view .ProseMirror.body > p:last-of-type');
  await drop([join(desk, 'The shield.svg')], at.x, at.y);
  await until('the third figure', async () => (await app.count('.text-view figure img[src^="blob:"]')) === 3, 10000);
  await sleep(200);
  await captioned(-1, 'The shield again');
  await app.exec(`Array.from(document.querySelectorAll('.text-view figure .picture')).pop().dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }))`);
  await app.waitFor('.figure-panel', 3000);
  await sleep(300);
  await app.clickText('.figure-panel button', 'Put it beside the one before it');
  await until('the row', () => app.exists('.text-view .row-of'));
  await sleep(400);
  const beside = await app.exec(
    `return Array.from(document.querySelectorAll('.text-view .row-of > figure')).map((f) => { const r = f.getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top) } })`,
  );
  check('two figures stand beside each other', beside.length === 2 && beside[0].right <= beside[1].left && Math.abs(beside[0].top - beside[1].top) < 40, JSON.stringify(beside));
  const under = await app.exec(
    `const at = (e) => e.getBoundingClientRect();
     const figures = [...document.querySelectorAll('.text-view .row-of > figure')], captions = [...document.querySelectorAll('.text-view .row-of > p[data-kind="caption"]')];
     return captions.map((c, i) => { const w = c.cloneNode(true); w.querySelectorAll('.run-line').forEach((e) => e.remove()); return w.textContent + ':' + (at(c).top >= at(figures[i]).bottom - 1 && Math.abs(at(c).left - at(figures[i]).left) < 3); }).join('|')`,
  );
  check('each with its caption under it', under === 'A vase:true|The shield again:true', under);
  await app.waitFor('.figure-panel', 3000);
  check('the panel says so', /beside others, in a row/.test(await app.text('.figure-panel')));
  await app.screenshot('placing-3-beside');
  await app.press('Escape');
  await app.waitGone('.figure-panel');

  // ---- where the text is shown, and in the document ----
  await app.keys(['Control', 'd']);
  await app.waitFor('.diagram .node.root', 5000);
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await until('the figures as they stand', async () => (await figures()).join('|') === 'right+around|-+row|-+row', 8000).catch(() => {});
  check('where the text is shown, they stand as they were put', (await figures()).join('|') === 'right+around|-+row|-+row', (await figures()).join('|'));
  const things = await shownOnPages(app);
  const texts = things.filter((thing) => thing.style === 'text');
  const left = Math.min(...texts.map((thing) => thing.x));
  const right = Math.max(...texts.map((thing) => thing.x + thing.width));
  const [around, ...row] = things.filter((thing) => thing.kind === 'picture');
  // The lines that stand at the height of the picture end before it, and those over and under it go on past where it begins.
  const lines = texts.filter((thing) => thing.page === around.page).flatMap((thing) => thing.lines);
  const within = lines.filter((line) => line.y + line.height > around.y + 2 && line.y < around.y + around.height - 2);
  check(
    'on the page the figure stands at the right, with the text flowing around it',
    Math.abs(around.x + around.width - right) < 1 && within.length > 2 && within.every((line) => line.x + line.width < around.x) && lines.some((line) => line.x + line.width > around.x + 20),
    JSON.stringify({ x: around.x, width: around.width, right, within: within.map((line) => Math.round(line.x + line.width)) }),
  );
  const formula = things.find((thing) => thing.kind === 'formula');
  check('the equation to the left', !!formula && Math.abs(formula.x - left) < 1, JSON.stringify({ at: formula?.x, left }));
  check(
    'and the two beside each other, with their words under them',
    row.length === 2 && row[0].page === row[1].page && row[0].x + row[0].width < row[1].x && Math.abs(row[0].y + row[0].height - row[1].y - row[1].height) < 1,
    JSON.stringify(row.map(({ page, x, y, width, height }) => ({ page, x, y, width, height }))),
  );
  const captions = things.filter((thing) => thing.style === 'caption').map((thing) => thing.words);
  check('with what is said of them', captions.join('|') === 'The shield|A vase|The shield again', captions.join('|'));
  const { warnings } = await app.exportAs('pdf');
  check('there is nothing to remark on it', warnings.length === 0, warnings.join(' | '));

  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('placing-failure').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
