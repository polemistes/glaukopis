// What a document is exported as, made through the interface:
// a text with a citation in the line and one in a note, as the style of a
// plain document writes them; the same as a novel, whose chapters begin a
// page, and as a paper for a journal, with its page and its style; what
// Document properties says of those who wrote it, on its title block; the
// dialog of the kinds of file; a making that is stopped, and writes nothing.
// What is made is read in the pages of the PDF.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1500, height: 920 });
try {
  await app.installErrorHook();
  // One of the types that are not offered for now is chosen here.
  await app.offerPublicationTypes();
  const bib = readFileSync(join(root, 'e2e/fixtures/sample.bib'), 'utf8');
  await app.execAsync(
    `const plan = await window.__TAURI_INTERNALS__.invoke('import_bib_text', { text: arguments[0] });
     await window.__TAURI_INTERNALS__.invoke('import_apply', { plan });`,
    bib,
  );
  const tools = await app.execAsync(
    `return await window.__TAURI_INTERNALS__.invoke('tools_info', {});`,
  );
  check(
    'Pandoc is found; Typst is part of the application',
    !!tools.pandoc && !('typst' in tools),
    `${tools.pandoc?.version}`,
  );
  const types = await app.execAsync(
    `return await window.__TAURI_INTERNALS__.invoke('templates_list');`,
  );
  check(
    'the document types that come with the application are there, each with its pages',
    types.length >= 50 && types.every((t) => t.pages && t.pages.font && t.pages.style),
    `${types.length}`,
  );

  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Wrath and the hero');
  await app.clickText('dialog footer button', 'Create');
  // A new document opens as text: the diagram is turned to.
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);

  // Write in the text view.
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section');
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.keys('The poem begins with a word. ');
  // An empty line first: Alt+Enter in a paragraph with words makes that paragraph the name.
  await app.press('Enter');
  await app.keys(['Alt', 'Enter']);
  await sleep(400);
  await app.keys('The word');
  await app.press('Enter');
  await sleep(200);
  await app.keys('It names a wrath that is more than anger ');
  await app.keys('@');
  await app.waitFor('.picker input');
  await app.keys('nagy best');
  await sleep(250);
  await app.press('Enter');
  await app.waitFor('.editor .locator input');
  await app.keys('73');
  await app.press('Enter');
  await app.waitGone('.editor');
  await app.keys('. And it is not the only one.');
  await app.keys(['Control', 'Alt', 'f']);
  await app.waitFor('.note-panel .prose');
  await app.keys('See ');
  await app.keys('@');
  await app.waitFor('.picker input');
  await app.keys('west rise');
  await sleep(250);
  await app.press('Enter');
  await app.waitFor('.editor .locator input');
  await app.keys('155');
  await app.press('Enter');
  await app.waitGone('.editor');
  await sleep(150);
  await app.press('Escape');
  await app.waitGone('.note-panel');
  await sleep(200);
  check('a citation can be made within a note', (await app.count('.text-view .footnote')) === 1);

  // --- Made, with its citations ---
  let printed = await app.printed();
  check('the citation is in the style of the document', /more than anger \(Nagy, 1979, p\. 73\)\. And it is not the only one\. ?1\b/.test(printed), printed);
  check('the note holds its citation', /1 See \(?West[^]*155/.test(printed), printed);

  // --- Another document type, which brings its look and its reference style ---
  check('what the document is is named in Document properties, at its type', (await app.whatIs()) === 'Plain document');
  await app.chooseWhat('Novel');
  const pages = await app.piecesOnPages();
  const pageOf = (words) => pages.findIndex((page) => page.pieces.some((piece) => piece.words.includes(words)));
  check(
    'what stands at the top of a novel is a part: its name alone on a page at the right, and its text on the next',
    pageOf('The poem begins') >= 0 && pageOf('The word') > pageOf('The poem begins') && pageOf('The word') % 2 === 0 && pageOf('It names a wrath') === pageOf('The word') + 1,
    `${pageOf('The poem begins')} ${pageOf('The word')} ${pageOf('It names a wrath')}`,
  );
  check(
    'and the pages are those of a book, 125 by 195 mm',
    pages.every((page) => Math.abs(page.width - 354.33) < 1 && Math.abs(page.height - 552.76) < 1),
    `${pages[0].width} x ${pages[0].height}`,
  );
  await app.openChooser();
  await app.type('dialog[open] .chooser input[aria-label="Search document types"]', 'APA 7');
  await sleep(200);
  await app.chooseWhat('APA 7 (professional paper)', { close: false });
  await app.waitFor('dialog[open] .chooser .template.chosen [data-brings]', 5000).catch(() => {});
  const brings = await app.exec(
    `return Array.from(document.querySelectorAll('dialog[open] .chooser .template.chosen [data-brings]')).map((l) => l.textContent.trim()).join(' | ')`,
  );
  await app.closeChooser();
  printed = await app.printed();
  check(
    'choosing a document type takes the look and the reference style that go with it',
    (await app.whatIs()) === 'APA 7 (professional paper)' && /A4 · Liberation Serif 12 pt · Line spacing 2/.test(brings) && /APA Style 7th/.test(brings),
    `${await app.whatIs()} | ${brings}`,
  );
  // Its pages are those of the plain document until it has a design of its own.
  check('the document is made with its style', /\(Nagy, 1979, p\. 73\)/.test(printed), printed.match(/\(Nagy[^)]*\)/)?.[0]);

  // --- The particulars of the document, on its title block, which is an element of its own ---
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.insertPart('Title block');
  await app.openAbout('Details');
  check(
    'the details say nothing but their labels',
    !(await app.exists('dialog[open] .settings > .hint, dialog[open] .details .hint, dialog[open] .details > label.field:first-child small')),
  );
  await app.type('dialog[open] input[aria-label="Name of contributor 1"]', 'A. Scholar');
  // A second contributor, who translated it.
  await app.clickText('dialog[open] .details button.add', 'Add a contributor');
  await app.waitFor('dialog[open] select[aria-label="Role of contributor 2"]', 3000);
  const roles = await app.exec(
    `const s = document.querySelector('dialog[open] select[aria-label="Role of contributor 2"]');
     const was = s.value;
     s.value = 'translator';
     s.dispatchEvent(new Event('change', { bubbles: true }));
     return was + ' ' + Array.from(s.options).map((o) => o.textContent.trim()).join(',');`,
  );
  check('a new contributor is an author until told otherwise, among all roles', roles === 'author Author,Editor,Translator,Illustrator,Other', roles);
  await app.type('dialog[open] input[aria-label="Name of contributor 2"]', 'T. Translator');
  await app.screenshot('export-1-details');
  await app.closeAbout(true);
  const [first] = await app.pages();
  const lines = first.split('\n').map((line) => line.trim()).filter(Boolean);
  check('the author is on the first page', lines.includes('A. Scholar'), lines.join(' | '));
  check(
    'the translator is on the first page, in a line of their own after the author',
    lines.includes('Translated by T. Translator') && lines.indexOf('A. Scholar') < lines.indexOf('Translated by T. Translator'),
    lines.join(' | '),
  );

  // --- Export, as the dialog would ask for it: from the pages at PDF, from the text at Word ---
  const opensAt = async (view) => {
    await app.view(view);
    await app.keys(['Control', 'e']);
    await app.waitFor('dialog .kinds', 10000);
    await sleep(200);
    return app.exec(
      `return [...document.querySelectorAll('dialog .kind.chosen input'), document.activeElement].map((i) => i.value ?? i.tagName).join(' ')`,
    );
  };
  const fromPages = await opensAt('pages');
  check('from the pages it opens at PDF, and no other kind looks chosen', fromPages === 'pdf pdf', fromPages);
  await app.screenshot('export-3-from-the-pages');
  await app.clickText('dialog footer button', 'Cancel');
  await app.waitGone('dialog .kinds', 5000);
  const fromText = await opensAt('text');
  check('and from the text at Word', fromText === 'docx docx', fromText);
  const kinds = await app.exec(`return Array.from(document.querySelectorAll('dialog .kinds input')).map((i) => i.value)`);
  check(
    'the kinds of file a document is made as, an e-book among them, and one PDF',
    ['pdf', 'docx', 'odt', 'latex', 'markdown', 'html', 'epub'].every((k) => kinds.includes(k)) && !kinds.includes('pdflatex'),
    kinds.join(' '),
  );
  await app.screenshot('export-2-kinds');

  // Stopped while it is made, nothing is written. The dialog of the system,
  // which asks where, cannot be driven: the making is asked for as the
  // dialog asks for it, with a ticket, and stopped by it. The document is
  // long, so that Pandoc is at work on it for some seconds.
  const stoppedAt = join(app.dataDir, 'stopped.docx');
  const stopping = await app.execAsync(`
    const invoke = window.__TAURI_INTERNALS__.invoke;
    const design = await invoke('templates_design', { id: 'manuscript' });
    const document = {
      title: [{ kind: 'text', text: 'Stopped', marks: {} }],
      sections: [{ level: 1, heading: [{ kind: 'text', text: 'One', marks: {} }],
        blocks: Array.from({ length: 8000 }, (_, i) => ({ kind: 'paragraph', content: [{ kind: 'text', text: 'Words of the wrath, sung again. '.repeat(8) + i, marks: {} }] })) }],
    };
    const request = { document, style: 'chicago-author-date', design, key: 'stopping' };
    const making = invoke('document_export', { request, target: 'docx', path: ${JSON.stringify(stoppedAt)}, options: {}, ticket: 'the-ticket' })
      .then(() => 'made', (e) => e?.kind ?? String(e));
    await new Promise((r) => setTimeout(r, 400));
    // The library is not held while the file is made.
    let settled = false;
    making.then(() => (settled = true));
    const asked = performance.now();
    await invoke('library_list');
    const answered = Math.round(performance.now() - asked);
    const whileMaking = !settled;
    await invoke('document_export_stop', { ticket: 'the-ticket' });
    return JSON.stringify({ outcome: await making, answered, whileMaking });`);
  const { outcome, answered, whileMaking } = JSON.parse(stopping);
  check(
    'a making can be stopped, and writes nothing',
    outcome === 'stopped' && !existsSync(stoppedAt),
    outcome,
  );
  check(
    'the library answers while a file is made',
    whileMaking && answered < 1000,
    `${answered} ms, still making: ${whileMaking}`,
  );
  await app.clickText('dialog footer button', 'Cancel');
  await app.waitGone('dialog');

  // --- No copies are written beside the document ---
  await app.home();
  await sleep(1500);
  const projects = join(app.dataDir, 'projects');
  const id = readdirSync(projects).find((n) => !n.startsWith('.'));
  check(
    'the document is kept, and no copies of it beside it',
    existsSync(join(projects, id, 'state.bin')) && !existsSync(join(projects, id, 'maps')),
  );

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('export-failure').catch(() => {});
  console.error('page errors:', await app.pageErrors().catch(() => []));
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
