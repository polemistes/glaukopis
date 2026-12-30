// What the scripts share that take and adjust what stands on the pages
// (`taking.mjs`, `adjusting.mjs`): a text brought in as a document, its pages
// looked at, a word of it found on them, clicks and drags, and what is taken read.
import { Key, sleep } from './harness.mjs';

export const until = async (what, fn, ms = 15000) => {
  const began = Date.now();
  for (;;) {
    const got = await fn();
    if (got) return got;
    if (Date.now() - began > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(80);
  }
};

/** What the pages are scrolled in, as it is found in the page. */
export const scroller = `document.querySelector('.pages-view .scroller')`;

/** Waits until the pages in view are drawn. */
export const drawn = (app) =>
  until('the pages in view to be drawn', () =>
    app.exec(`
      const s = ${scroller}; if (!s) return false;
      const box = s.getBoundingClientRect();
      const seen = [...s.querySelectorAll('[data-page]')].filter((p) => { const b = p.getBoundingClientRect(); return b.bottom > box.top + 4 && b.top < box.bottom - 4; });
      return seen.length > 0 && seen.every((p) => p.querySelector('canvas[data-drawn]'));`), 60000);

/** Goes to the first page that has a word, and says where it stands in the window. */
export const wordAt = async (app, start) => {
  const ask = () =>
    app.execAsync(
      `const s = ${scroller}; const box = s.getBoundingClientRect();
       const pages = Number(document.querySelector('.pages-view').dataset.pages);
       for (let n = 1; n <= pages; n++) {
         const [at] = await window.__glaukopisPages.word(n, arguments[0]);
         if (!at) continue;
         const page = s.querySelector('[data-page="' + n + '"]');
         if (!page) { s.scrollTop += 500; return 'on'; }
         const b = page.getBoundingClientRect();
         const x = b.left + (at.x / at.page.width) * b.width, y = b.top + (at.y / at.page.height) * b.height;
         if (y < box.top + 30 || y > box.bottom - 60) { s.scrollTop += y - box.top - box.height / 2; return 'on'; }
         return { x: Math.round(x), y: Math.round(y), page: n };
       }
       return null;`,
      start,
    );
  let last;
  const at = await until(`“${start}” on the pages`, async () => {
    const now = await ask();
    if (now === 'on' || !now) return (last = null);
    // Where it stands once the scrolling has come to rest.
    const same = last && Math.abs(last.y - now.y) < 1;
    last = now;
    return same ? now : null;
  });
  await drawn(app);
  return at;
};

export const pointer = async (app, actions) => {
  await app.cmd('POST', '/actions', {
    actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions }],
  });
};
export const move = (app, { x, y }) =>
  pointer(app, [{ type: 'pointerMove', origin: 'viewport', x, y, duration: 30 }]);

/** A click, with so long since the last that the two are not one double click. */
export const click = async (app, { x, y }) => {
  await sleep(700);
  await pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x: Math.round(x), y: Math.round(y) },
    { type: 'pointerDown', button: 0 },
    { type: 'pointerUp', button: 0 },
  ]);
  await sleep(250);
};

/** Two clicks at once, or three: they mark the word they are at, or its paragraph, where the cursor was in a text before. */
export const clicks = async (app, { x, y }, count = 2) => {
  await sleep(700);
  const one = [
    { type: 'pointerDown', button: 0 },
    { type: 'pointerUp', button: 0 },
    { type: 'pause', duration: 40 },
  ];
  await pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x: Math.round(x), y: Math.round(y) },
    ...Array.from({ length: count }, () => one).flat(),
  ]);
  await sleep(300);
};

/** Whether the cursor is in a text of the pages. */
export const isWriting = (app) => app.exec(`return !!document.querySelector('.pages-view [data-pen]')`);

/** Puts the cursor in the text at a point, by as many clicks as that takes: the box is taken first, and in a table that and the cell. */
export const writeAt = async (app, at) => {
  for (let i = 0; i < 5; i++) {
    await click(app, at);
    if (await isWriting(app)) return;
  }
  throw new Error('the cursor came into no text');
};

/** So many clicks take such a step of the way in where nothing is taken yet; what stands in a table takes two more. */
const CLICKS = { box: 1, thing: 2, table: 2, cell: 3 };
/**
 * Goes in at a point until such a step of the way in is taken: `box` by the first click, and by the next
 * `thing`, a paragraph or a heading, which the cursor is then in, or an image; in a table after `table` and
 * `cell`. Of a paragraph then `line` by the panel, `word` by a double click, and `space`, for a point between two
 * words, by marking it with the keys. Gives what is then taken, as `takenNow` tells it. Where the panel is closed
 * it is looked at only at last: it may come to lie over the point.
 */
export const clickInto = async (app, at, is = 'thing') => {
  if (is === 'line' || is === 'word' || is === 'space') {
    await clickInto(app, is === 'space' ? { ...at, x: at.x - 1 } : at);
    if (is === 'line') await app.click(app.panel.within('[data-step-in="line"]'));
    else if (is === 'word') await clicks(app, at);
    else {
      await click(app, { ...at, x: at.x - 1 });
      await app.keys(['Shift', Key.ArrowRight]);
    }
    return until(`a ${is} to be taken`, async () => {
      const now = await takenNow(app);
      return now?.is === is ? now : null;
    }, 3000).catch(() => takenNow(app));
  }
  if (!(await app.panel.shown())) {
    for (let i = 0; i < CLICKS[is]; i++) await click(app, at);
    return takenNow(app);
  }
  let now = null;
  for (let i = 0; i < 5 && now?.is !== is; i++) {
    await click(app, at);
    now = await takenNow(app);
  }
  return now;
};
/** The step that so many further in than a paragraph is. */
export const FURTHER = ['thing', 'line', 'word'];

/** Goes from a word on the pages to the text: it is marked, or the cursor is put in it, and the menu of a right click has *Go to the text*. */
export const toText = async (app, at, { marked = true } = {}) => {
  await writeAt(app, at);
  if (marked) await clicks(app, at);
  await app.exec(
    `const at = { bubbles: true, cancelable: true, view: window, clientX: arguments[0], clientY: arguments[1], button: 2 };
     document.elementFromPoint(arguments[0], arguments[1]).dispatchEvent(new MouseEvent('contextmenu', at));`,
    // Within the word, and not at its very edge.
    at.x + 2,
    at.y,
  );
  await app.clickText('.menu [role^="menuitem"]', 'Go to the text');
};

/** What is taken, as the panel beside the pages tells it (`Panel.read` in `harness.mjs`); nothing where nothing is. */
export const takenNow = (app, setting) => app.panel.read(setting);
export const says = (b) => (b ? `${b.path}: ${b.facts.join(', ')}${b.holds ? ` | ${b.holds}` : ''}` : 'nothing');

export const letGo = async (app) => {
  // What is open over the pages, as the colours, is closed by the first; and of a text Escape goes first to the box or
  // the cell that it stands in.
  for (let i = 0; i < 4 && !(await app.panel.nothing()); i++) {
    await app.press('Escape');
    await sleep(200);
  }
  await until('nothing to be taken', () => app.panel.nothing());
};

/** The stamps of all pages: others when anything on them is. */
export const stamps = (app) => app.exec(`return window.__glaukopisPages?.stamps().join() ?? ''`);

/**
 * What a box says that has some words the same on every page, as a header has: an element with them is made where new texts go,
 * with fields among them as `{page}` and `{name:chapter}`. What else the box says is put beside it.
 */
export const boxWords = async (app, said, name = said) => ({
  carries: { element: await app.exec('return window.__glaukopisPages.forBox(arguments[0], arguments[1])', name, said) },
  same: true,
  textStyle: 'running',
});
/** Has it said where new texts go, in a new element called *Loose elements*, so that it is not asked as something is made for a box. */
export const placeSaid = async (app) => {
  await app.exec('return window.__glaukopisPages.place()');
  await sleep(200);
};
/** The same of an image of the library, by its hash, its ending and its name. */
export const boxImage = async (app, { hash, extension, name, alt = '' }) => ({
  carries: { element: await app.exec('return window.__glaukopisPages.forBox(arguments[0], arguments[1])', name, { hash, extension, name, alt }) },
  same: true,
});

/** Does something, and waits until the pages have been made with it and what is in view is drawn. */
export const remade = async (app, does, ms = 20000) => {
  const were = await stamps(app);
  await does();
  await until('the pages to be made anew', async () => (await stamps(app)) !== were, ms);
  await drawn(app);
  await sleep(250);
};

/** The maps of some pages, or of all. */
export const maps = (app, numbers) =>
  app.execAsync(
    `const all = arguments[0] ?? window.__glaukopisPages.stamps().map((_, i) => i + 1);
     const out = []; for (const n of all) out.push(await window.__glaukopisPages.map(n)); return out;`,
    numbers ?? null,
  );

/**
 * All that stands on the pages, page by page in the order it is read: each
 * thing as the map has it, with the page and the box it stands in, the words
 * it has there, how its first letter looks, and where that leads.
 */
export const thingsOn = (app) =>
  app.execAsync(
    `const out = [];
     for (let n = 1; n <= window.__glaukopisPages.stamps().length; n++) {
       const map = await window.__glaukopisPages.map(n);
       for (const box of map.boxes) for (const thing of box.things) {
         const told = thing.lines ? await window.__glaukopisPages.told(thing) : null;
         out.push({ ...thing, page: n, box: box.name, words: (told?.words ?? '').replace(/\\s+/g, ' ').trim(), look: told?.look ?? {}, leads: told?.leads ?? null });
       }
     }
     return out;`,
  );

/** The same of a document whose text or diagram is shown: its pages are turned to, read, and turned from again. */
export async function shownOnPages(app, read = thingsOn) {
  const was = await app.viewShown();
  await app.view('pages');
  await drawn(app);
  const got = await read(app);
  await app.view(was);
  await sleep(300);
  return got;
}

/**
 * Has the document in view say what captions begin with, which the plain document does not: what is added then gets
 * one. The view that was shown is shown again.
 */
export async function captionsBegin(app, said = { figure: '@figure {count}.', table: '@table {count}.', equation: '({count})' }) {
  const was = await app.viewShown();
  await app.view('pages');
  await drawn(app);
  await app.exec(
    `window.__glaukopisPages.design(arguments[0])`,
    Object.fromEntries(Object.entries(said).map(([of, words]) => [`captions/${of}`, { text: words }])),
  );
  await sleep(500);
  await app.view(was);
  await sleep(300);
}

/**
 * Makes a project of a file that is dropped on its diagram, and shows its pages. With `numbersOut`, Leave out the
 * numbers is checked as it is brought in, which it is not until it is: the numbers written into names are left out,
 * and those that captions begin with, *Table 1:*, are counts.
 */
export async function broughtIn(app, name, file, { numbersOut = false } = {}) {
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', name);
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(300);
  const at = await app.exec(
    `const r = document.querySelector('.project .work .panes').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }`,
  );
  await app.execAsync(
    `const emit = (event, payload) => window.__TAURI_INTERNALS__.invoke('plugin:event|emit', { event, payload });
     const position = { x: arguments[1] * devicePixelRatio, y: arguments[2] * devicePixelRatio };
     await emit('tauri://drag-enter', { paths: arguments[0], position });
     await emit('tauri://drag-over', { position });
     await emit('tauri://drag-drop', { paths: arguments[0], position });`,
    [file],
    at.x,
    at.y,
  );
  await app.waitFor('dialog [data-fact="words"]', 30000);
  if (numbersOut && (await app.exec(`return document.querySelector('dialog [data-numbers] input[type=checkbox]')?.checked === false`))) {
    await app.click('dialog [data-numbers] input[type=checkbox]');
    await sleep(200);
  }
  await app.clickText('dialog footer button', 'Import');
  await until('what is brought in', () => app.exec(`return !document.querySelector('dialog[open]')`), 60000);
  await app.waitFor('.text-view .section', 15000);
  await sleep(1200);
  if (!(await app.exec(`return !!${app.path}?.querySelector('[data-crumb="project"][data-crumb-last]')`)))
    await app.click(await app.exec(`return ${app.path}.querySelector('[data-crumb="project"]')`));
  await sleep(500);
  await app.view('pages');
  await drawn(app);
}
