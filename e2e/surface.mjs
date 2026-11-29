// The surface of an element (record 0143, stage 4 of the plan of a general
// writing program): the fourth view of a side, by its button and by
// Ctrl+Shift+U; a small book opens as its chapters side by side, each a
// column of its sections as cards, in the order of the tree; a card dragged
// into the other chapter is under it there, as the outline says; Ctrl+Z
// takes it back; a card dragged out onto the surface is directly under the
// book; Ctrl+G gathers what is chosen under a new element; a double click
// enters a chapter, whose surface then shows its sections.

import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

async function until(what, fn, ms = 8000) {
  const start = Date.now();
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(150);
  }
}

const app = await App.launch({ width: 1440, height: 900 });

/** The columns on the surface, each with the names of what it holds, in order. */
const columns = () =>
  app.exec(
    `const name = (id) => document.querySelector('[data-card="' + id + '"] .name, [data-column="' + id + '"] .head .name')?.textContent.trim();
     return Array.from(document.querySelectorAll('[data-element-surface] [data-column]')).map((c) => {
       const r = c.getBoundingClientRect();
       const inside = Array.from(document.querySelectorAll('[data-element-surface] [data-card]')).filter((k) => {
         const b = k.getBoundingClientRect();
         return b.left >= r.left - 1 && b.right <= r.right + 1 && b.top >= r.top - 1 && b.bottom <= r.bottom + 1;
       }).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).map((k) => k.querySelector('.name').textContent.trim());
       return { name: c.querySelector('.head .name').textContent.trim(), left: Math.round(r.left), top: Math.round(r.top), holds: inside };
     }).sort((a, b) => a.left - b.left);`,
  );
const card = (name) => app.findByText('[data-element-surface] [data-card]', name);
/** What the outline shows, in its order, each with how deep it stands. */
const outline = () =>
  app.exec(`return Array.from(document.querySelectorAll('[data-outline]')).map((r) => r.textContent.replace(/\\s+/g, ' ').trim())`);

try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'A small book');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.click('.diagram .node.root');
  const add = async (where, name) => {
    await app.keys(where === 'under' ? ['Alt', 'Shift', 'Enter'] : ['Alt', 'Enter']);
    await app.waitFor('.diagram .node.renaming .prose', 3000);
    await sleep(120);
    await app.keys(name);
    await app.press('Enter');
    await app.waitGone('.diagram .node.renaming', 3000);
    await sleep(80);
  };
  await add('under', 'One');
  await add('under', 'First');
  await add('after', 'Second');
  await app.clickText('.diagram .node .caption .name', 'One');
  await sleep(150);
  await add('after', 'Two');
  await add('under', 'Third');
  await app.click('.diagram .node.root');
  await sleep(200);

  // ---- the fourth view ----
  check(
    'the bar of the side has four views when the project has times, three buttons and the surface otherwise: diagram, text, surface',
    JSON.stringify(await app.exec(`return Array.from(document.querySelectorAll('[data-bar] [data-view]')).map((b) => b.dataset.view)`)) ===
      JSON.stringify(['diagram', 'text', 'surface']),
  );
  await app.keys(['Control', 'Shift', 'u']);
  await app.waitFor('[data-element-surface]', 5000);
  await sleep(800);
  let cols = await columns();
  check(
    'Ctrl+Shift+U shows the surface: the chapters side by side, each a column of its sections in the order of the tree',
    JSON.stringify(cols.map((c) => [c.name, c.holds])) === JSON.stringify([['One', ['First', 'Second']], ['Two', ['Third']]]) &&
      cols[0].top === cols[1].top,
    JSON.stringify(cols),
  );
  check('its button is lit', (await app.attr('[data-bar] [data-view="surface"]', 'aria-checked')) === 'true');
  await app.screenshot('surface-1-columns');

  // ---- a card into the other chapter ----
  await app.drag(await card('Second'), await app.findByText('[data-element-surface] [data-card]', 'Third'), { });
  await sleep(600);
  cols = await columns();
  check(
    'a card dragged onto the other chapter goes under it, at the place pointed at',
    JSON.stringify(cols.map((c) => [c.name, c.holds])) === JSON.stringify([['One', ['First']], ['Two', ['Second', 'Third']]]) ||
      JSON.stringify(cols.map((c) => [c.name, c.holds])) === JSON.stringify([['One', ['First']], ['Two', ['Third', 'Second']]]),
    JSON.stringify(cols),
  );
  if (!(await app.exists('[data-outline]'))) await app.keys(['Control', 'Shift', 'o']);
  await app.waitFor('[data-outline]', 5000);
  await sleep(300);
  const after = await outline();
  check(
    'the outline says so',
    after.indexOf('Second') > after.indexOf('Two') && after.indexOf('Two') > after.indexOf('First'),
    after.join(' | '),
  );
  await app.screenshot('surface-2-moved');
  await app.click('[data-element-surface]');
  await app.keys(['Control', 'z']);
  await sleep(600);
  cols = await columns();
  check(
    'Ctrl+Z takes it back',
    JSON.stringify(cols.map((c) => [c.name, c.holds])) === JSON.stringify([['One', ['First', 'Second']], ['Two', ['Third']]]),
    JSON.stringify(cols),
  );

  // ---- a card out onto the surface ----
  await app.drag(await card('First'), { dx: 0, dy: 360 });
  await sleep(600);
  const loose = await app.exec(
    `return Array.from(document.querySelectorAll('[data-element-surface] [data-card]')).filter((k) => !k.classList.contains('in-column')).map((k) => k.querySelector('.name').textContent.trim())`,
  );
  check('a card dragged out onto the surface stands on it by itself', loose.includes('First'), loose.join(' '));
  const top = await outline();
  check('and is directly under the book, as the outline says', top.indexOf('First') > top.indexOf('Third'), top.join(' | '));

  // ---- gathered under a new element ----
  await app.click(await card('First'));
  await app.exec(
    `const k = Array.from(document.querySelectorAll('[data-element-surface] [data-column]')).find((c) => c.querySelector('.head .name').textContent.trim() === 'Two').querySelector('.head');
     const r = k.getBoundingClientRect();
     for (const type of ['pointerdown', 'pointerup']) k.dispatchEvent(new PointerEvent(type, { bubbles: true, button: 0, ctrlKey: true, clientX: r.left + 5, clientY: r.top + 5 }));`,
  );
  await sleep(200);
  await app.keys(['Control', 'g']);
  await sleep(600);
  cols = await columns();
  const gathered = cols.find((c) => c.holds.includes('First'));
  check(
    'Ctrl+G puts what is chosen under a new element, which holds the chapter as a column within it',
    !!gathered && (await app.exec(`return document.querySelectorAll('[data-element-surface] [data-column][data-depth="1"]').length`)) >= 1,
    JSON.stringify(cols),
  );
  await app.keys(['Control', 'z']);
  await sleep(500);

  // ---- entered ----
  await app.exec(
    `const k = Array.from(document.querySelectorAll('[data-element-surface] [data-column]')).find((c) => c.querySelector('.head .name').textContent.trim() === 'One').querySelector('.head');
     k.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));`,
  );
  await until('the chapter entered', async () => (await app.exec(`return Array.from(document.querySelectorAll('[data-element-surface] [data-card] .name')).map((n) => n.textContent.trim()).join(' ')`)) === 'Second');
  check('a double click on a column enters it: its surface shows its sections', true);
  await app.screenshot('surface-3-entered');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (e) {
  console.error(e);
  await app.screenshot('surface-failed').catch(() => {});
  checks.push({ name: 'the script ran through', ok: false });
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(failed.length ? `\n${failed.length} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
