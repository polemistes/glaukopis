// The edge of the page and the bleed take hold of what is drawn, moved and made another size, as a margin does, with
// the same thin line. A drawing that is begun beside the page, and let go of beside it, is as large as the page is
// printed, and of two pages that face each other it may cover both; at the spine there is no bleed. Where the document has none
// there is the edge of the page alone. What is taken is seen past its page, with the corners it is dragged by. And a
// small sign can stand near the edge without being held by it. Screenshots in e2e/output/bleed-<what>.png.
//
//     node e2e/pages-to-the-bleed.mjs
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { broughtIn, click, drawn, letGo, maps, pointer, remade, scroller, takenNow, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}
const near = (a, b, by = 0.1) => Math.abs(a - b) <= by;
const isRect = (box, [x, y, width, height], by) => !!box && near(box.x, x, by) && near(box.y, y, by) && near(box.width, width, by) && near(box.height, height, by);
const told = (box) => JSON.stringify(box && [box.x, box.y, box.width, box.height].map((n) => Math.round(n * 100) / 100));

const [W, H, PAST] = [400, 500, 8.5];
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-bleed-'));
const prose = Array.from({ length: 30 }, (_, p) => `Night${p} begins, ${'and the owl looks out over the sleeping city until the day is ending. '.repeat(4)}`).join('\n\n');
writeFileSync(join(desk, 'night.md'), `---\ntitle: The Night\n---\n\n${prose}\n`);
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(desk, 'Harbour.jpg'));

const app = await App.launch({ width: 1440, height: 900, panel: true });
const hook = (call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const design = (changes) => remade(app, () => hook('design(arguments[0])', changes));
const undo = () => remade(app, () => app.keys(['Control', 'z']));
const mapOf = async (n) => (await maps(app, [n]))[0];
const drawnOn = async (n) => (await mapOf(n)).boxes.filter((box) => box.drawn);
const toPage = async (n) => {
  for (let i = 0; i < 2; i++) {
    await app.exec(
      `const s = ${scroller}; const p = s.querySelector('[data-page="' + arguments[0] + '"]');
       if (p) s.scrollTop += p.getBoundingClientRect().top - s.getBoundingClientRect().top - 40;`,
      n,
    );
    await sleep(300);
  }
  await drawn(app);
};
/** Where a point of a page is in the window, also one past its edges. */
const at = (n, x, y) =>
  app.exec(
    `const b = document.querySelector('[data-page="' + arguments[0] + '"]').getBoundingClientRect(); const k = b.width / ${W};
     return { x: Math.round(b.left + arguments[1] * k), y: Math.round(b.top + arguments[2] * k), k };`,
    n, x, y,
  );
const choose = async (item) => {
  await app.click('[data-pages-add]');
  await app.waitFor('.menu');
  await sleep(150);
  await app.clickText('.menu [role^="menuitem"]', item);
  await sleep(150);
};
/** Presses at one point of the window and moves to another; tells which edges are held then, before it is let go of. */
const drag = async (a, b, shot) => {
  await pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x: a.x, y: a.y },
    { type: 'pointerDown', button: 0 },
    { type: 'pause', duration: 60 },
    ...[1, 2, 3, 4, 5, 6].map((i) => ({
      type: 'pointerMove', origin: 'viewport', duration: 40,
      x: Math.round(a.x + ((b.x - a.x) * i) / 6), y: Math.round(a.y + ((b.y - a.y) * i) / 6),
    })),
  ]);
  await sleep(200);
  const lines = await app.exec(
    `return Object.fromEntries(['x', 'y'].map((way) => [way, document.querySelectorAll('[data-held-' + way + ']').length]));`,
  );
  if (shot) await app.screenshot(`bleed-${shot}-dragged.png`);
  return lines;
};
const up = async () => {
  await pointer(app, [{ type: 'pointerUp', button: 0 }]);
  await app.cmd('DELETE', '/actions');
};
/** Draws something from one point of the window to another, and gives the box that it is on a page. */
const draw = async (item, n, a, b, shot) => {
  const were = new Set((await hook('drawn()')).map((one) => one.box));
  await choose(item);
  let lines;
  await remade(app, async () => {
    lines = await drag(a, b, shot);
    await up();
  });
  await until('what was drawn to be taken', async () => (await takenNow(app))?.is === 'box');
  if (shot) await app.screenshot(`bleed-${shot}.png`);
  const box = (await drawnOn(n)).find((one) => !were.has(one.name));
  return { box, lines };
};
const handle = (which) =>
  app.exec(
    `const b = document.querySelector('[data-box-handle="' + arguments[0] + '"]')?.getBoundingClientRect(); if (!b) return null;
     const [x, y] = [b.left + b.width / 2, b.top + b.height / 2];
     return { x: Math.round(x), y: Math.round(y), seen: document.elementFromPoint(x, y)?.dataset.boxHandle === arguments[0] };`,
    which,
  );

try {
  await app.installErrorHook();
  await broughtIn(app, 'The Night', join(desk, 'night.md'));
  await design({ single: false, 'pages/text/width': W, 'pages/text/height': H, 'pages/text/inner': 50, 'pages/text/outer': 50, 'pages/text/top': 50, 'pages/text/foot': 50, 'pages/text/past': PAST });
  await drawn(app);

  // ==== a drawing over the whole page, begun and ended beside it ====
  await toPage(1);
  let { box, lines } = await draw('Shape', 1, await at(1, -30, -12), await at(1, W + 40, H + 12), 'whole');
  const whole = [-PAST, -PAST, W + 2 * PAST, H + 2 * PAST];
  check('begun and let go of beside the page it is as large as the page is printed', isRect(box, whole), told(box));
  check('and a thin line shows each edge it is held by', lines.x === 2 && lines.y === 2, JSON.stringify(lines));
  let corner = await handle('foot-right');
  check('it is seen past the edge of the page, and can be dragged by its corner there', corner?.seen, JSON.stringify(corner));
  check('and it is still in view, though the text went to the next page', (await handle('top-left'))?.seen, `${await app.exec(`return window.__glaukopisPages.sizes().length`)} pages`);

  // ==== made smaller by that corner, to the edge of the page ====
  let to = await at(1, W + 2, H + 2);
  await remade(app, async () => {
    lines = await drag(corner, to, 'corner');
    await up();
  });
  [box] = await drawnOn(1);
  check('by a corner it takes hold of the edge of the page', isRect(box, [-PAST, -PAST, W + PAST, H + PAST]), told(box));
  check('with the thin lines while it is dragged', lines.x === 2 && lines.y === 2, JSON.stringify(lines));
  await undo();
  await undo();

  // ==== a small sign, near the edge and not at it ====
  ({ box } = await draw('Shape', 1, await at(1, 200, 200), await at(1, 220, 220)));
  check('a small sign is drawn', !!box, told(box));
  const { x, y } = box;
  const inside = async (dx, dy) => {
    const from = await at(1, x + 10, y + 10);
    return { from, to: { x: Math.round(from.x + dx * from.k), y: Math.round(from.y + dy * from.k) } };
  };
  let by = await inside(-x + 2, 60);
  await remade(app, async () => {
    lines = await drag(by.from, by.to, 'sign');
    await up();
  });
  [box] = await drawnOn(1);
  check('dragged to within two points of the edge it stands at it', near(box.x, 0), `${told(box)} ${JSON.stringify(lines)}`);
  await undo();
  by = await inside(-x + 9, 60);
  await remade(app, async () => {
    lines = await drag(by.from, by.to);
    await up();
  });
  [box] = await drawnOn(1);
  check('and three millimetres from it, it stands there and is held by nothing', near(box.x, 9, 1.2) && lines.x === 0, `${told(box)} ${JSON.stringify(lines)}`);
  await letGo(app);
  await undo();
  await undo();

  // ==== over two pages that face each other ====
  await toPage(2);
  const beside = await app.exec(
    `const [a, b] = [2, 3].map((n) => document.querySelector('[data-page="' + n + '"]').getBoundingClientRect()); return a.top === b.top && Math.abs(a.right - b.left) < 1.5;`,
  );
  check('two pages stand beside each other', beside);
  ({ box, lines } = await draw('Shape', 2, await at(2, -25, -12), await at(3, W + 25, 200), 'two'));
  check('drawn from beside the one to beside the other it covers both, to the bleed', isRect(box, [-PAST, -PAST, 2 * W + 2 * PAST, 200 + PAST], 1), told(box));
  corner = await handle('top-right');
  check('and its corner is seen over the page that faces it', corner?.seen, JSON.stringify(corner));
  // Back to the spine, where nothing is printed past the page.
  const side = await handle('right');
  to = await at(3, 3, 100);
  await remade(app, async () => {
    lines = await drag(side, { x: to.x, y: side.y }, 'spine');
    await up();
  });
  [box] = await drawnOn(2);
  check('at the spine it takes hold of the edge of the page', isRect(box, [-PAST, -PAST, W + PAST, 200 + PAST], 1), told(box));
  await undo();
  // What lies over it on the page that faces its own is reached while it is taken.
  const line = (await mapOf(3)).boxes.find((one) => one.carries === 'text').things[0].lines[1];
  await click(app, await at(3, line.words[2][0] + 4, line.y + line.height / 2));
  const on = await app.exec(`return [...document.querySelectorAll('.pages-view [data-page]')].filter((p) => p.querySelector('[data-taken]')).map((p) => p.dataset.page).join()`);
  check('a click on the text over it, on the page that faces its own, takes that text', on === '3', `${on} ${(await takenNow(app))?.path}`);
  await letGo(app);
  await undo();

  // ==== where nothing is printed past the page ====
  await design({ 'pages/text/past': null });
  await toPage(1);
  ({ box, lines } = await draw('Shape', 1, await at(1, -30, -12), await at(1, W + 40, H + 12), 'none'));
  check('without a bleed it is as large as the page', isRect(box, [0, 0, W, H]), told(box));
  await undo();

  // ==== a press beside the pages that draws nothing gives it up ====
  await choose('Text box');
  await click(app, await at(1, W + 30, 100));
  check('a press beside the page that draws nothing gives the drawing up', !(await app.exists('[data-adding]')));

  const errors = await app.pageErrors();
  check('nothing went wrong in the window', !errors.length, errors.join(' ‖ '));
} catch (e) {
  check('the script ran to its end', false, String(e?.stack ?? e));
  await app.screenshot('bleed-stopped.png').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((one) => !one.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
