// The rest of what stands in a document, on its pages (typesetting anew, step
// 11). A book that is brought in with tables, formulas, code, an image and
// notes, and given a title page, a contents, a list of tables (whose tables
// have the label Table, by the words before their captions) and a
// bibliography: a table is whole on a page, and one that is higher than a page
// goes on with its head again; a word in a cell is taken with its cell and its
// table on the path, the table is made narrower and a column wider, and that
// undone; an entry of the contents has the number of the page its chapter
// begins on, also when that has moved, and leads there, from the bar and by
// Ctrl and a click; what points to the page of a table says it; a double
// click in a cell opens its text.
//
//     node e2e/whole-document.mjs
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { takenNow, broughtIn, clickInto, drawn, letGo, maps, pointer, remade, says, scroller, until, wordAt, FURTHER } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}
const near = (a, b, by = 0.5) => Math.abs(a - b) <= by;

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-whole-'));
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
const words =
  'the owl of Athena looked out over a sleeping city and nothing that stirred beneath its battlements escaped those extraordinary luminous eyes for wisdom as philosophers never tired of repeating begins to fly only when day is already ending whatever morning had left unexplained was considered carefully without haste'.split(
    ' ',
  );
const prose = (count, from) =>
  Array.from({ length: count }, (_, n) => words[(from + n * n * 7 + n * 3) % words.length]).join(' ') + '.';
const row = (cells) => `| ${cells.join(' | ')} |\n`;

let book = '---\ntitle: The Owl in the Dark\n---\n\n';
for (const [n, name] of ['The night', 'The eye', 'The field'].entries()) {
  book += `# ${name}\n\nBegun${n} here, ${prose(70, n * 9)}[^n${n}]\n\n[^n${n}]: Noted${n} there, ${prose(12, n)}\n\n`;
  for (let p = 1; p <= 3; p++) book += `Paragraph${n}x${p} begins, ${prose(80, n * 9 + p)}\n\n`;
  if (n === 0) {
    book += row(['Night', 'Whereabouts', 'Owls']) + '|--:|:--|--:|\n';
    for (let r = 1; r <= 5; r++) book += row([r, `Sitting${r} ${words[r]} ${words[r + 3]}`, r * 7]);
    book += '\n: Table 1: Firstnights of all\n\n';
  }
  if (n === 1) book += '$$ d = \\frac{c\\,\\Delta t}{\\sin \\theta} $$\n\n```\nlet side = later * SOUND;\n  side / APART\n```\n\n![Harbourwords at noon](Harbour.jpg)\n\n';
  if (n === 2) {
    book += row(['Number', 'Kind', 'Lengthwise']) + '|--:|:--|--:|\n';
    for (let r = 1; r <= 70; r++) book += row([r, `Seen${r} ${words[(r * 5) % words.length]}`, (r * 13) % 97]);
    book += '\n: Table 2: Allnights of all\n\n';
  }
  book += `## More of ${name.toLowerCase()}\n\nEnded${n} so, ${prose(90, n * 5 + 2)}\n\n`;
}
copyFileSync(join(root, 'e2e/fixtures/photograph.jpg'), join(desk, 'Harbour.jpg'));
writeFileSync(join(desk, 'book.md'), book);

const app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true, panel: true });
const undo = () => remade(app, () => app.keys(['Control', 'z']));
const take = async (start, further = 0) => {
  const at = await wordAt(app, start);
  await clickInto(app, at, FURTHER[further]);
  await sleep(150);
  return takenNow(app);
};
const step = async (name) => {
  await app.clickText(app.panel.within('[data-step]'), name);
  await sleep(250);
  return takenNow(app);
};
/** The tables on the pages, or the parts of them: on which page each is, how wide, and the rows that stand there. */
const tables = async () =>
  (await maps(app)).flatMap((map, n) =>
    map.boxes.flatMap((box) =>
      box.things
        .filter((thing) => thing.kind === 'table')
        .map((thing) => ({
          page: n + 1,
          width: thing.width,
          rows: [...new Set(thing.cells.map((cell) => cell.at[0]))],
          widths: thing.cells.filter((cell) => cell.at[0] === 0).map((cell) => cell.width),
        })),
    ),
  );
const pageInView = () =>
  app.exec(
    `const s = ${scroller}; const b = s.getBoundingClientRect(); const middle = b.top + b.height / 2;
     const at = [...s.querySelectorAll('[data-page]')].find((p) => { const r = p.getBoundingClientRect(); return r.top <= middle && r.bottom >= middle; });
     return at ? Number(at.dataset.page) : 0;`,
  );
const pagesView = async () => {
  await app.view('pages');
  await drawn(app);
  await sleep(400);
};

try {
  await app.installErrorHook();
  const bib = readFileSync(join(root, 'e2e/fixtures/sample.bib'), 'utf8');
  await app.execAsync(
    `const plan = await window.__TAURI_INTERNALS__.invoke('import_bib_text', { text: arguments[0] });
     await window.__TAURI_INTERNALS__.invoke('import_apply', { plan });`,
    bib,
  );
  // The words before the captions of its tables, Table 1:, are left out and give them the label Table.
  await broughtIn(app, 'The Owl in the Dark', join(desk, 'book.md'), { numbersOut: true });

  // ---- tables ----
  const all = await tables();
  const [small, ...long] = all;
  check('the small table stands whole on one page', small.rows.length === 6 && all.filter((t) => t.rows.length === 6).length === 1, JSON.stringify(all));
  check(
    'the long one goes on from page to page, each with its head',
    long.length > 1 && long.every((t, n) => t.rows[0] === 0 && t.page === long[0].page + n) && new Set(long.flatMap((t) => t.rows)).size === 71,
    long.map((t) => `${t.page}: ${t.rows.length}`).join(', '),
  );
  let b = await take('Sitting3');
  check('a word in a cell is taken with its cell and its table on the path', /Text box > Table > Cell > Paragraph$/.test(b?.path), says(b));
  await app.screenshot('whole-document-1-a-cell');
  b = await step('Cell');
  check('the cell has the width of its column', b?.is === 'cell' && b.facts.some((f) => f.startsWith('Column width')), says(b));
  await remade(app, () => app.panel.more('columnWidth'));
  const wider = (await tables())[0];
  check('a column is made wider, and the table with it', wider.widths[1] > small.widths[1] + 1 && near(wider.widths[0], small.widths[0]) && wider.width > small.width + 1, `${small.widths} ${wider.widths}`);
  await undo();
  check('and that is undone', near((await tables())[0].widths[1], small.widths[1]));
  b = await step('Table');
  check('the table has its width', b?.is === 'table' && b.facts.some((f) => f.startsWith('Width')), says(b));
  await remade(app, () => app.panel.less('hungWidth'));
  check('the table is made narrower', (await tables())[0].width < small.width - 1, `${small.width} ${(await tables())[0].width}`);
  await app.screenshot('whole-document-2-a-table');
  await undo();
  await letGo(app);

  // ---- a double click in a cell ----
  const at = await wordAt(app, 'Sitting4');
  await pointer(app, [
    { type: 'pointerMove', origin: 'viewport', x: at.x, y: at.y },
    ...[0, 1].flatMap(() => [{ type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }]),
  ]);
  const opened = await until('the text of the cell', () =>
    app.exec(`const a = document.activeElement; return a?.closest('.ProseMirror')?.textContent.includes('Sitting4') ? a.closest('.ProseMirror').textContent.slice(0, 40) : null`),
  ).catch(() => null);
  check('a double click in a cell opens its text', opened !== null, opened ?? '');
  await app.screenshot('whole-document-3-the-text-of-the-cell');

  // ---- what the program makes ----
  await app.view('text');
  await sleep(500);
  await app.addPart('Table of contents');
  await app.addPart('List of tables');
  await app.addPart('Title block');
  await pagesView();
  /** Of every entry the program made on the pages: what it says. */
  const entries = () =>
    app.execAsync(
      `const out = [];
       const count = window.__glaukopisPages.stamps().length;
       for (let n = 1; n <= count; n++) {
         const map = await window.__glaukopisPages.map(n);
         for (const box of map.boxes) for (const thing of box.things) {
           if (!/^(contents|list-of|title-page)/.test(thing.style) || !thing.lines) continue;
           const told = await window.__glaukopisPages.told(thing);
           out.push({ page: n, style: thing.style, says: told?.words ?? '', leads: told?.leads?.at?.page ?? 0 });
         }
       }
       return out;`,
    );
  /** On which page a word stands. */
  const startsOn = (word) =>
    app.execAsync(
      `const count = window.__glaukopisPages.stamps().length;
       for (let n = 1; n <= count; n++) if ((await window.__glaukopisPages.word(n, arguments[0])).length) return n;
       return 0;`,
      word,
    );
  const held = async (what) => {
    // The pages of the side that was turned to them last are asked, and they are made first.
    const made = await until('the contents on the pages', async () => {
      const all = await entries();
      return all.some((e) => e.style.startsWith('contents')) && (await startsOn('Begun1')) ? all : null;
    });
    const eye = made.find((e) => e.style.startsWith('contents') && e.says.trim().startsWith('The eye'));
    const begins = await startsOn('Begun1');
    check(`${what}: the contents has the page that the chapter begins on`, eye?.leads === begins, `${eye?.says}: ${eye?.leads}, and it is ${begins}`);
    const table = made.find((e) => e.style === 'list-of-tables' && e.says.includes('Allnights'));
    const stands = await startsOn('Seen1');
    check(`${what}: and the list of tables that of the table`, table?.leads === stands, `${table?.says}: ${table?.leads}, and it is ${stands}`);
    return made;
  };
  const made = await held('at first');
  check('the title page has the title', made.some((e) => e.style === 'title-page-title' && e.says === 'The Owl in the Dark'), made.filter((e) => e.style.startsWith('title')).map((e) => e.says).join(' / '));
  b = await take('More', 2);
  await app.screenshot('whole-document-4-the-contents');
  check('a word of an entry says where it leads', /Go to page/.test(await app.exec(`return document.querySelector('[data-leads]')?.textContent ?? ''`)), says(b));
  const from = await pageInView();
  await app.click(app.panel.within('[data-leads]'));
  await until('another page', async () => (await pageInView()) !== from);
  check('and the bar goes there', (await pageInView()) > from, `${from} to ${await pageInView()}`);
  await app.exec(`${scroller}.scrollTop = 0`);
  await drawn(app);

  // ---- and after a change ----
  await app.view('text');
  await sleep(400);
  const body = await app.exec(
    `const s = [...document.querySelectorAll('.text-view .section')].find((e) => e.querySelector('.heading .prose')?.textContent.trim() === 'The night');
     return s?.querySelector('.body .ProseMirror') ?? s?.querySelector('.body')`,
  );
  await app.click(body);
  await sleep(300);
  await app.keys(['Control', 'Home']);
  for (let n = 0; n < 7; n++) {
    await app.keys(`Further ${prose(70, n)}`);
    await app.press('Enter');
  }
  await sleep(800);
  await pagesView();
  await sleep(800);
  const then = await held('after more was written');
  const leads = (all) => all.filter((e) => e.style.startsWith('contents')).map((e) => e.leads);
  check('and some of what it has is on another page than before', leads(then).join() !== leads(made).join(), `${leads(made)} and ${leads(then)}`);
  await app.screenshot('whole-document-5-after-a-change');

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (e) {
  check('the script ran to its end', false, e.stack);
  await app.screenshot('whole-document-0-where-it-stopped').catch(() => {});
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
