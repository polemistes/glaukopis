// Texts tied by hand on the pages (typesetting anew, step 21; sketches 26, 26a
// and 28). A speech and its translation are given to boxes on two pages that
// face each other. A word of the speech is taken, Tie pressed, a word of the
// same text pressed, which does nothing, and then a word of the translation,
// which ties the two: two halves, one in each element, each naming the
// other. The tie is taken by its mark, held on the same page by its bar, shown
// while a box of the speech is taken, listed with what was adjusted on the
// page by its two words, and let go from that list, both halves. A line is
// said to end its page, shown as on in its bar, listed, and let go again.
//
// What the pages do with a tie and with where a page ends is the engine's,
// which this script does not yet look at: it holds what the window writes, by
// the project's model through the hooks, and looks at the pictures.
// Screenshots in e2e/output/tied-<what>.png.
//
//     node e2e/pages-tied.mjs

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { bar, broughtIn, click, drawn, maps, remade, says, scroller, thingsOn, until, wordAt } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-tied-'));
const speech =
  'Now for the first time I have come up before the tribunal at more than seventy years of age, and so I am a stranger to the manner of speech here. ';
const translation =
  'I have come before the court for the first time, although I am seventy years old, and am therefore an utter foreigner to the manner of speech here. ';
writeFileSync(
  join(desk, 'speech.md'),
  `---\ntitle: The Apology\n---\n\n# Introduction\n\nWhat follows is a speech and its translation.\n\n# The speech\n\n${speech.repeat(3)}\n\nAgain the men listened, ${speech.repeat(2)}\n\n# The translation\n\n${translation.repeat(3)}\n\nAgain the jury listened, ${translation.repeat(2)}\n`,
);

const app = await App.launch({ width: 1440, height: 900 });
const ties = (call, ...args) => app.execAsync(`return await window.__glaukopisTies.${call}`, ...args);
const tiesNow = () => ties('ties()');
const menuItem = (text) =>
  app.exec(
    `const item = [...document.querySelectorAll('.menu [role^="menuitem"]')].find((e) => e.textContent.trim().startsWith(arguments[0]));
     if (!item) return false; item.click(); return true;`,
    text,
  );
/** Takes a word on the pages by three clicks: the paragraph, the line, the word. */
async function takeWord(word) {
  const at = await wordAt(app, word);
  for (let i = 0; i < 3; i++) {
    await click(app, at);
    if ((await bar(app))?.is === 'word') break;
  }
  return { at, taken: await bar(app) };
}

try {
  await app.installErrorHook();
  await broughtIn(app, 'The Apology', join(desk, 'speech.md'));
  check('the pages are those of this build, which ties', await app.exec(`return !!window.__glaukopisTies`));
  const before = await thingsOn(app);
  const of = (words) => before.find((thing) => thing.words.startsWith(words))?.place.element;
  const ids = { intro: of('Introduction'), speech: of('The speech'), translation: of('The translation') };
  check('each is an element of its own', new Set(Object.values(ids)).size === 3 && !Object.values(ids).includes(undefined), JSON.stringify(ids));
  const letters = { style: { size: 9, lineSpacing: 12 } };
  const element = (id) => ({ carries: { element: id }, ...letters, inner: 0, outer: 0, top: 0, foot: 0 });
  await remade(app, () =>
    app.exec(`window.__glaukopisPages.design(arguments[0])`, {
      'uses/all': { page: 'first', then: ['speech', 'translation', 'text'] },
      'pages/first': { boxes: { text: null, intro: element(ids.intro) } },
      'pages/speech': { boxes: { text: null, speech: element(ids.speech) } },
      'pages/translation': { boxes: { text: null, translation: element(ids.translation) } },
    }),
  );
  const laid = (await maps(app, [2, 3])).map((map) => map.boxes.filter((box) => box.things.length).map((box) => box.name).join());
  check('the speech and its translation stand on two pages that face each other', laid[0] === 'speech' && laid[1] === 'translation', laid.join(' | '));
  await app.exec(`${scroller}.scrollTop = 0`);
  await drawn(app);

  // ---- a word taken, and Tie pressed ----
  const first = await takeWord('tribunal');
  check('a word of the speech is taken', first.taken?.is === 'word', says(first.taken));
  check('its bar has Tie', await app.exists('[data-taken-bar] [data-tie-begin]'));
  await app.click('[data-taken-bar] [data-tie-begin]');
  const waits = await until('the bar to wait for a word', () => app.exec(`return document.querySelector('[data-tie-waiting]')?.textContent.trim() ?? null`), 4000).catch(() => null);
  check('pressed, it says to press a word in another text', waits === 'Press a word in another text', String(waits));
  await app.screenshot('tied-26-waiting.png');

  // A word of the same text does nothing, and the bar still waits.
  await click(app, await wordAt(app, 'stranger'));
  await sleep(600);
  check('a word of the same text ties nothing, and the bar still waits', (await tiesNow()).length === 0 && !!(await ties('waiting()')) && (await app.exists('[data-tie-waiting]')));

  // ---- the word that belongs with it in the other ----
  await click(app, await wordAt(app, 'court'));
  const made = await until('the tie to be made', async () => (await tiesNow())[0] ?? null, 8000).catch(() => null);
  const halves = made?.halves ?? [];
  const inSpeech = halves.find((half) => half.element === ids.speech);
  const inTranslation = halves.find((half) => half.element === ids.translation);
  check('a word pressed in the other text ties the two: a half in each element', halves.length === 2 && inSpeech && inTranslation, JSON.stringify(halves));
  check('each half says the tie and the other element', inSpeech?.said.tie === made?.id && inTranslation?.said.tie === made?.id && inSpeech?.said.with === ids.translation && inTranslation?.said.with === ids.speech, JSON.stringify(halves.map((half) => half.said)));
  check('each half is at its word', inSpeech && inTranslation && inSpeech.to.at - inSpeech.from.at === 'tribunal'.length && inTranslation.to.at - inTranslation.from.at === 'court'.length, JSON.stringify(halves.map((half) => [half.from, half.to])));
  check('the tie holds on pages that face each other until it is said otherwise', made?.holds === 'facing');
  const takenTie = await until('the tie to be taken', () => ties('taken()'), 4000).catch(() => null);
  check('and the tie is taken, with its bar', takenTie === made?.id && (await app.exists('[data-tie-bar]')), String(takenTie));
  const path = await app.exec(`return [...document.querySelectorAll('[data-tie-bar] [data-step]')].map((e) => e.textContent.trim()).join(' > ')`);
  check('its path says the pages its words stand on', path === 'Pages 2 and 3 > Tie', path);
  const shown = await ties('drawn()');
  check('its words are joined by a line with its mark', shown.length === 1 && shown[0].line && (await app.exists(`[data-tie-mark="${made?.id}"]`)) && (await app.count('[data-tie-word]')) === 2, JSON.stringify(shown));
  await app.screenshot('tied-26a-taken.png');

  // ---- where its words are to stand ----
  await app.click('[data-tie-bar] [data-tie-holds]');
  await app.waitFor('.menu [role^="menuitem"]', 3000);
  await app.screenshot('tied-26a-holds.png');
  // The pages are not made anew where nothing on them comes to stand otherwise.
  check('On the same page is chosen in its bar', await menuItem('On the same page'));
  const same = await until('both halves to say it', async () => {
    const [now] = await tiesNow();
    return now?.holds === 'same' ? now : null;
  }, 6000).catch(async () => (await tiesNow())[0]);
  check('both halves say that they stand on the same page', same?.holds === 'same' && same.halves.every((half) => half.said.pages === 'same'), JSON.stringify(same?.halves.map((half) => half.said)));
  check('the bar says so', (await app.exec(`return document.querySelector('[data-tie-holds]')?.dataset.tieHolds ?? null`)) === 'same');
  await app.press('Escape');
  await until('the tie let go of', async () => !(await ties('taken()')), 4000).catch(() => null);
  check('Escape lets go of the tie that is taken, and the tie stays', !(await app.exists('[data-tie-bar]')) && (await tiesNow()).length === 1);

  // ---- shown while a box of either text is taken ----
  await click(app, await wordAt(app, 'tribunal'));
  await app.exec(`const s = [...document.querySelectorAll('[data-taken-bar] .path button')].find((b) => b.textContent.trim() === 'Box'); if (s) s.click();`);
  const box = await until('the box taken', async () => ((await bar(app))?.is === 'box' ? bar(app) : null), 4000).catch(() => null);
  const ofBox = await until('the tie to be shown', async () => ((await ties('shown()')).length ? ties('shown()') : null), 4000).catch(() => []);
  check('while a box of the speech is taken, its tie is shown', box && ofBox?.[0] === made?.id, `${says(box)} ${JSON.stringify(ofBox)}`);
  await app.screenshot('tied-box-taken.png');

  // ---- listed with what was adjusted on the page, and let go there ----
  await app.exec(`const s = [...document.querySelectorAll('[data-taken-bar] .path button')].find((b) => b.textContent.trim().startsWith('Page')); if (s) s.click();`);
  await until('the page taken', async () => (await bar(app))?.is === 'page', 4000).catch(() => null);
  await app.click('[data-taken-bar] [data-everything-open]');
  await app.waitFor('[data-told-list="page"]', 5000);
  const listed = await until('the tie to be listed', async () => {
    const all = await app.exec(`return [...document.querySelectorAll('[data-told-list] li')].map((li) => ({ id: li.dataset.adjusted, words: li.querySelector('.what').textContent.replace(/\\s+/g, ' ').trim() }))`);
    return all.filter((one) => one.words.startsWith('Tie')).length ? all : null;
  }, 8000).catch(() => []);
  const tieListed = listed.filter((one) => one.words.startsWith('Tie'));
  check('the tie is listed once with what was adjusted on the page, by its two words', tieListed.length === 1 && /tribunal – court/.test(tieListed[0].words) && /same page/.test(tieListed[0].words), JSON.stringify(listed));
  await app.screenshot('tied-listed.png');
  if (tieListed[0]) {
    await app.hover(`[data-adjusted="${tieListed[0].id}"]`);
    const pointed = await until('the tie to be shown', async () => ((await ties('shown()')).length ? ties('shown()') : null), 3000).catch(() => []);
    check('pointed at in the list, it is shown', pointed?.[0] === made?.id, JSON.stringify(pointed));
    await app.screenshot('tied-pointed.png');
    await app.click(`[data-told-let-go="${tieListed[0].id}"]`);
    await until('the tie to be let go', async () => (await tiesNow()).length === 0, 6000).catch(() => null);
    check('its arrow lets it go, both halves', (await tiesNow()).length === 0, JSON.stringify(await tiesNow()));
  }
  // Everything about the page is closed, which hides the bar of what is taken while it is open.
  if (await app.exists('[data-everything-close]')) await app.click('[data-everything-close]');
  await until('everything about it closed', async () => !(await app.exists('[data-everything]')), 4000).catch(() => null);
  await sleep(300);

  // ---- where a page ends ----
  const at = await wordAt(app, 'stranger');
  for (let i = 0; i < 3 && (await bar(app))?.is !== 'line'; i++) await click(app, at);
  const line = await bar(app);
  check('a line of the speech is taken', line?.is === 'line', says(line));
  check('its bar has The page ends here', await app.exists('[data-taken-bar] [data-page-ends][aria-pressed="false"]'));
  await app.click('[data-taken-bar] [data-page-ends]');
  const ends = await until('the page to be said to end', async () => ((await ties('pageEnds()')).length ? ties('pageEnds()') : null), 6000).catch(() => []);
  check('pressed, the line says that the page ends after it, in no surroundings', ends.length === 1 && ends[0].element === ids.speech && ends[0].said.pageEnds === true && !ends[0].asked, JSON.stringify(ends));
  const pressed = await until('the button to be on', () => app.exists('[data-taken-bar] [data-page-ends][aria-pressed="true"]'), 8000).catch(() => false);
  check('and the button is shown as on', pressed);
  await app.screenshot('tied-28-page-ends.png');
  // Listed with what was adjusted on the page: until the engine ends the page there, among what is not in use now.
  await app.exec(`const s = [...document.querySelectorAll('[data-taken-bar] .path button')].find((b) => b.textContent.trim().startsWith('Page')); if (s) s.click();`);
  await until('the page taken', async () => (await bar(app))?.is === 'page', 4000).catch(() => null);
  await app.click('[data-taken-bar] [data-everything-open]');
  await app.waitFor('[data-told-list]', 5000);
  const endsListed = await until('it to be listed', () =>
    app.exec(`return [...document.querySelectorAll('[data-told-list] li')].map((li) => li.querySelector('.what').textContent.replace(/\\s+/g, ' ').trim()).find((words) => words.includes('The page ends here')) ?? null`), 8000).catch(() => null);
  check('it is listed as any adjustment of a line', endsListed?.startsWith('Line'), String(endsListed));
  await app.click('[data-everything-close]');
  await until('everything about it closed', async () => !(await app.exists('[data-everything]')), 4000).catch(() => null);
  await app.press('Escape');
  await until('nothing to be taken', async () => !(await bar(app)), 4000).catch(() => null);
  for (let i = 0; i < 3 && (await bar(app))?.is !== 'line'; i++) await click(app, at);
  await app.click('[data-taken-bar] [data-page-ends]');
  await until('it to be let go', async () => (await ties('pageEnds()')).length === 0, 6000).catch(() => null);
  check('pressed again, it is let go', (await ties('pageEnds()')).length === 0);
  await app.click('[data-taken-bar] [data-page-ends]');
  await until('it to be said again', async () => (await ties('pageEnds()')).length === 1, 6000).catch(() => null);
  await until('the button to be on', () => app.exists('[data-taken-bar] [data-page-ends-let-go]:not([disabled])'), 8000).catch(() => false);
  await app.click('[data-taken-bar] [data-page-ends-let-go]');
  await until('it to be let go', async () => (await ties('pageEnds()')).length === 0, 6000).catch(() => null);
  check('and so does its arrow', (await ties('pageEnds()')).length === 0);

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  checks.push({ name: 'the script ran to its end', ok: false });
  await app.screenshot('tied-failed.png').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
}

const failed = checks.filter((one) => !one.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
