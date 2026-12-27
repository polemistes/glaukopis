// Spelling: misspelt words are underlined as they are written, in English and
// in Norwegian, and not those that are right; the menu of a word puts in what
// it may be, adds it to one's words, or ignores it in the document; F7 finds
// the next; a note is checked; and the underline is there in text that is
// drawn without an editor. The button of spelling in the bar opens its menu:
// Check spelling turns it off and on, and Case sensitive
// turned off lets a name written in small letters be right.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';

// The dictionaries are imported, from the packages that
// scripts/make-language-packages.py makes.
const packages = join(root, 'packaging/languages/out');
const DICTIONARIES = ['en_US', 'en_GB', 'nb_NO', 'nn_NO'];
if (!existsSync(join(packages, 'languages.txt'))) {
  console.error('No language packages: run scripts/make-language-packages.py first.');
  process.exit(1);
}

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** How WebDriver names an element that is returned from the page. */
const ELEMENT = 'element-6066-11e4-a52e-4f735466cecf';
/** The key F7, as WebDriver names it. */
const F7 = '\uE037';

const app = await App.launch({ width: 1360, height: 900 });

/** The misspelt words underlined in the editors within a selector, in order. */
const underlined = (within = '.text-view') =>
  app.exec(
    `return Array.from(document.querySelectorAll(arguments[0] + ' .misspelt')).map((e) => e.textContent)`,
    within,
  );

/** The words underlined in text that is drawn without an editor. */
const drawnUnderlined = () =>
  app.exec(
    `return Array.from(document.querySelectorAll('.text-view .static .misspelt')).map((e) => e.textContent)`,
  );

async function until(what, fn, ms = 10000) {
  const start = Date.now();
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(120);
  }
}

/** Right-clicks the first underlined word that reads so. */
async function rightClickWord(word, within = '.text-view') {
  const el = await app.exec(
    `return Array.from(document.querySelectorAll(arguments[1] + ' .misspelt')).find((e) => e.textContent === arguments[0]) || null`,
    word,
    within,
  );
  if (!el) throw new Error(`no underlined “${word}”`);
  await app.rightClick(el[ELEMENT]);
}

const menuItems = () =>
  app.exec(
    `return Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).map((e) => e.textContent.trim())`,
  );

/** Right-clicks a point of the window, as the harness right-clicks an element. */
async function rightClickAt(x, y) {
  await app.exec(
    `const [x, y] = arguments;
     const common = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, screenX: x, screenY: y, view: window };
     const send = (event) => document.elementFromPoint(x, y)?.dispatchEvent(event);
     send(new PointerEvent('pointerdown', { ...common, button: 2, buttons: 2, pointerType: 'mouse', isPrimary: true }));
     send(new MouseEvent('mousedown', { ...common, button: 2, buttons: 2 }));
     send(new MouseEvent('contextmenu', { ...common, button: 2, buttons: 2 }));
     send(new PointerEvent('pointerup', { ...common, button: 2, buttons: 0, pointerType: 'mouse', isPrimary: true }));
     send(new MouseEvent('mouseup', { ...common, button: 2, buttons: 0 }));`,
    x,
    y,
  );
}

async function newProject(name) {
  await app.home();
  await app.beginProject();
  await app.type('dialog input', name);
  await app.clickText('dialog footer button', 'Create');
  // A new document opens as text: the diagram is turned to.
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(300);
}

try {
  await app.installErrorHook();
  await app.execAsync(
    `const invoke = window.__TAURI_INTERNALS__.invoke, [server, names] = arguments;
     const { packages } = await invoke('languages_offered', { server });
     for (const offered of packages.filter((p) => p.kind === 'spelling' && names.includes(p.name)))
       await invoke('languages_install', { server, offered });`,
    packages,
    DICTIONARIES,
  );

  // ---- the settings list the dictionaries ----
  await app.keys(['Control', ',']);
  await app.waitFor('[data-dictionaries] li', 8000);
  const tags = await app.exec(
    `return Array.from(document.querySelectorAll('[data-dictionaries] li[data-source="imported"]')).map((l) => l.dataset.language)`,
  );
  check(
    'the settings list the dictionaries that were imported',
    [...tags].sort().join(' ') === 'en_GB en_US nb_NO nn_NO',
    tags.join(' '),
  );
  await app.screenshot('spelling-1-settings');

  // ---- English ----
  await newProject('The wrath');
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section');
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.keys(
    'The wrath of Achilles is recieved by teh gods of Glaukopis, and its colour is dark. ',
  );
  await until('the misspelt words to be underlined', async () => (await underlined()).length >= 4);
  let words = await underlined();
  // A new map is in American English, where "colour" is British.
  check(
    'the misspelt words are underlined, and those that are right are not',
    words.join(' ') === 'recieved teh Glaukopis colour',
    words.join(' '),
  );
  const style = await app.exec(
    `const s = getComputedStyle(document.querySelector('.text-view .misspelt'));
     return s.textDecorationStyle + ' ' + s.textDecorationLine;`,
  );
  check('with a wavy line', /wavy/.test(style) && /underline/.test(style), style);
  await app.screenshot('spelling-2-english');
  await app.setTheme('dark');
  await sleep(200);
  await app.screenshot('spelling-2b-english-dark');
  await app.setTheme('light');

  // The word at the cursor is left alone while it is written.
  await app.keys('Achilees');
  await sleep(600);
  check('the word being written is not underlined', !(await underlined()).includes('Achilees'));
  await app.keys(' ');
  await until('the word to be underlined when it is left', async () =>
    (await underlined()).includes('Achilees'),
  );
  check('and is, when it is left', true);

  // What it may be.
  await rightClickWord('recieved');
  await app.waitFor('.menu [role^="menuitem"]', 4000);
  await until('what it may be', async () => (await menuItems()).includes('received'));
  const items = await menuItems();
  check('the menu of a word says what it may be', items[0] === 'received', items.join(' | '));
  check(
    'and offers to add it, and to ignore it',
    items.includes('Add to my words') && items.includes('Ignore in this document'),
  );
  await app.screenshot('spelling-3-menu');
  await app.clickText('.menu [role^="menuitem"]', 'received');
  await until('the word to be put in', async () =>
    (await app.text('.text-view .section .body')).includes('is received by'),
  );
  check('what is chosen is put in its place', !(await underlined()).includes('recieved'));

  // Added to one's own words: kept, and right everywhere.
  await rightClickWord('Glaukopis');
  await app.waitFor('.menu [role^="menuitem"]', 4000);
  await app.clickText('.menu [role^="menuitem"]', 'Add to my words');
  await until('the word to be right', async () => !(await underlined()).includes('Glaukopis'));
  const own = join(app.dataDir, 'words', 'en.txt');
  await until(
    'the word to be kept',
    async () => existsSync(own) && readFileSync(own, 'utf8').includes('Glaukopis'),
  );
  check('a word added to one’s words is right, and is kept', true);

  // Ignored in the document.
  await rightClickWord('colour');
  await app.waitFor('.menu [role^="menuitem"]', 4000);
  await app.clickText('.menu [role^="menuitem"]', 'Ignore in this document');
  await until('the word to be ignored', async () => !(await underlined()).includes('colour'));
  check('a word ignored in the document is not underlined', true);

  // F7 goes to the next misspelt word, and opens its menu.
  await app.click('.text-view .section .body');
  await app.keys(['Control', 'Home']);
  await app.keys([F7]);
  await until('the menu of the next misspelt word', async () => (await menuItems())[0] === 'the');
  await app.press('Escape');
  await app.waitGone('.menu');
  const selected = await app.exec(`return window.getSelection().toString()`);
  check(
    'F7 opens the menu of the next misspelt word, which it selects',
    selected === 'teh',
    selected,
  );
  await app.keys([F7]);
  await until('the menu of the one after it', async () => (await menuItems())[0] === 'Achilles');
  await app.press('Escape');
  await app.waitGone('.menu');
  const after = await app.exec(`return window.getSelection().toString()`);
  check('and F7 again goes on to the next', after === 'Achilees', after);

  // ---- drawn without an editor ----
  // Opened anew, the text is drawn, and not written, until it is clicked.
  await app.openProject('The wrath');
  await app.waitFor('.diagram .node.root, .text-view .section', 8000);
  if (!(await app.exists('.text-view .section'))) await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section .body .static', 8000);
  const drawn = await until('the words to be marked', async () => {
    const words = await drawnUnderlined();
    return words.length ? words : null;
  });
  check(
    'in text drawn without an editor, misspelt words are underlined',
    drawn.includes('teh') &&
      drawn.includes('Achilees') &&
      !drawn.includes('Glaukopis') &&
      !drawn.includes('colour'),
    drawn.join(' '),
  );
  await app.screenshot('spelling-4-drawn');
  // Its menu, where it stands.
  const at = await app.exec(
    `const r = Array.from(document.querySelectorAll('.text-view .static .misspelt')).find((e) => e.textContent === 'teh').getBoundingClientRect();
     return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`,
  );
  await rightClickAt(at.x, at.y);
  await until('the menu of the drawn word', async () => (await menuItems()).includes('the'));
  await app.clickText('.menu [role^="menuitem"]', 'the');
  await until('the word to be put in there', async () =>
    (await app.text('.text-view .section .body')).includes('by the gods'),
  );
  check('its menu puts in what is chosen', true);

  // ---- the settings ----
  const openWrath = async () => {
    await app.openProject('The wrath');
    await app.waitFor('.text-view .section .body .static', 8000);
    await sleep(800);
  };
  // Not by Ctrl+, from the text, which lowers the writing there.
  // The settings are a window over the view; Ctrl+1, in newProject, closes it.
  await app.click('[data-place="settings"]');
  await sleep(500);
  await app.click('[data-manage-words]');
  await app.waitFor('[data-words="en"] li', 8000);
  const listed = await app.exec(
    `return Array.from(document.querySelectorAll('[data-words="en"] li')).map((l) => l.textContent.trim())`,
  );
  check(
    'one’s own words are listed in the settings',
    listed.join(' ') === 'Glaukopis',
    listed.join(' '),
  );
  await app.click('[data-words="en"] li button[aria-label="Take away “Glaukopis”"]');
  await until(
    'the word to be taken away',
    async () => !readFileSync(own, 'utf8').includes('Glaukopis'),
  );
  await until('the list to be read again', async () => !(await app.exists('[data-words="en"] li')));
  check('and can be taken away', true);
  // The words ignored in the document that is open stand in the same list.
  const ofDocument = await app.exec(
    `const select = document.querySelector('[data-own-words] select');
     const group = select.querySelector('optgroup');
     select.value = group.querySelector('option').value;
     select.dispatchEvent(new Event('change', { bubbles: true }));
     return group.label + ' ' + group.textContent.trim();`,
  );
  const ignored = await until('the ignored words', async () =>
    app.exec(`return document.querySelector('[data-words^="document:"] li')?.textContent.trim()`),
  );
  check('a word ignored in the document stands there too', ofDocument === 'Ignored in The wrath (1)' && ignored === 'colour', `${ofDocument}: ${ignored}`);
  await app.screenshot('spelling-8-ignored');
  await app.click('[data-words^="document:"] li button');
  await until('it to be taken back', async () => !(await app.exists('[data-words^="document:"] li')));
  await app.click('[data-close-words]');
  await app.waitGone('[data-own-words]', 3000);
  await app.click(
    '[role="radiogroup"][aria-label="Check spelling as you write"] button[aria-label="Off"]',
  );
  await openWrath();
  check(
    'with checking turned off, nothing is underlined',
    (await drawnUnderlined()).length === 0 && (await underlined()).length === 0,
  );
  await app.click('[data-place="settings"]');
  await sleep(500);
  await app.click(
    '[role="radiogroup"][aria-label="Check spelling as you write"] button[aria-label="On"]',
  );
  await openWrath();
  const again = await until('the words to be marked again', async () => {
    const words = await drawnUnderlined();
    return words.includes('Glaukopis') ? words : null;
  });
  check(
    'turned on again, it is; and a word taken away from one’s words, or ignored no more, is wrong again',
    again.includes('Achilees') && again.includes('colour'),
    again.join(' '),
  );

  // The menu of spelling in the bar of the side turns it off and on as well.
  const button = '[data-bar] button[data-spelling]';
  /** The items of the menu of spelling, each with ✓ where it is ticked. */
  const spellingMenu = async () => {
    await app.click(button);
    await app.waitFor('.menu [role^="menuitem"]', 3000);
    await sleep(150);
    return app.exec(
      `return Array.from(document.querySelector('.menu').querySelectorAll(':scope [role^="menuitem"]')).map((m) => (m.querySelector('.label')?.textContent.trim() ?? m.textContent.trim()) + (m.querySelector('svg.lucide-check') ? ' ✓' : ''))`,
    );
  };
  const offered = await spellingMenu();
  check(
    'the button of spelling in the bar opens a menu: on, case sensitive, the two languages',
    ['Check spelling ✓', 'Case sensitive ✓', 'Language of the document', 'Language of the selection'].every((w) => offered.includes(w)),
    JSON.stringify(offered),
  );
  check(
    'the button is lit while spelling is on',
    await app.exec(`return document.querySelector(arguments[0]).classList.contains('on')`, button),
  );
  await app.clickText('.menu [role^="menuitem"]', 'Check spelling');
  await until(
    'nothing to be underlined',
    async () => (await drawnUnderlined()).length === 0 && (await underlined()).length === 0,
  );
  check(
    'Check spelling turns the checking off, and the button is no longer lit',
    !(await app.exec(`return document.querySelector(arguments[0]).classList.contains('on')`, button)),
  );
  await spellingMenu();
  await app.clickText('.menu [role^="menuitem"]', 'Check spelling');
  await until('the words to be marked again', async () =>
    (await drawnUnderlined()).includes('Achilees'),
  );
  check('and on again', true);

  // Case: a name written in small letters is wrong, held to case; not held to it, right (a poem in small letters).
  // The text is drawn without an editor until it is clicked: the editor is waited for.
  await app.click('.text-view .section .body');
  await app.waitFor('.text-view .section .body .ProseMirror', 8000);
  await sleep(400);
  await app.exec(`document.querySelector('.text-view .section .body .ProseMirror').focus(); return null;`);
  await app.keys(['Control', 'End']);
  await app.keys(' london ');
  await until('london underlined', async () => (await underlined()).includes('london'), 15000);
  check('held to case, a name in small letters is wrong', (await underlined()).includes('london'));
  await spellingMenu();
  await app.clickText('.menu [role^="menuitem"]', 'Case sensitive');
  // The words are asked anew: what is wrong still comes back underlined, the name does not.
  await until('london no longer underlined', async () => {
    const words = await underlined();
    return !words.includes('london') && words.includes('Achilees');
  }, 15000).catch(() => {});
  check(
    'not held to case, it is right, and a word misspelt is wrong still',
    !(await underlined()).includes('london') && (await underlined()).includes('Achilees'),
    (await underlined()).join(' '),
  );
  await spellingMenu();
  await app.clickText('.menu [role^="menuitem"]', 'Case sensitive');
  await until('london underlined again', async () => (await underlined()).includes('london'), 15000);
  check('held to case again, it is wrong again', (await underlined()).includes('london'));

  // ---- Norwegian ----
  await newProject('Vreden');
  await app.openAbout('Language');
  await app.documentChoose('Language of the text', 'nb');
  await app.closeAbout();
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section');
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.keys(
    'Kaffemaskinreparatøren så verdens største bokhylle, men forsjell var det ikke. Det gjor ingenting. ',
  );
  await until('the misspelt Norwegian words', async () => (await underlined()).length >= 2, 15000);
  words = await underlined();
  check(
    'in Norwegian, compounds and genitives are right, and misspelt words are not',
    words.join(' ') === 'forsjell gjor',
    words.join(' '),
  );
  await rightClickWord('forsjell');
  await app.waitFor('.menu [role^="menuitem"]', 4000);
  await until('what it may be', async () => (await menuItems()).includes('forskjell'), 8000);
  check(
    'what a Norwegian word may be',
    (await menuItems())[0] === 'forskjell',
    (await menuItems()).join(' | '),
  );
  await app.screenshot('spelling-5-norwegian');
  await app.press('Escape');

  // A note is checked in the language of its map.
  await app.click('.text-view .section .body');
  await app.keys(['Control', 'End']);
  await app.keys(['Control', 'Alt', 'f']);
  await app.waitFor('.note-panel .prose', 4000);
  await app.keys('Et notat med feill.');
  await app.keys(['Control', 'Home']);
  await until('the note to be checked', async () =>
    (await underlined('.note-panel')).includes('feill'),
  );
  check(
    'the text of a note is checked',
    (await underlined('.note-panel')).join(' ') === 'feill',
    (await underlined('.note-panel')).join(' '),
  );
  await app.screenshot('spelling-6-note');
  await app.press('Escape');
  await app.waitGone('.note-panel');

  // A language without a dictionary: nothing is underlined, and F7 says why.
  await app.openAbout('Language');
  await app.documentChoose('Language of the text', 'la');
  await app.closeAbout();
  await until('the underlines to go', async () => (await underlined()).length === 0);
  await app.click('.text-view .section .body');
  await app.keys([F7]);
  await until('what F7 says', async () => (await menuItems()).length > 0);
  const said = await app.exec(`return document.querySelector('.menu').textContent.trim()`);
  check(
    'in a language without a dictionary nothing is underlined, and F7 says why',
    /no dictionary for Latin/.test(said),
    said,
  );
  await app.screenshot('spelling-7-latin');
  await app.press('Escape');

  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('spelling-failure').catch(() => {});
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
