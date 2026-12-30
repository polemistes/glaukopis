// Elements that are only in boxes. The choice is in the menu of an element beside Not printed: the element and what is
// under it leave the running text, and the words stand in its row in the list and in the outline, over its name in the text
// and on its box in the diagram, whose outline is of dashes. What stands under it and is on no page is pale. A box that is
// drawn has one of them on the page. Then what is written in a box with nothing in it: the first time it is asked where new
// texts go; given up, nothing is made; answered, all that was typed is in the box, and the text stands under a new element
// that is only in boxes; the next time it is not asked. Screenshots in e2e/output/only-in-boxes-<what>.png.
//
//     node e2e/only-in-boxes.mjs

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, click, drawn, maps, thingsOn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-only-'));
writeFileSync(
  join(desk, 'north.md'),
  '---\ntitle: The North\n---\n\n# The aurora\n\nAurora is seen in the winter.\n\n# The margin\n\nMargin has words of its own.\n\n## The tracks\n\nTracks lead to the ice.\n\n# The bear\n\nBear sleeps under the snow.\n',
);

const app = await App.launch({ width: 1440, height: 900, panel: true });
const hook = (call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
/** The words that stand on the pages, each thing by its first word. */
const onPages = async () => (await thingsOn(app)).map((thing) => thing.words.split(' ')[0]).join(' ');
/** The elements that say that they are only in boxes, by their names, where the rows of some place are. */
const saying = (rows, name) =>
  app.exec(
    `return Array.from(document.querySelectorAll(arguments[0])).filter((row) => row.querySelector('[data-only-in-boxes]')).map((row) => row.querySelector(arguments[1])?.textContent.trim()).join(' | ')`,
    rows,
    name,
  );
/** Opens the menu of an element on its box in the diagram, does something with it, and shows the view that was shown again. */
const inMenu = async (id, does) => {
  const was = await app.viewShown();
  await app.view('diagram');
  await app.waitFor(`.diagram .node[data-node="${id}"]`, 8000);
  await sleep(400);
  await app.rightClick(`.diagram .node[data-node="${id}"]`);
  await app.waitFor('.menu');
  await sleep(200);
  const got = await does();
  await sleep(300);
  await app.view(was);
  if (was === 'pages') await drawn(app);
  await sleep(400);
  return got;
};
const choose = (id, item) => inMenu(id, () => app.clickText('.menu [role^="menuitem"]', item));
/** What the menu of an element has checked. */
const checkedIn = (id) =>
  inMenu(id, async () => {
    const has = await app.exec(`return Array.from(document.querySelectorAll('.menu [role^="menuitem"][aria-checked="true"]')).map((i) => (i.querySelector('.label > .truncate') ?? i).textContent.trim()).join(' | ')`);
    await app.press('Escape');
    return has;
  });
/** Does something, and waits until the pages that are then shown have been made with it. */
const choosing = async (does) => {
  await does();
  await drawn(app);
  await sleep(800);
};
const unfold = async () => {
  for (let i = 0; i < 6; i++) {
    const folded = await app.exec(
      `return document.querySelector('[data-projects-pane] .row.project[data-current]:not([data-row-open]) .fold, [data-projects-pane] .row.element[data-row-holds]:not([data-row-open]) .fold') ?? null`,
    );
    if (!folded) return;
    await app.click(folded);
    await sleep(400);
  }
};

try {
  await app.installErrorHook();
  await broughtIn(app, 'The North', join(desk, 'north.md'));
  await unfold();
  const ids = await app.exec(
    `return Object.fromEntries(Array.from(document.querySelectorAll('[data-projects-pane] .row[data-element]')).map((row) => [row.querySelector('.name').textContent.trim().split(' ').at(-1), row.dataset.element]))`,
  );
  check('the elements are in the list', ['aurora', 'margin', 'tracks', 'bear'].every((name) => ids[name]), JSON.stringify(ids));

  // ==== the choice, and how it is seen ====
  await choosing(() => choose(ids.margin, 'Only in boxes'));
  check('it and what is under it leave the pages', !/Margin|Tracks/.test(await onPages()) && /Bear/.test(await onPages()), await onPages());
  check('its menu has it checked', (await checkedIn(ids.margin)).includes('Only in boxes'), await checkedIn(ids.margin));
  check('the words stand in its row in the list, and in no other', (await saying('[data-projects-pane] .row', '.name')) === 'The margin', await saying('[data-projects-pane] .row', '.name'));
  await app.screenshot('only-in-boxes-list.png');
  await app.view('text');
  await app.waitFor('.text-view .section .heading', 8000);
  await sleep(400);
  check('over its name in the text, though no pages are shown', (await saying('.text-view .section', '.heading .prose')) === 'The margin', await saying('.text-view .section', '.heading .prose'));
  check('and in the list still', (await saying('[data-projects-pane] .row', '.name')) === 'The margin');
  const pale = () => app.exec(`return Array.from(document.querySelectorAll('.text-view .section.pale')).map((s) => s.querySelector('.heading .prose')?.textContent.trim()).join(' | ')`);
  check('what is on no page is pale', (await pale()) === 'The margin | The tracks', await pale());
  if (!(await app.exists('.outline'))) await app.click('[data-outline-shown]').catch(() => {});
  await sleep(300);
  await app.screenshot('only-in-boxes-text.png');
  if (await app.exists('.outline')) check('and in the outline', (await saying('.outline li', '.name')) === 'The margin', await saying('.outline li', '.name'));
  await app.view('diagram');
  await app.waitFor('.diagram .node', 8000);
  await sleep(500);
  check('and on its box in the diagram', (await saying('.diagram .node', '.caption .name')) === 'The margin', await saying('.diagram .node', '.caption .name'));
  const outline = await app.exec(`return Array.from(document.querySelectorAll('.diagram .node')).map((n) => n.querySelector('.caption .name').textContent.trim() + ' ' + getComputedStyle(n).borderTopStyle).join(' | ')`);
  check('whose outline is of dashes, and no other', outline.includes('The margin dashed') && outline.split('dashed').length === 2, outline);
  await app.screenshot('only-in-boxes-diagram.png');

  // ==== a box that shows it ====
  await app.view('pages');
  await drawn(app);
  await hook('draw(1, arguments[0])', { carries: { element: ids.tracks }, away: 8, inner: 180, top: 200, width: 150, height: 60 });
  await until('the box to be drawn', async () => /Tracks/.test(await onPages()));
  check('what stands under it is on the page where a box shows it, and it alone', !/Margin/.test(await onPages()), await onPages());
  await app.screenshot('only-in-boxes-box.png');
  await app.view('text');
  await sleep(500);
  check('and is not pale then', (await pale()) === 'The margin', await pale());
  await app.view('pages');
  await drawn(app);
  await choosing(() => choose(ids.margin, 'Not printed'));
  check('made Not printed nothing of it is printed, in a box neither', !/Tracks|Margin/.test(await onPages()), await onPages());
  check('and is no longer Only in boxes', !(await checkedIn(ids.margin)).includes('Only in boxes'));
  await choosing(() => choose(ids.margin, 'Not printed'));
  check('neither, it is in the text again, but for what the box shows', /Margin/.test(await onPages()) && (await onPages()).match(/Tracks/g)?.length === 1, await onPages());
  // ==== where what is new in a box goes ====
  /** The rows of the list under the document itself, each with how deep it stands and whether it is only in boxes. */
  const rows = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('[data-projects-pane] .row[data-element]')).map((row) => (row.querySelector('[data-only-in-boxes]') ? '(' + row.querySelector('.name').textContent.trim() + ')' : row.querySelector('.name').textContent.trim())).join(' | ')`,
    );
  const empty = await hook('draw(1, arguments[0])', { carries: 'nothing', empty: true, away: 8, inner: 20, top: 400, width: 150, height: 60 });
  await until('the empty box to be drawn', async () => (await hook('drawn()')).some((one) => one.box === empty));
  await drawn(app);
  const before = await rows();
  /** Presses in the middle of a box on the first page. */
  const pressBox = async (name) => {
    await until('the box on its page', async () => (await maps(app, [1]))[0]?.boxes.some((box) => box.name === name), 20000);
    const at = await app.execAsync(
      `const map = await window.__glaukopisPages.map(1), box = map.boxes.find((b) => b.name === arguments[0]);
       const [word] = await window.__glaukopisPages.word(1, '');
       const sheet = document.querySelector('.pages-view [data-page="1"]');
       sheet.scrollIntoView({ block: 'center' });
       const r = sheet.getBoundingClientRect(), k = r.width / word.page.width;
       return { x: Math.round(r.left + (box.x + box.width / 2) * k), y: Math.round(r.top + (box.y + 20) * k) };`,
      name,
    );
    await click(app, at);
    await sleep(400);
  };
  await pressBox(empty);
  await pressBox(empty);
  await until('the box to wait for a letter', () => app.exists('[data-pen="empty"]'));
  await app.keys('Snow fell');
  await app.waitFor('[data-new-texts-asked]', 5000);
  await sleep(300);
  await app.screenshot('only-in-boxes-asked.png');
  const asked = await app.exec(
    `const d = document.querySelector('[data-new-texts-asked] dialog');
     return { title: d.querySelector('h2')?.textContent.trim(), name: d.querySelector('[data-place-name]').value, isNew: d.querySelector('[data-place-new]').checked, elements: Array.from(d.querySelectorAll('label.row')).map((r) => r.textContent.trim()) };`,
  );
  check('it is asked where new texts go, with a new element chosen that has a name', asked.title === 'New texts in' && asked.isNew && asked.name === 'Loose elements', JSON.stringify(asked));
  check('and the elements of the document to choose among', ['The aurora', 'The margin', 'The tracks', 'The bear'].every((name) => asked.elements.includes(name)), asked.elements.join(', '));
  await app.press('Escape');
  await app.waitGone('[data-new-texts-asked]');
  await sleep(500);
  check('given up, nothing is made', (await rows()) === before && !/Snow/.test(await onPages()), await rows());
  await pressBox(empty);
  await pressBox(empty);
  await until('the box to wait for a letter', () => app.exists('[data-pen="empty"]'));
  await app.keys('Snow fell on the deck');
  await app.waitFor('[data-new-texts-asked]', 5000);
  await sleep(200);
  await app.press('Enter');
  await app.waitGone('[data-new-texts-asked]');
  await sleep(600);
  await app.keys(' all night');
  await until('what was written on the page', async () => (await thingsOn(app)).some((thing) => thing.words.includes('Snow fell')), 20000);
  await sleep(600);
  const snow = (await thingsOn(app)).filter((thing) => thing.words.includes('Snow'));
  check('answered, all that was typed is in the box, and one goes on writing', snow.length === 1 && snow[0].words === 'Snow fell on the deck all night' && snow[0].box === empty, JSON.stringify(snow.map((one) => [one.words, one.box])));
  await app.press('Escape');
  await app.press('Escape');
  await sleep(400);
  await unfold();
  check('it stands under the new element, last and only in boxes', (await rows()).endsWith('(Loose elements) | Snow fell on the deck'), await rows());
  await app.screenshot('only-in-boxes-written.png');
  // It is asked once.
  const second = await hook('draw(1, arguments[0])', { carries: 'nothing', empty: true, away: 8, inner: 20, top: 500, width: 150, height: 60 });
  await until('the second box to be drawn', async () => (await hook('drawn()')).some((one) => one.box === second));
  await drawn(app);
  await pressBox(second);
  await pressBox(second);
  await app.keys('Ice lay still');
  await sleep(800);
  check('the next time it is not asked', !(await app.exists('[data-new-texts-asked]')) && /Ice/.test(await onPages()), await onPages());
  await app.press('Escape');
  await app.press('Escape');
  await sleep(400);

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('only-in-boxes-failed.png').catch(() => {});
} finally {
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
