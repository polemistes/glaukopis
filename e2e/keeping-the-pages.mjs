// Keeping the pages (typesetting anew, step 27; sketches 12 and 13). A document
// of a few pages, justified, is brought in and its pages kept by the switch in
// the bar: where each page with text begins is remembered, and nothing of it is
// listed with what was adjusted by hand. A sentence is added to a paragraph in
// the text beside the pages, a few words at a time until the page it stands on
// would end elsewhere: the card beside the pages then says that a paragraph was
// set closer, one line less, and that no page has moved; the paragraph is
// shaded on its page, and pressing the line goes to it. Turned off, the pages
// flow again and the card goes; undone, they are kept again. Each picture is
// looked at. Screenshots in e2e/output/keeping-<what>.png.
//
//     node e2e/keeping-the-pages.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, Key, sleep } from './harness.mjs';
import { broughtIn, drawn, remade, stamps, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-keeping-'));
// Paragraphs of different lengths, each with a word of its own to be found by.
const text = (id, count) =>
  Array.from(
    { length: count },
    (_, p) =>
      `${id}${p} begins, ${'and the ice drifted north as the dogs slept beside the tent in the long blue light, while the wind went round '.repeat(2 + (p % 4))}the end.`,
  ).join('\n\n');
writeFileSync(
  join(desk, 'north.md'),
  `---\ntitle: The North\n---\n\n# The aurora\n\n${text('Aurora', 9)}\n\n# The bear\n\n${text('Bear', 9)}\n`,
);

const app = await App.launch({ width: 1440, height: 900 });
const pages = (call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const keepSwitch = () => app.exec(`return document.querySelector('[data-pages-keep]')?.getAttribute('aria-checked') ?? null`);
/** The lines of the card beside the pages, each by its kind and words; nothing where there is no card. */
const card = () =>
  app.exec(`
    const at = document.querySelector('[data-pages-kept]');
    if (!at) return null;
    return [...at.querySelectorAll('[data-kept-line]')].map((e) => [e.dataset.keptLine, e.textContent.replace(/\\s+/g, ' ').trim()]);`);
/** What the core told of each page: where it begins, what was given on it, whether it moved. */
const told = () => app.exec(`return window.__glaukopisPages.kept()`);

try {
  await app.installErrorHook();
  await broughtIn(app, 'The North', join(desk, 'north.md'));
  // Justified, as a book is: only such paragraphs are given a line. The design may have it so already.
  await pages('design(arguments[0])', { 'styles/text/align': 'justified' });
  await sleep(2500);
  await drawn(app);
  const count = (await stamps(app)).split(',').length;
  check('the document has a few pages', count >= 3, `${count} pages`);
  check('the switch is in the bar, off', (await keepSwitch()) === 'false');
  check('and there is no card while the pages are not kept', (await card()) === null);
  await app.screenshot('keeping-off');

  // ==== kept ====
  await app.click('[data-pages-keep]');
  await until('the switch to be on', async () => (await keepSwitch()) === 'true', 5000);
  const lines = await until('the card', card, 5000);
  check('turned on, the card says that no page has moved', JSON.stringify(lines) === JSON.stringify([['still', 'No page has moved']]), JSON.stringify(lines));
  const kept = await pages('keptNow()');
  const withText = (await told()).flatMap((page, i) => (page.begins ? [i + 1] : []));
  const keptPages = kept.map((k) => k.page).sort((a, b) => a - b);
  check('where each page with text begins is remembered, with its number', JSON.stringify(keptPages) === JSON.stringify(withText), `kept ${keptPages}, with text ${withText}`);
  const listed = await app.execAsync(
    `const out = []; for (let n = 1; n <= arguments[0]; n++) out.push(...(window.__glaukopisTold?.adjusted(n) ?? [])); return out;`,
    count,
  );
  check('and nothing of it is listed with what was adjusted by hand', listed.length === 0, JSON.stringify(listed));
  await app.screenshot('keeping-on');

  // ==== a sentence added ====
  // A paragraph in the middle of the second page, with paragraphs before it on that page to give.
  const words = await app.execAsync(
    `const map = await window.__glaukopisPages.map(2);
     const things = map.boxes.flatMap((b) => b.things).filter((t) => t.lines?.length);
     const middle = things[Math.floor(things.length / 2)];
     const told = await window.__glaukopisPages.told(middle);
     return told?.words ?? null;`,
  );
  const word = (words ?? '').trim().split(/\s+/)[0]?.replace(/[^\w]/g, '');
  check('a paragraph in the middle of the second page is found', /^(Aurora|Bear)\d$/.test(word ?? ''), String(word));
  const place = await wordAt(app, word);
  await app.exec(
    `const el = document.elementFromPoint(arguments[0], arguments[1]);
     const at = { bubbles: true, cancelable: true, view: window, clientX: arguments[0], clientY: arguments[1] };
     for (const name of ['pointermove', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick'])
       el.dispatchEvent(name.startsWith('pointer') ? new PointerEvent(name, at) : new MouseEvent(name, at));`,
    place.x,
    place.y,
  );
  await until('the text beside', () => app.exec(`return document.querySelectorAll('[data-side-key]').length === 2 && document.activeElement?.closest?.('.ProseMirror')`), 10000);
  await sleep(500);
  await app.keys([Key.ArrowRight]);
  // Words until the page would end elsewhere: then it is made to end where it did.
  let given = [];
  let added = 0;
  for (const more of ['and the snow ', 'fell softly on the sledges ', 'while the men slept ', 'and the stars went out ', 'one by one over the bay ', 'as the light came back ']) {
    await remade(app, () => app.keys(more));
    added += more.split(' ').length - 1;
    given = (await told()).flatMap((page, i) => (page.given ?? []).map((one) => ({ page: i + 1, ...one })));
    if (given.length || (await told()).some((page) => page.moved)) break;
  }
  await drawn(app);
  const after = await card();
  console.log(`      after ${added} words: given ${JSON.stringify(given)}, card ${JSON.stringify(after)}`);
  check('a paragraph near was given a line, for the pages that are kept', given.some((one) => one.why === 'kept' && one.lines === -1), JSON.stringify(given));
  check('the card says it was set closer, one line less, by its page', after?.some(([kind, words]) => kind === 'given' && /^Page \d+: a paragraph set very slightly closer, one line less$/.test(words)), JSON.stringify(after));
  check('and that no page has moved', after?.some(([kind, words]) => kind === 'still' && words === 'No page has moved'), JSON.stringify(after));
  const shaded = await app.exec(`return [...document.querySelectorAll('[data-kept-given]')].map((e) => e.closest('[data-page]')?.dataset.page)`);
  check('the paragraph is shaded on its page', shaded.length > 0 && given.some((one) => shaded.includes(String(one.page))), JSON.stringify(shaded));
  await app.screenshot('keeping-given');

  // Pressed, the line goes to the paragraph, which is lit.
  if (after?.some(([kind]) => kind === 'given')) {
    await app.click('[data-kept-line="given"]');
    const lit = await until('the paragraph to be lit', () => app.exec(`return document.querySelector('[data-lit]')?.closest('[data-page]')?.dataset.page ?? null`), 5000).catch(() => null);
    check('pressing its line goes to the paragraph on its page', lit && given.some((one) => String(one.page) === lit), String(lit));
    await app.screenshot('keeping-gone-to');
  }

  // ==== let go, and undone ====
  // The pages may come out as they were: a paragraph is given a line all the same where else the
  // chapter would end with a line or two on a page of their own.
  console.log(`      stamps while kept: ${await stamps(app)}`);
  await app.click('[data-pages-keep]');
  await until('the switch to be off', async () => (await keepSwitch()) === 'false', 5000);
  await sleep(2500);
  await drawn(app);
  const flowing = await told();
  console.log(`      let go: given ${JSON.stringify(flowing.map((page) => page.given ?? []))}, moved ${flowing.filter((page) => page.moved).length}`);
  check('and no page is told to have moved', flowing.every((page) => !page.moved));
  console.log(`      stamps when let go: ${await stamps(app)}; kept now ${JSON.stringify(await pages('keptNow()'))}`);
  check('nor any paragraph given a line for pages that are kept', flowing.every((page) => !(page.given ?? []).some((one) => one.why === 'kept')), JSON.stringify(flowing.map((page) => page.given ?? [])));
  check('turned off, the pages flow again and the card goes', (await keepSwitch()) === 'false' && (await card()) === null && (await pages('keptNow()')).length === 0);
  check('and nothing is shaded', !(await app.exists('[data-kept-given]')));
  await app.screenshot('keeping-let-go');
  await app.keys(['Control', 'z']);
  await until('the switch to be on again', async () => (await keepSwitch()) === 'true', 5000).catch(() => null);
  await sleep(1500);
  await drawn(app);
  check('undone, they are kept again', (await keepSwitch()) === 'true' && (await pages('keptNow()')).length === kept.length);
  await app.screenshot('keeping-undone');

  check('no errors on the page', (await app.pageErrors()).length === 0, JSON.stringify(await app.pageErrors()));
} catch (err) {
  console.error(err);
  check('the script ran to its end', false, String(err?.message ?? err));
  await app.screenshot('keeping-failed').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
