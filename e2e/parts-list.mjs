// The parts in Look are those that stand in the document (record 0182). A
// new document lists none under Parts, only Add a part, which offers every
// part. A table of contents added from it is listed, and offered again. A
// bibliography made of an element under a chapter, by the Kind of the
// element's menu, which offers every part in one list without More…, is
// listed too, first, as it stands first in the tree, with the name of the
// chapter it stands under beside it. No errors in the page. Screenshots in
// e2e/output/parts-list-<n>-<what>.png.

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
  await app.type('dialog input', 'Wrath');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);

  /** Adds an element under the one pressed in the diagram, named. */
  const addUnder = async (target, name) => {
    await app.click(target);
    await app.keys(['Alt', 'Shift', 'Enter']);
    await app.waitFor('.diagram .node.renaming .prose', 3000);
    await sleep(120);
    await app.keys(name);
    await app.press('Enter');
    await app.waitGone('.diagram .node.renaming', 3000);
    await sleep(200);
  };
  /** A node of the diagram by its name, all of the diagram shown first: it is narrow beside the preview and the panel. */
  const node = async (name) => {
    await app.click('.diagram');
    await app.keys(['Control', '0']);
    await sleep(400);
    return app.findByText('.diagram .node', name);
  };
  await addUnder('.diagram .node.root', 'The word');
  await app.click('.diagram .node.root');
  await sleep(200);

  await app.keys(['Control', 't']);
  await app.waitFor('.preview header [data-look]', 15000);
  await app.waitFor('.preview .page', 20000);
  await app.click('.preview header [data-look]');
  await app.openLook('Parts');

  /** The kinds listed under Parts, with their elements and what each stands under. */
  const listed = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('.side .look .place')).map((p) => ({
         kind: p.dataset.kind,
         elements: Array.from(p.querySelectorAll('.element')).map((e) => ({
           name: e.querySelector('.truncate')?.textContent.trim() ?? '',
           under: e.querySelector('[data-under]')?.textContent.trim() ?? null,
         })),
       }))`,
    );
  /** What Add a part offers, by name, the menu closed again. */
  const offered = async () => {
    await app.click('.side .look [data-add-part]');
    await app.waitFor('[role="menu"] [role="menuitem"]', 3000);
    const names = await app.exec(
      `return Array.from(document.querySelectorAll('[role="menu"] [role="menuitem"] .label .truncate')).map((l) => l.textContent.trim())`,
    );
    await app.press('Escape');
    await app.waitGone('[role="menu"]', 3000);
    return names;
  };

  // --- A new document: no part listed, and Add a part offers every part ---
  let parts = await listed();
  check('a new document lists no part', parts.length === 0, JSON.stringify(parts));
  check('and has Add a part', await app.exists('.side .look [data-add-part]'));
  let names = await offered();
  check(
    'Add a part offers every part, the title page and the table of contents among them, with no More…',
    names.includes('Title block') && names.includes('Table of contents') && names.includes('Bibliography') && !names.includes('More…'),
    names.join(' | '),
  );
  await app.screenshot('parts-list-1-none');

  // --- A table of contents added: listed, and offered again ---
  await app.addPart('Table of contents');
  parts = await listed();
  check(
    'a table of contents added from Add a part is listed, named as documents name it',
    parts.length === 1 && parts[0].kind === 'contents' && parts[0].elements.length === 1 && parts[0].elements[0].name === 'Contents',
    JSON.stringify(parts),
  );
  check('it stands under the document itself, and says nothing of what it stands under', parts[0]?.elements[0]?.under === null, JSON.stringify(parts));
  names = await offered();
  check('and Add a part offers it again', names.includes('Table of contents'), names.join(' | '));
  await app.screenshot('parts-list-2-contents');

  // --- A bibliography under the chapter, made by the Kind of the element's menu ---
  await addUnder(await node('The word'), 'Works cited');
  await app.rightClick(await node('Works cited'));
  await app.waitFor('.menu');
  await sleep(150);
  await app.clickText('.menu [role="menuitem"]', 'Part');
  await sleep(250);
  const kinds = await app.exec(
    `const menus = document.querySelectorAll('.menu');
     return Array.from(menus[menus.length - 1].querySelectorAll('[role="menuitem"] .label .truncate')).map((l) => l.textContent.trim())`,
  );
  check(
    'the Kind of an element offers every part in one list, with no More…',
    ['Title block', 'Abstract', 'Table of contents', 'Bibliography', 'Appendix', 'Cover'].every((k) => kinds.includes(k)) && !kinds.includes('More…'),
    kinds.join(' | '),
  );
  await app.screenshot('parts-list-3-kind-menu');
  await app.click(
    await app.exec(
      `const menus = document.querySelectorAll('.menu');
       return Array.from(menus[menus.length - 1].querySelectorAll('[role="menuitem"]')).find((i) => i.querySelector('.label .truncate')?.textContent.trim() === 'Bibliography')`,
    ),
  );
  await sleep(400);
  await app.click('.diagram .node.root');
  await sleep(200);
  await app.openLook('Parts');
  await app.waitUntil(
    `return !!document.querySelector('.side .look .place[data-kind="bibliography"] .element')`,
    5000,
    'the bibliography to be listed',
  );
  parts = await listed();
  const bibliography = parts.find((p) => p.kind === 'bibliography');
  check(
    'a bibliography under the chapter is listed, first, as it stands first in the tree',
    JSON.stringify(parts.map((p) => p.kind)) === JSON.stringify(['bibliography', 'contents']),
    JSON.stringify(parts),
  );
  check(
    'with the name of the chapter it stands under beside it',
    bibliography?.elements.length === 1 && bibliography.elements[0].name === 'Works cited' && bibliography.elements[0].under === 'The word',
    JSON.stringify(bibliography),
  );
  await app.screenshot('parts-list-4-under-a-chapter');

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
