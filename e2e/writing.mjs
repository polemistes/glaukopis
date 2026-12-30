// Writing on the pages themselves (piece 7 of `docs/plans/working-with-the-pages.md`). In a small book: the second
// click puts the cursor where it was made, and what is typed is on the page at once; a new paragraph; Down and Up
// over the end of a page, Home and End; marked with the keys and with the mouse and typed over; undone; written in a
// cell of a table, in a caption, in a box that is drawn, whose element is made with the first letter, and in a header,
// which is then so on every page; a work asked for beside the cursor, and a note written in its panel. Then from a key to what is seen, in milliseconds.
// Screenshots in e2e/output/writing-<what>.png.
//
//     node e2e/writing.mjs            all of it
//     node e2e/writing.mjs times      the times alone, in the small book and in one of some 600 pages
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import {
  broughtIn,
  click,
  drawn,
  letGo,
  maps,
  pointer,
  remade,
  scroller,
  takenNow,
  until,
  wordAt, placeSaid } from './on-pages.mjs';

const only = process.argv[2];
// The engine tells how long each part of its work took where it is asked to.
process.env.GLAUKOPIS_LOG ??= 'info,glaukopis_core::pages=debug';
const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-writing-'));
const WORDS =
  'the ice drifted north as the dogs slept beside the tent in the long blue light and nobody spoke of the way home'.split(
    ' ',
  );
/** A paragraph that is found by its first word, no two alike. */
const told = (id, words, seed = 0) =>
  `${id} ${Array.from({ length: words }, (_, i) => WORDS[(i * 7 + seed) % WORDS.length]).join(' ')}.`;
const many = (id, count, words = 60) =>
  Array.from({ length: count }, (_, p) => told(`${id}${p}`, words + (p % 5) * 9, p)).join('\n\n');
writeFileSync(
  join(desk, 'north.md'),
  `---\ntitle: The North\n---\n\n# The aurora\n\n${many('Aurora', 8)}\n\nThe men waited.^[Notewords say something.]\n\n| Dog | Weight |\n| --- | --- |\n| Kvik | heavy |\n| Suggen | light |\n\n: The dogs\n\n![The bay at low water](Bay.jpg)\n\n${many('Neap', 3)}\n\n# The log\n\n${many('Log', 6)}\n`,
);
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(desk, 'Bay.jpg'));

let app;
const hook = (call, ...args) =>
  app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
/** Where the cursor is, in the text and on the pages. */
const cursor = () => hook('cursor()');
/** Where it is drawn, in the window. */
const drawnAt = () =>
  app.exec(
    `const r = document.querySelector('[data-cursor]')?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top, height: r.height } : null;`,
  );
/** All words of the pages, each paragraph by itself. */
const texts = async () => {
  const all = [];
  for (const [i, map] of (await maps(app)).entries())
    for (const box of map.boxes)
      for (const thing of box.things)
        if (thing.lines)
          all.push({
            page: i + 1,
            box: box.name,
            place: thing.place,
            words: ((await hook('told(arguments[0])', thing))?.words ?? '')
              .replace(/\s+/g, ' ')
              .trim(),
          });
  return all;
};
const paragraph = async (start) =>
  (await texts())
    .filter((one) => one.words.includes(start))
    .map((one) => one.words)
    .join(' ');
/** The cursor is put before a word, by as many clicks as it takes. */
const into = async (word, dx = 0) => {
  const at = await wordAt(app, word);
  for (let i = 0; i < 6; i++) {
    await click(app, { x: at.x + dx, y: at.y });
    if ((await cursor())?.part) return at;
  }
  throw new Error(`the cursor did not come to ${word}`);
};
/** Keys, and then the pages with what they did. */
const typed = (keys) => remade(app, () => app.keys(keys));
const chord = async (...keys) => {
  await app.keys(keys);
  await sleep(180);
};
/** Undone until something is so: what is typed slowly, as where the machine is busy, is a step for each letter. Gives the steps. */
const undone = async (isSo) => {
  let steps = 0;
  for (; steps < 40 && !(await isSo()); steps++) {
    await app.keys(['Control', 'z']);
    await sleep(400);
  }
  return steps;
};
/** A point of a page, in points, as a point of the window. */
const at = async (n, x, y) => {
  const [width, height] = (await hook('sizes()'))[n - 1];
  return app.exec(
    `const p = document.querySelector('[data-page="' + arguments[0] + '"]').getBoundingClientRect();
     return { x: Math.round(p.left + arguments[1] * p.width), y: Math.round(p.top + arguments[2] * p.height) };`,
    n,
    x / width,
    y / height,
  );
};
const drag = async (from, to) => {
  await pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x: from.x, y: from.y },
    { type: 'pointerDown', button: 0 },
    { type: 'pause', duration: 60 },
    ...[1, 2, 3, 4, 5].map((i) => ({
      type: 'pointerMove',
      origin: 'viewport',
      x: Math.round(from.x + ((to.x - from.x) * i) / 5),
      y: Math.round(from.y + ((to.y - from.y) * i) / 5),
      duration: 50,
    })),
    { type: 'pause', duration: 250 },
    { type: 'pointerUp', button: 0 },
  ]);
  await sleep(300);
};

const sorted = (all) => [...all].sort((a, b) => a - b);
const middle = (all) => Math.round(sorted(all)[Math.floor(all.length / 2)] ?? NaN);
/** The parts of what the engine told of its last makings, in milliseconds: the document written to a file and read from it, made into paragraphs, the pages made, and told of. */
const engineParts = (from) =>
  app.log
    .slice(from)
    .join('')
    .split('\n')
    .filter((line) => line.includes('pages are made'))
    .map((line) => {
      const plain = line.replace(/\u001b\[\d*m/g, '');
      const part = (name) => Number(new RegExp(`${name}: (\\d+)`).exec(plain)?.[1] ?? NaN);
      return {
        ...Object.fromEntries(
          ['writing', 'file', 'reading', 'making', 'telling'].map((name) => [
            name,
            part(name) / 1000,
          ]),
        ),
        pages: part('made'),
      };
    });

/**
 * How long it is from a key to the page being drawn with it, and to the cursor being after it, for some letters typed
 * with a pause between them, by its parts; and typed as fast as a quick hand does.
 */
async function times(what, text = ' measured here') {
  await app.exec(`
    window.__writing = { keys: [], page: [], cursor: [] };
    const s = window.__writing;
    window.addEventListener('keydown', () => s.keys.push(performance.now()), true);
    new MutationObserver((all) => {
      const now = performance.now();
      for (const one of all) {
        if (one.type === 'attributes' && one.target.tagName === 'CANVAS' && s.page.at(-1) !== now) s.page.push(now);
        if ((one.target.dataset?.cursor !== undefined || [...one.addedNodes].some((n) => n.dataset?.cursor !== undefined)) && s.cursor.at(-1) !== now) s.cursor.push(now);
      }
    }).observe(document.querySelector('.pages-view'), { subtree: true, childList: true, attributes: true, attributeFilter: ['width', 'x'] });`);
  const log = app.log.length;
  const parts = [];
  for (const letter of text) {
    await app.keys(letter);
    await sleep(700);
    parts.push(await hook('took()'));
  }
  const seen = await app.exec(`return window.__writing`);
  // Of each key what was drawn first after the pages of it had come back, and the last that the cursor moved.
  const of = seen.keys.map((key, i) => {
    const took = parts[i];
    const end = seen.keys[i + 1] ?? Infinity;
    const back = took.at + took.drawn;
    const page = seen.page.find((t) => t >= back - 1 && t < end);
    const cursor = seen.cursor.filter((t) => t >= took.at + took.made - 1 && t < end)[0];
    return {
      page: page - key,
      cursor: cursor - key,
      asked: took.at - key,
      read: took.read,
      made: took.made - took.read,
      drawn: took.drawn - took.made,
      canvas: page - back,
    };
  });
  const part = (name) => middle(of.map((one) => one[name]).filter((n) => !Number.isNaN(n)));
  const engine = engineParts(log);
  const its = (name) => middle(engine.map((one) => one[name]));
  console.log(
    `      ${what}: from a key to the page drawn with it ${part('page')} ms, at most ${Math.round(Math.max(...of.map((one) => one.page).filter((n) => !Number.isNaN(n))))}; to the cursor after it ${part('cursor')} ms.`,
  );
  console.log(
    `      Of that: until it is asked for ${part('asked')}, the document read in the window ${part('read')}, the pages made ${part('made')}, the page with the cursor back ${part('drawn')}, put on its canvas ${part('canvas')} ms.`,
  );
  console.log(
    `      Of the making in the core: written ${its('writing')} and read from a file ${its('file')}, made into paragraphs ${its('reading')}, ${its('pages')} pages made ${its('making')}, told of ${its('telling')} ms.`,
  );
  // As a quick hand types, ten letters a second and more: how long the page is after it, and how often it is drawn.
  await app.exec(`Object.assign(window.__writing, { keys: [], page: [] })`);
  for (const letter of 'as fast as a quick hand writes') await app.keys(letter);
  await until(
    'all that was typed',
    async () =>
      (await paragraph('as fast as a quick hand writes')).includes(
        'as fast as a quick hand writes',
      ),
    20000,
  );
  await sleep(500);
  const fast = await app.exec(`return window.__writing`);
  const [first, last] = [fast.keys[0], fast.keys.at(-1)];
  console.log(
    `      ${what}: ${fast.keys.length} letters typed in ${Math.round(last - first)} ms; the page was drawn ${fast.page.filter((t) => t < last).length} times meanwhile, and with the last ${Math.round(fast.page.at(-1) - last)} ms after it.`,
  );
  return part('page');
}

try {
  app = await App.launch({ width: 1440, height: 900, panel: true });
  await app.installErrorHook();
  await broughtIn(app, 'The North', join(desk, 'north.md'));
  await placeSaid(app);
  await remade(app, () => app.chooseWhat('Novel')).catch(() => {});
  await drawn(app);
  // The images are to show the cursor, which is there half of the time.
  await app.exec(
    `document.head.append(Object.assign(document.createElement('style'), { textContent: '[data-cursor] { animation: none !important; }' }))`,
  );

  if (only !== 'times') {
    // ---- the cursor, and what is typed ----
    const word = await wordAt(app, 'Aurora1');
    await click(app, word);
    check(
      'the first click takes the box, and there is no cursor',
      (await takenNow(app))?.is === 'box' && !(await drawnAt()),
    );
    await click(app, word);
    let now = await cursor();
    let seen = await drawnAt();
    check(
      'the second puts the cursor where it was made',
      now?.part?.part === 'body' &&
        !!seen &&
        Math.abs(seen.x - word.x) < 12 &&
        Math.abs(seen.y + seen.height / 2 - word.y) < 14,
      JSON.stringify({ at: now?.at, seen, word }),
    );
    check(
      'and the panel is of the paragraph',
      (await takenNow(app))?.path.endsWith('Paragraph'),
      (await takenNow(app))?.path,
    );
    await app.screenshot('writing-1-cursor.png');
    await chord('Home');
    await typed('Written ');
    check(
      'what is typed is on the page',
      (await paragraph('Written Aurora1')).startsWith('Written Aurora1'),
      (await paragraph('Aurora1')).slice(0, 60),
    );
    now = await cursor();
    check('and the cursor is after it', now.at.at === 8, JSON.stringify(now.at));
    seen = await drawnAt();
    const [first] = await hook(`word(${now.stand.page}, 'Aurora1')`);
    const stands = await at(now.stand.page, first.x, first.y);
    check('on the page too', Math.abs(seen.x - stands.x) < 30, JSON.stringify({ seen, stands }));
    await app.screenshot('writing-2-typed.png');

    // ---- a new paragraph ----
    await typed(['Enter']);
    check(
      'Enter begins a paragraph, whose line is there',
      (await cursor())?.at.at === 0 && !!(await drawnAt()),
    );
    await app.press('ArrowUp');
    await sleep(200);
    check(
      'Up goes to the paragraph before it',
      (await cursor()).at.steps[0].block === now.at.steps[0].block,
      JSON.stringify((await cursor()).at),
    );
    await typed('Before. ');
    check(
      'and one writes on there',
      (await paragraph('Before.')).includes('Before.'),
      (await paragraph('Before.')).slice(0, 60),
    );
    const isWritten = async () => (await paragraph('Before.')) || (await paragraph('Written'));
    const steps = await undone(async () => !(await isWritten()));
    check(
      'undone it is as it was',
      !(await isWritten()) && (await paragraph('Aurora1')).startsWith('Aurora1 '),
      `${steps} steps`,
    );

    // ---- by the lines, over the end of a page ----
    await letGo(app);
    const all = await maps(app);
    const full =
      all.findIndex((map) =>
        map.boxes.some((one) => one.carries === 'text' && one.things.length > 3),
      ) + 1;
    const box = all[full - 1].boxes.find((one) => one.carries === 'text');
    const lines = box.things.flatMap((thing) =>
      (thing.lines ?? []).map((line) => ({ ...line, thing })),
    );
    const last = lines.at(-1);
    await app.exec(`${scroller}.scrollTop = 0`);
    const low = await at(full, last.x + 90, last.y + last.height / 2);
    await app.exec(
      `const s = ${scroller}; s.scrollTop += ${low.y} - s.getBoundingClientRect().bottom + 200;`,
    );
    await sleep(400);
    const press = await at(full, last.x + 90, last.y + last.height / 2);
    await click(app, press);
    await click(app, press);
    now = await cursor();
    check(
      'the cursor is on the last line of the page',
      now?.stand?.page === full && Math.abs(now.stand.y - last.y) < 1,
      JSON.stringify(now?.stand && { page: now.stand.page, y: now.stand.y, last: last.y }),
    );
    await chord('ArrowDown');
    await sleep(300);
    const over = await cursor();
    check(
      'Down goes to the next page, as far across',
      over.stand.page === full + 1 && Math.abs(over.stand.x - now.stand.x) < 60,
      JSON.stringify([over.stand.page, over.stand.x, now.stand.x]),
    );
    await app.screenshot('writing-3-next-page.png');
    await chord('ArrowUp');
    await sleep(300);
    const back = await cursor();
    check(
      'and Up back to where it was',
      back.stand.page === full && back.at.at === now.at.at,
      JSON.stringify([back.stand.page, back.at.at, now.at.at]),
    );
    await chord('Home');
    const start = await cursor();
    await chord('End');
    const end = await cursor();
    check(
      'Home and End go to the ends of the line',
      Math.abs(start.stand.x - last.x) < 1 &&
        Math.abs(end.stand.x - last.x - last.width) < 2 &&
        end.stand.y === start.stand.y,
      JSON.stringify([start.stand.x, end.stand.x]),
    );

    // ---- marked, and typed over ----
    await letGo(app);
    await into('Aurora2');
    await chord('Home');
    await chord('Shift', 'End');
    const marked = await cursor();
    check(
      'Shift and End mark the line',
      marked.mark?.to.at > marked.mark?.from.at + 20,
      JSON.stringify(marked.mark),
    );
    check(
      'which the panel is of',
      (await takenNow(app))?.path.endsWith('Words'),
      (await takenNow(app))?.path,
    );
    await app.screenshot('writing-4-marked.png');
    await typed('Over.');
    check(
      'what is typed comes in its place',
      (await paragraph('Over.')).startsWith('Over.') && !(await paragraph('Aurora2')),
      (await paragraph('Over.')).slice(0, 60),
    );
    await undone(async () => !!(await paragraph('Aurora2')));
    const from = await wordAt(app, 'Aurora2');
    await drag({ x: from.x - 20, y: from.y }, { x: from.x + 160, y: from.y });
    const pulled = await cursor();
    check(
      'a drag marks',
      pulled?.mark && pulled.mark.to.at - pulled.mark.from.at > 8,
      JSON.stringify(pulled?.mark),
    );
    const copied = await hook('selected()');
    check(
      'and what is marked can be copied',
      copied.text.startsWith('Aurora2') || copied.text.length > 8,
      JSON.stringify(copied.text),
    );
    await app.screenshot('writing-5-dragged.png');
    await letGo(app);

    // ---- a work asked for beside the cursor ----
    await into('Aurora3');
    await chord('End');
    await app.keys(' ');
    await app.keys('@');
    const picker = await until(
      'the works to be asked for',
      () =>
        app.exec(
          `const p = document.querySelector('.popover:has(.picker)') ?? document.querySelector('.picker'); if (!p) return null; const r = p.getBoundingClientRect(); return { left: r.left, top: r.top, bottom: r.bottom };`,
        ),
      5000,
    ).catch(() => null);
    seen = await drawnAt();
    check(
      'a work to cite is asked for beside the cursor',
      picker &&
        seen &&
        Math.abs(picker.left - seen.x) < 420 &&
        Math.min(Math.abs(picker.top - seen.y), Math.abs(picker.bottom - seen.y)) < 80,
      JSON.stringify({ picker, seen }),
    );
    await app.screenshot('writing-6-citation.png');
    await app.press('Escape');
    await sleep(300);
    await letGo(app).catch(() => {});

    // ---- a note, in its own panel ----
    await into('Notewords');
    await sleep(300);
    const inNote = await app.exec(
      `const panel = document.activeElement?.closest('.note-panel')?.getBoundingClientRect();
       const note = document.querySelector('[data-taken]')?.getBoundingClientRect();
       return { panel: !!panel, cursor: !!document.querySelector('[data-cursor]'), away: panel && note ? Math.max(panel.top - note.bottom, note.top - panel.bottom) : null };`,
    );
    check(
      'a note is written in its own panel beside it, and is what the panel of the pages is of',
      inNote.panel &&
        inNote.away !== null &&
        inNote.away < 40 &&
        !inNote.cursor &&
        (await takenNow(app))?.path.endsWith('Note'),
      JSON.stringify([inNote, (await takenNow(app))?.path]),
    );
    check('nothing is done to its sign from there', (await app.panel.can('field')) === false);
    await chord('End');
    await typed(' And more.');
    check(
      'what is typed is in the note on the page',
      !!(await paragraph('say something. And more.')),
      await paragraph('Notewords'),
    );
    await app.screenshot('writing-6b-note.png');
    await app.press('Escape');
    await sleep(300);
    await letGo(app);

    // ---- a table and a caption ----
    await into('Kvik');
    await chord('End');
    await typed('uk');
    check('a cell is written in', !!(await paragraph('Kvikuk')), await paragraph('Kvik'));
    await chord('ArrowDown');
    check(
      'Down goes to the cell under it',
      JSON.stringify((await cursor()).at.steps).includes('"cell":[2,0]'),
      JSON.stringify((await cursor()).at),
    );
    await app.screenshot('writing-7-table.png');
    await letGo(app);
    await into('low');
    await chord('End');
    await typed(' again');
    check(
      'a caption is written in',
      !!(await paragraph('The bay at low water again')),
      await paragraph('The bay'),
    );
    await letGo(app);

    // ---- a kind of paragraph that begins with something ----
    await hook('design(arguments[0])', {
      'kinds/quote/name': 'Quotation',
      'kinds/quote/begins': { text: 'Quoted:', kind: '' },
      'keys/7': 'quote',
    });
    await sleep(1200);
    await into('Log2');
    await remade(app, () => app.keys(['Control', 'Alt', '7']));
    check(
      'a paragraph that is given a kind on the page begins with what is said of that kind',
      (await paragraph('Log2')).startsWith('Quoted: Log2'),
      (await paragraph('Log2')).slice(0, 60),
    );
    await undone(async () => !(await paragraph('Log2')).includes('Quoted:'));
    await letGo(app);

    // ---- a box that is drawn ----
    const n = (await wordAt(app, 'Log1')).page;
    const page = (await maps(app, [n]))[0];
    const text = page.boxes.find((one) => one.carries === 'text');
    const before = await hook('drawn()');
    await app.click('[data-pages-add]');
    await app.waitFor('.menu');
    await sleep(150);
    await app.clickText('.menu [role^="menuitem"]', 'Text box');
    await sleep(200);
    const corners = [
      await at(n, text.x + 20, text.y + 60),
      await at(n, text.x + 170, text.y + 150),
    ];
    await remade(app, () => drag(...corners));
    const made = await until(
      'the box',
      async () => (await hook('drawn()')).find((one) => !before.some((of) => of.box === one.box)),
      8000,
    ).catch(() => null);
    const waits = await until('the cursor in it', drawnAt, 5000).catch(() => null);
    check(
      'a box that is drawn is written in at once',
      made && waits,
      JSON.stringify({ made: made?.box, waits }),
    );
    await app.screenshot('writing-8-box.png');
    const elements = () => app.exec(`return document.querySelectorAll('[data-pen]').length`);
    await typed('H');
    check(
      'the first letter is on the page',
      (await texts()).some((one) => one.box === made.box && one.words === 'H'),
      JSON.stringify((await texts()).filter((one) => one.box === made.box)),
    );
    await typed('ere is what I meant to say');
    check(
      'and the rest after it, in the same element',
      (await texts()).some(
        (one) => one.box === made.box && one.words === 'Here is what I meant to say',
      ),
      JSON.stringify([(await texts()).filter((one) => one.box === made.box), await elements()]),
    );
    await app.screenshot('writing-9-box-written.png');
    await letGo(app);
    const contains = (await hook('drawn()')).find((one) => one.box === made.box)?.said.carries
      ?.element;
    check('the box contains an element', !!contains, String(contains));

    // ---- a header, on every page: a box that is the same on all of them, written in on one ----
    await remade(app, () =>
      app.exec(`window.__glaukopisPages.design(arguments[0])`, {
        'pages/text/boxes/running': {
          carries: 'nothing',
          same: true,
          empty: true,
          inner: 60,
          top: 14,
          width: 260,
          height: 20,
          away: 0,
          order: 9,
        },
      }),
    );
    const header = (await maps(app, [3]))[0].boxes.find((one) => one.name === 'running');
    check('a box that is the same on every page is there', !!header);
    await app.exec(
      `const p = document.querySelector('[data-page="3"]') ?? document.querySelector('[data-page]'); const s = ${scroller};
       s.scrollTop += p.getBoundingClientRect().top - s.getBoundingClientRect().top - 40;`,
    );
    await sleep(400);
    const on = await at(3, header.x + 30, header.y + header.height / 2);
    await click(app, on);
    await click(app, on);
    await until('the cursor in it', async () => (await cursor())?.stand, 5000).catch(() => null);
    check(
      'one writes in it on the page where it is pressed',
      (await cursor())?.stand?.page === 3,
      JSON.stringify((await cursor())?.stand?.page),
    );
    await typed('N');
    await typed('orth');
    check(
      'and the cursor stays there',
      (await cursor())?.stand?.page === 3,
      JSON.stringify((await cursor())?.stand?.page),
    );
    const running = (await texts()).filter((one) => one.box === 'running');
    check(
      'and it is so on every page',
      running.length > 2 && running.every((one) => one.words === 'North'),
      running.map((one) => `${one.page} ${one.words}`).join(' | '),
    );
    // Beside what the document type has there.
    const inBoxes = (await hook('inBoxes()')).filter((one) => !one.given);
    check(
      'and stands where new texts go, with what was written in the other',
      inBoxes.length === 2,
      JSON.stringify(inBoxes),
    );
    await app.screenshot('writing-10-header.png');
    await letGo(app);
  }

  // ---- how soon it is seen ----
  await letGo(app).catch(() => {});
  await into('Log2');
  const small = await times(`a book of ${(await hook('stamps()')).length} pages`);
  check(
    'in a small book what is typed is seen within a second, however much else goes on here',
    small <= 1000,
    `${small} ms`,
  );
  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
  await app.quit();

  if (only === 'times') {
    const chapters = Array.from(
      { length: 60 },
      (_, c) => `# Chapter ${c + 1}\n\n${many(`C${c}p`, 35, 85)}`,
    );
    writeFileSync(
      join(desk, 'long.md'),
      `---\ntitle: A long one\n---\n\n${chapters.join('\n\n')}\n`,
    );
    app = await App.launch({ width: 1440, height: 900, panel: true });
    await app.installErrorHook();
    await broughtIn(app, 'A long one', join(desk, 'long.md'));
    await remade(app, () => app.chooseWhat('Novel'), 60000).catch(() => {});
    await drawn(app);
    await into('C0p3');
    const large = await times(`a book of ${(await hook('stamps()')).length} pages`);
    check(
      'in a long book what is typed is seen within a second, however much else goes on here',
      large <= 1000,
      `${large} ms`,
    );
    await app.screenshot('writing-11-long.png');
  }
} catch (error) {
  console.error(error);
  checks.push({ name: 'no error', ok: false });
  try {
    await app.screenshot('writing-error.png');
    console.log((await app.pageErrors()).join('\n'));
  } catch {}
} finally {
  await app?.quit().catch(() => {});
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(
  failed.length ? `\n${failed.length} of ${checks.length} failed` : `\nall ${checks.length} passed`,
);
process.exit(failed.length ? 1 : 0);
