// The look of a document, in one place (ADR 0042). The Look button in the
// head of the typesetting pane opens Look as a column beside the pages
// (record 0064): what the document is, with a plain button that opens it in
// Document properties, and the line of the document's changes stand at its top. A setting is found by its
// words; the font changed there is the document's change, said under its
// row and in the line at the top, and is in the Typst of the preview; Reset
// on the row takes it away. The foot of the kind menu opens Look at the
// kind the cursor is in; a change there is saved as a document type of the
// writer's own, which the document then has with no changes. A change
// made on the document is said in an element under it as made there. The
// document settings send to Look, and the palette changes the font. A level
// of heading is given a font and a colour of its own in the one form
// (record 0150), and the preview sets it so.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1440, height: 900 });

/** The Typst of the preview, as last made; nothing before it is. */
function typst() {
  const found = execFileSync('find', [app.dataDir, '-name', 'document.typ'], { encoding: 'utf8' }).trim().split('\n')[0];
  return found ? readFileSync(found, 'utf8') : '';
}
/** Waits until the Typst of the preview holds what is asked, or not. */
async function typstHas(pattern, yes = true, ms = 20000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if (pattern.test(typst()) === yes) return true;
    await sleep(300);
  }
  return false;
}
/** The line under a row of the look that says where its value comes from; nothing where none. */
const fromOf = (label) =>
  app.exec(
    `const row = ${app.lookRow(label)};
     const next = row?.nextElementSibling;
     return next?.classList.contains('from') ? next.textContent.replace(/\\s+/g, ' ').trim() : null;`,
  );

try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Odyssey');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.click('.diagram .node.root');
  await app.keys(['Alt', 'Shift', 'Enter']);
  await app.waitFor('.diagram .node.renaming .prose', 3000);
  await sleep(120);
  await app.keys('Book one');
  await app.press('Enter');
  await app.waitGone('.diagram .node.renaming', 3000);
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await sleep(400);
  const book = `.text-view .section[data-section="${await app.exec(
    `return Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading')?.textContent.includes('Book one')).dataset.section`,
  )}"] .body`;
  await app.click(book);
  await app.waitFor(`${book} .prose[contenteditable="true"]`);
  await sleep(200);
  await app.keys('Tell me, Muse, of the man of many ways.');
  await app.press('Enter');
  await app.keys('Many cities of men he saw, and learned their minds.');
  await app.keys(['Control', "'"]);
  await sleep(300);
  check(
    'the second paragraph is a quotation',
    (await app.exec(`return Array.from(document.querySelectorAll(arguments[0] + ' .prose > p')).map((p) => p.getAttribute('data-kind') ?? 'text').join(' ')`, book)) === 'text quote',
  );

  // --- Look, from its button in the head of the typesetting pane, in the order of the page ---
  await app.keys(['Control', 't']);
  await app.waitFor('.preview .page', 30000);
  await sleep(800);
  await app.click('.preview header [data-look]');
  await app.waitFor('.side .look .chips', 15000);
  await sleep(500);
  let top = await app.lookTop();
  check(
    'Look opens from its button in the head of the typesetting pane, with what the document is at its top, no changes, and Save as document type…',
    top.what === 'Plain document' && top.line === '' && top.changes === 0 &&
      (await app.exists('.side .look .whole [data-save-as]')) &&
      !(await app.exists('.side .look .whole [data-save-to]')) &&
      !(await app.exists('.side .look .whole [data-reset]')),
    JSON.stringify(top),
  );
  check(
    'it is a column of the typesetting pane, beside the pages, and its button is lit',
    (await app.exists('.side.typesetting .look-column .look')) &&
      (await app.exists('.side.typesetting .pages-part .preview')) &&
      (await app.attr('.preview header [data-look]', 'aria-pressed')) === 'true',
  );
  await app.documentPane('references');
  const tabs = await app.exec(`return Array.from(document.querySelectorAll('[data-document-pane] .side-tabs [data-kind]')).map((b) => b.dataset.kind)`);
  check(
    'the document pane beside it has no tab of Look: its tabs are the references, the images, the notes, the comments, the loose citations, the history and the changes',
    JSON.stringify(tabs) === JSON.stringify(['references', 'images', 'notes', 'comments', 'found', 'history', 'changes']),
    tabs.join(' '),
  );
  await app.keys(['Control', 'Shift', 'r']);
  await app.waitGone('[data-document-pane]', 3000).catch(() => {});
  check(
    'what the document is has a plain button, Document type…, that does not look like a choice to drop down',
    (await app.text('.side .look .whole [data-document-type]')).trim() === 'Document type…' &&
      !(await app.exists('.side .look .whole [data-document-type] svg')) &&
      !(await app.exists('.side .look .whole .what')),
  );
  await app.click('.side .look .whole [data-document-type]');
  await app.waitForText('dialog[open] h2', 'Document properties', 5000);
  await app.waitFor('dialog[open] .chooser .template.chosen', 5000).catch(() => {});
  check(
    'which opens Document properties at the Document type tab, the type in use marked',
    (await app.text('dialog[open] .window nav button.current')).trim() === 'Document type' &&
      (await app.text('dialog[open] .chooser .template.chosen .name')).trim() === 'Plain document',
  );
  await app.closeChooser();
  await app.keys(['Control', 'Shift', 'a']);
  await app.waitGone('.side .look', 3000).catch(() => {});
  check(
    'Ctrl+Shift+A closes the Look column and leaves the pages',
    !(await app.exists('.side .look')) && (await app.exists('.side.typesetting .preview')),
  );
  await app.openLook();
  const order = await app.exec(
    `const through = document.querySelector('.side .look .through');
     return Array.from(through.children).map((e) => e.dataset.part ?? (e.matches('.whole') ? 'whole' : e.matches('.search') ? 'search' : e.matches('.first') ? 'first' : e.matches('.chips') ? 'chips' : e.tagName.toLowerCase()));`,
  );
  check(
    'then the search, the first rows, the chips, and the parts from the page inwards that a document of plain words has, with the parts and the document type last, and Show everything at the foot',
    JSON.stringify(order.filter((o) => o !== 'p')) ===
      JSON.stringify(['whole', 'search', 'first', 'chips', 'page', 'type', 'paragraphs', 'headings', 'contents', 'document-type', 'label']),
    order.join(' '),
  );
  const first = await app.exec(
    `return Array.from(document.querySelectorAll('.side .look .first .row .what')).map((w) => w.firstChild.textContent.trim())`,
  );
  check(
    'the first rows are the font, its size, the line spacing, the page, its numbers and the numbers of headings, and no reference style in a document that cites nothing',
    JSON.stringify(first) ===
      JSON.stringify(['Font', 'Type size', 'Line spacing', 'Page size', 'Pages are numbered', 'Headings are numbered']),
    first.join(' | '),
  );
  await app.lookEverything(true);
  check(
    'the reference style is a row of Look under the notes, the plain document’s, and Look as in… stands under Document type, choosing nothing',
    (await app.lookChosen('Reference style')) === 'chicago-notes-bibliography' &&
      (await app.lookChosen('Look as in…')) === '' &&
      (await app.exists('.side .look .part[data-part="notes"] [data-style-row]')) &&
      (await app.exists('.side .look .part[data-part="document-type"] select[data-look-as]')),
    await app.lookChosen('Reference style'),
  );
  await app.screenshot('look-1-panel');
  await app.lookEverything(false);

  // --- A setting found by its words, changed, and said so ---
  await app.type('.side .look .search input', 'font');
  await sleep(300);
  const found = await app.exec(
    `return Array.from(document.querySelectorAll('.side .look .finds .row .what')).map((w) => w.firstChild.textContent.trim())`,
  );
  // Every thing printed has a font of its own in the one form (record 0150): the search finds them all, and nothing else.
  check('the search finds the font by its words', found.length > 1 && found.every((w) => w === 'Font'), found.join(' | '));
  await app.lookChoose('Font', 'Gentium Plus');
  await sleep(800);
  check('the font changed says it is changed here', /^Changed here · Reset$/.test((await fromOf('Font')) ?? ''), await fromOf('Font'));
  top = await app.lookTop();
  check(
    'and the line at the top counts the change, with Reset',
    top.line === '1 change here' && top.changes === 1 && (await app.exists('.side .look .whole [data-reset]')),
    top.line,
  );
  check('the preview is made in that font', await typstHas(/Gentium Plus/));
  await app.screenshot('look-2-from');
  await app.exec(
    `const row = ${app.lookRow('Font')};
     row.nextElementSibling.querySelector('button.again').click();`,
  );
  await sleep(800);
  top = await app.lookTop();
  check(
    'Reset on the row leaves no change, and the font is the type’s',
    top.changes === 0 && (await fromOf('Font')) === null && (await typstHas(/Gentium Plus/, false)),
    top.line,
  );

  // --- The foot of the kind menu opens Look at the kind ---
  await app.click(await app.exec(`return document.querySelectorAll(arguments[0] + ' .prose > p')[1]`, book));
  await sleep(300);
  await app.click('.pane-bar [data-paragraph-kind]');
  await app.clickText('[role="menuitem"]', 'How “Quotation” looks…');
  await sleep(800);
  const quote = await app.exec(
    `const d = document.querySelector('.side .look details[data-kind="quote"]');
     const f = document.querySelector('.side .look .through');
     return { open: !!d?.open, part: d?.closest('.part')?.dataset.part,
              chip: document.querySelector('.side .look .chips button.current')?.dataset.section,
              near: d ? Math.round(d.getBoundingClientRect().top - f.getBoundingClientRect().top) : null };`,
  );
  check(
    'the foot of the kind menu opens Look at the look of the kind, under the paragraphs, brought into view',
    quote.open && quote.part === 'paragraphs' && quote.chip === 'paragraphs' && quote.near !== null && quote.near < 120,
    JSON.stringify(quote),
  );
  check(
    'the kinds this document uses come first',
    (await app.exec(`return Array.from(document.querySelectorAll('.side .look .part details[data-kind]')).slice(0, 2).map((d) => d.dataset.kind).sort().join(' ')`)) === 'quote text',
  );
  await app.exec(
    `const d = document.querySelector('.side .look details[data-kind="quote"]');
     const row = Array.from(d.querySelectorAll('.row')).find((r) => r.querySelector('.what').firstChild.textContent.trim() === 'Italic');
     const s = row.querySelector('select');
     s.value = 'yes';
     s.dispatchEvent(new Event('change', { bubbles: true }));`,
  );
  await sleep(800);
  check(
    'a change of a kind is said in its look',
    await app.exec(`return document.querySelector('.side .look details[data-kind="quote"]').hasAttribute('data-changed') && /Changed here/.test(document.querySelector('.side .look details[data-kind="quote"] .from')?.textContent ?? '')`),
  );
  top = await app.lookTop();
  check('and counted in the line at the top', top.changes === 1, top.line);
  check(
    'and the preview sets the quotation so',
    await typstHas(/#show quote\.where\(block: true\): it => \{\s*set text\([^)]*style: "italic"/),
  );
  // A kind's box stays open as it is changed, until it is closed: the
  // quotation, opened from the menu; text, which the document uses, and an
  // epigraph, which it does not, opened by their lines.
  const stillOpen = async (kind, row, value) => {
    const box = `.side .look .part details[data-kind="${kind}"]`;
    if (!(await app.exec(`return !!document.querySelector(arguments[0])?.open`, box))) {
      await app.exec(`document.querySelector(arguments[0] + ' > summary').scrollIntoView({ block: 'center' })`, box);
      await sleep(200);
      await app.click(`${box} > summary`);
      await sleep(300);
    }
    await app.exec(
      `const d = document.querySelector(arguments[0]);
       const r = Array.from(d.querySelectorAll('.row')).find((r) => r.querySelector('.what').firstChild.textContent.trim() === arguments[1]);
       const s = r.querySelector('select');
       s.value = arguments[2];
       s.dispatchEvent(new Event('change', { bubbles: true }));`,
      box,
      row,
      value,
    );
    // The kinds in use are gathered a second after a change, and the looks resolved anew.
    await sleep(1600);
    return app.exec(`return !!document.querySelector(arguments[0])?.open`, box);
  };
  check('the box of the quotation stays open as it is changed', await stillOpen('quote', 'Bold', 'yes'));
  check('the box of text, which the document uses, stays open as it is changed', await stillOpen('text', 'Bold', 'yes'));
  check('and again at a second change', await stillOpen('text', 'Bold', 'no'));
  check('the box of an epigraph, which the document does not use, stays open as it is changed', await stillOpen('epigraph', 'Bold', 'yes'));
  await app.click('.side .look .part details[data-kind="epigraph"] > summary');
  await sleep(300);
  await app.lookSection('Paragraphs');
  await sleep(300);
  check(
    'a box closed stays closed, the others open',
    await app.exec(
      `const open = (k) => document.querySelector('.side .look .part details[data-kind="' + k + '"]').open;
       return !open('epigraph') && open('text') && open('quote');`,
    ),
  );
  await sleep(1500);
  await app.screenshot('look-3-kinds');

  // --- Saved as a document type of one's own ---
  await app.click('.side .look .whole [data-save-as]');
  await app.waitFor('.side .look .whole input.type-name', 3000);
  check(
    'Save as document type… asks a name, first the type’s with “changed”',
    (await app.exec(`return document.querySelector('.side .look .whole input.type-name').value`)) === 'Plain document, changed',
  );
  await app.exec(
    `const i = document.querySelector('.side .look .whole input.type-name'); i.value = 'Mine'; i.dispatchEvent(new Event('input', { bubbles: true }));`,
  );
  await app.clickText('.side .look .whole .naming button', 'Save');
  await app.waitUntil(`return document.querySelector('.side .look .whole .type-line .name')?.textContent.trim() === 'Mine'`, 10000, 'the type saved').catch(() => {});
  await sleep(500);
  top = await app.lookTop();
  const mineType = join(app.dataDir, 'templates', 'mine.json');
  const keptType = existsSync(mineType) ? JSON.parse(readFileSync(mineType, 'utf8')) : null;
  check(
    'the changes are saved in a document type of one’s own, made from the plain document, its look what it has otherwise (record 0149)',
    keptType?.group === 'own' && keptType?.basedOn === 'plain' && keptType?.look?.kinds?.quote?.italic === true &&
      !('layout' in keptType) && !existsSync(join(app.dataDir, 'formats')),
    JSON.stringify({ look: keptType?.look }),
  );
  check('which the document has, with no changes of its own', top.what === 'Mine' && top.changes === 0, JSON.stringify(top));
  check('Look names it as what the document is', (await app.whatIs()) === 'Mine', await app.whatIs());
  // The type is known to be one's own once the list of types has been read again.
  await app.waitFor('.side .look .whole [data-save-to]', 5000).catch(() => {});
  check('a type of one’s own offers to take changes into itself', (await app.text('.side .look .whole [data-save-to]').catch(() => '')).trim() === 'Save to “Mine”');
  await app.screenshot('look-4-kept');

  // --- The header and the footer are places, and a chapter may begin on a right-hand page ---
  await app.lookSection('Page');
  // A plain page has no number (record 0181): the pages are numbered first, in the middle of the footer.
  check('a plain page is not numbered', !(await app.exists('.side .look [data-place="footer.center"] [data-item="page-number"]')));
  await app.lookWrite('Pages are numbered', true);
  await app.waitFor('.side .look [data-place="footer.center"] [data-item="page-number"]', 5000);
  await app.exec(
    `const s = document.querySelector('.side .look [data-place="footer.left"] select.add');
     s.value = 'title';
     s.dispatchEvent(new Event('change', { bubbles: true }));`,
  );
  await sleep(300);
  check(
    'the title added at the left of the footer stands there as an item, beside the page number in the middle',
    (await app.exists('.side .look [data-place="footer.left"] [data-item="title"]')) &&
      (await app.exists('.side .look [data-place="footer.center"] [data-item="page-number"]')),
  );
  check('and is in the footer of the preview', await typstHas(/footer: context \{[\s\S]*?align\(left, text\("/));
  await app.exec(`document.querySelector('.side .look [data-place="footer.left"]').scrollIntoView({ block: 'center' });`);
  await sleep(300);
  await app.screenshot('look-6-footer');
  await app.lookWrite('On the pages where a chapter or a part begins too', false);
  check('the footer kept off the openers and the blank pages', await typstHas(/if gk-blank\(at\)( or at == 1)? or gk-on\(<gk-opener>, at\) \{ none \}/));
  await app.lookSection('Headings');
  check('a level begins in the text, on a new page or on a right-hand page', (await app.lookChoose('Placement', 'right-page')) === true);
  check('and the level says so', (await app.exec(`return document.querySelector('.side .look details.level[data-level="1"] .said')?.textContent ?? ''`)).includes('on a right-hand page'));
  check(
    'the preview breaks to a right-hand page before a heading of that level, and marks the opener',
    await typstHas(/#pagebreak\(weak: true, to: "odd"\)\n#metadata\("opener"\) <gk-opener>/),
  );
  await app.lookChoose('Placement', 'text');
  // Numbered level by level: the chapters in roman.
  await app.lookWrite('Numbered', true);
  await sleep(300);
  check('each level, once the headings are numbered, says how first', (await app.lookChosen('Numbering')) === 'as-above');
  await app.lookChoose('Numbering', 'roman');
  check('a level numbered in roman is said so', (await app.exec(`return document.querySelector('.side .look details.level[data-level="1"] .said')?.textContent ?? ''`)).includes('numbered I, II, III'));
  check('and the preview numbers the chapters so', await typstHas(/#set heading\(numbering: \(\.\.nums\) => \{\n  let styles = \("I", "I", "I",\)/));
  await app.lookChoose('Numbering', 'as-above');
  // Counted on through the document (ADR 0078): a row of each level from the second.
  check(
    'the first level has no count, nothing above begins it anew',
    !(await app.exec(`return Array.from(document.querySelectorAll('.side .look details.level[data-level="1"] .row .what')).some((w) => w.firstChild?.textContent.trim() === 'Count')`)),
  );
  await app.exec(`document.querySelector('.side .look details.level[data-level="2"]').open = true;`);
  check('the second level is counted under the level above', (await app.lookChosen('Count')) === 'under');
  await app.lookChoose('Count', 'through');
  check('a level counted through says so', (await app.exec(`return document.querySelector('.side .look details.level[data-level="2"] .said')?.textContent ?? ''`)).includes('counted through the document'));
  check(
    'and the preview counts the chapters on through the parts',
    (await typstHas(/let through = \(false, true, false,\)/)) &&
      (await typstHas(/#let gk-through-2 = counter\("gk-through-2"\)\n#show heading\.where\(level: 1\): it => \{\n  it\n  context \{ let t = gk-through-2\.get\(\)\.first\(\); counter\(heading\)\.update/)),
  );
  await app.lookChoose('Count', 'under');
  // One form for how text looks (record 0150): the first level in another font and colour than the text.
  const levelForm = (font, colour) =>
    app.exec(
      `const d = document.querySelector('.side .look details.level[data-level="1"]');
       d.open = true;
       const f = d.querySelector('select[data-font]');
       f.value = arguments[0];
       f.dispatchEvent(new Event('change', { bubbles: true }));
       const c = d.querySelector('select[data-colour]');
       c.value = arguments[1];
       c.dispatchEvent(new Event('change', { bubbles: true }));`,
      font,
      colour,
    );
  check(
    'a level of heading says it is as the text where its font and colour say nothing',
    await app.exec(
      `const d = document.querySelector('.side .look details.level[data-level="1"]');
       return d.querySelector('select[data-font]').selectedOptions[0].textContent.startsWith('As the text') &&
         d.querySelector('select[data-colour]').selectedOptions[0].textContent.startsWith('As the text');`,
    ),
  );
  await levelForm('Georgia', '#2060a0');
  const headingRule = /#show heading\.where\(level: 1\): it => \{\n  set text\(size: [^\n]*font: \("Georgia",[^\n]*fill: rgb\("#2060a0"\)\)/;
  check('the first level of heading in a font and a colour of its own is set so in the preview', await typstHas(headingRule));
  check(
    'and the level says so',
    /Georgia, Blue/.test(await app.exec(`return document.querySelector('.side .look details.level[data-level="1"] .said')?.textContent ?? ''`)),
    await app.exec(`return document.querySelector('.side .look details.level[data-level="1"] .said')?.textContent ?? ''`),
  );
  await app.screenshot('look-heading-form');
  await levelForm('', '');
  check('as the text again, the preview sets the heading in the text’s font and colour', await typstHas(headingRule, false));
  await app.lookWrite('Numbered', false);

  // --- A change made on the document is said in an element under it ---
  await app.lookSection('Type');
  await app.lookWrite('Size', '13');
  await sleep(800);
  check('a change on the document is said as made here', /^Changed here/.test((await fromOf('Size')) ?? ''), await fromOf('Size'));
  await app.click(book);
  await sleep(300);
  await app.keys(['Alt', 'Shift', 'ArrowDown']);
  await sleep(1200);
  await app.openLook('Type');
  check(
    'and in an element under it, as made in the document',
    (await fromOf('Size')) === 'Changed in “Odyssey” · Reset',
    await fromOf('Size'),
  );
  await app.screenshot('look-5-inherited');

  // --- The top of Look opens what the document says of itself ---
  await app.click('.side .look .whole [data-document-type]');
  await app.waitForText('dialog[open] h2', 'Document properties', 5000);
  const about = await app.exec(
    `return Array.from(document.querySelectorAll('dialog[open] .window nav button')).map((b) => b.textContent.trim())`,
  );
  check(
    'Document type… at the top of Look opens Document properties, with its details, its type, its language and its checklist',
    JSON.stringify(about) === JSON.stringify(['Details', 'Document type', 'Language', 'Checklist']),
    about.join(' | '),
  );
  await app.closeAbout();

  // --- The palette changes the font ---
  await app.lookSection('Page');
  await app.keys(['Control', 'k']);
  await app.waitFor('dialog[open] .query', 3000);
  await sleep(200);
  await app.keys('change the font');
  await sleep(200);
  await app.press('Enter');
  await app.waitGone('dialog[open]', 3000);
  await sleep(400);
  check(
    'the palette’s “Change the font…” opens Look at the type',
    (await app.exec(`return document.querySelector('.side .look .chips button.current')?.dataset.section`)) === 'type',
  );

  // --- The chips go to their parts, the document type last ---
  await app.lookSection('Notes and citations');
  const notes = await app.exec(
    `const f = document.querySelector('.side .look .through');
     const p = f.querySelector('.part[data-part="notes"]');
     return { chip: f.querySelector('.chips button.current')?.dataset.section,
              near: Math.round(p.getBoundingClientRect().top - f.getBoundingClientRect().top - f.querySelector('.chips').offsetHeight) };`,
  );
  check('a chip brings its part to the top, under the chips, and is marked', notes.chip === 'notes' && Math.abs(notes.near) < 40, JSON.stringify(notes));
  await app.lookSection('Document type');
  check(
    'the chip of the document type goes to it, at the foot',
    (await app.exec(`return document.querySelector('.side .look .chips button.current')?.dataset.section`)) === 'document-type',
  );

  // --- What the document is decides whether the reference style is among the first rows ---
  await app.chooseWhat('Nature');
  await app.waitFor('.side .look .first [data-style-row]', 8000).catch(() => {});
  top = await app.lookTop();
  check(
    'for a journal that names its style, the reference style is among the first rows, and Look names what the document is',
    top.what === 'Nature' && (await app.exists('.side .look .first [data-style-row]')),
    JSON.stringify(top),
  );
  await app.screenshot('look-6-cites');

  // --- The key of a kind, in its box: Code given Ctrl+Alt+2, which Verse had ---
  await app.lookSection('Paragraphs');
  const keyRow = (kind) => `.side .look .part details[data-kind="${kind}"] [data-kind-key] select`;
  check(
    'a kind’s box says its key as the document type gives it: Verse Ctrl+Alt+2, text Ctrl+Alt+0',
    (await app.exec(`return [document.querySelector(arguments[0]).value, document.querySelector(arguments[1]).value].join(' ')`, keyRow('line'), keyRow('text'))) === '2 0',
  );
  await app.exec(
    `const s = document.querySelector(arguments[0]);
     s.value = '2';
     s.dispatchEvent(new Event('change', { bubbles: true }));`,
    keyRow('code'),
  );
  await app.waitUntil(`return document.querySelector('.side .look .whole .type-line .name')?.textContent.trim() === 'Nature, changed'`, 10000, 'the type kept as one’s own').catch(() => {});
  top = await app.lookTop();
  check('the type that came with Glaukopis is kept as one’s own with the key, and the document takes it', top.what === 'Nature, changed', top.what);
  await sleep(500);
  check(
    'Code has Ctrl+Alt+2 now, and Verse none',
    (await app.exec(`return [document.querySelector(arguments[0]).value, document.querySelector(arguments[1]).value].join('|')`, keyRow('code'), keyRow('line'))) === '2|',
  );
  const ownType = execFileSync('find', [join(app.dataDir, 'templates'), '-name', '*.json'], { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
  const keptKeys = ownType.length ? JSON.parse(readFileSync(ownType[0], 'utf8')).kindKeys : null;
  check('the type of one’s own holds the keys', keptKeys?.['2'] === 'code' && !Object.values(keptKeys ?? {}).includes('line'), JSON.stringify(keptKeys));

  // The Paragraph kind menu shows the keys; the key gives the kind, and Ctrl+Alt+0 text.
  const muse = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('.text-view .prose > p')).find((p) => p.textContent.includes('Tell me, Muse'))`,
    );
  await app.click(await muse());
  await sleep(300);
  await app.click('.pane-bar [data-paragraph-kind]');
  await app.waitFor('.menu', 3000);
  await sleep(150);
  const shortcutOf = (label) =>
    app.exec(
      `const item = Array.from(document.querySelectorAll('.menu [role="menuitem"]')).find((i) => (i.querySelector('.label > .truncate') ?? i.querySelector('.label') ?? i).textContent.trim() === arguments[0]);
       return item?.querySelector('.shortcut')?.textContent.trim() ?? null;`,
      label,
    );
  const quoteKey = await shortcutOf('Quotation');
  check('the Paragraph kind menu shows the key beside a kind', quoteKey === 'Ctrl+Alt+1', String(quoteKey));
  await app.clickText('.menu [role="menuitem"]', 'More…');
  await sleep(300);
  const codeKey = await shortcutOf('Code');
  check('and Code with its new key', codeKey === 'Ctrl+Alt+2', String(codeKey));
  await app.screenshot('look-7-kind-keys');
  await app.press('Escape');
  await sleep(150);
  await app.press('Escape');
  await sleep(300);
  await app.click(await muse());
  await sleep(200);
  const kindOfMuse = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('.text-view .prose > p')).find((p) => p.textContent.includes('Tell me, Muse'))?.getAttribute('data-kind') ?? 'text'`,
    );
  await app.keys(['Control', 'Alt', '2']);
  await sleep(400);
  check('Ctrl+Alt+2 makes the paragraph code', (await kindOfMuse()) === 'code', await kindOfMuse());
  await app.keys(['Control', 'Alt', '0']);
  await sleep(400);
  check('and Ctrl+Alt+0 text again', (await kindOfMuse()) === 'text', await kindOfMuse());

  // --- The side of the annotations: across from the numbers, then on their side, outside them,
  // each at the layout's length from the text, on every line (ADR 0076) ---
  await app.click(await muse());
  await sleep(200);
  await app.lineNumberingFromHere();
  await app.waitForText('dialog[open] h2', 'Line numbering from here', 3000);
  await app.exec(
    `const s = document.querySelector('dialog[open] [data-numbering] select'); s.value = 'counted';
     s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true }));`,
  );
  await sleep(150);
  await app.clickText('dialog[open] footer button', 'Apply');
  await app.waitGone('dialog[open]', 3000);
  await sleep(300);
  await app.numberingOfThisLine();
  await app.waitForText('dialog[open] h2', 'Numbering of this line', 3000);
  await app.exec(`const i = document.querySelector('dialog[open] input[data-annotation]'); i.focus(); i.select();`);
  await app.keys('metre');
  await app.clickText('dialog[open] footer button', 'Apply');
  await app.waitGone('dialog[open]', 3000);
  await sleep(300);
  // Every line shows its number here, so that the Muse line has its 1 on the page: a count from
  // 1 every fifth shows 5 first (0067), and the annotations are measured against a number shown.
  await app.openLook('Line numbers');
  await app.lookWrite('Show a number every', '1');
  // The look of Nature numbers the lines of the page, whose numbers stand where the verse's
  // are measured: off here, so that the 1 of the Muse line is the verse's.
  await app.lookWrite('Number the lines', false);
  check(
    'Look has the two lengths under Line numbers, with the defaults in force',
    (await app.exec(`return ${app.lookRow('Numbers from the text')}?.querySelector('input')?.value ?? null`)) === '0.25' &&
      (await app.exec(`return ${app.lookRow('Annotations from the text')}?.querySelector('input')?.value ?? null`)) === '0.25',
  );
  /** Where the number, the annotation and the line of the paragraph of the Muse stand where one writes. */
  const placed = () =>
    app.exec(
      `const p = Array.from(document.querySelectorAll('.text-view .prose > p')).find((p) => p.textContent.includes('Tell me, Muse'));
       const box = (e) => { const r = e?.getBoundingClientRect(); return r ? [Math.round(r.left), Math.round(r.right)] : null; };
       return { side: p.getAttribute('data-annotations'), line: box(p), number: box(p.querySelector('.line-number:not(.blank)')), note: box(p.querySelector('.line-margin')) };`,
    );
  /** Where the number, the annotation and the line of the Muse stand on the page. */
  const onThePage = () =>
    app.exec(
      `const spans = Array.from(document.querySelectorAll('.preview .page .texts span'));
       const muse = spans.find((s) => s.textContent.includes('Tell me'));
       const note = spans.find((s) => s.textContent.trim() === 'metre');
       if (!muse || !note) return { muse: !!muse, note: !!note };
       const m = muse.getBoundingClientRect();
       const middle = (r) => (r.top + r.bottom) / 2;
       const one = spans.map((s) => s.getBoundingClientRect()).find((r, i) => spans[i].textContent.trim() === '1' && Math.abs(middle(r) - middle(m)) < m.height);
       const n = note.getBoundingClientRect();
       return { line: [Math.round(m.left), Math.round(m.right)], number: one ? [Math.round(one.left), Math.round(one.right)] : null, note: [Math.round(n.left), Math.round(n.right)] };`,
    );
  /** The Muse paragraph, where one writes, once the layout's sides are on it. */
  const sidesAre = (numbers, annotations) =>
    app.waitUntil(
      `const p = Array.from(document.querySelectorAll('.text-view .prose > p')).find((p) => p.textContent.includes('Tell me, Muse'));
       return p?.getAttribute('data-numbers') === ${JSON.stringify(numbers)} && p?.getAttribute('data-annotations') === ${JSON.stringify(annotations)}`,
      10000,
      `the numbers at the ${numbers} and the annotation at the ${annotations}`,
    ).catch(() => {});

  // Across from the numbers, as the layouts that ship have it.
  await typstHas(/#gk-beside\("left", 0\.25cm, gk-number\("1"\)\);/);
  await sleep(2500);
  let at = await placed();
  check(
    'an annotation stands across from the numbers, as the layouts that ship have it',
    at.side === 'right' && at.number && at.note && at.number[1] <= at.line[0] && at.note[0] >= at.line[1],
    JSON.stringify(at),
  );
  check(
    'Look has a row for the side of the annotations, the other side from the numbers chosen',
    (await app.lookChosen('Annotations on the')) === '',
  );
  check(
    'and in the Typst of the preview, the number and the annotation at the length of the numbers',
    await typstHas(/#gk-beside\("right", 0\.25cm, gk-margin\("metre"\)\);/),
  );

  // On the numbers' side, at the left: outside them, at the length Look shows for them there.
  await app.lookChoose('Annotations on the', 'left');
  await sidesAre('left', 'left');
  at = await placed();
  check(
    'set at the left with the numbers there, the annotation stands outside the number where one writes',
    at.side === 'left' && at.note && at.number && at.note[1] < at.number[0] && at.number[1] <= at.line[0],
    JSON.stringify(at),
  );
  check(
    'and in the Typst of the preview, at 1.5 cm, outside the numbers',
    await typstHas(/#gk-beside\("left", 1\.5cm, gk-margin\("metre"\)\);/),
  );
  check(
    'Look shows the annotations at 1.5 cm on the numbers\' side',
    (await app.exec(`return ${app.lookRow('Annotations from the text')}?.querySelector('input')?.value ?? null`)) === '1.5',
  );
  await sleep(2500);
  let page = await onThePage();
  check(
    'on the page, the annotation stands left of the number, and the number left of the line',
    !!page.number && page.note[1] <= page.number[0] && page.number[1] <= page.line[0],
    JSON.stringify(page),
  );
  await app.screenshot('look-8-annotations');

  // A line that shows no number keeps its annotation where it was: the annotations stand in a column.
  const shownNote = page.note;
  await app.click(await muse());
  await sleep(200);
  await app.numberingOfThisLine();
  await app.waitForText('dialog[open] h2', 'Numbering of this line', 3000);
  await app.exec(
    `const s = document.querySelector('dialog[open] [data-shown] select'); s.value = 'never';
     s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true }));`,
  );
  await sleep(150);
  await app.clickText('dialog[open] footer button', 'Apply');
  await app.waitGone('dialog[open]', 3000);
  await typstHas(/#gk-beside\("left", 0\.25cm, gk-number\("1"\)\);/, false);
  await sleep(2500);
  page = await onThePage();
  check(
    'with its number never shown, the line keeps its annotation where it stood, on the page',
    !page.number && !!page.note && Math.abs(page.note[0] - shownNote[0]) <= 1 && Math.abs(page.note[1] - shownNote[1]) <= 1,
    JSON.stringify({ shown: shownNote, hidden: page }),
  );
  check(
    'and in the Typst of the preview, at the same length',
    await typstHas(/#gk-beside\("left", 1\.5cm, gk-margin\("metre"\)\);/),
  );
  await app.click(await muse());
  await sleep(200);
  await app.numberingOfThisLine();
  await app.waitForText('dialog[open] h2', 'Numbering of this line', 3000);
  await app.exec(
    `const s = document.querySelector('dialog[open] [data-shown] select'); s.value = 'others';
     s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true }));`,
  );
  await sleep(150);
  await app.clickText('dialog[open] footer button', 'Apply');
  await app.waitGone('dialog[open]', 3000);
  await typstHas(/#gk-beside\("left", 0\.25cm, gk-number\("1"\)\);/);

  // The numbers at the right: the annotation across from them, at the left, and then at the right outside them.
  await app.openLook('Line numbers');
  await app.lookChoose('Numbers on the', 'right');
  await app.lookChoose('Annotations on the', '');
  await sidesAre('right', 'left');
  at = await placed();
  check(
    'with the numbers at the right, the annotation stands at the left where one writes',
    at.side === 'left' && at.number && at.note && at.number[0] >= at.line[1] && at.note[1] <= at.line[0],
    JSON.stringify(at),
  );
  await typstHas(/#gk-beside\("right", 0\.25cm, gk-number\("1"\)\);/);
  await sleep(2500);
  page = await onThePage();
  check(
    'and on the page',
    !!page.number && page.number[0] >= page.line[1] && page.note[1] <= page.line[0],
    JSON.stringify(page),
  );
  await app.lookChoose('Annotations on the', 'right');
  await sidesAre('right', 'right');
  at = await placed();
  check(
    'set at the right with the numbers, the annotation stands outside the number where one writes',
    at.side === 'right' && at.number && at.note && at.note[0] > at.number[1] && at.number[0] >= at.line[1],
    JSON.stringify(at),
  );
  await typstHas(/#gk-beside\("right", 1\.5cm, gk-margin\("metre"\)\);/);
  await sleep(2500);
  page = await onThePage();
  check(
    'and on the page',
    !!page.number && page.note[0] >= page.number[1] && page.number[0] >= page.line[1],
    JSON.stringify(page),
  );
  await app.screenshot('look-9-annotations-right');

  // The lengths: written in Look, they move what stands in the margin by as much, on the page and where one writes.
  /** How many pixels a centimetre of the page is, at the zoom of the pages. */
  const paperCm = /paper: "us-letter"/.test(typst()) ? 21.59 : 21.0;
  const pageCm = await app.exec(
    `return document.querySelector('.preview .page').getBoundingClientRect().width / arguments[0];`,
    paperCm,
  );
  const viewCm = 96 / 2.54;
  const beforeLengths = { page: page, view: at };
  await app.lookWrite('Annotations from the text', '2.5');
  await typstHas(/#gk-beside\("right", 2\.5cm, gk-margin\("metre"\)\);/);
  await sleep(2500);
  let pageAfter = await onThePage();
  let viewAfter = await placed();
  check(
    'Annotations from the text at 2.5 cm moves the annotation a centimetre further out on the page',
    !!pageAfter.note && Math.abs(pageAfter.note[0] - beforeLengths.page.note[0] - pageCm) <= 2,
    JSON.stringify({ before: beforeLengths.page.note, after: pageAfter.note, pageCm }),
  );
  check(
    'and where one writes',
    !!viewAfter.note && Math.abs(viewAfter.note[0] - beforeLengths.view.note[0] - viewCm) <= 2,
    JSON.stringify({ before: beforeLengths.view.note, after: viewAfter.note, viewCm }),
  );
  const said = await fromOf('Annotations from the text');
  check('and the row says it is changed here', said?.startsWith('Changed here') ?? false, String(said));
  await app.lookWrite('Numbers from the text', '1.25');
  await typstHas(/#gk-beside\("right", 1\.25cm, gk-number\("1"\)\);/);
  await sleep(2500);
  const pageNumbers = await onThePage();
  const viewNumbers = await placed();
  check(
    'Numbers from the text at 1.25 cm moves the number a centimetre further out on the page',
    !!pageNumbers.number && Math.abs(pageNumbers.number[0] - pageAfter.number[0] - pageCm) <= 2,
    JSON.stringify({ before: pageAfter.number, after: pageNumbers.number, pageCm }),
  );
  check(
    'and where one writes',
    !!viewNumbers.number && Math.abs(viewNumbers.number[0] - viewAfter.number[0] - viewCm) <= 2,
    JSON.stringify({ before: viewAfter.number, after: viewNumbers.number, viewCm }),
  );
  check(
    'the annotation, at a length of its own, stays where it was',
    !!pageNumbers.note && Math.abs(pageNumbers.note[0] - pageAfter.note[0]) <= 1,
    JSON.stringify({ before: pageAfter.note, after: pageNumbers.note }),
  );
  await app.screenshot('look-9b-lengths');

  // --- The step of an indent: a paragraph set in with Tab moves by it, where one writes and on the page ---
  const cities = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('.text-view .prose > p')).find((p) => p.textContent.includes('Many cities'))`,
    );
  await app.click(await cities());
  await sleep(200);
  await app.press('Tab');
  await sleep(300);
  /** How far the quotation is set in where one writes, and where its words begin on the page. */
  const setIn = () =>
    app.exec(
      `const p = Array.from(document.querySelectorAll('.text-view .prose > p')).find((p) => p.textContent.includes('Many cities'));
       const span = Array.from(document.querySelectorAll('.preview .page .texts span')).find((s) => s.textContent.includes('Many cities'));
       return { indent: p.getAttribute('data-indent'), padding: parseFloat(getComputedStyle(p).paddingLeft),
                page: span ? span.getBoundingClientRect().left : null };`,
    );
  check('Tab sets the quotation in a step', await typstHas(/#block\(inset: \(left: 0\.6cm\)\)\[/));
  await sleep(2500);
  const before = await setIn();
  await app.lookSection('Paragraphs');
  await app.lookWrite('Indentation step', '1');
  check('Look has the step of an indent under Paragraphs, and the Typst takes it', await typstHas(/#block\(inset: \(left: 1cm\)\)\[/));
  await sleep(2500);
  const after = await setIn();
  check(
    'with a step of 1 cm, the quotation moves by 0.4 cm more where one writes',
    before.indent === '1' && Math.abs(after.padding - before.padding - (0.4 * 96) / 2.54) <= 2,
    JSON.stringify({ before, after }),
  );
  check('and on the page', before.page !== null && after.page !== null && after.page > before.page + 3, JSON.stringify({ before, after }));
  await app.screenshot('look-10-step');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (e) {
  console.error(e);
  await app.screenshot('look-failed').catch(() => {});
  checks.push({ name: 'the script ran through', ok: false });
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(failed.length ? `\n${failed.length} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
