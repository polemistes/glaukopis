// What was settled of the pages and their boxes, each thing once in the program, as far as no other script does it.
// A box on a page that does not repeat is on every page like it, and the page then repeats with it, and with nothing
// else that is on it; a text that comes again in two boxes ends in the first of them, and what is left over is told;
// a page that is made to repeat has its margins on all that come; an image on every page is gone through by Previous
// and Next; a right click has what the panel has, in the same order, and then all that lies there; and each line of
// Layers has a small image of its thing, also of one that is hidden. Screenshots in e2e/output/settled-<what>.png.
//
//     node e2e/settled.mjs
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { boxImage, broughtIn, click, drawn, letGo, maps, remade, says, scroller, stamps, takenNow, thingsOn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-settled-'));
const told = (id, count) =>
  Array.from({ length: count }, (_, p) => `${id}${p} begins, ${'and the ice drifted north as the dogs slept beside the tent in the long blue light. '.repeat(3 + (p % 3))}`).join('\n\n');
writeFileSync(join(desk, 'north.md'), `---\ntitle: The North\n---\n\n# The log\n\n${told('Log', 60)}\n\n# The bear\n\n${told('Bear', 14)}\n`);
writeFileSync(join(desk, 'south.md'), `---\ntitle: The South\n---\n\n# The ice\n\n${told('Ice', 60)}\n`);
writeFileSync(
  join(desk, 'moon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="#dcd8cf"/><circle cx="150" cy="100" r="80" fill="#b9832a"/></svg>`,
);

const app = await App.launch({ width: 1440, height: 900, panel: true });
const pages = (call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const undo = () => remade(app, () => app.exec(`${scroller}.focus()`).then(() => app.keys(['Control', 'z'])));
const laid = () => pages('laid()');
const names = async () => (await laid()).map((one) => one?.design ?? '-');
/** The names of the boxes of each page, but for that of the text. */
const boxes = async () => (await maps(app)).map((map) => map.boxes.map((box) => box.name).filter((name) => name !== 'text'));
/** Takes a page by the tab under it. */
const takePage = async (n) => {
  const css = `[data-page-tab="${n}"]`;
  await app.exec(`${scroller}.scrollTop = 0`);
  // The tab may go again while the pages are made anew: it is to be there for a moment.
  await until(`the tab of page ${n}`, async () => {
    const seek = () => app.exec(`const t = document.querySelector(arguments[0]); if (t) t.scrollIntoView({ block: 'center' }); else ${scroller}.scrollTop += 500; return !!t`, css);
    if (!(await seek())) return false;
    await sleep(300);
    return seek();
  });
  await sleep(200);
  await app.click(css);
  await sleep(300);
};
/** Takes a box of a page by its line in Layers. */
const takeBox = async (n, name) => {
  await letGo(app).catch(() => {});
  await takePage(n);
  await until(`page ${n} in Layers`, () => app.exists(`[data-layers="${n}"] [data-layer="${name}"]`));
  await app.panel.layer(name);
  return until(`the box ${name} taken`, async () => {
    const now = await takenNow(app);
    return now?.is === 'box' && now.holds ? now : null;
  });
};
/** Where the middle of a part of a page stands in the window. */
const onPage = async (n, { x, y, width, height }) =>
  app.exec(
    `const p = ${scroller}.querySelector('[data-page="' + arguments[0] + '"]'); p.scrollIntoView({ block: 'center' }); const r = p.getBoundingClientRect(); const [w] = window.__glaukopisPages.sizes()[arguments[0] - 1]; const k = r.width / w; return { x: Math.round(r.left + arguments[1] * k), y: Math.round(r.top + arguments[2] * k) }`,
    n, x + width / 2, y + height / 2,
  );
/** A right click at a point, as the page sees one (`rightClick` in `harness.mjs`). */
const rightAt = ({ x, y }) =>
  app.exec(
    `const [x, y] = arguments; const common = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, screenX: x, screenY: y, view: window };
     const send = (event) => document.elementFromPoint(x, y).dispatchEvent(event);
     send(new PointerEvent('pointerdown', { ...common, button: 2, buttons: 2, pointerType: 'mouse', isPrimary: true }));
     send(new MouseEvent('contextmenu', { ...common, button: 2, buttons: 2 }));
     send(new PointerEvent('pointerup', { ...common, button: 2, buttons: 0, pointerType: 'mouse', isPrimary: true }));`,
    x, y,
  );
const choose = async (row, value) => {
  const css = app.panel.within(`${row} select`);
  await app.waitFor(css);
  const was = (await stamps(app)) + JSON.stringify(await laid());
  await app.exec(`const s = document.querySelector(arguments[0]); s.value = arguments[1]; s.dispatchEvent(new Event('change', { bubbles: true }));`, css, value);
  await until(`${value} at ${row}`, async () => (await stamps(app)) + JSON.stringify(await laid()) !== was);
  await drawn(app);
  await sleep(300);
};

try {
  await app.installErrorHook();
  await broughtIn(app, 'The North', join(desk, 'north.md'));
  const things = await thingsOn(app);
  const bear = things.find((thing) => thing.words.startsWith('The bear'))?.place.element;
  await remade(app, () => pages('onlyInBoxes(arguments[0])', [bear]));
  const letters = { style: { size: 9, lineSpacing: 12 } };

  // ==== every page like one that does not repeat ====
  await takePage(2);
  await app.click(app.panel.action('add'));
  await remade(app, () => app.clickText('.menu [role^="menuitem"]', 'After this page'));
  let run, mark;
  await remade(app, async () => (run = await pages('draw(arguments[0], arguments[1])', 3, { carries: { element: bear }, inner: 0, top: 0, width: 200, height: 220, ...letters })));
  await remade(app, async () => (mark = await pages('draw(arguments[0], arguments[1])', 3, { carries: 'nothing', empty: true, outer: 0, top: 300, width: 80, height: 80, ground: '#b0412f', shape: 'round' })));
  const before = { names: await names(), boxes: await boxes() };
  let now = await takeBox(3, run);
  const places = await app.panel.places();
  check('a box on a page that does not repeat can be from here on and on every page like it', places.slice(0, 3).join(' | ') === 'This page | From here on | Every page like this', places.join(' | '));
  await remade(app, () => app.panel.applies('Every page like this'));
  let after = { names: await names(), boxes: await boxes(), laid: await laid() };
  // The page of the text that faces it repeats already.
  check('the page repeats from then on, with the one that faces it, for as long as its text goes on', after.laid[2].repeats === 'two' && !after.laid[2].added && after.laid[4].added && after.names[3] === 'text' && after.names[4] === after.names[6], after.names.join(' '));
  check('with the box on each of them, and what else was on it on that page alone', after.boxes[2].includes(run) && after.boxes[2].includes(mark) && after.boxes[4].join() === run && after.boxes[6].join() === run, JSON.stringify(after.boxes));
  now = await until('the box taken still', () => takenNow(app));
  check('and what is said of it is said of all of them', now.holds === 'Every page like this', says(now));
  await app.screenshot('settled-again.png');
  await undo();
  after = { names: await names(), boxes: await boxes() };
  check('one undo has it as it was', JSON.stringify(after) === JSON.stringify(before), after.names.join(' '));

  // ==== Layers: what is hidden is seen there ====
  const file = await app.execAsync(`return await window.__TAURI_INTERNALS__.invoke('files_add_image', { name: arguments[0], content: arguments[1], folder: null })`, 'moon.svg', readFileSync(join(desk, 'moon.svg')).toString('base64'));
  const image = await boxImage(app, { hash: file.hash, extension: 'svg', name: 'moon.svg', alt: 'The moon' });
  await remade(app, () => pages('design(arguments[0])', { 'pages/text/boxes/logo': { ...image, outer: 0, top: -50, width: 60, height: 40 } }));
  await remade(app, () => pages('draw(arguments[0], arguments[1])', 3, { ...image, outer: -20, top: 280, width: 180, height: 120 }));
  await letGo(app).catch(() => {});
  await takePage(3);
  await until('the small images', () => app.exec(`return document.querySelectorAll('[data-layer] [data-small-image] image').length > 0`));
  const small = await app.exec(`return [...document.querySelectorAll('[data-layer]')].map((l) => ({ name: l.dataset.layer, images: l.querySelectorAll('image').length, round: !!l.querySelector('ellipse'), lines: (l.querySelector('path')?.getAttribute('d') ?? '').split('M').length - 1 }))`);
  check('each line of Layers has a small image of its thing: the image, the circle behind it, the lines of the text', small.some((one) => one.images === 1) && small.find((one) => one.name === mark)?.round && small.find((one) => one.name === run)?.lines > 3, JSON.stringify(small));
  await app.screenshot('settled-layers.png');

  // ==== an image on every page is gone through ====
  await takeBox(1, 'logo');
  const boxOf = () => app.exec(`return [...document.querySelectorAll('.pages-panel .name, [data-actions] ~ * .name')].map((e) => e.textContent).find((t) => /^Box \\d+ of \\d+$/.test(t)) ?? [...document.querySelectorAll('.name')].map((e) => e.textContent).find((t) => /^Box \\d+ of \\d+$/.test(t)) ?? null`);
  const first = await until('which it is', boxOf).catch(() => null);
  check('the panel says which of the boxes with an image it is', /^Box 1 of \d+$/.test(first ?? ''), String(first));
  await app.click('[data-box-go="next"]');
  await until('the next to be taken', async () => /^Box 2 of/.test((await boxOf()) ?? ''));
  check('and Next takes that on the page after', /^Page 2 >/.test((await takenNow(app))?.path ?? ''), says(await takenNow(app)));

  // ==== a right click ====
  await letGo(app).catch(() => {});
  const map = (await maps(app, [3]))[0];
  const circle = map.boxes.find((box) => box.name === mark);
  const point = await onPage(3, circle);
  await rightAt(point);
  await app.waitFor('.menu [role^="menuitem"]');
  await sleep(300);
  const menu = await app.exec(`return [...document.querySelectorAll('.menu [role^="menuitem"], .menu .heading, .menu h4')].map((e) => (e.querySelector('.label') ?? e).textContent.trim())`);
  await app.screenshot('settled-right-click.png');
  await app.press('Escape');
  await sleep(200);
  const acts = await app.exec(`return [...document.querySelectorAll('[data-actions] button span')].map((e) => e.textContent.trim())`);
  check('a right click has what the panel has, in the same order', acts.length > 3 && acts.every((name, i) => menu[i]?.startsWith(name)), `${menu.join(' | ')} // ${acts.join(' | ')}`);
  check('and then all that lies there, the page last', /^Page/.test(menu.at(-1)) && menu.length >= acts.length + 3, menu.slice(acts.length).join(' | '));

  // ==== a text that comes again in two boxes ends in one of them ====
  // Without what was drawn: the text would go on in the box that the page alone has.
  for (let i = 0; i < 4; i++) await undo();
  const half = (more) => ({ carries: { element: bear }, top: 0, width: 110, height: 150, ...letters, ...more });
  await remade(app, () => pages('design(arguments[0])', { 'pages/text/boxes/one': half({ inner: 0 }), 'pages/text/boxes/two': half({ inner: 130 }) }));
  const with_ = async (name) => (await boxes()).map((all) => all.includes(name));
  check('a text goes on in both of its boxes on every page', (await with_('one'))[4] && (await with_('two'))[4], JSON.stringify(await boxes()));
  now = await takeBox(2, 'one');
  await until('its boxes', boxOf);
  await remade(app, () => app.click(app.panel.within('[data-ends-here]')));
  const [one, two] = [await with_('one'), await with_('two')];
  check('Ends here: it is the last of them, on that page and all after', one[1] && !one.slice(2).some(Boolean) && two[0] && !two.slice(1).some(Boolean), JSON.stringify(await boxes()));
  now = await takenNow(app);
  check('and what is left over is told', now.facts.some((fact) => /^\d+ lines left over$/.test(fact)), says(now));
  await app.screenshot('settled-ends.png');
  await remade(app, () => app.click(app.panel.within('[data-ends-here]')));
  check('and no longer: both are there again', (await with_('one'))[4] && (await with_('two'))[4], JSON.stringify(await boxes()));

  // ==== what is said of a box on one page is always on that page ====
  await remade(app, () => app.click(app.panel.within('[data-ends-here]')));
  const stands = () => app.exec(`return document.querySelector('[data-page-follows] select')?.value ?? null`);
  check('where it ends goes with the text there', (await until('Page', stands)) === 'text');
  await choose('[data-page-follows]', 'page').catch(() => {});
  await sleep(500);
  check('or is always on that page', (await stands()) === 'page' && (await with_('one')).filter(Boolean).length === 2, JSON.stringify(await boxes()));

  // ==== the only text box of a page that the program added ====
  await letGo(app).catch(() => {});
  await takeBox(4, 'text');
  const canDelete = () => app.exec(`return !document.querySelector('[data-action="delete"]').disabled`);
  check('the only text box of a page that the program added cannot be deleted from that alone', !(await canDelete()), says(await takenNow(app)));
  await app.panel.applies('All pages');
  check('but from all pages', await canDelete());

  // ==== a page that is made to repeat takes what was said of it alone along ====
  await letGo(app).catch(() => {});
  await broughtIn(app, 'The South', join(desk, 'south.md'));
  await app.chooseWhat('Journal article');
  await drawn(app);
  await sleep(800);
  await takePage(1);
  if ((await app.panel.places()).includes('This page')) await app.panel.applies('This page');
  await remade(app, () => app.panel.write('60', 'top'));
  const tops = async () => (await maps(app, [1, 2, 3])).map((one) => Math.round(one.margins.top));
  const [here, other] = await tops();
  await takeBox(1, 'text');
  await choose('[data-add-pages]', 'one');
  const all = await tops();
  check('a margin of the first page alone is on all that come of it when it is made to repeat', here !== other && all.every((top) => top === here), `${here}, ${other}: ${all.join()} ${(await names()).join(' ')}`);
  await app.screenshot('settled-repeat.png');
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('settled-failed.png').catch(() => {});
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
