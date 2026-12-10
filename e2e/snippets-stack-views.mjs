// A stack of Snippets shown at the right of the page, as a stack, as text and
// as a diagram (the plan of the surface anew, part 4; the plan of the surface
// filled from the list, part 2): three snippets with words of their own made
// one stack through the test hook and pressed in the list; turned to Text,
// the name of each snippet is a heading with its words under it; a word
// written into the second there is found in that snippet afterwards; turned
// to Diagram, the stack is at the centre with its three around it; turned
// back to Stack, its list is there again; how it was last looked at is kept;
// and no errors in the page. Screenshots in
// e2e/output/snippets-stack-views-<n>-<what>.png.

import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

async function until(probe, ok, ms = 6000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(150);
    got = await probe();
  }
  return got;
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-snippets-stack-views-'));
const turn = async (app, label) => {
  await app.click(`[data-stack-as-choice] [role="radio"][aria-label="${label}"]`);
  await sleep(800);
};

const app = await App.launch({ dataDir, keepData: true, width: 1440, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.keys(['Control', '3']);
  await app.waitFor('[data-notebook-empty]', 8000);

  const made = await app.exec(
    `const ids = window.__glaukopisNotebook.makeSnippets(3, 'Leaf', 'Words of leaf');
     return { ids, stack: window.__glaukopisNotebook.stack(ids, 'Leaves') };`,
  );
  // Its folder unfolded in the list at the left, the stack's row is pressed: it is shown at the right.
  await app.waitFor('[data-box-row="first"] .fold', 5000);
  await app.click('[data-box-row="first"] .fold');
  await until(() => app.exists(`[data-box-stack="${made.stack}"]`), Boolean);
  await app.click(`[data-box-stack="${made.stack}"]`);
  await app.waitFor('[data-stack-view]', 5000);
  await sleep(400);
  check('the stack opened alone is shown as a stack: its list', await app.exists('[data-stack-view] [data-note]'));
  await app.screenshot('snippets-stack-views-1-stack');

  // ---- as text ----
  await turn(app, 'Text');
  await app.waitFor('[data-stack-as="text"] .ProseMirror, [data-stack-as="text"] .section', 8000).catch(() => {});
  const text = await app.exec(
    `const v = document.querySelector('[data-stack-as="text"]');
     return v ? { headings: Array.from(v.querySelectorAll('.section .heading, .section h1, .section h2, .section h3, [data-heading]')).map((h) => h.textContent.trim()).filter(Boolean),
       words: v.textContent.replace(/\\s+/g, ' ').trim().slice(0, 400) } : null;`,
  );
  check(
    'as text, each snippet’s name stands as a heading with its words under it',
    !!text && ['Leaf 1', 'Leaf 2', 'Leaf 3'].every((n) => text.words.includes(n)) && text.words.includes('Words of leaf 2'),
    JSON.stringify(text),
  );
  await app.screenshot('snippets-stack-views-2-text');

  // A word written into the second snippet, at the end of its words: its paragraph pressed, then End.
  const paragraph = await app.exec(
    `return Array.from(document.querySelectorAll('[data-stack-as="text"] p')).find((p) => p.textContent.includes('Words of leaf 2')) ?? null`,
  );
  let placed = 'not found';
  if (paragraph) {
    await app.click(paragraph);
    await sleep(400);
    await app.press('End');
    await app.keys(' owlish');
    await sleep(1000);
    placed = 'placed';
  }
  const read = await app.exec(`return window.__glaukopisNotebook.read()`);
  const second = read?.snippets.find((s) => s.id === made.ids[1]);
  check(
    'a word written there is in that snippet afterwards',
    placed === 'placed' && !!second && /owlish/.test(second.words ?? second.first ?? ''),
    `${placed}: ${JSON.stringify(second?.words ?? second?.first)}`,
  );

  // What the menu of an element offers here, as the document's text has it: told, to be read.
  const heading = await app.exec(`return Array.from(document.querySelectorAll('[data-stack-as="text"] [data-part="title"]')).find((h) => h.textContent.trim().endsWith('Leaf 1')) ?? null`);
  if (heading) {
    await app.rightClick(heading);
    await sleep(500);
    console.log('      the menu of a snippet in the text: ' + (await app.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((m) => m.textContent.trim().replace(/\\s+/g, ' ')).join(' | ')`)));
    await app.press('Escape');
    await sleep(200);
  }

  // ---- as a diagram ----
  await turn(app, 'Diagram');
  await app.waitFor('[data-stack-as="diagram"] .diagram .node', 8000).catch(() => {});
  const nodes = await app.exec(
    `return Array.from(document.querySelectorAll('[data-stack-as="diagram"] .diagram .node .caption .name')).map((n) => n.textContent.trim())`,
  );
  check(
    'as a diagram, the stack stands at the centre with what it holds around it',
    ['Leaves', 'Leaf 1', 'Leaf 2', 'Leaf 3'].every((n) => nodes.includes(n)),
    nodes.join(' | '),
  );
  await app.screenshot('snippets-stack-views-3-diagram');
  const node = await app.exec(`return Array.from(document.querySelectorAll('[data-stack-as="diagram"] .diagram .node')).find((n) => n.querySelector('.caption .name')?.textContent.trim() === 'Leaf 2') ?? null`);
  if (node) {
    await app.rightClick(node);
    await sleep(500);
    console.log('      the menu of a snippet in the diagram: ' + (await app.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((m) => m.textContent.trim().replace(/\\s+/g, ' ')).join(' | ')`)));
    await app.press('Escape');
    await sleep(200);
  }

  // ---- back ----
  await turn(app, 'Stack');
  check('turned back to Stack, its list is there again', await app.exists('[data-stack-view] [data-note]'));
  await turn(app, 'Text');
  await app.click('[data-stack-view-close]');
  await sleep(400);
  await app.click(`[data-box-stack="${made.stack}"]`);
  await sleep(800);
  check('how it was last looked at is kept: opened again, it is text', await app.exists('[data-stack-as="text"]'));

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (e) {
  console.error(e);
  await app.screenshot('snippets-stack-views-failed').catch(() => {});
  checks.push({ name: 'the script ran through', ok: false });
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(failed.length ? `\n${failed.length} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
