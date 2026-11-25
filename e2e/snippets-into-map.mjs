// Snippets into a map (`docs/plans/snippets-and-stacks.md`, stage 4): a text
// snippet, an image snippet and a stack of stacks, made through the test hook
// (the image dropped in as a file), are dragged from the list of Snippets in
// the document pane of a project. The pane shows the loose stacks and
// snippets of all boxes, and a stack opens where it stands. In the tree of
// the text view each becomes an element where it is dropped: the text
// snippet an element of its name and its words, the image snippet an element
// whose text is its image alone, the stack an element of its name whose text
// is its snippets one after another, with the stack in it an element under
// it; each taken back by one Undo. On the diagram the same, the text snippet
// and the stack let go on the ground, the image snippet onto the project's
// own element, under it; each taken back by one Undo. A stack dropped in a
// text being written is its snippets one after another at the point, taken
// back by one Undo. Each snippet and stack then says where it went: the
// snippet as an element of the project, with the element's name, on the page
// of Snippets; the pane marks what went into the project as used; no errors
// in the page. Screenshots in e2e/output/snippets-into-map-<n>-<what>.png.

import { mkdtempSync, writeFileSync } from 'node:fs';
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
    await sleep(150);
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
const PROJECT = 'Night birds';
const PANE = '[data-snippets-pane]';
const TEXT = '.text-view';
const DIAGRAM = '.diagram';

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
writeFileSync(join(desk, 'Owl.png'), png(320, 200));

const app = await App.launch({ width: 1360, height: 900 });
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
  const rectOf = (selector) =>
    app.exec(
      `const r = document.querySelector(arguments[0])?.getBoundingClientRect();
       return r ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height } : null;`,
      selector,
    );
  const read = () => app.exec(`return window.__glaukopisNotebook?.read() ?? null`);
  const undo = async () => {
    await app.click(await app.exec(`return ${app.bar}?.querySelector('[data-undo]') ?? null`));
    await sleep(300);
  };

  /** The elements of the text view: each name, how deep it stands and what its text says. */
  const sections = () =>
    app.exec(
      `return Array.from(document.querySelectorAll('${TEXT} [data-section]')).map((s) => ({
         name: s.querySelector('[data-part="title"]')?.textContent.trim() ?? '',
         level: Number((s.className.match(/level-(\\d+)/) ?? [])[1] ?? -1),
         words: s.querySelector('.body')?.textContent.replace(/\\s+/g, ' ').trim() ?? '',
         figures: s.querySelectorAll('.body figure').length,
       }))`,
    );
  /** The names on the diagram. */
  const nodes = () =>
    app.exec(`return Array.from(document.querySelectorAll('${DIAGRAM} .node .caption .name')).map((n) => n.textContent.trim())`);

  // ---- the snippets, made through the test hook ----
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.keys(['Control', '3']);
  await app.waitFor('[data-notebook-empty]', 8000);
  await until(() => app.exec(`return !!window.__glaukopisNotebook`), Boolean);
  await app.execAsync(`await window.__glaukopisNotebook.addFiles(arguments[0]); return true;`, [join(desk, 'Owl.png')]);
  const owl = await until(read, (r) => r?.snippets.some((s) => s.kind === 'image'), 10000).then(
    (r) => r?.snippets.find((s) => s.kind === 'image') ?? null,
  );
  check('an image snippet is made of a picture taken in', !!owl, JSON.stringify(owl?.name));
  const made = await app.exec(
    `const nb = window.__glaukopisNotebook;
     const [text] = nb.makeSnippets(1, 'Owls', 'Owls hunt by sound.');
     const herons = nb.makeSnippets(2, 'Heron', 'Herons wait');
     const cranes = nb.makeSnippets(1, 'Crane', 'Cranes dance');
     const inner = nb.stack(cranes, 'Cranes');
     const birds = nb.stack([...herons, inner], 'Birds');
     const lines = nb.stack(nb.makeSnippets(2, 'Line', 'Written line'), 'Lines');
     return { text, herons, cranes, inner, birds, lines };`,
  );
  check('a text snippet, a stack of stacks and a stack of two are made', !!made.text && !!made.birds && !!made.inner && !!made.lines, JSON.stringify(made));

  // ---- a project, and Snippets in its document pane ----
  await app.keys(['Control', '1']);
  await app.beginProject();
  await app.type('dialog input', PROJECT);
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor(`${TEXT} [data-section]`, 8000);
  await app.view('text');
  await app.documentPane('references');
  await app.documentPane('notes');
  await app.waitFor(`${PANE} [data-note]`, 8000);
  const rows = () =>
    app.exec(
      `return Array.from(document.querySelectorAll(arguments[0] + ' [data-note], ' + arguments[0] + ' [data-stack-row]')).map((r) => (r.dataset.stackRow ? '▸ ' : '') + r.querySelector('.title').textContent.trim())`,
      PANE,
    );
  const listed = await rows();
  check(
    'the pane lists the loose stacks and snippets of all boxes, the newest first',
    listed.join('|') === `▸ Lines|▸ Birds|Owls 1|${owl?.name}`,
    listed.join(' | '),
  );
  await app.click(`${PANE} [data-stack-row="${made.birds}"] [data-stack-toggle]`);
  const opened = await until(rows, (r) => r.length === 7);
  check(
    'a stack opens where it stands, its snippets and then its stacks',
    opened.join('|') === `▸ Lines|▸ Birds|Heron 1|Heron 2|▸ Cranes|Owls 1|${owl?.name}`,
    opened.join(' | '),
  );
  await app.click(`${PANE} [data-stack-row="${made.birds}"] [data-stack-toggle]`);
  await until(rows, (r) => r.length === 4);
  await app.screenshot('snippets-into-map-1-pane');

  // ---- into the tree of the text view, below the project's own element ----
  const before = await sections();
  /** Below the last element of the tree, near its left: under the project's own element. */
  const belowTree = async () => {
    const column = await rectOf(`${TEXT} .column`);
    const last = await app.exec(
      `const all = document.querySelectorAll('${TEXT} .column > [data-section]'); return all[all.length - 1].getBoundingClientRect().bottom;`,
    );
    return { x: column.left + 60, y: Math.min(last + 12, column.bottom - 4) };
  };

  let at = await belowTree();
  await dragTo(`${PANE} [data-note="${made.text}"]`, at.x, at.y);
  let now = await until(sections, (s) => s.some((e) => e.name === 'Owls 1'));
  let owls = now.find((e) => e.name === 'Owls 1');
  check('a text snippet dropped in the tree is an element of its name', !!owls, JSON.stringify(now));
  check('under the project’s element, its text the snippet’s words', owls?.level === 1 && owls.words.includes('Owls hunt by sound. 1'), JSON.stringify(owls));
  await app.screenshot('snippets-into-map-2-tree-text');
  await undo();
  now = await until(sections, (s) => s.length === before.length);
  check('one Undo takes the element back', now.length === before.length && !now.some((e) => e.name === 'Owls 1'), JSON.stringify(now));

  at = await belowTree();
  await dragTo(`${PANE} [data-note="${owl?.id}"]`, at.x, at.y);
  now = await until(sections, (s) => s.some((e) => e.name === owl?.name && e.figures === 1), 10000);
  const pictured = now.find((e) => e.name === owl?.name);
  check('an image snippet dropped in the tree is an element of its name whose text is its image', pictured?.figures === 1 && pictured.level === 1, JSON.stringify(pictured));
  await undo();
  now = await until(sections, (s) => s.length === before.length);
  check('one Undo takes it back', now.length === before.length, JSON.stringify(now));

  at = await belowTree();
  await dragTo(`${PANE} [data-stack-row="${made.birds}"]`, at.x, at.y);
  now = await until(sections, (s) => s.some((e) => e.name === 'Cranes'));
  const birds = now.find((e) => e.name === 'Birds');
  const cranes = now.find((e) => e.name === 'Cranes');
  check(
    'a stack dropped in the tree is an element of its name, its text its snippets one after another',
    birds?.level === 1 && /Herons wait 1.*Herons wait 2/.test(birds.words),
    JSON.stringify(birds),
  );
  check('and the stack in it an element under it', cranes?.level === 2 && cranes.words.includes('Cranes dance 1'), JSON.stringify(cranes));
  await app.screenshot('snippets-into-map-3-tree-stack');
  await undo();
  now = await until(sections, (s) => s.length === before.length);
  check('one Undo takes the stack’s elements back', now.length === before.length && !now.some((e) => e.name === 'Birds' || e.name === 'Cranes'), JSON.stringify(now));

  // ---- onto the diagram ----
  await app.view('diagram');
  await app.waitFor(`${DIAGRAM} .node`, 8000);
  await sleep(400);
  const nodesBefore = await nodes();
  const ground = async () => {
    const r = await rectOf(DIAGRAM);
    return { x: r.left + r.width * 0.22, y: r.top + r.height * 0.28 };
  };

  at = await ground();
  await dragTo(`${PANE} [data-note="${made.text}"]`, at.x, at.y);
  let shown = await until(nodes, (n) => n.includes('Owls 1'));
  check('a text snippet let go on the ground of the diagram is an element there', shown.includes('Owls 1'), shown.join(' | '));
  await app.screenshot('snippets-into-map-4-diagram-text');
  await undo();
  shown = await until(nodes, (n) => n.length === nodesBefore.length);
  check('one Undo takes it back', shown.length === nodesBefore.length, shown.join(' | '));

  const root = await rectOf(`${DIAGRAM} .node.root`);
  await dragTo(`${PANE} [data-note="${owl?.id}"]`, root.left + root.width / 2, root.top + root.height / 2);
  shown = await until(nodes, (n) => n.includes(owl?.name), 10000);
  check('an image snippet dropped on the project’s own element is an element under it', shown.includes(owl?.name), shown.join(' | '));
  await undo();
  shown = await until(nodes, (n) => n.length === nodesBefore.length);
  check('one Undo takes it back', shown.length === nodesBefore.length, shown.join(' | '));

  at = await ground();
  await dragTo(`${PANE} [data-stack-row="${made.birds}"]`, at.x, at.y);
  shown = await until(nodes, (n) => n.includes('Birds') && n.includes('Cranes'));
  check('a stack of stacks let go on the diagram is its element with the stack in it under it', shown.includes('Birds') && shown.includes('Cranes'), shown.join(' | '));
  await app.screenshot('snippets-into-map-5-diagram-stack');
  await undo();
  shown = await until(nodes, (n) => n.length === nodesBefore.length);
  check('one Undo takes both back', shown.length === nodesBefore.length, shown.join(' | '));

  // ---- a stack into a text being written ----
  await app.view('text');
  const body = `${TEXT} .section.level-0 .body`;
  await app.waitFor(body, 8000);
  await app.click(body);
  await app.waitFor(`${body} .ProseMirror`, 5000);
  await sleep(200);
  await app.keys('Opening words.');
  await sleep(600);
  const written = () => app.exec(`return document.querySelector(arguments[0])?.textContent ?? ''`, `${body} .ProseMirror`);
  await app.drag(`${PANE} [data-stack-row="${made.lines}"]`, `${body} .ProseMirror`);
  let words = await until(written, (w) => w.includes('Written line 2'));
  check(
    'a stack dropped in a text being written is its snippets one after another at the point',
    /Opening words\..*Written line 1.*Written line 2/.test(words),
    words,
  );
  const sectionsNow = await sections();
  check('and makes no element', sectionsNow.length === before.length, JSON.stringify(sectionsNow));
  await app.screenshot('snippets-into-map-6-into-text');
  await undo();
  words = await until(written, (w) => !w.includes('Written line'));
  check('one Undo takes it out, the words written before stay', !words.includes('Written line') && words.includes('Opening words.'), words);

  // ---- where each went ----
  const used = await until(() => app.count(`${PANE} [data-used]`), (n) => n === 4);
  check('the pane marks what went into the project as used', used === 4, String(used));

  await app.go(`#/notebook?note=${made.text}`);
  await app.waitFor('[data-note-went]', 8000);
  // What the notebook says of each, read as the page of Snippets reads it.
  const after = await until(read, Boolean);
  const wentOf = (id) =>
    (after.snippets.find((s) => s.id === id) ?? after.stacks.find((s) => s.id === id))?.went ?? [];
  const textWent = wentOf(made.text);
  check(
    'the text snippet says it went into the project as an element, with the element’s name',
    textWent.length === 2 && textWent.every((w) => w.what === 'element' && w.name === PROJECT && w.called === 'Owls 1' && w.element),
    JSON.stringify(textWent),
  );
  check('the image snippet too', wentOf(owl?.id).some((w) => w.what === 'element' && w.called === owl?.name), JSON.stringify(wentOf(owl?.id)));
  check(
    'the stack, the stack in it and their snippets say the element each went into',
    wentOf(made.birds).some((w) => w.what === 'element' && w.called === 'Birds') &&
      wentOf(made.inner).some((w) => w.what === 'element' && w.called === 'Cranes') &&
      wentOf(made.herons[0]).some((w) => w.what === 'element' && w.called === 'Birds') &&
      wentOf(made.cranes[0]).some((w) => w.what === 'element' && w.called === 'Cranes'),
    JSON.stringify([wentOf(made.birds), wentOf(made.inner)]),
  );
  check(
    'the stack put into the text says it went as text, as its snippets do',
    wentOf(made.lines).some((w) => w.what === 'text') && after.stacks.find((s) => s.id === made.lines)?.snippets.every((id) => wentOf(id).some((w) => w.what === 'text')),
    JSON.stringify(wentOf(made.lines)),
  );
  const said = await app.text('[data-note-went]');
  check('on the page, the snippet says it was used in the project, as an element named so', said.includes('Used in') && said.includes(PROJECT) && said.includes('element') && said.includes('Owls 1'), said);
  await app.screenshot('snippets-into-map-7-went');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('snippets-into-map-failure').catch(() => {});
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await Promise.race([app.close().catch(() => {}), sleep(5000)]);
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
