// What the pages do of themselves, chosen after the trials with real publications: the text goes round a box that lies in
// front of it and stands on one that is sent to the back, and Text wrap says which it is; the number of a page at the outer
// edge of both pages, by one press; Hyphenation off and grey in a language without rules, and ancient Greek divided;
// pages of a chapter laid by hand though a header was said for all of that chapter; and an image over the fold that
// reaches the text of another chapter told of in *To check*. Screenshots in e2e/output/themselves-<what>.png.
//
//     node e2e/pages-of-themselves.mjs
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { boxWords, broughtIn, click, drawn, letGo, maps, remade, scroller, takenNow, thingsOn, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-themselves-'));
const told = (id, count) =>
  Array.from({ length: count }, (_, p) => `${id}${p} begins, ${'and the water came in over the stones as the moon drew it, slowly and then all at once. '.repeat(5)}`).join('\n\n');
// The beginning of the Phaedrus.
const PLATO =
  'Ὦ φίλε Φαῖδρε, ποῖ δὴ καὶ πόθεν; Παρὰ Λυσίου, ὦ Σώκρατες, τοῦ Κεφάλου, πορεύομαι δὲ πρὸς περίπατον ἔξω τείχους· συχνὸν γὰρ ἐκεῖ διέτριψα χρόνον καθήμενος ἐξ ἑωθινοῦ. τῷ δὲ σῷ καὶ ἐμῷ ἑταίρῳ πειθόμενος Ἀκουμενῷ κατὰ τὰς ὁδοὺς ποιοῦμαι τοὺς περιπάτους· φησὶ γὰρ ἀκοπωτέρους εἶναι τῶν ἐν τοῖς δρόμοις.';
writeFileSync(
  join(desk, 'sea.md'),
  `---\ntitle: The Sea\n---\n\n# The tides\n\n${told('Tide', 9)}\n\n# The winds\n\n![Harbourwords at noon](Harbour.jpg)\n\n${told('Wind', 14)}\n\n# The Greek\n\n${PLATO}\n\n${told('Greek', 2)}\n\n# The stars\n\n${told('Star', 2)}\n\n> ${told('Quoted', 1)}\n\n${told('Night', 3)}\n\n> ${told('Again', 1)}\n\n${told('Dawn', 5)}\n`,
);
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(desk, 'Harbour.jpg'));

const app = await App.launch({ width: 1440, height: 900, panel: true });
const hook = (call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
const design = (changes) => remade(app, () => hook('design(arguments[0])', changes));
/** Goes to a page, which is in the window only when it is near what is shown. */
const toPage = async (n) => {
  await until(`page ${n} to be there`, async () =>
    app.exec(
      `const s = ${scroller}; const p = s.querySelector('[data-page="' + arguments[0] + '"]');
       if (!p) { const there = Number(s.querySelector('[data-page]')?.dataset.page ?? 1); s.scrollTop += there < arguments[0] ? 700 : -700; return false; }
       s.scrollTop += p.getBoundingClientRect().top - s.getBoundingClientRect().top - 12; return true;`,
      n,
    ),
  );
  await drawn(app);
  await sleep(300);
};
/** Presses a point of a page. */
const press = async (page, x, y) => {
  const [width] = (await hook('sizes()'))[page - 1];
  await click(
    app,
    await app.exec(
      `const b = document.querySelector('[data-page="' + arguments[0] + '"]').getBoundingClientRect();
       const k = b.width / arguments[3]; return { x: Math.round(b.left + arguments[1] * k), y: Math.round(b.top + arguments[2] * k) };`,
      page,
      x,
      y,
      width,
    ),
  );
  return until('something to be taken', () => takenNow(app));
};
/** Presses a point until what stands there is taken, and no more the box that it stands in. */
const into = async (page, x, y) => {
  let taken = await press(page, x, y);
  for (let n = 0; n < 3 && !['thing', 'line', 'word'].includes(taken?.is); n++) taken = await press(page, x, y);
  if (taken?.is !== 'thing') await app.panel.step('thing');
  return until('the paragraph to be taken', async () => ((await takenNow(app))?.is === 'thing' ? takenNow(app) : null));
};
const row = async (id) => (await app.panel.whole()).rows.find((one) => one.id === id);
/** The lines of the running text on a page that stand between two heights. */
const linesOn = async (page, from, to) =>
  (await maps(app, [page]))[0].boxes.filter((box) => box.carries === 'text').flatMap((box) => box.things).flatMap((thing) => thing.lines ?? []).filter((line) => line.y > from && line.y + line.height < to);

try {
  await app.installErrorHook();
  await broughtIn(app, 'The Sea', join(desk, 'sea.md'));
  const elements = (await thingsOn(app)).filter((thing) => thing.place.steps[0] === 'name');
  const id = (name) => elements.find((thing) => thing.words.startsWith(name))?.place.element;
  const ids = { tides: id('The tides'), winds: id('The winds'), greek: id('The Greek') };
  check('the chapters are elements', Object.values(ids).every(Boolean), JSON.stringify(ids));
  await design({ single: false, 'uses/level-2/begins': 'page', 'styles/text/lineSpacing': 14 });

  // ==== the text goes round what lies in front of it, and stands on what lies behind it ====
  const first = (await thingsOn(app)).find((thing) => thing.words.startsWith('Tide0')).page;
  await toPage(first);
  const [page1] = await maps(app, [first]);
  const text = page1.boxes.find((box) => box.carries === 'text');
  const all = await linesOn(first, text.y + 210, text.y + 290);
  const box = await remade(app, () => hook(`draw(${first}, arguments[0])`, { carries: 'nothing', empty: true, inner: 100, top: 200, width: 150, height: 100, away: 8, ground: '#e0cf9a' })).then(async () => (await hook('drawn()')).at(-1)?.box);
  const round = await linesOn(first, text.y + 210, text.y + 290);
  check('the text goes round a box that is drawn, which lies in front of it', all.length > 2 && round.length > all.length, `${all.length} lines, and ${round.length} at both sides of it`);
  await app.panel.layer(box);
  check('and Text wrap says so', (await row('around'))?.raw === 'shape', JSON.stringify(await row('around')));
  await app.screenshot('themselves-in-front.png');
  await remade(app, () => app.panel.do('back'));
  const on = await linesOn(first, text.y + 210, text.y + 290);
  check('sent to the back, it has the text printed on it', on.length === all.length, `${on.length} lines`);
  check('which Text wrap says too', (await row('around'))?.raw === 'over', JSON.stringify(await row('around')));
  await app.screenshot('themselves-behind.png');
  await remade(app, () => app.panel.choose('around', 'shape'));
  check('chosen to go round it, the text does, and the box comes in front', (await linesOn(first, text.y + 210, text.y + 290)).length === round.length && (await row('around'))?.raw === 'shape');
  await remade(app, () => app.panel.do('delete'));
  await letGo(app);

  // ==== the number of a page at the outer edge ====
  await design({ 'pages/text/boxes/number': { ...(await boxWords(app, '{page}', 'Page number')), foot: -40, style: { align: 'middle' } } });
  const numberOn = async (n) => {
    const [map] = await maps(app, [n]);
    const thing = map.boxes.find((one) => one.name === 'number').things[0];
    const [x, wide] = thing.lines[0].words[0];
    return { x, y: thing.lines[0].y + thing.lines[0].height / 2, wide, left: map.left };
  };
  await toPage(2);
  const middle = await numberOn(2);
  await into(2, middle.x + middle.wide / 2, middle.y);
  check('Outer stands beside the others under Alignment', (await app.exec(`return [...document.querySelectorAll(arguments[0] + ' [role=radio]')].map((r) => r.getAttribute('aria-label')).join()`, await app.panel.to('align'))) === 'Left,Centred,Right,Justified,Outer');
  // Of all such texts: the box of the number says its alignment itself, and that holds over what is said in its text alone.
  await app.panel.applies((await app.panel.places()).at(-1));
  await remade(app, () => app.panel.choose('align', 'Outer'));
  const [second, third] = [await numberOn(2), await numberOn(3)];
  check('with it the number is at the left on a left page and at the right on a right one', second.left && !third.left && second.x < middle.x - 100 && third.x > middle.x + 100, `${second.x} and ${third.x}, from ${middle.x}`);
  await app.screenshot('themselves-outer.png');
  await letGo(app);

  // ==== words divided by the rules of their language ====
  const greek = async () => (await thingsOn(app)).find((thing) => thing.words.startsWith('Ὦ φίλε'));
  /** How many words are divided at the end of a line: the next line begins with the letter after the last. */
  const divided = ({ lines }) => lines.filter((line, n) => lines[n + 1] && line.words.at(-1)[3] === lines[n + 1].words[0][2]).length;
  const at = await greek();
  await toPage(at.page);
  await into(at.page, at.x + 60, at.y + 20);
  await app.panel.applies('Only here').catch(() => {});
  await remade(app, () => app.panel.say('language', 'grc'));
  await remade(app, () => app.panel.write('80', 'indentEnd'));
  check('ancient Greek is divided at the end of a line', divided(await greek()) > 1, `${divided(await greek())} words`);
  await app.panel.to('hyphenate');
  check('and Hyphenation is on for it', (await row('hyphenate'))?.raw === true, JSON.stringify(await row('hyphenate')));
  await app.screenshot('themselves-greek.png');
  await remade(app, () => app.panel.say('language', 'ja'));
  const isGrey = await app.exec(`return !!document.querySelector(arguments[0]).closest('.idle')`, await app.panel.to('hyphenate'));
  check('in a language that there are no rules for, Hyphenation is off and grey', (await row('hyphenate'))?.raw === false && isGrey && divided(await greek()) === 0, JSON.stringify(await row('hyphenate')));
  await app.screenshot('themselves-no-rules.png');
  await letGo(app);

  // ==== pages of a chapter laid by hand, though something was said of all of them ====
  const pagesOf = async (element) => (await maps(app)).filter((map) => map.within === element || map.boxes.some((one) => one.things.some((thing) => thing.place.element === element))).map((map) => map.number);
  const winds = await pagesOf(ids.winds);
  await toPage(winds[1]);
  await press(winds[1], 5, 5);
  if ((await takenNow(app))?.is !== 'page') await app.panel.step('page');
  await app.panel.applies('In “The winds”');
  await remade(app, () => app.panel.write('14', 'lineOfGrid'));
  const grounds = async () => (await maps(app)).length && (await hook('laid()'));
  let laid = await grounds();
  check('the pages of the chapter can be laid by hand after that', winds.every((n) => laid[n - 1]), JSON.stringify(winds.map((n) => !!laid[n - 1])));
  check('and the panel has what adds, moves and deletes them', (await app.panel.can('duplicate')) === true, String(await app.panel.can('duplicate')));
  const before = laid.length;
  await remade(app, () => hook('lay(arguments[0], arguments[1])', winds[1], { do: 'after', id: 'byhand' }));
  laid = await grounds();
  check('a page added there is one of the chapter, and laid by hand', laid.length === before + 1 && laid[winds[1]]?.own === true, JSON.stringify(laid[winds[1]]));
  await toPage(winds[1]);
  await app.screenshot('themselves-laid.png');
  await letGo(app);

  // ==== lines of different line spacing level in two columns, on the grid ====
  await design({
    'styles/text/grid': true,
    'styles/quote/lineSpacing': 17,
    'pages/text/grid': 14,
    'pages/text/boxes/text/columns': 2,
  });
  const stars = (await thingsOn(app)).find((thing) => thing.words.startsWith('Star0')).page;
  const [inColumns] = await maps(app, [stars]);
  const lines = inColumns.boxes.filter((one) => one.carries === 'text').flatMap((one) => one.things).filter((thing) => ['text', 'quote'].some((style) => thing.style?.startsWith(style))).flatMap((thing) => thing.lines.map((line) => ({ ...line, style: thing.style })));
  const from = Math.min(...lines.map((line) => line.base));
  const off = lines.map((line) => ((line.base - from) / 14) % 1).filter((by) => by > 0.01 && by < 0.99);
  const quoted = lines.filter((line) => line.style === 'quote').map((line) => line.base);
  check('the lines of both columns are level, also of a quotation with another line spacing', new Set(lines.map((line) => Math.round(line.x / 100))).size > 1 && quoted.length > 3 && !off.length && Math.abs(quoted[1] - quoted[0] - 28) < 0.1, `${lines.length} lines, ${off.length} off the grid`);
  await toPage(stars);
  await app.screenshot('themselves-grid.png');
  await design({ 'styles/text/grid': false, 'pages/text/boxes/text/columns': 1 });

  // ==== an image over the fold on the text of another chapter ====
  const [figure] = await hook('figures()');
  // The chapter before it ends on a page at the left, and it begins on the one that faces that.
  await design({
    'styles/text/lineSpacing': 30,
    [`uses/#${ids.winds}/page`]: 'opening',
    [`uses/#${ids.winds}/then`]: ['text'],
    [`uses/#${ids.winds}/begins`]: 'page',
    'pages/opening': { boxes: { picture: { carries: { figure }, from: 'page', inner: -250, width: 420, top: 120, height: 260, away: 8, order: 1 } } },
  });
  const opening = (await maps(app)).find((map) => map.design === 'opening');
  check('the image is on a page at the right, and reaches over the fold', opening && !opening.left, String(opening?.number));
  await toPage(opening.number - 1);
  await app.click(`[data-page="${opening.number - 1}"] [data-told-mark]`);
  await sleep(400);
  const words = await app.exec(`return document.querySelector('.pages-view')?.textContent.match(/The image on page \\d+ reaches over the fold onto this text\\./)?.[0] ?? null`);
  check('its mark beside the text says what reaches there', words === `The image on page ${opening.number} reaches over the fold onto this text.`, String(words));
  await app.screenshot('themselves-over-the-fold.png');
  await app.exec(`document.querySelector('.pages-view .scroller').focus()`);
  await app.keys(['Control', 'Shift', 'a']);
  await app.waitFor('[data-all-pages]', 5000);
  await app.click('[data-all-showing="look"]');
  await sleep(600);
  const shown = await app.exec(`return [...document.querySelectorAll('[data-all-page]')].map((p) => Number(p.dataset.allPage))`);
  check('To check has the page whose text it reaches, and no other', shown.join() === String(opening.number - 1), shown.join());
  await app.screenshot('themselves-to-check.png');
} catch (error) {
  check('the script comes to its end', false, String(error?.stack ?? error));
  await app.screenshot('themselves-stopped.png').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((one) => !one.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks hold`);
process.exit(failed.length ? 1 : 0);
