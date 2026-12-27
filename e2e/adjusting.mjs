// Adjusting what stands on the pages (typesetting anew, step 10), sketches 2
// to 6 of it in the program. In a novel: a margin asked to be wider, written,
// dragged, pinned and let go of, for all pages, for one and within one element;
// a line that is too tight asked to be looser; the space between two words
// fixed; a paragraph larger only where it stands, in its element, and
// everywhere; another font, from those there are, and one that is not there; an image; each step undone and done again. The same in a play
// with acts and scenes, in a book whose chapters go on counting through its
// parts, and on a poster, which is one element and has no more than a first
// and a last place to say something. Nothing anywhere is called a chapter but
// by the writer.
//
//     node e2e/adjusting.mjs
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { takenNow, boxWords, broughtIn, click, clickInto, drawn, letGo, maps, pointer, remade, says, scroller, until, wordAt, FURTHER } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}
const near = (a, b, by = 0.15) => Math.abs(a - b) <= by;
const MM = 72 / 25.4;

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-adjusting-'));
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const words =
  'the owl of Athena looked out over a sleeping city and nothing that stirred beneath its battlements escaped those extraordinary luminous eyes for wisdom as philosophers never tired of repeating begins to fly only when day is already ending whatever morning had left unexplained was considered carefully without haste'.split(
    ' ',
  );
/** Words enough for a paragraph, never the same twice. */
const prose = (count, from) =>
  Array.from({ length: count }, (_, n) => words[(from + n * n * 7 + n * 3) % words.length]).join(' ') + '.';

let novel = '---\ntitle: The Sea\n---\n\n';
for (const [n, name] of ['The tides', 'The winds', 'The shores'].entries()) {
  novel += `# ${name}\n\n`;
  for (let p = 1; p <= 9; p++) novel += `Paragraph${n}x${p} begins, ${prose(95, n * 9 + p)}\n\n`;
  if (n === 0) novel += '![Harbourwords at noon](Harbour.jpg)\n\n';
}
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(desk, 'Harbour.jpg'));
let play = '---\ntitle: The Night\n---\n\n';
for (const [a, act] of ['Act of dusk', 'Act of dawn'].entries()) {
  play += `# ${act}\n\n`;
  for (const [s, scene] of ['harbour', 'market', 'temple'].entries())
    play += `## At the ${scene} ${a}\n\nSpoken${a}x${s} first, ${prose(60, a * 3 + s)}\n\nAnswered${a}x${s} then, ${prose(70, a + s)}\n\n`;
}
let parts = '---\ntitle: The Whole\n---\n\n# Setting out\n\nIntroduced here, ' + prose(60, 2) + '\n\n';
for (const [p, part] of ['Northern', 'Southern'].entries()) {
  parts += `# ${part} things\n\n`;
  for (const n of [0, 1])
    parts += `## ${part} study ${n}\n\nStudied${p}x${n} well, ${prose(60, p + n)}\n\n### ${part} detail ${n}\n\nDetailed${p}x${n} too, ${prose(60, p * 2 + n)}\n\n`;
}
const poster = '---\ntitle: Harbour night\n---\n\nFriday evening words, ' + prose(14, 3) + '\n\nEveryone comes, ' + prose(12, 5) + '\n';
for (const [name, text] of Object.entries({ novel, play, parts, poster })) writeFileSync(join(desk, `${name}.md`), text);

const app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true, panel: true });
const { panel } = app;
const more = () => remade(app, () => panel.more());
const design = (changes) => remade(app, () => app.exec(`window.__glaukopisPages.design(arguments[0])`, changes));
const undo = () => remade(app, () => app.keys(['Control', 'z']));
const redo = () => remade(app, () => app.keys(['Control', 'Shift', 'z']));
/** Opens the list of fonts of what is taken. */
const openFonts = async () => {
  await panel.fonts();
  await until('the fonts to be listed', async () => (await fontsListed()).headings.length > 0);
  await sleep(300);
};
/** What is drawn of that list: whose the fonts are and which, the one the keyboard is on, what is said where the one there is now is not there, and how many fonts the page was given letters of. */
const fontsListed = () =>
  app.exec(`
    const find = document.querySelector('[data-font-find]');
    const on = document.getElementById(find?.getAttribute('aria-activedescendant') ?? '');
    const drawn = [...document.querySelectorAll('[data-font] .family')];
    return {
      headings: [...document.querySelectorAll('[data-fonts-of]')].map((e) => e.textContent.trim()),
      fonts: drawn.map((e) => e.textContent.trim()).slice(0, 30),
      on: on?.querySelector('.family').textContent.trim() ?? null,
      gone: document.querySelector('[data-font-gone]')?.textContent.trim() ?? '',
      letters: [...document.fonts].filter((f) => f.family.includes('glaukopis-letters')).length,
      drawn: drawn.filter((e) => getComputedStyle(e).fontFamily.includes('glaukopis-letters')).length,
    };`);
/** Where it can hold, as the menu has it. */
const places = () => panel.places();
const hold = (name) => panel.applies(name);
const write = (value) => panel.write(value);
/** Takes the paragraph a word begins, or goes so many steps further in there. */
const take = async (start, further = 0) => {
  const at = await wordAt(app, start);
  await clickInto(app, at, FURTHER[further]);
  await sleep(150);
  return takenNow(app);
};
/** Takes a page beside its boxes, after scrolling to it, and looks at one of its margins, the inner. */
const takeMargin = async (n, which = 'inner') => {
  const at = await until(`page ${n}`, async () => {
    const found = await app.execAsync(
      `const s = ${scroller}; const view = s.getBoundingClientRect();
       const page = s.querySelector('[data-page="' + arguments[0] + '"]');
       if (!page) { s.scrollTop += 400; return null; }
       const b = page.getBoundingClientRect();
       if (b.top > view.top + view.height / 2 || b.bottom < view.top + view.height / 2 + 40) { s.scrollTop += b.top + b.height / 2 - view.top - view.height / 2; return null; }
       const map = await window.__glaukopisPages.map(arguments[0]);
       const one = document.querySelector('.pages-view').dataset;
       const atLeft = (arguments[1] === 'inner') !== map.left;
       const x = atLeft ? b.left + 9 : b.right - 9;
       return { x, y: Math.max(view.top + 180, Math.min(view.bottom - 60, b.top + b.height / 2)) };`,
      n,
      which,
    );
    if (!found) await sleep(200);
    return found;
  });
  await drawn(app);
  await click(app, at);
  await panel.to(which);
  return takenNow(app);
};
const inners = async () => (await maps(app)).map((map) => map?.margins?.inner ?? 0);
/** The size of the letters of the paragraph a word begins, as the panel tells it. */
const sizeOf = async (start) => {
  const b = await take(start);
  const size = b?.facts.find((f) => f.startsWith('Size '));
  await letGo(app);
  return Number(/[\d.]+/.exec(size ?? '')?.[0]);
};
/** The lines of the paragraph a word begins, from the map. */
const linesOf = async (start) => {
  const at = await wordAt(app, start);
  const [map] = await maps(app, [at.page]);
  const found = await app.execAsync(`return (await window.__glaukopisPages.word(arguments[0], arguments[1]))[0]`, at.page, start);
  const all = map.boxes.flatMap((box) => box.things).filter((t) => t.lines?.some((l) => Math.abs(l.y - found.y) < l.height));
  return { page: at.page, lines: all[0].lines, map };
};
/** A point of a page in the window. */
const onScreen = (page, x, y) =>
  app.exec(
    `const b = document.querySelector('[data-page="' + arguments[0] + '"]').getBoundingClientRect();
     const k = b.width / arguments[3]; return { x: b.left + arguments[1] * k, y: b.top + arguments[2] * k };`,
    page,
    x,
    y,
    595.28,
  );

try {
  await app.installErrorHook();

  // ==== a novel ====
  await broughtIn(app, 'The Sea', join(desk, 'novel.md'));
  // The book came as one element, with those it is divided into under it, each of which begins a page.
  // Where a name begins a page is said by where it stands (uses), and no more by its style (step 29).
  await design({ 'uses/level-2/begins': 'page' });

  // --- a margin ---
  const before = await inners();
  let b = await takeMargin(2);
  await app.screenshot('adjusting-margin');
  check('a margin has its name, how wide it is, and where that holds', /^Inner margin [\d.]+ mm$/.test(b?.row ?? '') && b.holds === 'This page' && !b.fixed && !b.said, says(b));
  await hold('All pages');
  await more();
  await more();
  b = await takenNow(app);
  let now = await inners();
  check('asked to be wider it is, on all pages', now.every((inner, i) => near(inner - (before[i] ?? before[0]), 2 * MM)), `${now[0]} of ${before[0]}`);
  check('it can be let go of, and is not fixed', b?.said && !b.fixed);
  const places1 = await places();
  check('it can hold on this page, within what begins a page, and on all', JSON.stringify(places1) === JSON.stringify(['This page', 'In “The tides”', 'All pages']) || JSON.stringify(places1) === JSON.stringify(['This page', 'In “The tides”', 'In “The Sea”', 'All pages']), places1.join(' | '));
  await hold('This page');
  now = await inners();
  b = await takenNow(app);
  check('what was asked of all stays with all as this page is chosen', b?.holds === 'This page' && now.every((inner) => near(inner - before[0], 2 * MM)), now.map((n) => n.toFixed(1)).join(' '));
  await undo();
  await undo();
  check('and is undone', (await inners()).every((inner) => near(inner, before[0])));
  await more();
  await more();
  now = await inners();
  b = await takenNow(app);
  await app.screenshot('adjusting-margin-one-page');
  check('what is asked then is of this page alone', near(now[1] - before[1], 2 * MM) && now.every((inner, i) => i === 1 || near(inner, before[0])), now.map((n) => n.toFixed(1)).join(' '));
  check('and it says so', b?.holds === 'This page' && b.said);
  await remade(app, () => hold('In “The tides”'));
  now = await inners();
  const tides = now.filter((inner) => near(inner - before[0], 2 * MM)).length;
  check('it goes along to the pages of one element', tides > 1 && tides < now.length, `${tides} of ${now.length}`);
  await undo();
  now = await inners();
  check('undone, it holds on the one page again', near(now[1] - before[1], 2 * MM) && near(now[0], before[0]));
  await undo();
  await undo();
  check('and after two more as at first', (await inners()).every((inner) => near(inner, before[0])));
  await redo();
  check('done again, it is a step wider', near((await inners())[1] - before[1], MM));
  await undo();
  b = await takenNow(app);
  check('the page is still taken, and its margin looked at', b?.is === 'page' && b.on === 'inner', says(b));
  await remade(app, () => write('25,5'));
  b = await takenNow(app);
  check('what is written is fixed', b?.fixed && b.row === 'Inner margin 25.5 mm' && near((await inners())[1], 25.5 * MM), says(b));
  const edge = await app.exec(`const r = document.querySelector('[data-edge]')?.getBoundingClientRect(); return r && { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height * 0.5) };`);
  const scale = await app.exec(`return document.querySelector('[data-page="2"]').getBoundingClientRect().width / 595.28`);
  const left = (await maps(app, [2]))[0].left;
  // Page 2 is at the left of the spine: its inner margin is at the right, and wider where its edge goes left.
  const by = Math.round(5 * MM * scale) * (left ? -1 : 1);
  await remade(app, async () => {
    await pointer(app, [
      { type: 'pointerMove', origin: 'viewport', x: edge.x, y: edge.y },
      { type: 'pointerDown', button: 0 },
      { type: 'pointerMove', origin: 'viewport', x: edge.x + Math.round(by / 2), y: edge.y, duration: 60 },
      { type: 'pointerMove', origin: 'viewport', x: edge.x + by, y: edge.y, duration: 60 },
    ]);
    await sleep(150);
    await app.screenshot('adjusting-dragged');
    await pointer(app, [{ type: 'pointerUp', button: 0 }]);
  });
  b = await takenNow(app);
  check('dragged by its edge it is as wide as it was dragged, and fixed', b?.fixed && near(Number(/[\d.]+/.exec(b.value)[0]), 30.5, 1), says(b));
  await remade(app, () => panel.reset());
  b = await takenNow(app);
  check('let go of, it is as it was', !b?.said && !b.fixed && near((await inners())[1], before[1]), says(b));
  await letGo(app);
  check('and nothing stands on the pages then', !(await app.exec(`return !!document.querySelector('[data-taken], [data-edge]')`)));

  // --- a line that is too tight ---
  let tight = null;
  for (const start of ['Paragraph0x2', 'Paragraph0x3', 'Paragraph0x4', 'Paragraph0x5', 'Paragraph0x6', 'Paragraph0x7']) {
    const { page, lines } = await linesOf(start);
    const line = [...lines].sort((p, q) => (p.spaces ?? 0) - (q.spaces ?? 0))[0];
    if ((line.spaces ?? 0) < (tight?.line.spaces ?? -0.5)) tight = { start, page, line };
  }
  check('there is a line that is too tight', !!tight, `${tight?.start} ${tight?.line.spaces}`);
  await wordAt(app, tight.start);
  const word = tight.line.words[2];
  const takeLine = async (further) => {
    const at = await onScreen(tight.page, word[0] + word[1] / 2, tight.line.y + tight.line.height / 2);
    return clickInto(app, at, FURTHER[further]);
  };
  b = await takeLine(1);
  await app.screenshot('adjusting-line');
  check('the panel says that it is tight', b?.is === 'line' && b.row === 'Spaces Tight' && b.holds === 'Only here', says(b));
  const spacesNow = async () => {
    const [map] = await maps(app, [tight.page]);
    const of = map.boxes.flatMap((box) => box.things).flatMap((t) => (t.place.element === tight.element || !tight.element ? (t.lines ?? []) : []));
    return of.find((l) => l.words.some((w) => w[2] === word[2] && Math.abs(l.y - tight.line.y) < 60))?.spaces ?? 0;
  };
  await more();
  b = await takenNow(app);
  await app.screenshot('adjusting-line-after');
  const loose = await spacesNow();
  check('asked to be looser it is', loose > tight.line.spaces + 0.04 && b?.is === 'line' && b.said, `${tight.line.spaces} and then ${loose}; ${says(b)}`);
  const placesOfLine = await places();
  check('it can hold here, in each element it stands in by its name, and everywhere', placesOfLine.join(' | ').replace(/[“”]/g, '') === 'Only here | In The tides | In The Sea | Every Text paragraph', placesOfLine.join(' | '));
  await undo();
  check('undone it is as tight as it was', near(await spacesNow(), tight.line.spaces, 0.02));
  await redo();
  check('and done again looser', near(await spacesNow(), loose, 0.02));
  await letGo(app);

  // --- the space between two words ---
  const { page: at, lines } = await linesOf('Paragraph0x1');
  const line = lines[1];
  const [one, two] = [line.words[2], line.words[3]];
  const between = await onScreen(at, (one[0] + one[1] + two[0]) / 2, line.y + line.height / 2);
  b = await clickInto(app, between, 'space');
  check('the space between two words is taken', b?.is === 'space' && /^Space [\d.]+ pt$/.test(b.row), says(b));
  check('it holds only here', (await places()).join() === 'Only here');
  await remade(app, () => write('1.9'));
  b = await takenNow(app);
  await app.screenshot('adjusting-space');
  check('a size that is written is fixed', b?.fixed && b.row === 'Space 1.9 pt', says(b));
  await more();
  b = await takenNow(app);
  check('and is another number where more is asked', b?.fixed && near(Number(/[\d.]+/.exec(b.value)[0]), 2.15, 0.06), says(b));
  await letGo(app);

  // --- a paragraph ---
  const usual = await sizeOf('Paragraph0x3');
  b = await take('Paragraph0x2');
  check('of a paragraph its size is among what is asked for first', b?.on === 'size' && b.holds === 'Every Text paragraph', says(b));
  await hold('Only here');
  await more();
  await more();
  b = await takenNow(app);
  check('larger only here', b?.holds === 'Only here' && b.value === `${usual + 1} pt`, says(b));
  await letGo(app);
  check('and not the one after it', (await sizeOf('Paragraph0x3')) === usual);
  b = await take('Paragraph0x2');
  check('taken again, it says where something is said of it', b?.holds === 'Only here' && b.said, says(b));
  await letGo(app);
  b = await take('Paragraph1x2');
  await hold('In “The winds”');
  await more();
  await app.screenshot('adjusting-within');
  await letGo(app);
  const sizes = [await sizeOf('Paragraph0x3'), await sizeOf('Paragraph1x4'), await sizeOf('Paragraph2x1')];
  check('larger in one element, it is so in that alone', sizes.join() === [usual, usual + 0.5, usual].join(), sizes.join(' '));
  b = await take('Paragraph2x1');
  await remade(app, () => panel.less());
  await letGo(app);
  const less = [await sizeOf('Paragraph0x2'), await sizeOf('Paragraph1x4'), await sizeOf('Paragraph2x3')];
  check('what was asked to be larger is so much larger than the rest, also when that is made smaller', less.join() === [usual + 0.5, usual, usual - 0.5].join(), less.join(' '));
  await take('Paragraph2x1');
  await panel.to('font');
  await openFonts();
  let listed = await fontsListed();
  await app.screenshot('adjusting-fonts');
  check(
    'the fonts are under whose they are, those of Glaukopis first, and the one there is now is in view',
    listed.headings[0] === 'Glaukopis' && listed.fonts.includes('Libertinus Serif') && listed.on === 'Libertinus Serif' && !listed.gone,
    JSON.stringify(listed),
  );
  await until('the letters of a font of Glaukopis', async () => (await fontsListed()).letters > 0, 5000).catch(() => {});
  listed = await fontsListed();
  check('and those that the web view does not know are drawn in their own letters', listed.letters > 0 && listed.drawn > 0, JSON.stringify(listed));
  await app.press('ArrowDown');
  await app.press('ArrowUp');
  check('the keys go through them', (await fontsListed()).on === 'Libertinus Serif', (await fontsListed()).on);
  await app.keys('courier pr');
  await sleep(200);
  await app.screenshot('adjusting-fonts-found');
  await remade(app, () => app.press('Enter'));
  b = await takenNow(app, 'font');
  await app.screenshot('adjusting-font');
  check('another font is found by its name and chosen', b?.row === 'Font Courier Prime' && b.said, says(b));
  await undo();
  b = await takenNow(app, 'font');
  check('and the pages have the keys then: it is undone', b?.row === 'Font Libertinus Serif', says(b));
  await letGo(app);

  // --- a font that is not there ---
  await design({ 'styles/text/font': 'Nowhere Sans' });
  await app.click('[data-pages-trouble]');
  await app.waitFor('[data-pages-told]');
  const told = await app.exec(`return [...document.querySelectorAll('[data-pages-told] > *')].map((e) => e.textContent.trim())`);
  await app.screenshot('adjusting-font-gone-told');
  check('a font that is not there is told, with what is used instead', told.includes('The font “Nowhere Sans” is not there: Inter is used instead'), told.join(' | '));
  await app.press('Escape');
  await take('Paragraph2x1');
  await panel.to('font');
  const sign = await app.exec(`return document.querySelector('${panel.setting('font')} [role="img"]')?.getAttribute('aria-label') ?? ''`);
  check('and where it is chosen it is marked', sign === 'The font is not on this computer: Inter is used instead', sign);
  await openFonts();
  listed = await fontsListed();
  await app.screenshot('adjusting-font-gone');
  check('and stands first in the list, as not there', listed.on === 'Nowhere Sans' && listed.gone.startsWith('The font is not on this computer'), JSON.stringify(listed));
  await app.press('Escape');
  await sleep(200);
  check('the list is closed and the paragraph still taken', !(await app.exists('[data-font-find]')) && !!(await takenNow(app)));
  await undo();
  await letGo(app);

  // --- an image ---
  await wordAt(app, 'Harbourwords');
  const image = await app.execAsync(
    `for (let n = 1; n < 40; n++) { const map = await window.__glaukopisPages.map(n); const t = map?.boxes.flatMap((b) => b.things).find((t) => t.kind === 'picture'); if (t) return { page: n, x: t.x + t.width / 2, y: t.y + t.height / 2, width: t.width }; } return null;`,
  );
  b = await clickInto(app, await onScreen(image.page, image.x, image.y));
  check('an image is as wide as it is, and that holds here', b?.is === 'thing' && /^Width [\d.]+ mm$/.test(b.row) && b.holds === 'Only here', says(b));
  await remade(app, () => write('60'));
  b = await takenNow(app);
  await app.screenshot('adjusting-image');
  check('written, it is so wide', b?.fixed && b.row === 'Width 60 mm', says(b));
  // Narrower than its caption, whose room it is moved by, it is dragged by its side all the same, and past how wide that is.
  await remade(app, () => write('20'));
  const grip = await app.exec(`const r = document.querySelector('[data-edge="right"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`);
  await remade(app, () =>
    pointer(app, [
      { type: 'pointerMove', origin: 'viewport', ...grip },
      { type: 'pointerDown', button: 0 },
      ...[20, 50, 80].map((by) => ({ type: 'pointerMove', origin: 'viewport', x: grip.x + by, y: grip.y, duration: 60 })),
      { type: 'pointerUp', button: 0 },
    ]),
  );
  b = await takenNow(app);
  check('dragged by its side it is wider, also than its caption', b?.is === 'thing' && b.fixed && Number(/[\d.]+/.exec(b.value)?.[0]) > 45, says(b));
  await letGo(app);

  // ==== a play ====
  await broughtIn(app, 'A play', join(desk, 'play.md'));
  // Its levels, by ids that are no words: the play came as one element, the acts stand under it and the scenes under them.
  await design({
    levels: ['play', 'act', 'scene'],
    'parts/scene': { numbered: 'always' },
    'styles/heading-act': { based: 'heading', size: 22, lineSpacing: 26 },
    'styles/heading-scene': { based: 'heading', size: 12, numbered: true, sign: 'Scene 1.' },
    'styles/text-after-heading-scene': { dropLines: 2 },
    'uses/act': { page: 'act', then: ['text'], begins: 'page' },
    'pages/act': { top: 180 },
  });
  b = await take('Spoken0x1');
  const ofPlay = await places();
  check('in a play a paragraph can hold in its scene, its act and the play, each by its name', ofPlay.join(' | ').replace(/[“”]/g, '') === 'Only here | In At the market 0 | In Act of dusk | In The Night | After Scene heading | Every Text paragraph', ofPlay.join(' | '));
  await hold('In “Act of dusk”');
  await more();
  await app.screenshot('adjusting-play');
  await letGo(app);
  const ofActs = [await sizeOf('Spoken0x0'), await sizeOf('Answered0x2'), await sizeOf('Spoken1x0')];
  check('said in an act, it holds in all its scenes and not in the next act', ofActs[0] === ofActs[1] && ofActs[0] === ofActs[2] + 0.5, ofActs.join(' '));
  const first = (await maps(app)).findIndex((map) => map?.paths?.top === 'pages/act/top') + 1;
  b = await takeMargin(first, 'inner');
  const ofAct = await places();
  check('a margin of the page an act begins on is that of its pages, and of the act by its name', ofAct.includes('In “Act of dusk”') && ofAct.at(-1) === 'All pages', ofAct.join(' | '));
  await hold('In “Act of dusk”');
  await more();
  const inPlay = (await maps(app)).map((map) => ({ inner: map.margins?.inner, act: map.within?.length }));
  const wide = inPlay.filter((p) => p.inner > inPlay.at(-1).inner + 1).length;
  check('and then all pages of the act have it', wide >= 1 && wide < inPlay.length, inPlay.map((p) => p.inner).join(' '));
  await letGo(app);
  const heading = await take('market');
  check('the name of a scene is a heading', /Heading$/.test(heading?.path ?? ''), says(heading));
  await more();
  await letGo(app);
  const scenes = [await sizeOf('harbour'), await sizeOf('temple')];
  check('everywhere like it are the names of all scenes', scenes[0] === 12.5 && scenes[1] === 12.5, scenes.join(' '));

  // --- how it is numbered ---
  const headings = async () => {
    const all = (await maps(app)).flatMap((map) => map.boxes.flatMap((box) => box.things)).filter((t) => t.style === 'heading-scene');
    return all.length;
  };
  const number = async (told) => remade(app, () => panel.sign(told));
  const numberOf = async (start) => {
    await take(start);
    await panel.to('number');
    const now = await takenNow(app);
    await app.screenshot('adjusting-number');
    return now;
  };
  b = await numberOf('market');
  const forms = await panel.signs();
  check('a heading has its number, and the forms to choose from', b?.value === 'Scene 1.' && forms.join(' | ') === 'None | Scene 1. | 1 | 1. | 1.1 | I | A | Scene 1 | Scene I', `${b?.value}: ${forms.join(' | ')}`);
  await number('I');
  await letGo(app);
  b = await numberOf('temple');
  check('another form is that of all like it', b?.value === 'I' && b.holds === 'Every Scene heading', says(b));
  await hold('Only here');
  await number('None');
  b = await takenNow(app);
  check('one alone can be without', b?.value === 'None' && b.holds === 'Only here' && b.said, says(b));
  await letGo(app);
  const many = await headings();
  // Their names are not printed, as in a novel whose chapters have their numbers alone.
  await design({ 'parts/scene/named': false });
  check('where their names are not printed their numbers are, and the one without is not there', (await headings()) === many - 1, `${many} and then ${await headings()}`);
  await app.screenshot('adjusting-numbers-alone');

  // --- another document type ---
  await app.openChooser();
  const entry = app.chooserEntry('Novel');
  const choose = async () => app.click(await app.exec(`const e = ${entry}; e.scrollIntoView({ block: 'center' }); return e.querySelector('.choose');`));
  const chosen = () => app.exec(`return ${entry}.classList.contains('chosen')`);
  const question = () => until('the question', () => app.exec(`return [...document.querySelectorAll('dialog[open]')].find((d) => d.querySelector('.message'))?.textContent`));
  await choose();
  const asked = await question();
  await app.screenshot('adjusting-type');
  check('the writer is told what goes with another type, and what stays', /goes with the document type/.test(asked) && /Heading: .*Number/.test(asked) && /stays/.test(asked), asked.replace(/\s+/g, ' '));
  await app.press('Escape');
  await sleep(400);
  check('and nothing goes when it is not chosen', !(await chosen()) && !(await app.exists('dialog[open] .message')));
  await choose();
  await question();
  await remade(app, () =>
    app.exec(`[...document.querySelectorAll('dialog[open]')].find((d) => d.querySelector('.message')).querySelector('footer button:last-child').click()`),
  );
  check('chosen, it is the type', await chosen());
  await app.closeChooser();
  check('chosen, what was said for the whole is gone', (await maps(app)).every((map) => map.boxes.every((box) => box.things.every((t) => t.style !== 'heading-scene'))));

  // ==== a book in parts ====
  await broughtIn(app, 'In parts', join(desk, 'parts.md'));
  // The book came as one element, the whole; what stands first under it is a part by its place: the writer sets the one
  // that is no part as a study, by its id, as Set as does; what stands under it follows. The studies are counted on
  // through the parts.
  await app.exec(`window.__glaukopisPages.called(arguments[0], 'study')`, ['Setting out']);
  await design({
    levels: ['whole', 'part', 'study', 'detail'],
    'parts/part': { numbered: 'always' },
    'parts/study': { numbered: 'always' },
    'parts/detail': { numbered: 'always' },
    'uses/part': { begins: 'page' },
    'uses/study': { begins: 'page' },
    'styles/heading-part': { based: 'heading', size: 26, lineSpacing: 30, numbered: true, sign: 'Part I.' },
    'styles/heading-study': { based: 'heading', size: 16, lineSpacing: 20, numbered: true, sign: '1' },
    'styles/heading-detail': { based: 'heading', size: 11.5, numbered: true, sign: '1.1' },
    'pages/text/boxes/head': { ...(await boxWords(app, '{name:part} – {number:study}')), top: -30 },
  });
  b = await take('Detailed1x0');
  const ofParts = await places();
  check('in a book in parts it can hold in each that it stands in', ofParts.join(' | ').replace(/[“”]/g, '') === 'Only here | In Southern detail 0 | In Southern study 0 | In Southern things | In The Whole | After detail heading | Every Text paragraph', ofParts.join(' | '));
  await hold('In “Southern things”');
  await more();
  await app.screenshot('adjusting-parts');
  await letGo(app);
  const ofThem = [await sizeOf('Studied1x1'), await sizeOf('Studied0x1'), await sizeOf('Introduced')];
  check('said in a part, it holds in that part', ofThem[0] === ofThem[1] + 0.5 && ofThem[1] === ofThem[2], ofThem.join(' '));

  // ==== a poster ====
  await broughtIn(app, 'A poster', join(desk, 'poster.md'));
  await app.click(`[data-crumb-last]`).catch(() => {});
  await design({ 'pages/text/width': 420, 'pages/text/height': 595, 'pages/text/inner': 40, 'pages/text/outer': 40, 'styles/text/size': 20, 'styles/text/lineSpacing': 26, 'pages/text/boxes/side': { ...(await boxWords(app, 'At the quay')), foot: -40, inner: 0, width: 120 }, single: true });
  b = await take('Friday');
  const ofPoster = await places();
  check('on a poster there is no division to hold in', !ofPoster.some((p) => /division|chapter|section|scene/i.test(p)) && ofPoster[0] === 'Only here' && ofPoster.at(-1) === 'Every Text paragraph' && ofPoster.length <= 4, ofPoster.join(' | '));
  await more();
  b = await takenNow(app);
  check('and its letters are larger all the same', b?.value === '20.5 pt', says(b));
  await letGo(app);
  const side = (await maps(app, [1]))[0].boxes.find((box) => box.name === 'side');
  const sideAt = await app.exec(`const b = document.querySelector('[data-page="1"]').getBoundingClientRect(); const k = b.width / 420; return { x: b.left + arguments[0] * k, y: b.top + arguments[1] * k };`, side.x + 20, side.y + side.height / 2);
  await click(app, sideAt);
  await until('something to be taken', () => takenNow(app));
  if ((await takenNow(app)).is !== 'box') await app.panel.step('box');
  await until('the box to be taken', async () => (await takenNow(app))?.is === 'box');
  b = await takenNow(app);
  check('a box on it has its width and its height', b?.is === 'box' && b.facts.some((f) => /^Width/.test(f)) && b.facts.some((f) => /^Height/.test(f)), says(b));
  await panel.to('boxWidth');
  await more();
  const wider = (await maps(app, [1]))[0].boxes.find((box) => box.name === 'side');
  await app.screenshot('adjusting-poster');
  check('and is wider where it was asked', near(wider.width - side.width, MM), `${side.width} ${wider.width}`);
  await letGo(app);

  const errors = await app.pageErrors();
  console.log(errors.join('\n'));
  check('nothing failed in the page', errors.length === 0);
} catch (error) {
  console.error(error);
  checks.push({ name: String(error), ok: false });
  await app.screenshot('adjusting-failed').catch(() => {});
  console.log((await app.pageErrors().catch(() => [])).join('\n'));
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
