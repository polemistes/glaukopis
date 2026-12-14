// Two texts kept in step all through (typesetting anew, step 21, sketch 27).
// A document of a speech and its translation, both with inline numbers, is
// opened from Org; the two elements are given to boxes on the two pages that
// face each other, by the hook, as `pages-through.mjs` lays pages. The box of
// the translation taken, its bar has In step with; pressed, the texts it can
// be in step with are listed, the speech among them; chosen, the three ways
// are there, each with what the core found under it, which is read against
// what the core tells by itself. Two ways checked write two halves, one in
// each element, with the same tie and the ways in their order, and the bar
// says In step with The speech, as does the bar of the speech's box. One way
// taken off keeps the other; the page's list of what was adjusted tells the
// two once, and its arrow lets both halves go, which one undo brings back.
// What the ties do to the pages is the engine's, and not held here.
// Screenshots in e2e/output/in-step-<what>.png.

import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { bar, click, drawn, letGo, maps, remade, says, scroller, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-in-step-'));
const folder = join(desk, 'The speech');
mkdirSync(folder);
const said = (labels, words) => labels.map((label) => `{#${label}} ${words.repeat(4)}`).join(' ');
const greek = 'ὅτι μὲν ὑμεῖς, ὦ ἄνδρες Ἀθηναῖοι, πεπόνθατε ὑπὸ τῶν ἐμῶν κατηγόρων, οὐκ οἶδα. ';
const english = 'How you, men of Athens, have been affected by my accusers, I do not know. ';
const element = (id, title, paragraphs) =>
  `** ${title}\n:PROPERTIES:\n:ID:           ${id}\n:END:\n\n${paragraphs.join('\n\n')}\n`;
writeFileSync(
  join(folder, 'project.org'),
  `#+TITLE: The speech\n#+LANGUAGE: en-GB\n\n* The speech\n:PROPERTIES:\n:ID:           project\n:END:\n\n` +
    element('speech', 'The speech', [
      said(['17a', '17b'], greek),
      said(['17c'], greek),
      said(['17d', '18a'], greek),
      said(['18b'], greek),
    ]) +
    '\n' +
    element('translation', 'The translation', [said(['17a', '17c'], english), said(['17d', '18a', '18b'], english)]),
);

/** Brings a page into view, and says where a part of it in points stands in the window. */
async function onView(app, n, part) {
  await app.exec(
    `const s = ${scroller}; const p = s.querySelector('[data-page="' + arguments[0] + '"]'); if (p) s.scrollTop += p.getBoundingClientRect().top - s.getBoundingClientRect().top - 12;`,
    n,
  );
  await sleep(300);
  await drawn(app);
  return app.execAsync(
    `const p = ${scroller}.querySelector('[data-page="' + arguments[0] + '"]'); if (!p) return null;
     const [w] = await window.__glaukopisPages.word(arguments[0], ''); const r = p.getBoundingClientRect(); const k = r.width / w.page.width;
     const { x, y, width = 0, height = 0 } = arguments[1];
     return { x: Math.round(r.left + (x + width / 2) * k), y: Math.round(r.top + (y + height / 2) * k) };`,
    n,
    part,
  );
}
const boxOf = async (app, n, name) => (await maps(app, [n]))[0].boxes.find((box) => box.name === name);

/** The box that is taken, by the path out to it in the bar. */
async function takeBox(app, n, name) {
  const at = await onView(app, n, await boxOf(app, n, name));
  await click(app, at);
  await app.exec(`const s = [...document.querySelectorAll('[data-taken-bar] .path button')].find((b) => b.textContent.trim() === 'Box'); if (s) s.click();`);
  return until(`the box ${name} taken`, async () => {
    const b = await bar(app);
    return b?.is === 'box' ? b : null;
  });
}

const inStep = (app, what, ...args) => app.execAsync(`return await window.__glaukopisInStep?.${what}`, ...args);
const button = (app) => app.exec(`return document.querySelector('[data-taken-bar] [data-in-step] .told')?.textContent.trim() ?? null`);
const found = (app) =>
  app.exec(`return Object.fromEntries([...document.querySelectorAll('[data-in-step-found]')].map((e) => [e.dataset.inStepFound, e.textContent.trim()]))`);
const checked = (app) =>
  app.exec(`return [...document.querySelectorAll('[data-in-step-way]')].filter((e) => e.querySelector('input').checked).map((e) => e.dataset.inStepWay)`);
const openInStep = async (app) => {
  await app.click('[data-taken-bar] [data-in-step] button');
  await app.waitFor('[data-in-step-text], [data-in-step-way], .popover .none', 5000).catch(() => {});
  await sleep(300);
};
const close = async (app) => {
  if (await app.exists('[data-in-step-way], [data-in-step-text]')) await app.press('Escape');
  await sleep(200);
};

const app = await App.launch({ width: 1440, height: 900 });
try {
  await app.installErrorHook();
  await until('the home', () => app.exec(`return !!window.__glaukopisOrg`), 30000);
  await app.exec(`void window.__glaukopisOrg.open(arguments[0])`, folder);
  await until('the document opened', () => app.exists('.text-view .section, .diagram .node.root'), 30000);
  await sleep(1200);
  if (!(await app.exec(`return !!${app.path}?.querySelector('[data-crumb="project"][data-crumb-last]')`)))
    await app.click(await app.exec(`return ${app.path}.querySelector('[data-crumb="project"]')`));
  await sleep(500);
  await app.view('pages');
  await until('the pages', () => app.exec(`return (window.__glaukopisPages?.stamps().length ?? 0) > 0`), 60000);
  await drawn(app);

  // ---- the two texts in boxes on two pages that face each other ----
  const letters = { style: { size: 9, lineSpacing: 11 } };
  const whole = (id) => ({ text: null, [id]: { carries: { element: id }, ...letters, inner: 0, outer: 0, top: 0, foot: 0 } });
  await remade(app, () =>
    app.exec(`window.__glaukopisPages.design(arguments[0])`, {
      'uses/all': { page: 'text', then: ['left', 'right', 'text'] },
      'pages/left': { boxes: whole('speech') },
      'pages/right': { boxes: whole('translation') },
    }),
  );
  const laid = (await maps(app, [2, 3])).map((map) => map?.boxes.map((box) => `${box.name}:${box.said ?? ''}`).join(' '));
  check('the speech and its translation are in boxes of their own on two pages', /speech:speech/.test(laid[0] ?? '') && /translation:translation/.test(laid[1] ?? ''), laid.join(' | '));
  await onView(app, 2, { x: 0, y: 0 });
  const facing = await app.exec(
    `const [l, r] = [2, 3].map((n) => ${scroller}.querySelector('[data-page="' + n + '"]')?.getBoundingClientRect());
     return !!l && !!r && Math.abs(l.top - r.top) < 2 && l.right <= r.left + 2;`,
  );
  check('the two pages face each other', facing);

  // ---- In step with, in the bar of the translation's box ----
  let taken = await takeBox(app, 3, 'translation');
  check('the bar of a box that contains an element has In step with', (await button(app)) === 'In step with', says(taken));
  await openInStep(app);
  const texts = await app.exec(`return [...document.querySelectorAll('[data-in-step-text]')].map((e) => e.dataset.inStepText)`);
  check('pressed, it lists the texts it can be in step with: the speech, not itself', texts.includes('speech') && !texts.includes('translation'), texts.join());
  await app.screenshot('in-step-texts.png');
  await app.click('[data-in-step-text="speech"]');
  await app.waitFor('[data-in-step-way]', 4000);
  const ways = await app.exec(`return [...document.querySelectorAll('[data-in-step-way]')].map((e) => e.dataset.inStepWay + ': ' + e.querySelector('.name').textContent.trim())`);
  check('the speech chosen, the three ways are there, in their order', ways.join(' | ') === 'numbers: Where both have the same inline number | paragraphs: Paragraph by paragraph | evenly: Evenly between the ties', ways.join(' | '));
  check('and none is on until it is chosen', (await checked(app)).length === 0);
  const pair = await app.exec(`return document.querySelector('[data-in-step-pair]')?.textContent.trim()`);
  check('over them the two texts', pair === 'The translation and The speech', pair);
  const told = await until('what the ways found', async () => {
    const now = await found(app);
    return Object.values(now).every((words) => words) && Object.keys(now).length === 3 ? now : null;
  }).catch(() => null);
  const core = await inStep(app, 'found(arguments[0])', 'speech');
  check('the core finds what the two have', core?.numbers === 5 && core.paragraphs?.[0] === 2 && core.paragraphs[1] === 4 && core.byHand === 0, JSON.stringify(core));
  check(
    'each way says under it what it found, as the core found it',
    told?.numbers === `${core?.numbers} inline numbers in both` && told?.paragraphs === `${core?.paragraphs[0]} paragraphs and ${core?.paragraphs[1]}` && told?.evenly === 'No ties made by hand',
    JSON.stringify(told),
  );
  await app.screenshot('in-step-27-ways.png');

  // ---- two ways checked ----
  await app.click('[data-in-step-way="paragraphs"] input');
  await sleep(200);
  await app.click('[data-in-step-way="numbers"] input');
  await sleep(400);
  let halves = await inStep(app, 'halves()');
  const of = (element) => halves.find((half) => half.element === element);
  const [a, b] = [of('translation'), of('speech')];
  check('checking writes two halves, one in each element', halves.length === 2 && !!a && !!b, JSON.stringify(halves));
  check('with the same tie, each naming the other', !!a?.said.tie && a.said.tie === b?.said.tie && a.said.with === 'speech' && b.said.with === 'translation', JSON.stringify(halves));
  check('and the ways in their order', JSON.stringify(a?.said.ways) === '["numbers","paragraphs"]' && JSON.stringify(b?.said.ways) === '["numbers","paragraphs"]', JSON.stringify(a?.said.ways));
  check('both are checked', (await checked(app)).join() === 'numbers,paragraphs');
  check('the bar says In step with The speech', (await button(app)) === 'In step with The speech', await button(app));
  await app.screenshot('in-step-checked.png');

  // ---- one taken off: the other stays, the tie the same ----
  await app.click('[data-in-step-way="paragraphs"] input');
  await sleep(400);
  const after = (await inStep(app, 'halves()')).find((half) => half.element === 'translation');
  check('one way taken off keeps the other, and the same halves', after?.id === a?.id && after.said.tie === a?.said.tie && JSON.stringify(after.said.ways) === '["numbers"]', JSON.stringify(after?.said));
  await close(app);
  await letGo(app);

  // ---- the speech's box says it too ----
  taken = await takeBox(app, 2, 'speech');
  check('the bar of the box of the other text says In step with The translation', (await button(app)) === 'In step with The translation', says(taken));
  await openInStep(app);
  check('opened, it shows the ways of the one it is in step with at once', (await checked(app)).join() === 'numbers', (await checked(app)).join());
  await close(app);
  await letGo(app);

  // ---- listed among what was adjusted on the page, and let go ----
  await onView(app, 3, { x: 10, y: 300 });
  await click(app, await onView(app, 3, { x: 12, y: 300 }));
  await until('a margin or the page taken', async () => ['margin', 'page'].includes((await bar(app))?.is));
  if ((await bar(app))?.is !== 'page') await app.click('[data-taken-bar] button[data-step="page"]');
  await until('the page to be taken', async () => (await bar(app))?.is === 'page');
  await app.click('[data-taken-bar] [data-everything-open]');
  await app.waitFor('[data-told-list="page"]', 5000);
  await sleep(400);
  const listed = await app.exec(
    `return [...document.querySelectorAll('[data-in-step-told]')].map((li) => li.querySelector('.what').textContent.replace(/\\s+/g, ' ').trim())`,
  );
  check('the page lists the two once: In step with The speech, and how', listed.length === 1 && /^In step with The speech The translation: same inline numbers$/.test(listed[0]), JSON.stringify(listed));
  await app.screenshot('in-step-listed.png');
  await app.click('[data-in-step-told] [data-told-let-go]');
  await until('the two let go', async () => !(await app.exists('[data-in-step-told]')), 6000).catch(() => {});
  check('its arrow lets them go', !(await app.exists('[data-in-step-told]')));
  await app.press('Escape');
  await letGo(app).catch(() => {});
  await takeBox(app, 3, 'translation');
  check('both halves are gone', (await inStep(app, 'halves()')).length === 0 && (await button(app)) === 'In step with', JSON.stringify(await inStep(app, 'halves()')));
  await letGo(app);
  await app.keys(['Control', 'z']);
  await sleep(600);
  await takeBox(app, 3, 'translation');
  halves = await inStep(app, 'halves()');
  check('one undo brings both back', halves.length === 2 && (await button(app)) === 'In step with The speech', JSON.stringify(halves));
} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('in-step-failed.png').catch(() => {});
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
