// Text in a box that has a shape. An element with some words stands in a round box on
// a page: its lines are short at the top and the foot of it and long in the middle, and
// none stands past the circle. It is written in there, at the start, in the middle and at
// the end, with the cursor up and down between lines of other lengths, and what is
// written has its lines set anew; another shape, and more room inside, sets them again;
// and all of it is written away and written in from nothing. Screenshots in
// e2e/output/shapes-<what>.png.
//
//     node e2e/pages-in-shapes.mjs
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, Key, sleep } from './harness.mjs';
import { broughtIn, drawn, letGo, maps, remade, scroller, takenNow, thingsOn, wordAt, writeAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-shapes-'));
const water = 'and the water came in over the stones as the moon drew it, slowly and then all at once. ';
writeFileSync(
  join(desk, 'sea.md'),
  `---\ntitle: The Sea\n---\n\n# The tides\n\n${Array.from({ length: 5 }, (_, n) => `Tide${n} begins, ${water.repeat(4)}`).join('\n\n')}\n\n# A note\n\nRoundword stands first here, ${water.repeat(2)}Lastword\n`,
);

const app = await App.launch({ width: 1440, height: 900, panel: true });
const hook = (call, ...args) => app.execAsync(`return await window.__glaukopisPages.${call}`, ...args);
/** The box that was drawn, and its lines from the top: how far each goes, and where. */
const box = async () => {
  const of = (await maps(app, [1]))[0].boxes.find((one) => one.drawn);
  const lines = of.things.flatMap((thing) => thing.lines ?? []);
  return { ...of, lines };
};
/** Whether every word of the box stands within the ellipse that it is, but for a sign that hangs. */
const within = ({ x, y, width, height, lines }, by = 3) =>
  lines.every((line) =>
    line.words.every(([at, wide]) =>
      [line.base - 2, line.base - 5].every((down) => {
        const part = (2 * (down - y - height / 2)) / height;
        const half = (width / 2) * Math.sqrt(Math.max(0, 1 - part * part));
        const middle = x + width / 2;
        return at >= middle - half - by && at + wide <= middle + half + by;
      }),
    ),
  );
const widths = ({ lines }) => lines.map((line) => Math.round(line.words.at(-1)[0] + line.words.at(-1)[1] - line.words[0][0]));
const wordsIn = async () => (await thingsOn(app)).filter((thing) => thing.box !== 'text' && thing.page === 1).map((thing) => thing.words).join(' ');

try {
  await app.installErrorHook();
  await broughtIn(app, 'The Sea', join(desk, 'sea.md'));
  const note = (await thingsOn(app)).find((thing) => thing.words.startsWith('A note'))?.place.element;
  const said = { carries: { element: note }, heading: false, inner: 90, top: 260, width: 190, height: 190, away: 8, inset: 6, shape: 'round', ground: '#e3ecf0' };
  await remade(app, () => hook('draw(1, arguments[0])', said));
  await app.exec(`${scroller}.scrollTop = 150`);
  await drawn(app);
  let now = await box();
  const wide = widths(now);
  check('the lines go along the circle: short at the top and the foot, long in the middle', wide.length > 5 && wide[0] < Math.max(...wide) - 30 && within(now), wide.join(' '));
  await app.screenshot('shapes-1-round.png');

  // ---- written in ----
  await writeAt(app, await wordAt(app, 'Roundword'));
  await app.press('Home');
  await remade(app, () => app.keys('First of all '));
  now = await box();
  check('written at the start, it is set anew within it', (await wordsIn()).includes('First of all') && within(now), widths(now).join(' '));
  const cursor = () => hook('cursor()');
  const seen = [(await cursor()).at];
  for (let n = 0; n < 4; n++) {
    await app.press('ArrowDown');
    seen.push((await cursor()).at);
  }
  const at = (one) => one?.at ?? one?.spot?.at ?? JSON.stringify(one);
  check('the cursor goes down from line to line', new Set(seen.map(at)).size === seen.length, seen.map(at).join(' '));
  await remade(app, () => app.keys(' amid '));
  check('written in the middle, all stands within it still', (await wordsIn()).includes('amid') && within(await box()));
  await app.keys(['Control', Key.End ?? 'End']);
  await remade(app, () => app.keys(' and last'));
  now = await box();
  check('and at the end', (await wordsIn()).trimEnd().endsWith('and last') && within(now), widths(now).join(' '));
  await app.screenshot('shapes-2-written.png');

  // ---- another room and another shape ----
  await app.press('Escape');
  await sleep(200);
  if ((await takenNow(app))?.is !== 'box') await app.panel.step('box');
  const before = widths(await box());
  await app.panel.group('inside');
  await remade(app, () => app.panel.say('inset', '7 mm'));
  now = await box();
  check('more room inside makes the lines shorter all the way round', Math.max(...widths(now)) < Math.max(...before) - 10 && within(now, -8), widths(now).join(' '));
  await app.screenshot('shapes-3-room.png');
  await remade(app, () => app.keys(['Control', 'z']));

  // ---- emptied, and written in from nothing ----
  await writeAt(app, await wordAt(app, 'Roundword'));
  await app.keys(['Control', 'a']);
  await remade(app, () => app.press('Delete'));
  await app.screenshot('shapes-4-empty.png');
  await remade(app, () => app.keys('Now it begins again, a few words at a time, as the tide does'));
  now = await box();
  check('written in from nothing, it goes along the circle again', (await wordsIn()).includes('Now it begins again') && now.lines.length > 1 && within(now), widths(now).join(' '));
  await app.screenshot('shapes-5-anew.png');
  await letGo(app);
  const errors = await app.pageErrors();
  check('no errors in the window', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  check('the script ran to its end', false, error.stack ?? String(error));
  await app.screenshot('shapes-failed.png').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
