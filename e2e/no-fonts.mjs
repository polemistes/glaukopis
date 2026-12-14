// A computer with no font installed (typesetting anew, step 16): a document
// with Greek, Cyrillic, code, a table and a formula has the same pages, dot by
// dot, as where fonts are installed, since the fonts come with Glaukopis; the
// window is read; and nothing is said of fonts. `FONTCONFIG_FILE` names the
// fonts of a system to the web view and to the core alike.
//
//     node e2e/no-fonts.mjs
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';
import { broughtIn, drawn, stamps, until } from './on-pages.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-no-fonts-'));
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-desk-'));
mkdirSync(join(desk, 'fonts'));
const none = join(desk, 'fonts.conf');
writeFileSync(
  none,
  `<?xml version="1.0"?>\n<!DOCTYPE fontconfig SYSTEM "urn:fontconfig:fonts.dtd">\n<fontconfig><dir>${join(desk, 'fonts')}</dir><cachedir>${join(desk, 'cache')}</cachedir></fontconfig>\n`,
);

const prose =
  'The owl of Athena looked out over a sleeping city, and nothing that stirred beneath its battlements escaped those extraordinary, *luminous* eyes; for wisdom, as **philosophers** never tired of repeating, begins to fly only when day is already ending. ';
const chapter = (n) =>
  `# Chapter ${n}\n\n${prose.repeat(5)}\n\nμῆνιν ἄειδε θεὰ Πηληϊάδεω Ἀχιλῆος οὐλομένην, ἣ μυρί᾽ Ἀχαιοῖς ἄλγε᾽ ἔθηκε. Все счастливые семьи похожи друг на друга.^[${prose}]\n\n` +
  '```\nif owl.sees(night):\n    owl.fly()\n```\n\n' +
  `| Bird | Sees |\n| --- | --- |\n| Owl | by night |\n| Hawk | by day |\n\n$$\\sum_{i=1}^n i = \\frac{n(n+1)}{2}$$\n\n${prose.repeat(6)}\n\n`;
writeFileSync(join(desk, 'owls.md'), `---\ntitle: On Owls\n---\n\n${[1, 2, 3, 4].map(chapter).join('')}`);

const troubles = (app) =>
  app.exec(`return document.querySelector('[data-pages-trouble]')?.getAttribute('aria-label') ?? null`);

let app = await App.launch({ width: 1440, height: 900, dataDir, keepData: true });
try {
  await app.installErrorHook();
  await broughtIn(app, 'On Owls', join(desk, 'owls.md'));
  await app.view('pages');
  await drawn(app);
  await sleep(1500);
  const here = await stamps(app);
  await app.screenshot('no-fonts-with');
  check('the pages are made', here.split(',').length > 4, `${here.split(',').length} pages`);
  check('nothing is said of fonts', !(await troubles(app)), await troubles(app));
  await app.close();

  app = await App.launch({
    width: 1440,
    height: 900,
    dataDir,
    keepData: true,
    env: { FONTCONFIG_FILE: none },
  });
  await app.installErrorHook();
  await until('the pages again', () => app.exec(`return !!document.querySelector('.pages-view')`), 30000);
  await drawn(app);
  await sleep(1500);
  const there = await stamps(app);
  await app.screenshot('no-fonts-without');
  check('they are the same where no font is installed', there === here);
  check('nothing is said of fonts there either', !(await troubles(app)), await troubles(app));
  // Those that can be chosen are those of Glaukopis alone.
  const fonts = await app.execAsync(`return await window.__TAURI_INTERNALS__.invoke('fonts_list')`);
  check(
    'there are no other fonts than those of Glaukopis',
    fonts.length >= 14 && fonts.every((of) => of.whose === 'glaukopis'),
    fonts.map((of) => of.name).join(', '),
  );
  const words = await app.exec(
    `const c = document.createElement('canvas').getContext('2d');
     const of = getComputedStyle(document.querySelector('.project')).fontFamily;
     c.font = '16px ' + of;
     return { of, wide: c.measureText('Owl').width, more: c.measureText('iii').width };`,
  );
  check('the window has its own letters', words.wide > 20 && words.more < words.wide, JSON.stringify(words));
  const errors = await app.pageErrors();
  check('nothing failed in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  check('no crash', false, error.stack);
  await app.screenshot('no-fonts-failure').catch(() => {});
} finally {
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(desk, { recursive: true, force: true });
}
const failed = checks.filter((c) => !c.ok);
console.log(failed.length ? `${failed.length} of ${checks.length} failed` : `all ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
