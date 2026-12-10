// What an element remembers (record 0142, stage 3 of the plan of a general
// writing program): an element written where it stands says nothing of
// where it came from, and its menu offers nothing of it; copied in one
// document and pasted in another, the copy's menu has Where it came from…,
// whose window names the document and the element it was copied from and
// when.

import { App, sleep } from './harness.mjs';

const ELEMENT = 'element-6066-11e4-a52e-4f735466cecf';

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

/** The words of the items of the menu open now. */
const items = () =>
  app.exec(`return Array.from(document.querySelectorAll('.menu [role="menuitem"]')).map((m) => m.textContent.replace(/\\s+/g, ' ').trim())`);
/** A document's row in the list at the left. */
const row = (name) =>
  app
    .exec(
      `return Array.from(document.querySelectorAll('[data-projects-pane] [data-project]')).find((r) => r.textContent.includes(arguments[0])) || null`,
      name,
    )
    .then((r) => r?.[ELEMENT] ?? null);
/** Opens a document by its row, in the diagram. */
async function openProject(name) {
  await app.click(await row(name));
  await until(`${name} open`, async () => (await app.exec(`return document.querySelector('[data-projects-pane] [data-current]')?.textContent ?? ''`)).includes(name));
  await app.waitFor('[data-bar] [data-view]', 8000);
  await sleep(500);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
}

try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');

  // ---- a document with an element written where it stands ----
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Wrath');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.click('.diagram .node.root');
  await app.keys(['Alt', 'Shift', 'Enter']);
  await app.waitFor('.diagram .node.renaming .prose', 3000);
  await sleep(120);
  await app.keys('The quarrel');
  await app.press('Enter');
  await app.waitGone('.diagram .node.renaming', 3000);
  await sleep(300);
  await app.rightClick(await app.findByText('.diagram .node', 'The quarrel'));
  await app.waitFor('.menu');
  await sleep(200);
  check(
    'an element written where it stands has nothing in its menu of where it came from',
    !(await items()).includes('Where it came from…'),
    (await items()).join(' | '),
  );
  await app.press('Escape');
  await sleep(200);

  // ---- a second document ----
  await app.beginProject();
  await app.type('dialog input', 'Odyssey');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await sleep(500);

  // ---- copied in the one and pasted in the other ----
  await openProject('Wrath');
  await app.click(await app.findByText('.diagram .node', 'The quarrel'));
  await sleep(150);
  await app.keys(['Control', 'c']);
  await sleep(200);
  await openProject('Odyssey');
  await app.click('.diagram .node.root');
  await sleep(150);
  await app.keys(['Control', 'v']);
  await until('the pasted element', () =>
    app.exec(`return Array.from(document.querySelectorAll('.diagram .node')).some((n) => n.textContent.includes('The quarrel'))`),
  );
  await sleep(400);
  await app.rightClick(await app.findByText('.diagram .node', 'The quarrel'));
  await app.waitFor('.menu');
  await sleep(200);
  check('the copy’s menu has Where it came from…', (await items()).includes('Where it came from…'), (await items()).join(' | '));
  await app.clickText('.menu [role="menuitem"]', 'Where it came from…');
  await app.waitFor('[data-element-from]', 3000);
  await sleep(300);
  const said = await app.exec(
    `const dl = document.querySelector('[data-element-from] dl[data-source="element"]');
     if (!dl) return null;
     const out = {};
     const names = Array.from(dl.querySelectorAll('dt')).map((d) => d.textContent.trim());
     const values = Array.from(dl.querySelectorAll('dd')).map((d) => d.textContent.trim());
     names.forEach((n, i) => (out[n] = values[i]));
     return out;`,
  );
  check(
    'whose window says it was copied from an element of the other document, by their names, and when',
    said?.Document === 'Wrath' && said?.Element === 'The quarrel' && !!said?.Copied,
    JSON.stringify(said),
  );
  check(
    'the window’s title names the element',
    (await app.exec(`return document.querySelector('dialog[open] h2, dialog[open] header')?.textContent ?? ''`)).includes('The quarrel'),
  );
  await app.screenshot('element-from-1');
  await app.press('Escape');
  await app.waitGone('[data-element-from]', 3000);

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (e) {
  console.error(e);
  await app.screenshot('element-from-failed').catch(() => {});
  checks.push({ name: 'the script ran through', ok: false });
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(failed.length ? `\n${failed.length} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
