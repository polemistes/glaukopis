// Arrangements of a page (stage 14 of the plan of a general writing program,
// record 0153). In Look's part Page the arrangements that come with the
// program are drawn small; Heading over two chosen, Rome's page sets its
// name over two frames, with what is under it in them, in the Typst of the
// preview. Each element on a new page puts each element that holds others
// on a page of its own. One's own is made by pressing a frame of the page
// drawn large and splitting it, and a frame said to be made smaller to fit;
// a frame too small for its text, said not to be shown, is told among the
// remarks by the name of the element. An element given A picture over the
// whole page from its menu has a page with no margins and no name printed.
// A level's Names printed turned off leaves the names of that level out.
// The header and the footer stand on the page drawn as bands, and a band
// pressed brings its rows into view (record 0154).

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1440, height: 900 });

/** The Typst of the preview, as last made; nothing before it is. */
function typst() {
  const found = execFileSync('find', [app.dataDir, '-name', 'document.typ'], { encoding: 'utf8' }).trim().split('\n')[0];
  return found ? readFileSync(found, 'utf8') : '';
}
/** Waits until the Typst of the preview holds what is asked, or not. */
async function typstHas(pattern, yes = true, ms = 20000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if (pattern.test(typst()) === yes) return true;
    await sleep(300);
  }
  return false;
}
/** The section of the text of an element, by its name. */
const sectionOf = async (name) =>
  `.text-view .section[data-section="${await app.exec(
    `return Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading')?.textContent.includes(arguments[0])).dataset.section`,
    name,
  )}"]`;

/** Makes a new element under the one selected on the diagram, by its name. */
async function child(name) {
  await app.keys(['Alt', 'Shift', 'Enter']);
  await app.waitFor('.diagram .node.renaming .prose', 3000);
  await sleep(120);
  await app.keys(name);
  await app.press('Enter');
  await app.waitGone('.diagram .node.renaming', 3000);
  await sleep(200);
}

/** Presses a button among those of the arrangement in Look, by its words. */
const press = (selector, words) =>
  app.exec(
    `const b = Array.from(document.querySelectorAll(arguments[0])).find((e) => e.textContent.trim() === arguments[1] || e.title === arguments[1]);
     if (!b) throw new Error('no ' + arguments[1]);
     b.click();`,
    selector,
    words,
  );

try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Travels');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);
  await app.click('.diagram .node.root');
  await child('Rome');
  await child('Forum');
  await app.click(await app.findByText('.diagram .node', 'Rome'));
  await child('Colosseum');
  await app.click('.diagram .node.root');
  await child('Naples');
  await app.keys(['Control', 'd']);
  await app.waitFor('.text-view .section', 5000);
  await sleep(400);
  for (const [name, words] of [
    ['Rome', 'The city of seven hills.'],
    ['Forum', 'Where the Romans met, bought and sold, and heard the speakers of the day.'],
    ['Colosseum', 'The amphitheatre.'],
    ['Naples', 'By the bay.'],
  ]) {
    const body = `${await sectionOf(name)} .body`;
    await app.click(body);
    await app.waitFor(`${body} .prose[contenteditable="true"]`);
    await sleep(150);
    await app.keys(words);
  }
  await app.keys(['Control', 't']);
  await app.waitFor('.preview .page', 30000);
  await sleep(800);

  // --- Those that come with the program, in Look's part Page ---
  await app.openLook('Page');
  await app.waitFor('.side .look .given .choice', 5000);
  check('the arrangements that come with the program are drawn small to choose from', (await app.count('.side .look .given .choice')) === 9);
  check('the text alone is in force where nothing is said', (await app.text('.side .look .given .choice.on .name')) === 'The text alone');
  await app.screenshot('arrangements-1-given');
  await press('.side .look .given .choice', 'Heading over two');
  check('Heading over two chosen, the pages are set in its frames', await typstHas(/\(split: "across", shares: \(1, 1, \), parts: \(/), '');
  check('and the name of each page stands in the frame of the heading', await typstHas(/\(body: gk-room => \[\s*(#metadata[^\n]*\s*)?=+ Rome/));

  // --- The header and the footer on the page drawn ---
  const bands = await app.exec(
    `return Array.from(document.querySelectorAll('.side .look .own .band')).map((b) => ({ which: b.dataset.band, faint: b.classList.contains('faint'), words: b.textContent.trim() }))`,
  );
  // A plain page has no number (record 0181): both bands are faint, the footer empty, until the pages are numbered.
  check(
    'the header and the footer stand on the page drawn, faint and empty on a plain page',
    bands.length === 2 && bands.every((b) => b.faint && b.words === ''),
    JSON.stringify(bands),
  );
  await app.lookWrite('Pages are numbered', true);
  const numbered = await app.waitUntil(
    `return Array.from(document.querySelectorAll('.side .look .own .band')).some((b) => b.dataset.band === 'footer' && !b.classList.contains('faint') && b.textContent.trim() === '1')`,
    5000,
    'the footer with the number',
  ).then(() => true, () => false);
  check('the pages numbered, the footer holds the number of the page', numbered, JSON.stringify(await app.exec(
    `return Array.from(document.querySelectorAll('.side .look .own .band')).map((b) => ({ which: b.dataset.band, faint: b.classList.contains('faint'), words: b.textContent.trim() }))`,
  )));
  await app.click('.side .look .own .band[data-band="header"]');
  await sleep(900);
  const near = await app.exec(
    `const h = document.querySelector('.side .look h4[data-at="header"]').getBoundingClientRect();
     const box = document.querySelector('.side .look .chips').getBoundingClientRect();
     return Math.round(h.top - box.bottom);`,
  );
  check('the header’s band pressed brings its rows to the top of Look', near >= -4 && near < 60, String(near));
  await app.screenshot('arrangements-1b-bands');

  // --- Each element on a new page ---
  await app.lookWrite('Each element on a new page', true);
  check(
    'each element on a new page puts Rome and Naples on pages of their own, Forum on Rome’s',
    await typstHas(/= Rome[\s\S]*Forum[\s\S]*#pagebreak\(weak: true\)[\s\S]*= Naples/),
  );
  await sleep(1500);
  await app.screenshot('arrangements-2-heading-over-two');

  // --- One's own, by splitting ---
  await app.exec(`document.querySelectorAll('.side .look .own .page.large button.leaf')[2].click()`);
  await app.waitFor('.side .look .own .tools', 3000);
  await press('.side .look .own .tools button', 'Split down');
  await sleep(300);
  check('a frame split down makes one more frame', (await app.count('.side .look .own .page.large button.leaf')) === 4);
  check('and the first of the two is the one pressed then', (await app.count('.side .look .own .page.large button.leaf.chosen')) === 1);
  check('and the arrangement is one’s own, none of those that come marked', !(await app.exists('.side .look .given .choice.on')));
  await app.lookChoose('More than fits', 'smaller');
  check('a frame made smaller to fit is so in the Typst', await typstHas(/too-much: "smaller"/));
  await app.screenshot('arrangements-3-own');

  // --- Too much in a frame, not shown and told ---
  await app.lookChoose('More than fits', 'not-shown');
  await app.lookChoose('Size', 'screen-4-3');
  // The type made large: Forum's words do not fit their frame.
  await app.lookSection('Type');
  await app.lookWrite('Size', '36');
  check('a frame that does not show more than fits is so in the Typst', await typstHas(/too-much: "not-shown"/));
  const told = await app
    .waitUntil(`return !!document.querySelector('.side.typesetting button.issues')`, 20000, 'remarks')
    .then(() => true, () => false);
  check('what does not fit is told among the remarks of the pane', told);
  if (told) {
    await app.exec(
      `document.querySelector('.side.typesetting button.issues')?.click();`,
    );
    await app.waitFor('.remarks .too-much', 5000).catch(() => {});
    check('by the name of the element whose page it is', (await app.exists('.remarks .too-much')) && (await app.text('.remarks .too-much')) === 'Rome');
    await app.screenshot('arrangements-4-remark');
    await app.click('.remarks .too-much');
    await sleep(500);
  }
  await app.screenshot('arrangements-4-too-much');

  // --- An element's own arrangement, from its menu ---
  await app.elementMenu('Naples', 'Arrangement');
  await app.clickText('.menu [role="menuitem"]', 'A picture over the whole page');
  check('an element given a picture over the whole page has a page with no margins', await typstHas(/#gk-page\([^,\n]*, false, true,/));
  check('and its name is not printed there', await typstHas(/= Naples/, false));
  await app.screenshot('arrangements-5-whole-page');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  check('the script ran to its end', false, String(error?.stack ?? error));
  await app.screenshot('arrangements-failed').catch(() => {});
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok).length;
console.log(failed ? `\n${failed} of ${checks.length} checks failed` : `\nAll ${checks.length} checks passed`);
process.exit(failed ? 1 : 0);
