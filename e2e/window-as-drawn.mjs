// What the log of a run says of the size and the scale a window is drawn at
// (record 0052, the addendum of 2026-12-09): the page says what it has of
// the window as it is shown, a second and five seconds after, and so does
// the shell of what GTK has of it; here, where nothing is amiss, the two
// agree. A window given another size is said again when its size has
// settled. And a page scrolled as a whole, which pushes the list and the
// row at the top out of the window, is said at once, as a warning.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

async function until(what, fn, ms = 8000) {
  const start = Date.now();
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(250);
  }
}

const app = await App.launch({ width: 1280, height: 860 });
try {
  await app.installErrorHook();
  /** The lines of the log of this run. */
  const log = () => {
    const dir = join(app.dataDir, 'logs');
    if (!existsSync(dir)) return [];
    return readdirSync(dir)
      .filter((name) => name.endsWith('.log'))
      .flatMap((name) => readFileSync(join(dir, name), 'utf8').split('\n'));
  };
  const ofPage = (when) => log().filter((line) => line.includes(`the window as the page has it (${when})`));
  const ofGtk = (after) => log().filter((line) => line.includes('the window as GTK has it') && line.includes(` after=${after} `));

  await until('the line of five seconds after', () => ofPage('five seconds after').length > 0, 15000);
  check('the page says what it has of the window as it is shown', ofPage('shown').length === 1, ofPage('shown')[0]);
  check('and a second after, and five', ofPage('a second after').length === 1 && ofPage('five seconds after').length === 1);
  await until('what GTK has, five seconds after', () => ofGtk(5).length > 0, 5000);
  check('the shell says what GTK has of it at the same three times', [0, 1, 5].every((after) => ofGtk(after).length === 1), ofGtk(5)[0]);

  const page = /page (\d+)x(\d+), ratio ([\d.]+), zoom ([\d.]+); window (\d+)x(\d+) inside, (\d+)x(\d+) outside, scale ([\d.]+); view (\w+), list (\w+)/.exec(ofPage('five seconds after')[0]);
  const gtk = /width=(\d+) height=(\d+) scale=(\d+) maximized=(\w+) page_width=(\d+) page_height=(\d+) page_scale=(\d+) zoom=([\d.]+) screen="([^"]*)" screen_scale=(\S+)/.exec(ofGtk(5)[0]);
  check('each line says every number', !!page && !!gtk, `${ofPage('five seconds after')[0]} | ${ofGtk(5)[0]}`);
  if (page && gtk) {
    check('the page is as large as GTK gives it', page[1] === gtk[5] && page[2] === gtk[6], `page ${page[1]}x${page[2]}, GTK ${gtk[5]}x${gtk[6]}`);
    check('and drawn at the scale GTK draws it at', Number(page[3]) === Number(gtk[7]) && Number(page[9]) === Number(gtk[3]), `ratio ${page[3]}, window ${page[9]}; GTK ${gtk[7]} and ${gtk[3]}`);
    check('the window says the size GTK has', page[5] === String(gtk[1] * gtk[3]) && page[6] === String(gtk[2] * gtk[3]), `${page[5]}x${page[6]} and ${gtk[1]}x${gtk[2]}`);
    check('the screen it is on is said, with its scale', /^\d+x\d+ at -?\d+,-?\d+$/.test(gtk[9]) && /^\d+$/.test(gtk[10]), `${gtk[9]} ${gtk[10]}`);
    check('the view and the list are said', page[10] === 'home' && page[11] === 'shown', `${page[10]}, ${page[11]}`);
  }
  check('nothing is said to be scrolled', !log().some((line) => line.includes('SCROLLED')));

  // ---- another size ----
  // The harness gave the window its size as it started, which was said too.
  const said = ofPage('resized').length;
  await app.raw('POST', `/session/${app.session}/window/rect`, { x: 0, y: 0, width: 1000, height: 700 });
  const resized = await until('the line of the new size', () => ofPage('resized')[said], 8000);
  const now = /page (\d+)x(\d+)/.exec(resized);
  const inner = await app.exec(`return [window.innerWidth, window.innerHeight]`);
  check('a window given another size says so when the size has settled', now && Number(now[1]) === inner[0] && Number(now[2]) === inner[1] && now[1] !== page?.[1], resized);

  // ---- the page scrolled as a whole ----
  const scrolled = await app.exec(
    `const tall = document.createElement('div');
     tall.id = 'tall-for-the-script';
     tall.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:5000px';
     document.body.append(tall);
     window.scrollTo(0, 40);
     return window.scrollY;`,
  );
  check('the page can be scrolled as a whole by what is scrolled into view', scrolled === 40, String(scrolled));
  const warned = await until('the warning', () => log().find((line) => line.includes('(the page was scrolled)')), 8000);
  check('a page scrolled as a whole is said at once, as a warning', / WARN /.test(warned) && warned.endsWith('SCROLLED: window 0,40'), warned);
  await app.screenshot('window-as-drawn-scrolled');
  await app.exec(`window.scrollTo(0, 0); document.getElementById('tall-for-the-script').remove(); return null;`);
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
