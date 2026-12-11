// Preview and the choice of format and style, exercised through the interface.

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

  // --- The preview ---
  // How long the first page takes, from the press of the button: printed, not judged.
  await app.exec(
    `window.__firstAsked = performance.now(); window.__firstCame = null;
     const watching = setInterval(() => {
       if (document.querySelector('.preview .page img')) {
         window.__firstCame = performance.now();
         clearInterval(watching);
       }
     }, 20);`,
  );
  await app.typeset();
  await app.waitFor('.preview .page', 20000);
  await app.waitUntil('return window.__firstCame !== null', 20000, 'the first page').catch(() => {});
  console.log(
    `      the first page came ${await app.exec('return Math.round((window.__firstCame ?? NaN) - window.__firstAsked)')} ms after the pane was asked for`,
  );
  await sleep(500);
  /** How many pages the document has. Of many, only those that are looked at have a place in the window. */
  const counted = () =>
    app.exec(`return Number(document.querySelector('.preview .pages').dataset.count)`);
  const pages = await counted();
  check(
    'the preview shows pages',
    pages >= 1 && (await app.count('.preview .page img')) >= 1,
    `${pages}`,
  );
  await app.screenshot('preview-1-manuscript');

  // --- The text lies over the pages, to be selected and copied ---
  await app.waitFor('.preview .page .texts span', 5000);
  const runs = await app.exec(
    `return Array.from(document.querySelectorAll('.preview .page .texts span')).map((s) => s.textContent)`,
  );
  check(
    'the text of the page lies over it, run by run',
    runs.length >= 3 && runs.some((r) => /poem|wrath/i.test(r)),
    `${runs.length} runs: ${runs.slice(0, 6).join(' | ')}`,
  );
  const laid = await app.exec(
    `const page = document.querySelector('.preview .page');
     const span = Array.from(page.querySelectorAll('.texts span')).find((s) => /wrath/i.test(s.textContent));
     if (!span) return null;
     const p = page.getBoundingClientRect(), b = span.getBoundingClientRect();
     const size = parseFloat(getComputedStyle(span).fontSize);
     return { within: b.left >= p.left && b.right <= p.right + 1 && b.top >= p.top && b.bottom <= p.bottom, size,
       transparent: getComputedStyle(span).color === 'rgba(0, 0, 0, 0)' };`,
  );
  check(
    'a run has its place on the page, sized with it, and is not seen',
    !!laid && laid.within && laid.size > 4 && laid.size < 40 && laid.transparent,
    JSON.stringify(laid),
  );
  // Selected across the lines and copied, the text comes line by line.
  const copied = await app.exec(
    `const texts = document.querySelector('.preview .page .texts');
     const range = document.createRange();
     range.selectNodeContents(texts);
     const sel = getSelection();
     sel.removeAllRanges();
     sel.addRange(range);
     const text = sel.toString();
     sel.removeAllRanges();
     return text;`,
  );
  check(
    'the text of a page can be selected, and reads line by line',
    /wrath/i.test(copied) && copied.split('\n').length >= 2 && !/wrath\n\S/.test(copied),
    JSON.stringify(copied.slice(0, 120)),
  );
  check(
    'the two buttons that bring the views together are there',
    (await app.exists('.preview header button[aria-label="Go to this place in the text"]')) &&
      (await app.exists('.preview header button[aria-label="Show where the text is"]')),
  );

  // --- From the pages to the text ---
  // The diagram is in view; the place that is looked at is shown in the text.
  await app.keys(['Control', 'd']);
  await app.waitFor('.diagram .node');
  await sleep(300);
  await app.click('.preview header button[aria-label="Go to this place in the text"]');
  await app.waitFor('.text-view .section', 5000);
  await sleep(400);
  const gone_to = await app.exec(
    `const s = document.querySelector('.text-view .section.selected');
     return s ? s.querySelector('.heading')?.textContent?.trim() ?? '(no heading)' : null;`,
  );
  check(
    'from the pages, the text opens at the element that is looked at',
    gone_to !== null,
    String(gone_to),
  );
  await app.screenshot('preview-1b-gone-to-text');

  const source = () => {
    const work = join(app.dataDir, 'work');
    const project = readdirSync(work)[0];
    return readFileSync(join(work, project, 'preview', 'document.typ'), 'utf8');
  };
  let typ = source();
  check('the citation is in the style of the map', /Nagy/.test(typ) && /73/.test(typ));
  check(
    'the note holds its citation',
    /#footnote\[[^\]]*West/s.test(typ) || /West[^]*155/.test(typ),
  );

  // --- The preview follows the text ---
  await app.click('.text-view .section:last-child .heading');
  await sleep(200);
  await app.press('ArrowDown');
  await app.keys(['Control', 'End']);
  await app.keys(' A sentence written while the preview is open.');
  for (let i = 0; i < 40; i++) {
    await sleep(500);
    typ = source();
    if (/written while the preview is open/.test(typ)) break;
  }
  check('the preview follows what is written', /written while the preview is open/.test(typ));

  // --- Another document type, which brings its look and its reference style ---
  check(
    'the head of the typesetting pane has the Look button, and nothing of what the document is, its layout or style',
    (await app.exists('.side.typesetting .preview header [data-look]')) &&
      !(await app.exists('.preview header .what')) &&
      !/Plain document|·/.test(await app.text('.preview header')),
    (await app.text('.preview header')).replace(/\s+/g, ' '),
  );
  check('the pane is called Typesetting', (await app.attr('.side.typesetting .preview', 'aria-label')) === 'Typesetting');
  check('what the document is is named in Document properties, at its type', (await app.whatIs()) === 'Plain document');
  await app.openChooser();
  await app.type('dialog[open] .chooser input[aria-label="Search what can be written"]', 'APA 7');
  await sleep(200);
  await app.chooseWhat('APA 7 (professional paper)', { close: false });
  await app.waitFor('dialog[open] .chooser .template.chosen [data-brings]', 5000).catch(() => {});
  const brings = await app.exec(
    `return Array.from(document.querySelectorAll('dialog[open] .chooser .template.chosen [data-brings]')).map((l) => l.textContent.trim()).join(' | ')`,
  );
  await app.closeChooser();
  await sleep(4500);
  typ = source();
  check(
    'choosing a document type takes the look and the reference style that go with it',
    (await app.whatIs()) === 'APA 7 (professional paper)' && /US Letter · Times New Roman 12 pt · Line spacing 2/.test(brings) && /APA Style 7th/.test(brings),
    `${await app.whatIs()} | ${brings}`,
  );
  check(
    'the preview is in the layout chosen',
    /us-letter/.test(typ) && /\(Nagy, 1979, p\. 73\)/.test(typ),
    typ.match(/\(Nagy[^)]*\)/)?.[0],
  );
  await app.screenshot('preview-2-apa');

  // --- Another type's look, Look as in… under Document type in Look (record 0149): a novel is a book ---
  await app.click('.preview header [data-look]');
  await app.openLook();
  const groups = await app.exec(
    `return Array.from(${app.lookRow('Look as in…')}.querySelectorAll('optgroup')).map((g) => g.label)`,
  );
  check(
    'the types are offered by kind',
    ['Fiction', 'Stage and screen', 'Poetry', 'Journals'].every((g) => groups.includes(g)),
    groups.join(' | '),
  );
  check('another document type’s look is taken in', await app.lookChoose('Look as in…', 'novel'));
  await sleep(4500);
  typ = source();
  check(
    'a chapter of a novel begins a new page',
    // The mark of the opener and of the element may stand between the page break and the heading.
    /#pagebreak\(weak: true\)\s*(#metadata\("[^"]*"\) <gk-[^>]*>\s*)*= /.test(typ) &&
      /a5/.test(typ),
  );
  await app.screenshot('preview-2b-novel');
  check(
    'what it took in is the document’s own changes, counted at the top of Look',
    Number(await app.exec(`return document.querySelector('.side .look .whole [data-changes]')?.dataset.changes`)) > 0,
  );
  // The type's own look again, by Reset.
  await app.click('.side .look .whole [data-reset]');
  await sleep(4500);
  typ = source();
  check(
    'reset, the look is the type’s again',
    /us-letter/.test(typ) && !/a5/.test(typ),
    `${typ.match(/paper: "[^"]*"/)?.[0]} ${typ.match(/.{40}a5.{40}/s)?.[0]}`,
  );

  // --- The particulars of the document, on its title page, which is an element of its own (record 0118) ---
  await app.addPart('Title block');
  // Added last under the document, it is moved first in the tree, where a title page is printed first.
  await app.keys(['Control', 'd']);
  await app.waitFor('.diagram .node', 5000);
  await sleep(300);
  await app.click('.diagram');
  await app.keys(['Control', '0']);
  await sleep(400);
  await app.click(await app.findByText('.diagram .node', 'Title block'));
  await sleep(200);
  for (let i = 0; i < 12; i++) {
    await app.keys(['Alt', 'ArrowUp']);
    await sleep(150);
  }
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await sleep(400);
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
  check('a new contributor is an author until told otherwise, among three roles', roles === 'author Author,Editor,Translator', roles);
  await app.type('dialog[open] input[aria-label="Name of contributor 2"]', 'T. Translator');
  await app.screenshot('preview-3-details');
  await app.closeAbout(true);
  await sleep(4500);
  typ = source();
  check('the author is on the first page', /A\. Scholar/.test(typ));
  check(
    'the translator is on the first page, in a line of their own after the author',
    /Translated by T\. Translator/.test(typ) && /\] <gk-roles>/.test(typ) && typ.indexOf('A. Scholar') < typ.indexOf('Translated by'),
    (typ.match(/#block\[[^\]]*\] <gk-roles>/) ?? [''])[0],
  );
  await app.screenshot('preview-4-with-author');

  // --- Export, as the dialog would ask for it ---
  await app.clickText('.preview button', 'Export');
  await app.waitFor('dialog .kinds');
  check('an e-book is among what can be made', /E-book/.test(await app.text('dialog .kinds')));
  await app.screenshot('preview-5-export');

  // Stopped while it is made, nothing is written. The dialog of the system,
  // which asks where, cannot be driven: the making is asked for as the
  // dialog asks for it, with a ticket, and stopped by it.
  const stoppedAt = join(app.dataDir, 'stopped.pdf');
  const stopping = await app.execAsync(`
    const invoke = window.__TAURI_INTERNALS__.invoke;
    const format = await invoke('templates_come_to', { id: 'manuscript' });
    const document = {
      title: [{ kind: 'text', text: 'Stopped', marks: {} }],
      sections: [{ level: 1, heading: [{ kind: 'text', text: 'One', marks: {} }],
        blocks: [{ kind: 'paragraph', content: [{ kind: 'text', text: 'Words.', marks: {} }] }] }],
    };
    const request = { document, style: 'chicago-author-date', format, key: 'stopping' };
    const making = invoke('document_export', { request, target: 'pdflatex', path: ${JSON.stringify(stoppedAt)}, options: {}, ticket: 'the-ticket' })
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

  // --- What there is to remark can be read in full ---
  // A type of the user's own, which asks for a font that no computer has.
  const own = await app.execAsync(
    `const invoke = window.__TAURI_INTERNALS__.invoke;
     const type = await invoke('templates_get', { id: 'manuscript' });
     type.id = '';
     type.basedOn = 'manuscript';
     type.name = 'With a font that is not there';
     type.look = { font: { family: 'Porson of the Clarendon Press, 1806' } };
     const saved = await invoke('templates_save', { template: type });
     return saved.id;`,
  );
  await app.typeset();
  await sleep(300);
  await app.typeset();
  await app.waitFor('.preview header [data-look]', 8000);
  await sleep(500);
  await app.openLook();
  await app.lookChoose('Look as in…', own);
  await app.waitFor('.preview footer .issues', 15000);
  {
    await app.click('.preview footer .issues');
    await app.waitFor('.remarks', 3000);
    await sleep(250);
    const fits = await app.exec(
      `const r = document.querySelector('.remarks');
       const box = r.getBoundingClientRect();
       return Array.from(r.querySelectorAll('p')).every((p) => {
         const b = p.getBoundingClientRect();
         return p.scrollWidth <= p.clientWidth + 1 && b.left >= box.left && b.right <= box.right + 1;
       }) && box.right <= innerWidth && box.left >= 0;`,
    );
    const said = (await app.text('.remarks')).replace(/\s+/g, ' ');
    check(
      'the remarks are shown whole',
      fits &&
        /Porson of the Clarendon Press, 1806 is not installed/.test(said) &&
        /has it\.$/.test(said.trim()),
      said.slice(0, 120),
    );
    await app.screenshot('preview-5b-remarks');
    await app.press('Escape');
    await app.waitGone('.remarks');
  }

  // --- The preview rests when nothing changes ---
  await sleep(3000);
  // The pages drawn again are watched in the page, and gathered when the time
  // is up: the driver does one thing at a time, so a script that waited in the
  // page would hold back the keys that are to change the text.
  const watch = async (ms) => {
    await app.exec(
      `const drawn = [];
       const pages = document.querySelector('.preview .pages');
       const observer = new MutationObserver((records) => {
         for (const r of records) {
           // Which page it is, is said by the place the page has.
           const page = (e) => Number(e.closest('.page')?.dataset.page ?? 0);
           if (r.type === 'attributes') drawn.push(page(r.target));
           else for (const n of r.addedNodes) if (n.tagName === 'IMG') drawn.push(page(n));
         }
       });
       observer.observe(pages, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });
       window.__drawnAgain = { drawn, observer };`,
    );
    const began = Date.now();
    return async () => {
      await sleep(Math.max(0, ms - (Date.now() - began)));
      return app.exec(`const w = window.__drawnAgain; w.observer.disconnect(); return w.drawn;`);
    };
  };
  let drawn = await (await watch(5000))();
  check('nothing is drawn again while nothing changes', drawn.length === 0, JSON.stringify(drawn));

  // What changes nothing in the document: folding a branch in the diagram.
  await app.keys(['Control', 'd']);
  await app.waitFor('.diagram .node');
  await sleep(1500);
  const folding = await watch(4000);
  await sleep(300);
  await app.exec(`document.querySelector('.diagram .node .fold')?.click()`);
  drawn = await folding();
  check(
    'nor when the map changes and the document does not',
    drawn.length === 0,
    JSON.stringify(drawn),
  );

  // Pages enough that a change on the last leaves the first as it is.
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section');
  await sleep(500);
  await app.click('.text-view .section:last-child .heading');
  await sleep(200);
  await app.press('ArrowDown');
  await app.keys(['Control', 'End']);
  // Twelve paragraphs: the document has no bibliography's pages since record 0118.
  for (let i = 0; i < 12; i++) {
    await app.press('Enter');
    await app.exec(
      `const v = document.querySelector('.text-view .ProseMirror-focused');
       document.execCommand('insertText', false, arguments[0]);`,
      'The wrath is sung, and the song is of what the wrath brought about among the Achaeans, whose dead were many. '.repeat(
        9,
      ),
    );
  }
  await sleep(4000);
  const many = await counted();
  // Only the pages that are looked at are drawn: the first, and those beside them.
  const first = await app.exec(
    `return Array.from(document.querySelectorAll('.preview .page')).filter((p) => p.querySelector('img')).map((p) => Number(p.dataset.page))`,
  );
  check(
    'of many pages, those that are looked at are drawn, and the others have their place',
    many >= 6 && first.length < many && first[0] === 1,
    `${many} pages, drawn: ${JSON.stringify(first)}`,
  );
  // The end of the document is looked at, where the text is about to change.
  await app.exec(
    `const p = document.querySelector('.preview .pages'); p.scrollTop = p.scrollHeight;`,
  );
  await app.waitFor(`.preview .page[data-page="${many}"] img`, 10000);
  await sleep(1500);
  const writing = await watch(4500);
  await sleep(300);
  await app.keys(' And so it ends.');
  drawn = await writing();
  check(
    'when the text changes on one page, only that page is drawn again',
    many >= 3 && new Set(drawn).size === 1 && drawn[0] > 1,
    `${many} pages, drawn again: ${JSON.stringify(drawn)}`,
  );
  await app.screenshot('preview-6-many-pages');

  // --- From the text to the pages ---
  // The pages are moved away from where the text is, and brought back to it.
  await app.exec(`document.querySelector('.preview .pages').scrollTop = 0;`);
  await sleep(300);
  await app.click('.text-view .section:first-child .body');
  await sleep(300);
  await app.click('.preview header button[aria-label="Show where the text is"]');
  await sleep(150);
  const atFirst = await app.exec(
    `return { top: document.querySelector('.preview .pages').scrollTop, marked: document.querySelector('.preview .page.marked')?.dataset.page ?? null };`,
  );
  check(
    'from the text, the pages show the first element and point its page out',
    atFirst.marked === '1',
    JSON.stringify(atFirst),
  );
  await app.screenshot('preview-7-shown-where-text-is');
  await sleep(1200);
  check('the page is pointed out for a moment only', !(await app.exists('.preview .page.marked')));
  // The last element, whose text is at the end of the pages.
  await app.click('.text-view .section:last-child .heading');
  await sleep(200);
  await app.press('ArrowDown');
  await app.keys(['Control', 'End']);
  await sleep(200);
  await app.click('.preview header button[aria-label="Show where the text is"]');
  await sleep(150);
  const atLast = await app.exec(
    `return { top: document.querySelector('.preview .pages').scrollTop, marked: document.querySelector('.preview .page.marked')?.dataset.page ?? null };`,
  );
  check(
    'and where the element the text is in begins',
    atLast.marked !== null && atLast.top !== atFirst.top,
    JSON.stringify(atLast),
  );
  // The pages were moved to the end; the place that is looked at is the last element.
  await app.exec(
    `const p = document.querySelector('.preview .pages'); p.scrollTop = p.scrollHeight;`,
  );
  await sleep(400);
  await app.click('.preview header button[aria-label="Go to this place in the text"]');
  await sleep(400);
  const lastShown = await app.exec(
    `const s = document.querySelector('.text-view .section.selected');
     return s?.querySelector('.heading')?.textContent?.trim() ?? null;`,
  );
  check(
    'from the end of the pages, the text is at the last element',
    lastShown === 'The word',
    String(lastShown),
  );

  // --- The zoom of the pages: by its menu, by the keys, by the wheel; kept with the window ---
  const zoomSaid = () => app.exec(`return document.querySelector('.preview [data-zoom]')?.textContent.trim() ?? null`);
  const pageWide = () =>
    app.exec(`return Math.round(document.querySelector('.preview .page[data-page]').getBoundingClientRect().width * 10) / 10`);
  const zoomTo = async (words) => {
    await app.click('.preview [data-zoom]');
    await app.waitFor('[role="menuitem"]', 3000);
    await app.clickText('[role="menuitem"]', words);
    await sleep(300);
  };
  const fittedWide = await pageWide();
  check('the pages are as wide as the pane at first', (await zoomSaid()) === 'Fit the width', await zoomSaid());
  await zoomTo('100 %');
  const at100 = await pageWide();
  await zoomTo('150 %');
  const at150 = await pageWide();
  check(
    'zoomed to 150 % by the menu, the page grows by half of its size at 100 %',
    (await zoomSaid()) === '150 %' && Math.abs(at150 / at100 - 1.5) < 0.01,
    `${await zoomSaid()}: ${at100} → ${at150} (fitted ${fittedWide})`,
  );
  const sideways = await app.exec(
    `const p = document.querySelector('.preview .pages'); return { wide: p.classList.contains('wide'), scrolls: p.scrollWidth > p.clientWidth, left: Math.round(document.querySelector('.preview .page[data-page]').getBoundingClientRect().left - p.getBoundingClientRect().left + p.scrollLeft) };`,
  );
  check(
    'pages wider than the pane begin at its left and are moved sideways',
    sideways.wide && sideways.scrolls && sideways.left >= 0,
    JSON.stringify(sideways),
  );
  await app.screenshot('preview-8-zoomed');
  await sleep(800);
  const keptZoom = JSON.parse(readFileSync(join(app.dataDir, 'settings.json'), 'utf8')).arrangement?.zoom;
  check('the zoom is kept with the arrangement of the window', keptZoom === 1.5, String(keptZoom));
  await app.exec('location.reload();');
  await app.waitFor('.preview [data-zoom]', 15000);
  await app.waitFor('.preview .page[data-page]', 30000);
  await sleep(800);
  check('and the window opens again with it', (await zoomSaid()) === '150 %', await zoomSaid());

  // The keys hold while the pane has the focus.
  await app.exec(`document.querySelector('.preview').focus()`);
  await sleep(100);
  await app.keys(['Control', '0']);
  await sleep(400);
  check(
    'Ctrl+0 fits the pages to the width of the pane again',
    (await zoomSaid()) === 'Fit the width' && Math.abs((await pageWide()) - fittedWide) < 1,
    `${await zoomSaid()}: ${await pageWide()} (fitted ${fittedWide})`,
  );
  await app.keys(['Control', '+']);
  await sleep(300);
  const keyed = await zoomSaid();
  await app.keys(['Control', '-']);
  await sleep(300);
  const keyedBack = await zoomSaid();
  check(
    'Ctrl+plus and Ctrl+minus zoom by a tenth',
    /^\d+ %$/.test(keyed) && parseInt(keyed) % 10 === 0 && parseInt(keyedBack) === parseInt(keyed) - 10,
    `${keyed}, ${keyedBack}`,
  );
  await app.exec(
    `document.querySelector('.preview .pages').dispatchEvent(new WheelEvent('wheel', { deltaY: -120, ctrlKey: true, bubbles: true, cancelable: true }));`,
  );
  await sleep(300);
  const wheeled = await zoomSaid();
  check('Ctrl with the wheel over the pages zooms them', parseInt(wheeled) === parseInt(keyedBack) + 10, `${keyedBack} → ${wheeled}`);
  await zoomTo('Fit the width');
  check('Fit the width in the menu fits them again', (await zoomSaid()) === 'Fit the width', await zoomSaid());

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
  await app.screenshot('preview-failure').catch(() => {});
  console.error('page errors:', await app.pageErrors().catch(() => []));
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
