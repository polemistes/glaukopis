// Boxes and images put on the pages, and what holds them while they are: what the owner chose of the check
// (`docs/plans/chosen-from-the-check.md`, 62 to 65, 67, 78, 80 and 85).
//
// - An image that is drawn gets a box of its own, over a text too. One that is dropped goes into the text that it is let go
//   of on, at the line that is shown; into a box that has nothing in it or shows another; and beside these it gets a box.
//   One that is pasted goes into the box that is selected, into the text where the cursor is, and else gets a box.
//
// Screenshots in e2e/output/boxes-put-<what>.png.
//
//     node e2e/boxes-put.mjs

import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, Key, root, sleep } from './harness.mjs';
import { broughtIn, click, drawn, letGo, maps, pointer, remade, takenNow, until, wordAt, writeAt, placeSaid } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${ok || !detail ? '' : `  (${detail})`}`);
}
const near = (a, b, by = 1.5) => Math.abs(a - b) <= by;

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-boxes-put-'));
const prose = (n) => Array.from({ length: 60 }, (_, i) => ['sea', 'tide', 'moon', 'shore', 'wind'][(i * i + n) % 5]).join(' ');
let sea = '---\ntitle: The Sea\n---\n\n';
for (const [n, name] of ['Tides', 'Winds', 'Shores'].entries())
  sea += `# ${name}\n\n${Array.from({ length: 6 }, (_, p) => `Para${n}x${p} ${prose(n + p)}.\n\n`).join('')}`;
writeFileSync(join(desk, 'sea.md'), sea);
const chapter = (n) => `# Part ${n}\n\n${Array.from({ length: 30 }, (_, p) => `${prose(n + p)}.\n\n`).join('')}`;
writeFileSync(join(desk, 'long.md'), `---\ntitle: The Long Sea\n---\n\n${Array.from({ length: 30 }, (_, n) => chapter(n)).join('')}`);
const files = ['Harbour.jpg', 'Beach.svg'].map((name) => join(desk, name));
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), files[0]);
writeFileSync(files[1], '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="90"><rect width="120" height="90" fill="#d9b382"/></svg>');

const app = await App.launch({ width: 1440, height: 900, panel: true });
const shot = (what) => app.screenshot(`boxes-put-${what}.png`);
const undo = () => remade(app, () => app.keys(['Control', 'z']));
const drawnNow = () => app.exec(`return window.__glaukopisPages.drawn()`);
const mapOf = async (n) => (await maps(app, [n]))[0];
const boxOf = async (n, name) => (await mapOf(n)).boxes.find((box) => box.name === name);
/** What the boxes contain: the elements that were made for them. */
const inBoxes = () => app.exec(`return window.__glaukopisPages.inBoxes().map((one) => one.name)`);
const figures = () => app.exec(`return window.__glaukopisPages.figures()`);

/** A point of a page, in points, as a point of the window; the page is brought into view first. */
async function at(n, x, y) {
  for (let i = 0; i < 2; i++) {
    const there = await app.exec(
      `const s = document.querySelector('.pages-view .scroller'), b = s.getBoundingClientRect();
       const p = s.querySelector('[data-page="' + arguments[0] + '"]')?.getBoundingClientRect();
       const size = window.__glaukopisPages.sizes()[arguments[0] - 1];
       if (!p) return null;
       const to = { x: p.left + (arguments[1] / size[0]) * p.width, y: p.top + (arguments[2] / size[1]) * p.height };
       if (to.y > b.top + 20 && to.y < b.bottom - 20) return { x: Math.round(to.x), y: Math.round(to.y) };
       s.scrollTop += to.y - b.top - b.height / 2; return null;`,
      n,
      x,
      y,
    );
    if (there) return there;
    await sleep(250);
    await drawn(app);
  }
  throw new Error(`page ${n} is not in view`);
}

/** Files of the desk dragged to a point of the window, and let go of there. */
const dragged = (what, paths, to) =>
  app.execAsync(
    `const position = { x: arguments[1].x * devicePixelRatio, y: arguments[1].y * devicePixelRatio };
     const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event: 'tauri://drag-' + event, payload });
     for (const event of arguments[2]) await emit(event, { paths: arguments[0], position });`,
    paths,
    to,
    what,
  );
const over = async (paths, to) => {
  await dragged(['enter', 'over'], paths, to);
  await sleep(200);
  await dragged(['over'], paths, to);
  await sleep(150);
};
const drop = (paths, to) => remade(app, () => dragged(['drop'], paths, to));
const shown = () =>
  app.exec(
    `const one = document.querySelector('[data-drop-box]'); if (!one) return null;
     const r = one.getBoundingClientRect(); return { box: one.dataset.dropBox, line: !!one.dataset.dropLine, x: r.left, y: r.top, width: r.width, height: r.height };`,
  );

/** Presses at a point of the window and moves to another; it is let go of by `release`. */
const press = (a, b) =>
  pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x: a.x, y: a.y },
    { type: 'pointerDown', button: 0 },
    { type: 'pause', duration: 60 },
    ...[1, 2, 3, 4, 5, 6].map((i) => ({
      ...{ type: 'pointerMove', origin: 'viewport', duration: 30 },
      x: Math.round(a.x + ((b.x - a.x) * i) / 6),
      y: Math.round(a.y + ((b.y - a.y) * i) / 6),
    })),
  ]);
const release = async () => {
  await pointer(app, [{ type: 'pointerUp', button: 0 }]);
  await app.cmd('DELETE', '/actions');
};
async function choose(item) {
  await app.click('[data-pages-add]');
  await app.waitFor('.menu');
  await sleep(150);
  await app.clickText('.menu [role^="menuitem"]', item);
  await sleep(150);
}
/** Selects a box of a page in its middle, where nothing is over it. */
const select = async (n, name) => {
  await letGo(app);
  const { x, y, width, height } = await boxOf(n, name);
  await click(app, await at(n, x + width / 2, y + height / 2));
  return until('it to be selected', async () => ((await takenNow(app))?.is === 'box' ? takenNow(app) : null), 5000);
};
const paste = () => remade(app, () => app.keys(['Control', 'v']));

try {
  await app.installErrorHook();
  await broughtIn(app, 'The Sea', join(desk, 'sea.md'));
  await placeSaid(app);

  // ==== an image that is drawn ====

  let map = await mapOf(1);
  const text = map.boxes.find((box) => box.carries === 'text');
  await app.exec(`return window.__glaukopisAdding.picture(arguments[0])`, files[0]);
  await until('the image to be drawn', async () => (await app.attr('[data-pages-add]', 'data-pages-add')) === 'picture');
  await remade(app, async () => {
    await press(await at(1, text.x + 40, text.y + 120), await at(1, text.x + 200, text.y + 230));
    await release();
  });
  let [one] = await drawnNow();
  check(
    'an image that is drawn over a text has a box of its own, with an element of its own, called as its file',
    one?.said.carries?.element && (await inBoxes()).join() === 'Harbour',
    JSON.stringify([one, await inBoxes()]),
  );
  const { things } = (await mapOf(1)).boxes.find((box) => box.carries === 'text');
  check('and nothing of it is in the text', things.every((thing) => thing.kind === 'text'));
  await until('it to be selected', async () => (await takenNow(app))?.is === 'box');
  await shot('drawn');
  await undo();
  check('one undo takes it away', !(await drawnNow()).length && !(await inBoxes()).length);

  // ==== images that are dropped ====

  const word = await wordAt(app, 'Para0x1');
  const para = (await mapOf(1)).boxes.flatMap((box) => box.things)[3];
  await over([files[0]], { x: word.x, y: word.y - 4 });
  let line = await shown();
  await shot('over-a-text');
  check('over a text a line shows where it goes', line?.line && line.height < 4 && near(line.width, (para.width / text.width) * line.width, 3), JSON.stringify(line));
  await drop([files[0], files[1]], { x: word.x, y: word.y - 4 });
  const kinds = async (n = 1) => (await mapOf(n)).boxes.find((box) => box.carries === 'text').things.map((thing) => thing.kind);
  check('let go of there it stands in the text between the two paragraphs, and all that were dropped with it', (await kinds()).slice(0, 6).join() === 'text,text,text,picture,picture,text', (await kinds()).join());
  check('none of them has a box', !(await drawnNow()).length);
  await until('the last of them to be selected', async () => (await takenNow(app))?.is === 'thing', 5000).catch(() => {});
  check('the last of them is selected', (await takenNow(app))?.path.includes('Image'), JSON.stringify(await takenNow(app)));
  await shot('in-the-text');
  await undo();
  check('one undo takes them out', !(await figures()).length);

  const margin = await at(1, text.x / 2, text.y + 200);
  await over([files[0]], margin);
  line = await shown();
  check('beside the text a box is shown that comes', line && !line.line && line.box === '', JSON.stringify(line));
  await shot('beside');
  await drop([files[0]], margin);
  [one] = await drawnNow();
  const box = await boxOf(1, one.box);
  check('let go of there it has a box of its own', (await inBoxes()).join() === 'Harbour' && !!box, JSON.stringify([one, await inBoxes()]));
  await over([files[1]], await at(1, box.x + 10, box.y + 10));
  line = await shown();
  check('over a box that shows an image that box is marked', line?.box === one.box && !line.line, JSON.stringify(line));
  await drop([files[1]], await at(1, box.x + 10, box.y + 10));
  check('let go of there it takes the place of that', (await inBoxes()).join() === 'Beach' && (await drawnNow()).length === 1, JSON.stringify(await inBoxes()));
  await undo();
  await undo();

  // ==== images that are pasted: put on the clipboard as a file manager puts them there ====

  const library = await app.execAsync(`return (await window.__TAURI_INTERNALS__.invoke('files_list')).files.map(({ hash, name }) => ({ hash, name }))`).catch(() => []);
  const hash = library.find((file) => file.name === 'Harbour.jpg')?.hash;
  check('the image is among the files', !!hash, JSON.stringify(library));
  const copied = () => app.execAsync(`return await window.__TAURI_INTERNALS__.invoke('clipboard_files', { hashes: [arguments[0]] })`, hash);
  await copied();
  await letGo(app);
  await click(app, await at(1, text.x / 2, text.y + 60));
  await paste();
  [one] = await drawnNow();
  check('pasted with a page selected it has a box of its own', (await drawnNow()).length === 1 && (await inBoxes()).join() === 'Harbour', JSON.stringify([await drawnNow(), await inBoxes()]));
  await shot('pasted');
  await paste();
  const two = (await Promise.all((await drawnNow()).map((other) => boxOf(1, other.box)))).sort((a, b) => a.x - b.x);
  check('pasted again it is there once more, a little aside', two.length === 2 && two[1].x > two[0].x + 5 && two[1].y > two[0].y + 5, JSON.stringify(two.map(({ x, y }) => [x, y])));
  await undo();
  await undo();
  check('each is one step of undo', !(await drawnNow()).length && !(await inBoxes()).length);

  await letGo(app);
  await click(app, await wordAt(app, 'Para0x2'));
  await until('the text box to be selected', async () => (await takenNow(app))?.is === 'box');
  await paste();
  const last = (await mapOf(1)).boxes.find((box) => box.carries === 'text').things.at(-1).place;
  const found = (await maps(app)).flatMap((map) => map.boxes.flatMap((box) => box.things)).find((thing) => thing.kind === 'picture')?.place;
  check(
    'pasted with a text box selected it is in the text, after what stands there',
    !(await drawnNow()).length && found?.element === last.element && found.steps[0].block === last.steps[0].block + 1,
    JSON.stringify([last, found]),
  );
  const seen = await until('it to be selected', async () => ((await takenNow(app))?.is === 'thing' ? takenNow(app) : null), 5000).catch(() => null);
  check('and it is selected, and in view on the page it came to', seen?.path.includes('Image') && Number(await app.exec(`return document.querySelector('[data-pages-tools] input')?.value`)) === 2, JSON.stringify([seen?.path, await app.exec(`return document.querySelector('[data-pages-tools] input')?.value`)]));
  await shot('pasted-in-a-box');
  await undo();

  await choose('Text box');
  await remade(app, async () => {
    await press(await at(1, text.x + 40, text.y + 120), await at(1, text.x + 200, text.y + 230));
    await release();
  });
  [one] = await drawnNow();
  await until('the cursor to be in it', () => app.exec(`return !!document.querySelector('[data-pen]')`));
  await letGo(app);
  await select(1, one.box);
  await paste();
  check('pasted with a box selected that has nothing in it, that contains it', (await inBoxes()).join() === 'Harbour' && (await drawnNow()).length === 1);
  await undo();
  await undo();

  // In a box that was just drawn the cursor waits for the first letter.
  await choose('Text box');
  await remade(app, async () => {
    await press(await at(1, text.x + 40, text.y + 120), await at(1, text.x + 200, text.y + 230));
    await release();
  });
  await until('the cursor to be in it', () => app.exec(`return !!document.querySelector('[data-pen]')`));
  await paste();
  check('pasted where the cursor waits in a box that was just drawn, that contains it', (await figures()).length === 1 && (await drawnNow()).length === 1);
  await letGo(app);
  await undo();
  await undo();
  check('and two undos take both away', !(await figures()).length && !(await drawnNow()).length, JSON.stringify([await figures(), await drawnNow()]));

  await letGo(app);
  await writeAt(app, await wordAt(app, 'Para0x2'));
  await paste();
  check('pasted where one writes it is in the text at the cursor', (await figures()).length === 1 && !(await drawnNow()).length);
  await undo();

  // By the menu of a right click, and by the panel.
  const menu = async (to) => {
    await app.exec(
      `const at = { bubbles: true, cancelable: true, view: window, clientX: arguments[0], clientY: arguments[1], button: 2 };
       document.elementFromPoint(arguments[0], arguments[1]).dispatchEvent(new MouseEvent('contextmenu', at));`,
      to.x,
      to.y,
    );
    await app.waitFor('.menu');
    await sleep(150);
  };
  await letGo(app);
  const into = await wordAt(app, 'Para0x2');
  await writeAt(app, into);
  await menu(into);
  await remade(app, () => app.clickText('.menu [role^="menuitem"]', 'Paste'));
  check('so it is by the menu there', (await figures()).length === 1 && !(await drawnNow()).length);
  await undo();
  await letGo(app);
  await menu(await at(1, text.x / 2, text.y + 60));
  await remade(app, () => app.clickText('.menu [role^="menuitem"]', 'Paste'));
  check('and by the menu of the page it has a box', (await figures()).length === 1 && (await drawnNow()).length === 1);
  await undo();

  // ==== the images of the document pane ====

  await writeAt(app, await wordAt(app, 'Para0x2'));
  await paste();
  await letGo(app);
  await app.keys(['Control', 'Shift', 'p']);
  const small = await until('the image in the pane', () =>
    app.exec(
      `const one = document.querySelector('[data-beside-text] .list [data-hash]'); if (!one) return null;
       const r = one.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`,
    ), 5000).catch(() => null);
  check('the pane has the image', !!small);
  if (small) {
    await drawn(app);
    const to = await wordAt(app, 'Para0x4');
    await press(small, { x: to.x, y: to.y - 3 });
    await sleep(200);
    await shot('from-the-pane');
    line = await shown();
    await remade(app, release);
    check('dragged from the pane into the text it is in that, at the line', line?.line && (await figures()).length === 2 && !(await drawnNow()).length, JSON.stringify(line));
    await undo();
  }
  await app.keys(['Control', 'Shift', 'p']);
  await sleep(300);
  await undo();

  // ==== placed from other edges (62), and all boxes of a text (63) ====

  await letGo(app);
  await choose('Text box');
  await remade(app, async () => {
    await press(await at(1, text.x + 40, text.y + 120), await at(1, text.x + 200, text.y + 230));
    await release();
  });
  [one] = await drawnNow();
  await until('the cursor to be in it', () => app.exec(`return !!document.querySelector('[data-pen]')`));
  await remade(app, () => app.keys('The owl.'));
  await letGo(app);
  await select(1, one.box);
  const stands = async (name = one.box, n = 1) => {
    const { x, y, width, height } = await boxOf(n, name);
    return [x, y, width, height].map((so) => Math.round(so * 10) / 10);
  };
  const was = await stands();
  const saidOf = async () => (await drawnNow()).find((other) => other.box === one.box).said;
  const before = await saidOf();
  await app.panel.choose('from', 'page');
  await until('it to be said', async () => (await saidOf()).from === 'page');
  await drawn(app);
  const after = await saidOf();
  check('placed from the edges of the page a box stays where it is, and the numbers are others', (await stands()).join() === was.join() && near(after.inner, before.inner + text.x) && near(after.top, before.top + text.y), JSON.stringify([was, await stands(), before, after]));
  await shot('placed-from');

  // Its text goes on in another box, which is wider.
  await app.panel.do('goOn');
  await remade(app, async () => {
    await press(await at(1, text.x + 60, text.y + 300), await at(1, text.x + 300, text.y + 400));
    await release();
  });
  const all = await drawnNow();
  const other = all.find((two) => two.box !== one.box).box;
  await app.panel.applies('All boxes of “The owl”');
  await sleep(300);
  const wide = async () => [(await boxOf(1, one.box)).width, (await boxOf(1, other)).width];
  const wides = await wide();
  await remade(app, () => app.panel.more('boxWidth'));
  const wider = await wide();
  check('with all boxes of a text, + makes each a little wider than it is', wides[1] > wides[0] + 20 && wider.every((so, i) => near(so, wides[i] + 72 / 25.4, 0.1)), JSON.stringify([wides, wider]));
  await undo();
  check('one undo has both as they were', (await wide()).every((so, i) => near(so, wides[i], 0.1)));

  // ==== a line of Layers (64) ====

  await letGo(app);
  for (let i = 0; i < 14; i++) await app.keys(['Control', '+']);
  await app.exec(`document.querySelector('.pages-view .scroller').scrollTop = 0`);
  await sleep(300);
  await drawn(app);
  const isSeen = () =>
    app.exec(
      `const s = document.querySelector('.pages-view .scroller').getBoundingClientRect();
       const p = document.querySelector('[data-page="1"]').getBoundingClientRect(), size = window.__glaukopisPages.sizes()[0];
       const top = p.top + (arguments[0] / size[1]) * p.height; return top > s.top && top < s.bottom;`,
      down,
    );
  const low = await boxOf(1, other);
  const down = low.y + low.height / 2;
  const outOfView = !(await isSeen());
  await app.panel.layer(other);
  await sleep(300);
  check('a line of Layers that is pressed brings its box into view', outOfView && (await isSeen()), JSON.stringify([outOfView, await isSeen()]));
  await shot('layers');

  // ==== Enter puts what is chosen in Add in the middle (78), and Alt lets go of all that takes hold (80) ====

  await letGo(app);
  await app.keys(['Control', '0']);
  await sleep(400);
  await drawn(app);
  const names = async () => (await drawnNow()).map((one) => one.box);
  const were = await names();
  await choose('Shape');
  await remade(app, () => app.press('Enter'));
  const [put] = (await names()).filter((name) => !were.includes(name));
  const shape = put && (await boxOf(1, put));
  const middleSeen = await app.exec(
    `const s = document.querySelector('.pages-view .scroller').getBoundingClientRect(), p = document.querySelector('[data-page="1"]').getBoundingClientRect();
     const size = window.__glaukopisPages.sizes()[0], scale = p.height / size[1];
     return { x: size[0] / 2, y: ((Math.max(p.top, s.top) + Math.min(p.bottom, s.bottom)) / 2 - p.top) / scale };`,
  );
  check(
    'Enter after Add › Shape puts one in the middle of what is seen of the page, half as wide as the text',
    shape && near(shape.x + shape.width / 2, middleSeen.x, 3) && near(shape.y + shape.height / 2, middleSeen.y, 3) && near(shape.width, text.width / 2),
    JSON.stringify([shape && [shape.x, shape.y, shape.width, shape.height], middleSeen]),
  );
  await until('it to be selected', async () => (await takenNow(app))?.is === 'box');
  await shot('by-enter');

  /** The box that was put there dragged so that its left side comes so near the left margin, with a key held. */
  const nearMargin = async (key) => {
    const box = await boxOf(1, put);
    const from = await at(1, box.x + box.width / 2, box.y + box.height / 2);
    const to = await at(1, text.x + 3 + box.width / 2, box.y + box.height / 2 + 60);
    const hold = (type) => app.cmd('POST', '/actions', { actions: [{ type: 'key', id: 'held', actions: [{ type, value: key }] }] });
    if (key) await hold('keyDown');
    await press(from, to);
    const lines = await app.exec(`return document.querySelectorAll('[data-held-x], [data-held-y]').length`);
    await shot(key ? 'free' : 'held');
    await remade(app, () => pointer(app, [{ type: 'pointerUp', button: 0 }]));
    if (key) await hold('keyUp');
    await app.cmd('DELETE', '/actions');
    return { x: (await boxOf(1, put)).x, lines };
  };
  let far = await nearMargin();
  check('dragged near the margin it takes hold of that', near(far.x, text.x, 0.1) && far.lines > 0, JSON.stringify([far, text.x]));
  await undo();
  far = await nearMargin(Key.Alt);
  check('and with Alt held it does not', near(far.x, text.x + 3, 1) && !near(far.x, text.x, 0.5) && far.lines === 0, JSON.stringify([far, text.x]));
  await undo();
  await undo();

  // ==== the margins at a fold (65) ====

  await remade(app, () => app.exec(`window.__glaukopisPages.design({ 'pages/text/panels': [300, 295], 'pages/text/fold': 30 })`));
  map = await mapOf(1);
  check('a folded page tells of the margins at its folds', map.foldMargins?.length === 2 && near(map.foldMargins[0], map.foldMargins[1] - 60, 0.1), JSON.stringify(map.foldMargins));
  await letGo(app);
  await choose('Text box');
  const [before_] = map.foldMargins;
  await press(await at(1, before_ - 120, 300), await at(1, before_ + 3, 380));
  check('what is drawn takes hold of them', (await app.exec(`return document.querySelectorAll('[data-held-x]').length`)) > 0);
  await shot('at-a-fold');
  await remade(app, release);
  const last2 = (await names()).at(-1);
  const folded = (await mapOf(1)).boxes.find((box) => box.drawn && box.y > 290 && near(box.y, 300, 3));
  check('and its side stands there', folded && near(folded.x + folded.width, before_, 0.1), JSON.stringify([last2, folded && [folded.x, folded.width], before_]));
  await letGo(app);
  await undo();
  await undo();

  // ==== a page added while an empty one is in view (65), and all pages (67, 78) ====

  await remade(app, () => app.exec(`window.__glaukopisPages.design({ 'uses/level-2/begins': 'right' })`));
  const laidNow = () => app.exec(`return window.__glaukopisPages.laid().map((one) => !!one)`);
  const goTo = async (n) => {
    await app.exec(
      `const f = document.querySelector('[data-pages-tools] input'); f.focus(); f.value = arguments[0];
       f.dispatchEvent(new Event('input', { bubbles: true })); f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));`,
      String(n),
    );
    await sleep(500);
    await drawn(app);
  };
  const all2 = await laidNow();
  const empty = all2.indexOf(false) + 1;
  check('there is a page that is left empty before a chapter', empty > 1, JSON.stringify(all2));
  await letGo(app);
  await goTo(empty);
  await click(app, await at(empty, 30, 300));
  await until('the empty page to be selected', async () => (await takenNow(app))?.is === 'page');
  check('Add page can be done with it', await app.panel.can('add'));
  // It looks as the empty one did: whether it is there is told by what each page is.
  await app.panel.do('add');
  await sleep(200);
  if (await app.exists('.menu')) await app.clickText('.menu [role^="menuitem"]', 'After this page');
  const more = await until('the new page', async () => {
    const now = await laidNow();
    return now.join() !== all2.join() ? now : null;
  });
  check('and the new page stands where the empty one stood', more[empty - 1] === true && more.length === all2.length, JSON.stringify([all2, more]));
  await drawn(app);
  await shot('after-an-empty-page');
  await app.keys(['Control', 'z']);
  await until('the empty page again', async () => (await laidNow()).join() === all2.join());

  await letGo(app);
  await app.keys(['Control', 'Shift', 'a']);
  await app.waitFor('[data-all-pages]');
  await sleep(500);
  const markedNow = () => app.exec(`return window.__glaukopisAllPages.marked()`);
  const first = await markedNow();
  await app.press('ArrowRight');
  await sleep(150);
  const second = await markedNow();
  const focused = await app.exec(`return document.activeElement?.closest('[data-all-page]')?.dataset.allPage`);
  check('in All pages an arrow goes to the next page, which has the keys', second === first + 1 && Number(focused) === second, JSON.stringify([first, second, focused]));
  await app.press('ArrowLeft');
  await sleep(150);
  check('and back', (await markedNow()) === first);
  await shot('all-pages');
  // Two pages of one's own, of which the first is moved past the second.
  const own = async () => (await app.exec(`return window.__glaukopisPages.laid().map((one) => !!one?.own)`)).flatMap((is, i) => (is ? [i + 1] : []));
  const designs = async () => (await maps(app, await own())).map((map) => map.design);
  for (let i = 0; i < 2; i++) {
    await app.exec(`window.__glaukopisPages.lay(3, { do: 'after', id: arguments[0] })`, `mine${i}`);
    await until('the page', async () => (await own()).length === i + 1);
  }
  const [mine, order] = [await own(), await designs()];
  for (let i = 0; i < 20 && (await markedNow()) !== mine[0]; i++) {
    await app.press((await markedNow()) < mine[0] ? 'ArrowRight' : 'ArrowLeft');
    await sleep(80);
  }
  await app.keys([Key.Alt, Key.ArrowRight]);
  const other2 = [...order].reverse().join();
  const moved = await until('the page to be moved', async () => (await designs()).join() === other2, 8000).catch(() => false);
  await sleep(300);
  check('Alt with an arrow moves the page there, which has the keys still', moved && (await markedNow()) === mine[1], JSON.stringify([mine, order, await designs(), await markedNow()]));
  await app.keys(['Control', 'z']);
  const back = await until('it to be back', async () => (await designs()).join() === order.join(), 8000).catch(() => false);
  check('one undo has it where it was', back);

  // Of a long document the page in the middle stays there as the window is made narrower and wider again.
  await app.home();
  await broughtIn(app, 'The Long Sea', join(desk, 'long.md'));
  await app.keys(['Control', 'Shift', 'a']);
  await app.waitFor('[data-all-pages]');
  await sleep(500);
  const inMiddle = () =>
    app.exec(
      `const s = document.querySelector('[data-all-scroller]').getBoundingClientRect(), y = s.top + s.height / 2;
       const off = (p) => { const b = p.getBoundingClientRect(); return Math.abs(b.top + b.height / 2 - y); };
       const all = [...document.querySelectorAll('[data-all-page]')].map((p) => [Number(p.dataset.allPage), off(p)]);
       const least = Math.min(...all.map(([, so]) => so));
       return all.filter(([, so]) => so < least + 2).map(([n]) => n);`,
    );
  await app.exec(`const s = document.querySelector('[data-all-scroller]'); s.scrollTop = s.scrollHeight * 0.6;`);
  await sleep(600);
  const rowOf = await inMiddle();
  const kept = [];
  for (const width of [1100, 900, 1300]) {
    await app.cmd('POST', '/window/rect', { width, height: 900 });
    await sleep(700);
    kept.push(await inMiddle());
    if (width === 900) await shot('all-pages-narrow');
  }
  check(
    'the page in the middle of All pages stays there as the window is made narrower and wider',
    kept.every((row) => row.some((n) => rowOf.includes(n))) && kept.some((row) => row.length !== rowOf.length),
    JSON.stringify([rowOf, kept]),
  );

  const errors = await app.pageErrors();
  check('no errors in the page', !errors.length, errors.join(' | '));
} catch (error) {
  check('the script ran to its end', false, error.stack);
  await shot('failed').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length}`);
process.exit(failed.length ? 1 : 0);
