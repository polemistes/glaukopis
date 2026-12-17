// What the scripts share that take and adjust what stands on the pages
// (`taking.mjs`, `adjusting.mjs`): a text brought in as a document, its pages
// looked at, a word of it found on them, clicks and drags, and the bar read.
import { sleep } from './harness.mjs';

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
         if (y < box.top + 150 || y > box.bottom - 60) { s.scrollTop += y - box.top - box.height / 2; return 'on'; }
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

/** The bar as it is read; nothing where none is. What is told and what can be turned are both among its facts. */
export const bar = (app) =>
  app.exec(`
    const at = document.querySelector('[data-taken-bar]');
    if (!at) return null;
    const b = at.getBoundingClientRect();
    const s = ${scroller}.getBoundingClientRect();
    const value = (of) => {
      const field = of.querySelector('[data-dial-value]');
      if (field?.tagName === 'INPUT') return field.value;
      const form = field?.querySelector('select');
      return form ? form.value : of.dataset.told ?? field?.dataset.dialValue ?? '';
    };
    return {
      is: at.dataset.takenBar,
      path: [...at.querySelectorAll('[data-step]')].map((e) => e.textContent.trim()).join(' > '),
      facts: [
        ...[...at.querySelectorAll('[data-fact]')].map((e) => [...e.children].map((c) => c.textContent).join(' ')),
        ...[...at.querySelectorAll('[data-dial]')].map((e) => e.querySelector('.name').textContent.trim() + ' ' + value(e).trim()),
      ],
      on: at.querySelector('[data-dial][data-on]')?.dataset.dial ?? null,
      value: value(at.querySelector('[data-dial][data-on]') ?? at),
      holds: at.querySelector('[data-holds] .place')?.textContent.trim() ?? null,
      fixed: at.querySelector('[data-pin]')?.getAttribute('aria-pressed') === 'true',
      said: !!at.querySelector('[data-let-go]:not([disabled])'),
      inView: b.left >= s.left && b.right <= s.right && b.top >= s.top && b.bottom <= s.bottom,
      box: { left: b.left, top: b.top, right: b.right, bottom: b.bottom },
    };`);
export const says = (b) => (b ? `${b.path}: ${b.facts.join(', ')}${b.holds ? ` | ${b.holds}` : ''}` : 'nothing');

export const letGo = async (app) => {
  await app.press('Escape');
  await until('nothing to be taken', async () => !(await bar(app)));
};

/** The stamps of all pages: others when anything on them is. */
export const stamps = (app) => app.exec(`return window.__glaukopisPages?.stamps().join() ?? ''`);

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
 * Makes a project of a file that is dropped on its diagram, and shows its pages. With `numbersOut`, Leave out the
 * numbers is checked as it is brought in, which it is not until it is: the numbers written into names and before
 * captions, *Table 1:*, are left out, and the captions given their labels.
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
  await app.clickText('dialog footer button', 'Bring it in');
  await until('what is brought in', () => app.exec(`return !document.querySelector('dialog[open]')`), 60000);
  await app.waitFor('.text-view .section', 15000);
  await sleep(1200);
  if (!(await app.exec(`return !!${app.path}?.querySelector('[data-crumb="project"][data-crumb-last]')`)))
    await app.click(await app.exec(`return ${app.path}.querySelector('[data-crumb="project"]')`));
  await sleep(500);
  await app.view('pages');
  await drawn(app);
}
