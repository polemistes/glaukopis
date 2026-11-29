// Look shows what the document has (record 0140, stage 1 of the plan of a
// general writing program): a new project of plain words has the page, the
// type, the paragraphs, the headings, its parts and its type, and no line
// numbers, notes, figures or front page; a table put in brings Figures and
// tables with the tables alone, and is not numbered in a plain document;
// Show everything at the foot shows every part; the search finds a setting
// of a part that is not shown. The page of a new document is the plain
// look, Libertinus Serif.

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1440, height: 900 });

/** The Typst of the preview, as last made; nothing before it is. */
function typst() {
  const found = execFileSync('find', [app.dataDir, '-name', 'document.typ'], { encoding: 'utf8' }).trim().split('\n')[0];
  return found ? readFileSync(found, 'utf8') : '';
}
async function until(what, fn, ms = 10000) {
  const start = Date.now();
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(150);
  }
}
const ALWAYS = ['page', 'type', 'paragraphs', 'headings', 'contents', 'document-type'];

try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'A letter');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.click('.diagram .node.root');
  await app.keys(['Alt', 'Shift', 'Enter']);
  await app.waitFor('.diagram .node.renaming .prose', 3000);
  await sleep(120);
  await app.keys('To a friend');
  await app.press('Enter');
  await app.waitGone('.diagram .node.renaming', 3000);
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await sleep(400);
  const body = `.text-view .section[data-section="${await app.exec(
    `return Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading').textContent.includes('To a friend')).dataset.section`,
  )}"] .body`;
  await app.click(body);
  await app.waitFor(`${body} .prose[contenteditable="true"]`);
  await sleep(200);
  await app.keys('Dear friend, the summer was long and the letters few.');

  // --- Look on a document of plain words ---
  await app.keys(['Control', 't']);
  await app.waitFor('.preview .page', 30000);
  await sleep(800);
  await app.click('.preview header [data-look]');
  await app.waitFor('.side .look .chips', 15000);
  await sleep(1500);
  let parts = await app.lookParts();
  check(
    'a document of plain words shows the page, the type, the paragraphs, the headings, its parts and its type, and nothing else',
    JSON.stringify(parts) === JSON.stringify(ALWAYS),
    parts.join(' '),
  );
  check(
    'and no parts of them stand below the chips',
    !(await app.exists('.side .look .part[data-part="notes"]')) &&
      !(await app.exists('.side .look .part[data-part="figures"]')) &&
      !(await app.exists('.side .look .part[data-part="numbers"]')) &&
      !(await app.exists('.side .look .part[data-part="front"]')),
  );
  check(
    'nothing is required of a plain document, and Parts says nothing of requirements',
    !(await app.exec(`return Array.from(document.querySelectorAll('.side .look .part[data-part="contents"] h4')).some((h) => h.textContent.includes('Requirements') || h.textContent.includes('require'))`)),
  );
  check(
    'the page of a new document is the plain look, in Libertinus Serif',
    await until('the Typst of the preview', () => /Libertinus Serif/.test(typst()), 20000).catch(() => false),
  );
  await app.screenshot('look-what-there-is-1-plain');

  // --- the search finds a setting of a part that is not shown ---
  await app.type('.side .look .search input', 'Number pictures');
  await sleep(400);
  check(
    'the search finds a setting of a part that is not shown',
    await app.exec(`return Array.from(document.querySelectorAll('.side .look [data-found] .row')).some((r) => r.textContent.includes('Number pictures'))`),
  );
  await app.exec(`const q = document.querySelector('.side .look .search input'); q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true }));`);
  await sleep(300);

  // --- a table put in brings its part ---
  await app.click(body);
  await app.keys(['Control', 'End']);
  await sleep(150);
  await app.keys(['Control', 'Alt', 't']);
  await app.waitFor('.popover .size input[type="number"]', 3000);
  await sleep(250);
  await app.press('Enter');
  await app.waitGone('.popover');
  await until('the table', () => app.exists(`${body} figure.tabular table`));
  await app.keys('Month');
  await app.press('Tab');
  await app.keys('Letters');
  await sleep(300);
  check(
    'a table in a plain document has no number',
    await app.exec(`return !document.querySelector(arguments[0] + ' figure.tabular figcaption').dataset.label`, body),
  );
  parts = await until('the part of the table', async () => {
    const p = await app.lookParts();
    return p.includes('figures') ? p : null;
  });
  check('the table brings Figures and tables to Look', parts.includes('figures'), parts.join(' '));
  check(
    'with the tables alone, not the pictures or the equations',
    (await app.exists('.side .look .part[data-part="figures"] [data-at="tables"]')) &&
      !(await app.exists('.side .look .part[data-part="figures"] [data-at="figures"]')) &&
      !(await app.exists('.side .look .part[data-part="figures"] [data-at="equations"]')),
  );
  check(
    'and Number tables is there, not ticked',
    (await app.exec(`return ${app.lookRow('Number tables, as “Table 1”')}?.querySelector('input')?.checked ?? null`)) === false,
  );
  await app.lookSection('Figures and tables');
  await app.screenshot('look-what-there-is-2-table');

  // --- Show everything ---
  await app.lookEverything(true);
  parts = await app.lookParts();
  check(
    'Show everything shows every part',
    JSON.stringify(parts) ===
      JSON.stringify(['page', 'type', 'paragraphs', 'headings', 'numbers', 'notes', 'figures', 'front', 'contents', 'document-type']),
    parts.join(' '),
  );
  check(
    'and the requirements in Parts',
    await app.exec(`return Array.from(document.querySelectorAll('.side .look .part[data-part="contents"] h4')).some((h) => h.textContent.includes('Requirements'))`),
  );
  await app.screenshot('look-what-there-is-3-everything');
  await app.lookEverything(false);
  parts = await app.lookParts();
  check(
    'without it, the parts the document has again',
    JSON.stringify(parts) === JSON.stringify(['page', 'type', 'paragraphs', 'headings', 'figures', 'contents', 'document-type']),
    parts.join(' '),
  );

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (e) {
  console.error(e);
  await app.screenshot('look-what-there-is-failed').catch(() => {});
  checks.push({ name: 'the script ran through', ok: false });
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(failed.length ? `\n${failed.length} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
