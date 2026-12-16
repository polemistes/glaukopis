// Where a formula may break: the button of the formula's panel writes the mark
// where the cursor is, refuses it within braces, and an equation wider than its
// line goes on in lines under it on the pages, within the column.

import { App, sleep } from './harness.mjs';
import { shownOnPages } from './on-pages.mjs';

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
    await sleep(120);
  }
}

const TERMS = 30;
const sum = Array.from({ length: TERMS }, (_, i) => `x_{${i + 1}}`).join(' + ') + ' = s';
const textarea = `document.querySelector('.formula-panel textarea')`;
const caret = (at) => app.exec(`const t = ${textarea}; t.focus(); t.setSelectionRange(arguments[0], arguments[0]);`, at);
const value = () => app.exec(`return ${textarea}.value`);

const app = await App.launch({ width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Long sums');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(300);
  await app.doubleClick('.diagram .node.root');
  await app.waitFor('.box .text .prose');
  await sleep(250);

  // ---- an equation wider than its line, with no place to break ----
  await app.keys('The whole of it:');
  await app.press('Enter');
  await app.keys(['Control', 'Alt', 'e']);
  await app.waitFor('.formula-panel textarea', 3000);
  await sleep(200);
  await app.keys(sum);
  await until('the equation to be shown', () => app.exists('.formula-panel .shown math'));
  await app.exec(`${textarea}.focus()`);
  await app.press('Enter');
  await app.waitGone('.formula-panel');
  await until('the equation in the text', () => app.exists('.box .text .equation math'));
  await app.press('Escape');
  await sleep(200);
  await app.press('Escape');
  await app.waitGone('.box');

  const formulas = (things) => things.filter((thing) => thing.kind === 'formula');
  const column = (things) => {
    const text = things.filter((thing) => thing.style === 'text');
    return { left: Math.min(...text.map((t) => t.x)), right: Math.max(...text.map((t) => t.x + t.width)) };
  };
  const before = await shownOnPages(app);
  const whole = formulas(before);
  const room = column(before);
  check(
    'with no mark, the equation is made smaller to stand within its column',
    whole.length === 1 && whole[0].x + whole[0].width <= room.right + 1,
    whole.map((t) => `${Math.round(t.x)}+${Math.round(t.width)} x ${Math.round(t.height)}`).join(' | ') + ` of ${Math.round(room.right)}`,
  );

  // ---- the button ----
  await app.doubleClick('.diagram .node.root');
  await app.waitFor('.box .text .prose');
  await sleep(250);
  await app.click('.box .text .equation');
  await app.waitFor('.formula-panel textarea', 3000);
  await sleep(200);
  const written = await value();
  await caret(written.indexOf('{') + 1);
  await app.click('.formula-panel .signs button.break');
  await until('the refusal', () => app.exists('.formula-panel .refused'));
  check('within braces the mark is refused, and said to be', (await value()) === written, await app.text('.formula-panel .refused'));
  await app.screenshot('formula-breaks-1-refused');

  // A mark before every fifth plus, from the last, so that the places before stay where they are.
  const pluses = [...written.matchAll(/ \+ /g)].map((m) => m.index).filter((_, i) => i % 5 === 4).reverse();
  for (const at of pluses) {
    await caret(at);
    await app.click('.formula-panel .signs button.break');
    await sleep(120);
  }
  const marked = await value();
  const marks = (marked.match(/\\allowbreak/g) ?? []).length;
  check('the button writes the mark where the cursor is', marks === pluses.length && marked.replace(/ ?\\allowbreak ?/g, ' ').replace(/ +/g, ' ') === written.replace(/ +/g, ' '), marked);
  check('and nothing is refused there', !(await app.exists('.formula-panel .refused')));
  await until('the equation to be shown', () => app.exists('.formula-panel .shown math'));
  await app.screenshot('formula-breaks-2-marked');
  await app.exec(`${textarea}.focus()`);
  await app.press('Enter');
  await app.waitGone('.formula-panel');
  await app.press('Escape');
  await sleep(200);
  await app.press('Escape');
  await app.waitGone('.box');

  // ---- on the pages ----
  const after = await shownOnPages(app);
  const broken = formulas(after);
  const tall = (list) => Math.max(...list.map((t) => t.y + t.height)) - Math.min(...list.map((t) => t.y));
  check(
    'with the marks, the equation goes on in lines under it',
    tall(broken) > 1.8 * tall(whole),
    `${Math.round(tall(whole))} high before, ${Math.round(tall(broken))} now, in ${broken.length}`,
  );
  check('each within the column', broken.every((t) => t.x >= room.left - 1 && t.x + t.width <= room.right + 1), broken.map((t) => `${Math.round(t.x)}+${Math.round(t.width)}`).join(' | '));
  await app.view('pages');
  await sleep(800);
  await app.screenshot('formula-breaks-3-pages');

  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('formula-breaks-failure').catch(() => {});
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
