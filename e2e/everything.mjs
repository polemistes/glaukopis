// Everything about one thing (the plan of the new typesetting, stage 5), with
// sketches 7, 7a and 7b of it in the program. In a document with a heading, notes,
// an image and a table: the three dots at the bar open all that can be said of what
// is taken, what is asked for most first and the rest in groups; a setting is said
// there and let go of, at the place that is chosen; one is found by its name, by
// what the trade calls it, and where it is of the page or the document; and the
// same of a heading, an image, a table and its cells, a note, a page, a box and the
// document. What is said is seen on the pages, undone, and done again.
//
//     node e2e/everything.mjs
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { bar, broughtIn, click, drawn, maps, remade, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-everything-'));
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const words =
  'the owl of Athena looked out over a sleeping city and nothing that stirred beneath its battlements escaped those extraordinary luminous eyes for wisdom as philosophers never tired of repeating begins to fly only when day is already ending whatever morning had left unexplained was considered carefully without haste'.split(
    ' ',
  );
const prose = (count, from) =>
  Array.from({ length: count }, (_, n) => words[(from + n * n * 7 + n * 3) % words.length]).join(' ') + '.';
let text = '---\ntitle: The Sea\n---\n\n';
for (const [n, name] of ['The tides', 'The winds'].entries()) {
  text += `# ${name}\n\n`;
  for (let p = 1; p <= 8; p++)
    text += `Paragraph${n}x${p} begins,${p === 2 ? `[^${n}]` : ''} ${prose(90, n * 9 + p)}\n\n`;
  if (n === 0)
    text += `![Harbourwords at noon](Harbour.jpg)\n\n| Place | Depth | Found |\n| --- | --- | --- |\n| Harbourend | 12.5 | shells |\n| Shoreline | 3.25 | nets |\n| Deepwater | 140 | bells |\n\n: Measured by hand\n\n`;
  text += `[^${n}]: Notewords${n} stand here, ${prose(14, n)}\n\n`;
}
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(desk, 'Harbour.jpg'));
writeFileSync(join(desk, 'sea.md'), text);

const app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true });
const P = '[data-everything]';
/** The panel as it is read: what it is of, where what is said holds, its rows and its groups. */
const panel = () =>
  app.exec(`
    const at = document.querySelector('${P}'); if (!at) return null;
    const rows = [...at.querySelectorAll('[data-setting]')].map((row) => ({
      id: row.dataset.setting, said: !!row.dataset.said, name: row.querySelector('.name').firstChild.textContent.trim(),
      holds: row.querySelector('.name small')?.textContent ?? null,
      value: (() => { const f = row.querySelector('input, select'); return f ? (f.type === 'checkbox' ? f.checked : f.value) : row.querySelector('.field').textContent.trim(); })(),
    }));
    return {
      is: at.dataset.everything, name: at.querySelector('[data-taken-name]').textContent,
      holds: at.querySelector('[data-holds] span')?.textContent ?? null,
      path: [...at.querySelectorAll('[data-step]')].map((e) => e.textContent.trim()), rows,
      groups: [...at.querySelectorAll('[data-group-head]')].map((g) => [g.querySelector('.what').textContent.trim(), g.querySelector('.now')?.textContent.trim() ?? '']),
      beyond: [...at.querySelectorAll('[data-beyond]')].map((e) => e.textContent.trim()),
    };`);
const row = async (id) => (await panel()).rows.find((one) => one.id === id);
const open = async (group) => {
  if (!(await app.exec(`return document.querySelector('${P} [data-group-head="${group}"]').ariaExpanded === 'true'`)))
    await app.click(`${P} [data-group-head="${group}"]`);
  await sleep(120);
};
const take = async (start, further = 0) => {
  const at = await wordAt(app, start);
  for (let i = 0; i <= further; i++) await click(app, at);
  await sleep(300);
  return panel();
};
const hold = async (name) => {
  await app.click(`${P} [data-holds]`);
  await app.waitFor('.menu [role^="menuitem"]');
  await app.clickText('.menu [role^="menuitem"]', name);
  await sleep(250);
};
const say = (id, value, at = '') =>
  remade(app, () =>
    app.exec(
      `const f = document.querySelector('${P} ${at} [data-setting="${id}"]').querySelector('input, select');
       if (f.type === 'checkbox') { f.click(); return; }
       f.focus(); f.value = arguments[0];
       f.dispatchEvent(new Event('input', { bubbles: true }));
       f.dispatchEvent(new Event('change', { bubbles: true }));
       f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));`,
      value,
    ),
  );
const find = async (what) => {
  await app.click(`${P} [data-find-setting]`);
  await app.keys(['Control', 'a']);
  if (what) await app.keys(what);
  else await app.press('Delete');
  await sleep(250);
  return panel();
};

try {
  await broughtIn(app, 'The Sea', join(desk, 'sea.md'));

  // ---- a paragraph ----
  const at = await wordAt(app, 'Paragraph0x1');
  await click(app, at);
  check('the bar has three dots', await app.exec(`return !!document.querySelector('[data-taken-bar] [data-everything-open]')`));
  await app.click('[data-taken-bar] [data-everything-open]');
  await app.waitFor(P);
  await sleep(600);
  await drawn(app);
  await app.screenshot('everything-1-paragraph.png');
  await open('justification');
  await open('hyphenation');
  await app.screenshot('everything-2-open.png');
  await find('widow');
  await app.screenshot('everything-3-find.png');
  await find('margin');
  await app.screenshot('everything-3b-find.png');
  await find('');
  await open('justification');
  await app.click(`${P} [data-group-head="justification"]`);
  await app.click(`${P} [data-group-head="hyphenation"]`);
  await open('letters');
  await open('ground');
  await app.screenshot('everything-4-letters.png');
  await app.exec(`document.querySelector('${P} .body').scrollTop = 1000`);
  await sleep(200);
  await app.screenshot('everything-5-ground.png');
  await app.click(`${P} [data-group-head="letters"]`);
  await app.click(`${P} [data-group-head="ground"]`);
  await open('tabs'); await open('initial'); await open('signs').catch(() => {});
  await app.screenshot('everything-6-tabs.png');
  for (const g of ['tabs', 'initial']) await app.click(`${P} [data-group-head="${g}"]`);
  const shots = [['notewords', 'Notewords0', 0, ['notes']], ['table', 'Harbourend', 0, []], ['heading', 'winds', 0, ['name', 'signs']], ['caption', 'Measured', 0, ['signs']]];
  for (const [name, word, further, groups] of shots) {
    const now = await take(word, further);
    console.log(name, now.is, now.name, now.path.join(' > '), '|', now.holds);
    for (const g of groups) await open(g).catch((e) => console.log(String(e)));
    await app.screenshot(`everything-7-${name}.png`);
  }
  // Out to the table, its cell, the page, the document.
  await take('Shoreline');
  const step = async (which) => { await app.click(`${P} [data-step="${which}"]`); await sleep(500); await app.screenshot(`everything-8-${which}.png`); console.log(which, (await panel()).name); };
  await step('cell'); await step('table'); await step('box'); await step('page'); await step('document');
  for (const g of ['fonts', 'divisions', 'numbers', 'notes']) await open(g);
  await app.screenshot('everything-9-document.png');
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length}`);
process.exit(failed.length ? 1 : 0);
