// The languages: the interface in that of the system, which is Norwegian
// here; every view in Norwegian, with no English left in it; the language
// changed in the settings, at once; new texts written in the language of
// the system; and the languages of a map and of the document, from the menu
// of the map. Then the phone's own page (`glaukopis --phone`), in Norwegian
// too: the Inbox, its menu, a name asked, a document chosen and the menu
// over it, Move to…, the question before deleting, a document opened, a
// text written and the settings, with no English left in any.

import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, helpOffered, root, sleep } from './harness.mjs';
import { click, clickInto, drawn } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

// Words that English has and Norwegian has not. A few that Norwegian has
// as well ("element", "format", "note", "tekst") are not among them.
const ENGLISH =
  /\b(the|and|of|with|this|that|your|from|what|which|where|when|there|will|not|add|remove|delete|save|cancel|close|show|hide|new|name|text|maps?|projects?|library|references?|citations?|notes|snippets?|figures?|tables?|pictures?|images?|settings|search|words|pages?|documents?|preview|export|styles?|untitled|here|before|after|none|write|open|The|And|Of|With|This|That|Your|From|What|Which|Where|When|There|Add|Remove|Delete|Save|Cancel|Close|Show|Hide|New|Name|Text|Maps?|Projects?|Library|References?|Citations?|Notes|Figures?|Tables?|Pictures?|Images?|Settings|Search|Words|Pages?|Documents?|Preview|Export|Styles?|Untitled|Here|Before|After|None|Write|Open)\b/;

// What is shown of the writer's own: texts, names, references, and the names
// of styles, formats and fonts, which are names.
const DATA = [
  '.ProseMirror',
  '.prose',
  'select',
  'option',
  '.page',
  'code',
  'kbd',
  '.menu .shortcut',
  '.row .title',
  '.row .container',
  '.work .title',
  '.fonts',
  // The names of document types and of reference styles, and what the types say of themselves.
  '.template',
  '[data-style]',
  // The names of files in the tabs, the names of bookmarks, and the headings a PDF carries.
  '[data-viewer-tabs] .name',
  '[data-bookmark]',
  '[data-contents-page]',
].join(', ');

// Names that are English, and words that are quoted as they are written
// («and», which BibLaTeX puts between names).
const NAMES = /Library of Congress|«[^»]*»/g;

/** The words of the interface that are seen now, with those that look English. */
async function english(where, on = app) {
  const found = await on.exec(
    `const skip = arguments[0], names = new RegExp(arguments[2], 'g');
     const english = { test: (text) => new RegExp(arguments[1]).test(text.replace(names, '')) };
     const out = new Set();
     const seen = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
     const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
     for (let n = walker.nextNode(); n; n = walker.nextNode()) {
       const el = n.parentElement;
       if (!el || el.closest(skip) || !seen(el)) continue;
       const text = n.textContent.trim();
       if (text && english.test(text)) out.add(text);
     }
     for (const el of document.querySelectorAll('[aria-label], [title], [placeholder]')) {
       if (el.closest(skip) || !seen(el)) continue;
       for (const a of ['aria-label', 'title', 'placeholder']) {
         const text = el.getAttribute(a)?.trim();
         if (text && english.test(text)) out.add(a + ': ' + text);
       }
     }
     return [...out];`,
    DATA,
    ENGLISH.source,
    NAMES.source,
  );
  if (found.length) leftovers.push(`${where}: ${found.join(' | ')}`);
}
const leftovers = [];

/** Takes the first paragraph on the first page, or a thing there by the way to it; whether there is one. */
async function takeThing(steps) {
  const at = await app.execAsync(
    `const map = await window.__glaukopisPages.map(1);
     const is = (t) => t.kind === 'text' && (arguments[0] ? JSON.stringify(t.place.steps) === JSON.stringify(arguments[0]) : typeof t.place.steps[0] === 'object');
     const thing = map.boxes.filter((b) => b.carries === 'text').flatMap((b) => b.things).find(is);
     if (!thing) return null;
     const b = document.querySelector('[data-page="1"]').getBoundingClientRect();
     // A plain document stands on A4.
     const k = b.width / 595.28;
     return { x: b.left + (thing.x + 6) * k, y: b.top + (thing.y + 6) * k };`,
    steps,
  );
  if (!at) return false;
  await clickInto(app, at);
  return true;
}

/** Turns to a part of the open document settings, by the words of this language. */
async function settingsSection(name) {
  await app.clickText('dialog[open] .window nav button', name);
  await app.waitForText('dialog[open] .window .settings h3', name, 3000);
  await sleep(150);
}
async function closeSettings() {
  await app.clickText('dialog[open] footer button', 'Avbryt');
  await app.waitGone('dialog[open] .window nav', 5000);
  await sleep(150);
}

const app = await App.launch({ width: 1360, height: 900, env: { GLAUKOPIS_LANGUAGE: 'nb-NO' }, panel: true });
try {
  await app.installErrorHook();
  const bib = readFileSync(join(root, 'e2e/fixtures/sample.bib'), 'utf8');
  await app.execAsync(
    `const plan = await window.__TAURI_INTERNALS__.invoke('import_bib_text', { text: arguments[0] });
     await window.__TAURI_INTERNALS__.invoke('import_apply', { plan });`,
    bib,
  );
  await app.waitFor('[data-row-end] .place', 8000);
  await sleep(300);
  const places = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('[data-row-start] .place, [data-row-end] .place')).map((a) => a.getAttribute('aria-label'))`,
    );
  check(
    'the interface is in the language of the system',
    (await places()).join(' ') === `Startskjermen Listen ${helpOffered ? 'Hjelp ' : ''}Hurtigtaster Innstillinger`,
    (await places()).join(' '),
  );
  check('and the page says so', (await app.exec(`return document.documentElement.lang`)) === 'nb');
  await english('the documents');
  await app.screenshot('languages-1-projects');

  // ---- a document, its diagram and its text ----
  await app.clickText('button', 'Begynn på et dokument');
  await app.waitFor('dialog input');
  await english('a new document');
  await app.type('dialog input', 'Vreden');
  await app.clickText('dialog footer button', 'Opprett');
  // Et nytt dokument åpnes som tekst: diagrammet velges.
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await english('the diagram');
  await app.click('.diagram .node.root');
  await app.keys(['Alt', 'Shift', 'Enter']);
  await app.waitFor('.diagram .node.renaming .prose', 3000);
  await sleep(120);
  await app.keys('Første sang');
  await app.press('Enter');
  await app.waitGone('.diagram .node.renaming', 3000);
  await sleep(200);
  check(
    'an element is named in Norwegian, with its ø',
    (
      await app.exec(
        `return Array.from(document.querySelectorAll('.diagram .node')).map((n) => n.textContent.trim())`,
      )
    ).includes('Første sang'),
  );
  await app.rightClick('.diagram .node.root');
  await app.waitFor('.menu');
  await sleep(150);
  await english('the menu of an element');
  await app.screenshot('languages-2-diagram-menu');
  await app.press('Escape');
  await sleep(200);

  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await sleep(300);
  await english('the text');
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.keys('Vreden, gudinne, syng ');
  await app.keys('@');
  await app.waitFor('.picker input');
  await sleep(200);
  await english('the picker of references');
  await app.keys('nagy best');
  await sleep(300);
  await app.press('Enter');
  await app.waitFor('.editor .locator input');
  await sleep(200);
  await english('a citation');
  await app.screenshot('languages-3-citation');
  await app.press('Escape');
  await app.waitGone('.editor');
  await app.keys(['Control', 'Alt', 'f']);
  await app.waitFor('.note-panel');
  await sleep(200);
  await english('a note');

  // ---- the pages, with everything about what is taken of them ----
  await app.view('pages');
  await drawn(app);
  const paper = await app.exec(
    `const b = document.querySelector('[data-page="1"]').getBoundingClientRect(); return { x: Math.round(b.left + 8), y: Math.round(b.top + 200) };`,
  );
  await click(app, paper);
  await app.waitFor(app.panel.within('[data-setting]'));
  await english('the panel beside the pages');
  const everything = async (what) => {
    await sleep(500);
    await app.exec(
      `for (const one of document.querySelectorAll('${app.panel.within('[data-group-head][aria-expanded="false"]')}')) one.click();`,
    );
    await sleep(300);
    await english(`everything about ${what}`);
  };
  await everything('a page');
  await app.screenshot('languages-3b-everything');
  for (const what of ['title', 'text'])
    if (await takeThing(what === 'title' ? ['name'] : null)) await everything(what === 'title' ? 'a heading' : 'a paragraph');
  await app.press('Escape');
  await everything('the document');
  await app.press('Escape');
  // All pages, small, and the menu of a page there.
  await app.keys(['Control', 'Shift', 'a']);
  await app.waitFor('[data-all-pages]', 5000);
  await sleep(500);
  await english('all pages');
  await app.rightClick('[data-all-page="1"] button');
  await sleep(300);
  await english('the menu of a page');
  await app.screenshot('languages-3c-all-pages');
  await app.press('Escape');
  await sleep(200);
  await app.press('Escape');
  await app.waitGone('[data-all-pages]', 3000);
  await app.view('text');
  await sleep(400);
  await app.press('Escape');
  await sleep(200);
  // The menu of the element in view, by its name in the path, which the text does not show.
  await app.thisElement();
  await english('the menu of an element in the text');
  await app.press('Escape');
  await sleep(200);

  // ---- the kinds of file, and the settings of the document ----
  await app.keys(['Control', 'e']);
  await app.waitFor('dialog .kinds', 10000);
  await sleep(300);
  await english('the kinds of file a document is made as');
  // A PDF is asked what it is made for, and for a press which, and what the document lacks for it.
  await app.exec(
    `const pdf = document.querySelector('dialog .kinds input[value="pdf"]'); pdf.checked = true; pdf.dispatchEvent(new Event('change', { bubbles: true }));`,
  );
  await app.waitFor('dialog [data-pdf-for]', 5000);
  await app.clickText('dialog [data-pdf-for] [role="radio"]', 'Et trykkeri');
  await app.waitFor('dialog [data-past]', 30000);
  await sleep(300);
  await english('a PDF made for a printing press');
  await app.screenshot('languages-3b-for-a-press');
  await app.press('Escape');
  await app.waitGone('dialog[open]', 3000);
  // Document properties is a window, opened by its key.
  await app.keys(['Control', 'Shift', 'd']);
  await app.waitForText('dialog[open] h2', 'Dokumentegenskaper', 5000);
  await sleep(300);
  await english('the document settings');
  await app.screenshot('languages-4-details');
  await settingsSection('Dokumenttype');
  await english('the type in the document settings');
  await settingsSection('Referansestil');
  await english('the reference style in the document settings');
  // A new style is asked for in a window over this one.
  await app.click('dialog[open] [data-new-style]');
  await app.waitFor('[data-new-style-name]', 5000);
  await sleep(300);
  await english('a new reference style');
  await app.screenshot('languages-4c-new-style');
  await app.press('Escape');
  await app.waitGone('[data-new-style-name]', 5000);
  await settingsSection('Sjekkliste');
  await english('the checklist in the document settings');
  await settingsSection('Språk');
  await english('the language in the document settings');
  const written = await app.exec(`return document.querySelector('dialog select').value`);
  check('a new document is written in the language of the system', written === 'nb', written);
  await closeSettings();

  // ---- the language of the element in view and of the document, from the menu of the element ----
  // The language of the document is that of the document's own element; what
  // an element does not say is taken from the nearest that does.
  const chosen = () =>
    app.exec(`return Array.from(document.querySelectorAll('dialog select')).map((s) => s.value)`);
  const inherited = () =>
    app.exec(`return document.querySelector('dialog[open] .window .from')?.textContent.trim() ?? ''`);
  const choose = (value) =>
    app.exec(
      `const s = document.querySelector('dialog select');
       s.value = arguments[0]; s.dispatchEvent(new Event('change', { bubbles: true }));`,
      value,
    );
  // The languages are in the window of the document, which the menu of the element opens: of an element in it the
  // window is called Properties, which has no Norwegian words before all translations are made.
  const openLanguages = async (of = 'Properties') => {
    await app.thisElement(of === 'Properties' ? 'Properties…' : `${of} …`);
    await app.waitForText('dialog[open] h2', of, 5000);
    await settingsSection('Språk');
    await app.waitFor('dialog select');
    await sleep(200);
  };
  const up = async () => {
    await app.up();
    await sleep(300);
  };
  await app.thisElement();
  await english('the menu of the element in view');
  await app.closeMenu();
  await sleep(200);
  await openLanguages('Dokumentegenskaper');
  await english('the language of the document');
  check(
    'the document has the language of the system',
    JSON.stringify(await chosen()) === '["nb"]',
    JSON.stringify(await chosen()),
  );
  await app.screenshot('languages-4d-languages');
  await choose('nn');
  await sleep(200);
  check(
    'the language is written as it is chosen',
    JSON.stringify(await chosen()) === '["nn"]',
    JSON.stringify(await chosen()),
  );
  await closeSettings();
  // The first tree under the document takes its language, and is given one of its own.
  await app.openMap((await app.mapNames())[0]);
  await openLanguages();
  check(
    'the first tree takes the language of the document',
    JSON.stringify(await chosen()) === '[""]' && /nynorsk/i.test(await inherited()),
    JSON.stringify(await chosen()) + ' ' + (await inherited()),
  );
  await choose('en-GB');
  await sleep(200);
  await closeSettings();
  // Up to the document, and a new element made under it, in the language of the document.
  await up();
  await app.thisElement('Legg til underelement');
  await sleep(300);
  await app.keys('Annen sang');
  await app.press('Enter');
  await sleep(500);
  await app.openMap('Annen sang');
  await openLanguages();
  check(
    'a new element is written in the language of the document',
    JSON.stringify(await chosen()) === '[""]' && /nynorsk/i.test(await inherited()),
    JSON.stringify(await chosen()) + ' ' + (await inherited()),
  );
  await closeSettings();
  // The first tree keeps the language it was given; the document is put back as it was.
  await up();
  await app.openMap('Første sang');
  await openLanguages();
  check(
    'the first tree keeps the language it was given',
    JSON.stringify(await chosen()) === '["en-GB"]',
    JSON.stringify(await chosen()),
  );
  await choose('');
  await sleep(200);
  await closeSettings();
  await up();
  await openLanguages('Dokumentegenskaper');
  await choose('nb');
  await sleep(200);
  await closeSettings();

  // ---- the history of the document ----
  await app.keys(['Control', 'Shift', 'h']);
  await app.waitFor('.history-panel', 8000);
  await sleep(300);
  await english('the history, before it is kept');
  await app.clickText('.history-panel button', 'Ta vare på historikken');
  await app.waitFor('.history-panel .moments li', 15000);
  await sleep(400);
  await english('the moments of the history');
  const wheel = '.history-panel .tools button[aria-label="Innstillinger for historikken"]';
  await app.click(wheel);
  await app.waitFor('.history-panel input[type="number"]', 8000);
  await sleep(300);
  await english('the settings of the history');
  await app.screenshot('languages-4b-history');
  await app.click(wheel);
  await app.waitFor('.history-panel .moments li', 8000);
  await app.click('.history-panel .moments li button');
  await app.waitFor('.past', 15000);
  await sleep(600);
  await english('the map as it was');
  await app.clickText('.past .bar button', 'Tilbake til nå');
  await app.waitGone('.past', 8000);
  await app.keys(['Control', 'Shift', 'h']);
  await sleep(300);

  // ---- the changes to review ----
  await app.keys(['Control', 'Shift', 'e']);
  await app.waitFor('.review-panel', 8000);
  await sleep(600);
  await english('the panel of changes, with nothing to review');
  // One person alone writes here, so it is their own changes that are shown.
  await app.exec(`window.__glaukopisHistory.review.setOwn(true);`);
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.press('End');
  await app.keys(' Og vreden ble til sorg.');
  await app.waitFor('.review-panel .list li', 20000);
  await sleep(800);
  await english('a change to review');
  await app.click('.review-panel .since');
  await app.waitFor('.menu', 5000);
  await sleep(300);
  await english('the moments to review from');
  await app.press('Escape');
  await sleep(300);
  if (await app.exists('.review-panel .versions-toggle')) {
    await app.click('.review-panel .versions-toggle');
    await app.waitFor('.review-panel .versions li, .review-panel .versions .quiet', 10000);
    await sleep(400);
    await english('the history of a change');
  }
  await app.screenshot('languages-4c-review');
  await app.keys(['Control', 'Shift', 'e']);
  await app.waitGone('.review-panel', 5000);
  await sleep(300);

  // ---- the list of documents and the start screen ----
  await app.home();
  await sleep(700);
  await english('the start screen, with the list of documents');
  await app.click('[data-projects-new]');
  await app.waitFor('.menu', 3000);
  await sleep(300);
  await english('the menu of the plus at the head of the list');
  await app.press('Escape');
  await sleep(200);
  await app.click('[data-projects-new]');
  await app.waitFor('.menu', 3000);
  await app.click('.menu [role^="menuitem"]:nth-of-type(2)');
  await app.waitFor('dialog input', 3000);
  await app.type('dialog input', 'Gresk');
  await app.click('dialog footer button:last-child');
  await app.waitFor('[data-projects-pane] .row.folder', 3000);
  await sleep(300);
  await english('a folder made in the list, and its message');
  await app.rightClick('[data-projects-pane] .row.folder');
  await app.waitFor('.menu', 3000);
  await sleep(300);
  await english('the menu of a folder in the list');
  await app.press('Escape');
  await sleep(200);
  await app.rightClick('[data-projects-pane] .row.project');
  await app.waitFor('.menu', 3000);
  await sleep(300);
  await english('the menu of a document in the list');
  await app.clickText('.menu [role^="menuitem"]', 'Legg til i favoritter');
  await app.waitFor('[data-projects-pane] [data-favourites]', 3000);
  await app.waitFor('[data-start-favourites]', 3000);
  await sleep(300);
  await english('the favourites in the list and on the start screen');
  await app.screenshot('languages-4d-list');
  await app.keys(['Control', '/']);
  await sleep(500);
  await english('the keys, from the start screen');
  await app.press('Escape');
  await sleep(300);

  // ---- the library, the pictures, the settings ----
  await app.go('#/library');
  await app.waitFor('.reference-row, .row', 8000);
  await sleep(300);
  await app.click('.reference-row, .row');
  await sleep(500);
  await english('the library');
  await app.screenshot('languages-5-library');
  await app.go('#/files');
  await sleep(500);
  await english('the files of the library');
  // An image edited: the row, the crop and the question on leaving.
  const owl = (
    await app.execAsync(
      `return await window.__TAURI_INTERNALS__.invoke('files_take_in', { paths: [arguments[0]], folder: null, structure: false, ticket: null });`,
      join(root, 'resources/brand/owl.png'),
    )
  ).files[0];
  await app.execAsync(`window.__glaukopisViewer.show(arguments[0]);`, owl.hash);
  await app.waitFor('[data-tabs-side] [data-viewer-edit]', 10000);
  await app.click('[data-tabs-side] [data-viewer-edit]');
  await app.waitFor('[data-edit-row]', 8000);
  await app.click('[data-edit-crop]');
  await app.execAsync(`window.__glaukopisImageEditing.set({ brightness: 120 });`);
  await sleep(400);
  await english('the editing of an image');
  await app.click('[data-edit-cancel]');
  await app.waitFor('dialog', 3000);
  await sleep(300);
  await english('the question on leaving an edit');
  await app.clickText('dialog footer button', 'Gå ut');
  await app.waitGone('[data-edit-row]', 3000);
  // The sources in tabs: a tab's menu, and the bookmarks and contents of a PDF.
  const pdf = (
    await app.execAsync(
      `return await window.__TAURI_INTERNALS__.invoke('files_take_in', { paths: [arguments[0]], folder: null, structure: false, ticket: null });`,
      join(root, 'e2e/fixtures/structure.pdf'),
    )
  ).files[0];
  await app.execAsync(`window.__glaukopisViewer.show(arguments[0]);`, pdf.hash);
  await app.waitFor('[data-tabs-side] [data-viewer-places]:not(:disabled)', 10000);
  await app.click('[data-tabs-side] [data-tab-menu]');
  await sleep(300);
  await english('the menu of a tab');
  await app.press('Escape');
  await sleep(200);
  await app.click('[data-tabs-side] [data-viewer-places]');
  await app.waitFor('[data-viewer-places-list]', 3000);
  await sleep(300);
  await english('the bookmarks and contents');
  await app.screenshot('languages-5a-places');
  await app.press('Escape');
  await sleep(200);
  await app.go('#/files');
  await sleep(500);
  // The search through everything is the field of the list of documents: its menu, and what it finds.
  await app.keys(['Control', 'Shift', 'F']);
  await sleep(500);
  await app.click('[data-projects-pane] [data-list-field-menu]').catch(() => {});
  await sleep(300);
  await english('the menu of what the field of the list searches');
  await app.press('Escape');
  await sleep(200);
  await app.exec(`document.querySelector('[data-projects-pane] input[data-list-field]')?.focus()`);
  await app.keys('e');
  await sleep(2000);
  await english('the search through everything');
  await app.screenshot('languages-5b-search');
  await app.press('Escape');
  await sleep(200);
  await app.keys(['Control', ',']);
  await app.waitForText('h2', 'Språk');
  await sleep(300);
  await english('the settings');
  check('no English is left in what was seen', leftovers.length === 0, leftovers.join(' ‖ '));

  // ---- the settings change the language at once ----
  const selects = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('.field')).filter((f) => f.querySelector('select')).map((f) => ({ label: f.querySelector('label')?.textContent.trim(), value: f.querySelector('select').value, shown: f.querySelector('select').selectedOptions[0]?.textContent.trim() }))`,
    );
  const before = await selects();
  const language = before.find((s) => s.label === 'Grensesnittet');
  const texts = before.find((s) => s.label === 'Språk for nye tekster');
  check(
    'the interface is as the system, and says what that is',
    language?.value === 'system' && language?.shown === 'Som systemet (Norsk bokmål)',
    JSON.stringify(language),
  );
  check(
    'and so are new texts',
    texts?.value === 'system' && /bokmål/i.test(texts?.shown ?? ''),
    JSON.stringify(texts),
  );
  await app.screenshot('languages-6-settings');

  await app.exec(
    `const f = Array.from(document.querySelectorAll('.field')).find((f) => f.querySelector('label')?.textContent.trim() === 'Grensesnittet');
     const s = f.querySelector('select'); s.value = 'en'; s.dispatchEvent(new Event('change', { bubbles: true }));`,
  );
  await sleep(300);
  check(
    'English is chosen, and the interface changes at once',
    (await places()).join(' ') === `Start screen The list ${helpOffered ? 'Help ' : ''}Keyboard shortcuts Settings`,
    (await places()).join(' '),
  );
  check('the page says so', (await app.exec(`return document.documentElement.lang`)) === 'en');
  check(
    'and the settings themselves',
    (await app.exists('dialog .settings h2')) &&
      (await app.text('dialog header h2')) === 'Settings',
    await app.text('dialog header h2'),
  );
  await sleep(500);
  const kept = JSON.parse(readFileSync(join(app.dataDir, 'settings.json'), 'utf8'));
  check('what was chosen is kept', kept.language === 'en', JSON.stringify(kept.language));

  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('languages-failure').catch(() => {});
} finally {
  await app.close();
}

// ---- the phone's page ----
const phoneData = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-phone-'));
const laid = join(phoneData, 'notebook', 'inbox', `${Date.now()}-a1b2c3d4`);
mkdirSync(laid, { recursive: true });
writeFileSync(join(laid, 'item.json'), JSON.stringify({ kind: 'shared', title: '', when: new Date().toISOString(), text: 'Ugler på taket', app: 'Firefox' }));
let phone;
try {
  leftovers.length = 0;
  phone = await App.launch({ args: ['--phone'], dataDir: phoneData, keepData: true, width: 412, height: 915, env: { GLAUKOPIS_LANGUAGE: 'nb-NO' } });
  await phone.installErrorHook();
  await phone.waitFor('[data-phone-row^="d:"]', 15000);
  await phone.exec(`document.querySelector('[data-phone-row^="d:"]').click()`);
  await phone.waitFor('[data-phone-document]', 8000);
  await sleep(500);
  await english('the phone: a document opened', phone);
  await phone.exec(`window.__glaukopisPhone.back()`);
  await phone.waitFor('[data-phone-inbox]', 8000);
  await sleep(300);
  await english('the phone: the Inbox', phone);
  await phone.click('[data-phone-inbox-more]');
  await phone.waitFor('.menu', 3000);
  await english('the phone: the menu of the Inbox', phone);
  await phone.click('.menu [role^="menuitem"]');
  await phone.waitFor('[data-phone-name-field]', 5000);
  await sleep(300);
  await english('the phone: a name asked', phone);
  await phone.press('Escape');
  await phone.waitGone('[data-phone-name-field]', 5000).catch(() => {});
  await phone.exec(`const r = document.querySelector('[data-phone-row^="d:"]'); r.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));`);
  await phone.waitFor('[data-phone-choosing]', 5000);
  await english('the phone: a document chosen', phone);
  await phone.click('[data-phone-chosen-more]');
  await phone.waitFor('.menu', 3000);
  await english('the phone: the menu over what is chosen', phone);
  await phone.press('Escape');
  await sleep(300);
  await phone.click('[data-phone-move]');
  await phone.waitFor('[data-phone-move-sheet]', 5000);
  await sleep(300);
  await english('the phone: Move to', phone);
  await phone.press('Escape');
  await phone.waitGone('[data-phone-move-sheet]', 5000).catch(() => {});
  await phone.click('[data-phone-delete]');
  await phone.waitFor('dialog[open]', 5000);
  await sleep(500);
  await english('the phone: the question before deleting', phone);
  await phone.screenshot('languages-7-phone-delete');
  await phone.press('Escape');
  await phone.waitGone('dialog[open]', 5000).catch(() => {});
  await phone.click('[data-phone-choosing-end]').catch(() => {});
  await phone.click('[data-phone-write]');
  await phone.waitFor('[data-phone-write-place]', 8000);
  await sleep(500);
  await english('the phone: a text written', phone);
  await phone.exec(`window.__glaukopisPhone.back()`);
  await phone.click('[data-phone-settings-open]');
  await phone.waitFor('[data-phone-settings]', 5000);
  await sleep(300);
  await english('the phone: the settings', phone);
  await phone.screenshot('languages-8-phone-settings');
  check('no English is left in the phone\'s page', leftovers.length === 0, leftovers.join(' ‖ '));
  const errors = await phone.pageErrors();
  check('no errors in the phone\'s page', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the phone\'s part ran to its end', false, String(error.message ?? error));
  await phone?.screenshot('languages-phone-failure').catch(() => {});
} finally {
  await phone?.close().catch(() => {});
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
