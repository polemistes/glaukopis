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
/** Something that makes the pages anew, waited for. */
const then = (does) => remade(app, does);
/** Something chosen in the menu Add. */
const add = async (what) => {
  await app.click('[data-pages-add]');
  await app.waitFor('.menu');
  await sleep(150);
  await app.clickText('.menu [role="menuitem"]', what);
  await sleep(200);
};
/** What the box that is taken is to contain, chosen in the list at *Contains*. */
const contains = async (what) => {
  if (!(await app.exists('.popover'))) await app.click(app.panel.within('[data-contains] button'));
  await app.waitFor('.popover');
  await sleep(200);
  await then(() =>
    app.exec(
      `[...document.querySelectorAll('.popover button, .popover [role=option]')].find((e) => e.textContent.trim() === arguments[0]).click()`,
      what,
    ),
  );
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
        'The first page is pressed in its margin, Add page before; a Box from Add is drawn on it, *Choose an element* in it pressed, and Dedication chosen',
        7,
        async () => {
          await press(2, 10, 200);
          await then(() => app.panel.do('addBefore'));
          await add('Box');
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
  // ==== the rest follows here ====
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
