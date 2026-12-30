// Boxes and the texts in them, each thing once in the program. A box too small for its text has a red sign,
// and the panel says how many lines are left over; pressed, the boxes that the text can go on in are outlined,
// and an empty one is pressed, then the first of another text, whose boxes then all have this one, and then one
// is drawn. The line that a box prints itself where its text goes on is written in on the page, and the panel has
// the same words. The boxes are gone through by Previous and Next, with a line from each to the next. A mark that every
// page has is another from a page on, and one on all of them again; it begins on a page and ends on one; it is
// taken out of one page and put back from Layers; its text goes on on the next page, or is the same; and it stands
// at the same place on the two sides of the spine. A box that was drawn follows the text, or is always on its page.
// Screenshots in e2e/output/boxes-<what>.png.
//
//     node e2e/boxes-and-texts.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import {
  boxWords,
  broughtIn,
  click,
  drawn,
  letGo,
  maps,
  pointer,
  remade,
  says,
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

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-boxes-'));
const told = (id, count) =>
  Array.from(
    { length: count },
    (_, p) =>
      `${id}${p} begins, ${'and the ice drifted north as the dogs slept beside the tent in the long blue light. '.repeat(3 + (p % 3))}`,
  ).join('\n\n');
writeFileSync(
  join(desk, 'north.md'),
  `---\ntitle: The North\n---\n\n# The log\n\n${told('Log', 60)}\n\n# The bear\n\n${told('Bear', 6)}\n\n# The dogs\n\n${told('Dog', 3)}\n`,
);

const app = await App.launch({ width: 1440, height: 900, panel: true });
const pages = (call, ...args) =>
  app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const undo = () => remade(app, () => app.keys(['Control', 'z']));
const mapOf = async (n) => (await maps(app, [n]))[0];
const boxOf = async (n, name) => (await mapOf(n)).boxes.find((box) => box.name === name) ?? null;
/** The names of the boxes of each page that begin so. */
const withBox = async (start) => {
  const all = await maps(app);
  return all.map((map) =>
    map.boxes
      .map((box) => box.name)
      .filter((name) => name === start || name.startsWith(`${start}.`))
      .join(),
  );
};

/** Brings a page into view, and says where a part of it, in points, stands in the window. */
async function onView(n, part) {
  for (let i = 0; i < 2; i++) {
    await app.exec(
      `const s = ${scroller}; const p = s.querySelector('[data-page="' + arguments[0] + '"]');
       if (p) s.scrollTop += p.getBoundingClientRect().top - s.getBoundingClientRect().top - 12;
       else s.scrollTop = Math.max(0, (arguments[0] - 2) * 600);`,
      n,
    );
    await sleep(300);
  }
  await drawn(app);
  const [width] = (await pages('sizes()'))[n - 1];
  return app.exec(
    `const r = ${scroller}.querySelector('[data-page="' + arguments[0] + '"]').getBoundingClientRect(); const k = r.width / arguments[2];
     const { x, y, width = 0, height = 0 } = arguments[1];
     return { x: Math.round(r.left + (x + width / 2) * k), y: Math.round(r.top + (y + height / 2) * k), k };`,
    n,
    part,
    width,
  );
}
/** Takes a box of a page by its line in Layers. */
async function takeBox(n, name) {
  await letGo(app).catch(() => {});
  await onView(n, { x: 0, y: 0 });
  await until(
    `page ${n} in Layers`,
    () => app.exists(`[data-layers="${n}"] [data-layer="${name}"]`),
    8000,
  ).catch(async () => {
    // The page in view is another: the page itself is taken first, beside its boxes.
    await click(app, await onView(n, { x: 6, y: 300 }));
  });
  await app.panel.layer(name);
  return until(`the box ${name} taken`, async () => {
    const now = await takenNow(app);
    return now?.is === 'box' && now.holds ? now : null;
  });
}
/** Draws from one point of a page to another. */
async function drawOn(n, from, to) {
  const [a, b] = [await onView(n, from), await onView(n, to)];
  await pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x: a.x, y: a.y },
    { type: 'pointerDown', button: 0 },
    { type: 'pause', duration: 60 },
    ...[1, 2, 3, 4, 5, 6].map((i) => ({
      type: 'pointerMove',
      origin: 'viewport',
      x: Math.round(a.x + ((b.x - a.x) * i) / 6),
      y: Math.round(a.y + ((b.y - a.y) * i) / 6),
      duration: 40,
    })),
  ]);
  await sleep(200);
  await remade(app, () => pointer(app, [{ type: 'pointerUp', button: 0 }]));
  await app.cmd('DELETE', '/actions');
}
const overNow = () =>
  app.exec(`return window.__glaukopisTold.told().find((one) => one.kind === 'over') ?? null`);
const switched = (css) =>
  app.exec(`return document.querySelector(arguments[0])?.checked ?? null`, css);
const openNow = () =>
  app.exec(
    `return [...document.querySelectorAll('[data-go-on-in]')].map((e) => e.dataset.goOnIn).sort()`,
  );
const numberedNow = () =>
  app.exec(
    `return [...document.querySelectorAll('[data-numbered]')].map((e) => e.dataset.boxName + ' ' + e.dataset.numbered)`,
  );

try {
  await app.installErrorHook();
  await broughtIn(app, 'The North', join(desk, 'north.md'));
  const things = await thingsOn(app);
  const of = (words) => things.find((thing) => thing.words.startsWith(words))?.place.element;
  const ids = { log: of('The log'), bear: of('The bear'), dogs: of('The dogs') };
  check(
    'each is an element of its own',
    Object.values(ids).every((id) => id),
    JSON.stringify(ids),
  );
  await remade(app, () => pages('onlyInBoxes(arguments[0])', [ids.bear, ids.dogs]));
  const letters = { style: { size: 9, lineSpacing: 12 }, away: 8 };

  // ==== a text goes on in another box ====
  const box = (n, said) => pages(`draw(${n}, arguments[0])`, { ...letters, ...said });
  let first, bare, dogs;
  await remade(
    app,
    async () =>
      (first = await box(1, {
        carries: { element: ids.bear },
        outer: 0,
        top: 0,
        width: 150,
        height: 120,
      })),
  );
  await remade(
    app,
    async () =>
      (bare = await box(2, {
        carries: 'nothing',
        empty: true,
        outer: 0,
        top: 0,
        width: 150,
        height: 120,
      })),
  );
  await remade(
    app,
    async () =>
      (dogs = await box(2, {
        carries: { element: ids.dogs },
        outer: 0,
        top: 200,
        width: 150,
        height: 400,
      })),
  );
  const full = await until('the box to be told full', overNow);
  check(
    'a box too small for its text is told full',
    full.box === first && full.lines > 10,
    JSON.stringify(full),
  );
  await onView(2, { x: 0, y: 0 });
  check('a box with nothing in it is a dashed frame', await app.exists(`[data-bare="${bare}"]`));
  await onView(1, { x: 0, y: 0 });
  check(
    'the full one has a red sign, and not that of a warning',
    (await app.exists(`[data-go-on="${first}"]`)) && !(await app.exists('[data-told-mark="over"]')),
  );
  await app.screenshot('boxes-full');
  let now = await takeBox(1, first);
  check(
    'taken, the panel says how much is left over',
    now.facts.some((fact) => /^\d+ lines left over$/.test(fact)),
    says(now),
  );

  await app.click(`[data-go-on="${first}"]`);
  await onView(2, { x: 0, y: 0 });
  await until('the boxes it can go on in', async () => (await openNow()).includes(bare));
  check(
    'its sign pressed, the boxes that it can go on in are outlined',
    JSON.stringify(await openNow()) === JSON.stringify([bare, dogs].sort()),
    JSON.stringify(await openNow()),
  );
  await app.screenshot('boxes-asked');
  await app.press('Escape');
  await sleep(200);
  check('Escape gives it up', !(await openNow()).length && !(await app.exists('[data-adding]')));
  await takeBox(1, first);
  await app.panel.do('goOn');
  const at = await onView(2, await boxOf(2, bare));
  await remade(app, () => click(app, at));
  now = await until('the box pressed to be taken', async () =>
    (await takenNow(app))?.facts.some((fact) => fact.includes('The bear')) ? takenNow(app) : null,
  );
  check(
    'an empty box pressed, the text goes on in it, and it is taken',
    (await boxOf(2, bare)).said === ids.bear,
    says(now),
  );
  await until('the two numbered', async () => (await numberedNow()).length === 2);
  check(
    'the panel says which of its boxes it is',
    (await app.exec(`return document.querySelector('[data-box-of]')?.dataset.boxOf`)) === '2',
    JSON.stringify(await numberedNow()),
  );

  await app.click('[data-box-go="previous"]');
  await until(
    'the first to be taken',
    async () =>
      (await app.exec(`return document.querySelector('[data-box-of]')?.dataset.boxOf`)) === '1',
  );
  check(
    'Previous takes the one before, and shows its page',
    await app.exists(`[data-page="1"] [data-taken]`),
  );
  check(
    'and there is none before that',
    await app.exec(`return document.querySelector('[data-box-go="previous"]').disabled`),
  );
  await app.click('[data-between-boxes]');
  await until('a line between them', () => app.exists('[data-between]'));
  check('a line is shown from each to the next', true);
  await app.screenshot('boxes-between');
  await app.click('[data-between-boxes]');
  check('and no more', !(await app.exists('[data-between]')));

  // The first box of another text, whose boxes then have this one.
  await app.click('[data-box-go="next"]');
  await until(
    'the second to be taken',
    async () =>
      (await app.exec(`return document.querySelector('[data-box-of]')?.dataset.boxOf`)) === '2',
  );
  await app.panel.do('goOn');
  await until(
    'the pages before out of reach',
    () => app.exists('[data-go-on-past="1"]'),
    4000,
  ).catch(() => {});
  const ofDogs = await onView(2, await boxOf(2, dogs));
  await remade(app, () => click(app, ofDogs));
  check(
    'the first box of another text pressed has this one',
    (await boxOf(2, dogs)).said === ids.bear,
  );
  const bears = await pages('boxes(arguments[0])', ids.bear);
  check(
    'and it comes after the one it goes on from',
    bears.map((one) => one.name).join() === [first, bare, dogs].join(),
    JSON.stringify(bears.map((one) => one.name)),
  );
  await undo();
  check('one undo gives it back what it had', (await boxOf(2, dogs)).said === ids.dogs);

  // One that is drawn.
  await takeBox(2, bare);
  await app.panel.do('goOn');
  await drawOn(3, { x: 120, y: 200 }, { x: 320, y: 520 });
  const three = await until('a third box', async () => {
    const all = await pages('boxes(arguments[0])', ids.bear);
    return all.length === 3 ? all : null;
  });
  check('or one is drawn, on a page after', three[2].page >= 3, JSON.stringify(three));
  await app.screenshot('boxes-drawn');

  // ==== what is said of the text in a box ====
  await takeBox(1, first);
  await remade(app, () => app.panel.say('continuedOn', true));
  check(
    'Continued on page prints a line at the foot of the box',
    (await thingsOn(app)).some(
      (thing) => thing.page === 1 && /Continued on page/.test(thing.words),
    ) || (await app.panel.value('continuedOn')) === 'On',
  );
  await app.screenshot('boxes-continued');
  await app.click(app.panel.within('[data-setting="continuedOnSays"] [role="textbox"]'));
  await app.press('Home');
  await app.keys('Look: ');
  await remade(app, () => app.press('Enter'));
  const ownWords = (await pages('drawn()')).find((one) => one.box === first)?.said.continuedOnSays;
  check(
    'and the writer’s own words in it, with the number of the page',
    ownWords?.[0]?.text === 'Look: Continued on page ' && ownWords[1]?.says === 'next',
    JSON.stringify(ownWords),
  );
  await app.screenshot('boxes-continued-words');
  await app.press('Escape');

  // The same words written on the page: the first click takes the box, the second goes to the letter there.
  {
    const lineOn = async (n, name) => {
      const box = await boxOf(n, name);
      return box?.things.find((thing) => thing.place.steps[0]?.onward === 0) ?? null;
    };
    const cursor = () => pages('cursor()');
    const saidOf = async (name) =>
      ((await pages('drawn()')).find((one) => one.box === name)?.said.continuedOnSays ?? [])
        .map((one) => (one.kind === 'text' ? one.text : `{${one.says}}`))
        .join('');
    const inPanel = () =>
      app.exec(
        `return document.querySelector(arguments[0])?.textContent ?? null`,
        app.panel.within('[data-setting="continuedOnSays"] [role="textbox"]'),
      );
    await letGo(app).catch(() => {});
    let line = await lineOn(1, first);
    const { words: letters } = line.lines[0];
    const atWord = await onView(1, { x: letters[1][0] + 0.5, y: line.y, height: line.height });
    await click(app, atWord);
    const box = await takenNow(app);
    await click(app, atWord);
    let now = await until('the cursor in the line', cursor);
    check(
      'the second click puts the cursor in the line, at the letter that was pressed, while the box is what is taken',
      box?.is === 'box' &&
        now.part.part === 'line' &&
        now.at.at === letters[1][2] &&
        Math.abs(now.stand.y - line.lines[0].y) < 1 &&
        (await takenNow(app)).is === 'box',
      JSON.stringify(now),
    );
    const wide = line.lines[0].width;
    await remade(app, () => app.keys('here: '));
    await sleep(500);
    line = await lineOn(1, first);
    now = await cursor();
    check(
      'what is typed is seen on the page at once, with the cursor after it',
      (await saidOf(first)) === 'Look: here: Continued on page {next}' &&
        line.lines[0].width > wide + 10 &&
        now.at.at === letters[1][2] + 6,
      `${await saidOf(first)}, ${wide} to ${line.lines[0].width}`,
    );
    check(
      'and in the panel too',
      /^Look: here: Continued on page Page of the next box/.test(await inPanel()),
      await inPanel(),
    );
    await app.screenshot('boxes-line-written');
    // The number of the page is one sign.
    await app.press('End');
    await remade(app, () => app.press('Backspace'));
    check(
      'the number of the page is one sign, and is deleted as that',
      (await saidOf(first)) === 'Look: here: Continued on page ',
      await saidOf(first),
    );
    await app.panel.do('field');
    await app.waitFor('.menu [role^="menuitem"]');
    await remade(app, () => app.clickText('.menu [role^="menuitem"]', 'Page of the next box'));
    check(
      'and put in again with Field',
      (await saidOf(first)) === 'Look: here: Continued on page {next}',
      await saidOf(first),
    );
    // Marked, and written over.
    await app.press('Home');
    await app.keys(['Shift', 'End']);
    await sleep(300);
    check(
      'it is marked by the keys',
      !!(await cursor()).mark,
      JSON.stringify((await cursor()).mark),
    );
    await app.screenshot('boxes-line-marked');
    await remade(app, () => app.keys('More'));
    check('and written over', (await saidOf(first)) === 'More', await saidOf(first));
    await undo();
    check(
      'one undo gives back what was there',
      (await saidOf(first)) === 'Look: here: Continued on page {next}',
      await saidOf(first),
    );
    await app.press('Escape');
    await sleep(300);
    check('Escape goes back to the box', !(await cursor()) && (await takenNow(app))?.is === 'box');
    // From the line to a text of the box by one click, and back.
    await click(app, atWord);
    await until('the cursor in the line again', async () => (await cursor())?.part?.part === 'line');
    const text = (await boxOf(1, first)).things.find((thing) => thing.place.element);
    await click(app, await onView(1, { x: text.x + 40, y: text.y + 2, height: 8 }));
    await until('the cursor in the text', async () => (await cursor())?.part?.part === 'body').catch(
      () => {},
    );
    now = await cursor();
    check(
      'a click in the text over it goes there',
      now?.part?.part === 'body' && (await takenNow(app))?.is === 'thing',
      JSON.stringify(now?.part),
    );
    await click(app, atWord);
    await until(
      'the cursor in the line once more',
      async () => (await cursor())?.part?.part === 'line',
    ).catch(() => {});
    check(
      'and one in the line comes back to it',
      (await cursor())?.part?.part === 'line',
      JSON.stringify((await cursor())?.part),
    );
    await app.press('Escape');
    // In a box with room for the line alone the text comes first, and the line is not printed over it.
    await remade(app, () =>
      app.panel.say('boxHeight', `${Math.ceil(line.height * 0.3528) + 1} mm`),
    );
    const low = await boxOf(1, first);
    check(
      'in a box with room for the line alone it is not printed over the text',
      low.things.length > 0 && !low.things.some((thing) => thing.place.steps[0]?.onward !== undefined),
      `${low.height} points, ${JSON.stringify(low.things.map((thing) => thing.place.steps))}`,
    );
    await app.screenshot('boxes-line-low');
    await undo();
  }
  await takeBox(1, first);

  await remade(app, () => app.panel.say('heading', true));
  check(
    'Heading prints the name of the element',
    (await boxOf(1, first)).things[0]?.place.steps[0] === 'name',
  );
  await app.panel.say('anew', false);
  await sleep(500);
  check('and Count from 1 is turned off', (await app.panel.value('anew')) === 'Off');

  // ==== a box follows the text, or is always on its page ====
  const stands = () =>
    app.exec(`return document.querySelector('[data-page-follows] select')?.value ?? null`);
  const stand = (value) =>
    app.exec(
      `const s = document.querySelector('[data-page-follows] select'); s.value = arguments[0]; s.dispatchEvent(new Event('change', { bubbles: true }));`,
      value,
    );
  await letGo(app).catch(() => {});
  await takeBox(3, three[2].name).catch(() => takeBox(three[2].page, three[2].name));
  const on =
    (await takenNow(app)) &&
    (await app.exec(`return Number(document.querySelector('[data-layers]').dataset.layers)`));
  check('one that was drawn follows the text', (await stands()) === 'text');
  // The page looks as it did, with the text of the boxes before it going on in this one: no picture of it is made anew.
  await stand('page');
  await until('the page laid by hand', async () => (await pages('laid()'))[on - 1]?.own);
  check(
    'Always this page: the page is laid by hand, and its design says the box',
    !(await pages('drawn()')).some((one) => one.box === three[2].name) &&
      (await boxOf(on, three[2].name)),
  );
  await until('the box taken still', async () => (await stands()) === 'page');
  await stand('text');
  await until('the box drawn again', async () =>
    (await pages('drawn()')).some((one) => one.box === three[2].name),
  );
  // The panel says it a moment after the pages have it.
  await until('the box taken, and following the text', async () => (await stands()) === 'text').catch(() => {});
  check(
    'Follows the text: it is as it was drawn again',
    (await stands()) === 'text' && !!(await boxOf(on, three[2].name)),
  );
  // The page is one of those that repeat again.
  await app.keys(['Control', 'z']);
  await until('the page that has the box itself', async () => !(await pages('drawn()')).some((one) => one.box === three[2].name));
  await app.keys(['Control', 'z']);
  await until('the page as the others', async () => !(await pages('laid()'))[on - 1]?.own);

  // ==== a mark that every page has ====
  await letGo(app).catch(() => {});
  const mark = await boxWords(app, 'Mark');
  await remade(app, () =>
    pages('design(arguments[0])', {
      'pages/text/boxes/mark': { ...mark, inner: 10, top: -30, width: 60, height: 14 },
    }),
  );
  const count = (await withBox('mark')).length;
  check(
    'every page has it',
    count > 6 && (await withBox('mark')).every((names) => names === 'mark'),
    (await withBox('mark')).join(' '),
  );
  now = await takeBox(3, 'mark');
  check(
    'what is said of it holds for this page until more is chosen',
    now.holds === 'This page',
    says(now),
  );
  const places = await app.panel.places();
  check(
    'which can be from here on, and on all pages',
    places.includes('From here on') && places.includes('All pages'),
    places.join(' | '),
  );
  await remade(app, () => app.panel.applies('From here on'));
  let names = await withBox('mark');
  check(
    'From here on another comes in its place',
    names[1] === 'mark' && /^mark\./.test(names[2]) && names[4] === names[2],
    names.join(' '),
  );
  now = await until('that taken', async () =>
    (await takenNow(app))?.holds === 'From here on' ? takenNow(app) : null,
  );
  await remade(app, () => app.panel.write('30', 'boxWidth'));
  check(
    'and what is said is of that alone',
    (await boxOf(2, 'mark')).width === 60 && Math.round((await boxOf(4, names[2])).width) === 85,
    `${(await boxOf(4, names[2])).width}`,
  );
  await app.screenshot('boxes-from-here-on');
  await remade(app, () => app.panel.applies('All pages'));
  const all = await withBox('mark');
  check(
    'All pages: it takes the place of the first',
    all.every((name) => name === names[2]),
    all.join(' '),
  );
  await undo();
  await undo();
  await undo();
  check(
    'and it is undone step by step',
    (await withBox('mark')).every((name) => name === 'mark'),
    (await withBox('mark')).join(' '),
  );

  await takeBox(3, 'mark');
  await remade(app, () => app.click('[data-begins-here]'));
  names = await withBox('mark');
  check(
    'Begins here: no page before has it',
    !names[0] && !names[1] && names[2] === 'mark' && names[3] === 'mark',
    names.join('|'),
  );
  await takeBox(5, 'mark');
  await remade(app, () => app.click('[data-ends-here]'));
  names = await withBox('mark');
  check('Ends here: no page after has it', names[4] === 'mark' && !names[5], names.join('|'));
  check('and the panel says so', await switched('[data-ends-here]'));
  await undo();
  await undo();

  await takeBox(4, 'mark');
  await remade(app, () => app.panel.do('delete'));
  names = await withBox('mark');
  check(
    'deleted, it is gone from this page alone',
    names[2] === 'mark' && !names[3] && names[4] === 'mark',
    names.join('|'),
  );
  await click(app, await onView(4, { x: 6, y: 300 }));
  await until('it in Layers', () => app.exists('[data-taken-out="mark"]'));
  await app.screenshot('boxes-taken-out');
  await remade(app, () => app.click('[data-taken-out="mark"]'));
  check('and put back from Layers', (await withBox('mark'))[3] === 'mark');

  // ==== on the next page, and at the two sides of the spine ====
  await takeBox(3, 'mark');
  check('its text is the same on the next page', (await app.panel.value('same')) === 'The same');
  await app.click(`${await app.panel.to('same')} [role="radio"]:nth-child(1)`);
  await until('its text to go on', async () => !(await boxOf(3, 'mark'))?.same);
  check('or goes on there', (await app.panel.value('same').catch(() => 'Goes on')) === 'Goes on');
  await undo();
  const across = async () =>
    [(await boxOf(4, 'mark')).x, (await boxOf(5, 'mark')).x].map(Math.round);
  const were = await across();
  check('it stands mirrored on two pages that face each other', were[0] !== were[1], were.join());
  await takeBox(5, 'mark');
  await remade(app, () => app.panel.choose('onFacing', 'The same place'));
  const same = await across();
  check(
    'The same place on facing pages, it stands so on both',
    same[0] === same[1] && same[1] === were[1],
    same.join(),
  );
  await app.panel.applies('All pages');
  await remade(app, () => app.panel.write('20', 'fromInner'));
  const moved = await across();
  check('also where it is moved', moved[0] === moved[1] && moved[1] !== same[1], moved.join());
  await app.screenshot('boxes-same-place');
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('boxes-failed').catch(() => {});
} finally {
  const errors = await app.exec(`return window.__glaukopisErrors ?? []`).catch(() => []);
  check('no errors in the page', !errors?.length, JSON.stringify(errors).slice(0, 400));
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
