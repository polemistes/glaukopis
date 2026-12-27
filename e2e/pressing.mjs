// Where the cursor comes as one presses in a text that is only read: to the
// letter that was under the pointer as the button went down, with nothing
// moving under it. In a long document with parts, notes, a table, an image, a
// title block and elements with no text, gone about in by the outline, by
// scrolling and from the pages, and pressed at once or after a while.
//
//     node e2e/pressing.mjs        some hundred places
//     PRESSES=600 node e2e/pressing.mjs     more, each time others with SEED

import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** The same places each time, so that what fails can be done again. */
let seed = Number(process.env.SEED ?? 7);
const chance = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};
const among = (n) => Math.floor(chance() * n);
const PRESSES = Number(process.env.PRESSES ?? 100);

// ---- the document ----

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
writeFileSync(
  join(desk, 'moon.svg'),
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300" viewBox="0 0 600 300"><rect width="600" height="300" fill="#14203a"/><circle cx="300" cy="150" r="90" fill="#f2ead0"/></svg>',
);
const WORDS =
  'the song is made of what one remembers and of what the audience asks for so the singer decides where it ends while others listen and a table shows how often each line comes again in all that was written down'.split(
    ' ',
  );
/** Words of which no two stretches are alike: each fourth is a number of its own. */
let count = 0;
const words = (n) =>
  Array.from({ length: n }, (_, i) => (i % 4 === 3 ? `n${++count}` : WORDS[among(WORDS.length)])).join(' ');
let notes = 0;
const paragraph = () => {
  const note = chance() < 0.3 ? `[^${++notes}]` : '';
  return `${words(12 + among(90))}${note && `${note} ${words(8)}`}.${note && `\n\n${note}: ${words(9)}.`}\n`;
};
const table = () => `| a | b |\n|---|---|\n| ${words(3)} | ${words(2)} |\n| ${words(2)} | ${words(3)} |\n`;
const chapters = Array.from({ length: 9 }, (_, c) => {
  const parts = Array.from({ length: 3 }, (_, s) => {
    const some = [paragraph(), paragraph()];
    if (s === 1) some.push(table());
    if (s === 2 && c % 2) some.push(`![${words(5)}](moon.svg)\n`);
    if (c % 3 === 1) some.push(`> ${words(30)}.\n`);
    some.push(paragraph());
    // One with no text, as a heading is that only holds others.
    return `## Part ${c + 1}.${s + 1}\n\n${s === 1 && c % 2 === 0 ? '' : some.join('\n')}`;
  });
  return `# Chapter ${c + 1}\n\n${c % 2 ? '' : paragraph()}\n${parts.join('\n')}`;
});
writeFileSync(join(desk, 'book.md'), `---\ntitle: The book\n---\n\n${paragraph()}\n${chapters.join('\n')}\n`);

const app = await App.launch({ width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Pressing');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  const drop = (paths, x, y) =>
    app.execAsync(
      `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
       const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
       await emit('tauri://drag-enter', { paths: arguments[0], position });
       await emit('tauri://drag-over', { position });
       await emit('tauri://drag-drop', { paths: arguments[0], position });`,
      paths,
      x,
      y,
    );
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(300);
  await drop([join(desk, 'book.md')], 900, 500);
  await app.waitFor('dialog [data-fact="words"]', 60000);
  await app.clickText('dialog footer button', 'Import');
  await app.waitGone('dialog[open]', 15000);
  await app.openMap('The book');
  await app.waitForText('.text-view .section .heading .prose.title', 'Chapter 9', 10000);
  await sleep(800);
  if (!(await app.exists('[data-outline]'))) {
    await app.click(await app.exec(`return ${app.bar}.querySelector('[data-outline-shown], [aria-label*="utline"]')`));
    await app.waitFor('[data-outline]');
  }

  await app.addPart('Title block');
  await app.addPart('Half title');
  await app.exec(`document.activeElement?.blur()`);
  await sleep(300);

  // ---- one press ----

  /** What is seen at a point: the letters about it, and how far down they stand. */
  const LETTERS = `
    const lettersAt = (node, offset) => {
      if (node?.nodeType === 1) {
        // Before what stands at that place in it.
        const texts = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
        const from = node.childNodes[offset];
        let one = texts.nextNode();
        while (one && from && !from.contains(one) && !(from.compareDocumentPosition(one) & Node.DOCUMENT_POSITION_FOLLOWING)) one = texts.nextNode();
        [node, offset] = [one, 0];
      }
      if (node?.nodeType !== 3) return null;
      const at = document.createRange(); at.setStart(node, offset); at.setEnd(node, offset);
      const r = at.getClientRects()[0] ?? at.getBoundingClientRect();
      return { about: node.data.slice(Math.max(0, offset - 14), offset) + '|' + node.data.slice(offset, offset + 14), top: r.top, foot: r.bottom, left: r.left };
    };
    const section = (node) => (node?.parentElement ?? node)?.closest?.('[data-section]')?.dataset.section ?? null;`;
  /** A place in what is in view that is only read, and what is there: words, in one of the texts. */
  const place = (x, y) =>
    app.exec(
      `${LETTERS}
       const box = document.querySelector('.text-view .column').getBoundingClientRect();
       const view = document.querySelector('.text-view .scroller').getBoundingClientRect();
       // As it is pressed, in whole pixels: the next may be a note, which a press opens.
       const x = Math.round(box.left + 60 + arguments[0] * (box.width - 90)), y = Math.round(view.top + 70 + arguments[1] * (view.height - 150));
       const el = document.elementFromPoint(x, y);
       if (!el?.closest('.prose') || el.closest('.footnote, .citation, figure, button')) return null;
       const r = document.caretRangeFromPoint(x, y);
       const was = r && lettersAt(r.startContainer, r.startOffset);
       if (!was || !was.about.replace('|', '').trim() || Math.abs(was.left - x) > 40 || y < was.top + 1 || y > was.foot - 1) return null;
       const prose = el.closest('.prose');
       return { ...was, x, y, section: section(el), written: prose.isContentEditable, kind: prose.className.includes('title') ? 'name' : 'text' };`,
      x,
      y,
    );
  const now = () =>
    app.exec(
      `${LETTERS}
       const s = getSelection();
       // At the top of the document there is nowhere to scroll to for what became lower over it.
       const atTop = document.querySelector('.text-view .scroller').scrollTop < 1;
       return { atTop, words: s.toString().trim(), ...(lettersAt(s.focusNode, s.focusOffset) ?? { about: null }), section: section(s.focusNode), empty: s.isCollapsed, has: !!document.activeElement?.closest('.text-view .ProseMirror') };`,
    );
  /** Presses as a hand does it, held for a moment, and gives where the cursor came. */
  const press = async ({ x, y }, times = 1, held = 50) => {
    const one = [
      { type: 'pointerDown', button: 0 },
      { type: 'pause', duration: held },
      { type: 'pointerUp', button: 0 },
      { type: 'pause', duration: 70 },
    ];
    await app.cmd('POST', '/actions', {
      actions: [
        {
          ...{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' } },
          actions: [{ type: 'pointerMove', origin: 'viewport', x, y }, ...Array.from({ length: times }, () => one).flat()],
        },
      ],
    });
    await sleep(90);
    return now();
  };
  const scrolled = (by) =>
    app.exec(
      `const e = document.querySelector('.text-view .scroller');
       if (arguments[0] === 'end') e.scrollTop = e.scrollHeight; else e.scrollTop += arguments[0];`,
      by,
    );
  const ids = await app.exec(`return [...document.querySelectorAll('[data-outline]')].map((e) => e.dataset.outline)`);
  const goTo = (n) => app.click(`[data-outline="${ids[n]}"]`);
  /** Opens the text of an element that has none, by a press under its name, where one is in view. */
  const openEmpty = async () => {
    const at = await app.exec(
      `const view = document.querySelector('.text-view').getBoundingClientRect();
       for (const b of document.querySelectorAll('.text-view .body.closed')) {
         // What a half title or a title block prints is pressed for another thing: it opens Document properties.
         if (b.closest('[data-section]').querySelector('[data-made]')) continue;
         const h = b.closest('[data-section]').querySelector('.heading').getBoundingClientRect();
         if (h.top > view.top + 60 && h.bottom < view.bottom - 160) return { x: Math.round(h.left + 60), y: Math.round(h.bottom + 4) };
       }
       return null;`,
    );
    if (at) await press(at);
    return !!at;
  };

  /** The same letter, or the one beside it: the pointer stands between two, and each reckons the middle of a letter in its own way. */
  const isThere = (was, is) => {
    if (is === null) return false;
    const [[before, after], [left, right]] = [was.split('|'), is.split('|')];
    const on = after && (before + after[0]).slice(-14) === left;
    const back = before && (before.at(-1) + after).slice(0, 14) === right;
    return was === is || on || back;
  };

  // ---- many of them ----

  const wrong = [];
  const moved = [];
  let tried = 0;
  const did = {};
  const WAYS = ['outline', 'outline', 'scrolled', 'end', 'pages', 'empty', 'near'];
  const began = Date.now();
  for (let n = 0; tried < PRESSES && n < PRESSES * 3; n++) {
    const way = WAYS[among(WAYS.length)];
    const wait = [0, 0, 60, 500][among(4)];
    if (way === 'pages' && chance() < 0.6) continue;
    if (way === 'outline') await goTo(among(ids.length));
    else if (way === 'scrolled') await scrolled((chance() - 0.5) * 3000);
    else if (way === 'end') await scrolled('end');
    else if (way === 'pages') {
      await app.view('pages');
      await app.waitFor('.pages-view [data-page]', 60000);
      await sleep(300);
      await app.view('text');
      await app.waitFor('.text-view .section', 8000);
      if (chance() < 0.7) await goTo(among(ids.length));
    } else if (way === 'empty') {
      await goTo(among(ids.length));
      if (!(await openEmpty())) continue;
    }
    if (wait) await sleep(wait);
    let was = null;
    for (let i = 0; i < 12 && !was; i++) was = await place(chance(), chance());
    if (!was) continue;
    tried++;
    did[way] = (did[way] ?? 0) + 1;
    // Now and then twice, which takes the word; and held for as long as a hand does, or hardly at all.
    const [before, after] = was.about.split('|');
    const [head, tail] = [/[a-z0-9]*$/i.exec(before)[0], /^[a-z0-9]*/i.exec(after)[0]];
    const word = head + tail;
    const twice = head.length > 0 && tail.length > 1 && word.length < 12 && chance() < 0.3;
    const held = twice ? 50 : [0, 50, 50, 130][among(4)];
    const is = await press(was, twice ? 2 : 1, held);
    const told = `${tried} ${way}, waited ${wait}${was.written ? ', written in' : ''}, held ${held}${twice ? ', twice' : ''}, ${was.kind}: ${was.about} -> ${twice ? is.words : is.about} (${Math.round((is.top ?? NaN) - was.top)} px)`;
    if (process.env.TELL) console.log(told);
    if (!(twice ? is.words === word : isThere(was.about, is.about)) || is.section !== was.section || !is.has) wrong.push(told);
    else if (Math.abs(is.top - was.top) > 1.5 && !is.atTop) moved.push(told);
  }
  // ---- on a slow computer: the second of two presses has come before the cursor is put where the first was ----
  // What is to be done in a moment is done late, as where much else is at work.
  await app.exec(`const soon = window.setTimeout.bind(window); window.setTimeout = (does, ms = 0, ...more) => soon(does, ms < 100 ? 260 : ms, ...more);`);
  const lost = [];
  let slow = 0;
  for (let n = 0; slow < 8 && n < 60; n++) {
    await goTo(among(ids.length));
    await sleep(100);
    const was = await place(chance(), chance());
    const [before, after] = (was?.about ?? '|').split('|');
    const word = /[a-z0-9]*$/i.exec(before)[0] + /^[a-z0-9]*/i.exec(after)[0];
    if (!was || was.written || word.length < 3 || word.length > 11 || !/^[a-z0-9]/i.test(after) || was.x < was.left - 3) continue;
    slow++;
    const is = await press(was, 2).then(() => sleep(400)).then(now);
    if (is.words !== word) lost.push(`${was.kind}: ${was.about} -> ${is.words}`);
  }

  const took = Math.round((Date.now() - began) / 1000);
  const some = (all) => (all.length ? `${all.length} of ${tried}:\n      ${all.slice(0, 12).join('\n      ')}` : '');
  console.log(`      ${tried} presses in ${took} s: ${JSON.stringify(did)}`);
  check('there are as many places as were asked for', tried === PRESSES, String(tried));
  check('the cursor comes to the letter that was pressed', wrong.length === 0, some(wrong));
  check('two presses take the word also where the cursor is put only after the second', slow === 8 && !lost.length, lost.join('\n      ') || `${slow}`);
  check('what is pressed does not move under the pointer', moved.length === 0, some(moved));
  check('nothing failed in the page', (await app.pageErrors()).length === 0, (await app.pageErrors()).join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('pressing-failure').catch(() => {});
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
