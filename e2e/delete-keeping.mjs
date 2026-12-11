// A title block put into a plain document that has a text, and an element
// deleted with its text kept (the addendum of 2026-12-12 to record 0190).
// From Insert › Part, and from Part in the menu a right-click in the text
// opens, the title block stands before the text, in the text view and on the
// pages, and is in view; one Undo takes it away and leaves the text as it
// was. A bibliography put in from the same text stands after it, and is
// gone to. Delete, keep the text, in the menu of the only element, puts its
// text in the document's own; with an element before it, at the end of that
// one's. Backspace in a name that was emptied does the same, with the cursor
// where the two texts meet. The message has Undo. No errors in the page.
// Screenshots in e2e/output/delete-keeping-<n>-<what>.png.

import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}
async function until(probe, ok, ms = 20000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(250);
    got = await probe();
  }
  return got;
}

const app = await App.launch({ width: 1500, height: 920 });
try {
  await app.installErrorHook();
  await app.beginProject();
  await app.type('dialog input', 'Wrath');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section.level-0', 8000);
  await sleep(600);

  /** The elements in the text: the part, the name, and how the text begins and ends. */
  const sections = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('.text-view .section')).map((s) => {
         const paragraphs = Array.from(s.querySelectorAll('.body p')).map((p) => p.textContent.replaceAll('¶', '').trim()).filter(Boolean);
         return { part: s.querySelector('.heading .tag.kind')?.textContent.trim() ?? '', name: (s.querySelector('.heading .prose')?.textContent.trim() ?? '').replace(/^Name of the element$/, ''), first: paragraphs[0] ?? '', last: paragraphs.at(-1) ?? '', count: paragraphs.length };
       })`,
    );
  const lines = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('.preview .page .line')).map((l) => l.textContent.trim()).filter(Boolean)`,
    );
  const inView = (name) =>
    app.exec(
      `const h = Array.from(document.querySelectorAll('.text-view .section .heading')).find((h) => h.querySelector('.prose')?.textContent.trim() === arguments[0]);
       if (!h) return false;
       const r = h.getBoundingClientRect();
       return r.top >= 60 && r.bottom <= window.innerHeight;`,
      name,
    );
  /** Chooses in the submenu Part of the menu that is open. */
  const choosePart = async (name) => {
    await sleep(300);
    await app.click(
      await app.exec(
        `const menus = document.querySelectorAll('.menu');
         return Array.from(menus[menus.length - 1].querySelectorAll('[role="menuitem"]')).find((i) => i.querySelector('.label .truncate')?.textContent.trim() === arguments[0])`,
        name,
      ),
    );
    await sleep(600);
  };
  const undo = async () => {
    await app.keys(['Control', 'z']);
    await sleep(600);
  };
  const said = (list) => JSON.stringify(list.map((s) => [s.part, s.name, s.first, s.last, s.count]));

  // ---- a title block put into a text longer than the window ----
  for (let i = 1; i <= 24; i++) {
    await app.keys(`Paragraph ${i} of the wrath of Achilles, that brought the Achaeans countless sorrows.`);
    if (i < 24) await app.press('Enter');
  }
  await sleep(400);
  await app.keys(['Control', 't']);
  await app.waitFor('.preview .page', 30000);
  await until(lines, (l) => l.some((x) => x.startsWith('Paragraph 24')));
  await app.click('.text-view .section.level-0 .body p:last-of-type');
  await sleep(300);

  const isBefore = (s) =>
    s.length === 3 && s[0].count === 0 && s[1].part === 'Title block' && s[1].count === 0 && s[2].name === '' && s[2].first.startsWith('Paragraph 1 ') && s[2].count === 24;
  await app.insert('Part');
  await choosePart('Title block');
  let now = await sections();
  check('Insert › Part › Title block, from the end of the text, stands before the text', isBefore(now), said(now));
  check('and is in view', await inView('Title block'));
  let page = await until(lines, (l) => l[0] === 'Wrath');
  check('on the pages, the title is first and the text after it', page[0] === 'Wrath' && page[1].startsWith('Paragraph 1 '), page.slice(0, 3).join(' | '));
  await app.screenshot('delete-keeping-1-title-block');
  await undo();
  now = await sections();
  check('one Undo takes it away, and the text is the document’s own again', now.length === 1 && now[0].count === 24, said(now));

  // ---- from the menu of the text ----
  await app.rightClick('.text-view .section.level-0 .body p');
  await app.waitFor('.menu');
  await sleep(200);
  await app.clickText('.menu [role="menuitem"]', 'Part');
  await choosePart('Title block');
  now = await sections();
  check('Part in the menu of the document’s text puts it in too', isBefore(now) && (await inView('Title block')), said(now));
  await undo();

  // ---- what belongs at the back stays after the text ----
  await app.click('.text-view .section.level-0 .body p');
  await app.insert('Part');
  await choosePart('Bibliography');
  now = await sections();
  check('a bibliography stands after the text', now.length === 2 && now[0].count === 24 && now[1].part === 'Bibliography', said(now));
  check('and is gone to', await inView('Bibliography'));
  await undo();

  // ---- deleted with its text kept: nothing before it but the document ----
  await app.click('.text-view .section.level-0 .body p');
  await sleep(200);
  await app.keys(['Control', 'a']);
  await app.keys('A heading');
  await app.press('Enter');
  await app.keys('Its first words.');
  await app.press('Enter');
  await app.keys('Its last words.');
  await app.keys(['Control', 'Home']);
  await app.keys(['Alt', 'Enter']);
  await sleep(500);
  now = await sections();
  check('an element with a text, and nothing before it', now.length === 2 && now[0].count === 0 && now[1].name === 'A heading' && now[1].count === 2, said(now));
  await app.elementMenu('A heading');
  await sleep(300);
  await app.screenshot('delete-keeping-2-menu');
  await app.clickText('.menu [role="menuitem"]', 'Delete, keep the text');
  await sleep(600);
  now = await sections();
  check('deleted, its text is the document’s own', now.length === 1 && now[0].first === 'Its first words.' && now[0].count === 2, said(now));
  await app.screenshot('delete-keeping-3-deleted');
  await app.clickText('[role="status"] button, .toast button', 'Undo');
  await sleep(600);
  now = await sections();
  check('Undo in the message brings it back', now.length === 2 && now[1].name === 'A heading' && now[1].count === 2, said(now));

  // ---- with an element before it ----
  await app.elementMenu('A heading', 'Add sibling element');
  await sleep(400);
  await app.keys('Another');
  await app.press('Enter');
  await sleep(300);
  await app.keys('Words of another.');
  await sleep(300);
  await app.elementMenu('Another', 'Delete, keep the text');
  await sleep(600);
  now = await sections();
  check('with one before it, its text is at the end of that one’s', now.length === 2 && now[1].count === 3 && now[1].last === 'Words of another.', said(now));
  await app.clickText('[role="status"] button, .toast button', 'Undo');
  await sleep(600);

  // ---- Backspace in the name emptied ----
  await app.click(
    await app.exec(
      `return Array.from(document.querySelectorAll('.text-view .section .heading .prose')).find((p) => p.textContent.trim() === 'Another')`,
    ),
  );
  await sleep(300);
  await app.keys(['Control', 'a']);
  await app.press('Backspace');
  await sleep(300);
  now = await sections();
  check('the name emptied, the element is there still', now.length === 3 && now[2].name === '' && now[2].count === 1, said(now));
  await app.press('Backspace');
  await sleep(600);
  await app.keys('Here: ');
  await sleep(300);
  now = await sections();
  check('Backspace again, the element is gone and its text kept, the cursor where the texts meet', now.length === 2 && now[1].count === 3 && now[1].last === 'Here: Words of another.', said(now));
  await app.screenshot('delete-keeping-4-backspace');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.log(String(error.stack ?? error));
  await app.screenshot('delete-keeping-failed').catch(() => {});
  check('the script ran to its end', false);
} finally {
  await app.close();
}

console.log(`\n${checks.filter((c) => c.ok).length} of ${checks.length} checks passed`);
process.exit(checks.every((c) => c.ok) ? 0 : 1);
