// The labels of images, tables and formulas in the files of word processors, made by the running application: a
// document with images without a label, with Figure and with Map among each other, a table with Table and one
// without, a formula with a number and one without, each pointed to from the text, and a list of the figures and one
// of the tables, is exported to Word and to Writer as the dialog asks for it, and the files are read. Each label is
// counted by a field of its own (SEQ Figure, SEQ Map in Word; a sequence in Writer), with the numbers the pages have,
// and each list has what has its label alone.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** A part of a zipped file, as text. */
const inside = (path, part) => execFileSync('unzip', ['-p', path, part], { encoding: 'utf8', maxBuffer: 1 << 26 });

/** The words of each paragraph of a file of Word or Writer, as they are read. */
function paragraphs(xml, tag) {
  const out = [];
  const opening = new RegExp(`<${tag}[ >]`, 'g');
  for (const found of xml.matchAll(opening)) {
    const from = found.index;
    const close = `</${tag.split(' ')[0]}>`;
    const to = xml.indexOf(close, from);
    if (to < 0) continue;
    const words = xml
      .slice(from, to)
      .replace(/<text:index-body>[^]*$/, '')
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"');
    out.push(words);
  }
  return out;
}

const out = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-labels-'));
const app = await App.launch({ width: 1200, height: 800 });
try {
  await app.installErrorHook();
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Labels');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);

  const made = await app.execAsync(
    `const invoke = window.__TAURI_INTERNALS__.invoke;
     const design = await invoke('templates_design', { id: 'plain' });
     const t = (text) => ({ kind: 'text', text, marks: {} });
     const to = (target) => ({ kind: 'crossref', target });
     const image = (id, label, said) => ({ kind: 'figure', id, file: '', extension: 'png', name: id + '.png',
       caption: [t(said)], alt: '', width: 40, label });
     const cell = (words, header) => ({ content: [{ kind: 'paragraph', content: [t(words)] }], colspan: 1, rowspan: 1, header });
     const table = (id, label, said) => ({ kind: 'table', id, label, caption: [t(said)], width: 0,
       rows: [[cell('Poem', true), cell('Lines', true)], [cell('Iliad', false), cell('15 693', false)]] });
     const document = {
       title: [t('Labels')], references: [],
       sections: [{ level: 1, heading: [t('Things')], element: 'e1', blocks: [
         image('f-none', '', 'An image of nothing in particular'),
         image('f-shield', 'figure', 'The shield'),
         image('f-coast', 'Map', 'The coast'),
         image('f-vase', 'figure', 'The vase'),
         image('f-islands', 'Map', 'The islands'),
         table('t-poems', 'table', 'The poems'),
         table('t-none', '', 'More poems'),
         { kind: 'equation', id: 'e-sum', tex: 'a^2 + b^2 = c^2', label: 'equation' },
         { kind: 'equation', id: 'e-none', tex: 'e^{i\\\\pi} = -1', label: '' },
         { kind: 'paragraph', content: [t('See '), to('f-vase'), t(', '), to('f-islands'), t(', '), to('t-poems'), t(' and '), to('e-sum'), t('.')] },
       ] }],
       parts: [
         { kind: 'list-of-figures', element: 'p-lof', title: [t('Figures')], sections: [] },
         { kind: 'list-of-tables', element: 'p-lot', title: [t('Tables')], sections: [] },
       ],
       order: [{ part: 0 }, { part: 1 }, { sections: [0, 1] }],
     };
     const request = { document, style: 'chicago-author-date', design, key: 'labels' };
     const docx = await invoke('document_export', { request, target: 'docx', path: arguments[0] + '/labels.docx', options: {} });
     const odt = await invoke('document_export', { request, target: 'odt', path: arguments[0] + '/labels.odt', options: {} });
     return { docx, odt };`,
    out,
  );
  check('the document is made for Word and for Writer', !!made.docx && !!made.odt, JSON.stringify(made));

  // --- Word ---
  const word = inside(join(out, 'labels.docx'), 'word/document.xml');
  const seq = (name) => (word.match(new RegExp(` SEQ ${name} \\\\\\* ARABIC `, 'g')) ?? []).length;
  check('in Word each label is counted by a field of its own', seq('Figure') === 2 && seq('Map') === 2 && seq('Table') === 1, `${seq('Figure')} ${seq('Map')} ${seq('Table')}`);
  const said = paragraphs(word, 'w:p').map((p) => p.replace(/\u00a0/g, ' '));
  const has = (lines, line) => lines.some((said) => said.trim() === line);
  check(
    'with the numbers the pages have, Map counted by itself',
    has(said, 'Figure 1. The shield') && has(said, 'Map 1. The coast') && has(said, 'Figure 2. The vase') && has(said, 'Map 2. The islands') && has(said, 'Table 1. The poems'),
    said.filter((s) => /shield|coast|vase|islands|poems/.test(s)).join(' | '),
  );
  check(
    'an image and a table without a label have nothing before what is said of them',
    has(said, 'An image of nothing in particular') && has(said, 'More poems'),
  );
  check('what points to them says what the pages say', has(said, 'See Figure 2, Map 2, Table 1 and (1).'), said.find((s) => s.startsWith('See')));
  const list = (name) => {
    const from = word.indexOf(`\\c &quot;${name}&quot;`);
    if (from < 0) return '';
    const to = word.indexOf('fldCharType="end"', from);
    return word.slice(from, to).replace(/<[^>]+>/g, ' ').replace(/\u00a0/g, ' ');
  };
  const figures = list('Figure');
  check(
    'the list of figures in Word is that of the field of Figure, and has those with that label alone',
    /The shield/.test(figures) && /The vase/.test(figures) && !/coast|islands|nothing in particular/.test(figures),
    figures.replace(/\s+/g, ' ').slice(0, 300),
  );
  const tables = list('Table');
  check('and that of the tables', /The poems/.test(tables) && !/More poems/.test(tables), tables.replace(/\s+/g, ' ').slice(0, 300));

  // --- Writer ---
  const writer = inside(join(out, 'labels.odt'), 'content.xml');
  const declared = ['Figure', 'Map', 'Table'].filter((name) => writer.includes(`<text:sequence-decl text:display-outline-level="0" text:name="${name}"/>`));
  check('in Writer each label is a sequence of its own, declared', declared.length === 3, declared.join(' '));
  const counted = (name) => (writer.match(new RegExp(`<text:sequence [^>]*text:name="${name}"`, 'g')) ?? []).length;
  check('and counts what has it', counted('Figure') === 2 && counted('Map') === 2 && counted('Table') === 1, `${counted('Figure')} ${counted('Map')} ${counted('Table')}`);
  const lines = paragraphs(writer, 'text:p').map((p) => p.replace(/\u00a0/g, ' '));
  check(
    'with the numbers the pages have',
    has(lines, 'Figure 1. The shield') && has(lines, 'Map 2. The islands') && has(lines, 'Table 1. The poems') && has(lines, 'An image of nothing in particular'),
    lines.filter((s) => /shield|islands|poems|nothing/.test(s)).join(' | '),
  );
  check('what points to them says what the pages say', has(lines, 'See Figure 2, Map 2, Table 1 and (1).'), lines.find((s) => s.startsWith('See')));
  const index = (tag) => {
    const from = writer.indexOf(`<text:${tag} `);
    const to = writer.indexOf(`</text:${tag}>`, from);
    return from < 0 ? '' : writer.slice(from, to);
  };
  const lof = index('illustration-index');
  check(
    'the list of figures in Writer is its own, of the sequence Figure, with those with that label alone',
    lof.includes('text:caption-sequence-name="Figure"') && /The shield/.test(lof) && /The vase/.test(lof) && !/coast|islands|nothing in particular/.test(lof),
    lof.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 300),
  );
  const lot = index('table-index');
  check('and that of the tables', lot.includes('text:caption-sequence-name="Table"') && /The poems/.test(lot) && !/More poems/.test(lot));

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('labels-in-files-failure').catch(() => {});
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await app.close();
  rmSync(out, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
