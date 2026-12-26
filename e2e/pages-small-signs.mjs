// The small things on the pages that have a look of their own. The number of a note,
// before it and in the text, and the bullet of a list are clicked where the cursor is
// in their text already, and have their look in the panel, which holds for all of the
// kind; notes are counted from 1 on every page where that is asked, and through the
// document again where it is taken back; and formulas are set in the font of the
// document for them, and in another where that is chosen.
// Screenshots in e2e/output/small-signs-<what>.png.
//
//     node e2e/pages-small-signs.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, click, drawn, letGo, maps, remade, scroller, takenNow, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-small-signs-'));
const water = 'and the water came in over the stones as the moon drew it, slowly and then all at once. ';
let text = '---\ntitle: The Sea\n---\n\n# Where it lies\n\n- Harbours of the north\n- Harbours of the south\n\n$$a^2 + b^2 = c^2$$\n\n';
for (let n = 1; n <= 9; n++) text += `Tide${n} begins,[^${n}] ${water.repeat(5)}\n\n[^${n}]: Noted${n} of it.\n\n`;
writeFileSync(join(desk, 'sea.md'), text);

const app = await App.launch({ width: 1440, height: 900, panel: true });
const design = (said) => remade(app, () => app.exec(`window.__glaukopisPages.design(arguments[0])`, said));
const stampsNow = () => app.exec(`return window.__glaukopisPages.stamps()`);
/** Where the first sign of a style stands in the window, brought into view. */
const signAt = (style) =>
  until(`a sign of ${style}`, async () => {
    const all = await maps(app);
    for (const map of all)
      for (const thing of map.boxes.flatMap((box) => box.things)) {
        const sign = thing.signs?.find((one) => one.style === style);
        if (!sign) continue;
        const [nth, from] = sign.on[0];
        const line = thing.lines[nth];
        const [x, width] = line.words[from];
        const at = await app.exec(
          `const s = ${scroller}, page = s.querySelector('[data-page="' + arguments[0] + '"]');
           if (!page) { s.scrollTop += 400; return null; }
           const b = page.getBoundingClientRect(), v = s.getBoundingClientRect(), k = b.width / arguments[3];
           const at = { x: b.left + arguments[1] * k, y: b.top + arguments[2] * k };
           if (at.y < v.top + 60 || at.y > v.bottom - 60) { s.scrollTop += at.y - v.top - v.height / 2; return null; }
           return at;`,
          all.indexOf(map) + 1,
          x + width / 2,
          line.y + line.height / 2,
          595.28,
        );
        return at && { ...at, thing, sign };
      }
    return null;
  });
/** Clicks at a point until a small sign is taken, and tells what is. */
const clicked = async (style) => {
  await letGo(app);
  const at = await signAt(style);
  await drawn(app);
  let taken = null;
  let count = 0;
  while (count < 5 && taken?.is !== 'sign') {
    await click(app, at);
    count++;
    taken = await takenNow(app);
  }
  return { ...taken, count };
};

try {
  await app.installErrorHook();
  await broughtIn(app, 'The Sea', join(desk, 'sea.md'));

  // ---- notes counted from 1 on every page ----
  const through = await stampsNow();
  await letGo(app);
  await app.panel.group('notes');
  await remade(app, () => app.panel.say('notesAgain', 'page'));
  const byPage = await stampsNow();
  check('counted from 1 on every page, where Page is chosen', byPage.length === 2 && byPage[1] !== through[1] && (await app.panel.whole()).rows.find((one) => one.id === 'notesAgain').value === 'Page');
  await app.exec(`${scroller}.scrollTop = 1e6`);
  await drawn(app);
  await app.screenshot('small-signs-1-by-page.png');
  await remade(app, () => app.keys(['Control', 'z']));
  check('and through the document again where that is undone', (await stampsNow()).join() === through.join());
  await app.panel.fold('notes');

  // ---- formulas ----
  await app.panel.group('fonts');
  await sleep(300);
  await app.screenshot('small-signs-2-fonts.png');
  await design({ 'fonts/formula': 'STIX Two Math' });
  await app.exec(`${scroller}.scrollTop = 0`);
  await drawn(app);
  await app.screenshot('small-signs-3-formulas.png');
  const fonts = await app.exec(`return document.querySelector('${app.panel.at}').textContent`);
  check('the formulas are set in another font, which the panel tells', fonts.includes('STIX Two Math'));
  await remade(app, () => app.keys(['Control', 'z']));
  await app.panel.fold('fonts');

  // ---- the signs ----
  for (const [style, name] of [
    ['note-call', 'in the text'],
    ['note-sign', 'before a note'],
    ['item-sign', 'a bullet'],
  ]) {
    const taken = await clicked(style);
    await app.screenshot(`small-signs-4-${style}.png`);
    check(`${name}: it is taken by the click after the one that puts the cursor in its text`, taken.is === 'sign' && taken.count <= 3, `${taken.count}: ${taken.path}`);
    const were = await stampsNow();
    await remade(app, () => app.panel.write('14', 'size'));
    const row = (await app.panel.whole()).rows.find((one) => one.id === 'size');
    check(`${name}: its size is said there, and seen on the pages`, row.said && row.value.startsWith('14') && (await stampsNow()).join() !== were.join(), row.value);
    await app.screenshot(`small-signs-5-${style}-larger.png`);
    await remade(app, () => app.keys(['Control', 'z']));
  }
  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  check('the script ran to its end', false, error.stack ?? String(error));
  await app.screenshot('small-signs-failed.png').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
