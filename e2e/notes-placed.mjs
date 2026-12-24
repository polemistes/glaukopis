// Where the notes of a document stand: at the foot of the page in a plain
// document; at the end of the text, under a word of their own, where that is
// said of all notes on the pages, by the three dots at one of them; and at
// the foot again, as the type has it, when that is let go of. The same in a
// file brought in, whose notes stand as the notes written here do. They are
// read in the file the document is exported as.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { click, drawn, remade, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1440, height: 900 });

/**
 * Where a note stands on the pages, by a word of it and one of the text that
 * calls it: "foot" where it is at the foot of that page, in smaller letters;
 * "end" where it comes after the text, under the word Notes; and how far
 * under the text it begins, in points.
 */
async function placeOf(note, text) {
  const pages = await app.piecesOnPages();
  const at = (words) => {
    const page = pages.findIndex((p) => p.pieces.some((piece) => piece.words.includes(words)));
    return page < 0 ? null : { page, ...pages[page].pieces.find((piece) => piece.words.includes(words)) };
  };
  const [noted, calls, title] = [at(note), at(text), at('Notes')];
  if (!noted || !calls) return { where: null, under: 0 };
  const under = Math.round(noted.top - calls.bottom);
  const foot = pages[noted.page].height - noted.bottom < 200;
  if (title && title.page === noted.page && title.top < noted.top) return { where: foot ? 'neither' : 'end', under };
  return { where: noted.page === calls.page && foot && noted.size < calls.size ? 'foot' : 'neither', under };
}

/** Says of all notes where they stand, on the pages, at one of them found by a word of it; or lets go of what was said. */
async function sayWhere(note, at) {
  const was = await app.viewShown();
  await app.view('pages');
  await drawn(app);
  await click(app, await wordAt(app, note));
  if (!(await app.exists('[data-everything]'))) await app.click('[data-taken-bar] [data-everything-open]');
  await app.waitFor('[data-everything] [data-group-head="notes"]', 5000);
  await sleep(400);
  if (!(await app.exec(`return document.querySelector('[data-everything] [data-group-head="notes"]').ariaExpanded === 'true'`)))
    await app.click('[data-everything] [data-group-head="notes"]');
  await app.waitFor('[data-everything] [data-setting="notesAt"] select', 3000);
  await remade(app, () =>
    at
      ? app.exec(
          `const f = document.querySelector('[data-everything] [data-setting="notesAt"] select');
           f.value = arguments[0];
           f.dispatchEvent(new Event('input', { bubbles: true }));
           f.dispatchEvent(new Event('change', { bubbles: true }));`,
          at,
        )
      : app.click('[data-everything] [data-setting="notesAt"] [data-let-go]'),
  );
  await app.screenshot(`notes-placed-${at ?? 'as-the-type'}-${note.slice(0, 5).toLowerCase()}`);
  await app.view(was);
  await sleep(300);
}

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

  let stands = await placeOf('Polytropos', 'Tell me, Muse');
  check('in a plain document the note stands at the foot of the page', stands.where === 'foot', JSON.stringify(stands));
  await sayWhere('Polytropos', 'end');
  stands = await placeOf('Polytropos', 'Tell me, Muse');
  check('said so on the pages, it stands at the end of the text, under a word for the notes', stands.where === 'end', JSON.stringify(stands));
  await sayWhere('Polytropos', null);
  stands = await placeOf('Polytropos', 'Tell me, Muse');
  check('let go of, it is a footnote again', stands.where === 'foot', JSON.stringify(stands));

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
  await app.clickText('dialog footer button', 'Import');
  await app.waitGone('dialog[open]', 15000);
  await sleep(600);
  const trees = await app.mapNames();
  const brought = trees.find((n) => n !== 'Odyssey') ?? trees[trees.length - 1];
  await app.openMap(brought);
  // Its pages are to be its own, and not those of the document it is brought into.
  await app.typesetHere();
  await sleep(800);
  await app.screenshot('notes-placed-2-brought');
  const shownNotes = await app.exec(
    `return Array.from(document.querySelectorAll('.text-view .footnote')).map((n) => (n.dataset.place || '') + ':' + n.textContent)`,
  );
  console.log('notes in the text:', JSON.stringify(shownNotes));
  const both = async () => [await placeOf('learned their minds', 'He saw the cities'), await placeOf('As Nagy says', 'He saw the cities')];
  stands = await both();
  check('the notes brought in stand at the foot of the page', stands.every((one) => one.where === 'foot'), JSON.stringify(stands));
  await sayWhere('learned', 'end');
  stands = await both();
  check('and at the end of the text where that is said of them', stands.every((one) => one.where === 'end') && stands[0].under < stands[1].under, JSON.stringify(stands));

  console.log(`\n${checks.filter((c) => c.ok).length} of ${checks.length} passed`);
  const errors = await app.pageErrors();
  if (errors.length) console.log('page errors:', errors);
} finally {
  await app.close();
}
process.exit(checks.every((c) => c.ok) ? 0 : 1);
