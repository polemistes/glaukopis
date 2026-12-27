// A document begun with a type: New document has Document type under Name, with Plain document chosen, wherever it is
// asked for: on the start screen, at the head of the list and in the menu of a folder. The types are seen as pages, and
// since nothing is written yet grey lines are where the text will stand, on the page of every type and in no word; a type
// chosen with a double click, its name stands in the row; the document made has it from the beginning, with nothing to
// undo, and holds no line; left alone, it is a plain document. Screenshots in e2e/output/new-document-<n>-<what>.png.
//
//     node e2e/new-document.mjs
import { App, sleep } from './harness.mjs';
import { until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1500, height: 960 });
/** What the window New document has: what it is called, the field that has the cursor, and the type in its row. */
const asked = () =>
  app.exec(
    `const d = document.querySelector('dialog[open]');
     return d && {
       title: d.querySelector('h2').textContent.trim(),
       name: document.activeElement === d.querySelector('input'),
       type: d.querySelector('[data-type-choose]')?.textContent.trim() ?? null,
     };`,
  );
const isAsked = (said) => said?.title === 'New document' && said.name && said.type === 'Plain document';
const made = () => app.exec(`return window.__glaukopisChoosing?.made() ?? null`);
const typeEl = (id) => `document.querySelector('[data-choosing] [data-type="${id}"]')`;
const undoable = () => app.exec(`return !document.querySelector('.pane [data-bar] [data-undo], .pane [data-bar] button[aria-label="Undo"]')?.disabled`);

try {
  await app.installErrorHook();
  // ==== where it is asked for ====
  await app.beginProject();
  await sleep(500);
  await app.waitFor('dialog[open] [data-type-choose]:not(:disabled)', 5000);
  const atStart = await asked();
  check('Begin a document asks for the name, and has Document type under it', isAsked(atStart), JSON.stringify(atStart));
  await app.screenshot('new-document-1-asked');

  // ==== the types, with grey lines ====
  await app.type('dialog[open] input', 'The sea');
  await app.click('dialog[open] [data-type-choose]');
  await app.waitFor('[data-choosing]', 8000);
  await until(
    'a page of every type',
    async () => {
      const all = await made();
      return all && Object.keys(all).length > 20 && Object.values(all).every((one) => one !== 'coming');
    },
    240000,
  );
  const all = await made();
  check('a page of every type is made', Object.values(all).every((one) => one !== 'failed'), JSON.stringify(Object.entries(all).filter(([, one]) => one === 'failed')));
  /** How much of the middle of the page of each type is grey, by its dots. */
  const grey = await app.exec(
    `return Object.fromEntries([...document.querySelectorAll('[data-choosing] [data-type]')].map((of) => {
       const canvas = of.querySelector('canvas');
       if (!canvas?.width) return [of.dataset.type, null];
       const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
       let some = 0;
       for (let i = 0; i < data.length; i += 4)
         if (data[i + 3] > 200 && data[i] < 235 && data[i] > 120 && Math.abs(data[i] - data[i + 1]) < 8 && Math.abs(data[i] - data[i + 2]) < 8) some++;
       return [of.dataset.type, some / (data.length / 4)];
     }))`,
  );
  const white = Object.entries(grey).filter(([, much]) => much !== null && much < 0.005);
  check('the page of every type has grey lines where a text will stand', !white.length, JSON.stringify(white));
  await app.screenshot('new-document-2-types');
  for (const [n, id] of ['novel', 'play', 'magazine', 'poster', 'picture-book'].entries()) {
    await app.exec(`${typeEl(id)}?.scrollIntoView({ block: 'center' })`);
    await sleep(500);
    await app.screenshot(`new-document-3-types-${n + 1}-${id}`);
  }
  await app.exec(`${typeEl('novel')}.scrollIntoView({ block: 'center' })`);
  await sleep(300);
  await app.doubleClick(await app.exec(`return ${typeEl('novel')}`));
  await app.waitGone('[data-choosing]', 10000);
  const chosen = await asked();
  check('a double click chooses a type, and its name stands in the row', chosen?.type === 'Novel', JSON.stringify(chosen));
  await app.screenshot('new-document-4-chosen');

  // ==== the document that is made ====
  await app.clickText('dialog[open] footer button', 'Create');
  await app.waitGone('dialog[open]', 10000);
  await app.view('text');
  await sleep(500);
  check('the document that is made has the type', (await app.whatIs()) === 'Novel');
  check('there is nothing of it to undo', !(await undoable()));
  const words = await app.exec(`return document.querySelector('.text-view').textContent`);
  check('and no line of those pages is in it', !/[\u{100000}-\u{10FFFD}]/u.test(words), words.slice(0, 80));
  await app.view('pages');
  await until('the pages of the novel', async () => Math.round((await app.exec(`return window.__glaukopisPages?.sizes()?.[0]?.[0] ?? 0`))) === 354, 60000);
  await app.screenshot('new-document-5-pages');

  // ==== the head of the list, and a folder ====
  await app.click('[data-projects-new]');
  await app.waitFor('.menu', 3000);
  await app.clickText('.menu [role^="menuitem"]', 'New document');
  await app.waitFor('dialog[open] [data-type-choose]:not(:disabled)', 5000);
  const inList = await asked();
  check('the plus over the list asks for the same, a plain document again', isAsked(inList), JSON.stringify(inList));
  await app.type('dialog[open] input', 'The land');
  await app.press('Enter');
  await app.waitGone('dialog[open]', 10000);
  await until('the document in view', async () => (await app.inView()) === 'The land');
  check('left as it stands, it is a plain document', (await app.whatIs()) === 'Plain document');

  const errors = await app.pageErrors();
  check('no errors in the page', !errors.length, errors.join(' | '));
} catch (error) {
  console.log(`FAIL  ${error.message}`);
  checks.push({ name: error.message, ok: false });
  await app.screenshot('new-document-failed').catch(() => {});
} finally {
  await app.close();
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
