// The place in a long text is kept as the text's width changes: the
// paragraph at the top of the view stays there, as far into it, when the
// outline is opened and closed beside the text, and when the window is made
// narrower. WebKit keeps no place by itself, and the text, set anew in
// another width, would have moved under the view.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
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

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const data = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-'));
// A book of four parts, each of forty paragraphs of different lengths, each paragraph numbered.
const words = 'Many cities of men he saw, and learned their minds, and many woes he suffered on the sea. ';
const part = (n) =>
  `# Part ${n}\n\n` +
  Array.from({ length: 40 }, (_, i) => `Paragraph ${n}.${i + 1}. ${words.repeat(1 + ((i * 7) % 5))}`).join('\n\n');
writeFileSync(join(desk, 'book.md'), `---\ntitle: The book\n---\n\n${[1, 2, 3, 4].map(part).join('\n\n')}\n`);

const app = await App.launch({ width: 1100, height: 860, dataDir: data });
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
  /** The paragraph at the top of the view, by its number, how far into it the view begins as a share of it, and the column's width. */
  const atTop = () =>
    app.exec(
      `const scroller = document.querySelector('.text-view .scroller');
       const top = scroller.getBoundingClientRect().top;
       const p = Array.from(scroller.querySelectorAll('.body .prose > p')).find((p) => p.getBoundingClientRect().bottom > top + 1);
       const box = p.getBoundingClientRect();
       return { n: p.textContent.match(/^Paragraph ([0-9.]+)\\./)?.[1] ?? p.textContent.slice(0, 20), into: (top - box.top) / box.height, width: Math.round(document.querySelector('.text-view .column').getBoundingClientRect().width) };`,
    );
  /** Whether the same paragraph is at the top, about as far into it. */
  const same = (a, b) => a.n === b.n && Math.abs(a.into - b.into) < 0.15;

  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Width');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(300);
  const at = await app.exec(
    `const r = document.querySelector('.project .work .panes').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }`,
  );
  await drop([join(desk, 'book.md')], at.x, at.y);
  await app.waitFor('dialog [data-fact="words"]', 15000);
  await app.clickText('dialog footer button', 'Bring it in');
  await app.waitGone('dialog[open]', 15000);
  await app.waitForText('.text-view .section .heading .prose.title', 'The book', 8000);
  await app.openMap('The book');
  await until('the whole book in view', () => app.exec(`return document.querySelectorAll('.text-view .body .prose > p').length >= 160`));
  await sleep(600);

  // Deep into the third part, a third into a paragraph, as the reader scrolls there.
  await app.exec(
    `const scroller = document.querySelector('.text-view .scroller');
     const p = Array.from(scroller.querySelectorAll('.body .prose > p')).find((p) => p.textContent.startsWith('Paragraph 3.17.'));
     scroller.scrollTop += p.getBoundingClientRect().top - scroller.getBoundingClientRect().top + p.getBoundingClientRect().height / 3;`,
  );
  await sleep(400);
  const before = await atTop();
  check('the view is deep into the text', before.n === '3.17', JSON.stringify(before));

  await app.keys(['Control', 'Shift', 'o']);
  await app.waitFor('.outline', 5000);
  await sleep(500);
  const narrow = await atTop();
  check('the outline opened makes the text narrower', narrow.width < before.width, `${before.width} → ${narrow.width}`);
  check('and the same paragraph stays at the top, as far into it', same(before, narrow), `${JSON.stringify(before)} → ${JSON.stringify(narrow)}`);
  await app.screenshot('text-width-1-outline');

  await app.keys(['Control', 'Shift', 'o']);
  await app.waitGone('.outline', 5000);
  await sleep(500);
  const wide = await atTop();
  check('the outline closed, the same paragraph is at the top', wide.width === before.width && same(before, wide), `${JSON.stringify(before)} → ${JSON.stringify(wide)}`);

  // The window made narrower, as by a hand.
  await app.cmd('POST', '/window/rect', { width: 800, height: 860 });
  await sleep(800);
  const smaller = await atTop();
  check('in a narrower window, the same paragraph is at the top', smaller.width < before.width && same(before, smaller), `${JSON.stringify(before)} → ${JSON.stringify(smaller)}`);
  await app.screenshot('text-width-2-narrow');

  // Scrolled on, the place is where the reader is now.
  await app.exec(`document.querySelector('.text-view .scroller').scrollTop += 2400;`);
  await sleep(400);
  const later = await atTop();
  await app.keys(['Control', 'Shift', 'o']);
  await app.waitFor('.outline', 5000);
  await sleep(500);
  const after = await atTop();
  check('scrolled on and narrowed again, the place is the new one', later.n !== before.n && same(later, after), `${JSON.stringify(later)} → ${JSON.stringify(after)}`);

  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('text-width-failure').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
  rmSync(data, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
