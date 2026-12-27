// A part added from Insert. Insert › Part lists every part in a
// plain document, whose type suggests none; in an academic book those the type
// suggests first, under its name.
// From the text of the document itself, the part chosen stands first under
// it, before that text where it belongs in front, the text an element
// without a name after it; from the text of an element, after that element; one Undo takes it
// away. A dedication has a page of its own where the document is made a PDF, and
// what stands after it begins the next. The menu of the element takes the part
// away again, the element staying. No errors in the
// page. Screenshots in e2e/output/insert-part-<n>-<what>.png.

import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1500, height: 920 });
try {
  await app.installErrorHook();
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Wrath');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);

  /** The names of the elements in the text under the document, in their order. What each is set as is ticked in its menu (`setAs`), since no pages are open. */
  const sections = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('.text-view .section .heading')).map((h) => h.querySelector('.prose')?.textContent.trim() ?? '')`,
    );
  /** Opens Insert › Part and says what stands in it. */
  const partMenu = async () => {
    await app.insert('Part');
    await sleep(300);
    return app.exec(
      `const menus = document.querySelectorAll('.menu');
       const menu = menus[menus.length - 1];
       return Array.from(menu.querySelectorAll('[role^="menuitem"], [role="separator"], .heading, hr')).map((i) => i.matches('[role^="menuitem"]') ? i.querySelector('.label .truncate')?.textContent.trim() ?? i.textContent.trim() : i.matches('.heading') ? '# ' + i.textContent.trim() : '—');`,
    );
  };
  const choosePart = async (name) => {
    await app.click(
      await app.exec(
        `const menus = document.querySelectorAll('.menu');
         return Array.from(menus[menus.length - 1].querySelectorAll('[role^="menuitem"]')).find((i) => i.querySelector('.label .truncate')?.textContent.trim() === arguments[0])`,
        name,
      ),
    );
    await sleep(500);
  };
  /** The heading of an element in the text, by its name. */
  const heading = (name) =>
    app.exec(
      `return Array.from(document.querySelectorAll('.text-view .section .heading')).find((h) => h.querySelector('.prose')?.textContent.trim() === arguments[0]) ?? null`,
      name,
    );

  // ---- from the text of the document itself ----
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.keys('Sing, goddess, of the wrath.');
  await sleep(300);
  const offered = await partMenu();
  check(
    'Insert › Part has every part, in one list where the type suggests none',
    !offered.some((o) => o === '—' || o.startsWith('#')) && ['Title block', 'Abstract', 'Bibliography', 'Appendix', 'Dedication'].every((p) => offered.includes(p)),
    offered.join(' | '),
  );
  await app.screenshot('insert-part-1-menu');
  await choosePart('Bibliography');
  let now = await sections();
  check('from the text of the document, the part stands first under it', now.join() === 'Bibliography' && (await app.setAs('Bibliography')) === 'Bibliography', now.join(' | '));

  await app.click('.text-view .section .body');
  await sleep(200);
  await partMenu();
  await choosePart('Dedication');
  now = await sections();
  check('one that belongs in front, from the same place, before the text', now.join() === 'Dedication,Name of the element,Bibliography' && (await app.setAs('Dedication')) === 'Dedication', now.join(' | '));

  // ---- from the text of an element, and undone ----
  const bodyOf = async (name) =>
    app.exec(`return arguments[0].closest('.section').querySelector('.body')`, await heading(name));
  await app.click(await bodyOf('Dedication'));
  await sleep(300);
  await app.keys('For the goddess.');
  await sleep(600);
  await partMenu();
  await choosePart('Abstract');
  now = await sections();
  check('from the text of an element, the part stands after it', now.join() === 'Dedication,Abstract,Name of the element,Bibliography' && (await app.setAs('Abstract')) === 'Abstract', now.join(' | '));
  await app.screenshot('insert-part-2-placed');
  await app.click(await bodyOf('Dedication'));
  await app.keys(['Control', 'z']);
  await sleep(500);
  now = await sections();
  check('one Undo takes it away', now.length === 3, now.join(' | '));
  await app.keys(['Control', 'Shift', 'z']);
  await sleep(500);
  now = await sections();
  check('and Redo brings it back, a part', now.length === 4 && now[1] === 'Abstract' && (await app.setAs('Abstract')) === 'Abstract', now.join(' | '));
  await app.click(await bodyOf('Abstract'));
  await sleep(300);
  await app.keys('It is about anger.');
  await sleep(400);

  // ---- a part that has a page of its own ----
  const pages = await app.pages();
  const pageOf = (words) => pages.findIndex((p) => p.includes(words));
  check(
    'a dedication has a page of its own, and the abstract is on the next',
    pageOf('For the goddess') >= 0 && pageOf('about anger') === pageOf('For the goddess') + 1,
    `${pageOf('For the goddess')}, ${pageOf('about anger')} of ${pages.length}`,
  );

  // ---- an element of no part ----
  await app.elementMenu('Abstract', 'Set as');
  await sleep(250);
  await choosePart('As it stands');
  now = await sections();
  check('the element has no part now', now[1] === 'Abstract' && (await app.setAs('Abstract')) === 'As it stands', `${now.join(' | ')}, ${await app.setAs('Abstract')}`);

  // ---- a type that suggests parts ----
  await app.chooseWhat('Academic book');
  await sleep(800);
  await app.click('.text-view .section .body');
  await sleep(200);
  const book = await partMenu();
  const line = book.indexOf('—');
  check(
    'in an academic book the parts it suggests come first, under its name, then every other',
    book[0] === '# Academic book' && line > 3 && book.filter((o) => o === '—').length === 1 && book.slice(1, line).includes('Title block') && book.length - 2 === offered.length,
    book.join(' | '),
  );
  await app.screenshot('insert-part-3-a-book');
  // The submenu, then the menu.
  await app.press('Escape');
  await sleep(150);
  if (await app.exists('.menu')) await app.closeMenu();

  const errors = await app.pageErrors();
  check('no errors in the page', !errors.length, JSON.stringify(errors).slice(0, 400));
} catch (error) {
  console.error(error);
  await app.screenshot('insert-part-failure').catch(() => {});
  check('ran to the end', false, String(error?.message ?? error));
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
