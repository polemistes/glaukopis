// Two pages of a magazine that face each other, laid by hand (typesetting
// anew, step 20): pages are added by hand, each with a design of its own, and
// boxes are drawn on them as the pointer draws them, each given an element.
// Three texts begin on the two pages and go on on a later page that is laid
// by hand too; a picture stands over the edges of two of their boxes, with the
// text of both round it; a small text stands between them. What has no box
// yet stands after the pages laid. A page added is made though nothing is on
// it, and taken away again; one is moved; undo takes back what was laid.
// Screenshots in e2e/output/magazine-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App } from './harness.mjs';
import { broughtIn, drawn, maps, remade, scroller, thingsOn } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-magazine-'));
writeFileSync(
  join(desk, 'moon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><circle cx="150" cy="150" r="148" fill="#39506b"/><circle cx="190" cy="180" r="38" fill="#a0b4c8"/></svg>`,
);
const told = (id, count) =>
  Array.from({ length: count }, (_, p) => `${id}${p} begins, ${'and the owl looks out over the sleeping city until the day is ending. '.repeat(3 + (p % 3))}`).join('\n\n');
writeFileSync(
  join(desk, 'winter.md'),
  `---\ntitle: Winter\n---\n\n# The Night\n\n${told('Night', 3)}\n\n![](moon.svg)\n\n${told('Dark', 10)}\n\n# Letters\n\n${told('Letter', 12)}\n\n# Owls\n\n${told('Owl', 12)}\n\n# Small\n\nBetween them stands this, and no more.\n\n# Not placed yet\n\n${told('Rest', 3)}\n`,
);

const hook = (app, call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const lay = (app, page, what) => hook(app, 'lay(arguments[0], arguments[1])', page, what);
const laid = (app) => app.exec(`return window.__glaukopisPages.laid()`);
const draw = (app, page, said) => remade(app, () => hook(app, 'draw(arguments[0], arguments[1])', page, said));
const undo = (app) => remade(app, () => app.keys(['Control', 'z']));
const toPage = async (app, n) => {
  await app.exec(`const s = ${scroller}; const p = s.querySelector('[data-page="' + arguments[0] + '"]'); if (p) s.scrollTop += p.getBoundingClientRect().top - s.getBoundingClientRect().top - 12;`, n);
  await drawn(app);
};
let made = 0;
const id = () => `m${++made}`;
const letters = { style: { size: 9, lineSpacing: 12 } };
const element = (of, more) => ({ carries: { element: of }, ...letters, ...more });

const app = await App.launch({ width: 1440, height: 900 });
try {
  await app.installErrorHook();
  await broughtIn(app, 'Winter', join(desk, 'winter.md'));
  const before = await thingsOn(app);
  const of = (words) => before.find((thing) => thing.words.startsWith(words))?.place.element;
  const ids = { night: of('The Night'), letters: of('Letters'), owls: of('Owls'), small: of('Small') };
  check('each is an element of its own', new Set(Object.values(ids)).size === 4 && !Object.values(ids).includes(undefined), JSON.stringify(ids));
  const moon = (await hook(app, 'figures()'))?.[0];
  check('the picture can be named', !!moon);
  // Pages that face each other.
  // Where they do already nothing is made anew.
  await remade(app, () => app.exec(`window.__glaukopisPages.design({ single: false })`)).catch(() => {});
  const pages = (await laid(app)).length;

  // Four pages laid by hand before all the text: the first alone, the two that face each other, and one for what goes on.
  await remade(app, () => lay(app, 1, { do: 'before', id: id() }));
  for (const page of [1, 2, 3]) await remade(app, () => lay(app, page, { do: 'after', id: id() }));
  let now = await laid(app);
  check('four pages are laid by hand, each with a design of its own', now.slice(0, 4).every((page) => page?.own && page.once) && !now[4]?.own, JSON.stringify(now.slice(0, 5)));
  check('the pages laid stand before the text, which goes on after them', now.length === pages + 4, `${pages} → ${now.length}`);
  const empty = (await maps(app, [1, 2, 3, 4])).every((map) => map.boxes.every((box) => !box.things.length));
  check('a page that is added is empty', empty);

  const [[width, height]] = await app.exec(`return window.__glaukopisPages.sizes()`);
  const [map2] = await maps(app, [2]);
  const { inner, outer, top, foot } = map2.margins;
  const wide = width - inner - outer;
  const high = height - top - foot;
  const half = (wide - 16) / 2;
  // Page 2, at the left: the night and the letters side by side, the moon over the edges of both.
  await draw(app, 2, element(ids.night, { inner: 0, width: half, top: 0, height: high }));
  await draw(app, 2, element(ids.letters, { inner: half + 16, width: half, top: 0, height: high }));
  if (moon) await draw(app, 2, { carries: { figure: moon }, away: 10, order: 1, inner: half - 60, width: 136, top: high / 3, height: 136 });
  // Page 3, at the right: the owls over the page, and the small text in its middle.
  await draw(app, 3, element(ids.owls, { inner: 0, width: wide, top: 0, height: high * 0.6, columns: 2, gap: 16 }));
  await draw(app, 3, element(ids.small, { inner: wide / 2 - 90, width: 180, top: high * 0.6 - 40, away: 12, inset: 10, ground: '#e3ecf0', order: 1, style: { size: 11, lineSpacing: 15, align: 'middle' } }));
  // Page 4: where the three go on.
  for (const [n, of] of [ids.night, ids.letters, ids.owls].entries())
    await draw(app, 4, element(of, { inner: n * ((wide + 8) / 3), width: (wide - 16) / 3, top: 0, height: high }));

  now = await laid(app);
  check('what is drawn on a page laid by hand is said in its own design, and the pages stay laid', now.slice(0, 4).every((page) => page?.own), JSON.stringify(now.slice(0, 4)));
  const all = await thingsOn(app);
  const on = (word) => [...new Set(all.filter((thing) => thing.words.includes(word)).map((thing) => thing.page))];
  check('the three texts begin on the two pages that face each other', on('Night0').join() === '2' && on('Letter0').join() === '2' && on('Owl0').join() === '3', `${on('Night0')} ${on('Letter0')} ${on('Owl0')}`);
  check('and go on on the page laid after them', on('Dark9').includes(4) && on('Letter11').includes(4) && on('Owl11').includes(4), `${on('Dark9')} ${on('Letter11')} ${on('Owl11')}`);
  check('the small text stands between them', on('Between them').join() === '3');
  check('what has no box stands after the pages laid', Math.min(...on('Rest0')) > 4, `${on('Rest0')}`);
  // The moon is on the page, and no line of either text stands on it.
  const [laidMap] = await maps(app, [2]);
  const picture = laidMap.boxes.find((box) => box.carries === 'figure');
  const lines = laidMap.boxes.filter((box) => box.carries === 'element').flatMap((box) => box.things.flatMap((thing) => thing.lines ?? []));
  // The moon is round, and the text goes round its outline: no line comes into the circle.
  const into = (line) => {
    const [cx, cy, r] = [picture.x + picture.width / 2, picture.y + picture.height / 2, picture.width / 2 - 2];
    const [nx, ny] = [Math.max(line.x, Math.min(cx, line.x + line.width)), Math.max(line.y, Math.min(cy, line.y + line.height))];
    return (nx - cx) ** 2 + (ny - cy) ** 2 < r * r;
  };
  const over = picture && lines.filter(into);
  const near = (n) => Math.round(n);
  const shown = (over ?? []).slice(0, 3).map((line) => `${near(line.x)},${near(line.y)} ${near(line.width)}×${near(line.height)}`).join('; ');
  check('the picture stands over the edges of both boxes, and their text goes round its outline', !!picture && lines.length > 20 && over.length === 0, `${over?.length} of ${lines.length}: picture ${picture && [picture.x, picture.y, picture.width, picture.height].map(near)}; ${shown}`);
  const beside = laidMap.boxes.filter((box) => box.carries === 'element').map((box) => box.things.length > 0);
  check('both texts reach the picture', beside.length === 2 && beside.every(Boolean));
  await toPage(app, 2);
  await app.screenshot('magazine-facing.png');
  await toPage(app, 4);
  await app.screenshot('magazine-goes-on.png');

  // A page added after the last laid, which is made though nothing is on it; moved before the facing pages; taken away.
  await remade(app, () => lay(app, 4, { do: 'after', id: id() }));
  now = await laid(app);
  check('a page added after them is made, empty', now[4]?.own && (await maps(app, [5]))[0].boxes.every((box) => !box.things.length));
  await remade(app, () => lay(app, 5, { do: 'move', count: 1, to: 2 }));
  let words = await thingsOn(app);
  const pageOf = (word) => words.find((thing) => thing.words.includes(word))?.page;
  check('a page moved before the two that faced each other moves them on', pageOf('Night0') === 3 && pageOf('Owl0') === 4, `${pageOf('Night0')} ${pageOf('Owl0')}`);
  await remade(app, () => lay(app, 2, { do: 'away' }));
  words = await thingsOn(app);
  check('taken away, they face each other again', pageOf('Night0') === 2 && pageOf('Owl0') === 3, `${pageOf('Night0')} ${pageOf('Owl0')}`);
  await undo(app);
  words = await thingsOn(app);
  check('undone, it is there again', pageOf('Night0') === 3, `${pageOf('Night0')}`);

  const errors = await app.exec(`return window.__glaukopisErrors ?? []`);
  check('no errors in the page', errors.length === 0, errors.slice(0, 3).join(' | '));
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('magazine-failed.png').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
