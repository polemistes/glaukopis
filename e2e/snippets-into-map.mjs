// Between the trees (record 0146; stage 7 of
// docs/plans/a-general-writing-program.md). Snippets stands in the list at
// the left, over the documents. A text snippet, an image snippet and a stack
// of stacks, made through the test hook (the image dropped in as a file), are
// dragged from the list of Snippets in the document pane of a document. Into
// the tree of the text view a text snippet is moved: an element of its name
// and its words, gone from Snippets, and one Undo brings it back there. A
// stack is an element of its name with its snippets as elements under it, and
// the stack in it an element under it with its snippet. On the diagram an
// image snippet dropped on the document's own element is an element under it,
// whose text is its image. With Ctrl held a snippet is copied and stays. A
// stack dropped in a text being written is its snippets one after another,
// and stays in Snippets. From the document, an element dragged by its grip onto
// the list of Snippets in the pane with Ctrl held is copied there, and the
// document keeps it; onto the row of Snippets in the list at the left, without
// Ctrl, it is moved there and gone from the document. On the page of
// Snippets, a snippet dragged onto the document's row in the list at the left
// is moved to the end of the document. No errors in the page. Screenshots in
// e2e/output/snippets-into-map-<n>-<what>.png.

import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { App, Key, sleep } from './harness.mjs';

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
  /** Drags to a point of the window; `keys` are held through the drag, as `App.drag` holds them. */
  const dragTo = async (from, x, y, keys = []) => {
    const a = await app.el(from);
    const steps = [
      { type: 'pointerMove', origin: { [ELEMENT]: a }, x: 0, y: 0 },
      { type: 'pointerDown', button: 0 },
      { type: 'pause', duration: 60 },
      { type: 'pointerMove', origin: 'viewport', x: Math.round(x) - 30, y: Math.round(y) - 20, duration: 160 },
      { type: 'pointerMove', origin: 'viewport', x: Math.round(x), y: Math.round(y), duration: 100 },
      { type: 'pause', duration: 100 },
      { type: 'pointerUp', button: 0 },
    ];
    const sources = [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: steps }];
    if (keys.length) {
      steps.push({ type: 'pause', duration: 30 });
      const held = keys.map((k) => Key[k] ?? k);
      sources.push({
        type: 'key',
        id: 'keyboard',
        actions: [
          ...held.map((value) => ({ type: 'keyDown', value })),
          ...Array.from({ length: Math.max(steps.length - 2 * held.length, 0) }, () => ({ type: 'pause', duration: 0 })),
          ...held.map((value) => ({ type: 'keyUp', value })),
        ],
      });
    }
    await app.cmd('POST', '/actions', { actions: sources });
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
         id: s.dataset.section,
         name: s.querySelector('[data-part="title"]')?.textContent.trim() ?? '',
         level: Number((s.className.match(/level-(\\d+)/) ?? [])[1] ?? -1),
         words: s.querySelector('.body')?.textContent.replace(/\\s+/g, ' ').trim() ?? '',
         figures: s.querySelectorAll('.body figure').length,
       }))`,
    );
  /** The names on the diagram. */
  const nodes = () =>
    app.exec(`return Array.from(document.querySelectorAll('${DIAGRAM} .node .caption .name')).map((n) => n.textContent.trim())`);

  // ---- Snippets stands with the documents ----
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.waitFor('[data-projects-pane] [data-snippets-row]', 8000);
  await app.click('[data-projects-pane] [data-snippets-row]');
  await app.waitFor('[data-notebook-empty]', 8000);
  check('the row of Snippets in the list at the left opens its page, the list beside it', await app.exists('[data-projects-pane] [data-snippets-row][data-current]'));

  // ---- the snippets, made through the test hook ----
  await until(() => app.exec(`return !!window.__glaukopisNotebook`), Boolean);
  await app.execAsync(`await window.__glaukopisNotebook.addFiles(arguments[0]); return true;`, [join(desk, 'Owl.png')]);
  const owl = await until(read, (r) => r?.snippets.some((s) => s.kind === 'image'), 10000).then(
    (r) => r?.snippets.find((s) => s.kind === 'image') ?? null,
  );
  check('an image snippet is made of a picture taken in', !!owl, JSON.stringify(owl?.name));
  const made = await app.exec(
    `const nb = window.__glaukopisNotebook;
     const [text] = nb.makeSnippets(1, 'Owls', 'Owls hunt by sound.');
     const [kept] = nb.makeSnippets(1, 'Kept', 'Kept in Snippets.');
     const [later] = nb.makeSnippets(1, 'Later', 'Moved from the page.');
     const herons = nb.makeSnippets(2, 'Heron', 'Herons wait');
     const cranes = nb.makeSnippets(1, 'Crane', 'Cranes dance');
     const inner = nb.stack(cranes, 'Cranes');
     const birds = nb.stack([...herons, inner], 'Birds');
     const lines = nb.stack(nb.makeSnippets(2, 'Line', 'Written line'), 'Lines');
     return { text, kept, later, herons, cranes, inner, birds, lines };`,
  );
  check('text snippets, a stack of stacks and a stack of two are made', !!made.text && !!made.birds && !!made.inner && !!made.lines, JSON.stringify(made));

  // ---- a document, and Snippets in its document pane ----
  await app.keys(['Control', '1']);
  await app.beginProject();
  await app.type('dialog input', PROJECT);
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor(`${TEXT} [data-section]`, 8000);
  const projectId = await app.exec(`return decodeURIComponent(location.hash.split('/')[2] ?? '').split('?')[0]`);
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
  check('the pane lists the loose stacks and snippets', listed.includes('▸ Birds') && listed.includes('Owls 1'), listed.join(' | '));
  await app.screenshot('snippets-into-map-1-pane');

  // ---- into the tree of the text view: moved ----
  const before = await sections();
  /** Below the last element of the tree, near its left: under the document's own element. */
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
  const owls = now.find((e) => e.name === 'Owls 1');
  check('a text snippet dropped in the tree is an element of its name, its text the snippet’s words', owls?.level === 1 && owls.words.includes('Owls hunt by sound. 1'), JSON.stringify(owls));
  let listedNow = await until(rows, (r) => !r.includes('Owls 1'));
  check('and is gone from Snippets: it was moved', !listedNow.includes('Owls 1'), listedNow.join(' | '));
  await app.screenshot('snippets-into-map-2-tree-text');
  await undo();
  now = await until(sections, (s) => s.length === before.length);
  listedNow = await until(rows, (r) => r.includes('Owls 1'));
  check('one Undo takes the element back, and the snippet is in Snippets again', now.length === before.length && listedNow.includes('Owls 1'), listedNow.join(' | '));

  at = await belowTree();
  await dragTo(`${PANE} [data-stack-row="${made.birds}"]`, at.x, at.y);
  now = await until(sections, (s) => s.some((e) => e.name === 'Crane 1'));
  const birds = now.find((e) => e.name === 'Birds');
  const herons = now.filter((e) => e.name.startsWith('Heron'));
  const cranes = now.find((e) => e.name === 'Cranes');
  const crane = now.find((e) => e.name === 'Crane 1');
  check('a stack dropped in the tree is an element of its name', birds?.level === 1, JSON.stringify(birds));
  check(
    'its snippets elements under it, and the stack in it an element under it with its snippet',
    herons.length === 2 && herons.every((h) => h.level === 2 && h.words.includes('Herons wait')) && cranes?.level === 2 && crane?.level === 3,
    JSON.stringify(now),
  );
  await app.screenshot('snippets-into-map-3-tree-stack');
  await undo();
  now = await until(sections, (s) => s.length === before.length);
  listedNow = await until(rows, (r) => r.includes('▸ Birds'));
  check('one Undo takes the stack’s elements back, and the stack is in Snippets again', now.length === before.length && listedNow.includes('▸ Birds'), listedNow.join(' | '));

  // ---- with Ctrl: copied ----
  // Dropped on the ground under the tree, as the snippets before it: the top of a document has no name over its text, and so no grip.
  at = await belowTree();
  await dragTo(`${PANE} [data-note="${made.kept}"]`, at.x, at.y, ['Control']);
  now = await until(sections, (s) => s.some((e) => e.name === 'Kept 1'));
  listedNow = await rows();
  check('with Ctrl a snippet is copied: an element in the document, and still in Snippets', now.some((e) => e.name === 'Kept 1') && listedNow.includes('Kept 1'), listedNow.join(' | '));
  await undo();
  await until(sections, (s) => s.length === before.length);

  // ---- onto the diagram ----
  await app.view('diagram');
  await app.waitFor(`${DIAGRAM} .node`, 8000);
  await sleep(400);
  const nodesBefore = await nodes();
  const root = await rectOf(`${DIAGRAM} .node.root`);
  await dragTo(`${PANE} [data-note="${owl?.id}"]`, root.left + root.width / 2, root.top + root.height / 2);
  let shown = await until(nodes, (n) => n.includes(owl?.name), 10000);
  check('an image snippet dropped on the document’s own element is an element under it', shown.includes(owl?.name), shown.join(' | '));
  listedNow = await until(rows, (r) => !r.includes(owl?.name));
  check('and is gone from Snippets', !listedNow.includes(owl?.name), listedNow.join(' | '));
  await app.screenshot('snippets-into-map-4-diagram-image');
  await undo();
  shown = await until(nodes, (n) => n.length === nodesBefore.length);
  check('one Undo takes it back', shown.length === nodesBefore.length, shown.join(' | '));

  // ---- a stack into a text being written: text, and it stays ----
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
  const words = await until(written, (w) => w.includes('Written line 2'));
  check('a stack dropped in a text being written is its snippets one after another at the point', /Opening words\..*Written line 1.*Written line 2/.test(words), words);
  listedNow = await rows();
  check('and stays in Snippets', listedNow.includes('▸ Lines'), listedNow.join(' | '));
  await app.screenshot('snippets-into-map-5-into-text');
  await app.press('Escape');
  await sleep(300);

  // ---- from the document into Snippets: copied ----
  // An element of the document, to carry: made under the document's own element, and named.
  await app.newElementUnder();
  await app.keys('Hunting at dusk');
  await app.press('Enter');
  await sleep(600);
  await app.press('Escape');
  await sleep(300);
  now = await until(sections, (s) => s.some((e) => e.name === 'Hunting at dusk'));
  const dusk = now.find((e) => e.name === 'Hunting at dusk');
  check('an element of the document is written', !!dusk, JSON.stringify(now.map((e) => e.name)));
  await app.drag(`${TEXT} [data-section="${dusk?.id}"] .grip`, `${PANE} [data-snippets-pane-list]`, { keys: ['Control'] });
  listedNow = await until(rows, (r) => r.includes('Hunting at dusk'));
  now = await sections();
  check(
    'an element dragged onto the list of Snippets in the pane with Ctrl is copied there, the newest, and the document keeps it',
    listedNow[0] === 'Hunting at dusk' && now.some((e) => e.name === 'Hunting at dusk'),
    listedNow.join(' | '),
  );
  await app.screenshot('snippets-into-map-6-into-snippets');

  await app.drag(`${TEXT} [data-section="${dusk?.id}"] .grip`, '[data-projects-pane] [data-snippets-row]');
  listedNow = await until(rows, (r) => r.filter((n) => n === 'Hunting at dusk').length === 2);
  check('onto the row of Snippets in the list at the left, without Ctrl, it is moved there', listedNow.filter((n) => n === 'Hunting at dusk').length === 2, listedNow.join(' | '));
  now = await until(sections, (s) => !s.some((e) => e.name === 'Hunting at dusk'));
  check('and gone from the document', !now.some((e) => e.name === 'Hunting at dusk'), JSON.stringify(now.map((e) => e.name)));

  // ---- from the page of Snippets onto the document's row: moved ----
  await app.click('[data-projects-pane] [data-snippets-row]');
  await app.waitFor('[data-notebook]', 8000);
  await until(() => app.exec(`return !!window.__glaukopisNotebook`), Boolean);
  // Snippets opens as its surface (record 0173): its list is chosen, where the snippet has its row.
  await app.click(await app.waitFor('[data-shown-as-choice] [role="radio"][aria-label="List"]', 8000));
  await app.waitFor(`[data-notebook] [data-note="${made.later}"]`, 8000);
  await app.drag(`[data-notebook] [data-note="${made.later}"]`, `[data-projects-pane] [data-project="${projectId}"]`);
  const after = await until(read, (r) => r && !r.snippets.some((s) => s.id === made.later));
  check('a snippet dragged from the page onto the document’s row leaves Snippets', !!after && !after.snippets.some((s) => s.id === made.later));
  await app.screenshot('snippets-into-map-7-onto-the-project');
  await app.click(`[data-projects-pane] [data-project="${projectId}"]`);
  await app.waitFor(`${TEXT} [data-section]`, 8000);
  now = await until(sections, (s) => s.some((e) => e.name === 'Later 1'));
  const later = now.find((e) => e.name === 'Later 1');
  check('and is an element at the end of the document', later?.level === 1 && now[now.length - 1]?.name === 'Later 1', JSON.stringify(now.map((e) => e.name)));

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
