// Every document kept as Org: a document with a speaker, verse (with
// a number that was typed at a line), a quotation, a list, a note, a citation of a work of the
// library, a number at a place and a comment, pasted as what Glaukopis copies; its folder holds
// project.org and references.bib once it is saved, each line as the Org
// form has it; what is copied of the text is as it is seen, not Org, and
// its HTML has the quotation and the list as such; and the folder, opened
// as an Org file from the home page, makes a new document whose Org form
// is the first's.

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

async function until(whatFor, fn, ms = 15000) {
  const start = Date.now();
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${whatFor}`);
    await sleep(200);
  }
}

/** The folders of the documents on disk, each with what its project.org says, if it has one. */
function projectFolders(data) {
  const root = join(data, 'projects');
  if (!existsSync(root)) return [];
  return readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const dir = join(root, d.name);
      const org = join(dir, 'project.org');
      return { id: d.name, dir, org: existsSync(org) ? readFileSync(org, 'utf8') : null };
    });
}

/** Everything the script checks, as Glaukopis copies it, with a citation of the work with this id, and what is said of its two numberings. */
const pastedHtml = (work) =>
  [
    '<p data-pm-slice="0 0 []" data-kind="speaker">Nurse</p>',
    `<p data-kind="line" data-numberings='${JSON.stringify({ n1: { from: true } })}'><span class="linemark" data-numbers='${JSON.stringify({ n1: { number: '312' } })}'></span>If only the Argo had never flown<br>through the dark Clashing Rocks</p>`,
    '<p data-kind="quote"><span data-numbering="n2" class="place-number"></span>Sing, goddess, the wrath of Achilles.</p>',
    '<p data-kind="item">The ship</p>',
    '<p data-kind="item">The fleece</p>',
    `<p>As Nagy says <span data-citation='${JSON.stringify([{ id: work, locator: '73' }])}' data-mode="normal">x</span>, the gods came first.<span data-footnote><span>So Nagy, who is not alone.</span></span></p>`,
    '<p>It belongs to gods before men.</p>',
  ].join('');

const app = await App.launch({ width: 1360, height: 900 });
try {
  await app.installErrorHook();

  // --- A work in the library, to be cited by its key ---
  await app.go('#/library');
  await app.waitForText('h3', 'No references yet');
  await app.clickText('button', 'New reference');
  await app.waitFor('dialog .form');
  const field = (name) => `dialog [data-field="${name}"] :is(input, textarea)`;
  await app.type(`dialog [data-field="author"] input[aria-label="Author: family name"]`, 'Nagy');
  await app.type(`dialog [data-field="author"] input[aria-label="Author: given names"]`, 'Gregory');
  await app.type(field('title'), 'The Best of the Achaeans');
  await app.type(field('publisher'), 'Johns Hopkins University Press');
  await app.type(field('date'), '1979');
  await sleep(600);
  const key = await app.attr('dialog [data-field="key"] input', 'placeholder');
  check('the work is keyed nagy1979', key === 'nagy1979', key);
  await app.clickText('dialog footer button', 'Add reference');
  await app.waitGone('dialog');
  await app.waitFor('.list .item');
  const work = await app.execAsync(`return (await window.__TAURI_INTERNALS__.invoke('library_list')).entries[0].id`);

  // --- A document, an element with a kind, and its text ---
  await app.go('#/');
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Medea');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  const add = async (where, name) => {
    // A new element under the one selected, or after it: the keys of the tree.
    await app.keys(where === 'under' ? ['Alt', 'Shift', 'Enter'] : ['Alt', 'Enter']);
    await app.waitFor('.diagram .node.renaming .prose', 3000);
    await sleep(120);
    await app.keys(name);
    await app.press('Enter');
    await app.waitGone('.diagram .node.renaming', 3000);
    await sleep(80);
  };
  await app.click('.diagram .node.root');
  await add('under', 'The prologue');
  await add('after', 'Nurse');
  await app.rightClick(await app.findByText('.diagram .node', 'Nurse'));
  await app.waitFor('.menu');
  await sleep(150);
  await app.clickText('.menu [role^="menuitem"]', 'Label');
  await sleep(200);
  await app.clickText('.menu [role^="menuitem"]', 'New label…');
  await app.waitForText('dialog[open] h2', 'New label', 3000);
  await sleep(200);
  await app.keys('Character');
  await app.clickText('dialog[open] footer button', 'Create');
  await app.waitGone('dialog[open]', 3000);
  await sleep(300);

  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await sleep(400);

  // --- Two numberings of the document: of its lines, and of places in it ---
  await app.addNumberings({ id: 'n1', numbers: 'lines', every: 5 }, { id: 'n2', name: 'Verse', numbers: 'places' });
  const body = await app.exec(
    `const s = Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading')?.textContent.includes('prologue'));
     return s.querySelector('.body');`,
  );
  await app.click(body['element-6066-11e4-a52e-4f735466cecf']);
  await app.waitFor('.text-view .section .body .prose[contenteditable="true"]');
  await sleep(200);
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
  await sleep(500);
  const shape = await app.exec(
    `const s = Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading')?.textContent.includes('prologue'));
     return Array.from(s.querySelectorAll('.body .prose > p')).map((p) => (p.dataset.kind || 'text') + ':' + p.textContent.replace(/\\s+/g, ' ').trim());`,
  );
  const is = (kind, words) => shape.some((p) => p.startsWith(`${kind}:`) && p.endsWith(words));
  check(
    'the text has a speaker, verse, a quotation, a list and paragraphs',
    /^speaker:.*Nurse$/.test(shape[0]) &&
      is('line', 'If only the Argo had never flownthrough the dark Clashing Rocks') &&
      is('quote', 'Sing, goddess, the wrath of Achilles.') &&
      is('item', 'The ship') &&
      is('item', 'The fleece') &&
      shape[shape.length - 1] === 'text:It belongs to gods before men.',
    shape.join(' | '),
  );
  check(
    'the citation is of the work of the library, and the note is a note',
    (await app.exists('.text-view .section .body .citation')) &&
      (await app.exists('.text-view .section .body .footnote')),
  );
  check(
    'a number is said at a line of the verse, and one stands at a place',
    await app.exec(`return !!document.querySelector('.text-view .section .body p[data-numberings] .linemark[data-numbers]') && !!document.querySelector('.text-view .section .body p span[data-numbering]')`),
  );
  await app.screenshot('org-1-pasted');

  // --- A comment on the last words ---
  for (let i = 0; i < 11; i++) await app.keys(['Shift', 'ArrowLeft']);
  await sleep(100);
  await app.keys(['Control', 'Alt', 'c']);
  await app.waitFor('.beginning textarea', 3000);
  await app.keys('Is this Nagy’s phrase?');
  await app.press('Enter');
  await app.waitFor('.thread', 3000);
  await sleep(300);

  // --- What is copied as text is as it is seen; its HTML has the quotation and the list ---
  const prologue = await app.exec(
    `const s = Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading')?.textContent.includes('prologue'));
     return s.querySelector('.body .prose > p:last-child');`,
  );
  await app.click(prologue['element-6066-11e4-a52e-4f735466cecf']);
  await sleep(150);
  await app.keys(['Control', 'a']);
  await sleep(250);
  const copiedBoth = await app.exec(
    `const pm = document.activeElement.closest('.prose');
     const kept = {};
     const e = new Event('copy', { bubbles: true, cancelable: true });
     Object.defineProperty(e, 'clipboardData', { value: {
       setData: (t, v) => { kept[t] = v; }, getData: (t) => kept[t] ?? '', clearData: () => {}, types: [],
     } });
     pm.dispatchEvent(e);
     return [kept['text/plain'] ?? '', kept['text/html'] ?? ''];`,
  );
  const [copied, copiedHtml] = copiedBoth;
  check(
    'what is copied as text is as it is seen: no signs of Org, the points with bullets, the citation as shown',
    !copied.includes('#+BEGIN') &&
      !copied.includes('[cite:') &&
      copied.includes('Sing, goddess, the wrath of Achilles.') &&
      copied.includes('• The ship\n• The fleece') &&
      copied.includes('(Nagy 1979, 73)') &&
      copied.includes('[So Nagy, who is not alone.]'),
    copied.split('\n').slice(0, 6).join(' / '),
  );
  check(
    'and its HTML has the quotation and the list as such',
    /<blockquote>.*Sing, goddess/.test(copiedHtml) && /<ul><li><p data-kind="item">The ship/.test(copiedHtml),
    copiedHtml.slice(0, 200),
  );
  await app.press('ArrowRight');

  // --- Saved: the folder holds the Org form and the works ---
  // The document is closed by going home, which saves it and writes its copy at once.
  await app.go('#/');
  await app.waitFor('[data-start]', 8000);
  const first = await until('project.org in the folder of the document', () =>
    projectFolders(app.dataDir).find((f) => f.org && f.org.includes(':COMMENTS:')),
  );
  const org = first.org;
  const has = (line) => org.split('\n').some((l) => l.trim() === line);
  check('project.org begins with the title', org.startsWith('#+TITLE: Medea\n'), org.split('\n')[0]);
  check('the document is the first headline, its elements under it', has('* Medea') && has('** The prologue') && has('** Nurse'));
  check('an element has its id and its kind', /:KIND:\s+Character/.test(org) && /:ID:\s+project/.test(org));
  check('the kinds of the document stand under its headline', org.includes(':ELEMENT_KINDS:\n- Character ::'));
  check(
    'the numberings of the document stand under its headline, each by its name or by what it numbers',
    org.includes(':NUMBERINGS:\n- lines :: id=n1 numbers=lines every=5\n- verse :: id=n2 name=Verse numbers=places\n:END:'),
    (org.match(/:NUMBERINGS:\n[^]*?:END:/) ?? [''])[0],
  );
  check(
    'the speaker and the verse after it as blocks by their ids, with what is said of its numbering before it and of its number in it',
    org.includes(
      '#+BEGIN_speaker\nNurse\n#+END_speaker\n\n#+ATTR_GLAUKOPIS: :numberings lines\n#+BEGIN_line\nIf only the Argo had never flown {:lines 312} \\\\\nthrough the dark Clashing Rocks\n#+END_line\n',
    ),
    (org.match(/#\+BEGIN_speaker\n[^]*?#\+END_line/) ?? [''])[0],
  );
  check('the quotation, with a number where it stands', has('#+BEGIN_quote') && has('{@verse}Sing, goddess, the wrath of Achilles.'));
  check('the list', has('- The ship') && has('- The fleece'));
  check(
    'the citation by its key, and the note',
    org.includes('[cite:@nagy1979 73]') && org.includes('[fn::So Nagy, who is not alone.]'),
  );
  check(
    'the comment, on its words',
    /:COMMENTS:\n- \[\d{4}-\d\d-\d\d[^\]]*\] on "before men\.": Is this Nagy’s phrase\?/.test(org),
    (org.match(/:COMMENTS:\n.*\n/) ?? [''])[0].trim(),
  );
  const bib = readFileSync(join(first.dir, 'references.bib'), 'utf8');
  check('references.bib holds the work cited, by its key', /@book\{nagy1979,/.test(bib) && /Best of the Achaeans/.test(bib), bib.split('\n')[0]);

  // --- Opened as an Org file: a new document with the same Org form ---
  // As Import an Org file… does once the folder of the first is chosen: the
  // dialog that chooses a file cannot be answered from here.
  await app.list('Documents');
  await app.click('[data-projects-new]');
  await sleep(200);
  check('the home offers to import an Org file', (await app.findByText('[role^="menuitem"]', 'Import an Org file…').catch(() => null)) !== null);
  await app.press('Escape');
  await app.exec(`void window.__glaukopisOrg.open(arguments[0])`, first.dir);
  // The work is among the references as it is in the file: there is nothing to ask.
  const opened = await until('the new document, or a question about its works', async () =>
    (await app.exists('dialog[open]')) ? 'asked' : (await app.exists('.text-view .section, .diagram .node.root')) && 'opened',
  );
  check('nothing is asked of a work in which nothing differs', opened === 'opened', opened);
  await app.waitFor('.text-view .section, .diagram .node.root', 15000);
  await sleep(600);
  const second = await until('the folder of the new document with its Org form', () =>
    projectFolders(app.dataDir).find((f) => f.id !== first.id && f.org),
  );
  const named = (text) => text.replace(/^#\+TITLE: .*$/m, '#+TITLE: ~').replace(/^\* .*$/m, '* ~');
  const a = named(first.org);
  const b = named(second.org);
  if (a !== b) {
    const la = a.split('\n');
    const lb = b.split('\n');
    const at = la.findIndex((l, i) => l !== lb[i]);
    console.log(`      first differs at line ${at + 1}:\n      ${la[at]}\n      ${lb[at]}`);
  }
  check('the new document’s Org form is the first’s: names, kinds, texts, comments', a === b);
  check('the new document is named as the first, or beside it', /^#\+TITLE: Medea/.test(second.org), second.org.split('\n')[0]);
  const shown = await app.exec(`return document.body.textContent.includes('If only the Argo') || document.body.textContent.includes('The prologue')`);
  check('and it is open', shown);
  await app.screenshot('org-2-opened');

  // --- A file written by hand that cites a work which is nowhere ---
  const hand = join(app.dataDir, 'by-hand.org');
  writeFileSync(hand, `#+TITLE: By hand\n* Songs\nSo it is said [cite:see @nobody1999 12], and so [cite:@${key} 73].\n`);
  await app.exec(`void window.__glaukopisOrg.open(arguments[0])`, hand);
  // It is gone through in the document pane at once, as those of a Markdown file are.
  await app.waitForText('[data-found], .panel', 'nobody1999', 8000).catch(() => {});
  check('a loose citation is gone through at once', await app.exec(`return /nobody1999 is a tag that none/.test(document.body.textContent.replace(/\\s+/g, ' '))`));
  await sleep(500);
  await app.view('text');
  const loose = await until('the loose citation of the file', () =>
    app.exec(`return Array.from(document.querySelectorAll('.text-view .found')).map((f) => f.textContent).join(' | ')`),
  );
  check('a work that is nowhere is a loose citation, as it is written', loose === '[cite:see @nobody1999 12]', String(loose));
  check('and the one that is there is cited', (await app.exec(`return Array.from(document.querySelectorAll('.text-view .citation')).map((c) => c.textContent.trim()).join(' | ')`)) === '(Nagy 1979, 73)');
  await sleep(500);
  await app.screenshot('org-3-loose');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('org-failure').catch(() => {});
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
