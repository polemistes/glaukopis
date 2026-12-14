// The styles of the type, offered for the text of a box (typesetting anew,
// step 22). A document brought in as a textbook; a box drawn on its first
// page is given one of its elements, and the list of styles for its text has,
// after the kinds of paragraph at hand, those of the type that a paragraph can
// be set in, as the core tells it: Standfirst among them, and no style of
// words or of a sign. Chosen, the text in the box is set in it; undone, it is
// as in the document. Screenshots in e2e/output/type-styles-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { bar, broughtIn, click, drawn, maps, remade, says, thingsOn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-type-styles-'));
const told = (id, count) =>
  Array.from({ length: count }, (_, p) => `${id}${p} begins, ${'and the ice lay still about the ship until the day was ending. '.repeat(3 + (p % 3))}`).join('\n\n');
writeFileSync(
  join(desk, 'north.md'),
  `---\ntitle: The North\n---\n\n# The aurora\n\n${told('Aurora', 8)}\n\n# In short\n\nWhat the ice does to a ship, and what the men did about it.\n\n# The bear\n\n${told('Bear', 4)}\n`,
);

const hook = (app, call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const undo = (app) => remade(app, () => app.keys(['Control', 'z']));
const P = '[data-taken-bar]';

/** Where the middle of a box stands in the window. */
const middleOf = (app, page, name) =>
  app.execAsync(
    `const [n, name] = arguments;
     const map = await window.__glaukopisPages.map(n);
     const box = map.boxes.find((b) => b.name === name);
     const [word] = await window.__glaukopisPages.word(n, '');
     const at = document.querySelector('.pages-view [data-page="' + n + '"]');
     if (!box || !word || !at) return null;
     at.scrollIntoView({ block: 'center' });
     const r = at.getBoundingClientRect(), k = r.width / word.page.width;
     return { x: Math.round(r.left + (box.x + box.width / 2) * k), y: Math.round(r.top + (box.y + Math.min(box.height / 2, 40)) * k) };`,
    page,
    name,
  );

const boxNow = async (app, page, name) => (await maps(app, [page]))[0].boxes.find((b) => b.name === name);
const styleOf = async (app, page, name) =>
  (await boxNow(app, page, name))?.things.find((thing) => thing.kind === 'text' && thing.place.steps[0] !== 'name')?.style;

async function take(app, page, name) {
  await click(app, await middleOf(app, page, name));
  await until('the bar', () => bar(app));
  if ((await bar(app)).is !== 'box') {
    await app.click(`${P} button[data-step="box"]`);
    await until('the box to be taken', async () => (await bar(app))?.is === 'box');
  }
  await sleep(200);
  return bar(app);
}

const app = await App.launch({ width: 1440, height: 900 });
try {
  await app.installErrorHook();
  await broughtIn(app, 'The North', join(desk, 'north.md'));
  check('the textbook is chosen', await app.chooseWhat('Textbook'));
  await remade(app, () => sleep(500)).catch(() => {});
  await drawn(app);
  const short = (await thingsOn(app)).find((thing) => thing.words.startsWith('In short'))?.place.element;
  check('the short text is an element of its own', !!short, String(short));

  const name = await hook(app, 'draw(1, arguments[0])', { carries: { element: short }, away: 8, inner: 180, top: 20, width: 180, height: 160 });
  await until('the box to be drawn', async () => !!(await boxNow(app, 1, name)));
  await drawn(app);
  const b = await take(app, 1, name);
  check('the box is taken', b?.is === 'box', says(b));

  await app.click(`${P} [data-box-style] button`);
  await app.waitFor('[data-style-choice="quote"]');
  await sleep(300);
  const rows = await app.exec(
    `return [...document.querySelectorAll('[role=dialog] [data-style-choice], [role=dialog] [data-styles-of-type]')].map((e) => e.dataset.stylesOfType !== undefined ? '|of the type|' : e.dataset.styleChoice + '=' + e.querySelector('.what')?.textContent.trim())`,
  );
  const head = rows.indexOf('|of the type|');
  const ofType = rows.slice(head + 1);
  check('the styles of the type stand after the kinds at hand, under their own head', head > 0 && rows[head - 1] !== undefined, rows.slice(0, 8).join(' '));
  check('Standfirst is one of them, by that name', ofType.includes('standfirst=Standfirst'), ofType.slice(0, 12).join(' '));
  const words = ['em', 'strong', 'foreign', 'refmark', 'note-call', 'caption-sign', 'smallcaps'];
  check('no style of words or of a sign is offered', !rows.some((row) => words.includes(row.split('=')[0])), rows.filter((row) => words.includes(row.split('=')[0])).join(' '));
  check('nor the text itself among them', !ofType.some((row) => row.startsWith('text=')));
  await app.screenshot('type-styles-list.png');

  await remade(app, () => app.click('[data-style-choice="standfirst"]'));
  check('chosen, the text in the box is set in it', (await styleOf(app, 1, name)) === 'standfirst', String(await styleOf(app, 1, name)));
  check('and the bar says it', (await app.exec(`return document.querySelector('${P} [data-box-style] [data-text-style]')?.textContent.trim()`)) === 'Standfirst');
  await app.screenshot('type-styles-standfirst.png');
  await undo(app);
  check('undone, it is as in the document', (await styleOf(app, 1, name)) === 'text', String(await styleOf(app, 1, name)));

} catch (err) {
  check('the script ran to its end', false, String(err.stack ?? err).slice(0, 900));
  await app.screenshot('type-styles-failed.png').catch(() => {});
} finally {
  await app.close();
  await sleep(200);
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
