// Pages laid one by one (typesetting anew, step 18): boxes that each carry one
// element of the document or one picture of it, said by the design, since the
// boxes are not drawn in the window before step 19. A text goes on from box
// to box and from page to page, round a picture over the edges of two; the
// small text between has no name; what has no box stands on the pages after
// them. A word in a box is taken by a click and told of with its box, a double
// click goes to it in the text, what is written in the text is seen in the box
// and on no other page.
// Screenshots in e2e/output/laid-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { bar, broughtIn, click, drawn, letGo, maps, remade, says, scroller, stamps, thingsOn, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-laid-'));
writeFileSync(
  join(desk, 'moon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><circle cx="150" cy="150" r="148" fill="#39506b"/><circle cx="190" cy="180" r="38" fill="#a0b4c8"/></svg>`,
);
const told = (id, count) =>
  Array.from({ length: count }, (_, p) => `${id}${p} begins, ${'and the owl looks out over the sleeping city until the day is ending. '.repeat(3 + (p % 3))}`).join('\n\n');
writeFileSync(
  join(desk, 'winter.md'),
  `---\ntitle: Winter\n---\n\n# The Night\n\n${told('Night', 4)}\n\n![](moon.svg)\n\n${told('Dark', 9)}\n\n# Letters\n\n${told('Letter', 8)}\n\n# Small\n\nBetween them stands this.\n\n# Not placed yet\n\n${told('Rest', 3)}\n`,
);
const design = (app, changes) => remade(app, () => app.exec(`window.__glaukopisPages.design(arguments[0])`, changes));

const app = await App.launch({ width: 1440, height: 900 });
try {
  await app.installErrorHook();
  await broughtIn(app, 'Winter', join(desk, 'winter.md'));
  const before = await thingsOn(app);
  const of = (words) => before.find((thing) => thing.words.startsWith(words))?.place.element;
  const ids = { night: of('The Night'), letters: of('Letters'), small: of('Small'), rest: of('Not placed yet') };
  check('each is an element of its own', new Set(Object.values(ids)).size === 4 && !Object.values(ids).includes(undefined), JSON.stringify(ids));
  const moon = await app.exec(`return window.__glaukopisPages.figures?.() ?? null`);
  const letters = { style: { size: 9, lineSpacing: 12 } };
  const element = (id, more) => ({ carries: { element: id }, ...letters, ...more });
  await design(app, {
    'uses/all': { page: 'first', then: ['second', 'text'] },
    'pages/first': {
      boxes: {
        text: null,
        night: element(ids.night, { inner: 0, width: 200, top: 0, foot: 0 }),
        letters: element(ids.letters, { outer: 0, width: 160, top: 0, foot: 0 }),
        ...(moon?.length ? { moon: { carries: { figure: moon[0] }, away: 10, order: -1, inner: 130, width: 120, top: 200, height: 120 } } : {}),
      },
    },
    'pages/second': {
      boxes: {
        text: null,
        night: element(ids.night, { inner: 0, outer: 0, top: 0, height: 300, columns: 2 }),
        small: element(ids.small, { inner: 100, width: 180, top: 290, away: 10, inset: 10, ground: '#e0eaf0', order: 1 }),
        letters: element(ids.letters, { inner: 0, outer: 0, top: 330, foot: 0, columns: 2 }),
      },
    },
  });
  const boxes = (await maps(app)).map((map) => map.boxes.filter((box) => box.things.length).map((box) => `${box.name} ${box.carries}`).sort().join(', '));
  check('the first pages are the boxes that were laid', /letters element.*night element/.test(boxes[0]) && /small element/.test(boxes[1]), boxes.join(' | '));
  check('the picture has its own', !!moon?.length && boxes[0].includes('moon figure'), JSON.stringify(moon));
  const now = await thingsOn(app);
  const last = now.filter((thing) => thing.box === 'text' && thing.words).map((thing) => `${thing.page} ${thing.words.slice(0, 14)}`);
  check('what has no box stands on the pages after them', last.some((of) => of.startsWith('3 Not placed')), last.join(', '));
  const on = (word) => [...new Set(now.filter((thing) => thing.words.includes(word)).map((thing) => `${thing.page}.${thing.box}`))];
  check('a text goes on from box to box', on('Night0').join() === '1.night' && on('Dark8').join() === '2.night' && on('Letter0').join() === '1.letters' && on('Letter7').at(-1) === '2.letters', `${on('Dark8')} ${on('Letter7')}`);
  await app.exec(`${scroller}.scrollTop = 0`);
  await drawn(app);
  await app.screenshot('laid-first.png');

  // ---- taken where it stands ----
  await click(app, await wordAt(app, 'Between'));
  let taken = await bar(app);
  check('a word in a box is taken with the paragraph it is of', taken?.path.includes('Small') || taken?.path.includes('Box'), says(taken));
  await app.screenshot('laid-taken.png');
  // Out by the path to the box, which says what it contains.
  const step = await app.exec(
    `const s = [...document.querySelectorAll('[data-taken-bar] [data-path] button, [data-taken-bar] .path button')].find((b) => b.textContent.trim() === 'Box'); if (s) s.click(); return !!s;`);
  await sleep(300);
  taken = await bar(app);
  check('its box says which element it contains', step && says(taken).includes('Contains') && says(taken).includes('Small'), says(taken));
  await letGo(app);

  // ---- written in beside it ----
  const were = (await stamps(app)).split(',');
  // Two presses on a word select it in the text beside, where it is written over.
  const word = await wordAt(app, 'Between');
  await app.exec(
    `const el = document.elementFromPoint(arguments[0], arguments[1]);
     const at = { bubbles: true, cancelable: true, view: window, clientX: arguments[0], clientY: arguments[1] };
     for (const name of ['pointermove', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick'])
       el.dispatchEvent(name.startsWith('pointer') ? new PointerEvent(name, at) : new MouseEvent(name, at));`,
    word.x, word.y,
  );
  const there = await until('the word selected in the text', async () => {
    const said = await app.exec(`return document.activeElement?.closest?.('.ProseMirror') ? String(getSelection()) : ''`);
    return said.startsWith('Between') ? said : null;
  }, 10000).catch(() => null);
  check('a double click on it selects it in the text', !!there, String(there));
  await remade(app, () => app.keys('Among '));
  const are = (await stamps(app)).split(',');
  const changed = are.flatMap((stamp, n) => (stamp === were[n] ? [] : [n + 1]));
  check('what is written is seen in the box, and no other page is another', changed.join() === '2', changed.join());
  await app.screenshot('laid-written.png');
  check('it is the word that was written over', (await thingsOn(app)).some((thing) => thing.box === 'small' && thing.words.startsWith('Among')));
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('laid-failed.png').catch(() => {});
} finally {
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
