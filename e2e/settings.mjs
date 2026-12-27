// The settings, exercised through the interface. They are a window over
// whatever view is open: here the library, which must be as it was when
// the window is closed.

import { chmodSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1200, height: 1500 });
try {
  await app.installErrorHook();
  await app.go('#/library');
  await app.waitFor('.library', 8000);
  await sleep(300);
  await app.keys(['Control', ',']);
  await app.waitForText('dialog[open] header h2', 'Settings');
  check(
    'the settings are a window over the view, which stays where it was',
    (await app.exists('dialog[open] .settings')) &&
      (await app.exists('.library')) &&
      (await app.exec(`return location.hash`)) === '#/library',
    await app.exec(`return location.hash`),
  );
  check(
    'the gear in the row at the top is marked while they are open',
    await app.exists('[data-place="settings"].current'),
  );
  await app.waitFor('.program .mark.ok', 8000);
  await sleep(300);
  await app.screenshot('settings-1');

  // Pandoc and Tesseract; Typst is part of the application.
  check('the programs that are installed are found', (await app.count('.program .mark.ok')) === 2);
  check('with their versions', /\d+\.\d+/.test(await app.text('.program .version')));

  // A Pandoc that is older than what is needed is said to be so.
  const oldPandoc = join(app.dataDir, 'old-pandoc');
  writeFileSync(oldPandoc, '#!/bin/sh\necho "pandoc 3.1.1"\n');
  chmodSync(oldPandoc, 0o755);
  const pandocField = 'input[aria-label="Pandoc location"]';
  await app.type(pandocField, oldPandoc);
  await app.exec(`document.querySelector('${pandocField}').blur()`);
  await app.waitForText('.program', 'Older than Glaukopis needs', 8000).catch(() => {});
  const said = await app.exec(
    `return Array.from(document.querySelectorAll('.program')).map((p) => p.textContent.replace(/\\s+/g, ' ').trim()).join(' | ')`,
  );
  check(
    'a program older than what is needed is said to be so',
    /Pandoc 3\.1\.1.*Older than Glaukopis needs: 3\.1\.10 or newer/.test(said),
    said,
  );
  await app.screenshot('settings-1b-old-pandoc');
  await app.exec(
    `const f = document.querySelector('${pandocField}'); f.focus(); f.value = ''; f.dispatchEvent(new Event('input', { bubbles: true })); f.blur();`,
  );
  for (let i = 0; i < 40 && (await app.count('.program .mark.ok')) !== 2; i++) await sleep(200);
  const again = await app.exec(
    `return Array.from(document.querySelectorAll('.program')).map((p) => p.textContent.replace(/\\s+/g, ' ').trim().slice(0, 60)).join(' | ')`,
  );
  check(
    'and found again as it was when the path is taken away',
    (await app.count('.program .mark.ok')) === 2,
    again,
  );

  await app.clickText('.segmented button', 'Dark');
  await sleep(200);
  check(
    'the theme changes at once',
    (await app.exec(`return document.documentElement.dataset.theme`)) === 'dark',
  );
  await app.screenshot('settings-2-dark');
  await app.clickText('.segmented button', 'Mellow');
  await sleep(200);
  check(
    'Mellow is a theme of its own, with pastel colours',
    (await app.exec(`return document.documentElement.dataset.theme`)) === 'mellow' &&
      (await app.exec(
        `return getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()`,
      )) === '#f3ebe1',
  );
  await app.screenshot('settings-2b-mellow');
  await app.clickText('.segmented button', 'Your own');
  await sleep(300);
  const ownBefore = await app.exec(
    `return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()`,
  );
  await app.exec(
    `const i = document.querySelectorAll('[data-own-theme] input[type=color]')[2]; i.value = '#7a6f9b'; i.dispatchEvent(new Event('input', { bubbles: true }));`,
  );
  await sleep(300);
  const ownAfter = await app.exec(
    `return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()`,
  );
  check(
    "a colouring of one's own: the accent chosen is laid on the root, and the rest follows",
    (await app.exec(`return document.documentElement.dataset.theme`)) === 'own' &&
      ownAfter === '#7a6f9b' &&
      ownBefore !== ownAfter &&
      (await app.exec(
        `return getComputedStyle(document.documentElement).getPropertyValue('--accent-soft').trim()`,
      )) !== '',
    `${ownBefore} -> ${ownAfter}`,
  );
  const colours = await app.exec(
    `return [...document.querySelectorAll('[data-own-theme] label')].map((label) => {
       const [of, colour, name] = [label, label.querySelector('input'), label.querySelector('span')].map((e) => e.getBoundingClientRect());
       return { wide: Math.round(colour.width), beside: name.left >= colour.right, within: name.right <= of.right + 1 };
     })`,
  );
  check(
    'each of the four colours is seen, with its name beside it and clear of the next',
    colours.length === 4 && colours.every((c) => c.wide >= 30 && c.beside && c.within),
    JSON.stringify(colours),
  );
  await app.screenshot('settings-2c-own');
  await app.clickText('.segmented button', 'Light');

  // The whole interface grows, as the window is zoomed: fewer pixels of the page fit in it.
  const wide = await app.exec(`return window.innerWidth`);
  await app.exec(`
    const range = document.querySelector('#interface-size');
    range.value = '1.25';
    range.dispatchEvent(new Event('change', { bubbles: true }));`);
  await sleep(500);
  const zoomed = await app.exec(`return window.innerWidth`);
  await app.screenshot('settings-3-larger');
  check(
    'the interface can be made larger',
    Math.abs(zoomed - wide / 1.25) < 4,
    `${wide} → ${zoomed}`,
  );
  await app.exec(`
    const range = document.querySelector('#interface-size');
    range.value = '1';
    range.dispatchEvent(new Event('change', { bubbles: true }));`);
  await sleep(500);
  check('and as it was again', (await app.exec(`return window.innerWidth`)) === wide);

  // The filled part of a slider's line ends under the knob: both are measured
  // over the track less the knob's width, which is how far the knob's centre
  // travels. The fill is the wrapper's ::after, whose width can be read.
  const fill = (selector) =>
    app.exec(
      `const input = document.querySelector(arguments[0]);
       const wrap = input.parentElement;
       const width = wrap.getBoundingClientRect().width;
       const thumb = parseFloat(getComputedStyle(wrap).getPropertyValue('--thumb')) || 16;
       const f = (Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min));
       return { knob: thumb / 2 + f * (width - thumb), end: parseFloat(getComputedStyle(wrap, '::after').width), width, value: input.value };`,
      selector,
    );
  const slid = async (selector, value, event) => {
    await app.exec(
      `const range = document.querySelector(arguments[0]);
       range.value = arguments[1];
       range.dispatchEvent(new Event(arguments[2], { bubbles: true }));`,
      selector,
      value,
      event,
    );
    await sleep(100);
    return fill(selector);
  };
  const ends = [
    await slid('#text-size', '14', 'input'),
    await slid('#text-size', '17', 'input'),
    await slid('#text-size', '22', 'input'),
    // While the knob of the interface's size is dragged, the fill follows it before the size is kept.
    await slid('#interface-size', '1.5', 'input'),
    await slid('#interface-size', '0.9', 'input'),
  ];
  await app.exec(`
    const range = document.querySelector('#interface-size');
    range.value = '1';
    range.dispatchEvent(new Event('input', { bubbles: true }));
    range.dispatchEvent(new Event('change', { bubbles: true }));`);
  await sleep(300);
  check(
    'the filled part of a slider ends under its knob',
    ends.every((e) => Math.abs(e.knob - e.end) < 1.5),
    ends.map((e) => `${e.value}: knob ${e.knob.toFixed(1)} fill ${e.end.toFixed(1)}`).join(', '),
  );
  // Pressed where the fill says the knob is for a value, the slider takes that value: the geometry is WebKit's own.
  const forValue = (value, min, max) =>
    app.exec(
      `const wrap = document.querySelector('#text-size').parentElement;
       const width = wrap.getBoundingClientRect().width;
       const thumb = parseFloat(getComputedStyle(wrap).getPropertyValue('--thumb')) || 16;
       return Math.round(thumb / 2 + ((arguments[0] - arguments[1]) / (arguments[2] - arguments[1])) * (width - thumb) - width / 2);`,
      value,
      min,
      max,
    );
  await app.drag('#text-size', { dx: 0, dy: 0 }, { fromX: await forValue(16, 14, 22) });
  await sleep(150);
  const pressed = await app.exec(`return document.querySelector('#text-size').value`);
  check('pressed where the fill ends for 16, the slider is at 16', pressed === '16', pressed);
  await app.screenshot('settings-3b-slider');

  await app.exec(`
    const range = document.querySelector('#text-size');
    range.value = '20';
    range.dispatchEvent(new Event('input', { bubbles: true }));`);
  await sleep(150);
  const size = await app.exec(
    `return getComputedStyle(document.querySelector('[data-structure-sample]')).fontSize`,
  );
  check('the size of the text follows', size === '20px', size);

  const fieldOf = (label) =>
    app.exec(
      `return Array.from(document.querySelectorAll('label')).find((l) => l.textContent.trim() === arguments[0]).getAttribute('for')`,
      label,
    );
  await app.type(`#${await fieldOf('First name')}`, 'Anna');
  await app.type(`#${await fieldOf('Last name')}`, 'Lind');
  const contact = await app.find('input[type="email"]');
  await app.type(contact, 'not an address');
  await app.click('dialog[open] header h2');
  await app.waitForText('.settings', 'does not look like an address');
  check('an address that is none is not kept', true);
  await sleep(600);
  const kept = JSON.parse(readFileSync(join(app.dataDir, 'settings.json'), 'utf8'));
  check(
    'what is set is on disk',
    kept.theme === 'light' &&
      kept.textSize === 20 &&
      kept.firstName === 'Anna' &&
      kept.lastName === 'Lind' &&
      kept.displayName === 'Anna Lind' &&
      !kept.contactEmail,
    JSON.stringify(kept),
  );

  // ---- in plain words: no help texts but Hunspell's and the translators', the defaults with none, one frame to a field ----
  const abouts = await app.exec(
    `return Array.from(document.querySelectorAll('.settings p.about')).map((p) => p.textContent.trim().slice(0, 40))`,
  );
  check(
    'the settings have no help texts but those of the dictionaries, the synchronization and translators',
    // The sentence under Synchronization is the owner's (2026-11-23): what is synchronized.
    abouts.length === 3 && /Hunspell/.test(abouts[0]) && /^Documents, references, files and your se/.test(abouts[1]) && /translators/.test(abouts[2]),
    JSON.stringify(abouts),
  );
  const defaults = await app.exec(
    `return ['Default document type', 'Default look', 'Default citation style'].map((name) => {
       const label = Array.from(document.querySelectorAll('dialog[open] label')).find((l) => l.textContent.trim() === name);
       const s = label && document.getElementById(label.htmlFor);
       return s ? s.options[0].value + ':' + s.options[0].textContent.trim() : null;
     })`,
  );
  check(
    // One chain of document types: the look and the reference style are the type's, and only the type is chosen here.
    'the default document type alone is chosen, beginning with the plain document',
    JSON.stringify(defaults) === JSON.stringify(['plain:Plain document', null, null]),
    JSON.stringify(defaults),
  );
  await app.exec(`document.querySelector('[data-your-details]').scrollIntoView()`);
  await sleep(200);
  const frames = await app.exec(
    `return Array.from(document.querySelectorAll('[data-your-details] input')).map((i) => getComputedStyle(i).borderTopStyle + '/' + getComputedStyle(i.parentElement).borderTopStyle)`,
  );
  check(
    'each field of Your details has one frame',
    frames.length > 0 && frames.every((f) => f === 'none/solid'),
    JSON.stringify(frames),
  );
  await app.screenshot('settings-3c-your-details');

  // ---- every dialog is moved by its header, kept in the window, and put back by a double-click ----
  const where = () =>
    app.exec(
      `const r = document.querySelector('dialog[open]').getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top) }`,
    );
  const dragHeader = async (dx, dy) => {
    const at = await app.exec(
      `const r = document.querySelector('dialog[open] [data-dialog-header] h2').getBoundingClientRect(); return { x: Math.round(r.left + 10), y: Math.round(r.top + r.height / 2) }`,
    );
    await app.cmd('POST', '/actions', {
      actions: [
        {
          type: 'pointer',
          id: 'mouse',
          parameters: { pointerType: 'mouse' },
          actions: [
            { type: 'pointerMove', origin: 'viewport', x: at.x, y: at.y },
            { type: 'pointerDown', button: 0 },
            { type: 'pointerMove', origin: 'viewport', x: at.x + dx, y: Math.max(0, at.y + dy), duration: 120 },
            { type: 'pointerUp', button: 0 },
          ],
        },
      ],
    });
    await app.cmd('DELETE', '/actions');
    await sleep(150);
  };
  const unmoved = await where();
  await dragHeader(120, 60);
  const dragged = await where();
  check(
    'a dialog is moved by its header',
    dragged.x - unmoved.x === 120 && dragged.y - unmoved.y === 60,
    `${JSON.stringify(unmoved)} → ${JSON.stringify(dragged)}`,
  );
  await dragHeader(0, -2000);
  check('its header is never dragged out of the window', (await where()).y >= 0, JSON.stringify(await where()));
  await app.doubleClick('dialog[open] [data-dialog-header] h2');
  await sleep(150);
  check(
    'and a double-click on it puts it back in the middle',
    JSON.stringify(await where()) === JSON.stringify(unmoved),
    JSON.stringify(await where()),
  );

  // Closed, the window leaves the library as it was.
  await app.press('Escape');
  await app.waitGone('dialog[open]');
  check(
    'closed, the settings leave the view as it was',
    (await app.exists('.library')) &&
      (await app.exec(`return location.hash`)) === '#/library' &&
      !(await app.exists('.settings')),
    await app.exec(`return location.hash`),
  );
  // The old place still works: it opens the window over the documents.
  await app.go('#/settings');
  await app.waitForText('dialog[open] header h2', 'Settings');
  check(
    'the old place #/settings opens the window over the start screen',
    (await app.exists('[data-start]')) && (await app.exec(`return location.hash`)) === '#/',
    await app.exec(`return location.hash`),
  );
  await app.press('Escape');
  await app.waitGone('dialog[open]');
  await app.screenshot('settings-4-closed');

  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('settings-failure').catch(() => {});
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
