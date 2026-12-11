// The typesetting pane in a window of its own (record 0172). A document with
// a few words, its typesetting pane opened with Look; In a window of its own,
// in the head of the pane, takes the pane and its Look out into a second
// window, and the sides of the first are wider for it. The second shows the
// pages of the same document; a word written in the text of the first is
// seen in its pages; the font chosen in its Look is the document's, seen by
// the first window too. The Typesetting button of the side brings the second
// window to the front and makes no third. Edit look on the name of a part in
// the text of the first puts the part at the top of Look in the second. Its ×, Put back into the window,
// closes it, and the pane is back in the first window, its Look with the
// font chosen. No errors in either window. Screenshots in
// e2e/output/typesetting-window-<n>-<what>.png.

import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

async function until(probe, ok, ms = 15000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(250);
    got = await probe();
  }
  return got;
}

/** The words on the pages shown, in one. */
const pageWords = (app) =>
  app.exec(`return Array.from(document.querySelectorAll('.preview .page .texts span')).map((s) => s.textContent).join(' ')`);

/** How wide the sides of the window are together. */
const sidesWidth = (app) =>
  app.exec(`return Math.round(Array.from(document.querySelectorAll('[data-side-key]')).reduce((w, s) => w + s.getBoundingClientRect().width, 0))`);

/** Chooses in a chooser of the first rows of Look, wherever Look stands, by the words of its row's label. */
const lookChoose = (app, label, value) =>
  app.exec(
    `const row = Array.from(document.querySelectorAll('.look [data-first] .row')).find((r) => r.querySelector('.what')?.firstChild?.textContent.trim() === arguments[0]);
     const s = row?.querySelector('select');
     if (!s) return false;
     if (!Array.from(s.options).some((o) => o.value === arguments[1])) {
       const o = document.createElement('option');
       o.value = arguments[1];
       o.textContent = arguments[1];
       s.append(o);
     }
     s.value = arguments[1];
     s.dispatchEvent(new Event('change', { bubbles: true }));
     return true;`,
    label,
    value,
  );
const lookChosen = (app, label) =>
  app.exec(
    `const row = Array.from(document.querySelectorAll('.look [data-first] .row')).find((r) => r.querySelector('.what')?.firstChild?.textContent.trim() === arguments[0]);
     return row?.querySelector('select')?.value ?? null;`,
    label,
  );

const app = await App.launch({ width: 1360, height: 880 });
let main = null;
let apart = null;
try {
  await app.installErrorHook();
  main = await app.currentWindow();
  await app.beginProject();
  await app.type('dialog input', 'Apart');
  await app.clickText('dialog footer button', 'Create');
  await app.waitFor('.text-view .section', 8000);
  await app.click('.text-view .section .body');
  await sleep(300);
  await app.keys('Pallas Athena set the pages apart.');
  await sleep(500);

  // ---- the pane in the window, with Look ----
  check('the typesetting pane opens', await app.typeset());
  await app.waitFor('.side.typesetting .preview .page', 30000);
  if (!(await app.exists('.side.typesetting .look-column'))) await app.click('.side.typesetting [data-look]');
  await sleep(800);
  const narrow = await sidesWidth(app);
  await app.screenshot('typesetting-window-1-in-the-window');

  // ---- taken out ----
  await app.click('.side.typesetting [data-take-out]');
  const handles = await app.waitForWindows(2, 15000);
  apart = handles.find((h) => h !== main);
  await until(() => app.exists('.side.typesetting'), (x) => !x, 5000);
  check('In a window of its own makes a second window, and the pane leaves the first', !(await app.exists('.side.typesetting')));
  const wide = await sidesWidth(app);
  check('the sides of the first are wider for it', wide > narrow + 200, `${narrow} → ${wide}`);

  await app.switchTo(apart);
  await app.installErrorHook();
  await app.waitFor('[data-typesetting-window] .preview .page', 30000);
  const words = await until(() => pageWords(app), (w) => /Pallas/.test(w));
  check('the second window shows the pages of the document', /Pallas Athena/.test(words), words.slice(0, 120));
  check('with Look beside them, as the pane had it', await app.exists('[data-typesetting-window] .look-column .look'));
  const title = await app.exec('return document.title');
  check('its title names the document', title === 'Typesetting · Apart', title);
  await app.screenshot('typesetting-window-2-apart');

  // ---- what is written in the first is set in the second ----
  await app.switchTo(main);
  await app.click('.text-view .section .body');
  await app.keys(['Control', 'End']);
  await app.keys(' Grapefruit grows here.');
  await sleep(300);
  await app.switchTo(apart);
  const later = await until(() => pageWords(app), (w) => /Grapefruit/.test(w), 30000);
  check('a word written in the text of the first window is seen in the pages of the second', /Grapefruit/.test(later), later.slice(0, 160));

  // ---- Look in the second window is the document's ----
  const chose = await lookChoose(app, 'Font', 'Gentium Plus');
  await sleep(600);
  check('the font is chosen in Look of the second window', chose && (await lookChosen(app, 'Font')) === 'Gentium Plus');
  await app.screenshot('typesetting-window-3-look');

  // ---- the Typesetting button of the side brings it to the front ----
  await app.switchTo(main);
  await app.click('[data-side-key] [data-typeset]');
  await sleep(1000);
  check('the Typesetting button of the side makes no third window', (await app.windows()).length === 2);
  check('and the pane stays out of the first', !(await app.exists('.side.typesetting')));

  // ---- Edit look in the first window asks Look of the second ----
  await app.insert('Part');
  await sleep(300);
  await app.click(
    await app.exec(
      `const menus = document.querySelectorAll('.menu');
       return Array.from(menus[menus.length - 1].querySelectorAll('[role="menuitem"]')).find((i) => i.querySelector('.label .truncate')?.textContent.trim() === 'Abstract')`,
    ),
  );
  await app.waitFor('.text-view .section .heading .tag.kind', 5000);
  await app.hover('.text-view .section .heading .tag.kind');
  await sleep(250);
  await app.click('.text-view .section .heading [data-edit-look]');
  await app.switchTo(apart);
  const asked = await until(
    () => app.exec(`return document.querySelector('[data-typesetting-window] .look .pointed')?.dataset.pointed ?? null`),
    (p) => p === 'part:abstract',
    10000,
  );
  check('Edit look in the text of the first window puts the part at the top of Look in the second', asked === 'part:abstract', asked);
  await app.screenshot('typesetting-window-5-edit-look');
  await app.switchTo(main);
  check('and makes no third window, and no pane in the first', (await app.windows()).length === 2 && !(await app.exists('.side.typesetting')));

  // ---- put back ----
  await app.switchTo(apart);
  const back = await app.exec(`return document.querySelector('[data-typesetting-window] [data-preview-close]')?.getAttribute('aria-label') ?? null`);
  check('its × says Put back into the window', back === 'Put back into the window', back);
  const errorsApart = await app.pageErrors();
  check('no errors in the second window', !errorsApart.length, JSON.stringify(errorsApart).slice(0, 400));
  await app.click('[data-typesetting-window] [data-preview-close]');
  const one = await app.waitForWindows(1, 15000);
  await app.switchTo(one[0]);
  await app.waitFor('.side.typesetting .preview .page', 30000);
  check('closed, the pane is back in the first window', await app.exists('.side.typesetting .preview'));
  if (!(await app.exists('.side.typesetting .look-column'))) await app.click('.side.typesetting [data-look]');
  const font = await until(() => lookChosen(app, 'Font'), (f) => f === 'Gentium Plus', 10000);
  check('and its Look has the font chosen in the second window', font === 'Gentium Plus', font);
  await app.screenshot('typesetting-window-4-back');

  const errors = await app.pageErrors();
  check('no errors in the first window', !errors.length, JSON.stringify(errors).slice(0, 400));
} catch (error) {
  console.error(error);
  await app.screenshot('typesetting-window-failure').catch(() => {});
  check('ran to the end', false, String(error?.message ?? error));
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
