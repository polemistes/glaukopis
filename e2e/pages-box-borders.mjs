// The borders of all boxes, and a box dragged to another page (typesetting
// anew, step 27b). The switch in the bar over the pages draws a thin line
// round every box: the running text, the head, the number and a box with
// nothing in it, dashed; nothing of it is in the PDF of the pages. A box drawn on
// the first page, which holds an element written further on, is dragged by its
// inside down past the foot of the view, the pages scrolling, onto the third
// page, and stands there where it was let go, said from that page's margins;
// undo brings it back to the first page; dragged there again, it stays with
// the text of that page when words are written before it in the first
// paragraph. Screenshots in e2e/output/borders-<what>.png.
//
//     node e2e/pages-box-borders.mjs

import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, Key, outputDir, sleep } from './harness.mjs';
import { takenNow, boxWords, broughtIn, click, drawn, maps, pointer, remade, scroller, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-borders-'));
const told = (id, count) =>
  Array.from({ length: count }, (_, p) => `${id}${p} begins, ${'and the river ran on under the ice through the long dark of the year. '.repeat(3 + (p % 3))}`).join('\n\n');
writeFileSync(
  join(desk, 'river.md'),
  `---\ntitle: The River\n---\n\n# The source\n\n${told('Source', 24)}\n\n# The falls\n\n${told('Fall', 24)}\n\n# The mouth\n\n${told('Mouth', 24)}\n\n# A word by the way\n\nThe ferryman's song, which the children knew by heart.\n`,
);

const hook = (app, call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const app = await App.launch({ width: 1440, height: 900, panel: true });
const undo = () => remade(app, () => app.keys(['Control', 'z']));
const pageRect = (n) =>
  app.exec(`const b = document.querySelector('[data-page="' + arguments[0] + '"]')?.getBoundingClientRect(); return b && { left: b.left, top: b.top, width: b.width, height: b.height, bottom: b.bottom };`, n);
const view = () => app.exec(`const b = ${scroller}.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, left: b.left, right: b.right };`);
const middleOf = (selector) =>
  app.exec(`const r = document.querySelector(arguments[0])?.getBoundingClientRect(); return r && { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`, selector);
const bordersOn = (n) =>
  app.exec(
    `return [...document.querySelectorAll('[data-page="' + arguments[0] + '"] [data-border]')].map((e) => ({ name: e.dataset.border, empty: e.hasAttribute('data-border-empty'), dashed: getComputedStyle(e).borderTopStyle, width: e.getBoundingClientRect().width }));`,
    n,
  );
/** The page on which a box that was drawn stands, and the box, by what it names. */
const drawnBoxOf = async (id) => {
  for (const [i, map] of (await maps(app)).entries()) {
    const box = map.boxes.find((b) => b.drawn && b.said === id);
    if (box) return { page: i + 1, box, map };
  }
  return null;
};
/** A page rendered by poppler, as its bytes. */
const rendered = (pdf, name) => {
  const out = join(desk, name);
  execFileSync('pdftoppm', ['-r', '40', '-f', '1', '-l', '2', '-png', pdf, out]);
  return ['-1.png', '-2.png'].map((end) => readFileSync(out + end));
};
/** The pages written as a PDF, as Export… writes them, kept in the output under a name. */
const printed = async (name) => {
  const { path } = await app.exportAs('pdf');
  const pdf = join(outputDir, name);
  copyFileSync(path, pdf);
  return existsSync(pdf) && statSync(pdf).size > 1000 ? pdf : null;
};

/**
 * Takes the box on the first page, then drags it by its inside to the foot
 * of the view, where the pages scroll, until the third page is in view, and
 * lets it go there. Gives where the pointer was let go of, on that page in points.
 */
async function dragToThird(id, shot) {
  await app.exec(`${scroller}.scrollTop = 0`);
  await drawn(app);
  const at = await drawnBoxOf(id);
  const [[width]] = await hook(app, 'sizes()');
  const k = (await pageRect(1)).width / width;
  const thing = at.box.things[0] ?? at.box;
  const p1 = await pageRect(1);
  const pressed = { x: Math.round(p1.left + (thing.x + Math.min(20, thing.width / 2)) * k), y: Math.round(p1.top + (thing.y + Math.min(5, thing.height / 2)) * k) };
  await click(app, pressed);
  let b = await until('something to be taken', () => takenNow(app));
  console.log(`      pressed at ${JSON.stringify(pressed)} on page 1 at ${JSON.stringify(p1)}, k ${k.toFixed(3)}, box ${JSON.stringify({ x: at.box.x, y: at.box.y, w: at.box.width, h: at.box.height })}: ${b.is} ${b.path}`);
  if (b.is !== 'box') {
    await app.panel.step('box');
    b = await until('the box to be taken', async () => ((await takenNow(app))?.is === 'box' ? takenNow(app) : null));
  }
  const from = await until('the box to be held by its inside', () => middleOf('[data-box-inside]'), 5000);
  const v = await view();
  await pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x: from.x, y: from.y },
    { type: 'pointerDown', button: 0 },
    { type: 'pointerMove', origin: 'viewport', x: from.x + 10, y: from.y + 20, duration: 60 },
    { type: 'pointerMove', origin: 'viewport', x: from.x + 10, y: Math.round(v.bottom - 6), duration: 200 },
  ]);
  // Held at the foot of the view, the pages scroll until the third is well in it.
  await until('the third page to come into view', async () => {
    const third = await pageRect(3);
    return third && third.top < v.bottom - 450;
  }, 40000);
  const third = await pageRect(3);
  const to = { x: Math.round(third.left + 120 * k), y: Math.round(Math.max(third.top + 160 * k, v.top + 120)) };
  await pointer(app, [{ type: 'pointerMove', origin: 'viewport', x: to.x, y: to.y, duration: 120 }]);
  await sleep(400);
  const onto = await app.exec(`return document.querySelector('[data-dragged-onto]')?.dataset.draggedOnto ?? null`);
  const said = await app.exec(`return document.querySelector('[data-dragged-told]')?.textContent ?? ''`);
  if (shot) await app.screenshot(shot);
  const page = await pageRect(3);
  await remade(app, () => pointer(app, [{ type: 'pointerUp', button: 0 }]), 30000);
  return { onto, said, k, point: { x: (to.x - page.left) / k, y: (to.y - page.top) / k }, grab: { x: (from.x - p1.left) / k - at.box.x, y: (from.y - p1.top) / k - at.box.y } };
}

try {
  await app.installErrorHook();
  await broughtIn(app, 'The River', join(desk, 'river.md'));
  const all = await maps(app);
  check('the document has more than four pages', all.length > 4, `${all.length} pages`);

  // ==== the borders of all boxes ====
  // A head over the text of every page, a number under it, and a box for what is not there, which shows nothing.
  const [head, number] = [await boxWords(app, '{title}', 'Title'), await boxWords(app, '{page}', 'Page number')];
  await remade(app, () =>
    hook(app, 'design(arguments[0])', {
      'pages/text/boxes/head': { ...head, top: -26 },
      'pages/text/boxes/number': { ...number, foot: -30 },
      'pages/text/boxes/lost': { carries: { element: 'not-there' }, inner: 300, top: -50, width: 90, height: 30 },
    }),
  );
  check('the switch is there, and off', (await app.exec(`return document.querySelector('[data-pages-borders]')?.dataset.pagesBorders`)) === 'off');
  check('and no border is drawn', !(await app.exists('[data-border]')));
  await app.click('[data-pages-borders]');
  await until('the borders to be drawn', () => app.exists('[data-page="2"] [data-border]'), 15000);
  const second = await bordersOn(2);
  const has = (name) => second.find((one) => one.name === name);
  check('a line is drawn round the running text', has('text') && has('text').width > 100, JSON.stringify(second));
  check('round the head and the number', !!has('head') && !!has('number'));
  check('and round the box that shows nothing, dashed', has('lost')?.empty && has('lost').dashed === 'dashed', JSON.stringify(has('lost')));
  const map2 = (await maps(app, [2]))[0];
  check('the map of the page tells of the box that shows nothing', map2.empty?.some((one) => one.name === 'lost') && !map2.boxes.some((one) => one.name === 'lost'), JSON.stringify(map2.empty));
  check('the switch says that it is on', (await app.exec(`return document.querySelector('[data-pages-borders]')?.getAttribute('aria-pressed')`)) === 'true');
  await app.exec(`${scroller}.scrollTop = 0`);
  await drawn(app);
  await app.screenshot('borders-shown.png');

  // Nothing of it is printed: the pages are the same with it and without it.
  const withBorders = await printed('borders-on.pdf');
  await app.click('[data-pages-borders]');
  await until('the borders to go', async () => !(await app.exists('[data-border]')), 10000);
  const without = await printed('borders-off.pdf');
  if (withBorders && without) {
    const [a, b] = [rendered(withBorders, 'on'), rendered(without, 'off')];
    check('nothing of the borders is printed', a.every((bytes, i) => bytes.equals(b[i])), `${a.map((x) => x.length)} / ${b.map((x) => x.length)}`);
  } else check('the pages are written to a PDF', false);
  await app.click('[data-pages-borders]');
  await until('the borders to come back', () => app.exists('[data-border]'), 10000);

  // ==== a box dragged to another page ====
  const note = await app.execAsync(
    `for (let n = 1; n <= window.__glaukopisPages.stamps().length; n++) {
       const map = await window.__glaukopisPages.map(n);
       for (const box of map.boxes) for (const thing of box.things)
         if (thing.lines && (await window.__glaukopisPages.told(thing))?.words?.startsWith('A word by the way')) return thing.place.element;
     }
     return null;`,
  );
  check('the element written last is found', !!note, String(note));
  // In the margin, where no paragraph of the running text that goes round it is over it to be taken in its place.
  await remade(app, () => hook(app, 'draw(1, arguments[0])', { carries: { element: note }, inner: -88, top: 300, width: 80, height: 120, away: 8, inset: 6, ground: '#e3ecf0', style: { size: 8, lineSpacing: 10 } }));
  let at = await drawnBoxOf(note);
  check('a box is drawn on the first page, with that element in it', at?.page === 1 && at.box.things.length > 0, JSON.stringify(at && { page: at.page, x: at.box.x, y: at.box.y }));
  const was = (await hook(app, 'drawn()'))[0];

  let dragged = await dragToThird(note, 'borders-dragged-across.png');
  check('dragged past its page, it is shown on the page it is over', dragged.onto === '3', String(dragged.onto));
  check('with where it would stand there', / from the left, .* from the top/.test(dragged.said), dragged.said);
  at = await drawnBoxOf(note);
  const kept = await hook(app, 'drawn()');
  check('let go of, it stands on the third page', at?.page === 3 && at.box.things.length > 0, JSON.stringify(at && { page: at.page, x: at.box.x, y: at.box.y }));
  check('and nowhere else: one box, by the same name', kept.length === 1 && kept[0].box === was.box && !(await maps(app, [1]))[0].boxes.some((b) => b.drawn));
  const x = dragged.point.x - dragged.grab.x;
  const y = dragged.point.y - dragged.grab.y;
  check('where it was let go', at && Math.abs(at.box.x - x) < 10 && Math.abs(at.box.y - y) < 10, `at ${at?.box.x}, ${at?.box.y}; let go at ${x.toFixed(1)}, ${y.toFixed(1)}`);
  check('its size kept, and said from the margins of that page', kept[0].said.width === was.said.width && kept[0].said.height === was.said.height && Math.abs(kept[0].said.top - (at.box.y - at.map.margins.top)) < 1, JSON.stringify(kept[0].said));
  check('it goes with a letter of the text of that page', kept[0].element !== note && !!kept[0].from, JSON.stringify({ element: kept[0].element, from: kept[0].from }));
  const taken = await takenNow(app);
  check('it is still taken, on its new page', taken?.is === 'box', taken?.path);
  await drawn(app);
  await app.screenshot('borders-dropped.png');

  await undo();
  at = await drawnBoxOf(note);
  check('undone, it is back on the first page, as it was', at?.page === 1 && JSON.stringify((await hook(app, 'drawn()'))[0].said) === JSON.stringify(was.said), JSON.stringify(at && at.page));

  // Dragged there again, then words are written before it, in the first paragraph.
  dragged = await dragToThird(note);
  at = await drawnBoxOf(note);
  check('dragged again, it is on the third page', at?.page === 3, String(at?.page));
  const letter = (await hook(app, 'drawn()'))[0].from;
  const word = await wordAt(app, 'Source0');
  await app.exec(
    `const el = document.elementFromPoint(arguments[0], arguments[1]);
     const at = { bubbles: true, cancelable: true, view: window, clientX: arguments[0], clientY: arguments[1] };
     for (const name of ['pointermove', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick'])
       el.dispatchEvent(name.startsWith('pointer') ? new PointerEvent(name, at) : new MouseEvent(name, at));`,
    word.x,
    word.y,
  );
  await until('the text beside', () => app.exec(`return document.querySelectorAll('[data-side-key]').length === 2 && document.activeElement?.closest?.('.ProseMirror')`), 10000);
  await sleep(500);
  // The word that was pressed twice is chosen: the words are written after it, and not in its place.
  await app.keys([Key.ArrowRight]);
  await remade(app, () => app.keys(' and the geese went over, crying, toward the south where the sun still was'));
  const after = await drawnBoxOf(note);
  const nowKept = (await hook(app, 'drawn()'))[0];
  // The page that has the letter it goes with, now that the text before it is longer.
  const letterPage = await app.execAsync(
    `const from = arguments[0];
     for (let n = 1; n <= window.__glaukopisPages.stamps().length; n++) {
       const map = await window.__glaukopisPages.map(n);
       for (const box of map.boxes) if (box.carries === 'text') for (const thing of box.things)
         if (thing.place.element === from.element && JSON.stringify(thing.place.steps) === JSON.stringify(from.steps) && thing.lines?.some((line) => line.words.some((w) => w[2] <= from.at && from.at < w[3]))) return n;
     }
     return null;`,
    { element: nowKept.element, steps: nowKept.from.steps, at: nowKept.from.at },
  );
  check('written before, it is still with the text it was dropped beside', after?.page === letterPage && after?.page >= 3 && nowKept.from?.at >= letter.at, JSON.stringify({ page: after?.page, letterPage, was: letter, now: nowKept.from }));
  await app.exec(`${scroller}.scrollTop = arguments[0]`, 0);
  await sleep(200);
  await app.execAsync(`const n = arguments[0]; const s = ${scroller}; const p = s.querySelector('[data-page="' + n + '"]'); if (p) s.scrollTop += p.getBoundingClientRect().top - s.getBoundingClientRect().top - 20;`, after?.page ?? 3);
  await drawn(app);
  await app.screenshot('borders-after-writing.png');
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('borders-failed.png').catch(() => {});
} finally {
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
