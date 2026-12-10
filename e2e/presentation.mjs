// A presentation (stage 16 of the plan of a general writing program,
// record 0155): a document type among the others, on pages shaped as a
// screen, 16:9. A document is made a Presentation in Document properties.
// Two stacks made in Snippets, one with a picture and words, one of two
// texts, are dragged into the document from the list of Snippets in the
// document pane: each is an element with elements under it, and so a page,
// those under it standing in its frames. The pages are counted and their
// headings read: a page for each stack, and no title until a title page is
// added (record 0181); added from Parts in Look and moved first in the tree,
// the title on a page of its own. One page is given another arrangement from
// its element's menu, A picture beside words, and is set in its frames. The
// presentation is made a PDF by the core, whose pages are counted and looked
// at. The title page has its rows among the parts in Look. No errors in
// the page. Screenshots in e2e/output/presentation-<n>-<what>.png.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** Waits, at most `ms`, until `probe` gives what `ok` takes; gives the last it gave. */
async function until(probe, ok, ms = 8000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(200);
    got = await probe();
  }
  return got;
}

/** A picture of rings, as PNG. */
function png(width, height) {
  const crcTable = new Int32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c;
  });
  const crc = (buffer) => {
    let c = -1;
    for (const b of buffer) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
  };
  const chunk = (type, data) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([length, body, sum]);
  };
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * 3 + 1);
    for (let x = 0; x < width; x++) {
      const d = Math.hypot(x - width / 2, y - height / 2);
      raw[row + 1 + x * 3] = (150 + 90 * Math.cos(d / 14)) & 0xff;
      raw[row + 2 + x * 3] = (110 + x / 5) & 0xff;
      raw[row + 3 + x * 3] = (90 + y / 3) & 0xff;
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const ELEMENT = 'element-6066-11e4-a52e-4f735466cecf';
const PANE = '[data-snippets-pane]';
const TEXT = '.text-view';

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
writeFileSync(join(desk, 'Owl.png'), png(480, 300));

const app = await App.launch({ width: 1500, height: 940 });

/** The Typst of the preview, as last made; nothing before it is. */
function typst() {
  const found = execFileSync('find', [app.dataDir, '-name', 'document.typ'], { encoding: 'utf8' }).trim().split('\n')[0];
  return found ? readFileSync(found, 'utf8') : '';
}
/** Waits until the Typst of the preview holds what is asked, or not. */
async function typstHas(pattern, yes = true, ms = 20000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (pattern.test(typst()) === yes) return true;
    await sleep(300);
  }
  return false;
}

try {
  await app.installErrorHook();

  /** Drags from an element and lets go at a point of the window. */
  const dragTo = async (from, x, y) => {
    const a = await app.el(from);
    await app.cmd('POST', '/actions', {
      actions: [
        {
          type: 'pointer',
          id: 'mouse',
          parameters: { pointerType: 'mouse' },
          actions: [
            { type: 'pointerMove', origin: { [ELEMENT]: a }, x: 0, y: 0 },
            { type: 'pointerDown', button: 0 },
            { type: 'pause', duration: 60 },
            { type: 'pointerMove', origin: 'viewport', x: Math.round(x) - 30, y: Math.round(y) - 20, duration: 160 },
            { type: 'pointerMove', origin: 'viewport', x: Math.round(x), y: Math.round(y), duration: 100 },
            { type: 'pause', duration: 100 },
            { type: 'pointerUp', button: 0 },
          ],
        },
      ],
    });
    await app.cmd('DELETE', '/actions');
  };
  /** The names of the elements of the text view, with how deep each stands. */
  const sections = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('${TEXT} [data-section]')).map((s) => ({
         name: s.querySelector('[data-part="title"]')?.textContent.trim() ?? '',
         level: Number((s.className.match(/level-(\\d+)/) ?? [])[1] ?? -1),
       }))`,
    );

  // ---- two stacks in Snippets ----
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.waitFor('[data-projects-pane] [data-snippets-row]', 8000);
  await app.click('[data-projects-pane] [data-snippets-row]');
  await app.waitFor('[data-notebook-empty]', 8000);
  await until(() => app.exec(`return !!window.__glaukopisNotebook`), Boolean);
  await app.execAsync(`await window.__glaukopisNotebook.addFiles(arguments[0]); return true;`, [join(desk, 'Owl.png')]);
  const owl = await until(
    () => app.exec(`return window.__glaukopisNotebook?.read()?.snippets.find((s) => s.kind === 'image')?.id ?? null`),
    Boolean,
    10000,
  );
  const made = await app.exec(
    `const nb = window.__glaukopisNotebook;
     const words = nb.makeSnippets(1, 'Hearing', 'Owls hunt by sound, and fly without a sound.');
     const owls = nb.stack([arguments[0], ...words], 'Owls');
     const herons = nb.stack([...nb.makeSnippets(1, 'Waiting', 'Herons wait in the shallows.'), ...nb.makeSnippets(1, 'Striking', 'Then they strike.')], 'Herons');
     return { owls, herons };`,
    owl,
  );
  check('a stack of a picture and words, and a stack of two texts, are made in Snippets', !!owl && !!made.owls && !!made.herons, JSON.stringify(made));

  // ---- a document that is a Presentation ----
  await app.keys(['Control', '1']);
  await app.beginProject();
  await app.type('dialog input', 'Birds of the shore');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor(`${TEXT} [data-section]`, 8000);
  await app.view('text');
  const chosen = await app.chooseWhat('Presentation');
  check('Presentation is among the types, and chosen for the document', chosen !== false && (await app.whatIs()) === 'Presentation', await app.whatIs());

  // ---- the stacks dragged in from Snippets ----
  await app.documentPane('references');
  await app.documentPane('notes');
  await app.waitFor(`${PANE} [data-stack-row="${made.owls}"]`, 8000);
  // Each dropped on the document's own element on the diagram: an element directly under it.
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  for (const stack of [made.owls, made.herons]) {
    const root = await app.exec(
      `const r = document.querySelector('.diagram .node.root').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 };`,
    );
    await dragTo(`${PANE} [data-stack-row="${stack}"]`, root.x, root.y);
    await sleep(800);
  }
  await app.view('text');
  const tree = await until(sections, (s) => s.some((e) => e.name === 'Herons') && s.some((e) => e.name === 'Owls'));
  check(
    'each stack is an element of its name, its snippets under it',
    tree.find((e) => e.name === 'Owls')?.level === 1 && tree.find((e) => e.name === 'Herons')?.level === 1 && tree.filter((e) => e.level === 2).length === 4,
    JSON.stringify(tree),
  );
  await app.screenshot('presentation-1-tree');

  // ---- the pages ----
  await app.keys(['Control', 't']);
  await app.waitFor('.preview .page', 30000);
  check('the pages are shaped as a screen, 16:9', await typstHas(/width: 960pt, height: 540pt/));
  await sleep(1500);
  const pages = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('.preview .page')).map((p) => Array.from(p.querySelectorAll('.line')).map((l) => l.textContent.trim()).join(' '))`,
    );
  let words = await until(pages, (p) => p.length >= 2 && p.some((w) => w.includes('Then they strike')), 20000);
  check('two pages, Owls and Herons, and no title, which no element places', words.length === 2 && /^Owls/.test(words[0] ?? '') && !/Birds of the shore/.test(words.join(' ')), `${words.length}: ${JSON.stringify(words)}`);

  // ---- a title page, suggested by the type, added and moved first ----
  await app.addPart('Title page');
  await app.view('text');
  // Moved first in the text, the cursor in its name: Alt+Up twice.
  const titleName = await app.exec(
    `return Array.from(document.querySelectorAll('.text-view .section .heading .prose')).find((h) => h.textContent.trim() === 'Title page') ?? null`,
  );
  await app.click(titleName);
  await sleep(300);
  await app.keys(['Alt', 'ArrowUp']);
  await sleep(400);
  await app.keys(['Alt', 'ArrowUp']);
  await sleep(400);
  words = await until(pages, (p) => p.length === 3 && /Birds of the shore/.test(p[0] ?? ''), 20000);
  check('three pages: the title, Owls, Herons', words.length === 3, `${words.length}: ${JSON.stringify(words)}`);
  check('the title stands on a page of its own', /Birds of the shore/.test(words[0] ?? '') && !/Owls|Herons/.test(words[0] ?? ''), words[0]);
  check(
    'each stack is a page, its name at the top and what lies under it on it',
    /^Owls/.test(words[1] ?? '') && /hunt by sound/.test(words[1] ?? '') && /^Herons/.test(words[2] ?? '') && /shallows/.test(words[2] ?? '') && /strike/.test(words[2] ?? ''),
    JSON.stringify(words.slice(1)),
  );
  await app.screenshot('presentation-2-pages');

  // ---- the title page among the parts in Look, on a page of its own ----
  await app.openLook('Parts');
  await app.exec(`const d = document.querySelector('.side .look details[data-part-look="title-page"]'); if (d) d.open = true;`);
  await sleep(300);
  const titleRows = await app.exec(
    `return Array.from(document.querySelectorAll('.side .look details[data-part-look="title-page"] .row .what')).map((w) => w.textContent.trim())`,
  );
  check(
    'the title page’s rows stand among the parts, with its element: on a page of its own, and no switch of the title',
    !titleRows.includes('Title printed') && titleRows.includes('On a page of its own'),
    titleRows.join(' | '),
  );
  await app.screenshot('presentation-2b-title-page-rows');

  // ---- one page given another arrangement ----
  await app.elementMenu('Owls', 'Arrangement');
  await app.clickText('.menu [role="menuitem"]', 'A picture beside words');
  check('A picture beside words is set in its frames, two thirds and one', await typstHas(/\(split: "across", shares: \(2, 1, \), parts: \(/));
  words = await until(pages, (p) => p.length === 3, 15000);
  check('and the pages stay three', words.length === 3, `${words.length}`);
  await sleep(1500);
  await app.screenshot('presentation-3-picture-beside-words');

  // ---- the PDF ----
  const pdf = join(app.dataDir, 'presentation.pdf');
  const made2 = await app.execAsync(`
    const invoke = window.__TAURI_INTERNALS__.invoke;
    const format = await invoke('templates_come_to', { id: 'presentation' });
    // Made elsewhere than of a tree, it is printed in the order of its type, which has the title page first.
    const template = await invoke('templates_get', { id: 'presentation' });
    const text = (t) => [{ kind: 'text', text: t, marks: {} }];
    const para = (t) => ({ kind: 'paragraph', content: text(t) });
    const document = {
      title: text('Birds of the shore'),
      sections: [
        { level: 1, depth: 1, element: 'owls', heading: text('Owls'), blocks: [] },
        { level: 2, depth: 2, element: 'hearing', heading: text('Hearing'), blocks: [para('Owls hunt by sound.')] },
        { level: 1, depth: 1, element: 'herons', heading: text('Herons'), blocks: [] },
        { level: 2, depth: 2, element: 'waiting', heading: text('Waiting'), blocks: [para('Herons wait.')] },
        { level: 2, depth: 2, element: 'striking', heading: text('Striking'), blocks: [para('Then they strike.')] },
      ],
      order: null,
    };
    const request = { document, style: 'chicago-author-date', format, template, key: 'presentation' };
    try {
      await invoke('document_export', { request, target: 'pdf', path: ${JSON.stringify(pdf)}, options: {}, ticket: 'presenting' });
      return 'made';
    } catch (e) { return JSON.stringify(e); }`);
  check('the presentation is made a PDF', made2 === 'made' && existsSync(pdf), made2);
  if (existsSync(pdf)) {
    const info = execFileSync('pdfinfo', [pdf], { encoding: 'utf8' });
    const count = Number(/Pages:\s+(\d+)/.exec(info)?.[1] ?? 0);
    const size = /Page size:\s+([\d.]+) x ([\d.]+)/.exec(info);
    check('of three pages shaped as a screen', count === 3 && !!size && Math.abs(Number(size[1]) / Number(size[2]) - 16 / 9) < 0.01, info.replace(/\n/g, ' | '));
    execFileSync('pdftoppm', ['-png', '-r', '40', pdf, join('e2e', 'output', 'presentation-4-pdf')]);
  }

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  check('the script ran to its end', false, String(error?.stack ?? error));
  await app.screenshot('presentation-failed').catch(() => {});
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok).length;
console.log(failed ? `\n${failed} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
