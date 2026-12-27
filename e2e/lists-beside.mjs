// References, files and surfaces in a side of the window: the two tables of the plan
// (docs/plans/references-and-files.md), each line of them done as the writer
// does it, by the lists at the left. Then what a side with a list has: its
// path, the lists under its chevron, Split view, Open beside, a file read in
// the place of the list, the keys, what is dragged from one side to the other,
// what stands beside a document as it comes back, the house, the window opened
// again, a surface beside a text, and a window of its own.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { App, Key, sleep } from './harness.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}
const until = async (what, test, ms = 8000) => {
  const start = Date.now();
  for (;;) {
    const got = await test();
    if (got) return got;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(100);
  }
};

let app = await App.launch({ width: 1400, height: 860 });
const invoke = (cmd, args) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, cmd, args);

/** The sides from the left as they are drawn, by their paths, the one with the focus in brackets where there are two. */
const drawn = () =>
  app.exec(`return Array.from(document.querySelectorAll('.top .cell'))
    .map((cell) => ({ cell, left: cell.getBoundingClientRect().left }))
    .sort((a, b) => a.left - b.left)
    .map(({ cell }) => {
      const path = cell.querySelector('[data-path]');
      const list = path?.dataset.listPath;
      const name = list
        ? Array.from(path.querySelectorAll('[data-crumb] .name')).map((n) => n.textContent.trim()).join(' › ')
        : path?.hasAttribute('data-file') ? 'tabs of ' + path.dataset.projectName
        : path?.hasAttribute('data-surface-path') ? path.querySelector('.name').textContent.trim()
        : Array.from(path?.querySelectorAll('.room [data-crumb="project"] .name') ?? []).map((n) => n.textContent.trim()).join('') || '?';
      return cell.classList.contains('active') ? '[' + name + ']' : name;
    }).join(' | ')`);
/** Waits until the sides are drawn so, and says what they were. */
const stands = async (name, want) => {
  let got = '';
  await until(want, async () => (got = await drawn()) === want, 6000).catch(() => {});
  check(name, got === want, got);
};
const press = async (list, row) => {
  await app.list(list);
  const rows = list === 'Documents' ? '[data-projects-pane] .row.project' : '[data-projects-pane] [data-list] .item';
  await app.click(await app.waitForText(rows, row));
  await sleep(150);
};
/** Chooses in the menu of a row of the lists at the left. */
const fromMenu = async (list, row, item) => {
  await app.list(list);
  await app.rightClick(await app.waitForText(list === 'Documents' ? '[data-projects-pane] .row.project' : '[data-projects-pane] [data-list] .item', row));
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  await sleep(200);
  await app.clickText('.menu [role^="menuitem"]', item);
  await sleep(200);
};
const split = async (item) => {
  await app.click('.top [data-side-by-side]');
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  await sleep(200);
  await app.clickText('.menu [role^="menuitem"]', item);
  await sleep(200);
};
/** Presses in a side, so that it has the focus: 'text', 'tabs', 'references' or 'files'. */
const into = (kind) =>
  app.click(
    kind === 'text'
      ? '[data-side-key]:not([data-list-side]):not([data-tabs-side]) .pane-body'
      : kind === 'tabs'
        ? '[data-tabs-side]'
        : `[data-list-side="${kind}"] header`,
  );
/** Closes what is shown, a list or tabs before the document, which is then left alone. */
const close = async () => {
  while (await app.exists('.top [data-close-side]')) {
    const beside = '.top .cell:has([data-list-path], [data-path][data-file]) [data-close-side]';
    await app.click((await app.exists(beside)) ? beside : '.top [data-close-side]');
    await sleep(250);
  }
  await app.waitFor('[data-start]', 5000);
};

try {
  await app.installErrorHook();
  // Two documents, two collections one in the other, three files of which two lie in a folder.
  const bread = await invoke('project_create', { name: 'Bread', id: null, folder: null });
  await invoke('project_create', { name: 'Mills', id: null, folder: null });
  await app.go('#/library');
  await app.waitFor('.split-more', 8000);
  await app.click('.split-more');
  await app.clickText('[role^="menuitem"]', 'Paste references');
  await app.waitFor('dialog textarea');
  await app.exec(
    `const t = document.querySelector('dialog textarea'); t.value = arguments[0]; t.dispatchEvent(new Event('input', { bubbles: true }));`,
    readFileSync(join(root, 'e2e/fixtures/sample.bib'), 'utf8'),
  );
  await app.clickText('dialog footer button', 'Continue');
  await app.waitForText('dialog h2', 'Import references');
  await app.clickText('dialog footer button', 'Import');
  await app.waitGone('dialog', 10000);
  const loaves = await invoke('collection_create', { name: 'Loaves', parent: null });
  const ovens = await invoke('collection_create', { name: 'Ovens', parent: loaves.id });
  const ids = await app.exec(`return Array.from(document.querySelectorAll('.library [data-id]')).map((e) => e.dataset.id)`);
  await invoke('collection_add', { id: ovens.id, entries: ids.slice(0, 3) });
  const mills = await invoke('files_folder_create', { name: 'The mills', parent: null });
  const taken = await invoke('files_take_in', {
    paths: [join(root, 'e2e/fixtures/structure.pdf'), join(root, 'resources/brand/owl.png')],
    folder: mills.id,
    structure: false,
    ticket: null,
  });
  const pdf = taken.files.find((f) => f.name.endsWith('.pdf')).hash;
  const owl = taken.files.find((f) => f.name.endsWith('.png')).hash;
  await app.exec('location.hash = "#/"; location.reload();');
  await app.waitFor('[data-projects-pane] .row.project', 10000);
  await sleep(300);

  // ---- Ovens pressed under References ----
  await press('References', 'Ovens');
  await stands('nothing in the window: the references alone', '[References › Loaves › Ovens]'.replace(/^\[|\]$/g, ''));
  await close();
  await press('Documents', 'Bread');
  await stands('a document alone', 'Bread');
  await press('References', 'Ovens');
  await stands('the text: the references at the left, the text at the right', '[References › Loaves › Ovens] | Bread');
  check('what a side shows is marked in its list', await app.exists(`[data-collections] [data-collection="${ovens.id}"].selected`));
  await app.screenshot('lists-beside-1-references');
  await app.exec(`window.__glaukopisViewer.show(arguments[0])`, pdf);
  await stands('a file shown in tabs takes the place of the references, and the text stays', '[tabs of Bread] | Bread');
  await split('Switch sides');
  await stands('the tabs at the right', 'Bread | [tabs of Bread]');
  await press('References', 'Ovens');
  await stands('the text and its tabs at the right: the tabs have given way', '[References › Loaves › Ovens] | Bread');
  await press('Files', 'The mills');
  await stands('the files where the references stood', '[Files › The mills] | Bread');
  await split('Switch sides');
  await into('text');
  await press('References', 'Ovens');
  await stands('the references where the files stood, also where the sides are switched', 'Bread | [References › Loaves › Ovens]');
  await into('text');
  await press('References', 'Loaves');
  await stands('references already: there, and nothing else is changed', 'Bread | [References › Loaves]');
  await close();
  await press('Files', 'The mills');
  await press('References', 'Ovens');
  await stands('the files alone: the references alone', 'References › Loaves › Ovens');
  await close();
  await press('Documents', 'Bread');
  await fromMenu('Documents', 'Mills', 'Open beside');
  await stands('two documents', 'Bread | [Mills]');
  await press('References', 'Ovens');
  await stands('two documents: the one that had the focus stays, at the right', '[References › Loaves › Ovens] | Mills');

  // ---- a document pressed under Documents ----
  await press('Documents', 'Bread');
  await stands('a document takes the place of the document, and the references stay', 'References › Loaves › Ovens | [Bread]');
  await app.click('.top .cell.active [data-close-side]');
  await stands('Close on the text leaves the references alone', 'References › Loaves › Ovens');
  await press('References', 'Loaves');
  await press('Documents', 'Bread');
  await stands('left with references beside it, it comes at their right, and they stay as they now are', 'References › Loaves | [Bread]');
  await app.click('.top .cell.other [data-close-side]');
  await stands('Close on the references leaves the text alone', 'Bread');
  await split("The document's tabs");
  await stands('the text with its tabs', 'Bread | [tabs of Bread]');
  await into('text');
  await sleep(600);
  // The document closed first, with its tabs beside it.
  await app.click('.top .cell:not(:has([data-path][data-file])) [data-close-side]');
  await sleep(300);
  await close();
  await press('References', 'Ovens');
  await press('Documents', 'Bread');
  await stands('left with something else beside it, it takes their place, and that comes', '[Bread] | tabs of Bread');
  await close();
  // Mills was in view with the references as Bread took its place: they come again. Then it is left alone.
  await press('Documents', 'Mills');
  await stands('a document comes back with the references it was left with, at the collection they had', 'References › Loaves › Ovens | [Mills]');
  await app.click('.top .cell.other [data-close-side]');
  await sleep(700);
  await close();
  await press('References', 'Ovens');
  await press('Documents', 'Mills');
  await stands('left alone, it takes their place', 'Mills');

  // ---- the path, and the lists under its chevron ----
  await press('References', 'Ovens');
  await app.clickText('[data-list-path] [data-crumb] .name', 'Loaves');
  await stands('a part of the path is a place to go to', '[References › Loaves] | Mills');
  await app.click('[data-list-path] [data-path-all]');
  await app.waitFor('[data-path-tree] [data-collections]', 3000);
  check('the chevron has the three lists, that of the side first, without a + or menus', (await app.exec(`return document.querySelector('[data-path-tree] [data-list-names] [aria-checked="true"]').getAttribute('aria-label')`)) === 'References' && !(await app.exists('[data-path-tree] .heading button')));
  await app.screenshot('lists-beside-2-chevron');
  await app.click('[data-path-tree] [data-list-names] [aria-label="Files"]');
  await app.waitFor('[data-path-tree] [data-file-folders]', 3000);
  await app.clickText('[data-path-tree] [data-file-type]', 'PDFs');
  await stands('what is chosen there opens in that side', '[Files › PDFs] | Mills');
  await app.click('[data-list-path] [data-path-all]');
  await app.waitFor('[data-path-tree] [data-file-folders]', 3000);
  await app.click('[data-path-tree] [data-list-names] [aria-label="Documents"]');
  await app.waitFor('[data-path-tree] .row.project', 3000);
  await app.clickText('[data-path-tree] .row.project', 'Bread');
  await stands('whatever it holds: a document in the place of the files', '[Bread] | Mills');

  // ---- Open beside, and Split view ----
  await close();
  await press('References', 'Ovens');
  await fromMenu('References', 'Loaves', 'Open beside');
  await stands('two collections side by side', 'References › Loaves › Ovens | [References › Loaves]');
  await app.click('[data-list-side].focused .search input');
  await app.type('[data-list-side].focused .search input', 'foley');
  await sleep(200);
  const listed = await app.exec(`return Array.from(document.querySelectorAll('[data-list-side]')).map((s) => s.querySelector('.search input').value + ':' + s.querySelectorAll('[role="option"]').length).join(' ')`);
  check('each side has a search of its own', listed === ':3 foley:1', listed);
  await close();
  await press('Documents', 'Bread');
  await split('Files');
  await stands('Split view has the files, at the left of the text', '[Files › PDFs] | Bread');
  await split('References');
  await stands('and the references, as they were last left', '[References › Loaves] | Bread');
  check('with what was searched for', (await app.exec(`return document.querySelector('[data-list-side] .search input').value`)) === 'foley');

  // ---- a file is read in the place of the list ----
  await press('Files', 'The mills');
  await app.click(`[data-file-list] [data-hash="${pdf}"]`);
  await app.waitFor('.file-pane', 5000);
  const halves = await app.exec(`const q = (s) => document.querySelector('.files-view ' + s).getBoundingClientRect(); return { list: q('.under').bottom, about: q('.detail').top, wide: q('.detail').width === q('.middle').width };`);
  check('beside a text what is said of a file stands under the list', halves.wide && Math.abs(halves.list - halves.about) < 3, JSON.stringify(halves));
  await app.screenshot('lists-beside-3-file');
  await app.doubleClick(`[data-file-list] [data-hash="${pdf}"]`);
  await app.waitFor('[data-reader] canvas', 20000);
  await sleep(300);
  await stands('its name stands last in the path', '[Files › The mills › structure.pdf] | Bread');
  check('the bar stays, and the list is not seen', (await app.exec(`return document.querySelector('.files-view .search').offsetHeight > 0 && document.querySelector('[data-file-list]').offsetHeight === 0`)));
  await app.screenshot('lists-beside-4-read');
  const back = async (name) => {
    await app.waitGone('[data-reader]', 3000).catch(() => {});
    await sleep(200);
    check(name, !(await app.exists('[data-reader]')) && (await app.exec(`return document.activeElement === document.querySelector('[data-file-list]') && !!document.querySelector('[data-file-list] [aria-selected="true"]')`)));
  };
  await app.press('Escape');
  await back('Escape leads back to the list, with the focus on it');
  await app.doubleClick(`[data-file-list] [data-hash="${pdf}"]`);
  await app.waitFor('[data-reader]', 5000);
  await app.click('[data-reader-back]');
  await back('Back does');
  await app.doubleClick(`[data-file-list] [data-hash="${pdf}"]`);
  await app.waitFor('[data-reader]', 5000);
  await app.clickText('[data-list-path] [data-crumb] .name', 'The mills');
  await back('and so does the path');

  // ---- the keys hold in the side that has the focus ----
  await app.keys(['Control', 'f']);
  check('Ctrl+F is the search of the files while they have the focus', await app.exec(`return document.activeElement === document.querySelector('.files-view .search input')`));
  await app.click('[data-side-key]:not([data-list-side]) .pane-bar [data-view="text"]').catch(() => {});
  await app.waitFor('.text-view .section', 8000);
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.keys(['Control', 'f']);
  await sleep(300);
  check('and of the text while that has it', await app.exec(`return !!document.activeElement?.closest('[data-side-key]:not([data-list-side])')`), await app.exec(`return document.activeElement?.className ?? ''`));
  await app.press('Escape');

  // ---- from one side to the other ----
  await app.click('.text-view .section .body');
  await app.type('.text-view .section .prose', 'The oven');
  await sleep(300);
  await app.drag(`[data-file-list] [data-hash="${owl}"] [data-cell="name"]`, '.text-view .section .prose p');
  await app.waitFor('.text-view figure', 8000).catch(() => {});
  check('an image from the files is an image in the text', (await app.count('.text-view figure')) === 1, String(await app.count('.text-view figure')));
  await app.drag(`[data-file-list] [data-hash="${pdf}"] [data-cell="name"]`, '.text-view .section .prose p');
  await sleep(500);
  check('a PDF is not taken', (await app.count('.text-view figure')) === 1);
  // A document among the files goes into the element it is let go on, as one from the desktop does.
  const kneading = join(app.dataDir, 'Kneading.md');
  writeFileSync(kneading, '# Kneading\n\nBy hand.\n\n## Folding\n\nFour times.\n');
  const brought = (await invoke('files_take_in', { paths: [kneading], folder: mills.id, structure: false, ticket: null })).files.find((f) => /Kneading/.test(f.name)).hash;
  await app.exec(`window.dispatchEvent(new Event('focus'))`);
  await app.waitFor(`[data-file-list] [data-hash="${brought}"]`, 8000);
  await app.drag(`[data-file-list] [data-hash="${brought}"] [data-cell="name"]`, '.text-view .section .prose p');
  await app.waitFor('dialog[open] [data-fact="parts"]', 20000);
  const asked = await app.exec(`return document.querySelector('dialog[open] h2')?.textContent ?? ''`);
  await app.screenshot('lists-beside-5-document');
  check('a document of the files dragged onto an element is brought into that', /Bread/.test(asked), asked);
  await app.clickText('dialog[open] footer button', 'Cancel');
  await app.waitGone('dialog[open]', 3000);
  // An image and a document together: the image is in the text, and the document is brought in.
  const had = await app.count('.text-view figure');
  await app.click(`[data-file-list] [data-hash="${owl}"]`);
  await app.cmd('POST', '/actions', { actions: [{ type: 'key', id: 'held', actions: [{ type: 'keyDown', value: Key.Control }] }] });
  await app.click(`[data-file-list] [data-hash="${brought}"]`);
  await app.cmd('POST', '/actions', { actions: [{ type: 'key', id: 'held', actions: [{ type: 'keyUp', value: Key.Control }] }] });
  await app.drag(`[data-file-list] [data-hash="${brought}"] [data-cell="name"]`, '.text-view .section .prose p');
  await app.waitFor('dialog[open] [data-fact="parts"]', 20000);
  check('an image and a document dragged together are both taken', (await app.count('.text-view figure')) === had + 1, `${had} ${await app.count('.text-view figure')}`);
  await app.screenshot('lists-beside-6-both');
  await app.clickText('dialog[open] footer button', 'Cancel');
  await app.waitGone('dialog[open]', 3000);
  await press('References', 'Ovens');
  await app.exec(`const i = document.querySelector('[data-list-side] .search input'); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true }));`);
  await app.waitFor('[data-list-side="references"] [role="option"]', 3000);
  await app.drag('[data-list-side="references"] [role="option"]', '.text-view .section .prose p');
  await app.waitFor('.text-view .prose [data-citation], .text-view .prose .citation', 8000).catch(() => {});
  check('a reference is a citation in it', (await app.count('.text-view .prose [data-citation], .text-view .prose .citation')) > 0);
  const citedIn = await until('the document to say it', async () => {
    const said = await app.exec(`return document.querySelector('.library .detail .cited')?.textContent ?? ''`);
    return said.includes('Bread') ? said : null;
  }).catch(() => '');
  check('and the document beside is said to cite it at once', !!citedIn, citedIn);
  await app.screenshot('lists-beside-5-dragged');

  // ---- the house, and the window opened again ----
  await app.type('[data-list-side] .search input', 'bakker');
  await sleep(300);
  const before = await drawn();
  await app.click('[data-place="start"]');
  await app.waitFor('[data-start]', 5000);
  check('the house goes to the start screen, and is lit there', await app.exists('[data-place="start"].current'));
  await app.click('[data-place="start"]');
  await stands('and from there back to what was in view', before);
  check('as it was', (await app.exec(`return document.querySelector('[data-list-side] .search input').value`)) === 'bakker');
  await sleep(900);
  await app.exec('location.reload();');
  await app.waitFor('[data-list-side]', 15000);
  await stands('the window opens again with the same sides', before);
  check('but for what was searched for', (await app.exec(`return document.querySelector('[data-list-side] .search input').value`)) === '');
  check('and with the list of what has the focus', (await app.exec(`return document.querySelector('[data-projects-pane] [data-list-names] [aria-checked="true"]').getAttribute('aria-label')`)) === 'References');
  check('the window is called by the document in view', (await app.exec('return document.title')).includes('Bread'), await app.exec('return document.title'));

  // ---- an element in the diagram takes an image too ----
  await press('Documents', 'Mills');
  await press('Files', 'The mills');
  await stands('the files beside a diagram', '[Files › The mills] | Mills');
  await app.waitFor('.diagram .node.root', 8000);
  await app.drag(`[data-file-list] [data-hash="${owl}"] [data-cell="name"]`, '.diagram .node.root');
  const used = await until('the document to say that it has the image', async () => {
    const said = (await invoke('project_list')).find((p) => p.name === 'Mills').pictures ?? [];
    return said.length === 1 && said;
  }).catch(() => []);
  check('an image from the files dropped on an element is an image in its text', used[0] === owl, used.join());

  // ---- a surface, which one works in as in a document ----
  const table = await invoke('surface_create', { name: 'The table', id: null });
  await until('the surface in the list', async () => {
    await app.list('Documents');
    if (!(await app.exists('[data-surface-row]'))) await app.click('[data-surfaces-row]').catch(() => {});
    return app.exists(`[data-surface-row="${table.id}"]`);
  });
  await app.click(`[data-surface-row="${table.id}"]`);
  await stands('a surface takes the place of the document, and the files stay', 'Files › The mills | [The table]');
  await press('References', 'Ovens');
  await stands('and does not give way to a list', '[References › Loaves › Ovens] | The table');
  await press('Documents', 'Mills');
  await stands('a document takes its place in its turn', 'References › Loaves › Ovens | [Mills]');
  await app.rightClick(`[data-surface-row="${table.id}"]`);
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  await sleep(200);
  await app.clickText('.menu [role^="menuitem"]', 'Open beside');
  await stands('a surface opened beside a document', '[The table] | Mills');
  check('its row is marked, and that of the document quietly', (await app.exists(`[data-surface-row="${table.id}"].current`)) && (await app.exists('[data-projects-pane] .row.project[data-shown].shown:not(.current)')));
  await app.drag('[data-projects-pane] .row.project[data-shown]', '[data-surface-side]');
  await app.waitFor('[data-surface-side] [data-card]', 8000).catch(() => {});
  check('a document dragged onto it lies there as a card', (await app.count('[data-surface-side] [data-card]')) === 1);
  await app.screenshot('lists-beside-6-surface');
  await app.click('[data-surface-side] [data-card]');
  await app.keys(['Control', 'z']);
  await sleep(500);
  check('Ctrl+Z on it takes back what was done there', (await app.count('[data-surface-side] [data-card]')) === 0);
  await into('text');
  await split('A surface');
  await app.waitForText('.menu [role^="menuitem"]', 'The table', 3000);
  await app.clickText('.menu [role^="menuitem"]', 'The table');
  await stands('Split view has the surfaces, and one that is shown is gone to', '[The table] | Mills');
  await app.click('[data-surface-path] [data-path-all]');
  await app.waitFor('[data-path-tree] [data-surfaces-row]', 3000);
  check('the chevron over it has the documents and the surfaces', (await app.exists('[data-path-tree] .row.project')) && !(await app.exists('[data-path-tree] [data-new-surface]')));
  await app.press('Escape');
  await sleep(200);
  await app.click(`[data-projects-pane] [data-surface-row="${table.id}"]`);
  await app.press('Delete');
  await app.waitFor('dialog[open] footer button', 4000);
  await sleep(300);
  await app.clickText('dialog[open] footer button', 'Delete surface');
  await stands('a surface that is deleted closes its side, and not the window', 'Mills');
  await press('Files', 'The mills');

  // ---- a collection in a window of its own, alone ----
  const windows = await app.windows();
  await fromMenu('References', 'Loaves', 'Open in a new window');
  const opened = await until('the new window', async () => (await app.windows()).find((h) => !windows.includes(h)), 10000);
  await app.switchTo(opened);
  await app.waitFor('[data-list-side]', 15000);
  await stands('a collection opened in a new window is alone there', 'References › Loaves');
  check('with the list it stands in', await app.exists(`[data-collections] [data-collection="${loaves.id}"].selected`));
  await app.switchTo(windows[0]);
  await stands('and the first window is as it was', '[Files › The mills] | Mills');
} catch (error) {
  console.error(error);
  await app.screenshot('lists-beside-failure').catch(() => {});
  checks.push({ name: 'the run completed', ok: false });
}
const errors = await app.pageErrors().catch(() => []);
check('no errors in the page', errors.length === 0, errors.join(' | '));
await app.close();
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
