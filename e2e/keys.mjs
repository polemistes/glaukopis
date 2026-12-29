// The keys: the sheet of them, and the palette of what can be done; Escape
// closes any menu, the text's right-click menu keeping the focus.

import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch();
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');

  // --- The sheet, by Ctrl+/ and by the keyboard in the row at the top ---
  await app.keys(['Control', '/']);
  await app.waitForText('dialog[open] h2', 'Keyboard shortcuts', 3000);
  await sleep(300);
  await app.screenshot('keys-1-sheet');
  const groups = await app.exec(`return Array.from(document.querySelectorAll('dialog[open] h3')).map((h) => h.textContent.trim())`);
  check('Ctrl+/ shows the keys, by where they hold', groups.includes('Everywhere') && groups.includes('In the diagram') && groups.includes('Writing'), groups.join(' | '));
  await app.press('Escape');
  await app.waitGone('dialog[open]');
  await app.click('[data-place="keys"]');
  await app.waitForText('dialog[open] h2', 'Keyboard shortcuts', 3000);
  check('and so does the keyboard in the row at the top', true);
  await app.press('Escape');
  await app.waitGone('dialog[open]');

  // --- The palette, in a document ---
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Wrath');
  await app.clickText('dialog footer button', 'Create');
  // A new document opens as text: the diagram is turned to.
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.keys(['Control', 'k']);
  await app.waitFor('dialog[open] .query', 3000);
  await sleep(200);
  await app.keys('refer');
  await sleep(150);
  await app.screenshot('keys-2-palette');
  const found = await app.exec(`return Array.from(document.querySelectorAll('dialog[open] li .label')).map((l) => l.textContent.trim())`);
  check('Ctrl+K finds what is to be done by its name, the list and the tab of the pane told apart', found[0] === 'The list of references' && found.includes('References'), found.join(' | '));
  for (let i = 0; i < found.indexOf('References'); i++) await app.press('ArrowDown');
  await app.press('Enter');
  await app.waitGone('dialog[open]');
  await app.waitFor('.panel[aria-label="References"]', 3000);
  check('and does it', true);

  await app.keys(['Control', 'k']);
  await app.waitFor('dialog[open] .query', 3000);
  await sleep(200);
  await app.keys('open or close the document pane');
  await app.press('Enter');
  await app.waitGone('dialog[open]');
  await sleep(300);
  check('what has no key is there as well', !(await app.exists('.panel[aria-label="References"]')));

  // Split view, from the palette, opens its menu at its button.
  await app.keys(['Control', 'k']);
  await app.waitFor('dialog[open] .query', 3000);
  await sleep(200);
  await app.keys('split view');
  await app.press('Enter');
  await app.waitGone('dialog[open]');
  await app.clickText('.menu [role^="menuitem"]', 'This element, as diagram and text');
  await sleep(300);
  check('Split view, from the palette, opens its menu', (await app.count('.pane')) === 2);

  await app.keys(['Control', 'k']);
  await app.waitFor('dialog[open] .query', 3000);
  await app.keys('nothing of the kind');
  await sleep(150);
  check('and says so when nothing answers', /No matching command/.test(await app.text('dialog[open] .list')));
  await app.press('Escape');
  await app.waitGone('dialog[open]');

  // --- The keys of a document go on as before, through the table ---
  await app.keys(['Control', 'Shift', 'h']);
  await app.waitFor('.history-panel', 3000);
  check('the keys of a document are done from the table', await app.exists('.side-tabs [aria-label="History"][aria-selected="true"]'));

  // --- Escape closes any menu: the text's right-click menu keeps the focus, and a menu closes whoever has it ---
  await app.keys(['Control', 'w']);
  await sleep(400);
  await app.view('text');
  await app.waitFor('.text-view .section .body', 5000);
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.keys('Sing, goddess, the wrath of Achilles.');
  await sleep(600);

  // --- Ctrl+Alt and a digit: the kind of paragraph the document type gives it ---
  const kindNow = () =>
    app.exec(`return document.querySelector('.text-view .section .body .prose > p')?.getAttribute('data-kind') ?? 'text'`);
  await app.keys(['Control', 'Alt', '3']);
  await sleep(400);
  check('Ctrl+Alt+3 makes the paragraph a point of a list in a plain document', (await kindNow()) === 'item', await kindNow());
  await app.keys(['Control', 'Alt', '0']);
  await sleep(400);
  check('and Ctrl+Alt+0 text again', (await kindNow()) === 'text', await kindNow());
  await app.keys(['Control', '/']);
  await app.waitForText('dialog[open] h2', 'Keyboard shortcuts', 3000);
  await sleep(300);
  const kindRows = await app.exec(
    `return Array.from(document.querySelectorAll('dialog[open] dt')).map((dt) => dt.textContent.trim() + ' ' + Array.from(dt.nextElementSibling.querySelectorAll('kbd')).map((k) => k.textContent.trim()).join(' '))`,
  );
  check(
    'the sheet lists the keys of the kinds by the kinds the document type gives them',
    kindRows.includes('Text Ctrl+Alt+0') && kindRows.some((r) => r.endsWith('Ctrl+Alt+3')) && !kindRows.some((r) => r.endsWith('Ctrl+Alt+1') || r.endsWith('Ctrl+Alt+2')),
    kindRows.filter((r) => r.includes('Ctrl+Alt+')).join(' | '),
  );
  await app.screenshot('keys-3-kinds');
  await app.press('Escape');
  await app.waitGone('dialog[open]');
  // Opened anew, the text is drawn without its editor, which the right press then makes.
  await app.openProject('Wrath');
  await app.waitFor('.text-view .section .body p', 8000);
  await sleep(600);
  await app.rightClick('.text-view .section .body p');
  await app.waitFor('.menu', 3000);
  await sleep(400);
  check(
    'the text’s right-click menu keeps the focus as the editor is made where it was pressed',
    await app.exec(`return !!document.activeElement?.closest('.menu')`),
    await app.exec(`return document.activeElement?.className ?? ''`),
  );
  await app.press('Escape');
  await sleep(300);
  check('and Escape closes it', !(await app.exists('.menu')));
  await app.rightClick('.text-view .section .body p');
  await app.waitFor('.menu', 3000);
  await sleep(300);
  await app.exec(`document.querySelector('.text-view .ProseMirror')?.focus()`);
  await sleep(100);
  await app.press('Escape');
  await sleep(300);
  check('Escape closes a menu where the text has the focus', !(await app.exists('.menu')));

  // --- Without the pointer: out of the text to the bar and back, out of the list, and never to nowhere ---
  const on = (css) => app.exec(`return !!document.activeElement?.closest(arguments[0])`, css);
  const go = (css) => app.exec(`document.querySelector(arguments[0]).focus()`, css);
  await app.click('.text-view .section .body p');
  await sleep(400);
  await app.keys(['Shift', 'F6']);
  await sleep(300);
  check('Shift+F6 goes from the text to the bar', await on('[data-bar]'));
  for (let i = 0; i < 6 && !(await on('[data-paragraph-kind]')); i++) await app.press('Tab');
  await app.press('Enter');
  await app.waitFor('.menu', 3000);
  const marked = () => app.exec(`return [...document.querySelectorAll('.menu .item')].findIndex((i) => i.classList.contains('active'))`);
  check('the first line of a menu that a key opened is marked', (await marked()) === 0, String(await marked()));
  await app.press('ArrowDown');
  await app.press('Enter');
  await sleep(400);
  check('where the tools act on the text, which has the cursor again', (await kindNow()) === 'quote' && (await on('.text-view .ProseMirror')), await kindNow());
  await app.press('Escape');
  await sleep(200);
  check('Escape leaves the writing, and the keys are the text’s still', await on('.text-view .scroller') && !(await on('.ProseMirror')));
  await app.press('Enter');
  await sleep(400);
  check('Enter goes in again', await on('.text-view .ProseMirror'));

  await go('[data-projects-sort]');
  await app.press('Tab');
  await app.press('Tab');
  check('Tab goes on from the buttons over the list to its rows', await on('[data-projects-pane] [role="treeitem"]'));
  await app.press('F6');
  check('and F6 out of the list, to the row at the top', await on('[data-top]'));

  await go('[data-path-files]');
  await app.press('Enter');
  await app.waitFor('.popover input', 3000);
  await app.keys(['Shift', 'Tab']);
  check('Tab goes round in what is open', await on('.popover'));
  await app.press('Escape');
  await sleep(300);
  check('and Escape gives the focus back to what opened it', await on('[data-path-files]'));

  await go('[data-crumb-last]');
  await app.keys(['Shift', 'F10']);
  // What the web view tells of the key, and the driver leaves out: a right click at the lower left corner, which is round.
  await app.exec(
    `const { left, bottom } = document.activeElement.getBoundingClientRect();
     const at = { clientX: left, clientY: bottom - 1, bubbles: true, cancelable: true };
     document.elementFromPoint(left, bottom - 1).dispatchEvent(new MouseEvent('contextmenu', at));`,
  );
  await app.waitFor('.menu', 3000);
  check('Shift+F10 has the menu of what has the focus', await on('.menu'));
  await app.press('Escape');
  await sleep(200);
  await app.press('Enter');
  await app.waitFor('[data-crumb-rename]', 3000);
  await app.press('Escape');
  await sleep(300);
  check('a name that is left as it was gives the focus to the name', await on('[data-crumb-last]'));
  await app.screenshot('keys-4-focus');

  // --- Undo in a plain field, which is of that field alone ---
  await app.click('.text-view .section .body p');
  await sleep(300);
  await app.keys(' A word more.');
  const body = () => app.exec(`return document.querySelector('.text-view .section .body').textContent.trim()`);
  await sleep(400);
  const stood = await body();
  const field = '[data-projects-pane] input[data-list-field]';
  const words = () => app.exec(`return document.querySelector(arguments[0]).value`, field);
  await app.click(field);
  await app.keys('wrath');
  await sleep(700);
  await app.keys(' of');
  await sleep(200);
  const steps = [await words()];
  for (const keys of [['Control', 'z'], ['Control', 'z'], ['Control', 'Shift', 'z'], ['Control', 'y'], ['Control', 'z'], ['Control', 'z'], ['Control', 'z']]) {
    await app.keys(keys);
    await sleep(120);
    steps.push(await words());
  }
  check(
    'Ctrl+Z takes back what was written in a field a step at a time, and Ctrl+Shift+Z and Ctrl+Y write it again',
    JSON.stringify(steps) === JSON.stringify(['wrath of', 'wrath', '', 'wrath', 'wrath of', 'wrath', '', '']),
    JSON.stringify(steps),
  );
  check('and never undoes in the text behind', (await body()) === stood && stood.endsWith('A word more.'), await body());

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('keys-failure').catch(() => {});
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
