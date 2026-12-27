// The editor of reference styles, opened by Change this reference style…
// under Reference style in Document properties: a change among the common
// ones is seen in the sample at once, in the parts and in the source; saved
// as a style of one's own, it is taken into use by the document, which is
// made with it.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1500, height: 940 });
try {
  await app.installErrorHook();
  const bib = readFileSync(join(root, 'e2e/fixtures/sample.bib'), 'utf8');
  await app.execAsync(
    `const plan = await window.__TAURI_INTERNALS__.invoke('import_bib_text', { text: arguments[0] });
     await window.__TAURI_INTERNALS__.invoke('import_apply', { plan });`,
    bib,
  );

  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Wrath and the hero');
  await app.clickText('dialog footer button', 'Create');
  // A new document opens as text: the diagram is turned to.
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section');
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.keys('The poem begins with a word ');
  await app.keys('@');
  await app.waitFor('.picker input');
  await app.keys('nagy best');
  await sleep(250);
  await app.press('Enter');
  await app.waitFor('.editor .locator input');
  await app.keys('73');
  await app.press('Enter');
  await app.waitGone('.editor');
  await app.keys('.');

  /** The name of the reference style in use, as its list shows it. */
  const styleShown = () => app.exec(`return document.querySelector('dialog[open] select[data-style]')?.selectedOptions[0]?.textContent.trim() ?? ''`);
  // A document has no bibliography until an element of that kind stands in it: the style's
  // initials are read in what is printed there.
  await app.addPart('Bibliography');

  // --- The style ---
  await app.openAbout('Reference style');
  await app.click('dialog[open] [data-edit-style]');
  await app.waitFor('dialog .editor .form');
  await app.press('Escape');
  await app.waitGone('dialog .editor .form', 3000).catch(() => {});
  check(
    'Escape closes the style, where nothing is changed, and that alone',
    !(await app.exists('dialog .editor .form')) && (await app.exists('dialog[open] [data-edit-style]')),
  );
  await app.click('dialog[open] [data-edit-style]');
  await app.waitFor('dialog .editor .form');
  await app.waitFor('dialog .sample dd', 20000);
  await sleep(300);
  await app.screenshot('editors-1-style');
  const before = await app.exec(
    `return Array.from(document.querySelectorAll('dialog .sample .entries p')).map((p) => p.textContent.trim())`,
  );
  check(
    'the style is shown on works of the library',
    before.length >= 3 && before.some((b) => /Nagy/.test(b)),
    `${before.length} entries`,
  );

  // Bibliography: initials for given names.
  await app.clickText('dialog [role="radio"]', 'Bibliography');
  await sleep(200);
  await app.exec(
    `const selects = document.querySelectorAll('dialog .editor .form select');
     const given = Array.from(selects).find((s) => Array.from(s.options).some((o) => o.value === 'spaced'));
     given.value = 'spaced';
     given.dispatchEvent(new Event('change', { bubbles: true }));`,
  );
  await sleep(2500);
  const after = await app.exec(
    `return Array.from(document.querySelectorAll('dialog .sample .entries p')).map((p) => p.textContent.trim())`,
  );
  check(
    'a change shows in the sample at once',
    after.some((a) => /Nagy, G\./.test(a)) && !after.some((a) => /Nagy, Gregory/.test(a)),
    after.find((a) => /Nagy/.test(a)),
  );
  await app.screenshot('editors-2-initials');

  await app.clickText('dialog [role="radio"]', 'Part by part');
  await sleep(300);
  await app.click('dialog .tree .part:last-child');
  await sleep(200);
  await app.screenshot('editors-3-parts');
  check(
    'the parts of the style are shown as a tree',
    (await app.count('dialog .tree .part')) >= 2 &&
      (await app.exists('dialog .detail .detail-head')),
  );
  // The whole of what is cited: what stands before, after and between its parts is set there.
  await app.click('dialog .tree .part:first-child');
  await sleep(200);
  const said = await app.exec(
    `return Array.from(document.querySelectorAll('dialog .detail .row .what')).map((w) => w.firstChild.textContent.trim())`,
  );
  check(
    'a part shows what can be set of it',
    ['Before', 'After', 'Between'].every((w) => said.some((s) => s.startsWith(w))),
    said.join(' | '),
  );
  await app.screenshot('editors-4-part');

  await app.clickText('dialog [role="radio"]', 'Source');
  await sleep(300);
  const source = await app.exec(
    `return document.querySelector('dialog .source-view textarea').value`,
  );
  check(
    'the source holds the change',
    /<bibliography[^>]*initialize="true"/.test(source),
    source.match(/<bibliography[^>]*>/)?.[0],
  );
  await app.screenshot('editors-5-source');
  await app.clickText('dialog [role="radio"]', 'Common changes');

  await app.exec(
    `const n = document.querySelector('dialog input.name'); n.value = 'Chicago with initials'; n.dispatchEvent(new Event('input', { bubbles: true }));`,
  );
  await app.clickText('dialog footer button', 'Save as my own');
  await app.waitGone('dialog .editor', 8000);
  await sleep(500);
  const style = await app.styleChosen();
  check(
    'a changed style is saved as one’s own and taken into use',
    style === 'chicago-with-initials' && (await styleShown()).includes('Chicago with initials'),
    `${style}: ${await styleShown()}`,
  );
  await app.closeAbout();
  const printed = await app.printed();
  check('the document is made with it', /Nagy, G\./.test(printed), printed.match(/Nagy.{0,40}/)?.[0]);

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('editors-failure').catch(() => {});
  console.error('page errors:', await app.pageErrors().catch(() => []));
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
