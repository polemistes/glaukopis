// Things are moved, resized and deleted alike (piece 8 of `docs/plans/working-with-the-pages.md`), each once in the
// program. A box that is not taken is dragged at once; what is dragged up or down keeps its place across, and with
// Shift it goes straight; a box that stands turned, the box of the main text, and several together; the middle of the
// page, and the arrow keys. In front of all, and behind. Cut, copied and put there again: a box with its text, several,
// an image, a table and an equation of a text, a page, and a box in another project. Deleted: each of them, an image
// with its caption. What is added is drawn with a cross, and with Shift as wide as it is high. Each is one step of undo.
// Screenshots in e2e/output/alike-<what>.png.
//
//     node e2e/alike.mjs
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, Key, root, sleep } from './harness.mjs';
import {
  boxWords,
  broughtIn,
  click,
  drawn,
  letGo,
  maps,
  placeSaid,
  remade,
  scroller,
  takenNow,
  thingsOn,
  until,
} from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}
const near = (a, b, by = 1.5) => Math.abs(a - b) <= by;
const MM = 72 / 25.4;

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-alike-'));
const told = (id, count) =>
  Array.from(
    { length: count },
    (_, p) =>
      `${id}${p} begins, ${'and the water came in over the stones as the moon drew it. '.repeat(3 + (p % 3))}`,
  ).join('\n\n');
writeFileSync(
  join(desk, 'sea.md'),
  `---\ntitle: The Sea\n---\n\n# The tides\n\n${told('Tide', 2)}\n\n![Harbourwords at noon](Harbour.jpg)\n\n${told('Neap', 1)}\n\n| Dog | Weight |\n| --- | --- |\n| Kvik | heavy |\n\n: Tablewords\n\n$$a = b + c$$\n\n${told('Ebb', 9)}\n\n# A note\n\nNotewords stand by themselves.\n\n# The winds\n\n${told('Wind', 14)}\n`,
);
writeFileSync(
  join(desk, 'land.md'),
  `---\ntitle: The Land\n---\n\n# The hills\n\n${told('Hill', 6)}\n`,
);
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(desk, 'Harbour.jpg'));

const app = await App.launch({ width: 1440, height: 1000, panel: true });
const hook = (call, ...args) =>
  app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);

/** A point of a page, in points, as one of the window; the page is brought into view first. */
const at = async (n, x, y) => {
  const [width, height] = (await hook('sizes()'))[n - 1];
  await until(`page ${n} to be shown`, () =>
    app.exec(
      `const s = ${scroller}, p = s.querySelector('[data-page="' + arguments[0] + '"]');
       if (!p) { s.scrollTop += 500; return false; } return true;`,
      n,
    ),
  );
  const where = () =>
    app.exec(
      `const p = ${scroller}.querySelector('[data-page="' + arguments[0] + '"]').getBoundingClientRect(), s = ${scroller}.getBoundingClientRect();
       return { x: Math.round(p.left + arguments[1] * p.width), y: Math.round(p.top + arguments[2] * p.height), top: s.top, bottom: s.bottom, k: p.height };`,
      n,
      x / width,
      y / height,
    );
  let now = await where();
  if (now.y < now.top + 60 || now.y > now.bottom - 60) {
    await app.exec(`${scroller}.scrollTop += arguments[0]`, now.y - (now.top + now.bottom) / 2);
    await sleep(300);
    await drawn(app);
    now = await where();
  }
  return { x: now.x, y: now.y, k: now.k / height };
};

/** A drag from a point by so many points, with Shift held or not; what is shown on the way, and then the pages made with it. */
const drag = async (from, [dx, dy], { shift = false, shot = null, look = null } = {}) => {
  const [x, y] = [Math.round(dx * from.k), Math.round(dy * from.k)];
  const steps = [1, 2, 3, 4].map((i) => ({
    type: 'pointerMove',
    origin: 'viewport',
    x: from.x + Math.round((x * i) / 4),
    y: from.y + Math.round((y * i) / 4),
    duration: 40,
  }));
  const held = async (actions) => {
    const sources = [
      { type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions },
    ];
    const down = { type: 'keyDown', value: Key.Shift };
    if (shift) sources.push({ type: 'key', id: 'keyboard', actions: [{ type: 'pause' }, down] });
    await app.cmd('POST', '/actions', { actions: sources });
  };
  await held([
    { type: 'pointerMove', origin: 'viewport', x: from.x, y: from.y },
    { type: 'pointerDown', button: 0 },
    ...steps,
  ]);
  await sleep(250);
  const shown = await app.exec(`return {
    told: document.querySelector('[data-dragged-told], [data-coming-size]')?.textContent.trim() ?? '',
    all: document.querySelectorAll('[data-dragged-to]').length,
    lines: document.querySelectorAll('[data-held-x], [data-held-y]').length,
    look: ${look ?? 'null'},
  }`);
  if (shot) await app.screenshot(`alike-${shot}.png`);
  await remade(app, async () => {
    await held([{ type: 'pointerUp', button: 0 }]);
    await app.cmd('DELETE', '/actions');
  });
  return shown;
};
const undo = () => remade(app, () => app.keys(['Control', 'z']));
const keys = (...chord) => remade(app, () => app.keys(chord));
/** What is done and changes nothing on the pages. */
const quietly = async (...chord) => {
  await app.keys(chord);
  await sleep(500);
};

const boxOf = async (name) => {
  for (const [i, map] of (await maps(app)).entries()) {
    const box = map.boxes.find((one) => one.name === name);
    if (box) return { page: i + 1, order: map.boxes.indexOf(box), ...box };
  }
  return null;
};
const named = async () =>
  (await maps(app)).flatMap((map, i) => map.boxes.map((box) => ({ page: i + 1, ...box })));
const draw = async (n, said) => {
  let name;
  await remade(app, async () => (name = await hook('draw(arguments[0], arguments[1])', n, said)));
  return name;
};
/** All that stands where: the undo takes back every bit of it. */
const whole = async () =>
  JSON.stringify(
    (await maps(app)).map((map) =>
      map.boxes.map(({ name, x, y, width, height, said, things }) => [
        ...[name, x, y, width, height, said],
        things.length,
      ]),
    ),
  );
const same = async (what, before) => {
  await undo();
  check(`${what}: one undo takes it back`, (await whole()) === before);
};
/** Takes a box by a click in it: a further one would be for what is in it, so nothing is taken before; with Shift it is taken too. */
const take = async (name, shift = false) => {
  if (!shift) await letGo(app);
  const box = await boxOf(name);
  const point = await at(box.page, box.x + box.width / 2, box.y + Math.min(6, box.height / 2));
  if (!shift) await click(app, point);
  else
    await app.cmd('POST', '/actions', {
      actions: [
        {
          type: 'key',
          id: 'keyboard',
          actions: [
            { type: 'keyDown', value: Key.Shift },
            ...Array(4).fill({ type: 'pause' }),
            { type: 'keyUp', value: Key.Shift },
          ],
        },
        {
          type: 'pointer',
          id: 'mouse',
          parameters: { pointerType: 'mouse' },
          actions: [
            { type: 'pause' },
            { type: 'pointerMove', origin: 'viewport', x: point.x, y: point.y },
            { type: 'pointerDown', button: 0 },
            { type: 'pointerUp', button: 0 },
          ],
        },
      ],
    });
  await sleep(300);
  return box;
};
const inside = async (name) => {
  const box = await boxOf(name);
  return at(box.page, box.x + box.width / 2, box.y + box.height / 2);
};
/** A thing of the text by a word that stands in or beside it, taken by clicks. */
const thing = async (kind) => {
  for (const [i, map] of (await maps(app)).entries())
    for (const box of map.boxes)
      for (const one of box.things)
        if (one.kind === kind && one.width > 20) return { page: i + 1, box, ...one };
  return null;
};
const takeThing = async (kind, is) => {
  await letGo(app);
  const one = await thing(kind);
  const point = await at(one.page, one.x + one.width / 2, one.y + one.height / 2);
  for (let i = 0; i < 3 && (await takenNow(app))?.is !== is; i++) await click(app, point);
  return one;
};
const count = async (kind) =>
  (await maps(app)).reduce(
    (n, map) =>
      n + map.boxes.flatMap((box) => box.things).filter((one) => one.kind === kind).length,
    0,
  );
const has = async (word) => (await thingsOn(app)).filter((one) => one.words.includes(word)).length;

try {
  await app.installErrorHook();
  await broughtIn(app, 'The Sea', join(desk, 'sea.md'));
  const note = (await thingsOn(app)).find((one) => one.words.includes('Notewords')).place.element;
  const empty = { carries: 'nothing', empty: true, away: 6, width: 90, height: 60 };
  const page = (await hook('sizes()'))[0];

  // ==== moved ====
  const grey = await draw(1, { ...empty, inner: 20, top: 380, ground: '#d8d2c4' });
  let was = await whole();
  let box = await boxOf(grey);
  let shown = await drag(await inside(grey), [70, 45], { shot: 'dragged' });
  let now = await boxOf(grey);
  check(
    'a box that is not taken is dragged at once, and is taken then',
    near(now.x, box.x + 70, 7) && near(now.y, box.y + 45, 7) && (await takenNow(app))?.is === 'box',
    `${now.x - box.x} ${now.y - box.y}`,
  );
  check('where it would stand is told on the way', /mm/.test(shown.told), shown.told);
  await same('a drag', was);

  await letGo(app);
  await take(grey);
  await drag(await inside(grey), [4, 70]);
  now = await boxOf(grey);
  check(
    'dragged up or down it keeps its place across',
    now.x === box.x && near(now.y, box.y + 70, 7),
    `${now.x - box.x} ${now.y - box.y}`,
  );
  await undo();
  await drag(await inside(grey), [90, 50], { shift: true });
  now = await boxOf(grey);
  check(
    'with Shift it goes straight',
    near(now.x, box.x + 90, 7) && now.y === box.y,
    `${now.x - box.x} ${now.y - box.y}`,
  );
  await undo();

  // ---- by its corner, and by the keys ----
  const corner = async (name, handle) => {
    const r = await app.exec(
      `const r = document.querySelector('[data-box-handle="' + arguments[0] + '"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`,
      handle,
    );
    const { k } = await inside(name);
    return { ...r, k };
  };
  await take(grey);
  await drag(await corner(grey, 'foot-right'), [40, 30]);
  now = await boxOf(grey);
  check(
    'a corner makes it larger, and the one over against it stays',
    near(now.width, 130, 7) && near(now.height, 90, 7) && now.x === box.x && now.y === box.y,
    `${now.width} by ${now.height}`,
  );
  await same('a corner dragged', was);
  await take(grey);
  await app.press('ArrowRight');
  await app.press('ArrowRight');
  await remade(app, () => app.keys([Key.Shift, Key.ArrowDown]));
  await until('the keys to have moved it', async () =>
    near((await boxOf(grey)).y, box.y + 10 * MM, 0.3),
  );
  now = await boxOf(grey);
  check(
    'the arrow keys move it a millimetre, and with Shift ten',
    near(now.x, box.x + 2 * MM, 0.3) && near(now.y, box.y + 10 * MM, 0.3),
    `${((now.x - box.x) / MM).toFixed(2)} mm across, ${((now.y - box.y) / MM).toFixed(2)} down`,
  );
  await same('the arrow keys one after another', was);

  // ---- to the middle of its page ----
  await take(grey);
  const centre = (along) => app.panel.within(`[data-centre-along="${along}"]`);
  await app.panel.group('places');
  await remade(app, () => app.click(centre('x')));
  await remade(app, () => app.click(centre('y')));
  now = await boxOf(grey);
  check(
    'Centre on page puts it in the middle, across and up and down',
    near(now.x + now.width / 2, page[0] / 2, 0.1) && near(now.y + now.height / 2, page[1] / 2, 0.1),
    `${now.x + now.width / 2} ${now.y + now.height / 2}`,
  );
  check(
    'and is grey there',
    await app.exec(`return document.querySelector(arguments[0]).disabled`, centre('x')),
  );
  await app.screenshot('alike-centre.png');
  await undo();
  await undo();

  // ---- turned ----
  const turned = await draw(1, { ...empty, inner: 220, top: 420, turn: 30, ground: '#c4d2d8' });
  was = await whole();
  box = await boxOf(turned);
  await drag(await inside(turned), [0, 60]);
  now = await boxOf(turned);
  check(
    'what stands turned is moved',
    near(now.y, box.y + 60, 7) && now.turn === 30,
    `${now.y - box.y}`,
  );
  await undo();
  await take(turned);
  // The corner over against a handle, where the page has it.
  const cornerOf = ({ x, y, width, height, turn = 0 }, sx, sy) => {
    const a = (turn * Math.PI) / 180;
    const [dx, dy] = [(sx * width) / 2, (sy * height) / 2];
    return [
      x + width / 2 + dx * Math.cos(a) - dy * Math.sin(a),
      y + height / 2 + dx * Math.sin(a) + dy * Math.cos(a),
    ];
  };
  await drag(await corner(turned, 'foot-right'), [20, 45], { shot: 'turned' });
  now = await boxOf(turned);
  const [one, other] = [cornerOf(box, -1, -1), cornerOf(now, -1, -1)];
  check(
    'and is made larger along its own sides, from the corner that stays',
    now.width > box.width + 20 &&
      now.height > box.height + 15 &&
      near(one[0], other[0], 0.2) &&
      near(one[1], other[1], 0.2),
    `${now.width} by ${now.height}; ${one.map(Math.round)} and ${other.map(Math.round)}`,
  );
  await same('what stands turned made larger', was);

  // ---- the box of the main text, as any other ----
  await letGo(app);
  const main = (await maps(app))[0].boxes.find((one) => one.carries === 'text').name;
  const text = await take(main);
  check('the box of the main text has handles', await app.exists('[data-box-handle="top"]'));
  await drag(await at(1, text.x + 30, text.y + 30), [0, 40], { shot: 'main' });
  now = await boxOf(main);
  check(
    'it is moved by its inside',
    near(now.y, text.y + 40, 7) && now.x === text.x && near(now.height, text.height, 0.1),
    `${now.y - text.y} down, ${now.height} high`,
  );
  await same('the main text moved', was);
  await take(main);
  await drag(await corner(main, 'left'), [50, 0]);
  now = await boxOf(main);
  check(
    'and made narrower by its side',
    near(now.width, text.width - 50, 7),
    `${now.width} of ${text.width}`,
  );
  await undo();
  await app.panel.applies('This page');
  await remade(app, () => app.panel.do('delete'));
  let first = (await maps(app))[0];
  const stays = (...all) => all.every((name) => first.boxes.some((one) => one.name === name));
  check(
    'deleted from its page, that stays with what else it has, and the text goes on in the next',
    first.own && !stays(main) && stays(grey, turned) && (await has('Tide0')) === 1,
    JSON.stringify(first.boxes.map(({ name, carries }) => [name, carries])),
  );
  await app.screenshot('alike-main-deleted.png');
  await same('the main text deleted', was);
  await letGo(app);

  // ---- a box of the design: taken out of one page, where Layers puts it back ----
  const stamp = await boxWords(app, 'Stampwords');
  await remade(app, () =>
    hook('design(arguments[0])', {
      'pages/text/boxes/stamp': { ...stamp, inner: 0, foot: -40, width: 120, height: 20 },
    }),
  );
  was = await whole();
  const stamped = async () =>
    (await maps(app)).slice(0, 2).map((map) => map.boxes.some((one) => one.name === 'stamp'));
  await take('stamp');
  await keys(Key.Delete);
  check(
    'a box of the design is deleted from its page alone',
    JSON.stringify(await stamped()) === '[false,true]',
    JSON.stringify(await stamped()),
  );
  const outOf = app.panel.within('[data-taken-out="stamp"]');
  await app.waitFor(outOf);
  await app.screenshot('alike-taken-out.png');
  await remade(app, () => app.click(outOf));
  check('and Layers puts it back', (await whole()) === was);
  await take('stamp');
  await keys(Key.Delete);
  await take(main);
  await app.panel.applies('This page');
  await remade(app, () => app.panel.do('delete'));
  first = (await maps(app))[0];
  check(
    'where the text then goes from the page, what was taken out of it stays out, and is on the next',
    first.own && !stays('stamp') && stays(grey) && (await stamped())[1],
    JSON.stringify(first.boxes.map(({ name }) => name)),
  );
  await undo();
  await undo();
  await undo();
  await undo();
  check('undone, it is as it was', (await whole()) === was);

  // ---- one that begins on a page whose main text then goes ----
  await take(grey);
  await remade(app, () => app.panel.applies('From here on'));
  const mine = await boxOf(grey);
  const withGrey = async () => {
    const is = (one) => one.carries === 'nothing' && near(one.width, 90) && near(one.y, mine.y);
    return (await maps(app)).map((map) => Number(map.boxes.some(is))).join('');
  };
  const everywhere = await withGrey();
  check('a box is on all pages from the first', /^11+$/.test(everywhere), everywhere);
  await letGo(app);
  await take(main);
  await app.panel.applies('This page');
  await remade(app, () => app.panel.do('delete'));
  await app.screenshot('alike-begins.png');
  const [mainless] = await maps(app);
  check(
    'the main text deleted from that page, the box begins there still, and is on those after it',
    !mainless.boxes.some((one) => one.name === main) && /^11+$/.test(await withGrey()),
    await withGrey(),
  );
  await undo();
  await undo();
  check('undone, it is as it was before', (await whole()) === was);
  // A page that was added for the text has its box as long as the text goes on.
  await letGo(app);
  await click(app, await at(2, text.x + text.width / 2, text.y + 6));
  await app.panel.applies('This page');
  check(
    'the box of the text is not deleted from a page that is there for it alone',
    (await app.panel.can('delete')) === false,
  );
  await letGo(app);

  // ==== in front, and behind ====
  const words = await draw(1, {
    carries: { element: note },
    inner: 60,
    top: 400,
    width: 150,
    height: 70,
    away: 6,
    ground: '#ffffff',
    border: '#333333',
    borderWidth: 1,
    inset: 5,
  });
  was = await whole();
  const last = async () => (await maps(app))[0].boxes.at(-1).name;
  await take(grey);
  await remade(app, () => app.panel.do('front'));
  check('brought to the front it is drawn last', (await last()) === grey);
  check('and is there already', (await app.panel.can('front')) === false);
  await app.screenshot('alike-front.png');
  await remade(app, () => app.panel.do('back'));
  check('sent to the back it is drawn first', (await maps(app))[0].boxes[0].name === grey);
  await undo();
  await undo();
  check('undone, they lie as they did', (await whole()) === was);

  // ==== copied, cut and put there again ====
  await take(words);
  await quietly(Key.Control, 'c');
  await keys(Key.Control, 'v');
  let more = (await named()).filter(
    (one) => one.drawn && ![grey, turned, words].includes(one.name),
  );
  const copy = more[0];
  check(
    'a box is put there again with a copy of its text, a little aside',
    more.length === 1 &&
      copy.said !== note &&
      (await has('Notewords')) === 2 &&
      copy.x > (await boxOf(words)).x,
    JSON.stringify(more.map(({ name, page: n, x, y, said }) => ({ name, n, x, y, said }))),
  );
  check('and is taken', (await takenNow(app))?.is === 'box');
  await app.screenshot('alike-box-copied.png');
  await same('a box put there', was);
  await take(words);
  await keys(Key.Control, 'x');
  check(
    'a box that is cut is gone, and its text is not printed',
    !(await boxOf(words)) && (await has('Notewords')) === 0,
  );
  // On another page: the one that is taken.
  await at(3, 200, 300);
  await sleep(300);
  await keys(Key.Control, 'v');
  more = (await named()).filter((one) => one.said === note);
  check(
    'put on another page it has the same text',
    more.length === 1 && more[0].page > 1 && (await has('Notewords')) === 1,
    JSON.stringify(more.map(({ page: n, said }) => [n, said])),
  );
  await undo();
  await undo();
  check('undone twice, it stands where it did', (await whole()) === was);

  // ---- several ----
  await take(grey);
  await take(words, true);
  const both = async (...names) => Promise.all(names.map(boxOf));
  const [g, w] = await both(grey, words);
  shown = await drag(await inside(words), [0, 50], { shot: 'several' });
  let [g2, w2] = await both(grey, words);
  check(
    'several are dragged together',
    shown.all === 2 && near(g2.y - g.y, w2.y - w.y, 0.1) && near(w2.y, w.y + 50, 7),
    `${g2.y - g.y} and ${w2.y - w.y}, ${shown.all} shown`,
  );
  await same('several dragged', was);
  await take(grey);
  await take(words, true);
  await quietly(Key.Control, 'c');
  await keys(Key.Control, 'v');
  more = (await named()).filter((one) => one.drawn && ![grey, turned, words].includes(one.name));
  check(
    'several are copied together',
    more.length === 2 && (await has('Notewords')) === 2,
    `${more.length}`,
  );
  await same('several put there', was);
  await take(grey);
  await take(words, true);
  await keys(Key.Delete);
  check(
    'and deleted together, and their text is not printed',
    !(await boxOf(grey)) && !(await boxOf(words)) && (await has('Notewords')) === 0,
  );
  await same('several deleted', was);
  await take(grey);
  await take(main, true);
  await keys(Key.Delete);
  first = (await maps(app))[0];
  check(
    'also the box of the main text with others',
    first.own && !stays(grey) && !stays(main) && stays(turned, words),
    JSON.stringify(first.boxes.map(({ name, carries }) => [name, carries])),
  );
  await same('the main text deleted with others', was);
  await quietly(Key.Escape);
  await click(app, await at(1, 5, 5));
  await app.keys([Key.Control, 'a']);
  await sleep(400);
  check(
    'Ctrl+A takes all boxes of the page',
    (await app.exec(`return document.querySelectorAll('[data-taken]').length`)) >= 3,
    String(await app.exec(`return document.querySelectorAll('[data-taken]').length`)),
  );
  await letGo(app);

  // ==== an image, a table and an equation of a text ====
  // The panel is of a table as such, and of the other two as of one thing.
  for (const [kind, is, caption, of] of [
    ['picture', 'image', 'Harbourwords', 'thing'],
    ['table', 'table', 'Tablewords', 'table'],
    ['formula', 'equation', null, 'thing'],
  ]) {
    const before = await whole();
    const [n, m] = [await count(kind), caption ? await has(caption) : 0];
    await takeThing(kind, of);
    check(`the ${is} is taken`, (await takenNow(app))?.is === of, (await takenNow(app))?.path);
    await quietly(Key.Control, 'c');
    await keys(Key.Control, 'v');
    check(
      `the ${is} is put there again, in the text after itself${caption ? ', with its caption' : ''}`,
      (await count(kind)) === n + 1 &&
        (!caption || (await has(caption)) === m + 1) &&
        (await takenNow(app))?.is === of,
      `${await count(kind)}`,
    );
    await app.screenshot(`alike-${is}-copied.png`);
    await same(`the ${is} put there`, before);
    await letGo(app);
    await takeThing(kind, of);
    await keys(Key.Delete);
    check(
      `the ${is} is deleted from the text${caption ? ', with its caption' : ''}`,
      (await count(kind)) === n - 1 && (!caption || (await has(caption)) === 0),
    );
    await same(`the ${is} deleted`, before);
    await letGo(app);
    await takeThing(kind, of);
    await keys(Key.Control, 'x');
    check(`the ${is} is cut`, (await count(kind)) === n - 1);
    await same(`the ${is} cut`, before);
    await letGo(app);
  }

  // ---- out of its text, and deleted there ----
  was = await whole();
  await takeThing('picture', 'thing');
  let image = await thing('picture');
  await drag(
    await at(image.page, image.x + image.width / 2, image.y + image.height / 2),
    [0, 120],
    { shot: 'image' },
  );
  image = await thing('picture');
  check('an image is dragged out of its text', image.box.carries === 'figure', image.box.carries);
  await until('its box to be taken', async () => (await takenNow(app))?.is === 'box');
  await keys(Key.Delete);
  check(
    'deleted there, it is gone, and its caption',
    !(await thing('picture')) && (await has('Harbourwords')) === 0,
  );
  await undo();
  await undo();
  check('undone, it stands in its text', (await whole()) === was);
  await letGo(app);

  // ---- its Position, once it is dragged from the top of its page ----
  await takeThing('picture', 'thing');
  const position = () =>
    app.exec(`return document.querySelector('[data-position]')?.dataset.position ?? null`);
  await remade(app, () =>
    app.exec(
      `const s = document.querySelector('[data-position] select'); s.value = 'top'; s.dispatchEvent(new Event('change', { bubbles: true }));`,
    ),
  );
  await until('its box to be taken', async () => (await takenNow(app))?.is === 'box');
  const atTop = await position();
  image = await thing('picture');
  await drag(await at(image.page, image.x + image.width / 2, image.y + image.height / 2), [0, 90]);
  check(
    'an image at the top of its page is free once it is dragged',
    atTop === 'top' && (await position()) === 'free',
    `${atTop}, ${await position()}`,
  );
  await undo();
  await undo();
  check('undone, it stands in its text again', (await whole()) === was);
  await letGo(app);

  // ==== a page ====
  await click(app, await at(1, 5, 5));
  check(
    'a page is taken by its margin',
    (await takenNow(app))?.is === 'page',
    (await takenNow(app))?.is,
  );
  const pages = (await hook('sizes()')).length;
  await quietly(Key.Control, 'c');
  await keys(Key.Control, 'v');
  const second = (await maps(app))[1];
  check(
    'it is put after itself, with its boxes and a copy of the text in one',
    (await hook('sizes()')).length >= pages &&
      second.own &&
      second.boxes.length >= 3 &&
      (await has('Notewords')) === 2,
    JSON.stringify(second.boxes.map(({ name, carries }) => [name, carries])),
  );
  await app.screenshot('alike-page.png');
  await until('the page to be taken', async () => (await takenNow(app))?.is === 'page');
  await keys(Key.Delete);
  check(
    'and deleted, no text of the document with it',
    (await has('Notewords')) === 1 && (await has('Tide0')) === 1,
  );
  await undo();
  await undo();
  check('undone twice, the pages are as they were', (await whole()) === was);
  await letGo(app);

  // ---- one that follows the text ----
  await remade(app, () => hook('lay(1, arguments[0])', { do: 'after', id: 'one' }));
  await hook('lay(2, arguments[0])', { do: 'follow', id: 'two' });
  await until('the page to follow the text', async () => (await hook('laid()'))[1]?.follows);
  await sleep(500);
  await click(app, await at(2, 5, 5));
  await quietly(Key.Control, 'c');
  await keys(Key.Control, 'v');
  const following = async () => (await hook('laid()')).filter((one) => one?.follows).length;
  check(
    'a page that follows the text is put after itself, and follows it too',
    (await following()) === 2,
    String(await following()),
  );
  await undo();
  check('one undo takes it back', (await following()) === 1);
  await undo();
  await undo();
  await letGo(app);

  // ==== the arrow keys where nothing is taken ====
  const top = () => app.exec(`return ${scroller}.scrollTop`);
  await at(1, 100, 100);
  await app.exec(`${scroller}.scrollTop = 0`);
  await sleep(300);
  await app.press('ArrowRight');
  await sleep(600);
  const next = await top();
  await app.press('ArrowLeft');
  await sleep(600);
  check(
    'the arrow keys turn the pages where nothing is taken',
    next > 200 && (await top()) < next - 200,
    `${next}, ${await top()}`,
  );

  // ==== what is added ====
  await app.click('[data-pages-add]');
  await app.waitFor('.menu');
  await sleep(150);
  await app.clickText('.menu [role^="menuitem"]', 'Shape');
  await sleep(200);
  check(
    'what is added is drawn with a cross',
    (await app.exec(`return getComputedStyle(document.querySelector('[data-adding]')).cursor`)) ===
      'crosshair',
  );
  const were = new Set((await named()).map((one) => one.name));
  shown = await drag(await at(1, 330, 500), [80, 30], { shift: true, shot: 'drawn' });
  const shape = (await named()).find((one) => !were.has(one.name));
  check(
    'with Shift it is as wide as it is high',
    !!shape && near(shape.width, shape.height, 0.1) && near(shape.width, 80, 7),
    `${shape?.width} by ${shape?.height}; ${shown.told}`,
  );
  await undo();

  // ==== to the pages of another project ====
  await take(words);
  await quietly(Key.Control, 'c');
  await broughtIn(app, 'The Land', join(desk, 'land.md'));
  await placeSaid(app);
  await click(app, await at(1, 5, 5));
  await keys(Key.Control, 'v');
  check(
    'a box is put on the pages of another project, with its text',
    (await has('Notewords')) === 1 && (await has('Tide0')) === 0,
  );
  await app.screenshot('alike-elsewhere.png');
  const errors = await app.exec(`return window.__glaukopisErrors ?? []`);
  check('nothing went wrong in the window', errors.length === 0, errors.join('; ').slice(0, 400));
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('alike-failed.png').catch(() => {});
} finally {
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
