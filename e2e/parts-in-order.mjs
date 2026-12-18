// The order of the tree (record 0118): a document is printed as its tree
// stands, and what Glaukopis makes itself, a title page, a table of
// contents, is printed only where an element of that kind stands, the title
// page as the others (record 0181). A new plain document is made with its
// text alone; a title block put last under the document is printed there,
// after the chapter; moved first in the tree, it is printed first; a table of
// contents is printed where it stands, headed by the name of its element; and
// the checklist of a journal article says in what order the type has the
// parts, and moves nothing. What is printed is read on the pages of the file the
// document is exported as.

import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1500, height: 920 });
try {
  await app.installErrorHook();
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Wrath and the hero');
  await app.clickText('dialog footer button', 'Create');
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

  /** Where the title of the document stands in what is printed, as one text; -1 where it is not there. */
  const titleAt = (printed) => printed.indexOf('Wrath and the hero');
  const chapterAt = (printed) => printed.lastIndexOf('The word');

  let source = await app.printed();
  check(
    'a new document begins with its text: no title page, though it has a name',
    titleAt(source) < 0 && chapterAt(source) >= 0,
    `title at ${titleAt(source)}, chapter at ${chapterAt(source)}`,
  );
  check('and no table of contents', source.split('The word').length === 2 && !/contents/i.test(source), source);

  // --- A title block, last under the document ---
  await app.addPart('Title block');
  source = await app.printed();
  check(
    'a title block put last under the document is printed there: after the chapter',
    titleAt(source) > chapterAt(source) && chapterAt(source) >= 0,
    `title at ${titleAt(source)}, chapter at ${chapterAt(source)}`,
  );
  await app.screenshot('parts-1-title-block-last');

  // --- Moved first in the tree, it is printed first ---
  /** A node of the diagram by its name, all of the diagram shown first. */
  const node = async (name) => {
    await app.click('.diagram');
    await app.keys(['Control', '0']);
    await sleep(400);
    return app.findByText('.diagram .node', name);
  };
  await app.click(await node('Title block'));
  await sleep(200);
  await app.keys(['Alt', 'ArrowUp']);
  await sleep(400);
  source = await app.printed();
  check(
    'moved over the chapter in the tree, it is printed before it',
    titleAt(source) >= 0 && titleAt(source) < chapterAt(source),
    `title at ${titleAt(source)}, chapter at ${chapterAt(source)}`,
  );
  await app.screenshot('parts-2-title-block-first');

  // --- A table of contents, headed by the name of its element ---
  await app.click('.diagram .node.root');
  await sleep(200);
  await app.addPart('Table of contents');
  source = await app.printed();
  check(
    'a table of contents is printed where it stands, last, under the name of its element',
    /Wrath and the hero.* The word .*Table of contents .*The word\b/.test(source),
    source,
  );
  const pieces = (await app.piecesOnPages()).flatMap((page, i) => page.pieces.map((piece) => ({ ...piece, page: i + 1 })));
  const entry = pieces.flatMap((piece) => piece.links).find((link) => link.words.includes('The word'));
  const chapter = pieces.find((piece) => piece.words.trim() === 'The word');
  check('and leads to the chapter it names', !!entry && entry.to === chapter?.page, JSON.stringify({ entry, page: chapter?.page }));
  await app.screenshot('parts-3-contents');

  // --- The checklist says the order of the type, and moves nothing ---
  await app.openAbout('Checklist');
  const remarks = await app.exec(
    `return Array.from(document.querySelectorAll('dialog[open] .remarks li')).map((l) => l.textContent.replace(/\\s+/g, ' ').trim())`,
  );
  check('a plain document suggests no part, and the checklist has nothing to say of the order', !remarks.some((r) => /in this order/.test(r)), remarks.join(' | '));
  await app.closeAbout();
  // A journal article suggests the title page first and the text after it.
  await app.chooseWhat('Journal article');
  await app.openAbout('Checklist');
  const typed = await app.exec(
    `return Array.from(document.querySelectorAll('dialog[open] .remarks li')).map((l) => l.textContent.replace(/\\s+/g, ' ').trim())`,
  );
  check('as a journal article, with the title page first and the text after it, it has nothing to say of the order', !typed.some((r) => /in this order: Title block · Main text\./.test(r)), typed.join(' | '));
  await app.closeAbout();
  await app.click(await node('Title block'));
  await sleep(200);
  await app.keys(['Alt', 'ArrowDown']);
  await sleep(400);
  await app.click('.diagram .node.root');
  await sleep(200);
  await app.openAbout('Checklist');
  const after = await app.exec(
    `return Array.from(document.querySelectorAll('dialog[open] .remarks li')).map((l) => l.textContent.replace(/\\s+/g, ' ').trim())`,
  );
  check(
    'with the title page after the chapter, it says the order the type has, and the tree stays as it is',
    after.some((r) => /^The document type has these parts in this order: Title block · Main text/.test(r)),
    after.join(' | '),
  );
  await app.screenshot('parts-4-checklist');
  await app.closeAbout();

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.log(String(error.stack ?? error));
  check('the script ran to its end', false);
} finally {
  await app.close();
}

console.log(`\n${checks.filter((c) => c.ok).length} of ${checks.length} checks passed`);
process.exit(checks.every((c) => c.ok) ? 0 : 1);
