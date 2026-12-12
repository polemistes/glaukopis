// What is taken of a page by clicking it (typesetting anew, step 9): nothing
// stands on the pages at first; what a click would take is marked under the
// pointer; the first click takes the paragraph, the next the line, then the
// word or the space between two; the bar says the path to it, which leads out
// again to the page and the document, and the few things most asked of it. A
// heading, a note, an image and what is said of it, a margin and a box with
// the number of the page are taken too; in a design with notes in a wide
// margin and pages of its own for what stands first in the document, an
// element is called by its own name. What is taken stays while one writes
// elsewhere; Escape and a click beside the pages let it go.
//
//     node e2e/taking.mjs
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-taking-'));
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const sentence =
  'However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families. ';
let book = '---\ntitle: The Sea\n---\n\n';
for (const [n, name] of ['The tides', 'The winds', 'The shores'].entries()) {
  book += `# ${name}\n\n`;
  for (let p = 1; p <= 4; p++)
    book += `Paragraph${n}x${p} begins here. ${sentence.repeat(3)}${p === 2 ? `^[Notewords${n} say something of it.]` : ''}\n\n`;
  if (n === 0) book += '![Harbourwords at noon](Harbour.jpg)\n\n';
  book += `> Quoted${n} words that another wrote. ${sentence}\n\n`;
}
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(desk, 'Harbour.jpg'));
writeFileSync(join(desk, 'book.md'), book);

const until = async (what, fn, ms = 15000) => {
  const began = Date.now();
  for (;;) {
    const got = await fn();
    if (got) return got;
    if (Date.now() - began > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(80);
  }
};
const scroller = `document.querySelector('.pages-view .scroller')`;
const drawn = (app) =>
  until('the pages in view to be drawn', () =>
    app.exec(`
      const s = ${scroller}; if (!s) return false;
      const box = s.getBoundingClientRect();
      const seen = [...s.querySelectorAll('[data-page]')].filter((p) => { const b = p.getBoundingClientRect(); return b.bottom > box.top + 4 && b.top < box.bottom - 4; });
      return seen.length > 0 && seen.every((p) => p.querySelector('canvas[data-drawn]'));`), 60000);
/** Goes to the first page that has a word, and says where it stands in the window. */
const wordAt = async (app, start) => {
  const ask = () =>
    app.execAsync(
      `const s = ${scroller}; const box = s.getBoundingClientRect();
       const pages = Number(document.querySelector('.pages-view').dataset.pages);
       for (let n = 1; n <= pages; n++) {
         const [at] = await window.__glaukopisPages.word(n, arguments[0]);
         if (!at) continue;
         const page = s.querySelector('[data-page="' + n + '"]');
         if (!page) { s.scrollTop += 500; return 'on'; }
         const b = page.getBoundingClientRect();
         const x = b.left + (at.x / at.page.width) * b.width, y = b.top + (at.y / at.page.height) * b.height;
         if (y < box.top + 150 || y > box.bottom - 60) { s.scrollTop += y - box.top - box.height / 2; return 'on'; }
         return { x: Math.round(x), y: Math.round(y), page: n };
       }
       return null;`,
      start,
    );
  let last;
  const at = await until(`“${start}” on the pages`, async () => {
    const now = await ask();
    if (now === 'on' || !now) return (last = null);
    // Where it stands once the scrolling has come to rest.
    const same = last && Math.abs(last.y - now.y) < 1;
    last = now;
    return same ? now : null;
  });
  await drawn(app);
  return at;
};
const pointer = async (app, actions) => {
  await app.cmd('POST', '/actions', {
    actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions }],
  });
};
const move = (app, { x, y }) =>
  pointer(app, [{ type: 'pointerMove', origin: 'viewport', x, y, duration: 30 }]);
/** A click, with so long since the last that the two are not one double click. */
const click = async (app, { x, y }) => {
  await sleep(700);
  await pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x, y },
    { type: 'pointerDown', button: 0 },
    { type: 'pointerUp', button: 0 },
  ]);
  await sleep(250);
};
/** The bar as it is read; nothing where none is. */
const bar = (app) =>
  app.exec(`
    const at = document.querySelector('[data-taken-bar]');
    if (!at) return null;
    const b = at.getBoundingClientRect();
    const s = ${scroller}.getBoundingClientRect();
    return {
      is: at.dataset.takenBar,
      path: [...at.querySelectorAll('[data-step]')].map((e) => e.textContent.trim()).join(' > '),
      facts: [...at.querySelectorAll('[data-fact]')].map((e) => [...e.children].map((c) => c.textContent).join(' ')),
      inView: b.left >= s.left && b.right <= s.right && b.top >= s.top && b.bottom <= s.bottom,
      box: { left: b.left, top: b.top, right: b.right, bottom: b.bottom },
    };`);
const says = (b) => (b ? `${b.path}: ${b.facts.join(', ')}` : 'nothing');
const letGo = async (app) => {
  await app.press('Escape');
  await until('nothing to be taken', async () => !(await bar(app)));
};

const app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true });
try {
  await app.installErrorHook();
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'The Sea');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(300);
  const at = await app.exec(
    `const r = document.querySelector('.project .work .panes').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }`,
  );
  await app.execAsync(
    `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
     const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
     await emit('tauri://drag-enter', { paths: arguments[0], position });
     await emit('tauri://drag-over', { position });
     await emit('tauri://drag-drop', { paths: arguments[0], position });`,
    [join(desk, 'book.md')],
    at.x,
    at.y,
  );
  await app.waitFor('dialog [data-fact="words"]', 30000);
  await app.clickText('dialog footer button', 'Bring it in');
  await until('the book', () => app.exec(`return !document.querySelector('dialog[open]')`), 60000);
  await app.waitFor('.text-view .section', 15000);
  await sleep(1200);
  if (!(await app.exec(`return !!${app.path}?.querySelector('[data-crumb="project"][data-crumb-last]')`)))
    await app.click(await app.exec(`return ${app.path}.querySelector('[data-crumb="project"]')`));
  await sleep(500);
  await app.view('pages');
  await drawn(app);
  check('nothing stands on the pages at first', !(await bar(app)) && !(await app.exec(`return !!document.querySelector('[data-taken], [data-next]')`)));

  // --- inwards ---
  const word = await wordAt(app, 'Paragraph0x2');
  await move(app, word);
  await until('what a click would take', () => app.exec(`return !!document.querySelector('[data-next]')`));
  await app.screenshot('taking-over');
  await click(app, word);
  let b = await bar(app);
  await app.screenshot('taking-paragraph');
  check('the first click takes the paragraph', b?.is === 'thing' && /^Page .+ > Text > Paragraph$/.test(b.path), says(b));
  check('the bar says how it is set', b?.facts.length === 3 && /pt$/.test(b.facts[1]), b?.facts.join(', '));
  check('and stands in the view, not on the pointer', b?.inView && !(word.y >= b.box.top && word.y <= b.box.bottom && word.x >= b.box.left && word.x <= b.box.right));
  await click(app, word);
  b = await bar(app);
  await app.screenshot('taking-line');
  check('the next takes the line', b?.is === 'line' && /^Spaces /.test(b.facts[0] ?? ''), says(b));
  await click(app, word);
  b = await bar(app);
  await app.screenshot('taking-word');
  check('and then the word', b?.is === 'word' && b.path.endsWith('Paragraph > Line > Word'), says(b));
  const end = await app.exec(
    `const r = document.querySelector('[data-taken]').getBoundingClientRect(); return { x: r.right + 1, y: Math.round(r.top + r.height / 2) };`,
  );
  await click(app, { x: Math.round(end.x), y: end.y });
  b = await bar(app);
  await app.screenshot('taking-space');
  check('beside it the space is taken', b?.is === 'space' && /^Width [\d.]+ pt$/.test(b.facts[0] ?? ''), says(b));

  // --- outwards ---
  for (const [step, path] of [
    ['line', /Line$/],
    ['thing', /Paragraph$/],
    ['box', /^Page .+ > Text$/],
    ['page', /^The Sea > Page /],
    ['document', /^The Sea$/],
  ]) {
    await app.click(`[data-taken-bar] button[data-step="${step}"]`);
    await sleep(250);
    b = await bar(app);
    check(`the path leads out to the ${step === 'thing' ? 'paragraph' : step}`, b?.is === step && path.test(b.path), says(b));
    if (step === 'page') await app.screenshot('taking-page');
  }
  await letGo(app);
  check('Escape lets it go', !(await app.exec(`return !!document.querySelector('[data-taken]')`)));

  // --- other things ---
  for (const [start, name] of [
    ['tides', /> Heading$/],
    ['Quoted0', /> Quotation$/],
    ['Notewords0', /> Note$/],
    ['Harbourwords', /> Caption$/],
  ]) {
    await click(app, await wordAt(app, start));
    b = await bar(app);
    check(`“${start}” is a ${String(name).replace(/[^A-Za-z]/g, '')}`, !!b && name.test(b.path), says(b));
    if (start === 'Harbourwords') {
      const caption = await app.exec(`const r = document.querySelector('[data-taken]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top - 30) };`);
      // The bar stands over the caption, on the image.
      await letGo(app);
      await click(app, caption);
      b = await bar(app);
      await app.screenshot('taking-picture');
      check('the image over it is one', !!b && /> Image$/.test(b.path) && /mm$/.test(b.facts[0]), says(b));
    }
    await letGo(app);
  }
  const edge = () =>
    app.exec(`const s = ${scroller}.getBoundingClientRect();
      const p = [...document.querySelectorAll('[data-page]')].map((p) => ({ n: Number(p.dataset.page), b: p.getBoundingClientRect() })).find(({ b }) => b.top < s.bottom - 300 && b.bottom > s.top + 300);
      return { x: Math.round(p.b.left + 12), y: Math.round(s.top + s.height / 2), n: p.n };`);
  await click(app, await edge());
  b = await bar(app);
  await app.screenshot('taking-margin');
  check('a margin is taken at the edge of a page', b?.is === 'margin' && /margin$/.test(b.path) && /^Width [\d.]+ mm$/.test(b.facts[0]), says(b));
  const beside = await app.exec(`const s = ${scroller}.getBoundingClientRect(); return { x: Math.round(s.left + 6), y: Math.round(s.top + s.height / 2) };`);
  await click(app, beside);
  check('a click beside the pages lets go', !(await bar(app)));

  // --- in a design with more on its pages ---
  const tried = JSON.parse(readFileSync(join(root, 'crates/core/src/pages/tried/margin.json'), 'utf8'));
  const stamps = () => app.exec(`return window.__glaukopisPages.stamps().join()`);
  const were = await stamps();
  await app.exec(
    `const tried = arguments[0]; const changes = {};
     for (const part of ['colours', 'fonts', 'pages', 'uses', 'styles'])
       for (const [name, said] of Object.entries(tried[part]))
         if (typeof said === 'string') changes[part + '/' + name] = said;
         else for (const [of, value] of Object.entries(said)) changes[[part, name, of].join('/')] = value;
     // The book came as one element, with those it is divided into under it.
     changes['uses/level-2'] = { page: 'opening', begins: 'page' };
     delete changes['uses/level-1/page'];
     window.__glaukopisPages.design(changes);`,
    tried,
  );
  await until('the pages in the design', async () => (await stamps()) !== were, 20000);
  await drawn(app);
  await sleep(500);
  await click(app, await wordAt(app, 'Notewords1'));
  b = await bar(app);
  await app.screenshot('taking-note-in-margin');
  check('a note in the margin is a note in a box', !!b && /^Page .+ > Box > Note$/.test(b.path), says(b));
  await app.click(`[data-taken-bar] button[data-step="box"]`);
  await sleep(250);
  b = await bar(app);
  check('and the box says that it has notes', b?.facts[0] === 'Contains Notes', says(b));
  await app.click(`[data-taken-bar] button[data-step="page"]`);
  await sleep(250);
  b = await bar(app);
  check('an element with pages of its own is on the path by its name', /^The Sea > The winds > Page /.test(b?.path ?? ''), says(b));
  await app.click(`[data-taken-bar] button[data-step="element"]`);
  await sleep(250);
  b = await bar(app);
  await app.screenshot('taking-element');
  check('and taken it says its pages', b?.path === 'The Sea > The winds' && /^Pages \S+/.test(b.facts[0]), says(b));
  await letGo(app);
  const number = await until('the number of a page', () =>
    app.execAsync(
      `const s = ${scroller}; const view = s.getBoundingClientRect();
       for (const page of document.querySelectorAll('[data-page]')) {
         const map = await window.__glaukopisPages.map(Number(page.dataset.page));
         const box = map?.boxes.find((of) => of.name === 'number');
         if (!box) continue;
         const b = page.getBoundingClientRect();
         const size = b.width / 510;
         const at = { x: Math.round(b.left + (box.x + box.width / 2) * size), y: Math.round(b.top + (box.y + box.height / 2) * size) };
         if (at.y > view.top + 30 && at.y < view.bottom - 30) return at;
         s.scrollTop += at.y - view.top - view.height / 2;
         return null;
       }
       return null;`,
    ),
  ).catch(() => null);
  if (number) {
    await click(app, number);
    b = await bar(app);
    await app.screenshot('taking-number');
    check('the number of a page is a box of its own', b?.is === 'box' && b.facts[0] === 'Contains Page number', says(b));
    await letGo(app);
  } else check('the number of a page is in view', false);

  // --- while one writes, and in a narrow side ---
  const there = await wordAt(app, 'Paragraph1x3');
  await app.exec(
    `const el = document.elementFromPoint(arguments[0], arguments[1]);
     const at = { bubbles: true, cancelable: true, view: window, clientX: arguments[0], clientY: arguments[1] };
     for (const [name, detail] of [['click', 1], ['click', 2], ['dblclick', 2]]) el.dispatchEvent(new MouseEvent(name, { ...at, detail }));`,
    there.x,
    there.y,
  );
  await until('the text beside', () => app.exec(`return document.querySelectorAll('[data-side-key]').length === 2 && !!document.querySelector('.text-view .ProseMirror')`), 10000);
  await sleep(600);
  check('a double click goes to the text and leaves nothing taken', !(await bar(app)));
  await click(app, await wordAt(app, 'Paragraph2x1'));
  b = await bar(app);
  await app.screenshot('taking-narrow');
  check('in a narrow side the bar stands within it', !!b?.inView, says(b));
  const paragraph = await app.exec(`return [...document.querySelectorAll('.text-view p')].find((p) => p.textContent.startsWith('Paragraph1x3'))`);
  await app.click(paragraph);
  const before = await stamps();
  await app.keys('Written ');
  await until('what is written on the pages', async () => (await stamps()) !== before, 20000);
  await sleep(600);
  b = await bar(app);
  check('what is taken stays while one writes in another element', b?.is === 'thing', says(b));
  await app.screenshot('taking-written');

  console.log((await app.pageErrors()).join('\n'));
  check('nothing failed in the page', (await app.pageErrors()).length === 0);
} catch (error) {
  console.error(error);
  checks.push({ name: String(error), ok: false });
  await app.screenshot('taking-failed').catch(() => {});
  console.log((await app.pageErrors().catch(() => [])).join('\n'));
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
