// An element is folded away in the text, its own text and what is under
// it; it is as it was left when the document is opened again; and all that
// is folded under an element is opened at once. A folded element is marked
// by a small … at the end of its name, with nothing under it, and the mark
// opens it. What is folded away is no part of how far the text is scrolled.
// The element in view has no name over its text, and is named by the last
// crumb of the path; its menu is opened there (record 0181).

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

async function until(what, fn, ms = 8000) {
  const start = Date.now();
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(120);
  }
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const data = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-'));
writeFileSync(
  join(desk, 'book.md'),
  `---
title: The book
---

Before the parts.

# One

The first part, of seven words.

## One A

Under the first, four words.

### One A i

Deepest of all, five words.

## One B

Beside it.

# Two

The second part.

## Two A

Under the second.

# Three

The third part, alone.
`,
);

const ALL = ['The book', 'One', 'One A', 'One A i', 'One B', 'Two', 'Two A', 'Three'];

let app = await App.launch({ width: 1360, height: 900, dataDir: data });
try {
  await app.installErrorHook();
  const drop = (paths, x, y) =>
    app.execAsync(
      `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
       const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
       await emit('tauri://drag-enter', { paths: arguments[0], position });
       await emit('tauri://drag-over', { position });
       await emit('tauri://drag-drop', { paths: arguments[0], position });`,
      paths,
      x,
      y,
    );
  /** The name of a section: of the element in view, which has no name over its text, the last crumb of the path's (record 0181). */
  const nameOf = `((s) => s.classList.contains('level-0') ? (${app.path}?.querySelector('[data-crumb-last] .name')?.textContent ?? '').trim() : (s.querySelector('.heading .prose.title')?.textContent ?? '').trim())`;
  /** The names of the elements that are shown, in the order of the text. */
  const shown = () =>
    app.exec(`return Array.from(document.querySelectorAll('.text-view .section')).map(${nameOf})`);
  /** The elements that are folded, by their names, each marked so at the end of its name. */
  const folded = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('.text-view .section[data-folded]')).map((s) => (s.querySelector('.heading .prose.title')?.textContent ?? '').trim() + (s.querySelector('.heading .named > .more') ? ' …' : ''))`,
    );
  const section = (name) =>
    app.exec(
      `const s = Array.from(document.querySelectorAll('.text-view .section')).find((s) => ${nameOf}(s) === arguments[0]);
       if (!s) return null; s.dataset.named = arguments[0]; s.scrollIntoView({ block: 'center' }); return s.dataset.section;`,
      name,
    );
  const fold = async (name, shift = false) => {
    await section(name);
    await sleep(120);
    if (!shift) {
      // With the pointer, as a hand does it.
      await app.click(`.text-view .section[data-named="${name}"] > .gutter .fold`);
      await sleep(250);
      return;
    }
    await app.exec(
      `document.querySelector('.text-view .section[data-named="' + arguments[0] + '"] > .gutter .fold').dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: arguments[1] }))`,
      name,
      shift,
    );
    await sleep(250);
  };
  const words = () => app.exec(`return document.querySelector('.text-view footer span').textContent.trim()`);

  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Folding');
  await app.clickText('dialog footer button', 'Create');
  // A new document opens as text: the diagram is turned to.
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(300);
  const at = await app.exec(
    `const r = document.querySelector('.project .work .panes').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }`,
  );
  await drop([join(desk, 'book.md')], at.x, at.y);
  await app.waitFor('dialog [data-fact="words"]', 15000);
  // The file is a tree under the document; entered from the bar, its text is read alone.
  await app.clickText('dialog footer button', 'Bring it in');
  await app.waitGone('dialog[open]', 15000);
  await app.waitForText('.text-view .section .heading .prose.title', 'The book', 8000);
  await app.openMap('The book');
  await until('the book in view', async () => (await shown())[0] === 'The book');
  await sleep(600);
  check('the text has all its elements', JSON.stringify(await shown()) === JSON.stringify(ALL), JSON.stringify(await shown()));
  const counted = await words();

  // ---- what can be folded ----
  const foldable = await app.exec(
    `return Array.from(document.querySelectorAll('.text-view .section')).filter((s) => s.querySelector(':scope > .gutter .fold')).map((s) => s.querySelector('.heading .prose.title').textContent.trim())`,
  );
  // The element in view is never folded: it has no name over its text to be folded under (record 0181).
  check('every element under the one in view that has text or something under it can be folded', JSON.stringify(foldable) === JSON.stringify(ALL.slice(1)), JSON.stringify(foldable));
  const seen = await app.exec(
    `return Array.from(document.querySelectorAll('.text-view .section > .gutter .fold')).map((f) => Number(getComputedStyle(f).opacity)).filter((o) => o < 0.3).length`,
  );
  check('and the arrows are seen without the pointer over them', seen === 0, String(seen));

  // ---- an element is folded ----
  await fold('One A');
  check('what is under an element is folded away', JSON.stringify(await shown()) === JSON.stringify(ALL.filter((n) => n !== 'One A i')), JSON.stringify(await shown()));
  check('and its name is marked as folded', JSON.stringify(await folded()) === JSON.stringify(['One A …']), JSON.stringify(await folded()));
  check('its own text is folded away as well, and its name is shown', await app.exec(`const s = document.querySelector('.text-view .section[data-named="One A"]'); return !s.querySelector('.body') && !s.textContent.includes('Under the first') && s.querySelector('.heading')?.textContent.trim() === 'One A'`));
  check('the words of the document are counted as before', (await words()) === counted, `${await words()} / ${counted}`);
  await app.screenshot('folding-1-folded');

  // ---- one over it is folded, and opened: the one under it is as it was ----
  await fold('One');
  check('folded over it, all under it is away', JSON.stringify(await shown()) === JSON.stringify(['The book', 'One', 'Two', 'Two A', 'Three']), JSON.stringify(await shown()));
  check('folded over it, only it is marked', JSON.stringify(await folded()) === JSON.stringify(['One …']), JSON.stringify(await folded()));
  await fold('One');
  check('opened again, what was folded under it is folded still', JSON.stringify(await shown()) === JSON.stringify(ALL.filter((n) => n !== 'One A i')) && (await folded()).length === 1, JSON.stringify(await shown()));

  // ---- by the keys, from where the text is written ----
  await section('Two');
  await app.click('.text-view .section[data-named="Two"] .heading .title');
  await sleep(300);
  await app.press('Tab');
  await sleep(300);
  check('Tab in its name folds away the element the cursor is in', !(await shown()).includes('Two A') && (await folded()).length === 2, JSON.stringify(await shown()));
  await fold('One');
  check('three are folded, of which one is hidden', JSON.stringify(await folded()) === JSON.stringify(['One …', 'Two …']), JSON.stringify(await folded()));
  await app.screenshot('folding-2-several');

  // ---- it is as it was left when the document is opened again ----
  const before = JSON.stringify(await shown());
  await app.home();
  await sleep(2000);
  await app.openProject('Folding');
  await app.waitFor('.text-view .section', 10000);
  await sleep(600);
  check('the document opened again has the text as it was left', JSON.stringify(await shown()) === before, `${JSON.stringify(await shown())} / ${before}`);

  // And when the application is started again.
  await app.close();
  app = await App.launch({ width: 1360, height: 900, dataDir: data });
  await app.installErrorHook();
  await app.waitFor('[data-start], .project', 10000);
  await app.openProject('Folding');
  await app.waitFor('.text-view .section', 10000);
  await sleep(600);
  check('and so when the application is started again', JSON.stringify(await shown()) === before, `${JSON.stringify(await shown())} / ${before}`);

  // ---- all that is folded under an element is opened at once ----
  await fold('One', true);
  check('with Shift, all that is folded under it is opened', JSON.stringify(await shown()) === JSON.stringify(ALL.filter((n) => n !== 'Two A')), JSON.stringify(await shown()));
  check('and what is folded beside it stays folded', JSON.stringify(await folded()) === JSON.stringify(['Two …']), JSON.stringify(await folded()));

  // The same from the mark at the end of its name: pressed, it opens the element; with Shift, all under it.
  await fold('One A');
  await fold('One');
  await app.screenshot('folding-2-marked');
  check('nothing stands under the name of a folded element', await app.exec(`const s = document.querySelector('.text-view .section[data-named="One"]'); return s.querySelector('.content').children.length === 1`));
  check('the mark stands at the end of the name, on its line', await app.exec(`const s = document.querySelector('.text-view .section[data-named="One"]'); const name = s.querySelector('.heading .prose.title').getBoundingClientRect(); const more = s.querySelector('.heading .named > .more').getBoundingClientRect(); return more.left >= name.right - 1 && more.left - name.right < 20 && more.top < name.bottom && more.bottom > name.top`));
  await app.click('.text-view .section[data-named="One"] .heading .named > .more');
  await sleep(300);
  check('the mark unfolds it, and what is under it is as it was', JSON.stringify(await folded()) === JSON.stringify(['One A …', 'Two …']) && (await app.exists('.text-view .section[data-named="One"] .body')), JSON.stringify(await folded()));
  await fold('One');
  await app.exec(
    `document.querySelector('.text-view .section[data-named="One"] .heading .named > .more').dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }))`,
  );
  await sleep(300);
  check('with Shift, the mark opens all under it', JSON.stringify(await shown()) === JSON.stringify(ALL.filter((n) => n !== 'Two A')), JSON.stringify(await shown()));

  // And from the menu of the element in view, by a right-click on its name in the path, for the whole of the text.
  await fold('One A');
  await app.thisElement();
  const offered = await app.exec(
    `return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((e) => e.textContent.replace(/\\s+/g, ' ').trim()).filter((t) => /old/.test(t))`,
  );
  check('the menu of the element in view offers it, and not to fold itself', offered.some((t) => t.startsWith('Unfold all sub-elements')) && !offered.some((t) => t.startsWith('Fold this element')), JSON.stringify(offered));
  await app.clickText('.menu [role="menuitem"]', 'Unfold all sub-elements');
  await sleep(300);
  check('from the title, all of the text is opened', JSON.stringify(await shown()) === JSON.stringify(ALL) && (await folded()).length === 0, JSON.stringify(await shown()));

  // ---- all under an element is folded ----
  await app.thisElement();
  await app.clickText('.menu [role="menuitem"]', 'Fold all sub-elements');
  await sleep(300);
  check('all under the title folded, the parts are shown by their names and nothing deeper', JSON.stringify(await shown()) === JSON.stringify(['The book', 'One', 'Two', 'Three']) && (await folded()).length === 3, JSON.stringify(await folded()));
  check('the text of the title itself is shown', await app.exec(`return document.querySelector('.text-view .section .body').textContent.includes('Before the parts')`));
  const last = await folded();
  check('an element with text and nothing under it says so', last[2] === 'Three …', last[2]);
  await app.screenshot('folding-3-outline');

  // ---- the diagram is as it was ----
  await app.keys(['Control', 'd']);
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  check('in the diagram nothing is folded by it', (await app.count('.diagram .node')) === ALL.length, String(await app.count('.diagram .node')));
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 8000);
  await sleep(300);

  // ---- from the name of a folded element, Enter opens its text ----
  await section('Two');
  await app.click('.text-view .section[data-named="Two"] .heading');
  await sleep(300);
  await app.press('End');
  await app.press('Enter');
  await sleep(400);
  check('Enter in the name of a folded element opens it, and what is under it is as it was', JSON.stringify(await folded()) === JSON.stringify(['One …', 'Two A …', 'Three …']), JSON.stringify(await folded()));

  // ---- what is written under a folded element is shown ----
  await app.keys(['Control', 'End']);
  // An empty line first: Alt+Enter in a paragraph with words makes that paragraph the name.
  await app.press('Enter');
  await app.keys(['Alt', 'Enter']);
  await sleep(500);
  await app.keys('Two first');
  await sleep(300);
  check('a new element is made under it, and shown', // The driver loses capitals after keys that were pressed together.
    (await shown()).join('|').toLowerCase().includes('two|two first|two a'), JSON.stringify(await shown()));

  // ---- what is folded away is no part of how far the text is scrolled ----
  await app.press('Enter');
  await sleep(300);
  await app.exec(
    `document.execCommand('insertText', false, arguments[0]);`,
    'Many cities of men he saw, and learned their minds, and many woes he suffered on the sea. '.repeat(60),
  );
  await sleep(800);
  const height = () => app.exec(`return document.querySelector('.text-view .scroller').scrollHeight`);
  const long = await height();
  await fold('Two');
  await sleep(800);
  const short = await height();
  check('folded, a long text no longer makes the text longer to scroll through', short < long - 400, `${long} → ${short}`);

  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('folding-failure').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
  rmSync(data, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
