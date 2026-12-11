// A part added from Insert, and Edit look (record 0190). Insert › Part lists
// every part in a plain document, whose type suggests none; in an academic
// book those the type suggests first, under its name.
// From the text of the document itself, the part chosen stands first under
// it, before that text where it belongs in front, the text an element
// without a name after it; from the text of an element, after that element; one Undo takes it
// away. The label of the part stands over the name of the element, and with
// the pointer over it Edit look beside it, and without it nothing. Pressed,
// the typesetting pane opens with Look and the part at the top with its
// rows. On a page of its own set there puts what comes after the part on
// the next page, and so it does set for the one element only, as it can be
// turned off for it only (record 0191). Edit look in the element's menu does the same for another
// part, and is not offered where an element has none. No errors in the
// page. Screenshots in e2e/output/insert-part-<n>-<what>.png.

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
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Wrath');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);

  /** The elements in the text under the document, in their order: the name, and the label of the part. */
  const sections = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('.text-view .section .heading')).map((h) => (
         (h.querySelector('.tag.kind')?.textContent.trim() ?? '—') + ': ' + (h.querySelector('.prose')?.textContent.trim() ?? '')))`,
    );
  /** Opens Insert › Part and says what stands in it. */
  const partMenu = async () => {
    await app.insert('Part');
    await sleep(300);
    return app.exec(
      `const menus = document.querySelectorAll('.menu');
       const menu = menus[menus.length - 1];
       return Array.from(menu.querySelectorAll('[role="menuitem"], [role="separator"], .heading, hr')).map((i) => i.matches('[role="menuitem"]') ? i.querySelector('.label .truncate')?.textContent.trim() ?? i.textContent.trim() : i.matches('.heading') ? '# ' + i.textContent.trim() : '—');`,
    );
  };
  const choosePart = async (name) => {
    await app.click(
      await app.exec(
        `const menus = document.querySelectorAll('.menu');
         return Array.from(menus[menus.length - 1].querySelectorAll('[role="menuitem"]')).find((i) => i.querySelector('.label .truncate')?.textContent.trim() === arguments[0])`,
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
  const pointed = () =>
    app.exec(
      `const p = document.querySelector('.side .look .pointed');
       return p ? { what: p.dataset.pointed, name: p.querySelector('h3').textContent.trim(), where: p.querySelector('[data-pointed-where]').textContent.trim(), rows: Array.from(p.querySelectorAll('.row .what')).map((w) => w.firstChild?.textContent.trim()) } : null;`,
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
  check('from the text of the document, the part stands first under it', now.length === 1 && /^Bibliography: /.test(now[0]), now.join(' | '));

  await app.click('.text-view .section .body');
  await sleep(200);
  await partMenu();
  await choosePart('Dedication');
  now = await sections();
  check('one that belongs in front, from the same place, before the text', now.length === 3 && now[0] === 'Dedication: Dedication' && /^—: /.test(now[1]) && /^Bibliography/.test(now[2]), now.join(' | '));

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
  check('from the text of an element, the part stands after it', now.length === 4 && now[1] === 'Abstract: Abstract' && /^Bibliography/.test(now[3]), now.join(' | '));
  await app.screenshot('insert-part-2-placed');
  await app.click(await bodyOf('Dedication'));
  await app.keys(['Control', 'z']);
  await sleep(500);
  now = await sections();
  check('one Undo takes it away', now.length === 3, now.join(' | '));
  await app.keys(['Control', 'Shift', 'z']);
  await sleep(500);
  now = await sections();
  check('and Redo brings it back, a part', now.length === 4 && now[1] === 'Abstract: Abstract', now.join(' | '));
  await app.click(await bodyOf('Abstract'));
  await sleep(300);
  await app.keys('It is about anger.');
  await sleep(400);

  // ---- Edit look beside the name of the part ----
  const shown = async (name) =>
    app.exec(
      `const b = arguments[0].querySelector('[data-edit-look]');
       const tag = arguments[0].querySelector('.tag.kind').getBoundingClientRect();
       const r = b.getBoundingClientRect();
       return { visible: getComputedStyle(b).visibility === 'visible', words: b.textContent.trim(), beside: r.left >= tag.right - 1 && r.left <= tag.right + 12 && Math.abs((r.top + r.bottom) / 2 - (tag.top + tag.bottom) / 2) < 3 };`,
      await heading(name),
    );
  await app.hover('.text-view .section .body');
  await sleep(200);
  check('Edit look is not seen without the pointer over the name of the part', !(await shown('Dedication')).visible);
  const tag = await app.exec(`return arguments[0].querySelector('.tag.kind')`, await heading('Dedication'));
  await app.hover(tag);
  await sleep(250);
  const button = await shown('Dedication');
  check('with the pointer over it, Edit look stands beside it', button.visible && button.beside && button.words === 'Edit look', JSON.stringify(button));
  await app.screenshot('insert-part-3-edit-look');
  const toLook = await app.exec(`return arguments[0].querySelector('[data-edit-look]')`, await heading('Dedication'));
  await app.hover(toLook);
  await sleep(200);
  check('and stays while the pointer goes to it', (await shown('Dedication')).visible);
  check('the typesetting pane is closed', !(await app.exists('.side.typesetting')));
  await app.click(toLook);
  await app.waitFor('.side .look .pointed', 20000);
  await app.waitFor('.preview .page', 30000);
  let at = await until(pointed, (p) => p?.what === 'part:dedication', 5000);
  check('pressed, the pane opens with Look and the part at the top', at?.what === 'part:dedication' && at.name === 'Dedication', JSON.stringify(at));
  check('with its rows, for all that is typeset', at?.rows.includes('On a page of its own') && at.rows.length > 4 && !/Dedication/.test(at.where), JSON.stringify(at));
  check('Look stands at its top', (await app.exec(`return document.querySelector('.side .look .pointed').getBoundingClientRect().top < 400`)));
  await app.screenshot('insert-part-4-look');

  // ---- the part on a page of its own, and not ----
  const pageOf = (words) =>
    app.exec(
      `return Array.from(document.querySelectorAll('.preview .page')).findIndex((p) => Array.from(p.querySelectorAll('.texts span, .line')).map((s) => s.textContent).join(' ').includes(arguments[0]))`,
      words,
    );
  const where = async () => ({ dedication: await pageOf('For the goddess'), abstract: await pageOf('about anger') });
  let pages = await until(where, (p) => p.dedication >= 0 && p.abstract > p.dedication);
  check('a dedication has a page of its own, and the abstract is on the next', pages.abstract === pages.dedication + 1, JSON.stringify(pages));
  const ownPage = () =>
    app.exec(
      `const row = Array.from(document.querySelectorAll('.side .look .pointed .row')).find((r) => r.querySelector('.what')?.firstChild?.textContent.trim() === 'On a page of its own');
       row.querySelector('input').click();`,
    );
  await ownPage();
  pages = await until(where, (p) => p.dedication >= 0 && p.abstract === p.dedication);
  check('turned off there, they are on one page', pages.abstract === pages.dedication && pages.abstract >= 0, JSON.stringify(pages));
  await app.screenshot('insert-part-5-one-page');

  // ---- for the one element alone ----
  /** Chooses what the changes hold for, by its words; says whether it is there to choose. */
  const holdFor = async (words) => {
    const there = await app.exec(
      `const s = document.querySelector('.side .look select.scope');
       const o = s && Array.from(s.options).find((o) => o.textContent.trim().startsWith(arguments[0]));
       if (!o) return false;
       s.value = o.value;
       s.dispatchEvent(new Event('change', { bubbles: true }));
       return true;`,
      words,
    );
    await sleep(400);
    return there;
  };
  check('the changes can hold for the dedication only', await holdFor('Only Dedication'));
  await ownPage();
  pages = await until(where, (p) => p.dedication >= 0 && p.abstract > p.dedication);
  check('turned on for it only, it has its page again', pages.abstract === pages.dedication + 1, JSON.stringify(pages));
  await app.screenshot('insert-part-6-for-one');
  await holdFor('All that is typeset');
  await ownPage();
  await holdFor('Only Dedication');
  await ownPage();
  pages = await until(where, (p) => p.dedication >= 0 && p.abstract === p.dedication);
  check('turned on in the document and off for it only, it has none', pages.abstract === pages.dedication && pages.abstract >= 0, JSON.stringify(pages));
  await holdFor('All that is typeset');

  // ---- from the element's menu ----
  await app.elementMenu('Abstract', 'Edit look');
  at = await until(pointed, (p) => p?.what === 'part:abstract', 5000);
  check('Edit look in the menu of an element puts its part at the top', at?.what === 'part:abstract', JSON.stringify(at));
  await app.elementMenu('Abstract');
  const order = await app.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"] .label .truncate')).map((l) => l.textContent.trim())`);
  check('it stands after Part', order.indexOf('Edit look') === order.indexOf('Part') + 1 && order.includes('Part'), order.join(' | '));
  await app.screenshot('insert-part-7-element-menu');
  await app.closeMenu();

  // ---- an element of no part ----
  await app.elementMenu('Abstract', 'Part');
  await sleep(250);
  await choosePart('None');
  now = await sections();
  check('the element has no part now', now.includes('—: Abstract'), now.join(' | '));
  await app.elementMenu('Abstract');
  check('and its menu has no Edit look', !(await app.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).some((l) => l.textContent.trim() === 'Edit look')`)));
  await app.closeMenu();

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
  await app.screenshot('insert-part-8-a-book');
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
