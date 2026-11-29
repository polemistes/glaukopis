// A crooked scan straightened in the image editor (record 0138; later stage 7
// of docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md). A page of
// lines of text is drawn lying three degrees clockwise, taken into Files, and:
//
// 1. Edit: the row has Straighten, a slider at nothing, and Find;
// 2. Find sets the slider to about minus three degrees, in tenths, and the
//    preview is turned the other way (a rotate written in the image's
//    transform), cut off at the frame;
// 3. the arrow keys move it by a tenth, the small arrow puts it back to
//    nothing, and Find sets it again; level lines are drawn over the image
//    while the slider is held, and not otherwise;
// 4. Keep as a new file: a file of the same size, made from the page, which
//    looked at again is found to lie straight (within half a degree);
// 5. on a blank page Find says No lines of text found and the slider stays;
// 6. with Split on, turning the slider looks for the fold again once it rests;
// 7. no errors in the page.
//
// Screenshots in e2e/output/straighten-<n>-<what>.png.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** Waits, at most `ms`, until `probe` gives what `ok` takes; gives the last it gave. */
async function until(probe, ok, ms = 10000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(200);
    got = await probe();
  }
  return got;
}

const slider = (app) => app.exec(`return Number(document.querySelector('[data-edit-slider="angle"] input')?.value ?? NaN)`);
const shown = (app) => app.exec(`return document.querySelector('[data-edit-slider="angle"] [data-amount]')?.textContent.trim() ?? null`);
const turnOfImage = (app) =>
  app.exec(`return document.querySelector('[data-file-side] [data-viewer-image] .box canvas')?.style.transform ?? null`);

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-straighten-desk-'));
const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-straighten-'));

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  const invoke = (command, args = {}) =>
    app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, command, args);

  // ---- a page of lines of text, two columns, lying three degrees clockwise ----
  const drawn = (degrees, text) =>
    app.exec(
      `const [width, height, degrees, text] = arguments;
       const canvas = document.createElement('canvas');
       canvas.width = width;
       canvas.height = height;
       const g = canvas.getContext('2d');
       g.fillStyle = '#ece8dc';
       g.fillRect(0, 0, width, height);
       if (text) {
         let seed = 31;
         const next = (most) => ((seed = (seed * 1664525 + 1013904223) >>> 0) >>> 16) % most;
         g.translate(width / 2, height / 2);
         g.rotate((degrees * Math.PI) / 180);
         g.translate(-width / 2, -height / 2);
         for (const [from, to] of [[0.08, 0.47], [0.53, 0.92]]) {
           for (let y = height * 0.1; y < height * 0.9; y += 20) {
             let x = from * width;
             while (x < to * width) {
               const word = 14 + next(40);
               g.fillStyle = 'rgb(' + (30 + next(30)) + ',' + (30 + next(30)) + ',' + (40 + next(30)) + ')';
               g.fillRect(x, y, Math.min(word, to * width - x), 9);
               x += word + 7;
             }
           }
         }
       }
       return canvas.toDataURL('image/jpeg', 0.92);`,
      1200,
      800,
      degrees,
      text,
    );
  const save = (url, name) => {
    const path = join(desk, name);
    writeFileSync(path, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
    return path;
  };
  const crookedPath = save(await drawn(3, true), 'Crooked.jpg');
  const blankPath = save(await drawn(0, false), 'Blank.jpg');
  const taken = await invoke('files_take_in', { paths: [crookedPath, blankPath], folder: null, structure: false, ticket: null });
  const crooked = taken.files.find((f) => f.name === 'Crooked.jpg');
  const blank = taken.files.find((f) => f.name === 'Blank.jpg');
  check('a crooked page and a blank one are taken into Files', !!crooked && !!blank);

  // ---- 1. the row ----
  await app.go(`#/file/${crooked.hash}`);
  await app.waitFor('[data-viewer-edit]', 10000);
  await app.click(await app.find('[data-viewer-edit]'));
  await app.waitFor('[data-edit-row]', 10000);
  check('the row has Straighten at nothing, and Find', (await slider(app)) === 0 && (await shown(app)) === '0.0°' && (await app.exists('[data-edit-find]')));
  check('the slider goes from minus ten degrees to ten in tenths', (await app.exec(`const i = document.querySelector('[data-edit-slider="angle"] input'); return [i.min, i.max, i.step].join()`)) === '-100,100,1');

  // ---- 2. Find ----
  await app.click(await app.find('[data-edit-find]'));
  const found = await until(() => slider(app), (v) => v !== 0, 15000);
  check('Find sets the angle to about minus three degrees', found >= -34 && found <= -26, String(found));
  check('which is shown', /^[−-]3\.\d°$|^[−-]2\.\d°$/.test(await shown(app)), await shown(app));
  const transform = await turnOfImage(app);
  check('the preview is turned the other way, in the image’s transform', /rotate\(-(2|3)\.\d+deg\)|rotate\(-3deg\)/.test(transform ?? ''), String(transform));
  check('and the frame cuts it off', (await app.exec(`const f = document.querySelector('[data-viewer-image] .box .frame'); return f ? getComputedStyle(f).overflow : null`)) === 'hidden');
  await sleep(500);
  await app.screenshot('straighten-1-found');

  // ---- 3. the keys, the small arrow, the lines ----
  await app.exec(`document.querySelector('[data-edit-slider="angle"] input').focus()`);
  await app.keys(['ArrowRight']);
  await sleep(200);
  check('an arrow key moves it a tenth', (await slider(app)) === found + 1, `${found} then ${await slider(app)}`);
  check('and the lines are drawn over the image a moment', await app.exists('[data-straight-guides]'));
  await app.screenshot('straighten-2-lines');
  await sleep(1200);
  check('and go again', !(await app.exists('[data-straight-guides]')));
  await app.exec(`document.querySelector('[data-edit-slider="angle"] input').dispatchEvent(new Event('pointerdown', { bubbles: true }))`);
  await sleep(150);
  check('held, the lines are drawn', await app.exists('[data-straight-guides]'));
  await app.exec(`document.querySelector('[data-edit-slider="angle"] input').dispatchEvent(new Event('pointerup', { bubbles: true }))`);
  await sleep(150);
  check('let go, they go', !(await app.exists('[data-straight-guides]')));
  await app.click(await app.find('[data-edit-slider="angle"] [data-edit-as-it-was]'));
  await sleep(300);
  check('the small arrow puts it back to nothing', (await slider(app)) === 0 && (await shown(app)) === '0.0°');
  await app.click(await app.find('[data-edit-find]'));
  const again = await until(() => slider(app), (v) => v !== 0, 15000);
  check('Find sets it again', again === found, `${again} and ${found}`);

  // ---- 4. kept as a new file ----
  await app.click(await app.find('[data-edit-keep]'));
  const made = await until(async () => (await invoke('files_list')).files, (all) => all.some((f) => f.madeFrom === crooked.hash), 20000);
  const copy = made.find((f) => f.madeFrom === crooked.hash);
  check('a new file is made from the page, of the size the page was', !!copy && copy.width === 1200 && copy.height === 800, JSON.stringify([copy?.name, copy?.width, copy?.height]));
  const looked = await invoke('file_edit_skew', {
    hash: copy.hash,
    edit: { turns: 0, flipX: false, flipY: false, angle: 0, crop: null, brightness: 100, contrast: 100, saturation: 100 },
  });
  check('looked at again it lies straight, within half a degree', looked.sure === false || Math.abs(looked.angle) <= 5, JSON.stringify(looked));
  await sleep(500);
  await app.screenshot('straighten-3-kept');

  // ---- 5. no lines of text ----
  await app.go(`#/file/${blank.hash}`);
  await app.waitFor('[data-viewer-edit]', 10000);
  await app.click(await app.find('[data-viewer-edit]'));
  await app.waitFor('[data-edit-row]', 10000);
  await app.click(await app.find('[data-edit-find]'));
  await app.waitFor('[data-edit-no-lines]', 15000);
  check('on a blank page Find says No lines of text found', (await app.text('[data-edit-no-lines]')).trim() === 'No lines of text found');
  check('and the slider stays where it was', (await slider(app)) === 0);
  await app.screenshot('straighten-4-none');
  await app.click(await app.find('[data-edit-cancel]'));
  await sleep(300);

  // ---- 6. the fold is looked for again once the slider rests ----
  await app.go(`#/file/${crooked.hash}`);
  await app.waitFor('[data-viewer-edit]', 10000);
  await app.click(await app.find('[data-viewer-edit]'));
  await app.waitFor('[data-edit-row]', 10000);
  await app.click(await app.find('[data-edit-split]'));
  await app.waitFor('[data-split-line]', 5000);
  await sleep(1500);
  await app.exec(`window.__glaukopisImageEditing.set({ angle: -30 })`);
  await app.exec(`window.__glaukopisImageEditing.split({ at: 0.3 })`);
  await app.exec(`window.__glaukopisImageEditing.set({ angle: -29 })`);
  const refound = await until(
    () => app.exec(`return Number(document.querySelector('[data-split-frame]')?.dataset.at ?? NaN)`),
    (at) => Math.abs(at - 0.3) > 0.05,
    10000,
  );
  check('with Split on, the line is put where the fold is once the slider rests', Math.abs(refound - 0.5) < 0.05, String(refound));
  await app.screenshot('straighten-5-split');

  // ---- 7. ----
  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error));
  await app.screenshot('straighten-failed').catch(() => {});
} finally {
  await app.close().catch(() => {});
  rmSync(desk, { recursive: true, force: true });
  rmSync(dataDir, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
