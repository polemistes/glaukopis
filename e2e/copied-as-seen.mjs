// What is copied of a text is as it is seen (step 27a of the typesetting):
// a text with a line break, italics, a citation, a note, a list within a
// list, a table and a quotation is copied by Ctrl+C through the system's
// clipboard; its words are as the text shows them, with no signs; its
// HTML, read by Pandoc, has the lists, the table and the quotation; and
// pasted into another element by Ctrl+V it is the text it was. The signs
// of Org and Markdown in text that is pasted stay as they are written. And
// an element that is copied in the diagram gives other programs its name and
// its text, and is pasted there as an element.

import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** The text, pasted as what Glaukopis copies, with a citation of the work with this id. */
const pastedHtml = (work) =>
  [
    `<p>As was said <span data-citation='${JSON.stringify([{ id: work, locator: '73' }])}' data-mode="normal">x</span><br>and <em>more</em>.<span data-footnote><span>A note.</span></span></p>`,
    '<p data-kind="item">One</p>',
    '<p data-kind="numbered" data-indent="1">First</p>',
    '<p data-kind="numbered" data-indent="1">Second</p>',
    '<p data-kind="item">Two</p>',
    '<table><tr><td>Achaeans</td><td>1186</td></tr><tr><td>Trojans</td><td>0</td></tr></table>',
    '<p data-kind="quote">Sing, goddess.</p>',
    '<p>The end.</p>',
  ].join('');

/** The words that are to be copied of it. */
const SEEN = [
  'As was said (Nagy 1979, 73)',
  'and more. [A note.]',
  '',
  '• One',
  '    1. First',
  '    2. Second',
  '• Two',
  '',
  'Achaeans\t1186',
  'Trojans\t0',
  '',
  'Sing, goddess.',
  '',
  'The end.',
].join('\n');

const app = await App.launch({ width: 1360, height: 900 });
try {
  await app.installErrorHook();

  // --- A work in the library, to be cited ---
  await app.go('#/library');
  await app.waitForText('h3', 'No references yet');
  await app.clickText('button', 'New reference');
  await app.waitFor('dialog .form');
  const field = (name) => `dialog [data-field="${name}"] :is(input, textarea)`;
  await app.type(`dialog [data-field="author"] input[aria-label="Author: family name"]`, 'Nagy');
  await app.type(`dialog [data-field="author"] input[aria-label="Author: given names"]`, 'Gregory');
  await app.type(field('title'), 'The Best of the Achaeans');
  await app.type(field('date'), '1979');
  await sleep(600);
  await app.clickText('dialog footer button', 'Add reference');
  await app.waitGone('dialog');
  await app.waitFor('.list .item');
  const work = await app.execAsync(`return (await window.__TAURI_INTERNALS__.invoke('library_list')).entries[0].id`);

  // --- A document of two elements ---
  await app.go('#/');
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Copied');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  const add = async (where, name) => {
    await app.keys(where === 'under' ? ['Alt', 'Shift', 'Enter'] : ['Alt', 'Enter']);
    await app.waitFor('.diagram .node.renaming .prose', 3000);
    await sleep(120);
    await app.keys(name);
    await app.press('Enter');
    await app.waitGone('.diagram .node.renaming', 3000);
    await sleep(80);
  };
  await app.click('.diagram .node.root');
  await add('under', 'Written');
  await add('after', 'Pasted');
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await sleep(400);

  const section = (name) =>
    `Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading')?.textContent.includes(${JSON.stringify(name)}))`;
  const into = async (name) => {
    const body = await app.exec(`return ${section(name)}.querySelector('.body')`);
    await app.click(body['element-6066-11e4-a52e-4f735466cecf']);
    await app.waitFor('.text-view .section .body .prose[contenteditable="true"]');
    await sleep(200);
  };
  /** The shape of the text of an element: each block by its kind, indent and words, with what stands in it. */
  const shape = (name) =>
    app.exec(
      `const prose = ${section(name)}.querySelector('.body .prose');
       return Array.from(prose.children).map((b) => {
         // The words alone: not the number of a note, which counts through the document, nor the label of a run of a kind.
         const words = (e) => { const c = e.cloneNode(true); c.querySelectorAll('.note-mark, .run-label').forEach((m) => m.remove()); return c.textContent.replace(/\\s+/g, ' ').trim(); };
         if (b.matches('p')) return (b.dataset.kind || 'text') + (b.dataset.indent ? '/' + b.dataset.indent : '') + ':' + words(b)
           + (b.querySelector('em') ? ' +em' : '') + (b.querySelector('.citation') ? ' +citation' : '') + (b.querySelector('.footnote') ? ' +note' : '') + (b.querySelector('.hard-break') ? ' +break' : '');
         if (b.querySelector('table')) return 'table:' + Array.from(b.querySelectorAll('tr')).map((r) => Array.from(r.querySelectorAll('td, th')).map((c) => c.textContent.trim()).join(',')).join(';');
         return b.tagName.toLowerCase() + ':' + b.textContent.trim();
       });`,
    );

  await into('Written');
  await app.exec(
    `const html = arguments[0];
     const pm = document.activeElement.closest('.prose');
     const e = new Event('paste', { bubbles: true, cancelable: true });
     Object.defineProperty(e, 'clipboardData', { value: {
       getData: (t) => (t === 'text/html' ? html : ''),
       types: ['text/html'], files: [], items: [],
     } });
     pm.dispatchEvent(e);`,
    pastedHtml(work),
  );
  await sleep(600);
  const written = await shape('Written');
  check(
    'the text is written: a break, italics, a citation, a note, a list within a list, a table, a quotation',
    written.some((b) => b.includes('+em') && b.includes('+citation') && b.includes('+note') && b.includes('+break')) &&
      written.some((b) => b.startsWith('numbered/1:First')) &&
      written.some((b) => b.startsWith('table:Achaeans,1186;Trojans,0')) &&
      written.some((b) => b.startsWith('quote:Sing, goddess.')),
    written.join(' | '),
  );
  await app.screenshot('copied-as-seen-1-written');

  // --- Copied by Ctrl+C, through the system's clipboard ---
  await app.execAsync(`await navigator.clipboard.writeText('something else')`).catch(() => {});
  await app.keys(['Control', 'a']);
  await sleep(200);
  await app.keys(['Control', 'c']);
  const clip = () =>
    app.execAsync(
      `const c = await window.__TAURI_INTERNALS__.invoke('clipboard_read', { primary: false });
       return { text: c.text ?? '', html: c.html ?? '' };`,
    );
  let held = await clip();
  for (let i = 0; i < 30 && !held.text.startsWith('As was said'); i++) {
    await sleep(250);
    held = await clip();
  }
  check('the words copied are as the text shows them, with no signs', held.text === SEEN, JSON.stringify(held.text));

  // --- The HTML, as Pandoc reads it ---
  const html = held.html;
  // For whoever wants to see what a word processor makes of it: soffice --infilter="HTML (StarWriter)" --convert-to odt.
  writeFileSync(join(root, 'e2e/output/copied-as-seen.html'), html);
  check(
    'and has a note as a word processor knows one, with its words after the text',
    /<a[^>]*sdfootnoteanc[^>]*>.*1.*<\/a>/.test(html) && /<div[^>]*id="sdfootnote1".*A note\./s.test(html),
  );
  let native = '';
  try {
    native = execFileSync('pandoc', ['-f', 'html', '-t', 'native'], { input: html, encoding: 'utf8' });
  } catch (error) {
    native = String(error);
  }
  check(
    'its HTML, read by Pandoc, has a list within a list, a table and a quotation',
    /BulletList[\s\S]*OrderedList/.test(native) && /Table/.test(native) && /BlockQuote/.test(native),
    native.replace(/\s+/g, ' ').slice(0, 300),
  );

  // --- Pasted by Ctrl+V into another element ---
  await into('Pasted');
  await app.keys(['Control', 'v']);
  await app.waitUntil(`return ${section('Pasted')}.querySelectorAll('.body .prose > *').length > 3`, 6000, 'the paste').catch(() => {});
  await sleep(400);
  const pasted = await shape('Pasted');
  check('pasted into another element, it is the text it was', JSON.stringify(pasted) === JSON.stringify(written), pasted.join(' | '));
  await app.screenshot('copied-as-seen-2-pasted');

  // --- Text with the signs of Org and Markdown in it, pasted as text: the signs stay, and its lists are lists ---
  const signs = 'As [cite:@nagy1979] *says*:\n\n3. /One/\n   - =in= it\n4. Two\n\n#+begin_quote\nSing.\n#+end_quote';
  await app.keys(['Control', 'a']);
  await app.exec(
    `const dt = new DataTransfer();
     dt.setData('text/plain', arguments[0]);
     document.activeElement.closest('.prose').dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));`,
    signs,
  );
  await sleep(500);
  const plain = await shape('Pasted');
  check(
    'the signs in pasted text stay as they are written, and its lists are lists',
    JSON.stringify(plain) ===
      JSON.stringify([
        'text:As [cite:@nagy1979] *says*:',
        'numbered:/One/',
        'item/1:=in= it',
        'numbered:Two',
        'text:#+begin_quoteSing.#+end_quote +break',
      ]),
    plain.join(' | '),
  );
  await app.screenshot('copied-as-seen-3-signs');

  // --- The element itself, copied in the diagram ---
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.click(await app.findByText('.diagram .node', 'Written'));
  await sleep(200);
  await app.keys(['Control', 'c']);
  for (let i = 0; i < 30 && !held.text.startsWith('Written'); i++) {
    await sleep(250);
    held = await clip();
  }
  check('an element that is copied gives other programs its name and its text', held.text === `Written\n\n${SEEN}`, JSON.stringify(held.text));
  check('the name as a heading, and its text with all it has', /<h1[^>]*>Written<\/h1>/.test(held.html) && held.html.includes('sdfootnote1') && held.html.includes('<table'), held.html.slice(0, 200));
  const before = await app.count('.diagram .node');
  await app.keys(['Control', 'v']);
  await app.waitUntil(`return document.querySelectorAll('.diagram .node').length > ${before}`, 4000, 'the element pasted').catch(() => {});
  const nodes = await app.exec(`return [...document.querySelectorAll('.diagram .node')].map((n) => n.textContent.trim())`);
  check('and is pasted there as the element it is', nodes.length === before + 1 && nodes.filter((n) => n.startsWith('Written')).length === 2, nodes.join(' | '));
  await app.screenshot('copied-as-seen-4-an-element');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('copied-as-seen-failure').catch(() => {});
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await Promise.race([app.close().catch(() => {}), sleep(5000)]);
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
