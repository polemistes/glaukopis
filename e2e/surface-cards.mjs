// A surface of cards (stage 2 of docs/plans/the-inbox-and-surfaces.md;
// src/lib/surfaces/): a surface is made and filled from the list at the
// left, with a whole document, an element of a document that is not open,
// and a folder, each a copy that lies where it was let go; a card of text is
// expanded by the arrow in its head, and the wheel is its own where it is
// chosen and the surface's otherwise; a card with elements under
// it is expanded, wider and higher, with their cards inside, and one of them
// expanded shows its own inside it; a card inside is dragged out onto the
// ground, and a card on the ground between two others inside a card, where
// a line shows; Gather makes a new element of two chosen, whose name is
// written at once; a card is made wider by its edge, collapsed and expanded
// each its own; Remove from surface takes a copy away; Save as a document
// makes a document of a card and Copy to copies one into a document at a
// place chosen in its tree, the copy staying, and Ctrl+C gives a card to other programs; a document dropped on the row
// of the surface in the list is copied onto it. Through all of it the documents
// the copies came from are on disk what they were. And a card of a thousand
// elements, expanded, draws only what it shows, and is scrolled and dragged
// in without a wait: the frames are timed, and said. No errors in the page.
// Screenshots in e2e/output/surface-cards-<n>-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const ELEMENT = 'element-6066-11e4-a52e-4f735466cecf';
/** Ctrl, as the driver names the key. */
const CONTROL = '\uE009';
/** How many elements the large card holds. */
const MANY = Number(process.env.GLAUKOPIS_E2E_MANY ?? 1000);
/** How long a frame may take while the large card is scrolled or dragged in, in milliseconds, at the most. */
const WAIT = Number(process.env.GLAUKOPIS_E2E_WAIT ?? 400);

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** Waits, at most `ms`, until `probe` gives what `ok` takes; gives the last it gave. */
async function until(probe, ok = Boolean, ms = 10000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(150);
    got = await probe();
  }
  return got;
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-surface-cards-'));
const app = await App.launch({ width: 1500, height: 940 });

const invoke = (cmd, args) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, cmd, args);

// ---- the list at the left ----

const LIST = '[data-projects-pane] .list';
const documentRow = (name) =>
  `Array.from(document.querySelectorAll('${LIST} .row.project')).find((r) => r.querySelector('.name')?.textContent.trim() === ${JSON.stringify(name)})`;
const rowOf = (name) => app.exec(`return ${documentRow(name)} ?? null`);
const folderRow = (name) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${LIST} .row.folder')).find((r) => r.querySelector('.name')?.textContent.trim() === arguments[0]) ?? null`,
    name,
  );
/** The documents of the list, by name, in their order. */
const documents = () =>
  app.exec(`return Array.from(document.querySelectorAll('${LIST} .row.project .name')).map((n) => n.textContent.trim())`);
/** Unfolds a document in the list, where it is folded. */
async function unfold(name) {
  const open = () => app.exec(`return ${documentRow(name)}?.hasAttribute('data-row-open') ?? false`);
  if (await open()) return;
  await app.click(await app.exec(`return ${documentRow(name)}.querySelector('.fold')`));
  await until(open);
  await sleep(500);
}
/** The row of an element under a document unfolded in the list, by its name. */
const elementRow = (of, name) =>
  app.exec(
    `const tree = ${documentRow(of)}?.nextElementSibling;
     if (!tree?.classList.contains('tree')) return null;
     return Array.from(tree.querySelectorAll('.row.element')).find((r) => r.querySelector('.name')?.textContent.trim() === arguments[0]) ?? null;`,
    name,
  );
/** Unfolds every element under a document unfolded in the list, so that all its rows show. */
async function unfoldAll(name) {
  for (let i = 0; i < 20; i++) {
    const fold = await app.exec(
      `const tree = ${documentRow(name)}?.nextElementSibling;
       if (!tree?.classList.contains('tree')) return null;
       return Array.from(tree.querySelectorAll('.row.element[data-row-holds]:not([data-row-open]) .fold'))[0] ?? null;`,
    );
    if (!fold) return;
    await app.click(fold);
    await sleep(250);
  }
}
/** The names of the rows shown under a document unfolded in the list. */
const rowsUnder = (name) =>
  app.exec(
    `const tree = ${documentRow(name)}?.nextElementSibling;
     if (!tree?.classList.contains('tree')) return null;
     return Array.from(tree.querySelectorAll('.row.element .name')).map((n) => n.textContent.trim());`,
  );

// ---- the surface ----

const SURFACE = '[data-surface-cards]';
/** Every card on the ground, as it is drawn. */
const cards = () =>
  app.exec(
    `return Array.from(document.querySelectorAll('${SURFACE} [data-ground]')).map((k) => {
       const r = k.getBoundingClientRect();
       return { id: k.dataset.card, name: k.getAttribute('aria-label'), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height),
         expanded: k.hasAttribute('data-expanded'), count: k.querySelector(':scope > [data-card-head] [data-card-count]')?.textContent.trim() ?? null };
     });`,
  );
const named = async (name) => (await cards()).find((c) => c.name === name);
/** The card on the ground of that name, as an element of the page. */
const ground = (name) =>
  app.exec(
    `return Array.from(document.querySelectorAll('${SURFACE} [data-ground]')).find((k) => k.getAttribute('aria-label') === arguments[0]) ?? null`,
    name,
  );
/** The cards drawn inside the card on the ground of that name, by name, in their order. */
const insideOf = (name) =>
  app.exec(
    `const k = Array.from(document.querySelectorAll('${SURFACE} [data-ground]')).find((c) => c.getAttribute('aria-label') === arguments[0]);
     return k ? Array.from(k.querySelectorAll('[data-inside]')).map((c) => c.getAttribute('aria-label')) : null;`,
    name,
  );
/** A card inside the card on the ground of that name, by its own name. */
const inner = (of, name) =>
  app.exec(
    `const k = Array.from(document.querySelectorAll('${SURFACE} [data-ground]')).find((c) => c.getAttribute('aria-label') === arguments[0]);
     return Array.from(k?.querySelectorAll('[data-inside]') ?? []).find((c) => c.getAttribute('aria-label') === arguments[1]) ?? null;`,
    of,
    name,
  );
/** The head of a card, by which an expanded one is dragged; and the arrow in it. */
const headOf = (card) =>
  app.exec(`return arguments[0].querySelector(':scope > [data-card-head], :scope > .own > [data-card-head]')`, card);
const arrowOf = (card) =>
  app.exec(
    `return arguments[0].querySelector(':scope > [data-card-head] [data-card-arrow], :scope > .own > [data-card-head] [data-card-arrow]')`,
    card,
  );
/** A point of the window on the ground of the surface: so far from its top left corner. */
const groundAt = (dx, dy) =>
  app.exec(`const r = document.querySelector('${SURFACE}').getBoundingClientRect(); return { x: Math.round(r.left + arguments[0]), y: Math.round(r.top + arguments[1]) }`, dx, dy);
/** A point of the window over an element of the page: so far from its top left corner. */
const pointOn = (el, dx, dy) =>
  app.exec(`const r = arguments[0].getBoundingClientRect(); return { x: Math.round(r.left + arguments[1]), y: Math.round(r.top + arguments[2]) }`, el, dx, dy);

const mouse = (actions) =>
  app.cmd('POST', '/actions', { actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions }] });

/** Drags an element, pressed so far from its middle, to a point of the window; with `hold`, it is not let go until `letGo`. */
async function dragTo(from, to, { hold = false, fromX = 0, fromY = 0 } = {}) {
  const a = await app.el(from);
  const steps = [
    { type: 'pointerMove', origin: { [ELEMENT]: a }, x: fromX, y: fromY },
    { type: 'pointerDown', button: 0 },
    { type: 'pause', duration: 60 },
    { type: 'pointerMove', origin: 'pointer', x: 9, y: 9, duration: 40 },
    { type: 'pointerMove', origin: 'viewport', x: to.x - 12, y: to.y - 12, duration: 160 },
    { type: 'pointerMove', origin: 'viewport', x: to.x - 3, y: to.y - 3, duration: 80 },
    { type: 'pointerMove', origin: 'viewport', x: to.x, y: to.y, duration: 60 },
    { type: 'pause', duration: 120 },
  ];
  if (!hold) steps.push({ type: 'pointerUp', button: 0 });
  await mouse(steps);
  if (!hold) await app.cmd('DELETE', '/actions');
}
async function letGo() {
  await mouse([{ type: 'pointerUp', button: 0 }]);
  await app.cmd('DELETE', '/actions');
}

/** Presses an entry of the menu that is open; one that opens another menu first, where two are named. */
async function choose(...entries) {
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  for (const entry of entries) {
    await sleep(200);
    await app.clickText('.menu [role^="menuitem"]', entry);
  }
  await sleep(300);
}

/** A document as it is on disk, in few signs. */
async function onDisk(id) {
  const loaded = await app.projectLoad(id);
  return JSON.stringify([loaded.state, loaded.updates]);
}

/** Brings a Markdown file into the document open in the view, under its top. */
async function bringIn(path) {
  const at = await app.exec(
    `const r = document.querySelector('.project .work .panes').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }`,
  );
  await app.execAsync(
    `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
     const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
     await emit('tauri://drag-enter', { paths: arguments[0], position });
     await emit('tauri://drag-over', { position });
     await emit('tauri://drag-drop', { paths: arguments[0], position });`,
    [path],
    at.x,
    at.y,
  );
  await app.waitFor('dialog [data-fact="words"]', 120000);
  await app.clickText('dialog footer button', 'Import');
  await until(() => app.exec(`return !document.querySelector('dialog[open]')`), Boolean, 300000);
  if (await app.exists('.found-panel')) {
    await app.click('.found-panel header button[aria-label="Close"]');
    await app.waitGone('.found-panel', 60000);
  }
  // Until it is kept.
  await sleep(2500);
}

const words =
  'The owl of Athena flies only at dusk, when the shapes of the day have grown dim and the work of the day is over. ';

try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');

  // ---- the documents: a book, letters, a shelf of two, one to copy into, and a large one ----
  const shelf = await invoke('folder_create', { name: 'Shelf', parent: null, id: null });
  const made = {};
  for (const [name, folder] of [
    ['Book', null],
    ['Letters', null],
    ['Target', null],
    ['Large', null],
    ['Shelf one', shelf.id],
    ['Shelf two', shelf.id],
  ])
    made[name] = (await invoke('project_create', { name, id: null, folder })).id;
  await invoke('folder_set_open', { id: shelf.id, open: true });
  writeFileSync(
    join(desk, 'book.md'),
    `# Chapter one\n\n${words.repeat(2)}\n\n## A first section\n\n${words}\n\n## A second section\n\n${words}\n\n# Chapter two\n\n${words.repeat(3)}\n\n# Chapter three\n\n${words}\n`,
  );
  writeFileSync(
    join(desk, 'letters.md'),
    `# A letter\n\n${Array.from({ length: 30 }, (_, i) => `${i + 1}. ${words.repeat(2)}`).join('\n\n')}\n\n# Another letter\n\n${words}\n`,
  );
  writeFileSync(join(desk, 'target.md'), `# A place\n\n${words}\n`);
  let large = '';
  for (let i = 1; i <= MANY; i++) large += `# Page ${i}\n\n${i % 3 === 0 ? words.repeat(1 + (i % 4)) : i % 3 === 1 ? 'A line.' : ''}\n\n`;
  writeFileSync(join(desk, 'large.md'), large);
  await app.exec('location.reload();');
  await app.waitFor(`${LIST} .row.project`, 10000);
  await sleep(400);
  for (const [name, file] of [
    ['Book', 'book.md'],
    ['Letters', 'letters.md'],
    ['Target', 'target.md'],
    ['Large', 'large.md'],
  ]) {
    await app.openProject(name);
    await app.waitFor('.project .work .panes', 10000);
    await sleep(400);
    await bringIn(join(desk, file));
  }
  // A document that was never opened is begun, its top made, the first time it is opened at all, also to be
  // read: the two of the shelf are opened once, as a writer's documents have been, so that what is compared
  // below is what a copy does.
  for (const name of ['Shelf one', 'Shelf two']) {
    await app.openProject(name);
    await sleep(600);
  }
  await app.home();
  await sleep(1500);
  await unfold('Book');
  const chapters = await rowsUnder('Book');
  // What is brought in from a file stands under an element named as the file is.
  check('the documents are made, and the book holds what was brought in', (await documents()).includes('Letters') && chapters?.includes('book'), JSON.stringify(chapters));
  const before = { Book: await onDisk(made.Book), Letters: await onDisk(made.Letters), 'Shelf one': await onDisk(made['Shelf one']) };

  // ---- a surface, made and shown ----
  await app.click('[data-new-surface]');
  await app.waitFor('[data-naming]', 5000);
  await app.keys('An overview');
  await app.press('Enter');
  const row = await until(() => app.exec(`return document.querySelector('[data-surface-row]')?.dataset.surfaceRow ?? null`));
  if (!(await app.exists(SURFACE))) await app.click(`[data-surface-row="${row}"]`);
  await app.waitFor(SURFACE, 10000);
  await sleep(500);
  check('a surface on which nothing lies says what to do', (await app.exec(`return document.querySelector('[data-surface-empty]')?.textContent ?? ''`)).includes('Drag'));
  await app.screenshot('surface-cards-1-empty');

  // ---- onto it: a document, an element of a document that is not open, a folder ----
  await dragTo(await rowOf('Book'), await groundAt(80, 70));
  await until(() => named('Book'));
  let book = await named('Book');
  check('a document dragged from the list is one card with its name, collapsed, saying how many it holds', !!book && !book.expanded && Number(book.count) >= 5, JSON.stringify(book));
  const at = await groundAt(80, 70);
  check('and lies where it was let go', !!book && Math.abs(book.x - at.x) < 40 && Math.abs(book.y - at.y) < 40, `${book?.x},${book?.y} for ${at.x},${at.y}`);

  await unfold('Letters');
  await unfoldAll('Letters');
  await dragTo(await elementRow('Letters', 'A letter'), await groundAt(400, 70));
  await until(() => named('A letter'));
  check('an element of a document that is not open is a card', !!(await named('A letter')), JSON.stringify((await cards()).map((c) => c.name)));

  await dragTo(await folderRow('Shelf'), await groundAt(80, 300));
  await until(async () => (await named('Shelf one')) && (await named('Shelf two')));
  const one = await named('Shelf one');
  const two = await named('Shelf two');
  check('a folder lays out a copy of each document in it, none over another', !!one && !!two && (one.x + one.w <= two.x || two.x + two.w <= one.x || one.y + one.h <= two.y || two.y + two.h <= one.y), JSON.stringify([one, two]));
  await app.screenshot('surface-cards-2-filled');

  // ---- a card of text, expanded and scrolled ----
  await app.click(await arrowOf(await ground('A letter')));
  await until(async () => (await named('A letter'))?.expanded);
  await sleep(600);
  const letter = await named('A letter');
  const text = await app.exec(
    `const b = arguments[0].querySelector('[data-card-body]'); return { scroll: b.scrollHeight, client: b.clientHeight, text: b.textContent.length, selectable: getComputedStyle(b.querySelector('[data-card-text] .prose')).webkitUserSelect };`,
    await ground('A letter'),
  );
  check('expanded, a card of text is higher and holds the whole text, which scrolls', letter.h > 300 && text.scroll > text.client + 200 && text.text > 3000, JSON.stringify({ ...letter, ...text }));
  check('its text is read and marked', text.selectable === 'text', text.selectable);
  // Not chosen, the wheel over it is the surface's, which moves; chosen, it is the card's own.
  const wheel = (el) =>
    app.exec(
      `const e = new WheelEvent('wheel', { deltaY: 30, bubbles: true, cancelable: true });
       arguments[0].querySelector('[data-card-text]').dispatchEvent(e); return e.defaultPrevented;`,
      el,
    );
  const taken = await wheel(await ground('A letter'));
  await sleep(300);
  const moved = await named('A letter');
  await app.click(await headOf(await ground('A letter')));
  await sleep(200);
  const left = await wheel(await ground('A letter'));
  await sleep(300);
  const stayed = await named('A letter');
  check('the wheel over a card that is not chosen moves the surface', taken === true && moved.y === letter.y - 30, `${taken}; ${moved.y} was ${letter.y}`);
  check('and over a chosen card it is the card\'s own, to be scrolled by, and the surface stays', left === false && stayed.y === moved.y, `${left}; ${stayed.y} was ${moved.y}`);
  await app.exec(`arguments[0].querySelector('[data-card-body]').scrollTop = 600`, await ground('A letter'));
  await sleep(300);
  await app.screenshot('surface-cards-3-text-expanded');
  await app.click(await arrowOf(await ground('A letter')));
  await until(async () => !(await named('A letter'))?.expanded);

  // ---- a card with elements under it, expanded: their cards inside, and theirs inside them ----
  await app.click(await arrowOf(await ground('Book')));
  await until(async () => (await named('Book'))?.expanded);
  await sleep(600);
  const open = await named('Book');
  let within = await insideOf('Book');
  check('expanded, a card with elements under it is wider, and no lower than it was', open.w > book.w && open.h >= book.h, JSON.stringify(open));
  check('with what it holds as a card inside it', JSON.stringify(within) === JSON.stringify(['book']), JSON.stringify(within));
  await app.click(await arrowOf(await inner('Book', 'book')));
  within = await until(() => insideOf('Book'), (w) => w?.includes('Chapter one'));
  await sleep(500);
  check('a card inside expanded shows those under it inside it, in their order', JSON.stringify(within) === JSON.stringify(['book', 'Chapter one', 'Chapter two', 'Chapter three']), JSON.stringify(within));
  await app.click(await arrowOf(await inner('Book', 'Chapter one')));
  within = await until(() => insideOf('Book'), (w) => w?.includes('A first section'));
  await sleep(500);
  check('and one inside that shows its own inside it, as deep as it goes', JSON.stringify(within) === JSON.stringify(['book', 'Chapter one', 'A first section', 'A second section', 'Chapter two', 'Chapter three']), JSON.stringify(within));
  const high = await named('Book');
  check('and a good deal higher, as high as what it shows up to the most, with the rest scrolled to', high.h > book.h + 200, JSON.stringify(high));
  const frames = await app.exec(
    `const k = arguments[0]; const box = (name) => { const r = Array.from(k.querySelectorAll('[data-inside]')).find((c) => c.getAttribute('aria-label') === name).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
     return { chapter: box('Chapter one'), section: box('A second section'), next: box('Chapter two') };`,
    await ground('Book'),
  );
  check(
    'within the frame of the one it stands under, and what follows under all of it',
    frames.section.l > frames.chapter.l && frames.section.r < frames.chapter.r && frames.section.b < frames.chapter.b && frames.next.t >= frames.chapter.b,
    JSON.stringify(frames),
  );
  await app.screenshot('surface-cards-4-nested');

  // ---- a card inside dragged out onto the ground ----
  await dragTo(await inner('Book', 'A second section'), await groundAt(820, 520));
  await until(() => named('A second section'));
  within = await insideOf('Book');
  check('a card inside dragged onto the ground is out of what held it', !!(await named('A second section')) && !within.includes('A second section'), JSON.stringify(within));

  // ---- a card on the ground put between two others inside a card, where a line shows ----
  const target = await pointOn(await inner('Book', 'Chapter three'), 60, 4);
  await dragTo(await ground('Shelf one'), target, { hold: true });
  const line = await app.exists(`${SURFACE} [data-drop-line]`);
  await app.screenshot('surface-cards-5-line');
  await letGo();
  within = await until(() => insideOf('Book'), (w) => w?.includes('Shelf one'));
  check('a line shows where it will stand', line);
  check('and it stands there, between the two', JSON.stringify(within) === JSON.stringify(['book', 'Chapter one', 'A first section', 'Chapter two', 'Shelf one', 'Chapter three']) && !(await named('Shelf one')), JSON.stringify(within));

  // ---- Gather, with the name written at once ----
  // The expanded card was laid over the others as it was expanded: collapsed, it covers them no more.
  await app.click(await arrowOf(await ground('Book')));
  await until(async () => !(await named('Book'))?.expanded);
  await sleep(300);
  await app.click(await ground('Shelf two'));
  await sleep(150);
  await mouse([
    { type: 'pointerMove', origin: { [ELEMENT]: await app.el(await ground('A second section')) }, x: 0, y: 0 },
  ]);
  await app.cmd('POST', '/actions', {
    actions: [
      { type: 'key', id: 'keyboard', actions: [{ type: 'keyDown', value: CONTROL }, { type: 'pause' }, { type: 'pause' }, { type: 'keyUp', value: CONTROL }] },
      { type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pause' }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }, { type: 'pause' }] },
    ],
  });
  await app.cmd('DELETE', '/actions');
  await sleep(200);
  const chosen = await app.exec(`return Array.from(document.querySelectorAll('${SURFACE} [data-card][aria-selected="true"]')).map((k) => k.getAttribute('aria-label')).sort()`);
  await app.keys(['Control', 'g']);
  await app.waitFor(`${SURFACE} [data-card-name-field]`, 5000);
  await app.keys('Gathered');
  await app.press('Enter');
  const gathered = await until(() => named('Gathered'));
  check('Gather puts what is chosen under a new element, whose name is written at once', JSON.stringify(chosen) === JSON.stringify(['A second section', 'Shelf two']) && gathered?.count === '2' && !(await named('Shelf two')), JSON.stringify({ chosen, gathered }));
  await app.screenshot('surface-cards-6-gathered');

  // ---- a card sized by its edge, collapsed and expanded each its own ----
  await app.click(await headOf(await ground('Gathered')));
  await sleep(200);
  const was = await named('Gathered');
  await app.drag(await app.exec(`return arguments[0].querySelector('[data-card-edge]')`, await ground('Gathered')), { dx: 90, dy: 0 });
  await sleep(400);
  const wider = await named('Gathered');
  await app.click(await arrowOf(await ground('Gathered')));
  await until(async () => (await named('Gathered'))?.expanded);
  await sleep(400);
  const expanded = await named('Gathered');
  await app.drag(await app.exec(`return arguments[0].querySelector('[data-card-edge]')`, await ground('Gathered')), { dx: 60, dy: 0 });
  await sleep(400);
  const expandedWider = await named('Gathered');
  await app.click(await arrowOf(await ground('Gathered')));
  await until(async () => !(await named('Gathered'))?.expanded);
  const again = await named('Gathered');
  check(
    'a card is sized by its edge, collapsed and expanded each with its own size',
    Math.abs(wider.w - was.w - 90) <= 4 && Math.abs(expandedWider.w - expanded.w - 60) <= 4 && again.w === wider.w,
    JSON.stringify({ was: was.w, wider: wider.w, expanded: expanded.w, expandedWider: expandedWider.w, again: again.w }),
  );

  // ---- Remove from surface ----
  await app.rightClick(await headOf(await ground('Gathered')));
  await choose('Remove from surface');
  await until(async () => !(await named('Gathered')));
  check('Remove from surface takes the copy away, with what is under it', !(await named('Gathered')) && !(await named('Shelf two')), JSON.stringify((await cards()).map((c) => c.name)));
  await app.click(SURFACE);
  await app.keys(['Control', 'z']);
  await until(() => named('Gathered'));
  check('and Ctrl+Z brings it back', !!(await named('Gathered')));

  // ---- Save as a document; Copy to ----
  await app.rightClick(await headOf(await ground('Gathered')));
  await choose('Save as a document');
  await until(() => documents(), (d) => d.includes('Gathered'));
  check('Save as a document makes a document of the card, and the copy stays', (await documents()).includes('Gathered') && !!(await named('Gathered')), JSON.stringify(await documents()));
  await unfold('Gathered');
  const saved = await until(() => rowsUnder('Gathered'), (r) => r?.length === 2);
  check('with all that stood under it', JSON.stringify(saved?.slice().sort()) === JSON.stringify(['A second section', 'Shelf two']), JSON.stringify(saved));

  await app.click(await headOf(await ground('A letter')));
  await app.keys(['Control', 'c']);
  const clip = () => app.execAsync(`return (await window.__TAURI_INTERNALS__.invoke('clipboard_read', { primary: false })).text ?? ''`);
  const given = await until(clip, (text) => text.startsWith('A letter'));
  check('Ctrl+C gives the name and the text of a card to other programs', given?.startsWith('A letter\n\n') && given.length > 3000, JSON.stringify(given?.slice(0, 80)));

  await app.rightClick(await headOf(await ground('A letter')));
  await choose('Copy to', 'Target');
  await app.waitFor('dialog[open]', 8000);
  await sleep(300);
  await app.screenshot('surface-cards-7-copy-to');
  await app.clickText('dialog[open] button', 'Copy here');
  await app.waitGone('dialog[open]', 8000);
  await sleep(1500);
  await unfold('Target');
  const copied = await until(() => rowsUnder('Target'), (r) => r?.includes('A letter'));
  check('Copy to copies the card into the document at the place chosen, and the copy stays', !!copied?.includes('A letter') && !!(await named('A letter')), JSON.stringify(copied));

  // ---- dragged off the surface onto the list: copied into a document, and a new document in a folder ----
  await dragTo(await headOf(await ground('A letter')), await pointOn(await rowOf('Target'), 60, 10));
  const twice = await until(() => rowsUnder('Target'), (r) => r?.filter((n) => n === 'A letter').length === 2);
  check('a card dragged onto the row of a document is copied to the end of it, and stays on the surface', twice?.filter((n) => n === 'A letter').length === 2 && !!(await named('A letter')), JSON.stringify(twice));
  await dragTo(await headOf(await ground('A letter')), await pointOn(await app.exec(`return document.querySelector('${LIST} .row.folder[data-folder="inbox"]')`), 60, 10));
  await until(() => documents(), (d) => d.includes('A letter'));
  check('dragged onto the row of a folder it is a new document there, and stays on the surface', (await documents()).includes('A letter') && !!(await named('A letter')), JSON.stringify(await documents()));
  await app.screenshot('surface-cards-7b-off-onto-the-list');

  // ---- dropped on the row of the surface in the list: a copy on the surface ----
  await dragTo(await rowOf('Target'), await pointOn(await app.exec(`return document.querySelector('[data-surface-row]')`), 80, 10));
  const onRow = await until(() => named('Target'));
  check('a document dropped on the row of a surface in the list is copied onto that surface, and lies over nothing', !!onRow && (await cards()).every((c) => c.name === 'Target' || c.x + c.w <= onRow.x || onRow.x + onRow.w <= c.x || c.y + c.h <= onRow.y || onRow.y + onRow.h <= c.y), JSON.stringify(onRow));

  // ---- the documents the copies came from are what they were ----
  const after = { Book: await onDisk(made.Book), Letters: await onDisk(made.Letters), 'Shelf one': await onDisk(made['Shelf one']) };
  const changed = Object.keys(before).filter((name) => after[name] !== before[name]);
  check('the documents the copies came from are on disk what they were', changed.length === 0, `changed: ${changed.join(', ')}; ${changed.map((n) => `${n} ${before[n].length} -> ${after[n].length}`).join('; ')}`);
  await app.screenshot('surface-cards-8-after');

  // ---- a card of a thousand elements ----
  let began = Date.now();
  await unfold('Large');
  await dragTo(await elementRow('Large', 'large'), await groundAt(1020, 70));
  await until(() => named('large'), Boolean, 60000);
  console.log(`      an element with ${MANY} under it is copied onto the surface in ${Date.now() - began} ms`);
  began = Date.now();
  await app.click(await arrowOf(await ground('large')));
  await until(async () => (await named('large'))?.expanded, Boolean, 30000);
  const expandedIn = Date.now() - began;
  await sleep(800);
  const drawn = await app.exec(
    `const k = arguments[0]; const b = k.querySelector('[data-card-body]');
     return { inside: k.querySelectorAll('[data-inside]').length, scroll: b.scrollHeight, client: b.clientHeight, count: k.querySelector(':scope > [data-card-head] [data-card-count]').textContent.trim() };`,
    await ground('large'),
  );
  console.log(`      and expanded in ${expandedIn} ms: ${JSON.stringify(drawn)}`);
  check(`a card of ${MANY} elements, expanded, draws only those it shows`, drawn.count === String(MANY) && drawn.inside > 3 && drawn.inside < 80 && drawn.scroll > MANY * 20, JSON.stringify(drawn));
  await app.screenshot('surface-cards-9-large');

  // Scrolled from its first card to its last: how long each frame takes, beside a frame in which nothing is done.
  const scroll = await app.execAsync(
    `const body = arguments[0].querySelector('[data-card-body]');
     const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
     const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
     const idle = [];
     for (let i = 0; i < 20; i++) { const t = performance.now(); await frame(); await frame(); idle.push(performance.now() - t); }
     const times = [];
     const step = Math.max(300, Math.round((body.scrollHeight - body.clientHeight) / 120));
     while (body.scrollTop + body.clientHeight < body.scrollHeight - 2 && times.length < 400) {
       const t = performance.now();
       body.scrollTop += step;
       await frame(); await frame();
       times.push(performance.now() - t);
     }
     return { idle: Math.round(med(idle)), steps: times.length, median: Math.round(med(times)), max: Math.round(Math.max(...times)), drawn: body.querySelectorAll('[data-inside]').length,
       last: Array.from(body.querySelectorAll('[data-inside]')).pop()?.getAttribute('aria-label') };`,
    await ground('large'),
  );
  console.log(`      scrolled through in ${scroll.steps} steps: a step and its two frames take ${scroll.median} ms (${scroll.idle} ms with nothing done), ${scroll.max} ms at the most; ${scroll.drawn} cards drawn at the end`);
  check(`it scrolls without a wait: no step over ${WAIT} ms`, scroll.max <= WAIT && scroll.last === `Page ${MANY}`, JSON.stringify(scroll));
  await app.screenshot('surface-cards-10-large-scrolled');

  // A card dragged about inside it, held: the frames of the page while it is.
  await app.exec(
    `window.__gaps = []; window.__watching = true; let last = performance.now();
     const tick = (t) => { window.__gaps.push(t - last); last = t; if (window.__watching) requestAnimationFrame(tick); };
     requestAnimationFrame(tick);`,
  );
  const lastCard = await app.exec(`return Array.from(arguments[0].querySelectorAll('[data-inside]')).pop()`, await ground('large'));
  const moves = [
    { type: 'pointerMove', origin: { [ELEMENT]: await app.el(lastCard) }, x: 0, y: 0 },
    { type: 'pointerDown', button: 0 },
    { type: 'pause', duration: 60 },
  ];
  for (let i = 0; i < 60; i++) moves.push({ type: 'pointerMove', origin: 'pointer', x: i % 2 ? 2 : -2, y: i < 30 ? -6 : 5, duration: 16 });
  await mouse(moves);
  const held = await app.exists(`${SURFACE} [data-drop-line]`);
  await app.screenshot('surface-cards-11-large-dragging');
  await letGo();
  const gaps = await app.exec(
    `window.__watching = false; const g = window.__gaps.slice(2).sort((a, b) => a - b);
     return { frames: g.length, median: Math.round(g[Math.floor(g.length / 2)]), max: Math.round(g[g.length - 1]) };`,
  );
  console.log(`      dragged in: ${gaps.frames} frames, ${gaps.median} ms each, ${gaps.max} ms at the most`);
  check(`a card is dragged in it without a wait: a line shows, and no frame over ${WAIT} ms`, held && gaps.max <= WAIT, JSON.stringify(gaps));

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
