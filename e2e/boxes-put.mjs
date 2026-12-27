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
import { App, root, sleep } from './harness.mjs';
import { broughtIn, click, drawn, letGo, maps, pointer, remade, takenNow, until, wordAt, writeAt } from './on-pages.mjs';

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
const files = ['Harbour.jpg', 'Beach.svg'].map((name) => join(desk, name));
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), files[0]);
writeFileSync(files[1], '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="90"><rect width="120" height="90" fill="#d9b382"/></svg>');

const app = await App.launch({ width: 1440, height: 900, panel: true });
const shot = (what) => app.screenshot(`boxes-put-${what}.png`);
const undo = () => remade(app, () => app.keys(['Control', 'z']));
const drawnNow = () => app.exec(`return window.__glaukopisPages.drawn()`);
const mapOf = async (n) => (await maps(app, [n]))[0];
const boxOf = async (n, name) => (await mapOf(n)).boxes.find((box) => box.name === name);
/** What the boxes contain: the elements in *Boxes*. */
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
    'an image that is drawn over a text has a box of its own, with its element in Boxes, called as its file',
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
  const two = await Promise.all((await drawnNow()).map((other) => boxOf(1, other.box)));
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
  for (let i = 0; i < 5; i++) await app.keys(['Control', '+']);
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
