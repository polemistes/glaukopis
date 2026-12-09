// A long stack (`docs/plans/snippets-and-stacks.md`, stage 2): a thousand
// snippets made through the test hook and made one stack; it stands under its
// folder in the list at the left with its count, and dragged from there onto
// the surface it is a stack of a stack's size whose lines scroll, few of them
// drawn, never a card for each (the plan of the surface anew, part 3); its
// row pressed, it is shown at the right of the page, and scrolled to its end,
// where its last snippet is drawn; End in its list chooses the last; and the
// × closes it, the surface still there. The time of
// each is told, measured in the page from the press to the frame after what
// was waited for is drawn; opening, scrolling and the surface are each
// held under a second. Few rows are drawn at once, however long the stack.
// Screenshots in e2e/output/notebook-stack-long-<n>-<what>.png.

import { rmSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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

const COUNT = 1000;
const SECOND = 1000;
const SURFACE = '[data-surface]';
const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-notebook-stack-long-'));

/**
 * Does something in the page and waits until `ready` (a function's body,
 * given nothing, giving whether it is so) holds and the frame after it is
 * drawn; gives the milliseconds from before it was done.
 */
const timed = (app, doIt, ready) =>
  // The two bodies are written into the script itself: the page's policy
  // lets no string be made a function there.
  app.execAsync(
    `const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
     const ready = () => { ${ready} };
     const t0 = performance.now();
     (() => { ${doIt} })();
     const end = t0 + 20000;
     while (!ready()) {
       if (performance.now() > end) throw new Error('not ready after twenty seconds');
       await frame();
     }
     await frame();
     return Math.round(performance.now() - t0);`,
  );

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.keys(['Control', '3']);
  await app.waitFor('[data-notebook-empty]', 8000);

  // ---- a thousand snippets, made one stack ----
  const made = await app.execAsync(
    `const t0 = performance.now();
     const ids = window.__glaukopisNotebook.makeSnippets(arguments[0], 'Page');
     const stack = window.__glaukopisNotebook.stack(ids);
     return { stack, count: ids.length, ms: Math.round(performance.now() - t0) };`,
    COUNT,
  );
  console.log(`      a thousand snippets made and stacked in ${made.ms} ms`);
  check('a thousand snippets are made and stacked through the test hook', made.count === COUNT && !!made.stack, JSON.stringify(made));
  const stack = made.stack;

  // ---- the surface: from the list onto the ground, a stack whose lines scroll ----
  await app.click('[data-box-row="first"]');
  await sleep(300);
  if (!(await app.exists(SURFACE))) await app.click('[data-shown-as-choice] [role="radio"][aria-label="Surface"]');
  await app.waitFor(SURFACE, 5000);
  // The press on the row unfolded it already, where it holds anything.
  if ((await app.attr('[data-box-row="first"]', 'aria-expanded')) !== 'true') await app.click('[data-box-row="first"] .fold');
  const item = await until(
    () => app.exec(`const i = document.querySelector('[data-box-stack="${stack}"]'); return i ? { count: i.querySelector('.count')?.textContent.trim() } : null;`),
    Boolean,
  );
  check('the stack stands under its folder in the list with its count', item?.count === '1,000', JSON.stringify(item));
  await app.drag(`[data-box-stack="${stack}"]`, SURFACE);
  const laid = await until(
    () =>
      app.exec(
        `const c = document.querySelector('${SURFACE} [data-stack="${stack}"]');
         return c ? { count: c.querySelector('[data-stack-count]')?.textContent.trim(), lines: c.querySelectorAll('[data-stack-line]').length,
           height: Math.round(c.getBoundingClientRect().height / (c.getBoundingClientRect().width / c.offsetWidth)), cards: document.querySelectorAll('${SURFACE} [data-card]').length } : null;`,
      ),
    Boolean,
  );
  check('on the ground it is a stack of a stack’s size with its count, few of its lines drawn', laid?.count === '1,000' && laid.height <= 300 && laid.lines > 3 && laid.lines < 40, JSON.stringify(laid));
  check('never a card for each of a long stack', laid?.cards === 0, JSON.stringify(laid));
  // Drawn again from nothing: the time the surface with the long stack takes to be drawn, from the list.
  await app.click('[data-shown-as-choice] [role="radio"][aria-label="List"]');
  await sleep(500);
  const drawnIn = await timed(
    app,
    `document.querySelector('[data-shown-as-choice] [role="radio"][aria-label="Surface"]').click();`,
    `return !!document.querySelector('${SURFACE} [data-stack="${stack}"] [data-stack-line]');`,
  );
  console.log(`      the surface drawn with the long stack in ${drawnIn} ms`);
  check('the surface with the long stack is drawn in under a second', drawnIn < SECOND, `${drawnIn} ms`);
  const scrolledOnSurface = await timed(
    app,
    `const r = document.querySelector('${SURFACE} [data-stack="${stack}"] [data-stack-rows]'); r.scrollTop = r.scrollHeight;`,
    `return Array.from(document.querySelectorAll('${SURFACE} [data-stack="${stack}"] [data-stack-line] .words')).some((w) => w.textContent.trim() === 'Page ${COUNT}');`,
  );
  console.log(`      its lines scrolled to the end on the surface in ${scrolledOnSurface} ms`);
  check('its lines scroll to the end on the surface in under a second', scrolledOnSurface < SECOND, `${scrolledOnSurface} ms`);
  await app.screenshot('notebook-stack-long-1-on-the-surface');

  // ---- shown at the right, from under its folder ----
  await until(() => app.exists(`[data-box-stack="${stack}"]`), Boolean);
  const openedIn = await timed(
    app,
    `document.querySelector('[data-box-stack="${stack}"]').click();`,
    `return !!document.querySelector('[data-stack-view] [data-note]');`,
  );
  console.log(`      shown at the right in ${openedIn} ms`);
  check('the stack of a thousand is shown at the right in under a second', openedIn < SECOND, `${openedIn} ms`);
  const view = await app.exec(
    `return { count: document.querySelector('[data-stack-view-count]')?.textContent.trim(),
       rows: document.querySelectorAll('[data-stack-view] [data-note]').length,
       first: document.querySelector('[data-stack-view] [data-note] .title')?.textContent.trim() }`,
  );
  check('it says how many it holds, and begins with the first', view.count === '1,000 snippets' && view.first === 'Page 1', JSON.stringify(view));
  check('only the rows in view are drawn', view.rows > 4 && view.rows < 60, `${view.rows} rows`);
  await app.screenshot('notebook-stack-long-2-opened');

  // ---- scrolled to its end ----
  const scrolledIn = await timed(
    app,
    `const list = document.querySelector('[data-stack-view] [data-notes]'); list.scrollTop = list.scrollHeight;`,
    `return Array.from(document.querySelectorAll('[data-stack-view] [data-note] .title')).some((t) => t.textContent.trim() === 'Page ${COUNT}');`,
  );
  console.log(`      scrolled to its end in ${scrolledIn} ms`);
  check('scrolled to its end, its last snippet is drawn in under a second', scrolledIn < SECOND, `${scrolledIn} ms`);
  const rowsAtEnd = await app.exec(`return document.querySelectorAll('[data-stack-view] [data-note]').length`);
  check('and still only the rows in view are drawn', rowsAtEnd > 4 && rowsAtEnd < 60, `${rowsAtEnd} rows`);
  await app.screenshot('notebook-stack-long-3-end');

  // ---- End chooses the last, from the top ----
  await app.exec(`const list = document.querySelector('[data-stack-view] [data-notes]'); list.scrollTop = 0; return null;`);
  await sleep(300);
  await app.click(await app.findByText('[data-stack-view] [data-note] .title', 'Page 1'));
  await sleep(300);
  await app.press('End');
  const last = await until(
    () => app.exec(`return document.querySelector('[data-stack-view] [data-note][aria-selected="true"] .title')?.textContent.trim() ?? ''`),
    (t) => t === `Page ${COUNT}`,
  );
  check('End in its list chooses the last snippet', last === `Page ${COUNT}`, last);

  // ---- the × closes it ----
  await app.click('[data-stack-view-close]');
  await until(() => app.exists('[data-stack-view]'), (x) => !x);
  check('the × closes the stack at the right', !(await app.exists('[data-stack-view]')));
  check('and the surface is still there', await app.exists(`${SURFACE} [data-stack="${stack}"]`));

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.log('FAIL  the script stopped:', error?.message ?? error);
  checks.push({ name: 'the script ran to the end', ok: false });
  await app.screenshot('notebook-stack-long-stopped').catch(() => {});
} finally {
  await app.close().catch(() => {});
  if (!process.env.GLAUKOPIS_E2E_KEEP) {
    rmSync(dataDir, { recursive: true, force: true });
    rmSync(`${dataDir}-config`, { recursive: true, force: true });
  }
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
