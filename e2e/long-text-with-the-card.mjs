// A long text of elements under one another, opened where it was left,
// beside the typesetting pane, where WebKitGTK draws with the graphics card
// (record 0178): the application is closed with the text open and started
// again, as a writer comes back to it, and the page answers at once while
// the cursor blinks in the text, the wheel scrolls the text and the pages,
// and words are written as fast as they are typed. With WebKitGTK 2.54.4
// the window of 0.3.1 stood still there, for seconds at each redraw (run
// this with GLAUKOPIS_E2E_BINARY=/usr/bin/glaukopis where that version is
// installed, and it fails). Every other script runs without the card, where
// it never did; this one asks for the card, and says so and passes where
// the computer has none.

import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

async function until(what, fn, ms = 8000) {
  const start = Date.now();
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(120);
  }
}

if (!existsSync('/dev/dri') || !readdirSync('/dev/dri').some((name) => name.startsWith('renderD'))) {
  console.log('This computer has no graphics card WebKitGTK could draw with: nothing to try.');
  console.log('\n0 of 0 passed');
  process.exit(0);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const data = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-'));
// A book of sixteen parts, each of a hundred and fifty paragraphs of different lengths, with chapters, sections and
// what stands under them here and there: some hundred and forty thousand words in four hundred elements, three
// levels under one another. A book of parts alone, however long, never stood still.
const PARTS = 16;
const words = 'Many cities of men he saw, and learned their minds, and many woes he suffered on the sea. ';
const under = (n, i) =>
  i % 30 === 7 ? `\n\n## Chapter ${n}.${i}\n\n### Section ${n}.${i}\n\n#### Under ${n}.${i}\n\nUnder it, words.` : '';
const part = (n) =>
  `# Part ${n}\n\n` +
  Array.from(
    { length: 150 },
    (_, i) => `Paragraph ${n}.${i + 1}. ${words.repeat(1 + ((i * 7) % 5))}${under(n, i)}`,
  ).join('\n\n');
const parts = Array.from({ length: PARTS }, (_, i) => i + 1);
writeFileSync(join(desk, 'book.md'), `---\ntitle: The book\n---\n\n${parts.map(part).join('\n\n')}\n`);

const launch = () =>
  App.launch({
    width: 1100,
    height: 860,
    dataDir: data,
    // The card, as a window on a desktop has it: what the harness turns off for every other script.
    env: { WEBKIT_DISABLE_COMPOSITING_MODE: '0', WEBKIT_DISABLE_DMABUF_RENDERER: '0', LIBGL_ALWAYS_SOFTWARE: '0' },
  });
let app = await launch();
try {
  await app.installErrorHook();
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
  /** How long the page takes to answer, the longest of several askings half a second apart, in seconds. */
  const answering = async (times = 6) => {
    let longest = 0;
    for (let i = 0; i < times; i++) {
      const asked = Date.now();
      await app.exec('return 1');
      longest = Math.max(longest, (Date.now() - asked) / 1000);
      await sleep(500);
    }
    return longest;
  };
  /** Turns the wheel over the middle of what a selector finds. */
  const wheel = async (selector, deltaY) => {
    const at = await app.exec(
      `const r = document.querySelector(arguments[0]).getBoundingClientRect();
       return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`,
      selector,
    );
    await app.cmd('POST', '/actions', {
      actions: [
        {
          type: 'wheel',
          id: 'wheel',
          actions: [{ type: 'scroll', x: at.x, y: at.y, deltaX: 0, deltaY, duration: 0, origin: 'viewport' }],
        },
      ],
    });
    await app.cmd('DELETE', '/actions').catch(() => {});
    await sleep(500);
  };

  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Long');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(300);
  const at = await app.exec(
    `const r = document.querySelector('.project .work .panes').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }`,
  );
  await drop([join(desk, 'book.md')], at.x, at.y);
  await app.waitFor('dialog [data-fact="words"]', 30000);
  await app.clickText('dialog footer button', 'Bring it in');
  await app.waitGone('dialog[open]', 30000);
  await app.waitForText('.text-view .section .heading .prose.title', 'The book', 15000);
  await app.openMap('The book');
  await until(
    'the whole book in view',
    () => app.exec(`return document.querySelectorAll('.text-view .body .prose > p').length >= ${150 * PARTS}`),
    30000,
  );
  const open = await app.typeset();
  check('the typesetting pane is open beside the text', open);
  await app.waitFor('.pages .page img', 60000);
  // Read a little into the first part, so that there is a place the text was left at.
  await app.exec(
    `const scroller = document.querySelector('.text-view .scroller');
     const p = Array.from(scroller.querySelectorAll('.body .prose > p')).find((p) => p.textContent.startsWith('Paragraph 1.4.'));
     scroller.scrollTop += p.getBoundingClientRect().top - scroller.getBoundingClientRect().top;`,
  );
  await until('the place kept', () => app.exec(`return !!document.querySelector('.text-view[data-at-top]')`));
  await sleep(2500);

  // Closed with the text open, and started again: the text is shown where it was left, and held there for a moment.
  await Promise.race([app.close(), sleep(20000)]);
  app = await launch();
  await app.installErrorHook();
  await app.waitFor('.text-view .section', 30000);
  await until(
    'the whole book in view again',
    () => app.exec(`return document.querySelectorAll('.text-view .body .prose > p').length >= ${150 * PARTS}`),
    60000,
  );
  check('the typesetting pane is open again', await app.exists('.side.typesetting .preview'));
  await app.waitFor('.pages .page img', 60000);
  await sleep(1500);

  // The cursor in the text, blinking: each blink is a redraw.
  await app.clickText('.text-view .body .prose > p', 'Paragraph 1.2.');
  await sleep(800);
  const long = await app.exec(
    `const scroller = document.querySelector('.text-view .scroller');
     return { height: scroller.scrollHeight, focused: !!document.querySelector('.text-view .ProseMirror-focused') };`,
  );
  check('the text is long, and the cursor is in it', long.height > 100000 && long.focused, JSON.stringify(long));
  const quiet = await answering();
  check('the page answers at once while the cursor blinks', quiet < 1, `${quiet.toFixed(2)} s at the longest`);

  const began = Date.now();
  await app.keys('Words written here. ');
  const written = (Date.now() - began) / 1000;
  check('twenty letters are written without waiting', written < 5, `${written.toFixed(2)} s`);
  check('and the page answers after them', (await answering(3)) < 1);

  const scrolled = () =>
    app.exec(
      `return { text: Math.round(document.querySelector('.text-view .scroller').scrollTop), pages: Math.round(document.querySelector('.pages').scrollTop) };`,
    );
  const before = await scrolled();
  await wheel('.text-view .scroller', 900);
  const inText = await scrolled();
  check('the wheel scrolls the text', inText.text > before.text + 300, `${before.text} → ${inText.text}`);
  await wheel('.pages', 900);
  const inPages = await scrolled();
  check('the wheel scrolls the pages', inPages.pages > before.pages + 300, `${before.pages} → ${inPages.pages}`);
  // Longer than the text is held at its place: nothing of the holding is left behind.
  await sleep(3500);
  check('and the page still answers at once', (await answering(3)) < 1);
  await app.screenshot('long-text-with-the-card');

  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('long-text-with-the-card-failure').catch(() => {});
} finally {
  await Promise.race([app.close(), sleep(20000)]);
  rmSync(desk, { recursive: true, force: true });
  rmSync(data, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
