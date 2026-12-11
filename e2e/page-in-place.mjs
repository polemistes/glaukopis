// The page as a whole never moves in its window (the addendum of 2026-12-12
// to record 0052). With Look open beside a text with a section taller than
// the window, nothing of the page is higher than the window; the section
// brought into view, and the page asked to scroll, leave the row at the top
// where it is; every closed part of Look opened, the same; and started again
// with the cursor in that section and Look open, the window comes up in its
// place. Before, the choosers of colours in Look hung below the window, and
// the page went up by the rows over the text, with every button in them. No
// errors in the page. Screenshots in e2e/output/page-in-place-<n>-<what>.png.

import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-'));
const size = { width: 1700, height: 930 };
let app = await App.launch({ ...size, dataDir });
/** Where the page is, how high it is, and where the bar over the text stands. */
const page = () =>
  app.exec(
    `const s = document.scrollingElement;
     return { y: scrollY, high: s.scrollHeight, window: innerHeight, bar: Math.round(document.querySelector('.pane-bar').getBoundingClientRect().top) };`,
  );
const inPlace = (p, bar) => p.y === 0 && p.high === p.window && p.bar === bar;

try {
  await app.installErrorHook();
  await app.beginProject();
  await app.type('dialog input', 'Wrath');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section.level-0', 8000);
  await sleep(500);
  await app.keys('A long section');
  await app.keys(['Alt', 'Enter']);
  await sleep(500);
  await app.press('Enter');
  for (let i = 0; i < 30; i++) {
    await app.keys('Sing, goddess, of the wrath of Achilles, the son of Peleus, that brought countless sorrows.');
    if (i < 29) await app.press('Enter');
  }
  const { bar } = await page();

  await app.keys(['Control', 't']);
  await app.waitFor('.preview .page', 30000);
  await app.keys(['Control', 'Shift', 'a']);
  await app.waitFor('.side .look .chips', 15000);
  await sleep(1000);
  let now = await page();
  check('with Look open, the page is as high as the window', inPlace(now, bar), JSON.stringify(now));

  await app.exec(`document.querySelector('.text-view .section.level-1').scrollIntoView({ block: 'nearest' })`);
  now = await page();
  check('a section taller than the window brought into view leaves the page in its place', inPlace(now, bar), JSON.stringify(now));
  await app.exec(`scrollTo(0, 400)`);
  now = await page();
  check('asked to scroll, the page stays', inPlace(now, bar), JSON.stringify(now));

  await app.exec(`for (const d of document.querySelectorAll('.side .look details')) d.open = true;`);
  await sleep(800);
  await app.exec(`const all = document.querySelectorAll('.side .look input[type="color"]'); all[all.length - 1].scrollIntoView();`);
  now = await page();
  check('with every part of Look open, and its last colour brought into view, too', inPlace(now, bar), JSON.stringify(now));
  await app.screenshot('page-in-place-1-look');

  await app.click('.text-view .section.level-1 .body p');
  await app.keys(['Control', 'Home']);
  await sleep(400);
  check('no errors in the page', (await app.pageErrors()).length === 0);
  await app.quit();

  app = await App.launch({ ...size, dataDir });
  await app.waitFor('.side .look', 20000);
  await sleep(2500);
  now = await page();
  check('started again where it was left, the window comes up in its place', inPlace(now, bar), JSON.stringify(now));
  await app.screenshot('page-in-place-2-again');
} catch (error) {
  console.log(String(error.stack ?? error));
  await app.screenshot('page-in-place-failed').catch(() => {});
  check('the script ran to its end', false);
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
}

console.log(`\n${checks.filter((c) => c.ok).length} of ${checks.length} checks passed`);
process.exit(checks.every((c) => c.ok) ? 0 : 1);
