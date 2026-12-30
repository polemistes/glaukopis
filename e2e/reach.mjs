// How far a change reaches, as one sees it in the panel beside the pages. Applies to names what it reaches, and in a text in
// a box of its own it is that text at first; what was just set goes along to more, and stays as less is chosen; a header drawn
// on a page that was added is on that and all that follow, whatever their design, and no page comes of it; the title at the
// head of the left pages and the chapter's name at that of the right ones, made by hand in a plain document, and no page has
// both; a number at the far side of a box lets go of its width; several boxes have the settings of one, where one number
// has them stand in line; and what is said within a header, a page number or a text in a box is nearer to it than what its box
// says, so that every row does something at every place; and what is said of all headers and footers holds for each, whatever
// its box says. Screenshots in e2e/output/reach-<what>.png.
//
//     node e2e/reach.mjs
//     GLAUKOPIS_ROWS=all node e2e/reach.mjs     the rows of all groups, and not only those that are asked for most: ten minutes more
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, Key, sleep } from './harness.mjs';
import { broughtIn, click, clickInto, drawn, letGo, maps, placeSaid, pointer, remade, says, scroller, takenNow, thingsOn, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-reach-'));
const told = (id, count) =>
  Array.from({ length: count }, (_, p) => `${id}${p} begins, ${'and the ice drifted north as the dogs slept beside the tent in the long blue light. '.repeat(3 + (p % 3))}`).join('\n\n');
writeFileSync(
  join(desk, 'north.md'),
  `${['The log', 'The bear and the long way home over the ice of the northern sea', 'The ice'].map((name, n) => `# ${name}\n\n${told(['Log', 'Bear', 'Ice'][n], 26)}`).join('\n\n')}\n`,
);

const app = await App.launch({ width: 1440, height: 900, panel: true });
const pages = (call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const undo = () => remade(app, () => app.exec(`${scroller}.focus()`).then(() => app.keys(['Control', 'z'])));
const toPage = async (n) => {
  // Only the pages near what is in view are there: one further on is come to a window at a time.
  for (let i = 0, there = 0; i < 30 && there < 2; i++) {
    const found = await app.exec(
      `const s = ${scroller}; const p = s.querySelector('[data-page="' + arguments[0] + '"]');
       if (p) s.scrollTop += p.getBoundingClientRect().top - s.getBoundingClientRect().top - 16;
       else {
         const [first] = [...s.querySelectorAll('[data-page]')].map((one) => Number(one.dataset.page));
         s.scrollTop += (arguments[0] > (first ?? 0) ? 1 : -1) * s.clientHeight * 0.8;
       }
       return !!p;`,
      n,
    );
    if (found) there++;
    await sleep(300);
  }
  await drawn(app);
};
/** A point of a page, in points, as a point of the window. */
const at = (n, x, y) =>
  app.exec(
    `const p = document.querySelector('[data-page="' + arguments[0] + '"]').getBoundingClientRect(); const [w, h] = window.__glaukopisPages.sizes()[arguments[0] - 1];
     return { x: Math.round(p.left + (arguments[1] / w) * p.width), y: Math.round(p.top + (arguments[2] / h) * p.height) };`,
    n, x, y,
  );
/** Draws a text box on a page and has it say one field, as one does by hand. */
const boxWithField = async (n, from, to, field) => {
  await letGo(app).catch(() => {});
  await toPage(n);
  await app.click('[data-pages-add]');
  await app.waitFor('.menu');
  await sleep(150);
  await app.clickText('.menu [role^="menuitem"]', 'Text box');
  await sleep(150);
  const [a, b] = [await at(n, ...from), await at(n, ...to)];
  const way = [1, 2, 3, 4, 5, 6].map((i) => ({ type: 'pointerMove', origin: 'viewport', x: Math.round(a.x + ((b.x - a.x) * i) / 6), y: Math.round(a.y + ((b.y - a.y) * i) / 6), duration: 40 }));
  await pointer(app, [{ type: 'pointerMove', origin: 'viewport', ...a }, { type: 'pointerDown', button: 0 }, { type: 'pause', duration: 60 }, ...way]);
  await remade(app, () => pointer(app, [{ type: 'pointerUp', button: 0 }]));
  await app.cmd('DELETE', '/actions');
  await app.panel.do('field');
  await app.waitFor('.menu');
  await remade(app, () => app.clickText('.menu [role^="menuitem"]', field));
  await app.panel.step('box');
  return until('the box taken', async () => ((await takenNow(app))?.is === 'box' ? takenNow(app) : null));
};
/** A press with Shift, which takes a box together with those that are taken. */
const withShift = ({ x, y }) =>
  app.cmd('POST', '/actions', {
    actions: [
      { type: 'key', id: 'keyboard', actions: [{ type: 'keyDown', value: Key.Shift }, ...Array(4).fill({ type: 'pause' }), { type: 'keyUp', value: Key.Shift }] },
      { type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pause' }, { type: 'pointerMove', origin: 'viewport', x, y }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }] },
    ],
  });
/** Takes a box of a page by a press in its middle, where the page is in view. */
const takeBox = async (n, name) => {
  await until(`the box ${name}`, async () => (await maps(app, [n]))[0]?.boxes.some((box) => box.name === name));
  for (let i = 0; i < 4; i++) {
    const box = (await maps(app, [n]))[0].boxes.find((one) => one.name === name);
    await click(app, await at(n, box.x + box.width / 2, box.y + box.height / 2));
    await sleep(400);
    if ((await takenNow(app))?.is === 'box') return takenNow(app);
  }
  throw new Error(`the box ${name} was not taken`);
};
const sizeOf = async (start) => (await thingsOn(app)).find((one) => one.words.startsWith(start))?.look.size;
const count = () => app.exec(`return window.__glaukopisPages.stamps().length`);

try {
  await app.installErrorHook();
  await broughtIn(app, 'The North', join(desk, 'north.md'));
  await placeSaid(app);

  // ==== what it reaches is named, and a narrower choice takes nothing away ====
  await clickInto(app, await wordAt(app, 'Bear3'));
  let now = await until('the paragraph', async () => ((await takenNow(app))?.holds ? takenNow(app) : null));
  check('of a paragraph it is every one of its kind, by the name of that', now.holds === 'All text', says(now));
  const places = await app.panel.places();
  check('with all of a long name in the list', places.some((one) => one.includes('over the ice of the northern sea')), places.join(' | '));
  await app.click(app.panel.within('[data-holds]'));
  await sleep(300);
  check('and none of it cut off', await app.exec(`return [...document.querySelectorAll('.menu .label > span')].every((one) => one.scrollWidth <= one.clientWidth + 1)`));
  await app.screenshot('reach-1-places.png');
  await app.press('Escape');
  const usual = await sizeOf('Log2');
  await remade(app, () => app.panel.more('size'));
  await app.panel.applies(places.find((one) => one.startsWith('In “The bear')));
  await sleep(300);
  await app.screenshot('reach-2-narrower.png');
  check('what was set for all stays with all as less is chosen', (await sizeOf('Log2')) === usual + 0.5 && (await sizeOf('Bear2')) === usual + 0.5);
  await remade(app, () => app.panel.more('size'));
  check('and what is set next is of that alone', (await sizeOf('Log2')) === usual + 0.5 && (await sizeOf('Bear2')) === usual + 1, `${await sizeOf('Log2')} ${await sizeOf('Bear2')}`);
  await undo();
  await undo();
  await app.panel.applies('Only here');
  await remade(app, () => app.panel.more('size'));
  await remade(app, () => app.panel.applies('All text'));
  check('what was set for one goes along to all', (await sizeOf('Log2')) === usual + 0.5, `${await sizeOf('Log2')}`);
  await undo();
  await undo();

  // ==== the title on left pages, the name of the chapter on right ones ====
  const [{ margins }] = await maps(app, [2]);
  const [width] = (await pages('sizes()'))[1];
  // By the number of a page: the left ones have the outer margin at their left.
  const head = (n) => [[(n % 2 ? margins.inner : margins.outer) + 2, 22], [width - (n % 2 ? margins.outer : margins.inner) - 2, 44]];
  for (const [n, field, side] of [[4, 'Title', 'Left page only'], [5, 'Level 1 name', 'Right page only']]) {
    now = await boxWithField(n, ...head(n), field);
    if (n === 4) check('a box that its page alone has says nothing of facing pages', !now.settings.includes('onFacing'), now.settings.join());
    await remade(app, () => app.panel.applies('All pages'));
    await app.click(`${await app.panel.to('same')} [role="radio"]:nth-child(2)`);
    await sleep(700);
    await drawn(app);
    if (n === 4) await app.screenshot('reach-3-on-facing.png');
    await remade(app, () => app.panel.choose('onFacing', side));
  }
  const heads = (await maps(app)).map((map) => map.boxes.filter((box) => box.carries === 'element' && box.y < margins.top).length);
  check('every page has one of the two headers', heads.length > 6 && heads.every((some) => some === 1), heads.join());
  const saidAt = (await thingsOn(app)).filter((one) => one.y < margins.top && one.place.element && one.words).map((one) => `${one.page}:${one.words}`);
  check('the title at the left, and the chapter at the right', saidAt.every((one) => (Number(one.split(':')[0]) % 2 ? !/:The North$/.test(one) : /:The North$/.test(one))), saidAt.slice(0, 6).join(' | '));
  await toPage(4);
  await app.screenshot('reach-4-two-headers.png');
  now = await takenNow(app);
  check('the row says where the box is', (await app.panel.value('onFacing')) === 'Right page only', says(now));

  // ==== from here on, on a page that was added ====
  await letGo(app);
  const before = await count();
  await remade(app, () => pages(`lay(arguments[0], { do: 'after', id: 'added1' })`, 3));
  await toPage(4);
  const mark = await pages('draw(arguments[0], arguments[1])', 4, { carries: 'nothing', empty: true, inner: 0, top: 200, width: 60, height: 60, ground: '#b0412f' });
  await until('the mark', async () => (await maps(app, [4]))[0].boxes.some((box) => box.name === mark));
  await toPage(4);
  now = await takeBox(4, mark);
  const there = await app.panel.places();
  check('a shape on a page that was added can be from here on', there.includes('From here on'), there.join(' | '));
  await remade(app, () => app.panel.applies('From here on'));
  const withMark = async () => (await maps(app)).map((map) => Number(map.boxes.some((box) => box.name.startsWith(mark)))).join('');
  const marked = await withMark();
  check('it is on that page and all that follow', /^0001+$/.test(marked), marked);
  check('and no page came of it', (await count()) === before + 1, `${await count()} of ${before + 1}`);
  await app.screenshot('reach-5-from-here-on.png');
  await remade(app, () => pages(`lay(arguments[0], { do: 'after', id: 'added2' })`, 6));
  check('one that is added after has it as well', /^0001+$/.test(await withMark()) && (await count()) === before + 2, await withMark());
  await undo();
  await undo();
  check('one undo takes it back', /^00010+$/.test(await withMark()), await withMark());

  // ==== a number at the far side, and several boxes ====
  await letGo(app);
  const names = [];
  for (const [i, top] of [60, 95, 130].entries())
    names.push(await pages('draw(arguments[0], arguments[1])', 4, { carries: 'nothing', empty: true, inner: 90 + i * 70, top, width: 50, height: 40, ground: '#2f6db0' }));
  await until('the boxes', async () => {
    const there = (await maps(app, [4]))[0].boxes.map((box) => box.name);
    return names.every((name) => there.includes(name));
  });
  await sleep(600);
  await drawn(app);
  const boxOf = async (name) => (await maps(app, [4]))[0].boxes.find((box) => box.name === name);
  const middle = async (name) => {
    const box = await boxOf(name);
    return at(4, box.x + box.width / 2, box.y + box.height / 2);
  };
  await takeBox(4, names[0]);
  await app.panel.write('100 pt', 'fromOuter');
  await sleep(900);
  const box = await boxOf(names[0]);
  check('a number at the far side is where the box goes to', box.width > 60, `${box.width}`);
  await app.screenshot('reach-6-outer.png');
  await undo();
  for (const name of names.slice(1)) {
    await withShift(await middle(name));
    await sleep(500);
  }
  const together = await until('the settings of the three', async () => {
    const it = await app.panel.whole();
    return it?.is === 'several' && it.rows.length ? it : null;
  });
  check('three together have the settings of one', together.rows.some((row) => row.id === 'boxWidth' && /mm/.test(row.value)), `${together.name}: ${together.rows.map((row) => `${row.id}=${row.value}`).join(', ')}`);
  await app.panel.to('fromTop');
  await app.screenshot('reach-7-several.png');
  check('what differs is empty', (await app.panel.value('fromTop')) === '', await app.panel.value('fromTop'));
  await remade(app, () => app.panel.write('20 mm', 'fromTop'));
  const tops = async () => (await Promise.all(names.map(boxOf))).map((one) => Math.round(one.y)).join();
  check('one number has them stand in line', new Set((await tops()).split(',')).size === 1, await tops());
  check('and is read there', (await app.panel.value('fromTop')) === '20 mm', await app.panel.value('fromTop'));
  await app.screenshot('reach-8-in-line.png');
  await undo();
  check('one undo has them as they were', new Set((await tops()).split(',')).size === 3, await tops());

  // ==== the headers of a document type, and one element alone ====
  await letGo(app);
  await broughtIn(app, 'The South', join(desk, 'north.md'));
  await app.chooseWhat('Academic book');
  await drawn(app);
  await sleep(1200);
  /** Of each page the element that its text is of, and its headers, by their names in the design. */
  const headers = async () =>
    (await maps(app)).map((map) => ({
      page: map.number,
      of: map.boxes.find((box) => box.name === 'text')?.things.at(-1)?.place.element ?? null,
      heads: map.boxes.filter((box) => box.name.startsWith('head') && box.things.length),
    }));
  const names_ = (all) => all.map(({ page, heads }) => `${page}:${heads.map((box) => box.name).sort().join('+') || '-'}`);
  const were = await headers();
  const right = were.find((one) => one.page % 2 && one.heads.length);
  check('a book has one header on its left pages and another on its right ones', !!right && were.every((one) => !one.heads.length || (one.heads.length === 1 && one.heads[0].name === (one.page % 2 ? 'head' : 'head-left'))), names_(were).join(' '));
  await toPage(right.page);
  now = await takeBox(right.page, 'head');
  check('it says that it is on right pages only', (await app.panel.value('onFacing')) === 'Right page only', says(now));
  await app.panel.applies('In “The log”');
  await app.screenshot('reach-9-of-a-type.png');
  await remade(app, () => app.panel.choose('onFacing', 'Left page only'));
  const then = await headers();
  const wanted = were.map((one) => (one.of !== right.of || !one.heads.length ? one : { ...one, heads: one.page % 2 ? [] : [{ name: 'head' }, { name: 'head-left' }] }));
  check('said in one chapter, it is of the pages of that alone', names_(then).join(' ') === names_(wanted).join(' ') && names_(then).join() !== names_(were).join(), names_(then).join(' '));
  await undo();

  // ==== the number of a page, whose box says where it stands ====
  const folios = async () => (await thingsOn(app)).filter((one) => one.box === 'number' && one.lines);
  /** Where the number stands in its box on each page: at the left, in the middle, at the right. */
  const stand = async () => {
    const boxes = (await maps(app)).map((map) => map.boxes.find((box) => box.name === 'number')).filter((box) => box?.things.length);
    return boxes.map((box) => {
      const [x, width] = box.things[0].lines[0].words[0];
      const [before, after] = [x - box.x, box.x + box.width - x - width];
      return Math.abs(before - after) < 1 ? 'middle' : before < after ? 'left' : 'right';
    });
  };
  await toPage(right.page);
  const folio = (await folios()).find((one) => one.page === right.page);
  await clickInto(app, await at(right.page, folio.x + folio.width - 3, folio.y + folio.height / 2));
  now = await until('the number to be taken', async () => ((await takenNow(app))?.is === 'thing' ? takenNow(app) : null));
  check('of the number of a page it is that text at first', now.holds === 'In “Page number”', says(now));
  const first = (await stand()).join();
  check('it stands at the outer side, and in the middle where a chapter opens', ['left', 'middle', 'right'].every((is) => first.includes(is)), first);
  for (const [chosen, is] of [['Left', 'left'], ['Centred', 'middle']]) {
    await remade(app, () => app.panel.choose('align', chosen));
    const now = await stand();
    check(`${chosen}, said within it, holds over what the box says of it on each page`, now.length > 6 && now.every((one) => one === is) && (await app.panel.value('align')) === chosen, now.join());
  }
  await app.screenshot('reach-10-page-number.png');
  await undo();
  await undo();
  check('and undone it stands as it did', (await stand()).join() === first, (await stand()).join());

  // ==== all headers and footers, whatever the box of one says of itself ====
  /** How far from the left side of its box the first word of each header and of each page number stands. */
  const allStand = async () =>
    (await maps(app)).flatMap((map) => map.boxes.filter((box) => /^(head|number)/.test(box.name) && box.things.length).map((box) => Math.round(box.things[0].lines[0].words[0][0] - box.x)));
  const stood = (await allStand()).join();
  await app.panel.applies('All Header and footer');
  await remade(app, () => app.panel.choose('align', 'Left'));
  const left = await allStand();
  check('what is said of all headers and footers holds for every one', left.length > 12 && left.every((x) => x === 0) && /[1-9]/.test(stood), `${left.join()} of ${stood}`);
  await app.screenshot('reach-12-all-headers.png');
  await remade(app, () => app.panel.reset('align'));
  check('and Reset brings back what the document type said of each', (await allStand()).join() === stood && !(await app.panel.whole()).rows.some((row) => row.id === 'align' && row.said), (await allStand()).join());

  // ==== every row does something at every place, whatever the box says of its text ====
  /** Another thing said in a row, by its own field: a number one step more, a switch turned, another of its choices. Nothing where it is grey. */
  const turnRow = (id) =>
    app.exec(
      `const row = document.querySelector('[data-panel-of] [data-setting="' + arguments[0] + '"]');
       if (!row || row.dataset.idle) return false;
       const more = row.querySelector('.field [data-more]'), radios = [...row.querySelectorAll('[role=radio]')];
       const select = row.querySelector('.field select'), check = row.querySelector('.field input[type=checkbox]');
       if (more && !more.disabled) more.click();
       else if (check) check.click();
       else if (radios.length) radios[(radios.findIndex((r) => r.getAttribute('aria-checked') === 'true') + 1) % radios.length].click();
       else if (select) {
         const others = [...select.options].filter((o) => !o.selected && !o.disabled);
         select.value = others.at(-1).value;
         select.dispatchEvent(new Event('change', { bubbles: true }));
       } else return false;
       return true;`,
      id,
    );
  const nothing = [];
  let tried = 0;
  for (const [what, name] of [['the header', 'head'], ['the page number', 'number']]) {
    await letGo(app).catch(() => {});
    await toPage(right.page);
    const box = (await maps(app, [right.page]))[0].boxes.find((one) => one.name === name);
    const [thing] = box.things;
    await clickInto(app, await at(right.page, thing.x + thing.width / 2, thing.y + thing.height / 2));
    await until(what, async () => (await takenNow(app))?.is === 'thing');
    if (process.env.GLAUKOPIS_ROWS === 'all')
      for (const head of await app.exec(`return [...document.querySelectorAll('[data-panel-of] [data-group-head]')].map((h) => h.dataset.groupHead)`)) await app.panel.group(head);
    for (const place of await app.panel.places()) {
      await app.panel.applies(place);
      await sleep(300);
      for (const { id } of (await app.panel.whole()).rows) {
        const before = await app.panel.value(id);
        if (!(await turnRow(id))) continue;
        tried++;
        await sleep(700);
        await drawn(app);
        const then = await app.panel.value(id);
        if (then === before) nothing.push(`${id} of ${what}, ${place}: ${then}`);
        await app.exec(`${scroller}.focus()`);
        await app.keys(['Control', 'z']);
        await sleep(350);
      }
    }
  }
  check('every row of a header and a page number does something at every place', tried > 30 && !nothing.length, `${tried} tried; ${nothing.join('; ')}`);

  await toPage(right.page);
  await letGo(app).catch(() => {});
  await takeBox(right.page, 'head');
  await app.screenshot('reach-11-in-one-chapter.png');
  // The panel as narrow as it goes, with a long name in the row.
  const line = await app.exec(`const r = document.querySelector('[data-panel-of]').getBoundingClientRect(); return { x: Math.round(r.left) - 1, y: Math.round(r.top + r.height / 2) }`);
  await pointer(app, [{ type: 'pointerMove', origin: 'viewport', ...line }, { type: 'pointerDown', button: 0 }, ...[40, 90, 160].map((by) => ({ type: 'pointerMove', origin: 'viewport', x: line.x + by, y: line.y, duration: 60 })), { type: 'pointerUp', button: 0 }]);
  await app.cmd('DELETE', '/actions');
  await sleep(500);
  const cut = await app.exec(`const p = document.querySelector('[data-panel-of]'); return p.querySelector('.body').scrollWidth - p.querySelector('.body').clientWidth`);
  check('nothing stands past the side of a narrow panel', cut <= 1, String(cut));
  await app.screenshot('reach-12-narrow.png');
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 1200));
  await app.screenshot('reach-failed.png').catch(() => {});
} finally {
  const errors = await app.exec(`return window.__glaukopisErrors ?? []`).catch(() => []);
  check('no errors in the page', !errors?.length, JSON.stringify(errors).slice(0, 400));
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((one) => !one.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
