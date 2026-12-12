// Where the notes of a document stand, as its document type says: at the
// foot of the page in a plain document, at the end of the text in one of
// poems, and at the foot again, in the Typst the document is exported as;
// the same in a file brought in, whose notes follow the type as the notes
// written here do.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1440, height: 900 });

const FOOT = /#footnote\[/;

// A text with two notes, as another program saves it.
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
writeFileSync(
  join(desk, 'wanderer.md'),
  '# The wanderer\n\nHe saw the cities of many men.[^1] And he suffered much at sea.[^2]\n\n[^1]: And learned their minds.\n\n[^2]: As Nagy says elsewhere.\n',
);
execFileSync('pandoc', ['wanderer.md', '-o', 'wanderer.odt'], { cwd: desk });

try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Odyssey');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await sleep(400);
  const body = '.text-view .section .body';
  await app.click(body);
  await app.waitFor(`${body} .prose[contenteditable="true"]`);
  await sleep(200);
  await app.keys('Tell me, Muse, of the man of many ways.');
  await app.keys(['Control', 'Alt', 'f']);
  await app.waitFor('.note-panel .prose');
  await app.keys('Polytropos.');
  await app.press('Escape');
  await app.waitGone('.note-panel');
  await sleep(300);

  let typst = await app.typst();
  check('in a plain document the note stands at the foot of the page', FOOT.test(typst));
  await app.chooseWhat('Poems');
  typst = await app.typst();
  check('in one of poems it stands at the end of the text, and is no footnote', typst.includes('Polytropos') && !FOOT.test(typst), typst.slice(-600));
  await app.chooseWhat('Plain document');
  typst = await app.typst();
  check('a plain document again, it is a footnote again', FOOT.test(typst), typst.slice(-600));

  // ---- a file brought in ----
  const at = await app.exec(
    `const r = document.querySelector('.project .work .panes').getBoundingClientRect();
     return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`,
  );
  await app.execAsync(
    `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
     const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
     await emit('tauri://drag-enter', { paths: arguments[0], position });
     await emit('tauri://drag-over', { position });
     await emit('tauri://drag-drop', { paths: arguments[0], position });`,
    [join(desk, 'wanderer.odt')],
    at.x,
    at.y,
  );
  await app.waitFor('dialog [data-fact="words"]', 20000);
  await sleep(300);
  await app.screenshot('notes-placed-1-bring-in');
  await app.clickText('dialog footer button', 'Bring it in');
  await app.waitGone('dialog[open]', 15000);
  await sleep(600);
  const trees = await app.mapNames();
  const brought = trees.find((n) => n !== 'Odyssey') ?? trees[trees.length - 1];
  await app.openMap(brought);
  await sleep(800);
  await app.screenshot('notes-placed-2-brought');
  const shownNotes = await app.exec(
    `return Array.from(document.querySelectorAll('.text-view .footnote')).map((n) => (n.dataset.place || '') + ':' + n.textContent)`,
  );
  console.log('notes in the text:', JSON.stringify(shownNotes));
  typst = await app.typst();
  check('the notes brought in stand at the foot of the page', FOOT.test(typst), typst.slice(-900));
  await app.chooseWhat('Poems');
  typst = await app.typst();
  check('and follow the type to the end of the text', typst.includes('learned their minds') && !FOOT.test(typst), typst.slice(-900));

  console.log(`\n${checks.filter((c) => c.ok).length} of ${checks.length} passed`);
  const errors = await app.pageErrors();
  if (errors.length) console.log('page errors:', errors);
} finally {
  await app.close();
}
process.exit(checks.every((c) => c.ok) ? 0 : 1);
