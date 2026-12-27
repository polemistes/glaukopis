// Fields in a text: a title, the number of a page, the name of a chapter and
// a count are put in by the menu, in the text of a chapter. The text shows
// what they say where that is known without the pages, and the pages show
// what all of them say. A count that comes before another makes that the
// second.
//
//     node e2e/fields.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, drawn } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
writeFileSync(join(desk, 'sea.md'), '---\ntitle: The Sea\n---\n\n# The tides\n\nTitlewords\n\nPlate\n\nThe ships.\n\nPlate\n');

const app = await App.launch({ width: 1300, height: 850 });
/** Puts the cursor at the end of the paragraph that has these words. */
const atEndOf = async (words, nth = 0) => {
  await app.click(
    await app.exec(
      `return [...document.querySelectorAll('.text-view p')].filter((p) => p.textContent.startsWith(arguments[0]))[arguments[1]]`,
      words,
      nth,
    ),
  );
  await sleep(200);
  await app.press('End');
};
/** Puts in the field of this name, as the menu calls it. */
const field = async (name) => {
  await app.insert('Field');
  await sleep(250);
  await app.clickText('.menu [role^="menuitem"]', name);
  await sleep(250);
};
/** The paragraphs of the text, as they read there. */
const inText = () =>
  app.exec(
    `return [...document.querySelectorAll('.text-view p')].map((p) => p.textContent.replace(/[\\u00a0\\s]+/g, ' ').replace('¶', '').trim())`,
  );
/** The paragraphs of the pages, with what the pages print in the place of a field. */
const onPages = () =>
  app.execAsync(
    `const out = [];
     for (const box of (await window.__glaukopisPages.map(1)).boxes) for (const thing of box.things) {
       const told = thing.lines ? await window.__glaukopisPages.told(thing) : null;
       out.push((told?.printed ?? told?.words ?? '').replace(/[\\u00a0\\s]+/g, ' ').trim());
     }
     return out;`,
  );

try {
  await broughtIn(app, 'Sea', join(desk, 'sea.md'));
  await app.view('text');
  await app.waitFor('.text-view .section');
  await sleep(500);

  await atEndOf('Titlewords');
  await app.keys(' of ');
  await field('Title');
  await app.keys(', page ');
  await field('Page number');
  await sleep(400);
  await atEndOf('Plate', 1);
  await app.keys(' ');
  await field('Count');
  await sleep(600);
  let text = await inText();
  check('the title stands in the text as what it says, and the page as what it is called', text.includes('Titlewords of Sea, page Page number'), text.join(' | '));
  check('a count is told in the text without the pages', text.includes('Plate 1'), text.join(' | '));

  await atEndOf('Plate', 0);
  await app.keys(' ');
  await field('Count');
  await sleep(600);
  text = await inText();
  check('a count before it makes the other the second', text.indexOf('Plate 1') >= 0 && text.indexOf('Plate 1') < text.indexOf('Plate 2'), text.join(' | '));

  await app.view('pages');
  await drawn(app);
  await sleep(500);
  await app.screenshot('fields-pages');
  const pages = await onPages();
  check('the pages say all of them', pages.includes('Titlewords of Sea, page 1') && pages.includes('Plate 1') && pages.includes('Plate 2'), pages.join(' | '));
} catch (e) {
  check('ran through', false, e.message);
  await app.screenshot('fields-failed').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}
console.log(`${checks.filter((c) => c.ok).length} of ${checks.length} passed`);
process.exit(checks.every((c) => c.ok) ? 0 : 1);
