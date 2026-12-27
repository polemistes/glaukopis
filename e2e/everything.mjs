// The panel beside the pages. In a document with a heading, notes, an image and a
// table: it has all that can be said of what is taken, what is asked for most first
// and the rest in groups; a setting is said there and let go of, at the place that is
// chosen; an action and a setting are found by their names, by what the trade calls
// them, and where they are of the page or the document, plain words lead to what does the thing; the layers of a page are there,
// and take what is pressed; and the same of a heading, an image, a table and its cells,
// a note, a page, a box and the document. What is said is seen on the pages, undone,
// and done again.
//
//     node e2e/everything.mjs
import { createHash } from 'node:crypto';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';
import { broughtIn, clickInto, drawn, maps, remade, until, wordAt, FURTHER } from './on-pages.mjs';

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

const app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true, panel: true });
/** The panel as it is read: what it is of, where what is said holds, its rows and its groups. */
const panel = () => app.panel.whole();
const row = async (id) => (await panel()).rows.find((one) => one.id === id);
const open = (group) => app.panel.group(group);
const close = (group) => app.panel.fold(group);
const take = async (start, further = 0) => {
  const at = await wordAt(app, start);
  await clickInto(app, at, FURTHER[further]);
  await sleep(300);
  return panel();
};
const hold = (name) => app.panel.applies(name);
const say = (id, value) => remade(app, () => app.panel.say(id, value));

try {
  await broughtIn(app, 'The Sea', join(desk, 'sea.md'));

  // ---- a paragraph ----
  const at = await wordAt(app, 'Paragraph0x1');
  await clickInto(app, at);
  await sleep(600);
  await drawn(app);
  await app.screenshot('everything-1-paragraph.png');
  let now = await panel();
  check(
    'the panel beside the pages is of the paragraph',
    now.name === 'Paragraph' && now.path.join(' > ') === 'Page 1 > Text box',
    `${now.path.join(' > ')} > ${now.name}`,
  );
  check(
    'what is asked for most is open, and the rest in groups that say what they are set to',
    now.rows.map((one) => one.name).join() === 'Font,Size,Line spacing,Alignment,First-line indent,Space before,Space after' &&
      now.groups.some(([name, told]) => name === 'Hyphenation' && told === 'On') &&
      now.groups.some(([name, told]) => name === 'Keep together' && told === '2 lines'),
    now.groups.map((g) => g.join(' ')).join(', '),
  );

  // ---- its font ----
  await app.panel.fonts();
  await app.waitFor('[data-fonts-of="glaukopis"]');
  await sleep(400);
  await app.screenshot('everything-1b-fonts.png');
  const fonts = await app.exec(`return [...document.querySelectorAll('[data-fonts-of], [data-font]')].slice(0, 12).map((e) => e.dataset.fontsOf ? '# ' + e.textContent.trim() : e.dataset.font)`);
  const own = fonts.indexOf('# Glaukopis');
  check('a font is chosen from those the document has by name, and then by whose they are', own > 0 && fonts.slice(0, own).every((of) => of.startsWith('@')) && !fonts[own + 1].startsWith('@'), fonts.join(', '));
  await app.press('Escape');
  await sleep(250);

  // ---- said there, and seen ----
  const sizes = async () => JSON.stringify((await maps(app, [1]))[0].boxes.map((box) => box.things.map((t) => t.height)));
  const before = await sizes();
  await remade(app, () => app.panel.more('size'));
  check('asked to be larger, it is, everywhere', (await row('size')).value === '11 pt' && (await sizes()) !== before, (await row('size')).value);
  check('what is said is marked, and can be let go of', (await row('size')).said);
  await remade(app, () => app.panel.reset('size'));
  check('let go of, it is as it was', (await row('size')).value === '10.5 pt' && !(await row('size')).said);
  await hold('Only here');
  await open('initial');
  await say('dropLines', '3');
  await app.screenshot('everything-2-initial.png');
  now = await panel();
  check('a large first letter, three lines high, at this paragraph alone', now.rows.find((one) => one.id === 'dropLines').said);
  await close('initial');
  await sleep(150);
  now = await panel();
  check('the group says so when it is closed', now.groups.some(([name, told]) => name === 'Drop cap' && told === '3 lines'));
  await remade(app, () => app.keys(['Control', 'z']));
  check('undone with the keys of the pages', (await panel()).groups.some(([name, told]) => name === 'Drop cap' && told === 'None'));
  await hold('Every Text paragraph');

  // ---- two groups open ----
  await open('justification');
  await open('hyphenation');
  await app.screenshot('everything-3-open.png');
  await say('hyphenate', null);
  check('no word is divided any more', (await row('hyphenate')).raw === false);
  await remade(app, () => app.keys(['Control', 'z']));
  await close('justification');
  await close('hyphenation');

  // ---- found by a name ----
  let hits = await app.panel.find('widow');
  await app.screenshot('everything-4-find.png');
  check(
    'widow leads to the lines alone at the top and the foot of a page',
    ['setting widows', 'setting orphans'].every((is) => hits.some((hit) => hit.is === is && hit.of === 'Paragraph' && hit.can)),
    hits.map((hit) => `${hit.name} (${hit.of})`).join(', '),
  );
  hits = await app.panel.find('trash');
  check('trash leads to Delete, of the box that the paragraph stands in', hits[0]?.is === 'action delete' && hits[0].of === 'Text box', hits.map((hit) => `${hit.name} (${hit.of})`).join(', '));
  hits = await app.panel.find('bleed');
  check('one of the page is told of as that', hits.length === 1 && hits[0].name === 'Bleed' && hits[0].of === 'Page 1', hits.map((hit) => `${hit.name} (${hit.of})`).join(', '));
  await app.panel.found('setting past');
  await until('the page to be taken', async () => (await panel())?.name === 'Page 1');
  await sleep(400);
  check('pressed, the page is taken and the setting shown', !!(await row('past')), (await panel()).name);
  await app.screenshot('everything-5-page.png');
  // With the page taken a colour is of many things that are not at hand, and each row says of which.
  hits = await app.panel.find('colour');
  const over = await app.exec(
    `const body = document.querySelector('.panel .body').getBoundingClientRect();
     return Math.max(...[...document.querySelectorAll('.panel [data-found]')].map((one) => Math.round(one.getBoundingClientRect().right - body.right)));`,
  );
  check('no row of what is found is wider than the panel', hits.some((hit) => hit.of.length > 40) && over <= 0, `${over} over, ${hits.map((hit) => hit.of).join(' / ')}`);
  await app.panel.find('');

  // ---- from plain words to what does the thing ----
  for (const words of ['header', 'footer', 'running head', 'page number']) {
    hits = await app.panel.find(words);
    check(`${words} leads to the box that it is made of`, hits.find((hit) => hit.can)?.is === 'add box', hits.map((hit) => `${hit.name} (${hit.of})`).join(', '));
  }
  hits = await app.panel.find('page size');
  check('page size leads to the size of the page', hits[0]?.is === 'setting paper' && hits[0].of === 'Page 1', hits.map((hit) => `${hit.name} (${hit.of})`).join(', '));
  hits = await app.panel.find('width');
  check('what is called just what is written stands first', hits[0]?.name === 'Width', hits.map((hit) => hit.name).join(', '));
  await app.panel.find('');

  // ---- the page ----
  await hold('All pages');
  await say('columns', '2');
  const columns = new Set((await maps(app, [2]))[0].boxes.find((box) => box.name === 'text').things.map((t) => Math.round(t.x)));
  check('all pages have two columns', columns.size > 1, [...columns].join(', '));
  await app.screenshot('everything-6-columns.png');
  await remade(app, () => app.keys(['Control', 'z']));
  await say('paper', 'A5');
  const [small] = await app.exec(`return [document.querySelector('[data-page="1"]').getBoundingClientRect()].map((b) => b.height / b.width)`);
  check('and are A5', (await row('paper')).raw === 'A5' && Math.abs(small - 210 / 148) < 0.01);
  await remade(app, () => app.keys(['Control', 'z']));

  // ---- a note, and where notes stand ----
  now = await take('Notewords0');
  check('a note has what is said of all notes', now.name === 'Note' && now.groups.some(([name]) => name === 'All notes'));
  await open('notes');
  await say('notesAt', 'margin');
  const [aside] = (await maps(app, [1]))[0].boxes.filter((box) => box.carries === 'notes');
  check('in the margin, each stands beside its line', aside?.byLine === true, JSON.stringify(aside && [aside.x, aside.width]));
  const inView = () =>
    app.exec(
      `const v = document.querySelector('.pages-view .scroller').getBoundingClientRect();
       return [...document.querySelectorAll('[data-taken]')].some((e) => { const b = e.getBoundingClientRect(); return b.bottom > v.top && b.top < v.bottom; });`,
    );
  check('and the one that was taken is still seen, where it has gone', await inView());
  await app.screenshot('everything-7-notes.png');
  await remade(app, () => app.keys(['Control', 'z']));
  await close('notes');

  // ---- a heading ----
  now = await take('winds');
  check('a heading has its number and its name', now.name === 'Heading' && now.groups.some(([name]) => name === 'Name'));
  await app.screenshot('everything-8-heading.png');

  await hold('Only here');
  await open('name');
  const under = async () => {
    const map = (await maps(app)).find((one) => one.boxes.some((box) => box.things.some((t) => t.style.startsWith('heading') && t.place.steps[0] === 'name')) && one.number > 1) ?? (await maps(app, [1]))[0];
    const things = map.boxes.flatMap((box) => box.things);
    const at = things.findLastIndex((t) => t.place.steps[0] === 'name');
    return [things[at].lines.at(-1).base, things[at + 1]?.lines?.[0].base, things[at].width, things[at + 1]?.width];
  };
  const apart = await under();
  await say('runIn', null);
  const together = await under();
  check('its text begins on the same line', apart[0] !== apart[1] && Math.abs(together[0] - together[1]) < 0.1, `${apart} ${together}`);
  await app.screenshot('everything-8b-run-in.png');
  const [, , name, text] = together;
  check('and it has no more of that line than its own words', name < text / 2, `${Math.round(name)} of ${Math.round(text)}`);
  check('a click on the text of that line takes the paragraph', (await take('Paragraph1x1')).name === 'Paragraph');
  check('and one on the heading the heading', (await take('winds')).name === 'Heading');
  await remade(app, () => app.keys(['Control', 'z']));
  await close('name');

  // ---- a ground that shades, by a colour of the document ----
  await take('Paragraph1x2');
  await hold('Only here');
  await open('ground');
  await app.click(`${await app.panel.to('ground')} .field button`);
  await sleep(300);
  await app.clickText('button, [role="radio"]', 'Linear');
  await sleep(600);
  await drawn(app);
  const canvas = await app.exec(`return [...document.querySelectorAll('[data-page] canvas')].every((c) => c.hasAttribute('data-drawn'))`);
  check('a ground goes from one colour to another', canvas && (await row('ground')).said);
  await app.screenshot('everything-8d-ground.png');
  await app.press('Escape');
  await sleep(200);
  await remade(app, () => app.panel.reset('ground'));
  await close('ground');

  // ---- a word ----
  now = await take('Paragraph1x1', 2);
  check('a word has its letters, and whether it is divided', now.name === 'Words' && now.groups.some(([name]) => name === 'Dividing'), now.name);

  // ---- an image ----
  const picture = await until('the image', async () => {
    const found = await app.execAsync(
      `for (let n = 1; n <= window.__glaukopisPages.stamps().length; n++) {
         const map = await window.__glaukopisPages.map(n);
         const t = map.boxes.flatMap((b) => b.things).find((one) => one.kind === 'picture');
         if (!t) continue;
         const s = document.querySelector('.pages-view .scroller'), page = s.querySelector('[data-page="' + n + '"]');
         if (!page) { s.scrollTop += 400; return null; }
         const b = page.getBoundingClientRect(), v = s.getBoundingClientRect(), k = b.width / 595.28;
         const at = { x: b.left + (t.x + t.width / 2) * k, y: b.top + (t.y + t.height / 2) * k };
         if (at.y < v.top + 60 || at.y > v.bottom - 60) { s.scrollTop += at.y - v.top - v.height / 2; return null; }
         return at;
       } return null;`,
    );
    if (!found) await sleep(250);
    return found;
  });
  await drawn(app);
  await clickInto(app, picture);
  await sleep(500);
  now = await panel();
  const dots = await app.exec(`return document.querySelector('${app.panel.within('[data-fact="dots"]')}')?.textContent ?? ''`);
  check('an image says how sharp it is', now.name === 'Image' && /^\d+ dots/.test(dots), dots);
  await open('tones');
  await say('tone', 'grey');
  await open('sizes');
  await say('hungHeight', '20 mm');
  await app.screenshot('everything-8c-image.png');
  const wide = (await panel()).rows.find((one) => one.id === 'wide').value;
  check('it says how much of the width of the text it has', /^\d+ %$/.test(wide) && wide !== '100 %', wide);
  check('it is printed in grey, and cut to a height', (await row('tone')).raw === 'grey' && (await row('hungHeight')).value === '20 mm');
  await remade(app, () => app.keys(['Control', 'z']));
  await remade(app, () => app.keys(['Control', 'z']));
  await say('opacity', '40 %');
  await drawn(app);
  await app.screenshot('everything-8e-opacity.png');
  check('it is seen through', (await row('opacity')).said && (await row('opacity')).value === '40 %', (await row('opacity')).value);
  await remade(app, () => app.keys(['Control', 'z']));
  for (const group of ['tones', 'sizes']) await close(group);

  // ---- an image behind the page: said here, since its file is chosen in a window of the system ----
  const hash = createHash('sha256').update(readFileSync(join(desk, 'Harbour.jpg'))).digest('hex');
  await remade(app, () =>
    app.exec(`window.__glaukopisPages.design({ 'pages/text/ground': arguments[0] })`, `image(${hash}.jpg Harbour.jpg, 30%)`),
  );
  await app.panel.step('page');
  await sleep(300);
  await open('ground');
  await app.click(`${await app.panel.to('ground')} .field button`);
  await sleep(500);
  const field = () => app.exec(`return document.querySelector('.colour')?.textContent.replace(/\\s+/g, ' ').trim() ?? ''`);
  check('an image is behind the page, by its name, and nothing of a colour is asked of it', /Harbour\.jpg/.test(await field()) && !/Hex/.test(await field()), await field());
  await remade(app, () => app.clickText('.colour [role="radio"]', 'Whole image'));
  await drawn(app);
  await app.screenshot('everything-8f-image-behind.png');
  const chosen = () => app.exec(`return [...document.querySelectorAll('.colour [role="radio"][aria-checked="true"]')].map((el) => el.textContent.trim()).join(', ')`);
  check('all of it is seen where that is said', (await chosen()) === 'Image…, Whole image' && (await row('ground')).said, await chosen());
  await remade(app, () => app.clickText('.colour [role="radio"]', 'One colour'));
  check('and there is none where one colour is chosen again', (await chosen()).startsWith('One colour') && /None/.test((await row('ground')).raw), (await row('ground')).raw);
  await app.press('Escape');
  await sleep(200);
  await close('ground');

  // ---- a table and a cell ----
  now = await take('Shoreline');
  check('what is in a cell is a paragraph, and the path leads out', now.path.join(' > ').endsWith('Table > Cell'), now.path.join(' > '));
  await app.panel.step('cell');
  await sleep(500);
  now = await panel();
  await app.screenshot('everything-9-cell.png');
  check('a cell is said something of alone, in its row and in its column', now.name === 'Cell' && now.rows.find((one) => one.id === 'columnWidth').holds === 'The column');
  await hold('The row');
  await open('letters');
  await say('weight', '700').catch(() => {});
  await close('letters');
  await hold('The column');
  await open('point');
  await say('point', '.');
  await app.screenshot('everything-9b-column.png');
  check('figures of a column are lined up by their point', (await row('point')).said);
  await app.panel.step('table');
  await sleep(500);
  await open('place');
  await say('sideways', null);
  await app.screenshot('everything-10-table.png');
  check('a table is turned on its side, and stays taken', (await panel()).name === 'Table' && (await row('sideways')).raw === true);
  await remade(app, () => app.keys(['Control', 'z']));

  // ---- a box whose text has no room ----
  const heading = (await maps(app)).flatMap((map) => map.boxes.flatMap((box) => box.things)).filter((one) => one.place.steps[0] === 'name').at(-1);
  const box = { carries: { element: heading.place.element }, top: 0, height: 330, columns: 2, shrink: 0.3, away: 12, order: 1, inset: 10, ground: '#e8eef2' };
  await remade(app, () =>
    app.exec(
      `window.__glaukopisPages.design({ 'pages/laid': { boxes: { one: arguments[0] } }, 'uses/all': { page: 'laid', then: ['text'] } })`,
      box,
    ),
  );
  const shrunkOn = async () => (await maps(app, [1]))[0].boxes.find((box) => box.name === 'one').things.map((one) => one.scale ?? 1);
  let scales = await shrunkOn();
  check('a text that has no room in its box is made smaller, all of it alike', scales.length > 3 && scales[0] < 0.9 && scales[0] > 0.3 && new Set(scales).size === 1, scales[0]);
  await app.exec(`document.querySelector('.pages-view .scroller').scrollTop = 0`);
  // The first click takes the box, and the next the paragraph in it.
  now = await take('Paragraph1x1');
  const painted = await app.exec(`return document.querySelector('[data-page="1"] canvas').dataset.drawn ?? ''`);
  const told = () => app.exec(`return document.querySelector('${app.panel.within('[data-fact="shrunk"]')}')?.textContent.trim() ?? ''`);
  check('its size is as it is said, and how small it became is told beside it', now.rows.find((one) => one.id === 'size').value === '10.5 pt' && (await told()) === `Shrunk to ${Math.round(scales[0] * 100)} %`, `${now.rows.find((one) => one.id === 'size').value}, ${await told()}, drawn ${painted}`);
  await app.screenshot('everything-10b-shrunk.png');
  await app.panel.step('box');
  await sleep(500);
  now = await panel();
  check('the box says how small it may be made', now.rows.find((one) => one.id === 'shrink')?.value === '30 %', now.rows.map((one) => one.name).join(', '));
  await say('shrink', '90 %');
  scales = await shrunkOn();
  check('it is made no smaller than is said', scales[0] === 0.9, scales[0]);
  await app.screenshot('everything-10c-shrunk-less.png');
  await remade(app, () => app.keys(['Control', 'z']));
  await remade(app, () => app.keys(['Control', 'z']));
  await take('Paragraph0x1');

  // ---- nothing taken: the document ----
  await app.press('Escape');
  await sleep(250);
  await app.press('Escape');
  await until('the document', async () => (await panel())?.is === 'document');
  now = await panel();
  check('with nothing taken it is of the document', now.name === 'The Sea' && now.rows.some((one) => one.id === 'colours'));
  // The levels and how they are numbered are said in the panel of levels, and no more here (step 29).
  for (const group of ['fonts', 'notes', 'contents']) await open(group);
  await app.screenshot('everything-11-document.png');
  for (const group of ['fonts', 'notes', 'contents']) await close(group);

  // ---- the size and the margins of all pages, in Pages ----
  const large = (await panel()).groups.find(([name]) => name === 'Pages')[1];
  check('Pages says how large they are, while it is closed', large === 'A4', large);
  hits = await app.panel.find('page size');
  check('page size leads there where nothing is taken', hits[0]?.is === 'setting paper' && hits[0].of === 'The Sea' && hits[0].can, hits.map((hit) => `${hit.name} (${hit.of})`).join(', '));
  await app.panel.found('setting paper');
  const ofAll = (await panel()).rows.map((one) => one.name);
  await app.screenshot('everything-12-pages.png');
  check('with its size, its sides and its four margins, as a page has them', ofAll.join().includes('Page size,Width,Height,Inner margin,Outer margin,Top margin,Bottom margin,Single pages'), ofAll.join());
  await say('paper', 'A5');
  await say('outer', '40 mm');
  const ofEach = await maps(app);
  const sides = await app.exec('return window.__glaukopisPages.sizes()');
  check('said there, they are those of all pages', sides.length > 2 && sides.every(([w, h]) => Math.abs(h / w - 210 / 148) < 0.01) && ofEach.every((map) => Math.abs(map.margins.outer - 113.4) < 0.2), ofEach.map((map) => Math.round(map.margins.outer)).join());
  check('and are read there', (await row('paper')).raw === 'A5' && (await row('outer')).said && (await row('outer')).value === '40 mm', JSON.stringify(await row('outer')));
  await remade(app, () => app.keys(['Control', 'z']));
  await remade(app, () => app.keys(['Control', 'z']));
  check('and are as they were, undone', (await row('paper')).raw === 'A4' && !(await row('outer')).said);

  // ---- what lies on the page ----
  await app.exec(`document.querySelector('.pages-view .scroller').scrollTop = 0`);
  await sleep(400);
  const layers = await app.panel.layers();
  const map = (await maps(app, [1]))[0];
  check('the layers of the page in view are its boxes, what is in front first', layers.length > 0 && layers[0].box === map.boxes.at(-1).name, JSON.stringify(layers));
  await app.panel.layer(layers.at(-1).box);
  now = await panel();
  check('a line of them takes its box', now.is === 'box' && (await app.panel.layers()).at(-1).taken, `${now.is} ${now.name}`);
  await app.press('Escape');

  // ---- closed, and opened again as it was ----
  await app.panel.close();
  check('it is closed', !(await panel()));
  await app.panel.open();
  now = await panel();
  check('and opened again, with the groups that were open', now.rows.some((one) => one.id === 'usesPage'), now.rows.map((one) => one.id).join(' '));
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length}`);
process.exit(failed.length ? 1 : 0);
