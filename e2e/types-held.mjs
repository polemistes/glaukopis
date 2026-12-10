// A document holds its document type as it was when it was chosen (record
// 0184). A document of a type of one's own, made by Save as document type…;
// a second document of the same type changes it by Save to the type; the
// first document's pages are as they were, and Look counts no change in it;
// the type chosen again there, its pages follow. A type deleted is kept by
// the document that holds it, named in Look as kept in the document.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1500, height: 940 });

/** The id of the document of that name. */
const idOf = (name) =>
  app.execAsync(
    `const list = await window.__TAURI_INTERNALS__.invoke('project_list');
     return list.find((p) => p.name === arguments[0])?.id ?? null;`,
    name,
  );
/** The Typst of the preview of a document, as last made; nothing before it is. */
function typst(id) {
  const found = execFileSync('find', [app.dataDir, '-path', `*${id}*preview*`, '-name', 'document.typ'], {
    encoding: 'utf8',
  })
    .trim()
    .split('\n')[0];
  return found ? readFileSync(found, 'utf8').replace(/\s+/g, ' ') : '';
}
/** Waits until the Typst of the preview of a document holds what is asked, and every one of it. */
async function typstHas(id, patterns, ms = 25000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    const t = typst(id);
    if (patterns.every(([pattern, yes]) => pattern.test(t) === yes)) return true;
    await sleep(300);
  }
  return false;
}
/** What the paper and the font of the Typst of a document are, for the log. */
const said = (id) => {
  const t = typst(id);
  return `${/paper: "[^"]*"/.exec(t)?.[0] ?? 'no paper'}, ${/Gentium Plus|Libertinus Serif/.exec(t)?.[0] ?? 'no font'}`;
};
/** A type of the writer's own, as kept on the computer; nothing where it is not. */
function kept(id) {
  const file = join(app.dataDir, 'templates', `${id}.json`);
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
}
/** Begins a document of that name with a line of text, and opens its pages and Look. */
async function begin(name) {
  await app.beginProject();
  await app.type('dialog input', name);
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await sleep(400);
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.keys('The wrath of Achilles as a word, and a word as a wrath.');
  await sleep(1000);
  // The pane stays open from the document before, where it was.
  if (!(await app.exists('.preview'))) await app.keys(['Control', 't']);
  await app.waitFor('.preview .page', 20000);
  if (!(await app.exists('.side .look'))) await app.click('.preview header [data-look]');
  await app.openLook();
  return idOf(name);
}
/** Opens a document again, with its pages and Look. */
async function reopen(name) {
  await app.openProject(name);
  await app.waitFor('.text-view .section', 8000);
  await sleep(400);
  await app.click('.text-view .section .body');
  await sleep(1000);
  if (!(await app.exists('.preview'))) await app.keys(['Control', 't']);
  await app.waitFor('.preview .page', 20000);
  if (!(await app.exists('.side .look'))) await app.click('.preview header [data-look]');
  await app.openLook();
}

try {
  await app.installErrorHook();

  // --- The first document: a type of its own, made of it ---
  const first = await begin('First');
  await app.type('.side .look .search input', 'font');
  await sleep(300);
  await app.lookChoose('Font', 'Gentium Plus');
  await sleep(800);
  await app.click('.side .look .whole [data-save-as]');
  await app.waitFor('.side .look .whole input.type-name', 3000);
  await app.exec(
    `const i = document.querySelector('.side .look .whole input.type-name'); i.value = 'Gentium book'; i.dispatchEvent(new Event('input', { bubbles: true }));`,
  );
  await app.clickText('.side .look .whole .naming button', 'Save');
  await app.waitUntil(
    `return document.querySelector('.side .look .whole .type-line .name')?.textContent.trim() === 'Gentium book'`,
    10000,
    'the type saved',
  );
  await sleep(1500);
  let top = await app.lookTop();
  check(
    'the first document has a type of its own, Gentium book, with no change of its own',
    top.what === 'Gentium book' && top.changes === 0 && kept('gentium-book')?.look?.font?.family === 'Gentium Plus',
    JSON.stringify(top),
  );
  check('its pages are in Gentium Plus, on A4', await typstHas(first, [[/Gentium Plus/, true], [/paper: "a4"/, true]]), said(first));
  await app.screenshot('types-held-1-first');

  // --- The second document: the same type, changed by Save to the type ---
  const second = await begin('Second');
  await app.chooseWhat('Gentium book');
  await sleep(800);
  check('the second document, given Gentium book, is in Gentium Plus', await typstHas(second, [[/Gentium Plus/, true]]), said(second));
  await app.lookSection('Page');
  await sleep(300);
  await app.lookChoose('Size', 'a5');
  await sleep(1000);
  top = await app.lookTop();
  check('A5 is a change of the second document', top.changes === 1 && (await typstHas(second, [[/paper: "a5"/, true]])), JSON.stringify(top));
  await app.click('.side .look .whole [data-save-to]');
  const saved = await app
    .waitUntil(`return Number(document.querySelector('.side .look .whole .state-line')?.dataset.changes ?? 0) === 0`, 10000, 'the change saved')
    .then(() => true, () => false);
  await sleep(1200);
  check(
    'Save to the type puts A5 into Gentium book, and the second document keeps it, with no change of its own',
    saved && kept('gentium-book')?.look?.page?.size === 'a5' && (await typstHas(second, [[/paper: "a5"/, true]])),
    `${JSON.stringify(kept('gentium-book')?.look)} ${said(second)}`,
  );
  await app.screenshot('types-held-2-saved-to');

  // --- The first document: as it was ---
  await reopen('First');
  // Something written, so that the pages are made anew.
  await app.click('.text-view .section .body');
  await app.keys(['End']);
  await app.keys(' More.');
  await sleep(3000);
  top = await app.lookTop();
  check(
    'the first document’s pages are as they were: on A4, in Gentium Plus',
    (await typstHas(first, [[/More\./, true], [/paper: "a4"/, true], [/Gentium Plus/, true]])) && !/paper: "a5"/.test(typst(first)),
    said(first),
  );
  check('and Look counts no change in it, its type Gentium book', top.what === 'Gentium book' && top.changes === 0, JSON.stringify(top));
  await app.screenshot('types-held-3-as-it-was');

  // --- The type chosen again there: the pages follow ---
  await app.chooseWhat('Gentium book');
  check('the type chosen again, the first document’s pages are on A5', await typstHas(first, [[/paper: "a5"/, true], [/Gentium Plus/, true]]), said(first));
  top = await app.lookTop();
  check('still with no change of its own', top.what === 'Gentium book' && top.changes === 0, JSON.stringify(top));
  await app.screenshot('types-held-4-chosen-again');

  // --- The type deleted: the document keeps it ---
  await app.lookSection('Document type');
  await sleep(300);
  await app.clickText('.side .look button', 'Delete this document type…');
  await app.waitFor('dialog[open]', 5000);
  const asked = await app.text('dialog[open]');
  await app.clickText('dialog[open] footer button', 'Delete document type');
  await app.waitGone('dialog[open]', 5000).catch(() => {});
  await sleep(1500);
  top = await app.lookTop();
  check(
    'deleted, the type is gone from the computer and the document keeps it, named as kept in the document',
    !kept('gentium-book') && top.what === 'Gentium book (kept in the document)' && /keep it as it is/.test(asked),
    `${JSON.stringify(top)} ${asked.replace(/\s+/g, ' ').slice(0, 160)}`,
  );
  await app.click('.text-view .section .body');
  await app.keys(['End']);
  await app.keys(' Again.');
  check('and its pages are still on A5, in Gentium Plus', await typstHas(first, [[/Again\./, true], [/paper: "a5"/, true], [/Gentium Plus/, true]]), said(first));
  await app.openChooser();
  const listed = await app.exec(
    `const e = Array.from(document.querySelectorAll('dialog[open] .chooser .template')).find((x) => x.querySelector('.name')?.textContent.trim() === 'Gentium book');
     return e ? { chosen: e.classList.contains('chosen'), says: e.textContent.replace(/\\s+/g, ' ') } : null;`,
  );
  check(
    'the chooser lists it, chosen, as kept in the document',
    !!listed?.chosen && /Kept in the document/.test(listed.says),
    JSON.stringify(listed),
  );
  await app.screenshot('types-held-5-kept');
  await app.closeChooser();

  const errors = await app.pageErrors();
  check('no errors on the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  checks.push({ name: 'the script ran to its end', ok: false });
  await app.screenshot('types-held-error').catch(() => {});
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok).length;
console.log(failed ? `\n${failed} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
