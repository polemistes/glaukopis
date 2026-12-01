// Import notes… on the notebook's page (docs/plans/the-notebook.md, stage 5): a folder written
// by the script, Owls, with three Markdown files (Athena.md with lines before its text giving
// its title, its tags and the page it was clipped from; Glaux.md with [[Night]] and #little-owl
// in its text; Night.md with a picture beside it, night.png, a small PNG made by the script) is
// handed to the window through the page's hook, as the system's dialog would hand it; the window
// shows what was found before anything is made (Markdown or Obsidian, Owls, three notes, one
// picture or file) and the notebook is still empty; Import makes a box named Owls, and a message
// says so, with Show, which brings the box into view with nothing placed on its surface. What the
// document holds is read by the page's test hook (`__glaukopisNotebook.read`): Athena and Glaux,
// each of text alone, are text snippets named as their notes, and Night, of text and a picture, a
// stack named Night of its text, its picture and its list to tick, in that order; each came by
// import, from the program the folder was told to be; the snippet clipped from a page has that page
// as its source and keeps how its words first read, and no word is marked as taken; the picture is
// an image snippet with its size in pixels; the list to tick comes as points to tick, ticked as
// they were; Glaux is linked to what Night became; the tags stand in the column; Undo takes the
// box and all of it away; a file named as a section of OneNote that is none is said to be
// unreadable as one; and, where a real section of OneNote is named by GLAUKOPIS_E2E_ONENOTE (none
// comes with the code), its pages are imported into a box of their own (a program held by a page
// goes to Files, and is not started by two presses where it is still shown); no errors in the
// page. Screenshots into e2e/output/notebook-import-<n>-<what>.png.

import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** Waits, at most `ms`, until `probe` gives what `ok` takes; gives the last it gave. */
async function until(probe, ok, ms = 6000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(150);
    got = await probe();
  }
  return got;
}

/** A picture of rings, as PNG, as notebook-out.mjs draws one. */
function png(width, height) {
  const crcTable = new Int32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c;
  });
  const crc = (buffer) => {
    let c = -1;
    for (const b of buffer) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
  };
  const chunk = (type, data) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([length, body, sum]);
  };
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * 3 + 1);
    for (let x = 0; x < width; x++) {
      const d = Math.hypot(x - width / 2, y - height / 2);
      raw[row + 1 + x * 3] = (150 + 90 * Math.cos(d / 14)) & 0xff;
      raw[row + 2 + x * 3] = (110 + x / 5) & 0xff;
      raw[row + 3 + x * 3] = (90 + y / 3) & 0xff;
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---- the folder of notes, as another program leaves one ----
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-notebook-import-desk-'));
const folder = join(desk, 'Owls');
mkdirSync(folder);
const PAGE = 'https://owls.example/athena';
const CLIPPED = 'The owl was the bird of Athena.';
writeFileSync(
  join(folder, 'Athena.md'),
  ['---', "title: Athena's owl", 'tags:', '  - owls', '  - greek', `source: ${PAGE}`, '---', '', CLIPPED, ''].join('\n'),
);
writeFileSync(join(folder, 'Glaux.md'), 'Glaux is the little owl. See [[Night]].\n\n#little-owl\n');
writeFileSync(join(folder, 'Night.md'), 'An owl at night.\n\n![](night.png)\n\n- [ ] Feed the owl\n- [x] Clean the cage\n');
writeFileSync(join(folder, 'night.png'), png(160, 100));

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-notebook-import-'));

// ---- what the script reads of the page ----
const ROWS = '[data-notes] [role="option"]';
/** The titles of the rows of the list, as they stand. */
const titles = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('${ROWS} .title')).map((t) => t.textContent.trim())`);
/** The folders of Snippets in the list at the left (record 0159), in their order: name, count, and whether in view. */
const boxes = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('[data-projects-pane] [data-snippets-folders] [data-row-kind="folder"]')).map((r) => ({ id: r.dataset.boxRow, name: r.querySelector('.name').textContent.trim(), count: r.querySelector('.count')?.textContent.trim() ?? '', on: r.hasAttribute('data-current') }))`,
  );
/** The tags in the filter, which is open. */
const tagRows = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('[data-tag-row]')).map((r) => r.dataset.tagRow)`);
/** The names of the snippets in the row of the surface, not placed. */
const stripNames = (app) =>
  app.exec(
    `return Array.from(document.querySelectorAll('[data-surface] [data-unplaced]')).map((i) => i.getAttribute('aria-label'))`,
  );
/**
 * What the snippet shown holds: its words, whether they are taken in, its
 * pictures drawn, and its sources as the list From under it says them,
 * opened where it is folded: of each what it says (`words`) and every line
 * by its name (`lines`).
 */
async function noteShown(app) {
  if (await app.exists('[data-from-fold][aria-expanded="false"]')) {
    await app.click('[data-from-fold]');
    await sleep(200);
  }
  return app.exec(`
    const text = document.querySelector('[data-note-text] .ProseMirror');
    const images = text ? Array.from(text.querySelectorAll('img')) : [];
    return {
      words: text?.textContent ?? '',
      taken: !!text?.querySelector('span.taken[data-passage]'),
      pictures: images.length,
      drawn: images.filter((i) => i.complete && i.naturalWidth > 0).length,
      ticks: text ? Array.from(text.querySelectorAll('p[data-kind="todo"]')).map((p) => p.hasAttribute('data-done')) : [],
      sources: Array.from(document.querySelectorAll('[data-snippet-from] [data-source]')).map((c) => {
        const lines = {};
        for (const dt of c.querySelectorAll('dt')) lines[dt.textContent.trim()] = dt.nextElementSibling?.textContent.trim() ?? '';
        return { words: c.textContent.replace(/\\s+/g, ' ').trim(), lines };
      }),
    };`);
}
/** What the document of Snippets holds, as the page reads it (its test hook). */
const held = (app) => app.exec(`return window.__glaukopisNotebook?.read() ?? null`);
/** Opens a snippet by its id, through the place, and waits for its text. */
async function openSnippet(app, id) {
  await app.go(`#/notebook?note=${id}`);
  await app.waitFor('[data-note-text] .ProseMirror', 5000);
  await sleep(400);
}
/** Chooses the snippet whose row says these words. */
async function chooseNote(app, words) {
  await app.clickText(ROWS, words);
  await app.waitUntil(
    `return Array.from(document.querySelectorAll('${ROWS}[aria-selected="true"] .title')).some((t) => t.textContent.includes(${JSON.stringify(words)}))`,
    3000,
    `the note ${words} chosen`,
  );
  await app.waitFor('[data-note-text] .ProseMirror', 5000);
  await sleep(400);
}
/** The message that the snippets were imported: its words and the label of its button. */
const told = (app) =>
  until(
    () =>
      app.exec(
        `const t = Array.from(document.querySelectorAll('.toast')).find((t) => /imported into/.test(t.querySelector('.message')?.textContent ?? ''));
         return t ? { message: t.querySelector('.message').textContent.trim(), detail: t.querySelector('.detail')?.textContent.trim() ?? '', action: t.querySelector('.action')?.textContent.trim() ?? '' } : null;`,
      ),
    (m) => !!m,
    15000,
  );

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.go('#/notebook');
  await app.waitFor('[data-notebook]', 10000);
  await app.waitFor('[data-notebook-empty]', 10000);
  check('the empty notebook offers Import notes…', !!(await app.findByText('[data-notebook-empty] button', 'Import notes…').catch(() => null)));

  // ---- the folder handed to the window, as the system's dialog would ----
  await app.exec(`window.__glaukopisNotebook.importNotes(arguments[0]); return null;`, folder);
  await app.waitFor('dialog[open] [data-import-notes]', 5000);
  check('the window asks for a folder or a file', (await app.exists('[data-import-folder]')) && (await app.exists('[data-import-file]')));
  await app.waitFor('[data-import-found]', 15000);
  const found = await app.exec(
    `const f = document.querySelector('[data-import-found]');
     return { kind: f.dataset.kind, notes: f.dataset.notes, words: f.textContent.replace(/\\s+/g, ' ').trim() };`,
  );
  check('what was found is Markdown, or Obsidian', ['markdown', 'obsidian'].includes(found.kind), found.kind);
  check('named after the folder, with three notes', found.notes === '3' && /Owls/.test(found.words) && /3 notes/.test(found.words), found.words);
  check('and the picture beside them', /one picture or file|1 picture/.test(found.words), found.words);
  check('nothing is made before Import', (await app.exists('[data-notebook-empty]')) && (await boxes(app)).length === 1);
  // The window rises into place: the picture is taken when it stands.
  await sleep(600);
  await app.screenshot('notebook-import-1-found');

  // ---- Import ----
  await app.click('[data-import-do]');
  await app.waitGone('[data-import-notes]', 20000);
  const message = await told(app);
  check(
    'a message says three notes were imported into Owls, with Show',
    !!message && /3 snippets imported into/.test(message.message) && /Owls/.test(message.message) && message.action === 'Show',
    JSON.stringify(message),
  );
  check('nothing is said to have been left unread', !!message && !message.detail, message?.detail);
  const owls = (await until(() => boxes(app), (b) => b.some((x) => x.name === 'Owls'))).find((b) => b.name === 'Owls');
  const read = await until(() => held(app), (r) => !!r?.stacks.length);
  const inOwls = (read?.snippets ?? []).filter((x) => x.box === owls?.id);
  const athenaHeld = inOwls.find((x) => x.name === "Athena's owl");
  const glauxHeld = inOwls.find((x) => x.name === 'Glaux');
  const nightStack = (read?.stacks ?? []).find((x) => x.name === 'Night');
  const nightParts = (nightStack?.snippets ?? []).map((id) => inOwls.find((x) => x.id === id));
  check(
    'a box named Owls holds Athena and Glaux as text snippets, and Night as a stack',
    !!owls && athenaHeld?.kind === 'text' && glauxHeld?.kind === 'text' && nightStack?.box === owls.id && athenaHeld.in === null,
    JSON.stringify({ boxes: await boxes(app), read }),
  );
  check(
    'Night is a stack of its text, its picture and its list to tick, in that order',
    JSON.stringify(nightParts.map((x) => x?.kind)) === '["text","image","text"]',
    JSON.stringify(nightParts),
  );
  check(
    'the picture is an image snippet with its size in pixels',
    nightParts[1]?.about?.pixels?.width === 160 && nightParts[1]?.about?.pixels?.height === 100,
    JSON.stringify(nightParts[1]),
  );
  check(
    'each came by import, from the program the folder was told to be',
    [athenaHeld, glauxHeld, ...nightParts].every((x) => x?.about?.way === 'import' && ['Markdown', 'Obsidian'].includes(x.about.program)),
    JSON.stringify([athenaHeld?.about, glauxHeld?.about]),
  );
  check(
    'the snippet clipped from a page keeps how its words first read, with the page as its source',
    athenaHeld?.first?.includes(CLIPPED) && athenaHeld.sources.length === 1 && !glauxHeld?.first && glauxHeld?.sources.length === 0,
    JSON.stringify([athenaHeld?.first, athenaHeld?.sources, glauxHeld?.sources]),
  );
  check('Glaux is linked to what Night became', read?.links === 1, String(read?.links));
  await app.screenshot('notebook-import-2-imported');

  // ---- Show: the box in view, the snippets not placed on its surface ----
  const show = await app.exec(
    `const t = Array.from(document.querySelectorAll('.toast')).find((t) => /imported into/.test(t.querySelector('.message')?.textContent ?? ''));
     return t?.querySelector('.action') ?? null;`,
  );
  await app.click(show);
  await sleep(500);
  const inView = (await boxes(app)).find((b) => b.on);
  check('Show brings the box into view', inView?.name === 'Owls', JSON.stringify(inView));
  if ((await app.exec(`return document.querySelector('[data-notebook]')?.dataset.shownAs`)) === 'surface') {
    const strip = await until(() => stripNames(app), (s) => s.length >= 2);
    check('nothing is placed on its surface', strip.length >= 2 && !(await app.exists('[data-surface] [data-card]:not([data-row]):not(.in-column), [data-surface] [data-column][data-depth="0"]:not([data-row])')), strip.join(' | '));
    await app.screenshot('notebook-import-3-surface');
    await app.click('[data-shown-as-choice] [role="radio"][aria-label="List"]');
    await sleep(400);
  } else check('the box is shown as its list', true);
  const rows = await until(() => titles(app), (r) => r.some((x) => x.includes("Athena's owl")) && r.includes('Glaux'));
  check('the list of the box has Athena and Glaux', rows.some((r) => r.includes("Athena's owl")) && rows.includes('Glaux'), rows.join(' | '));
  // Of the snippets: a stack, Night here, is no snippet and is neither looked at nor not.
  const dotted = await app.exec(`return document.querySelectorAll('${ROWS}[data-unseen]').length`);
  const snippetRows = await app.exec(`return document.querySelectorAll('${ROWS}[data-note]').length`);
  check('none of them has been looked at', dotted >= 2 && dotted === snippetRows, `${dotted} of ${snippetRows}`);

  // ---- the snippet clipped from a page ----
  await chooseNote(app, "Athena's owl");
  const athena = await noteShown(app);
  check('the note clipped from a page holds its words', athena.words.includes(CLIPPED), athena.words);
  check('no word of it is marked as taken in', !athena.taken);
  check(
    'whose source is the page',
    athena.sources.length === 1 && athena.sources[0].lines.Address === PAGE,
    JSON.stringify(athena.sources),
  );
  const tagsOf = await app.exec(
    `return Array.from(document.querySelectorAll('[data-note-editor] [data-note-tags] [data-tag]')).map((c) => c.dataset.tag)`,
  );
  check('with its tags', tagsOf.includes('owls') && tagsOf.includes('greek'), tagsOf.join(' | '));
  await app.screenshot('notebook-import-4-clipped');

  // ---- the stack of the note with the picture ----
  await openSnippet(app, nightParts[2]?.id ?? '');
  const night = await noteShown(app);
  check('its list to tick comes as points to tick, ticked as they were', JSON.stringify(night.ticks) === '[false,true]', JSON.stringify(night.ticks));
  check('and it is the writer’s own: nothing taken in, no picture in its text', !night.taken && night.pictures === 0);
  await openSnippet(app, nightParts[0]?.id ?? '').catch(() => {});
  await app.screenshot('notebook-import-5-picture');
  await app.go('#/notebook');
  await sleep(400);
  if (await app.exists(`[data-box-row="${owls?.id}"]`)) await app.click(`[data-box-row="${owls?.id}"]`);
  await sleep(300);

  // ---- the snippet that links ----
  await chooseNote(app, 'Glaux');
  const glaux = await noteShown(app);
  check('the note that links holds its words', glaux.words.includes('Glaux is the little owl'), glaux.words);
  check('its own words, with no source', !glaux.taken && glaux.sources.every((s) => !/owls\.example/.test(s.words)), JSON.stringify(glaux.sources));

  await app.screenshot('notebook-import-6-linked');

  // ---- the tags in the filter ----
  await app.click('[data-notebook-filter]');
  await app.waitFor('[data-tag-filter]', 3000).catch(() => {});
  const tags = await tagRows(app);
  check('the tags stand in the filter', ['owls', 'greek', 'little-owl'].every((t) => tags.includes(t)), tags.join(' | '));
  await app.press('Escape');
  await app.waitGone('[data-notebook-filters]', 3000).catch(() => {});

  // ---- Undo: the row of Snippets in the list has the focus, and its Ctrl+Z is Snippets' ----
  await app.click('[data-projects-pane] [data-snippets-row]');
  await sleep(300);
  await app.keys(['Control', 'z']);
  await sleep(600);
  const after = await boxes(app);
  check('Undo takes the box away', !after.some((b) => b.name === 'Owls'), JSON.stringify(after));
  check('and its notes: the notebook is empty again', await app.exists('[data-notebook-empty]'));
  await app.screenshot('notebook-import-7-undone');

  // ---- what is named as a section of OneNote and is none: said in the window, nothing to import ----
  const broken = join(desk, 'Broken.one');
  writeFileSync(broken, Buffer.from([0xe4, 0x52, 0x5c, 0x7b, 0x8c, 0xd8, 0xa7, 0x4d]));
  await app.exec(`window.__glaukopisNotebook.importNotes(arguments[0]); return null;`, broken);
  await app.waitFor('dialog[open] [data-import-error]', 30000);
  const refused = await app.exec(
    `return {
       said: document.querySelector('[data-import-error]')?.textContent.replace(/\\s+/g, ' ').trim() ?? '',
       found: !!document.querySelector('[data-import-found]'),
       disabled: document.querySelector('[data-import-do]')?.disabled ?? null,
     };`,
  );
  check(
    'a file that is no section of OneNote is said to be unreadable as one, with nothing to import',
    /Broken\.one/.test(refused.said) && /OneNote/.test(refused.said) && !refused.found && refused.disabled === true,
    JSON.stringify(refused),
  );
  await sleep(600);
  await app.screenshot('notebook-import-8-no-onenote');
  await app.clickText('dialog[open] footer button', 'Cancel');
  await app.waitGone('[data-import-notes]', 5000);

  // ---- a section of OneNote's own, where one is at hand (GLAUKOPIS_E2E_ONENOTE): none comes with the code ----
  const section = process.env.GLAUKOPIS_E2E_ONENOTE;
  if (section) {
    await app.exec(`window.__glaukopisNotebook.importNotes(arguments[0]); return null;`, section);
    await app.waitFor('dialog[open] [data-import-found]', 60000);
    const one = await app.exec(
      `const f = document.querySelector('[data-import-found]');
       return { kind: f.dataset.kind, notes: Number(f.dataset.notes), words: f.textContent.replace(/\\s+/g, ' ').trim() };`,
    );
    check('a section of OneNote is told to be one, with its pages counted', one.kind === 'onenote' && one.notes > 0, JSON.stringify(one));
    await sleep(600);
    await app.screenshot('notebook-import-9-onenote');
    await app.click('[data-import-do]');
    await app.waitGone('[data-import-notes]', 60000);
    const said = await told(app);
    check('its pages are imported as notes, with nothing left unread', !!said && /imported into/.test(said.message) && !said.detail, JSON.stringify(said));
    const made = (await until(() => boxes(app), (b) => b.some((x) => x.count === String(one.notes) && x.id !== 'first'))).filter((b) => b.id !== 'first');
    check('into a box of their own', made.length === 1 && made[0].count === String(one.notes), JSON.stringify(made));
    await app.click(`[data-box-row="${made[0]?.id}"]`);
    await sleep(400);
    if ((await app.exec(`return document.querySelector('[data-notebook]')?.dataset.shownAs`)) === 'surface') {
      await app.click('[data-shown-as-choice] [role="radio"][aria-label="List"]');
      await sleep(400);
    }
    await app.click(ROWS);
    await app.waitFor('[data-note-text] .ProseMirror', 5000);
    await sleep(500);
    const page = await app.exec(
      `const text = document.querySelector('[data-note-text] .ProseMirror');
       return {
         name: document.querySelector('${ROWS}[aria-selected="true"] .title')?.textContent.trim() ?? '',
         words: (text?.textContent ?? '').trim().length,
         files: Array.from(text?.querySelectorAll('.held-file') ?? []).map((f) => f.textContent.trim()),
       };`,
    );
    check('a page is a note with its name and what it holds', page.name.length > 0 && (page.words > 0 || page.files.length > 0), JSON.stringify(page));
    await app.screenshot('notebook-import-10-onenote-note');
    // A file of the page that is a program or a script is kept in the snippet, and two presses do not start it.
    const program = page.files.find((name) => /\.(bat|cmd|exe|vbs|vbe|js|wsf|hta|ps1|lnk)\b/i.test(name));
    if (program) {
      const held = await app.exec(
        // The file's own chip, not the line it stands in.
        `return Array.from(document.querySelectorAll('[data-note-text] .held-file .held')).find((f) => f.textContent.includes(arguments[0])) ?? null;`,
        program,
      );
      await app.doubleClick(held);
      const refusal = await until(
        () =>
          app.exec(
            `const t = Array.from(document.querySelectorAll('.toast')).find((t) => /could not be opened/.test(t.querySelector('.message')?.textContent ?? ''));
             return t ? (t.querySelector('.detail')?.textContent.trim() ?? '') : null;`,
          ),
        (d) => d !== null,
        8000,
      );
      check('a program held by the note is not started by two presses, and that is said', !!refusal && /program or a script/.test(refusal), String(refusal));
      // The message rises into place: the picture is taken when it stands.
      await sleep(700);
      await app.screenshot('notebook-import-11-not-started');
    }
  } else console.log('      (no section of OneNote is named by GLAUKOPIS_E2E_ONENOTE: its import is not tried)');

  // The refusal to start a program is said in the page's log too: it is what was to happen.
  const errors = (await app.pageErrors()).filter((e) => !/is a program or a script/.test(e));
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.log('FAIL  the run stopped:', error?.message ?? error);
  checks.push({ name: 'the run ran to the end', ok: false });
  await app.screenshot('notebook-import-stopped').catch(() => {});
  console.log('page errors:', JSON.stringify(await app.pageErrors().catch(() => [])).slice(0, 2000));
} finally {
  await app.close().catch(() => {});
  rmSync(desk, { recursive: true, force: true });
  if (!process.env.GLAUKOPIS_E2E_KEEP) {
    rmSync(dataDir, { recursive: true, force: true });
    rmSync(`${dataDir}-config`, { recursive: true, force: true });
  }
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
