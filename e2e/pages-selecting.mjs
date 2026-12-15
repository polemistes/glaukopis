// Words selected on the pages by dragging over them (typesetting anew, step
// 27a): a drag from a line of one paragraph over the end of a page into the
// next paragraph on the next page selects the words it goes over, drawn on
// both pages; Ctrl+C puts them on the clipboard as they are in the text and
// nothing more, a word divided by a hyphen at the end of a line whole and a
// word divided between the two pages whole, the paragraphs apart and no line
// ended where a line on the page ends; Escape lets go of them, and so does a
// click; pasted into the text of another element they are the paragraphs
// they were, with their italics.
//
//     node e2e/pages-selecting.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, click, drawn, pointer, remade, scroller, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-selecting-'));
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
// Long words, so that many are divided at the ends of lines and of pages; a word in italics in each paragraph.
const sentences = [
  'Notwithstanding the incomprehensibility of their circumstances, the neighbourhood characteristically welcomed every newcomer.',
  'Disinterestedness and uncharitableness were misunderstood interchangeably by the conscientious inhabitants of Hertfordshire.',
  'Her extraordinarily unaccountable acquaintances communicated their congratulations enthusiastically and indefatigably.',
  'The overwhelmingly disproportionate consideration of inheritance preoccupied the establishment thoroughly.',
];
let book = '---\ntitle: Selected words\n---\n\n';
for (let c = 1; c <= 8; c++) {
  book += `# Chapter ${c}\n\n`;
  for (let p = 1; p <= 9; p++) {
    const words = [0, 1, 2, 3].map((n) => sentences[(c + p + n) % sentences.length]).join(' ');
    book += `Para${c}x${p} begins with *remarkably* plain words. ${words}\n\n`;
  }
}
writeFileSync(join(desk, 'book.md'), book);

const app = await App.launch({ width: 1440, height: 1000, dataDir, keepData: true });
try {
  await app.installErrorHook();
  await broughtIn(app, 'Selected words', join(desk, 'book.md'));
  // A word may be divided at the end of a page, which the document type would not have; and larger, so that more are.
  await remade(app, () => app.exec(`window.__glaukopisPages.design(arguments[0])`, { 'styles/text/hyphenLast': true, 'styles/text/size': 15, 'styles/text/lineSpacing': 19 }));
  // Smaller, so that a page and the next are seen together.
  await app.exec(`${scroller}.focus()`);
  for (let i = 0; i < 5; i++) await app.keys(['Control', '-']);
  await sleep(400);
  await drawn(app);

  // ---- a paragraph divided between two pages, a word divided at their end, and one at the end of a line before it ----
  const found = await app.execAsync(`
    const P = window.__glaukopisPages;
    const same = (a, b) => a.element === b.element && JSON.stringify(a.steps) === JSON.stringify(b.steps);
    const letter = /\\p{L}/u;
    const wordsOf = async (n) => {
      const map = await P.map(n), out = [];
      for (const box of map.boxes) if (box.carries === 'text')
        for (const thing of box.things) if (thing.kind === 'text' && thing.place.steps[0] !== 'name')
          for (const line of thing.lines ?? []) for (const w of line.words) out.push({ place: thing.place, line, w });
      return out;
    };
    /** Two pieces of one word, the one where the other ends. */
    const divided = (a, b) => {
      if (!a || !b || !same(a.place, b.place) || a.w[3] !== b.w[2]) return false;
      const text = P.letters(a.place);
      return letter.test(text[a.w[3] - 1] ?? '') && letter.test(text[b.w[2]] ?? '');
    };
    const wordAround = (text, at) => {
      let [from, to] = [at, at];
      while (from > 0 && letter.test(text[from - 1])) from--;
      while (to < text.length && letter.test(text[to])) to++;
      return text.slice(from, to);
    };
    const count = P.stamps().length;
    const seen = [];
    for (let n = 1; n < count; n++) {
      const [a, b] = [await wordsOf(n), await wordsOf(n + 1)];
      const [x, y] = [a.at(-1), b[0]];
      if (x && y) seen.push(n + ': ' + JSON.stringify([x.place.steps, x.w.slice(2), y.place.steps, y.w.slice(2), P.letters(x.place).slice(x.w[2], x.w[3]), P.letters(y.place).slice(y.w[2], y.w[3])]));
      if (!divided(a.at(-1), b[0])) continue;
      const place = b[0].place;
      // The paragraph after it, which begins on the next page.
      const next = b.find((x) => !same(x.place, place));
      if (!next || next.w[2] !== 0) { seen.push(n + ': no paragraph begins on the next page'); continue; }
      const after = b.filter((x) => same(x.place, next.place))[1];
      // A word of the paragraph divided at the end of a line: on the first page the last such, where
      // the drag begins in its line; else on the next, where it begins in the last line of the first.
      const atLine = (all, i) => all[i].line !== all[i + 1]?.line && divided(all[i], all[i + 1]) && same(all[i].place, place);
      let i = a.length - 2;
      while (i >= 0 && !atLine(a, i)) i--;
      const j = b.findIndex((x, k) => x === next ? false : b.indexOf(next) > k && atLine(b, k));
      if (i < 0 && j < 0) { seen.push(n + ': no word divided at a line'); continue; }
      const lineEnd = i >= 0 ? a[i] : b[j];
      const begins = a.find((x) => x.line === (i >= 0 ? a[i].line : a.filter((y) => same(y.place, place)).at(-1).line));
      const text = P.letters(place), nextText = P.letters(next.place);
      return {
        page: n,
        place, next: next.place,
        start: { x: begins.w[0] - 1, y: begins.line.y + begins.line.height / 2 },
        end: { x: after.w[0] + after.w[1] + 1, y: after.line.y + after.line.height / 2 },
        expected: text.slice(begins.w[2]) + '\\n\\n' + nextText.slice(0, after.w[3]),
        atLine: wordAround(text, lineEnd.w[3]),
        atPage: wordAround(text, b[0].w[2]),
      };
    }
    return { seen, count };`);
  if (found && !found.page) {
    console.log(found.count + ' pages\n' + found.seen.join('\n'));
    throw new Error('nothing to select');
  }
  check('a paragraph runs over the end of a page with a word divided there', !!found, found ? `page ${found.page}: “${found.atPage}”, and “${found.atLine}” at a line` : 'none found');
  if (!found) throw new Error('nothing to select');

  /** A point of a page in pixels of the window; the page is brought to the middle of the view first. */
  const onScreen = async (n, at) => {
    await until(`page ${n} drawn`, () =>
      app.exec(
        `const s = ${scroller}; const page = s.querySelector('[data-page="' + arguments[0] + '"]');
         if (!page) { s.scrollTop += 400; return false; } return true;`,
        n,
      ),
    );
    return app.exec(
      `const page = ${scroller}.querySelector('[data-page="' + arguments[0] + '"]');
       const b = page.getBoundingClientRect(), k = b.width / window.__glaukopisPages.sizes()[arguments[0] - 1][0];
       return { x: Math.round(b.left + arguments[1].x * k), y: Math.round(b.top + arguments[1].y * k) };`,
      n,
      at,
    );
  };
  // The end of the first page in the middle of the view.
  await app.exec(
    `const s = ${scroller}; const page = s.querySelector('[data-page="' + arguments[0] + '"]');
     if (page) s.scrollTop += page.getBoundingClientRect().bottom - s.getBoundingClientRect().top - s.clientHeight / 2;`,
    found.page,
  );
  await sleep(500);
  await drawn(app);
  await app.exec(
    `const s = ${scroller}; const page = s.querySelector('[data-page="' + arguments[0] + '"]');
     s.scrollTop += page.getBoundingClientRect().bottom - s.getBoundingClientRect().top - s.clientHeight / 2;`,
    found.page,
  );
  await sleep(500);
  await drawn(app);
  const from = await onScreen(found.page, found.start);
  const to = await onScreen(found.page + 1, found.end);
  const view = await app.exec(`const b = ${scroller}.getBoundingClientRect(); return { top: b.top, bottom: b.bottom }`);
  check('both ends of the drag are seen', from.y > view.top && to.y < view.bottom, `${from.y} to ${to.y} in ${Math.round(view.top)} to ${Math.round(view.bottom)}`);

  /** A drag from one point of the window to another, in steps. */
  const drag = async (a, b) => {
    const steps = [];
    for (let i = 1; i <= 8; i++)
      steps.push({
        type: 'pointerMove',
        origin: 'viewport',
        x: Math.round(a.x + ((b.x - a.x) * i) / 8),
        y: Math.round(a.y + ((b.y - a.y) * i) / 8),
        duration: 40,
      });
    await sleep(700);
    await pointer(app, [
      { type: 'pointerMove', origin: 'viewport', x: a.x, y: a.y },
      { type: 'pointerDown', button: 0 },
      ...steps,
      { type: 'pointerUp', button: 0 },
    ]);
    await sleep(400);
  };
  const lit = () =>
    app.exec(`return [...${scroller}.querySelectorAll('[data-page]')].filter((p) => p.querySelector('[data-selected]')).map((p) => Number(p.dataset.page))`);
  const taken = () => app.exec(`return !!document.querySelector('[data-taken-bar]')`);

  await drag(from, to);
  const shown = await lit();
  await app.screenshot('pages-selecting-dragged');
  check('the words dragged over are drawn as selected on both pages', shown.includes(found.page) && shown.includes(found.page + 1), shown.join(', '));
  check('and nothing is taken by the press that selected', !(await taken()));

  // ---- copied ----
  const clip = () =>
    app.execAsync(
      `const c = await window.__TAURI_INTERNALS__.invoke('clipboard_read', { primary: false });
       return { text: c.text ?? '', html: c.html ?? '' };`,
    );
  // Something else first, so that what comes is this copy's; the web view may refuse it where the window has no focus.
  await app.execAsync(`await navigator.clipboard.writeText('something else')`).catch(() => {});
  await app.keys(['Control', 'c']);
  const held = await until('the words on the clipboard', async () => {
    const now = await clip();
    return now.text && now.text !== 'something else' ? now : null;
  }, 8000);
  const words = held.text;
  check('Ctrl+C copies the words as they are in the text and nothing more', words === found.expected, JSON.stringify(words.slice(0, 80)) + ' … ' + JSON.stringify(words.slice(-60)));
  if (words !== found.expected) console.log(`expected:\n${found.expected}\n\ngot:\n${held.text}`);
  check(`the word divided at the end of a line is whole: “${found.atLine}”`, words.includes(found.atLine) && !/[-­]\n/.test(words));
  check(`the word divided between the pages is whole: “${found.atPage}”`, words.includes(found.atPage));
  check('the two paragraphs are apart, and no line is ended where a line of the page ends', words.split('\n\n').length === 2 && !/[^\n]\n[^\n]/.test(words), JSON.stringify(words.match(/.{0,20}\n+.{0,20}/g)));
  check('the HTML has the italics', /<em>remarkably<\/em>/.test(held.html), held.html.slice(0, 160));

  // ---- let go ----
  await app.press('Escape');
  await sleep(300);
  check('Escape lets go of them', (await lit()).length === 0);
  await drag(from, to);
  check('they are selected again by a drag', (await lit()).length > 0);
  await sleep(700);
  await click(app, from);
  check('and a click lets go of them', (await lit()).length === 0);
  await app.press('Escape');
  await sleep(300);

  // ---- pasted into the text of another element ----
  await app.view('text');
  const last = `[...document.querySelectorAll('.text-view .section .body p')].at(-1)`;
  await app.waitUntil(`return !!${last}`, 8000, 'the text');
  await app.exec(`${last}.scrollIntoView({ block: 'center' })`);
  await sleep(300);
  // At the end of the last line of the last paragraph.
  const end = await app.exec(
    `const r = document.createRange(); r.selectNodeContents(${last});
     const b = [...r.getClientRects()].at(-1); return { x: Math.round(b.right - 2), y: Math.round(b.top + b.height / 2) };`,
  );
  await click(app, end);
  check('the text of another element has the keys', await app.exec(`return !!document.activeElement?.closest('.ProseMirror')`));
  await app.keys(['Control', 'End']);
  await app.press('Enter');
  const before = await app.exec(`return document.querySelectorAll('.text-view .section .body p').length`);
  await app.keys(['Control', 'v']);
  await app.waitUntil(`return document.querySelectorAll('.text-view .section .body p').length > ${before}`, 5000, 'the paste');
  await sleep(500);
  const pasted = await app.exec(
    `const ps = [...document.querySelectorAll('.text-view .section .body p')];
     const at = ps.findLastIndex((p) => p.textContent.startsWith(arguments[0]));
     return at < 0 ? null : ps.slice(at, at + 2).map((p) => ({ text: p.textContent, em: [...p.querySelectorAll('em')].map((e) => e.textContent) }));`,
    found.expected.split('\n\n')[0].slice(0, 30),
  );
  await app.screenshot('pages-selecting-pasted');
  const [one, two] = found.expected.split('\n\n');
  check('pasted into another element it is the two paragraphs it was', pasted?.[0]?.text === one && pasted?.[1]?.text === two, JSON.stringify(pasted)?.slice(0, 200));
  const italic = [one, two].map((p) => (p.includes('remarkably') ? ['remarkably'] : []));
  check('with its italics', JSON.stringify(pasted?.map((p) => p.em)) === JSON.stringify(italic), JSON.stringify(pasted?.map((p) => p.em)));

  console.log((await app.pageErrors()).join('\n'));
  check('nothing failed in the page', (await app.pageErrors()).length === 0);
} catch (error) {
  console.error(error);
  checks.push({ name: String(error), ok: false });
  await app.screenshot('pages-selecting-failed').catch(() => {});
  console.log((await app.pageErrors().catch(() => [])).join('\n'));
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
