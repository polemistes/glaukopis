// The wishes beside the sketch of the pages (`docs/plans/working-with-the-pages/documents.js`), each done in the program
// by what one sees there. The five projects are made as like those of the sketch as they can be made: a novel, a
// poster, a magazine, a text with its translation, and an empty one. Each wish is a step by itself: what came of it is
// looked at, and a screenshot taken, e2e/output/wish-<project>-<n>.png. At the end a table says how each was done, and
// in how many steps: a press, a thing chosen or written, or a drag is one.
//
//     node e2e/wishes.mjs [novel|poster|magazine|translation|empty]
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, Key, root, sleep } from './harness.mjs';
import {
  broughtIn,
  click,
  drawn,
  letGo,
  maps,
  placeSaid,
  pointer,
  remade,
  scroller,
  takenNow,
  thingsOn,
  until,
  wordAt,
} from './on-pages.mjs';

const only = process.argv[2];
const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}
const near = (a, b, by = 1.5) => Math.abs(a - b) <= by;

const plan = join(root, 'docs/plans/working-with-the-pages');
/** The texts of the sketch: a piece of Nansen, and Caesar with a translation. */
const { NANSEN, CAESAR } = new Function(
  `${readFileSync(join(plan, 'material.js'), 'utf8')}; return { NANSEN, CAESAR };`,
)();
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-wishes-'));
const owl = join(desk, 'owl.jpg');
copyFileSync(join(plan, 'owl.jpg'), owl);
const write = (name, text) => {
  writeFileSync(join(desk, name), text);
  return join(desk, name);
};
/** A text in Markdown: its title, and its parts by their names, each of paragraphs. */
const written = (title, parts) =>
  `---\ntitle: ${title}\n---\n\n${Object.entries(parts)
    .map(([name, ps]) => `# ${name}\n\n${ps.join('\n\n')}`)
    .join('\n\n')}\n`;

const app = await App.launch({ width: 1440, height: 1000, panel: true });
const hook = (call, ...args) =>
  app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);

// ---- what one does ----

/** A point of a page, in points, as one of the window; the page is brought into view first. */
const at = async (n, x, y) => {
  const [w, h] = (await hook('sizes()'))[n - 1];
  for (let i = 0; i < 6; i++) {
    const found = await app.exec(
      `const s = ${scroller}, p = s.querySelector('[data-page="' + arguments[0] + '"]');
       if (!p) { s.scrollTop += arguments[0] > 2 ? 700 : -700; return null; }
       const b = s.getBoundingClientRect(), r = p.getBoundingClientRect(), y = r.top + arguments[2] * r.height;
       if (y < b.top + 30 || y > b.bottom - 50) { s.scrollTop += y - (b.top + b.bottom) / 2; return null; }
       return { x: Math.round(r.left + arguments[1] * r.width), y: Math.round(y), k: r.height };`,
      n,
      x / w,
      y / h,
    );
    if (found) return { x: found.x, y: found.y, k: found.k / h };
    await sleep(350);
    await drawn(app);
  }
  throw new Error(`page ${n} is not shown`);
};
const press = async (n, x, y) => {
  await click(app, await at(n, x, y));
  await sleep(250);
};
/** Drags from one point of a page to another. */
const drag = async (n, from, to, { shift = false } = {}) => {
  await at(n, ...to);
  const a = await at(n, ...from);
  const b = await at(n, ...to);
  if ((await at(n, ...from)).y !== a.y) throw new Error('both ends of a drag are not seen');
  const steps = [1, 2, 3, 4, 5].map((i) => ({
    type: 'pointerMove',
    origin: 'viewport',
    x: Math.round(a.x + ((b.x - a.x) * i) / 5),
    y: Math.round(a.y + ((b.y - a.y) * i) / 5),
    duration: 40,
  }));
  const down = [
    { type: 'pointerMove', origin: 'viewport', x: a.x, y: a.y },
    { type: 'pointerDown', button: 0 },
    ...steps,
  ];
  const mouse = (actions) => ({
    ...{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions },
  });
  const held = shift
    ? [
        {
          type: 'key',
          id: 'keyboard',
          actions: [{ type: 'pause' }, { type: 'keyDown', value: Key.Shift }],
        },
      ]
    : [];
  await app.cmd('POST', '/actions', { actions: [mouse(down), ...held] });
  await sleep(150);
  await pointer(app, [{ type: 'pointerUp', button: 0 }]);
  await app.cmd('DELETE', '/actions');
  await sleep(900);
  await drawn(app);
};
/** A press with Shift, which takes one thing more. */
const pressMore = async (n, x, y) => {
  const { x: left, y: top } = await at(n, x, y);
  const keys = [
    { type: 'keyDown', value: Key.Shift },
    ...Array(4).fill({ type: 'pause' }),
    { type: 'keyUp', value: Key.Shift },
  ];
  const mouse = [
    { type: 'pause' },
    { type: 'pointerMove', origin: 'viewport', x: left, y: top },
    { type: 'pointerDown', button: 0 },
    { type: 'pointerUp', button: 0 },
  ];
  await app.cmd('POST', '/actions', {
    actions: [
      { type: 'key', id: 'keyboard', actions: keys },
      { type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: mouse },
    ],
  });
  await sleep(300);
};
/** Something that makes the pages anew, waited for. */
const then = (does) => remade(app, does);
/** Something chosen in the menu Add. */
const add = async (what) => {
  await app.click('[data-pages-add]');
  await app.waitFor('.menu');
  await sleep(150);
  await app.clickText('.menu [role^="menuitem"]', what);
  await sleep(200);
};
/** What the box that is taken is to contain, chosen in the list at *Contains*. */
const contains = async (what) => {
  const button = app.panel.within('[data-contains] button');
  await app.waitFor(button);
  if (!(await app.exists('.popover'))) await app.click(button);
  await app.waitFor('.popover');
  await sleep(200);
  await then(() =>
    app.exec(
      `[...document.querySelectorAll('.popover button, .popover [role=option]')].find((e) => e.textContent.trim() === arguments[0]).click()`,
      what,
    ),
  );
};
/** A colour written for the ground of what is taken. */
const ground = async (hex) => {
  const field = '.popover input[aria-label="Hex"]';
  await app.panel.group('ground');
  await app.click(app.panel.within('[data-setting="ground"] button'));
  await app.waitFor(field);
  await app.click(field);
  await app.keys(['Control', 'a']);
  await app.keys(hex);
  await then(() => app.press('Enter'));
  await app.press('Escape');
  await sleep(200);
};
/** A box drawn on a page, for an element, or for a text that is written in it at once. */
const box = async (on, from, to, { shows, writes, what = 'Text box' }) => {
  await letGo(app);
  await add(what);
  await drag(on, from, to);
  if (shows) return contains(shows);
  if (!writes) return;
  await contains('New text');
  await until('the cursor in the box', () => hook('cursor()'));
  await then(() => app.keys(writes));
  await sleep(600);
};
/** A list that is no setting of the core's, by where it stands in the panel. */
const choose = (css, value) =>
  then(() =>
    app.exec(
      `const s = document.querySelector(arguments[0]); s.value = arguments[1]; s.dispatchEvent(new Event('change', { bubbles: true }));`,
      app.panel.within(css),
      value,
    ),
  );
/** Puts the cursor in the text at a point: the box is taken by the first press, and written in by the next. */
const into = async (n, x, y) => {
  await letGo(app);
  for (let i = 0; i < 4 && !(await hook('cursor()'))?.part; i++) await press(n, x, y);
};
/** The same at a word. */
const intoWord = async (word) => {
  await letGo(app);
  const point = await wordAt(app, word);
  for (let i = 0; i < 4 && !(await hook('cursor()'))?.part; i++) await click(app, point);
  await sleep(250);
};
/** An image dropped from the desk at a point of a page. */
const drop = async (file, n, x, y) => {
  const on = await at(n, x, y);
  await then(() =>
    app.execAsync(
      `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
       const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
       await emit('tauri://drag-enter', { paths: arguments[0], position });
       await emit('tauri://drag-over', { position });
       await emit('tauri://drag-drop', { paths: arguments[0], position });`,
      [file],
      on.x,
      on.y,
    ),
  );
};

// ---- what is seen ----

const pages = () => maps(app);
const boxes = async (n) => (await pages())[n - 1].boxes;
/** The first thing of a kind on the pages, with its page and its box. */
const thing = async (kind) => {
  for (const [i, map] of (await pages()).entries())
    for (const box of map.boxes)
      for (const one of box.things)
        if (one.kind === kind && one.width > 15) return { page: i + 1, map, box, ...one };
  return null;
};
const middle = ({ x, y, width, height }) => [x + width / 2, y + height / 2];

// ---- the wishes ----

const table = [];
let project = '';
let n = 0;
/**
 * A wish: how it is done, in so many steps, and what is then so. Each is done in the project as the one before it left
 * it, and begins with nothing taken.
 */
const wish = async (what, how, steps, does, holds) => {
  n++;
  await letGo(app).catch(() => {});
  let [ok, detail] = [false, ''];
  try {
    await does();
    const said = await holds();
    [ok, detail] = Array.isArray(said) ? said : [said, ''];
  } catch (error) {
    detail = String(error.message ?? error).slice(0, 300);
  }
  await letGo(app).catch(() => {});
  await sleep(200);
  await app.screenshot(`wish-${project}-${n}.png`);
  check(`${project}: ${what}`, ok, typeof detail === 'string' ? detail : JSON.stringify(detail));
  table.push([project, what, how, steps]);
};
/** Makes a project, unless another was asked for. */
const begin = async (name, make, wishes) => {
  if (only && only !== name) return;
  [project, n] = [name, 0];
  try {
    await app.home();
    await make();
    // The poster and the magazine have boxes made for them, and have said it by then.
    if (!['poster', 'magazine'].includes(name)) await placeSaid(app);
    await app.screenshot(`wish-${name}-0.png`);
    await wishes();
  } catch (error) {
    check(`${name}: went to its end`, false, String(error.stack ?? error).slice(0, 700));
    await app.screenshot(`wish-${name}-failed.png`).catch(() => {});
  }
};

try {
  await app.installErrorHook();

  // ==== a novel ====

  await begin(
    'novel',
    async () => {
      const birthday = NANSEN[4].split('Here follows')[0];
      const parts = {
        September: [
          ...NANSEN.slice(0, 3),
          '![The owl at the bow](owl.jpg)',
          ...[NANSEN[3], birthday, NANSEN[6]],
        ],
        October: NANSEN.slice(7, 13),
      };
      await broughtIn(app, 'Farthest North', write('novel.md', written('Farthest North', parts)));
      check('it is made a novel', await app.chooseWhat('Novel'));
      await sleep(1200);
      await drawn(app);
      // As *New text* at a box makes it.
      const dedication = 'To her who christened the ship and had the courage to wait';
      await hook('forBox(arguments[0], arguments[1])', 'Dedication', dedication);
    },
    async () => {
      const margins = async () => (await pages()).map(({ margins: m }) => m);
      const was = await margins();
      await wish(
        'The text goes too near the edges of the pages.',
        'The margin of a page is pressed, *Applies to* is All pages, and Inner margin and Outer margin are written',
        7,
        async () => {
          await press(3, 10, 200);
          await app.panel.applies('All pages');
          await then(() => app.panel.write('25', 'outer'));
          await then(() => app.panel.write('22', 'inner'));
        },
        async () => {
          const now = await margins();
          const wider = now.every((m) => near(m.outer, 70.9) && near(m.inner, 62.4));
          return [wider, `${was[2].outer} to ${now[2].outer} at the outer side`];
        },
      );
      const size = async () =>
        (await pages())[1].boxes
          .find((box) => box.carries === 'text')
          .things.find((one) => one.lines?.length).height;
      const high = await size();
      await wish(
        'The names of the chapters are too large.',
        'The name of a chapter is pressed twice, and Size made less: it holds for all of them',
        5,
        async () => {
          await intoWord('September');
          await app.panel.less('size');
          await app.panel.less('size');
          await then(() => app.panel.less('size'));
        },
        async () => {
          await intoWord('October');
          const { value } = await app.panel.read('size');
          return [value === '11.5 pt', `${high}, October ${value}`];
        },
      );
      const numbers = async () =>
        (await pages()).map((map) => map.boxes.some((box) => box.name === 'number'));
      await wish(
        'There should be no number on the first page.',
        'The number is pressed, and Delete',
        2,
        async () => {
          const number = (await boxes(2)).find((box) => box.name === 'number');
          await press(2, ...middle(number));
          await then(() => app.press('Delete'));
        },
        async () => {
          const now = await numbers();
          return [!now[1] && now.slice(2).every(Boolean), now.map(Number).join('')];
        },
      );
      await wish(
        'The image should stand at the foot of the page.',
        'The image is pressed twice, and Position is Bottom',
        3,
        async () => {
          const image = await thing('picture');
          await press(image.page, ...middle(image));
          await press(image.page, ...middle(image));
          await choose('[data-position] select', 'foot');
        },
        async () => {
          const { map, box, page } = await thing('picture');
          const [, h] = (await hook('sizes()'))[page - 1];
          const foot = h - map.margins.foot;
          return [near(box.y + box.height, foot, 2), `${box.y + box.height} of ${foot}`];
        },
      );
      const lines = async () => {
        await intoWord('Bentzen');
        return (await app.panel.read('lineSpacing')).value;
      };
      await wish(
        'The lines stand too close together.',
        'A paragraph is pressed twice, and Line spacing made more: it holds for the whole text',
        4,
        async () => {
          await intoWord('Bentzen');
          await app.panel.more('lineSpacing');
          await then(() => app.panel.more('lineSpacing'));
        },
        async () => {
          const now = await lines();
          return [now === '15 pt', now];
        },
      );
      await wish(
        'The dedication should have a page before the first.',
        'The first page is pressed in its margin, Add page before; a Text box from Add is drawn on it, *Choose an element* in it pressed, and Dedication chosen',
        7,
        async () => {
          await press(2, 10, 200);
          await then(() => app.panel.do('addBefore'));
          await add('Text box');
          await drag(2, [80, 150], [285, 230]);
          await press(2, 182, 190);
          await contains('Dedication');
        },
        async () => {
          const on = (await thingsOn(app)).filter((one) => one.words.includes('christened'));
          const next = (await thingsOn(app)).find((one) => one.words.startsWith('Tuesday'));
          return [on.length === 1 && on[0].page === 2 && next.page === 3, `page ${on[0]?.page}`];
        },
      );
    },
  );

  // ==== a poster ====

  await begin(
    'poster',
    async () => {
      const parts = {
        'An evening walk': ['An evening walk in the forest'],
        Saturday: ['Saturday 16 January at 19'],
        'The mill': [
          'We meet at the old mill. Bring a torch and warm clothes, and something hot to drink.',
        ],
        Free: ['Free'],
      };
      await broughtIn(app, 'Night Owls', write('poster.md', written('Night Owls', parts)));
      check('it is made a poster', await app.chooseWhat('Poster'));
      await placeSaid(app);
      await sleep(1200);
      await drawn(app);
      // The whole sheet is seen.
      await app.exec(`${scroller}.focus()`);
      for (let i = 0; i < 5; i++) await app.keys(['Control', '-']);
      await sleep(400);
      await drawn(app);
      // What the type has on it is deleted: the frames together, and the title and the text.
      await app.keys(['Control', 'a']);
      await sleep(300);
      await then(() => app.press('Delete'));
      for (const name of ['title', 'text']) {
        await letGo(app);
        await app.panel.layer(name);
        await then(() => app.panel.do('delete'));
      }
      check('the sheet is empty', !(await boxes(1)).length);
      await box(1, [60, 60], [782, 195], { shows: 'Title' });
      await into(1, 90, 75);
      await app.panel.applies('Only here');
      await then(() => app.panel.write('100', 'size'));
      await then(() => app.panel.write('110', 'lineSpacing'));
      await then(() => app.panel.choose('align', 'Centred'));
      await box(1, [150, 300], [710, 910], { what: 'Shape' });
      await box(1, [196, 140], [646, 778], { what: 'Image box' });
      await drop(owl, 1, 420, 450);
      await box(1, [60, 200], [782, 244], { shows: 'An evening walk' });
      await box(1, [60, 930], [782, 984], { shows: 'Saturday' });
      await box(1, [120, 1030], [722, 1130], { shows: 'The mill' });
      await box(1, [300, 1000], [542, 1000], { what: 'Line' });
      await letGo(app);
      await add('Shape');
      await drag(1, [640, 660], [760, 700], { shift: true });
      await app.panel.to('shape');
      await then(() => app.panel.choose('shape', 'Ellipse'));
      await contains('Free');
      check('all its boxes are drawn', (await boxes(1)).length === 8);
    },
    async () => {
      const by = async (test) => (await boxes(1)).filter(test);
      const titled = (box) => box.height > 130 && box.height < 140;
      await wish(
        'The owl hides a part of the title.',
        'The title is pressed where it is seen, and Bring to front',
        2,
        async () => {
          await press(1, 320, 100);
          await then(() => app.panel.do('front'));
        },
        async () => titled((await boxes(1)).at(-1)),
      );
      const isGrey = (box) => box.carries === 'nothing' && box.height > 500;
      await wish(
        'The grey behind the owl should go.',
        'It is pressed, and Delete',
        2,
        async () => {
          await press(1, 300, 860);
          await then(() => app.press('Delete'));
        },
        async () => !(await by(isGrey)).length && (await boxes(1)).length === 7,
      );
      const round = (box) => near(box.width, 114, 12) && near(box.width, box.height, 0.5);
      await wish(
        'There should be three circles, not one.',
        'It is pressed, Copy, and Paste twice; two are dragged to where they are to stand',
        6,
        async () => {
          const [one] = await by(round);
          await press(1, one.x + one.width - 20, one.y + 60);
          await app.keys(['Control', 'c']);
          await sleep(400);
          await then(() => app.keys(['Control', 'v']));
          await then(() => app.keys(['Control', 'v']));
          const last = (await boxes(1)).at(-1);
          await drag(1, middle(last), [150, 760]);
          await letGo(app);
          const second = (await boxes(1)).at(-2);
          await drag(1, [second.x + 95, second.y + 60], [180, 500]);
        },
        async () => {
          const all = await by(round);
          return [all.length === 3 && new Set(all.map((box) => box.x)).size === 3, all.length];
        },
      );
      const tops = async () => {
        const all = await by((box) => titled(box) || (box.y < 210 && box.height < 60));
        return all.map((box) => box.y).sort((a, b) => a - b);
      };
      const were = await tops();
      await wish(
        'The title and the line under it should both stand a little higher.',
        'The title is pressed, and the line with Shift; the arrow up with Shift moves them a centimetre',
        3,
        async () => {
          await press(1, 300, 120);
          await pressMore(1, 120, 215);
          await then(() => app.keys([Key.Shift, Key.ArrowUp]));
        },
        async () => {
          const now = await tops();
          const cm = 720 / 25.4;
          return [now.length === 2 && now.every((y, i) => near(were[i] - y, cm, 0.2)), now];
        },
      );
      let found = null;
      await wish(
        'The title should bend in an arc.',
        'Not possible, as in the sketch: the search finds nothing for it',
        2,
        async () => {
          await press(1, 300, 90);
          found = await app.panel.find('arc');
          await app.screenshot('wish-poster-arc.png');
          await app.panel.find('');
        },
        () => [found?.length === 0, found?.length],
      );
      await wish(
        'The whole sheet should be dark blue.',
        'The page is pressed in its margin, *Background and border* opened, Background pressed, and a colour written',
        5,
        async () => {
          await press(1, 20, 620);
          await ground('#1d2b4f');
        },
        async () => {
          await press(1, 20, 620);
          const now = await app.panel.value('ground');
          return [now === '#1d2b4f', now];
        },
      );
    },
  );

  // ==== a magazine ====

  await begin(
    'magazine',
    async () => {
      const table =
        '| Day | What was done | Frost |\n| --- | --- | --- |\n| 30 September | The ship was warped into better ice | 12.6° |\n| 3 October | Wind from the north-west | 16° |\n| 4 October | Soundings to 800 fathoms | 14° |';
      const parts = {
        'A bear at the tent': [
          ...[NANSEN[8], NANSEN[9], '![One of the ship’s company](owl.jpg)'],
          ...NANSEN.slice(10, 13),
        ],
        'The dogs are let loose': [NANSEN[3], NANSEN[13], table, NANSEN[6], NANSEN[7], NANSEN[14]],
        'A birthday': [NANSEN[4], NANSEN[5], NANSEN[0].split('No forms')[0]],
        Sandhoppers: [NANSEN[1], NANSEN[2], NANSEN[15]],
        Letters: ['Write to us before the end of the month.'],
      };
      await broughtIn(app, 'The Fram', write('magazine.md', written('The Fram, no. 3', parts)));
      check('it is made a magazine', await app.chooseWhat('Magazine'));
      await placeSaid(app);
      await sleep(1200);
      await drawn(app);
      // The cover goes; the first page is at the left, and four are added before those with the text.
      await press(1, 8, 600);
      await then(() => app.panel.do('delete'));
      await letGo(app);
      await then(() => app.panel.choose('firstLeft', 'Left'));
      for (let i = 0; i < 4; i++) {
        await press(1, 8, 300);
        await then(() => app.panel.do('addBefore'));
      }
      // Its texts are to stand in boxes of their own, so there is no box for the main text.
      await letGo(app);
      await press(5, 100, 200);
      await app.panel.applies('All pages');
      await then(() => app.panel.do('delete'));
      const inThree = async () => {
        await then(() => app.panel.write('3', 'columns'));
        await then(() => app.panel.turn('heading'));
      };
      await box(1, [40, 60], [550, 440], { shows: 'A bear at the tent' });
      await inThree();
      await box(1, [40, 500], [550, 630], { shows: 'A birthday' });
      await inThree();
      await box(2, [45, 60], [555, 740], { shows: 'The dogs are let loose' });
      await inThree();
      await box(2, [205, 420], [395, 494], {
        what: 'Shape',
        writes: 'What sort of insect can that be?',
      });
      await letGo(app);
      await press(2, 385, 484);
      await ground('#f3d675');
      await then(() => app.panel.choose('around', 'Is hidden by it'));
      await box(1, [150, 460], [300, 476], { writes: 'FARTHEST NORTH' });
      await letGo(app);
      await press(1, 290, 466);
      await then(() => app.panel.write('-90', 'turn'));
      await drag(1, [225, 468], [20, 330]);
      await box(3, [40, 60], [550, 740], {
        writes: 'Coats and caps of wolfskin, made to measure.',
      });
      await letGo(app);
      await press(3, 300, 700);
      await ground('#e4ecec');
      // The bear goes on in a box on the fourth page, asked for by the red sign at the first.
      await letGo(app);
      await at(1, 300, 300);
      const bear = (await boxes(1)).find((one) => one.height > 350).name;
      await app.click(`[data-go-on="${bear}"]`);
      await sleep(300);
      await drag(4, [45, 60], [555, 330]);
      await box(4, [45, 360], [555, 740], { shows: 'Sandhoppers' });
      await inThree();
      const now = await pages();
      const all = now.map((map) => map.boxes.length);
      check('its four pages are made', all.length === 4, all);
    },
    async () => {
      const yellow = async (on = 2) => (await boxes(on)).find((one) => near(one.height, 74, 3));
      const words = async (name) =>
        (await boxes(2)).find((one) => one.name === name)?.things.filter((one) => one.lines);
      const dogs = (await boxes(2)).find((one) => one.height > 600).name;
      await wish(
        'The yellow box hides some of the text.',
        'It is pressed, and Text wrap is *Around it*',
        3,
        async () => {
          const { x, y } = await yellow();
          await press(2, x + 160, y + 60);
          await then(() => app.panel.choose('around', 'Around it'));
        },
        async () => {
          const { x, y, width, height } = await yellow();
          const reaches = (line) =>
            line.y + line.height > y + 2 &&
            line.y < y + height - 2 &&
            line.words.some(([at_, wide]) => at_ + wide > x + 1 && at_ < x + width - 1);
          const under = (await words(dogs)).flatMap((one) => one.lines.filter(reaches));
          return [!under.length, `${under.length} lines under it`];
        },
      );
      const intoCell = async () => {
        const { page, x, y } = await thing('table');
        for (let i = 0; i < 3; i++) await press(page, x + 12, y + 30);
        return app.panel.value('columnWidth');
      };
      const wide = await intoCell();
      await wish(
        'The first column of the table should be wider.',
        'A cell in it is gone into by three presses, and Column width written',
        5,
        async () => {
          await intoCell();
          await then(() => app.panel.write('24', 'columnWidth'));
        },
        async () => {
          const now = await intoCell();
          return [now === '24 mm', `${wide} to ${now}`];
        },
      );
      const pageWith = async (word) =>
        (await thingsOn(app)).find((one) => one.words.includes(word))?.page;
      const sideWords = async () => (await boxes(1)).find((one) => near(one.width, 150, 4));
      const stood = (await sideWords()).turn;
      await wish(
        'The words at the side should not be turned.',
        'They are pressed, and Rotation, under *Place*, is 0; then dragged to where they have room',
        5,
        async () => {
          await press(1, 20, 330);
          await app.panel.group('places');
          await then(() => app.panel.write('0', 'turn'));
          const now = await sideWords();
          await drag(1, middle(now), [300, 710]);
        },
        async () => {
          const { x, width, height, turn } = await sideWords();
          const lies = !turn && x > 30 && width > 8 * height;
          return [stood === -90 && lies, `${width} by ${height}`];
        },
      );
      await wish(
        'The page at the right should come first.',
        'It is pressed in its margin, and Move earlier',
        2,
        async () => {
          await press(2, 588, 300);
          await then(() => app.panel.do('earlier'));
        },
        async () =>
          (await pageWith('chart-room')) === 2 && (await boxes(1)).some((one) => one.name === dogs),
      );
      await wish(
        'One more page after these two.',
        'The second is pressed in its margin, and Add page',
        2,
        async () => {
          await press(2, 588, 700);
          await then(() => app.panel.do('add'));
        },
        async () => {
          const now = await pages();
          const own = now[2].boxes.filter((one) => one.carries === 'element' && one.height > 20);
          return [now.length === 5 && !own.length, `${now.length} pages`];
        },
      );
      const left = async (name) => app.exists(`[data-go-on="${name}"]`);
      const birthday = (await boxes(2)).find((one) => near(one.height, 130, 2)).name;
      await wish(
        'There is no room for all of the birthday.',
        'The red sign at its box is pressed, and a box drawn for the rest, on the page that is new',
        2,
        async () => {
          await at(2, 300, 640);
          await app.click(`[data-go-on="${birthday}"]`);
          await sleep(300);
          await drag(3, [40, 60], [550, 200]);
        },
        async () => {
          await at(2, 300, 640);
          await sleep(300);
          const { said } = (await boxes(2)).find((one) => one.name === birthday);
          const rest = (await boxes(3)).find((one) => one.said === said);
          return [!(await left(birthday)) && !!rest?.things.length, rest?.things.length];
        },
      );
      await wish(
        'The yellow box should stand on the other page too.',
        'It is pressed, Copy; the other page pressed in its margin, and Paste',
        4,
        async () => {
          const { x, y } = await yellow(1);
          await press(1, x + 160, y + 60);
          await app.keys(['Control', 'c']);
          await sleep(400);
          await press(2, 588, 700);
          await then(() => app.keys(['Control', 'v']));
        },
        async () => !!(await yellow(1)) && !!(await yellow(2)),
      );
    },
  );

  // ==== a text and its translation ====

  await begin(
    'translation',
    async () => {
      const parts = { 'De bello Gallico': CAESAR[0], 'The war in Gaul': CAESAR[1] };
      await broughtIn(app, 'Caesar', write('caesar.md', written('The Gallic War', parts)));
      await app.panel.group('pages');
      await app.panel.choose('firstLeft', 'Left');
      await sleep(600);
      await press(1, 5, 300);
      await app.panel.applies('All pages');
      await then(() => app.panel.choose('paper', 'A5'));
      const margins = { inner: 15, outer: 13, top: 18, foot: 19 };
      for (const [id, mm] of Object.entries(margins))
        await then(() => app.panel.write(String(mm), id));
      // Two pages for the two texts, in the place of the one that the main text ran on.
      await letGo(app);
      await press(1, 200, 300);
      await app.panel.applies('All pages');
      await then(() => app.panel.do('delete'));
      await letGo(app);
      // The page is left, and repeats no more: it is the first of the two.
      await press(1, 5, 300);
      await then(() => app.panel.do('add'));
      await box(1, [37, 51], [377, 541], { shows: 'De bello Gallico' });
      await box(2, [43, 51], [382, 541], { shows: 'The war in Gaul' });
      await letGo(app);
      await press(1, 200, 300);
      await choose('[data-add-pages] select', 'two');
      const now = await pages();
      check('the two texts face each other, page by page', now.length === 4, `${now.length} pages`);
    },
    async () => {
      const wordsOn = async (on) =>
        (await thingsOn(app))
          .filter((one) => one.page === on)
          .map((one) => one.words)
          .join(' ');
      await wish(
        'The translation should stand at the left.',
        'Its page is pressed in the margin, and Move earlier',
        2,
        async () => {
          await press(2, 415, 300);
          await then(() => app.panel.do('earlier'));
        },
        async () => {
          const [left, right, next] = [await wordsOn(1), await wordsOn(2), await wordsOn(3)];
          return (
            left.startsWith('All Gaul') &&
            right.startsWith('Gallia est') &&
            !next.startsWith('Gallia')
          );
        },
      );
      await wish(
        'The owl should stand by the words about the Rhine.',
        'Image in the menu Add; the file is chosen, and drawn beside the words',
        4,
        async () => {
          // The file is chosen by the hook, in place of the dialog of the system.
          await app.execAsync(`return await window.__glaukopisAdding.picture(arguments[0])`, owl);
          await sleep(400);
          await drag(1, [260, 120], [370, 230]);
        },
        async () => {
          const image = await thing('picture');
          const lines = (await thingsOn(app))
            .filter((one) => one.page === 1 && one.lines && one.words.includes('Rhine'))
            .flatMap((one) => one.lines);
          const beside = lines.some((line) => line.y > image.y && line.y < image.y + image.height);
          return [image.page === 1 && image.box.carries === 'element' && beside, `${image.y}`];
        },
      );
      await wish(
        'A page with an image after the first two.',
        'The second page is pressed in its margin, Add page and *After this page*; an Image box from Add is drawn, and the image dropped on it. Two pages are added, so that the texts face each other still',
        6,
        async () => {
          await press(2, 415, 300);
          await app.panel.do('add');
          await app.waitFor('.menu');
          await then(() => app.clickText('.menu [role^="menuitem"]', 'After this page'));
          await box(3, [80, 120], [330, 440], { what: 'Image box' });
          await drop(owl, 3, 200, 280);
        },
        async () => {
          const now = await pages();
          const [three, four] = [now[2].boxes, now[3].boxes];
          const has = three.some((one) => one.things.some((it) => it.kind === 'picture'));
          const goesOn = (await wordsOn(5)).length > 100 && (await wordsOn(6)).length > 100;
          return [now.length === 6 && has && !four.length && goesOn, `${now.length} pages`];
        },
      );
      await wish(
        'The translation should be smaller than the Latin.',
        'A paragraph of it is pressed twice, *Applies to* is In “The war in Gaul”, and Size made less',
        6,
        async () => {
          await intoWord('Helvetii,');
          await app.panel.applies('In “The war in Gaul”');
          await app.panel.less('size');
          await then(() => app.panel.less('size'));
        },
        async () => {
          await press(1, 200, 440);
          await press(1, 200, 440);
          const english = (await app.panel.read('size')).value;
          await letGo(app);
          await press(2, 200, 440);
          await press(2, 200, 440);
          const latin = (await app.panel.read('size')).value;
          return [english === '9.5 pt' && latin === '10.5 pt', `${english}, ${latin}`];
        },
      );
    },
  );

  // ==== a new, empty project ====

  await begin(
    'empty',
    async () => {
      await app.beginProject();
      await app.type('dialog input', 'The winter');
      await app.clickText('dialog footer button', 'Create');
      await app.waitFor('.text-view .section', 8000);
      await app.view('pages');
      await sleep(800);
      await drawn(app);
      // It is written in at once.
      await into(1, 200, 200);
      await then(() => app.keys(NANSEN[2].slice(0, 260)));
      await sleep(500);
      const text = (await thingsOn(app)).map((one) => one.words).join(' ');
      check('it is written in on its page', text.startsWith('Bentzen'), text.slice(0, 40));
    },
    async () => {
      await wish(
        'A page with the title alone, before the text.',
        'The page is pressed in its margin, Add page before; a Text box from Add is drawn, Field pressed, and Title chosen',
        6,
        async () => {
          await press(1, 20, 300);
          await then(() => app.panel.do('addBefore'));
          await add('Text box');
          await drag(1, [120, 250], [480, 320]);
          await app.panel.do('field');
          await app.waitFor('.menu');
          await app.screenshot('wish-empty-field.png');
          await then(() => app.clickText('.menu [role^="menuitem"]', 'Title'));
        },
        async () => {
          const words = (await thingsOn(app)).map((one) => [one.page, one.words]);
          const first = words.filter(([on]) => on === 1);
          return [
            first.length === 1 && first[0][1].trim() === 'The winter' && words[1][0] === 2,
            words.map(([on, said]) => `${on}: ${said.slice(0, 20)}`).join('; '),
          ];
        },
      );
      await wish(
        'Two columns.',
        'The box of the text is pressed, and Columns made more',
        2,
        async () => {
          await press(2, 200, 400);
          await then(() => app.panel.more('columns'));
        },
        async () => {
          await letGo(app);
          await press(2, 200, 400);
          const { rows } = await app.panel.whole();
          const { value } = rows.find(({ id }) => id === 'columns');
          const xs = new Set(
            (await boxes(2))[0].things.flatMap((one) =>
              (one.lines ?? []).map((l) => Math.round(l.x)),
            ),
          );
          return [value === '2' && xs.size >= 2, `${value}, ${[...xs]}`];
        },
      );
      await wish(
        'An image at the top of every page.',
        'An Image box from Add is drawn at the top, the image dropped on it, and *Applies to* is All pages',
        6,
        async () => {
          await box(2, [113, 85], [482, 185], { what: 'Image box' });
          await drop(owl, 2, 300, 130);
          await then(() => app.panel.applies('All pages'));
        },
        async () => {
          const all = (await pages()).map((map) =>
            map.boxes.some(
              (one) => near(one.y, 85, 3) && one.things.some((it) => it.kind === 'picture'),
            ),
          );
          return [all.length === 2 && all.every(Boolean), all];
        },
      );
    },
  );
} catch (error) {
  check('the script ran to its end', false, String(error.stack ?? error).slice(0, 900));
  await app.screenshot('wish-failed.png').catch(() => {});
} finally {
  const errors = await app.exec(`return window.__glaukopisErrors ?? []`).catch(() => []);
  check('nothing went wrong in the window', !errors.length, errors.join('; ').slice(0, 500));
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}

console.log('\n| Project | Wish | How it is done | Steps |\n| --- | --- | --- | --- |');
for (const row of table) console.log(`| ${row.join(' | ')} |`);
const failed = checks.filter((one) => !one.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
