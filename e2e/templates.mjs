// What you are writing (the Document type tab of Document properties): the tab
// marks what the document is, the plain document until something else is
// chosen; the
// plain document stands first and alone, the types follow in their
// groups, and the journals, publishers and style guides are a second step,
// narrowed to what is made for the type in use and found by the
// search whatever is chosen. Under each name stands what the type brings,
// its parts, its pages and what it requires, and no words of help; and there
// is nothing to make a type with. Then an abstract, made by Set as in the menu
// of the element, which offers the levels and the type's parts, the rest under
// More…: its label in the text, the checklist, with a limit of the document's
// own; a second abstract, printed as the first is, since a document has as many
// of a part as the writer gives it (step 29); a document made of it; and the
// usual type in the settings.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { shownOnPages } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const out = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-out-'));
const app = await App.launch({ width: 1500, height: 920 });
try {
  await app.installErrorHook();
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Wrath and the hero');
  await app.clickText('dialog footer button', 'Create');
  // A new document opens as text: the diagram is turned to, and a chapter made in it.
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.click('.diagram .node.root');
  await app.keys(['Alt', 'Shift', 'Enter']);
  await app.waitFor('.diagram .node.renaming .prose', 3000);
  await sleep(120);
  await app.keys('The word');
  await app.press('Enter');
  await app.waitGone('.diagram .node.renaming', 3000);
  await app.click('.diagram .node.root');
  await sleep(200);

  // --- The chooser, the Document type tab of Document properties ---
  await app.keys(['Control', 'Shift', 'd']);
  await app.waitForText('dialog[open] h2', 'Document properties', 5000);
  const tabs = await app.exec(
    `return Array.from(document.querySelectorAll('dialog[open] .window nav button')).map((b) => b.textContent.trim())`,
  );
  check('Document properties has a tab of what the document is, after its details', tabs[1] === 'Document type', tabs.join(' | '));
  await app.openChooser();
  const top = (await app.text('dialog[open] header')).replace(/\s+/g, ' ');
  check(
    'it is the chooser of what you are writing, for the element in view',
    top.includes('Document properties') &&
      top.includes('Wrath and the hero') &&
      (await app.attr('dialog[open] .chooser .templates', 'aria-label')) === 'What are you writing?',
    top,
  );
  const first = await app.exec(
    `const t = document.querySelector('dialog[open] .chooser .templates .template');
     return t ? { name: t.querySelector('.name').textContent.trim(), chosen: t.classList.contains('chosen'), alone: !!t.closest('.alone') } : null;`,
  );
  check('the plain document stands first, alone, and chosen', first?.name === 'Plain document' && first.chosen && first.alone, JSON.stringify(first));
  const groups = await app.exec(
    `return Array.from(document.querySelectorAll('dialog[open] .chooser .templates > h4')).map((h) => h.textContent.trim())`,
  );
  check(
    'the types follow in their groups, with no group of plain documents',
    JSON.stringify(groups) ===
      JSON.stringify(['Articles and papers', 'Books and theses', 'Fiction', 'Poetry', 'Stage and screen', 'Other']),
    groups.join(' | '),
  );
  const step = await app.exec(
    `const d = document.querySelector('dialog[open] .chooser details[data-step]');
     return d ? { open: d.open, groups: Array.from(d.querySelectorAll('h4')).map((h) => h.textContent.trim()) } : null;`,
  );
  check(
    'journals, publishers and style guides are a second step, closed',
    !!step && !step.open && ['Journals', 'Publishers', 'Style guides'].every((g) => step.groups.includes(g)),
    JSON.stringify(step),
  );
  await app.screenshot('templates-1-chooser');
  /** What stands under the name of a type: what is said of it in words, and what it brings, a line each. */
  const saidOf = (name) =>
    app.exec(
      `const e = ${app.chooserEntry(name)};
       return e ? Array.from(e.querySelectorAll('.choose .description')).map((d) => d.textContent.trim()) : null;`,
    );
  const ofPlain = await saidOf('Plain document');
  check(
    'the plain document is generic text, and lists its parts and how its pages are set',
    ofPlain?.length === 3 &&
      ofPlain[0] === 'Generic text.' &&
      ofPlain[1] === 'Main text · Notes' &&
      /^A4 · Libertinus Serif 10\.5 pt · Line spacing 1\.2\b/.test(ofPlain[2]),
    JSON.stringify(ofPlain),
  );
  const ofNovel = await saidOf('Novel');
  check(
    'a novel is not explained: its parts and its pages are listed',
    ofNovel?.length === 2 && /^Cover · Half title · Title block · /.test(ofNovel[0]) && /^125 × 195 mm · Libertinus Serif 10\.5 pt · Line spacing 1\.2 · Chicago Manual of Style 18th edition \(notes and bibliography\)$/.test(ofNovel[1]),
    JSON.stringify(ofNovel),
  );
  check(
    'the search says nothing of what to write in it, and no words of help stand in the tab',
    !(await app.exec(`return document.querySelector('dialog[open] .chooser .search input').placeholder`)) &&
      !(await app.exists('dialog[open] .chooser .hint, dialog[open] .chooser small, dialog[open] .chooser .from')),
    await app.exec(
      `return Array.from(document.querySelectorAll('dialog[open] .chooser .hint, dialog[open] .chooser small, dialog[open] .chooser .from')).map((e) => e.textContent.trim()).join(' | ')`,
    ),
  );
  check(
    'nothing there makes, edits or takes back a type',
    !(await app.exists('dialog[open] [data-new-type], dialog[open] [data-edit-type], dialog[open] [data-reset-plain]')),
  );

  const names = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('dialog[open] .chooser [role="radio"] .name')).map((n) => n.textContent.trim())`,
    );
  const search = 'dialog[open] .chooser input[aria-label="Search document types"]';
  const stepOpen = () => app.exec(`return !!document.querySelector('dialog[open] .chooser details[data-step]')?.open`);
  const clear = () =>
    app.exec(
      `const i = document.querySelector(arguments[0]); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true }));`,
      search,
    );
  await app.type(search, 'Classical Quarterly');
  await sleep(250);
  const found = await names();
  check(
    'a search finds a journal by its name, and opens the second step',
    found.includes('The Classical Quarterly') && found.length <= 3 && (await stepOpen()),
    found.join(' | '),
  );
  await app.screenshot('templates-2-search');
  await clear();
  await sleep(200);
  check('emptied, the search shows them all again', (await names()).length > 40, `${(await names()).length}`);

  await app.chooseWhat('Journal article', { close: false });
  check('chosen, the journal article is marked', (await app.whatIs()) === 'Journal article', await app.whatIs());
  const ofArticle = await saidOf('Journal article');
  // What the document has of the type's levels and parts is in the panel of levels, which Levels and parts… opens.
  const levelsAndParts = await app.exists('dialog[open] .chooser [data-levels-and-parts]');
  check(
    'under it, what it brings: its parts, the pages, and Levels and parts…',
    /^Title block · /.test(ofArticle?.[0]) && /^A4 · /.test(ofArticle?.[1]) && levelsAndParts,
    `${JSON.stringify(ofArticle)} ${levelsAndParts}`,
  );
  check(
    'chosen, it offers no way back but the choosing of another',
    !(await app.exec(`return Array.from(document.querySelectorAll('dialog[open] .chooser .top button:not([data-save-type]):not([data-on-pages])')).length`)),
  );
  // The second step, narrowed to what is made for an article.
  await app.exec(`document.querySelector('dialog[open] .chooser details[data-step]').open = true;`);
  await sleep(200);
  const narrowed = await app.exec(
    `const d = document.querySelector('dialog[open] .chooser details[data-step]');
     return { hint: d.querySelector('.hint')?.textContent.trim() ?? '', names: Array.from(d.querySelectorAll('.name')).map((n) => n.textContent.trim()) };`,
  );
  check(
    'the second step offers what is made for an article: the journals, not the publishers of books',
    narrowed.names.includes('The Classical Quarterly') &&
      !narrowed.names.includes('Yale University Press (books)') &&
      narrowed.hint === '',
    `${narrowed.hint} | ${narrowed.names.length} offered`,
  );
  const ofQuarterly = await saidOf('The Classical Quarterly');
  check(
    'a journal lists what it requires too',
    ofQuarterly?.length === 3 &&
      /^A4 · Liberation Serif 12 pt · Line spacing 2 · Chicago Manual of Style 18th edition \(notes and bibliography\)$/.test(ofQuarterly[1]) &&
      ofQuarterly[2] === 'Word limit 12,000, notes included · Abstract word limit 250 · Keyword limit 8 · Anonymous',
    JSON.stringify(ofQuarterly),
  );
  await app.type(search, 'Yale');
  await sleep(250);
  check('the search finds the publishers of books all the same', (await names()).includes('Yale University Press (books)'), (await names()).join(' | '));
  await clear();
  await sleep(200);
  await app.screenshot('templates-3-chosen');
  await app.closeChooser();

  // --- An abstract, made by the menu of the element, as any part is ---
  await app.addPart('Abstract');

  // --- In the text, the abstract is the last child. What it is set as is ticked in its menu, since no pages are open ---
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await sleep(500);
  /** The elements of the text: those before Boxes, which stands last with what the type brings for its pages. */
  const sections = async () => {
    const all = await app.exec(
      `return Array.from(document.querySelectorAll('.text-view .section')).map((s) => ({
         heading: s.querySelector('.heading')?.textContent.replace(/\\s+/g, ' ').trim() ?? '',
       }))`,
    );
    const boxes = all.findIndex(({ heading }) => heading.startsWith('Boxes'));
    return boxes < 0 ? all : all.slice(0, boxes);
  };
  let seen = await sections();
  check(
    'the abstract is made the last child, and set as an abstract',
    seen.length === 3 && /Abstract/.test(seen[2].heading) && /The word/.test(seen[1].heading) && (await app.setAs('Abstract')) === 'Abstract',
    JSON.stringify(seen),
  );
  await app.click(
    await app.exec(
      `return Array.from(document.querySelectorAll('.text-view .section')).find((s) => s.querySelector('.heading .prose')?.textContent.trim() === 'Abstract').querySelector('.body')`,
    ),
  );
  await sleep(300);
  await app.keys('This study reads the wrath of Achilles as a word of the gods.');
  await app.screenshot('templates-4-abstract-in-text');

  // --- Made a file, the document has it as an abstract ---
  const things = await shownOnPages(app);
  const abstract = things.find((thing) => /wrath of Achilles as a word of the gods/.test(thing.words));
  check('the abstract is set as an abstract, not as the text of a chapter', abstract?.style === 'abstract', JSON.stringify(things.map((thing) => [thing.style, thing.words])));

  // --- The checklist says the order the type has, and moves nothing ---
  await app.openAbout('Checklist');
  const said = await app.exec(
    `return Array.from(document.querySelectorAll('dialog[open] .remarks li')).map((l) => l.textContent.replace(/\\s+/g, ' ').trim())`,
  );
  check(
    'the checklist of a small document says only that the type has the abstract before the text',
    said.length === 1 && said[0].startsWith('The document type has these parts in this order: Abstract · Main text'),
    said.join(' | '),
  );
  const [fromWords, fromLines] = await app.exec(
    `return ['quoteWords', 'quoteLines'].map((which) => Math.round(document.querySelector('dialog[open] [data-limit="' + which + '"]').getBoundingClientRect().top))`,
  );
  check('from how many words and from how many lines a quotation is set off stands in one row', fromWords === fromLines, `${fromWords} ${fromLines}`);
  // What the document requires otherwise than its type is written there.
  const atMost = (what, value) =>
    app.exec(
      `const i = document.querySelector('dialog[open] input[data-limit="' + arguments[0] + '"]');
       i.value = arguments[1];
       i.dispatchEvent(new Event('input', { bubbles: true }));
       i.dispatchEvent(new Event('change', { bubbles: true }));`,
      what,
      value,
    );
  const checklist = () =>
    app.exec(`return Array.from(document.querySelectorAll('dialog[open] .remarks li')).map((l) => l.textContent.replace(/\\s+/g, ' ').trim())`);
  await atMost('abstractWords', '5');
  await sleep(400);
  const tooLong = await checklist();
  check('an abstract of at most 5 words asked for, the checklist says that it has 13', tooLong.some((r) => /^The abstract has 13 words\b.*\b5\b/.test(r)), tooLong.join(' | '));
  await atMost('abstractWords', '');
  await sleep(400);
  check('and nothing of it where no limit is written', (await checklist()).length === 1, (await checklist()).join(' | '));
  await app.closeAbout();

  // --- The kind menu offers the template's kinds; a second abstract is given there ---
  await app.keys(['Control', 'd']);
  await app.waitFor('.diagram .node.root', 5000);
  await sleep(400);
  await app.click('.diagram');
  await app.keys(['Control', '0']);
  await sleep(400);
  await app.rightClick(await app.findByText('.diagram .node', 'The word'));
  await app.waitFor('.menu');
  await sleep(150);
  await app.clickText('.menu [role^="menuitem"]', 'Set as');
  await sleep(250);
  const offered = await app.exec(
    `const menus = document.querySelectorAll('.menu');
     return Array.from(menus[menus.length - 1].querySelectorAll('[role^="menuitem"]')).map((i) => i.textContent.replace(/\\s+/g, ' ').trim())`,
  );
  check(
    "Set as offers As it stands, the levels of the type, its other parts, then More… and a part of one's own",
    offered[0]?.startsWith('As it stands') &&
      offered[1] === 'Section' &&
      ['Title block', 'Abstract', 'Bibliography'].every((part) => offered.includes(part)) &&
      offered.includes('More…') &&
      offered.at(-1) === 'A part of your own…',
    offered.join(' | '),
  );
  await app.screenshot('templates-5-kind-menu');
  await app.click(
    await app.exec(
      `const menus = document.querySelectorAll('.menu');
       return Array.from(menus[menus.length - 1].querySelectorAll('[role^="menuitem"]')).find((i) => i.textContent.trim().startsWith('Abstract'))`,
    ),
  );
  await sleep(400);
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await sleep(500);
  seen = await sections();
  check(
    'the second abstract is an abstract as the first is',
    (await app.setAs('The word')) === 'Abstract' && (await app.setAs('Abstract')) === 'Abstract',
    JSON.stringify(seen),
  );

  await app.openAbout('Checklist');
  const remarks = await app.exec(
    `return Array.from(document.querySelectorAll('dialog[open] .remarks li')).map((l) => l.textContent.replace(/\\s+/g, ' ').trim())`,
  );
  check('the checklist says nothing of there being two', !remarks.some((r) => /One more element/.test(r)), remarks.join(' | '));
  await app.screenshot('templates-6-checklist');
  await app.closeAbout();

  // --- A document is made of it: Word ---
  // The dialog of the system, which asks where, cannot be driven, nor
  // answered in the page: the making is asked for as the export dialog asks
  // for it, with the template whole and the abstract as a part.
  await app.keys(['Control', 'e']);
  await app.waitFor('dialog[open] .kinds', 10000);
  const kinds = await app.exec(`return Array.from(document.querySelectorAll('dialog[open] .kinds input')).map((i) => i.value)`);
  check(
    'the export offers the kinds of file the template makes, Word chosen first',
    ['pdf', 'docx', 'odt', 'epub'].every((k) => kinds.includes(k)) &&
      (await app.exec(`return document.querySelector('dialog[open] .kinds input:checked')?.value`)) === 'docx',
    kinds.join(' '),
  );
  await app.clickText('dialog[open] footer button', 'Cancel');
  await app.waitGone('dialog[open]', 5000);
  /** Makes a Word document of an article, as the export dialog asks for one: with the template's title page, or with it turned off. */
  const makeWord = (path, titled) =>
    app
      .execAsync(
        `const invoke = window.__TAURI_INTERNALS__.invoke;
         const template = await invoke('templates_get', { id: 'article' });
         if (!arguments[1]) template.contents = template.contents.filter((item) => item.part !== 'title-page');
         const design = await invoke('templates_design', { id: 'manuscript' });
         const t = (text) => ({ kind: 'text', text, marks: {} });
         const paragraph = (text) => ({ kind: 'paragraph', content: [t(text)] });
         const document = {
           title: [t('Wrath and the hero')], authors: [], keywords: [], references: [],
           parts: [{ kind: 'abstract', element: null, title: [t('Abstract')],
             sections: [{ level: 0, heading: null, element: null, blocks: [paragraph('This study reads the wrath of Achilles as a word of the gods.')] }] }],
           sections: [{ level: 1, heading: [t('The word')], element: null, blocks: [paragraph('It names a wrath that is more than anger.')] }],
         };
         const request = { document, style: 'chicago-author-date', design, template, output: 'document', key: 'templates' };
         return await invoke('document_export', { request, target: 'docx', path: arguments[0], options: {} });`,
        path,
        titled,
      )
      .catch((e) => ({ error: String(e.message ?? e) }));
  const inWord = (path, part) => execFileSync('unzip', ['-p', path, part], { encoding: 'utf8' });
  const docx = join(out, 'wrath.docx');
  const made = await makeWord(docx, true);
  check('a Word document is made with the template', !made.error && existsSync(docx), JSON.stringify(made).slice(0, 300));
  if (existsSync(docx)) {
    const xml = inWord(docx, 'word/document.xml');
    check('with the abstract, printed once, before the text', xml.split('wrath of Achilles as a word').length === 2 && xml.indexOf('wrath of Achilles as a word') < xml.indexOf('more than anger'));
    check(
      'with the title page where the template puts it, before the abstract',
      xml.split('w:val="Title"').length === 2 && xml.indexOf('w:val="Title"') < xml.indexOf('wrath of Achilles as a word'),
    );
    const core = inWord(docx, 'docProps/core.xml');
    check('and the title in the properties of the file', core.includes('<dc:title>Wrath and the hero</dc:title>'), core.slice(0, 300));
  }
  // The title page turned off: none in Word either, and the title in the properties all the same.
  const untitled = join(out, 'untitled.docx');
  const madeUntitled = await makeWord(untitled, false);
  if (!madeUntitled.error && existsSync(untitled)) {
    const xml = inWord(untitled, 'word/document.xml');
    const core = inWord(untitled, 'docProps/core.xml');
    check(
      'a title page turned off is off in Word too, and the title stays in the properties',
      !xml.includes('w:val="Title"') && xml.includes('wrath of Achilles as a word') && core.includes('<dc:title>Wrath and the hero</dc:title>'),
    );
  } else {
    check('a title page turned off is off in Word too, and the title stays in the properties', false, JSON.stringify(madeUntitled).slice(0, 300));
  }

  // --- The settings offer the usual template ---
  // By the gear: the cursor is in a text, where Ctrl+, is the key of a subscript.
  await app.click('button[data-place="settings"]');
  await app.waitForText('dialog[open] header h2', 'Settings', 5000);
  // The types are read when the settings are opened.
  await app.waitUntil(`return Array.from(document.querySelectorAll('dialog[open] label')).some((l) => l.textContent.trim() === 'Default document type')`, 8000, 'the types in the settings');
  await sleep(300);
  const usual = await app.exec(
    `const label = Array.from(document.querySelectorAll('dialog[open] label')).find((l) => l.textContent.trim() === 'Default document type');
     const s = label && document.getElementById(label.htmlFor);
     if (!s) return null;
     s.scrollIntoView({ block: 'center' });
     return { value: s.value, options: Array.from(s.options).map((o) => o.value),
       groups: Array.from(s.querySelectorAll('optgroup')).map((g) => g.label) };`,
  );
  check(
    'the settings offer the usual template, plain at first, with every template and no “none”',
    !!usual && usual.value === 'plain' && !usual.options.includes('') && usual.options.includes('article') && usual.options.includes('classical-quarterly') && !usual.groups.includes('Your own'),
    JSON.stringify(usual && { value: usual.value, options: usual.options.length, groups: usual.groups }),
  );
  await app.screenshot('templates-7-settings');
  await app.press('Escape');
  await app.waitGone('dialog[open]', 3000);

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('templates-failure').catch(() => {});
  console.error('page errors:', await app.pageErrors().catch(() => []));
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await app.close();
  rmSync(out, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
