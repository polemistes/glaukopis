// Many small documents, most of them in one folder, as a writer has who
// collects (record 0186): what they cost at the start of the program, in the
// list at the left, in the search through everything and in the
// synchronization, measured, and held to what the record found after the
// mending. It says its numbers.
//
//     node e2e/many-documents.mjs                 everything, of 200 documents
//     node e2e/many-documents.mjs make            only makes the material
//     node e2e/many-documents.mjs start list      only these parts: start, list,
//                                                 search, rounds, send, first
//
// GLAUKOPIS_E2E_DOCUMENTS says how many documents the folder holds, 200 where
// nothing is said: the record measured 5000. GLAUKOPIS_E2E_MATERIAL names a
// folder in which the material is kept from one run to the next, by how many
// it holds: made where it is not there, which takes minutes for thousands,
// and used as it is where it is. Every part works on a copy of it, so that
// what one run measures is what the next does. GLAUKOPIS_E2E_TIMES says how
// many times each thing is measured. GLAUKOPIS_E2E_DELAY says how many
// milliseconds what is said to the server, and what it answers, is on its
// way, each way: a server on the same computer answers at once, which no
// writer's server does. GLAUKOPIS_E2E_NAMED is put into the name of the file
// the numbers are written to, in `e2e/output`.
//
// The material is made through the application itself: each document by the
// page (`src/lib/home/many.ts`: a name, a paragraph or two, one in sixteen
// with elements under it and one in twenty-five with a picture), and the home
// by the first round of its engine against the real server.
//
// The parts:
//   start   the program started to a list that can be used, with the folder
//           folded and with it unfolded
//   list    the folder unfolded and folded, the list scrolled and gone
//           through with the keys, and what the page holds
//   search  the first search, which reads every document, and those after
//   rounds  a round of the synchronization in which nothing changed, and one
//           in which one document did
//   send    the first round of a computer that has every document, and
//           makes a new home of them
//   first   the first round of a computer that has nothing

import { spawn, spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { connect, createServer } from 'node:net';
import { loadavg, tmpdir } from 'node:os';
import { join } from 'node:path';
import { crc32, deflateSync } from 'node:zlib';
import * as Y from 'yjs';
import { App, outputDir, root, sleep, freePort } from './harness.mjs';

const COUNT = Number(process.env.GLAUKOPIS_E2E_DOCUMENTS ?? 200);
const KEPT = process.env.GLAUKOPIS_E2E_MATERIAL ?? null;
// Once where the script is run among all the others, which gives it five minutes; five times for thousands.
const TIMES = Number(process.env.GLAUKOPIS_E2E_TIMES ?? (COUNT >= 1000 ? 5 : 1));
/** How long what is said to the server, and what it answers, is on its way, in milliseconds each way: none on one computer. */
const DELAY = Number(process.env.GLAUKOPIS_E2E_DELAY ?? 0);
const PARTS = ['start', 'list', 'search', 'rounds', 'send', 'first'];
const asked = process.argv.slice(2);
const parts = asked.length ? asked : PARTS;
for (const part of parts)
  if (part !== 'make' && !PARTS.includes(part)) throw new Error(`no part named ${part}`);
/** The documents beside the folder, as a writer has their own. */
const BESIDE = 8;
const PASSWORD = 'sesame';

// ---- what the record holds the application to, with thousands as with hundreds ----

/** How long the window may stand still at the most, in milliseconds, in anything the list does. */
const STILL = 1500;
/** How many rows of the list may be drawn at the most, however many documents the folder holds. */
const ROWS_DRAWN = 150;

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** What was measured, by its name: for the file the numbers are written to. */
const measured = {};

/** What else the machine was doing: how loaded it is, and how much memory is free. */
function beside() {
  const free = /^MemAvailable:\s+(\d+) kB/m.exec(readFileSync('/proc/meminfo', 'utf8'));
  const gb = free ? (Number(free[1]) / 1048576).toFixed(1) : '?';
  return `load ${loadavg()[0].toFixed(1)}, ${gb} GB free`;
}

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor((sorted.length - 1) / 2)] : NaN;
};

/** Says a thing measured several times, each of them and the median, with what the machine was doing. */
function say(name, values, unit = 'ms') {
  const rounded = values.map((v) => Math.round(v));
  measured[name] = { values: rounded, median: median(rounded), unit, beside: beside() };
  console.log(
    `      ${name}: ${rounded.join(', ')} ${unit}${rounded.length > 1 ? ` (median ${median(rounded)})` : ''}   [${beside()}]`,
  );
  return median(rounded);
}

async function until(what, fn, ms = 8000, every = 120) {
  const start = Date.now();
  for (;;) {
    const value = await fn();
    if (value) return value;
    if (Date.now() - start > ms) throw new Error(`timed out waiting for ${what}`);
    await sleep(every);
  }
}

const invoke = (app, command, args = {}) =>
  app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, command, args);

/** Lets a script of the page take as long as the making of thousands takes. */
const patient = (app) => app.cmd('POST', '/timeouts', { script: 3600000 });

// ---- how long the page stands still: a timer that should come every ten milliseconds ----

const PROBE = `
  window.__still = 0;
  window.__last = performance.now();
  clearInterval(window.__probe);
  window.__probe = setInterval(() => {
    const now = performance.now();
    window.__still = Math.max(window.__still, now - window.__last);
    window.__last = now;
  }, 10);`;

const stood = (app) =>
  app.exec(`const s = Math.round(window.__still ?? -1); window.__still = 0; window.__last = performance.now(); return s;`);

/** In the page: does `action`, and gives the milliseconds until the page has drawn what came of it. */
const TIMED = `
  const drawn = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 0))));
  const timed = async (action) => { const t = performance.now(); action(); await drawn(); return performance.now() - t; };
  // Until something is so, looked at once a frame, for five seconds at the most.
  const until = async (so) => { for (let i = 0; i < 300 && !so(); i++) await new Promise((done) => requestAnimationFrame(done)); };
  const pane = () => document.querySelector('[data-projects-pane] .body');
  // Whether a row of the list is drawn in the middle of what the list shows.
  const rowInView = () => { const r = pane().getBoundingClientRect(); return !!document.elementFromPoint(r.left + 40, r.top + r.height / 2)?.closest('[data-row]'); };`;

// ---- the material ----

const VOCABULARY =
  'harbour morning letter winter garden river window answer evening picture market island silence journey paper station mountain kitchen memory question shadow teacher village weather bridge candle distance engine feather glass hammer iron journal kettle ladder mirror needle orchard pencil quarry ribbon saddle timber umbrella valley whistle yard anchor basket cellar dagger ember fountain granite hollow inkwell juniper kernel lantern meadow nettle oyster parchment quill rafter shingle thimble urn velvet wicker yarrow amber birch cobalt dusk elm frost gale heath ivy jade kelp loam moss north oak pine quartz reed slate thorn umber vine wren ash brook clay dune fern glen hill isle knoll lake marsh nook pond ridge shore tarn vale wood'.split(
    ' ',
  );
const SMALL = 'the of and to in a is that it was for on with as at by this from or an but not are'.split(' ');

/** A generator of numbers that gives the same for the same seed, so that the material is the same each time it is made. */
function numbers(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sentence(next, words) {
  const out = [];
  for (let i = 0; i < words; i++) {
    const from = i % 3 === 1 ? SMALL : VOCABULARY;
    out.push(from[Math.floor(next() * from.length)]);
  }
  const said = out.join(' ');
  return `${said[0].toUpperCase()}${said.slice(1)}.`;
}

function paragraph(next, sentences) {
  return Array.from({ length: sentences }, () => sentence(next, 6 + Math.floor(next() * 12))).join(' ');
}

/** The word that only the document of a number holds. */
const marker = (i) => `zq${i}x`;
/** A word a tenth of the documents hold, and one that all of them do. */
const IN_A_TENTH = 'lighthouse';
const IN_ALL = 'collected';

/** The document of a number: a name, a paragraph or two, and now and then elements under it or a picture. */
function documentOf(i, pictures) {
  const next = numbers(i + 1);
  const pick = () => VOCABULARY[Math.floor(next() * VOCABULARY.length)];
  const name = `${pick()[0].toUpperCase()}${pick().slice(1)} ${pick()} ${String(i).padStart(4, '0')}`;
  const paragraphs = [`${paragraph(next, 2 + Math.floor(next() * 3))} It was ${IN_ALL} as ${marker(i)}.`];
  if (next() < 0.5) paragraphs.push(paragraph(next, 1 + Math.floor(next() * 4)));
  if (i % 10 === 3) paragraphs[0] += ` A ${IN_A_TENTH} stood there.`;
  const document = { name, paragraphs };
  if (i % 16 === 5)
    document.parts = Array.from({ length: 2 + Math.floor(next() * 8) }, (_, n) => ({
      name: `${pick()} ${n + 1}`,
      words: paragraph(next, 1 + Math.floor(next() * 3)),
    }));
  if (i % 25 === 7) document.files = [join(pictures, `picture-${i}.png`)];
  return document;
}

/** A small picture, no two alike: stripes of colours that the number gives. */
function png(i) {
  const [width, height] = [96, 72];
  const next = numbers(i * 7919 + 13);
  const colours = Array.from({ length: 6 }, () => [next() * 255, next() * 255, next() * 255]);
  const rows = Buffer.alloc(height * (1 + width * 3));
  for (let y = 0; y < height; y++) {
    const at = y * (1 + width * 3);
    for (let x = 0; x < width; x++) {
      const c = colours[Math.floor(((x + y * (1 + (i % 5))) / (width + height)) * 5.99) % 6];
      rows.set([c[0], c[1], (c[2] + x) % 256], at + 1 + x * 3);
    }
  }
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(8 + data.length + 4);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), 8 + data.length);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', head),
    chunk('IDAT', deflateSync(rows)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---- the server ----

const binary = join(root, 'target', 'debug', 'glaukopis-server');
if (!existsSync(binary)) throw new Error(`No server at ${binary}. Build it first: cargo build -p glaukopis-server`);

/** The server that keeps its data in `data`, listening at `port`, once it answers. */
async function startServer(data, port) {
  const address = `127.0.0.1:${port}`;
  const log = [];
  const child = spawn(binary, ['--listen', address, '--data', data, '--password', PASSWORD], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stderr.on('data', (d) => log.push(String(d)));
  child.stdout.on('data', (d) => log.push(String(d)));
  for (let i = 0; ; i++) {
    try {
      if ((await fetch(`http://${address}/api/info`)).ok) break;
    } catch {
      if (i > 100 || child.exitCode !== null) throw new Error(`the server did not answer at ${address}:\n${log.join('')}`);
      await sleep(100);
    }
  }
  return {
    address,
    log,
    /** Ends it as the system ends a service, and waits until it has. */
    stop: () =>
      new Promise((done) => {
        if (child.exitCode !== null) return done();
        child.once('exit', () => done());
        child.kill('SIGTERM');
      }),
  };
}

/**
 * What stands between a computer and its server in the parts that measure
 * the synchronization: it listens at `port` and passes everything on to the
 * server at `to`, counting what is asked, and keeps each piece `ms`
 * milliseconds on its way, each way, as a server that is far away does.
 */
function between(port, to, ms) {
  const counted = { requests: 0, first: null };
  const open = new Set();
  const pass = (from, into, count) => {
    from.on('data', (piece) => {
      if (count) {
        const requests = piece.toString('latin1').split(' HTTP/1.1\r\n').length - 1;
        if (requests && counted.first === null) counted.first = Date.now();
        counted.requests += requests;
      }
      if (ms) setTimeout(() => into.writable && into.write(piece), ms);
      else into.write(piece);
    });
    from.on('end', () => (ms ? setTimeout(() => into.end(), ms) : into.end()));
    from.on('error', () => into.destroy());
    from.on('close', () => open.delete(from));
    open.add(from);
  };
  const listener = createServer((asking) => {
    const server = connect(to, '127.0.0.1');
    pass(asking, server, true);
    pass(server, asking, false);
  });
  return new Promise((done, failed) => {
    listener.on('error', failed);
    listener.listen(port, '127.0.0.1', () =>
      done({
        counted,
        stop: () => {
          for (const socket of open) socket.destroy();
          return new Promise((closed) => listener.close(() => closed()));
        },
      }),
    );
  });
}

/** When everything was last the same on a computer, where a round has ended so and none is under way. */
async function same(app) {
  const status = await invoke(app, 'sync_status');
  if (status.problem && status.state !== 'working') throw new Error(`the synchronization says: ${status.problem}`);
  return status.state === 'idle' && status.last ? status.last : null;
}

/** Makes the material in `dir`: a data folder of the documents, and a home of them on a server. */
async function make(dir) {
  console.log(`      making ${COUNT} documents in ${dir}`);
  rmSync(dir, { recursive: true, force: true });
  const pictures = join(dir, 'pictures');
  mkdirSync(pictures, { recursive: true });
  const all = Array.from({ length: COUNT }, (_, i) => documentOf(i, pictures));
  for (let i = 0; i < COUNT; i++) if (all[i].files) writeFileSync(all[i].files[0], png(i));
  const own = Array.from({ length: BESIDE }, (_, i) => ({
    name: `A document of one's own ${i + 1}`,
    paragraphs: [paragraph(numbers(900000 + i), 4)],
  }));

  const port = await freePort();
  const server = await startServer(join(dir, 'server'), port);
  let app;
  try {
    mkdirSync(join(dir, 'data'), { recursive: true });
    app = await App.launch({ dataDir: join(dir, 'data'), unfolded: false });
    await patient(app);
    await app.waitUntil(`return !!window.__glaukopisMany`, 15000, 'the hook that makes documents');
    let began = Date.now();
    const ownIds = await app.execAsync(`return await window.__glaukopisMany.make(arguments[0], null)`, own);
    const folder = await app.execAsync(`return await window.__glaukopisMany.folder(arguments[0])`, 'Collected');
    const ids = [];
    for (let at = 0; at < COUNT; at += 50) {
      ids.push(
        ...(await app.execAsync(
          `return await window.__glaukopisMany.make(arguments[0], arguments[1])`,
          all.slice(at, at + 50),
          folder,
        )),
      );
      if ((at + 50) % 1000 === 0) console.log(`      ${at + 50} made after ${Date.now() - began} ms`);
    }
    const made = Date.now() - began;
    console.log(`      ${COUNT} documents made in ${made} ms   [${beside()}]`);

    // The home: made by this computer, whose first round sends every document.
    began = Date.now();
    await invoke(app, 'sync_start', { server: server.address, name: 'The desk', password: PASSWORD });
    await until('the first round of the computer that has the documents', () => same(app), 3600000, 500);
    const sent = Date.now() - began;
    console.log(`      the home made, every document sent in ${sent} ms   [${beside()}]`);
    const quitting = app;
    app = null;
    await quitting.quit(120000);
    await server.stop();
    rmSync(`${join(dir, 'data')}-config`, { recursive: true, force: true });
    writeFileSync(
      join(dir, 'made.json'),
      JSON.stringify({ count: COUNT, port, folder, ids, own: ownIds, made, sent, beside: beside() }, null, 2),
    );
  } finally {
    await app?.close().catch(() => {});
    await server.stop();
  }
}

/**
 * Goes on with a making that was cut short after the documents were made,
 * while the home was being made: the program is started on the data folder
 * again, with the server where it was, and its engine sends what it had not
 * sent. `GLAUKOPIS_E2E_MADE_BEFORE` and `GLAUKOPIS_E2E_SENT_BEFORE` say how
 * long the documents took, and the part of the sending that was done, in
 * milliseconds, where that is known from the run that was cut short.
 */
async function finish(dir) {
  const joined = JSON.parse(readFileSync(join(dir, 'data', 'sync', 'sync.json'), 'utf8'));
  const port = Number(new URL(joined.server).port);
  console.log(`      going on with the home of the documents in ${dir}`);
  const server = await startServer(join(dir, 'server'), port);
  let app;
  try {
    app = await App.launch({ dataDir: join(dir, 'data'), unfolded: false });
    await patient(app);
    const began = Date.now();
    await until('the rest of the documents to be sent', () => same(app), 3600000, 500);
    const sent = Date.now() - began + Number(process.env.GLAUKOPIS_E2E_SENT_BEFORE ?? 0);
    console.log(`      the home made, the rest of the documents sent in ${Date.now() - began} ms   [${beside()}]`);
    const byName = new Map((await invoke(app, 'project_list')).map((p) => [p.name, p.id]));
    const ids = Array.from({ length: COUNT }, (_, i) => byName.get(documentOf(i, '').name));
    const own = Array.from({ length: BESIDE }, (_, i) => byName.get(`A document of one's own ${i + 1}`));
    if ([...ids, ...own].some((id) => !id)) throw new Error('not every document that was to be made is there');
    const folder = (await invoke(app, 'folders_list')).find((f) => f.name === 'Collected').id;
    const quitting = app;
    app = null;
    await quitting.quit(120000);
    await server.stop();
    rmSync(`${join(dir, 'data')}-config`, { recursive: true, force: true });
    const made = Number(process.env.GLAUKOPIS_E2E_MADE_BEFORE ?? 0);
    writeFileSync(
      join(dir, 'made.json'),
      JSON.stringify({ count: COUNT, port, folder, ids, own, made, sent, beside: beside() }, null, 2),
    );
  } finally {
    await app?.close().catch(() => {});
    await server.stop();
  }
}

/** The folders of a run: where the material is, and where a copy of it is worked on. */
const base = KEPT ? join(KEPT, String(COUNT)) : mkdtempSync(join(tmpdir(), 'glaukopis-e2e-many-'));
const material = join(base, 'material');
const work = join(base, 'work');

/** What was made, read from the material; the material is made first where it is not there. */
async function materialMade() {
  const file = join(material, 'made.json');
  if (!existsSync(file)) {
    // A making cut short while the home was made is gone on with; any other is begun anew.
    if (existsSync(join(material, 'data', 'sync', 'sync.json'))) await finish(material);
    else await make(material);
  }
  const made = JSON.parse(readFileSync(file, 'utf8'));
  if (made.count !== COUNT) throw new Error(`the material in ${material} is of ${made.count} documents`);
  return made;
}

/** A copy of the material to work on, with its server running: taken away by `end`. */
async function copy(made) {
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  // With the times of the files as they are: the engine knows a document it
  // has exchanged by when its files were written, to the nanosecond.
  for (const part of ['data', 'server']) {
    const copied = spawnSync('cp', ['-a', join(material, part), join(work, part)], { encoding: 'utf8' });
    if (copied.status !== 0) throw new Error(`the material could not be copied: ${copied.stderr}`);
  }
  // The computers ask at the address the material was made with; the server itself listens beside it.
  const server = await startServer(join(work, 'server'), await freePort());
  const way = await between(made.port, Number(server.address.split(':')[1]), DELAY);
  return {
    data: join(work, 'data'),
    address: `127.0.0.1:${made.port}`,
    /** How many times the server was asked since this was last read. */
    asked: () => {
      const n = way.counted.requests;
      way.counted.requests = 0;
      way.counted.first = null;
      return n;
    },
    /** When the server was first asked since `asked` was last read, in milliseconds since 1970; nothing where it was not. */
    first: () => way.counted.first,
    end: async () => {
      await way.stop();
      await server.stop();
      rmSync(work, { recursive: true, force: true });
    },
  };
}

// ---- the parts ----

/** When a process began, in milliseconds since 1970, as the system has it. */
function began(pid) {
  const stat = readFileSync(`/proc/${pid}/stat`, 'utf8');
  const ticks = Number(stat.slice(stat.lastIndexOf(')') + 2).split(' ')[19]);
  const up = Number(readFileSync('/proc/uptime', 'utf8').split(' ')[0]);
  return Date.now() - up * 1000 + ticks * 10;
}

const rowsDrawn = (app) => app.exec(`return document.querySelectorAll('[data-projects-pane] [data-row]').length`);

/** Starts the program on a data folder, and gives it with how long it took from its start until the list could be used. */
async function started(data) {
  const app = await App.launch({ dataDir: data, unfolded: false });
  const waited = Date.now();
  while (!(await rowsDrawn(app))) {
    if (Date.now() - waited > 120000) {
      await app.close().catch(() => {});
      throw new Error('the list was not drawn within two minutes of the start');
    }
  }
  const usable = Date.now();
  const pid = app.appPids()[0];
  await patient(app);
  return { app, ms: usable - began(pid) };
}

/** The memory the page holds, in megabytes: of the process of the web view that draws it. */
function pageMemory(app) {
  const page = app.memory().filter((p) => p.name.startsWith('WebKitWebProces'));
  return Math.round(page.reduce((sum, p) => sum + p.anonymous, 0) / 1024);
}

/** Clicks the row of the folder, and gives the milliseconds until what came of it is drawn. */
const pressFolder = (app, folder) =>
  app.execAsync(
    `${TIMED}
     // The folder stands at the top of the list, where its row is drawn.
     const row = () => document.querySelector('[data-projects-pane] [data-folder="' + arguments[0] + '"]');
     if (!row()) pane().scrollTop = 0;
     await until(() => !!row());
     const folder = row();
     return await timed(() => folder.click());`,
    folder,
  );

async function partStart(made) {
  console.log('\n   the start of the program');
  for (const unfolded of [false, true]) {
    const run = await copy(made);
    try {
      // As the writer left it: the folder folded, or unfolded.
      let { app } = await started(run.data);
      await invoke(app, 'folder_set_open', { id: made.folder, open: unfolded });
      await app.quit(60000);
      const times = [];
      let drawn = 0;
      let listed = [];
      for (let i = 0; i < TIMES; i++) {
        const start = await started(run.data);
        app = start.app;
        times.push(start.ms);
        drawn = await rowsDrawn(app);
        if (i === 0)
          listed = await app.execAsync(
            `const times = [];
             for (let i = 0; i < 5; i++) { const t = performance.now(); await window.__TAURI_INTERNALS__.invoke('project_list'); times.push(performance.now() - t); }
             return times;`,
          );
        await app.quit(60000);
        app = null;
      }
      const ms = say(`started, to a list that can be used, the folder ${unfolded ? 'unfolded' : 'folded'}`, times);
      if (!unfolded) say('the documents listed by the core, as the list asks for them', listed);
      else {
        console.log(`      ${drawn} rows of the list are drawn`);
        check('the list draws only the rows in view', drawn <= ROWS_DRAWN, `${drawn} rows`);
      }
      check(`the program starts to a list that can be used, the folder ${unfolded ? 'unfolded' : 'folded'}`, ms < 6000, `${ms} ms`);
    } finally {
      await run.end();
    }
  }
}

async function partList(made) {
  console.log('\n   the list at the left');
  const run = await copy(made);
  let app;
  try {
    ({ app } = await started(run.data));
    await app.installErrorHook();
    await sleep(1500);
    const folded = pageMemory(app);
    await app.exec(PROBE);
    const unfold = [];
    const fold = [];
    for (let i = 0; i < TIMES; i++) {
      unfold.push(await pressFolder(app, made.folder));
      await sleep(300);
      if (i < TIMES - 1) {
        fold.push(await pressFolder(app, made.folder));
        await sleep(300);
      }
    }
    say('the folder unfolded', unfold);
    const still = await stood(app);
    const drawn = await rowsDrawn(app);
    const nodes = await app.exec(`return document.querySelectorAll('[data-projects-pane] *').length`);
    console.log(`      unfolded, ${drawn} rows are drawn, of ${nodes} nodes; the window stood still for ${still} ms at the most`);
    check('the list draws only the rows in view', drawn <= ROWS_DRAWN, `${drawn} rows`);
    check('the window does not stand still while the folder is unfolded and folded', still < STILL, `${still} ms`);
    await sleep(1500);
    const unfolded = pageMemory(app);
    measured['the memory of the page'] = { folded, unfolded, unit: 'MB' };
    console.log(`      the page holds ${folded} MB with the folder folded and ${unfolded} MB with it unfolded`);
    await app.screenshot(`many-documents-${COUNT}-1-unfolded`);

    // Scrolled from the top to the foot, in sixty steps, each drawn before the next.
    const scrolls = [];
    let worst = 0;
    for (let i = 0; i < Math.min(TIMES, 3); i++) {
      const scrolled = await app.execAsync(
        `${TIMED}
         const el = document.querySelector('[data-projects-pane] .body');
         const most = el.scrollHeight - el.clientHeight;
         let worst = 0;
         const t = performance.now();
         for (let i = 1; i <= 60; i++) {
           const step = performance.now();
           el.scrollTop = (most * i) / 60;
           // Drawn when a frame has come and a row stands in the middle of the view.
           await drawn();
           await until(rowInView);
           worst = Math.max(worst, performance.now() - step);
         }
         const total = performance.now() - t;
         const last = Array.from(document.querySelectorAll('[data-projects-pane] [data-row-kind="project"]')).pop()?.textContent.trim() ?? '';
         el.scrollTop = 0;
         await drawn();
         return { total, worst, most, last };`,
      );
      scrolls.push(scrolled.total);
      worst = Math.max(worst, scrolled.worst);
      if (i === 0) console.log(`      scrolled through ${Math.round(scrolled.most)} px; at the foot stands "${scrolled.last}"`);
    }
    say('the list scrolled from the top to the foot, in sixty steps', scrolls);
    say('the slowest of those steps', [worst]);
    check('a step of the scroll is drawn at once', worst < 400, `${Math.round(worst)} ms`);

    // Gone through with the keys: two hundred times the arrow down, from the folder's row.
    const keys = [];
    let went = null;
    for (let i = 0; i < Math.min(TIMES, 3); i++) {
      went = await app.execAsync(
        `${TIMED}
         // From the top, where the folder's row is drawn.
         pane().scrollTop = 0;
         const row = () => document.querySelector('[data-projects-pane] [data-folder="' + arguments[0] + '"]');
         await until(() => !!row());
         const folder = row();
         folder.focus();
         await new Promise((done) => setTimeout(done, 50));
         const t = performance.now();
         for (let i = 0; i < 200; i++) {
           document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', code: 'ArrowDown', bubbles: true, cancelable: true }));
           await new Promise((done) => setTimeout(done, 0));
         }
         const each = (performance.now() - t) / 200;
         const at = document.activeElement;
         const rows = Array.from(document.querySelectorAll('[data-projects-pane] [data-row]'));
         const view = document.querySelector('[data-projects-pane] .body').getBoundingClientRect();
         const own = at.getBoundingClientRect();
         return { each, row: at.dataset?.row ?? null, among: rows.indexOf(at), inView: own.top >= view.top - 1 && own.bottom <= view.bottom + 1 };`,
        made.folder,
      );
      keys.push(went.each);
    }
    say('one press of the arrow down, of two hundred', keys);
    // The documents of the folder stand by name, as people sort.
    const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });
    const byName = made.ids
      .map((id, i) => ({ id, name: documentOf(i, '').name }))
      .sort((a, b) => collator.compare(a.name, b.name));
    const expected = byName[Math.min(200, byName.length) - 1].id;
    check(
      'two hundred presses of the arrow down go two hundred documents down, to a row in view',
      (went.row === `p:${expected}` || COUNT < 200) && went.inView,
      `${went.row}, in view: ${went.inView}`,
    );
    check('a press of a key is answered at once', median(keys) < 100, `${Math.round(median(keys))} ms`);
    await app.screenshot(`many-documents-${COUNT}-2-keys`);

    // Whenever a document is saved, here or in another window, the list is read again in every window.
    // Seen at the foot of the list, where the documents beside the folder stand.
    await app.execAsync(`${TIMED} pane().scrollTop = pane().scrollHeight; await drawn(); await until(rowInView); return null;`);
    const again = [];
    for (let i = 0; i < Math.min(TIMES, 3); i++) {
      await stood(app);
      await invoke(app, 'project_rename', { id: made.own[0], name: `A document of one's own, named anew ${i + 1}` });
      await app.waitForText('[data-projects-pane] [data-row-kind="project"] .name', `named anew ${i + 1}`, 20000);
      await sleep(400);
      again.push(await stood(app));
    }
    say('the window stood still, at the most, while the list was read again after a document was saved', again);
    check('the window does not stand still while the list is read again', median(again) < 400, `${median(again)} ms`);
    fold.push(await pressFolder(app, made.folder));
    say('the folder folded', fold);
    const errors = await app.pageErrors();
    check('nothing went wrong in the page', errors.length === 0, errors.slice(0, 3).join(' | '));
  } finally {
    await app?.close().catch(() => {});
    await run.end();
  }
}

/** Searches for words through everything, and gives how long it took and what was said of it. */
async function search(app, words) {
  await app.exec(
    `const field = document.querySelector('[data-projects-pane] [data-list-field="texts"]');
     field.focus(); field.select(); return null;`,
  );
  await app.keys(words);
  await app.exec(PROBE);
  const start = Date.now();
  await app.press('Enter');
  await until(`the search for ${words}`, () => app.exists('[data-found-list][data-found-done]'), 3600000, 40);
  const ms = Date.now() - start;
  const still = await stood(app);
  const said = (await app.text('[data-found-list] .said')).replace(/\s+/g, ' ').trim();
  return { ms, still, said };
}

async function partSearch(made) {
  console.log('\n   the search through everything');
  const run = await copy(made);
  let app;
  try {
    const first = [];
    const again = [];
    let memory = null;
    for (let i = 0; i < Math.min(TIMES, 3); i++) {
      ({ app } = await started(run.data));
      await sleep(1500);
      const before = pageMemory(app);
      // The first search reads every document: there is nothing kept of them from one run to the next.
      const one = await search(app, marker(Math.floor(COUNT / 2)));
      first.push(one.ms);
      if (i === 0) {
        console.log(`      the first search said "${one.said}"; the window stood still for ${one.still} ms at the most`);
        check('the first search finds the one document that holds the word', /^One found/.test(one.said), one.said);
        check('the window does not stand still while every document is read', one.still < STILL, `${one.still} ms`);
        const other = await search(app, marker(COUNT - 1));
        again.push(other.ms);
        again.push((await search(app, marker(1))).ms);
        again.push((await search(app, marker(Math.floor(COUNT / 3)))).ms);
        memory = { before, after: pageMemory(app) };
        const tenth = await search(app, IN_A_TENTH);
        say(`a word that a tenth of the documents hold, searched for (${tenth.said})`, [tenth.ms]);
        check('the window does not stand still while what a tenth hold is shown', tenth.still < STILL, `${tenth.still} ms`);
        const all = await search(app, IN_ALL);
        say(`a word that every document holds, searched for (${all.said})`, [all.ms]);
        say('the window stood still, at the most, while what every document holds was shown', [all.still]);
        check('the window does not stand still for long while what every document holds is shown', all.still < 2 * STILL, `${all.still} ms`);
        await app.screenshot(`many-documents-${COUNT}-3-found`);
      }
      await app.quit(60000);
      app = null;
    }
    say('the first search, which reads every document', first);
    say('a search after it, the documents read already', again);
    measured['the memory of the page, searching'] = { ...memory, unit: 'MB' };
    console.log(`      the page held ${memory.before} MB before the first search and ${memory.after} MB with every document read`);
    check('a search of documents read already is answered in a moment', median(again) < 3000, `${Math.round(median(again))} ms`);
  } finally {
    await app?.close().catch(() => {});
    await run.end();
  }
}

/** Has the page keep what the engine tells of itself, with when: `window.__told`. */
const LISTEN = `
  window.__told = [];
  const handler = window.__TAURI_INTERNALS__.transformCallback((event) => {
    window.__told.push({ at: performance.now(), when: performance.timeOrigin + performance.now(), state: event.payload.state });
  });
  await window.__TAURI_INTERNALS__.invoke('plugin:event|listen', { event: 'sync', target: { kind: 'Any' }, handler });
  return null;`;

/** Asks for a round at once, and gives how long it took: from the engine saying it works until it says it rests. */
async function round(app) {
  await app.exec(`window.__told = []; return null;`);
  await invoke(app, 'sync_now');
  const told = await until(
    'the round',
    () =>
      app.exec(
        `const told = window.__told;
         const from = told.findIndex((t) => t.state === 'working');
         const to = told.findIndex((t, i) => i > from && t.state !== 'working');
         return from >= 0 && to > from ? { ms: told[to].at - told[from].at, state: told[to].state } : null;`,
      ),
    3600000,
    25,
  );
  if (told.state !== 'idle') throw new Error(`the round ended ${told.state}`);
  return told.ms;
}

/**
 * Tells the engine that something was written, where nothing was: what the
 * application does after every change, with a change that holds nothing.
 */
const touch = (app, id) =>
  app.execAsync(
    `const head = new TextEncoder().encode(JSON.stringify({ id: arguments[0], here: false, time: null }));
     const body = new Uint8Array(4 + head.length);
     new DataView(body.buffer).setUint32(0, head.length, true);
     body.set(head, 4);
     return await window.__TAURI_INTERNALS__.invoke('project_append', body);`,
    id,
  );

/**
 * A round as the engine makes one by itself, a moment after something was
 * written (`write`) or every half minute: how long it took, from its first
 * question to the server until it says it rests, and how many times it
 * asked. A round asked for at once (`round`) looks at the files of the
 * library as well, which one made by itself does not.
 */
async function roundAfter(app, run, write) {
  await app.exec(`window.__told = []; return null;`);
  run.asked();
  await write();
  const rests = await until(
    'the round after something was written',
    () => app.exec(`const told = window.__told.find((t) => t.state === 'idle'); return told ? told.when : null;`),
    60000,
    50,
  );
  const first = run.first();
  if (first === null) throw new Error('the round asked the server nothing');
  return { ms: rests - first, asked: run.asked() };
}

/** Writes words into the text of a document that is not open, as a window that had it open would. */
async function writeInto(app, id, words) {
  const loaded = await app.projectLoad(id);
  const doc = new Y.Doc();
  const bytes = (b64) => Uint8Array.from(Buffer.from(b64, 'base64'));
  if (loaded.state) Y.applyUpdate(doc, bytes(loaded.state));
  for (const update of loaded.updates) Y.applyUpdate(doc, bytes(update));
  const before = Y.encodeStateVector(doc);
  const body = doc.getMap('nodes').get('project').get('body');
  const paragraph = body.toArray().find((part) => part instanceof Y.XmlElement && part.nodeName === 'paragraph');
  paragraph.toArray()[0].insert(0, words);
  await app.projectAppend(id, Buffer.from(Y.encodeStateAsUpdate(doc, before)).toString('base64'));
}

async function partRounds(made) {
  console.log('\n   a round of the synchronization');
  const run = await copy(made);
  let app;
  try {
    ({ app } = await started(run.data));
    await app.execAsync(LISTEN);
    const made0 = made.ids[0];
    // The round the engine makes as it starts is let end.
    await until('the round of the start', () => same(app), 600000, 250);
    await sleep(500);
    const nothing = [];
    let questions = 0;
    for (let i = 0; i < TIMES; i++) {
      // More than a second after the round before, whose end is then told by another time.
      await sleep(1100);
      const round = await roundAfter(app, run, () => touch(app, made0));
      nothing.push(round.ms);
      questions = round.asked;
    }
    const quiet = say('a round in which nothing changed', nothing);
    console.log(`      in which the server was asked ${questions} times`);
    const one = [];
    for (let i = 0; i < TIMES; i++) {
      await sleep(1100);
      const id = made.ids[Math.floor((COUNT * (i + 1)) / (TIMES + 1))];
      const round = await roundAfter(app, run, () => writeInto(app, id, `Written on the desk, ${i + 1}. `));
      one.push(round.ms);
      questions = round.asked;
    }
    const changed = say('a round in which one document changed', one);
    console.log(`      in which the server was asked ${questions} times`);
    const now = [];
    for (let i = 0; i < TIMES; i++) now.push(await round(app));
    say('a round asked for at once, which looks at the files of the library too', now);
    check('a round in which nothing changed takes a moment', quiet < 1500, `${quiet} ms`);
    check('a round in which one document changed takes a moment', changed < 2000, `${changed} ms`);
    await app.quit(60000);
    app = null;
  } finally {
    await app?.close().catch(() => {});
    await run.end();
  }
}

async function partSend(made) {
  console.log('\n   the first round of a computer that has every document');
  const run = await copy(made);
  // A computer that is in no home yet, and a server that keeps none.
  rmSync(join(run.data, 'sync'), { recursive: true, force: true });
  const server = await startServer(join(work, 'new-server'), await freePort());
  let app;
  try {
    ({ app } = await started(run.data));
    await app.exec(PROBE);
    const start = Date.now();
    await invoke(app, 'sync_start', { server: server.address, name: 'The desk', password: PASSWORD });
    await until('every document to be sent', () => same(app), 3600000, 250);
    const ms = Date.now() - start;
    const still = await stood(app);
    say('the first round of a computer that has every document, which makes a new home of them', [ms]);
    check('its window does not stand still while they are sent', still < STILL, `${still} ms`);
    await app.quit(60000);
    app = null;
    // The server writes what it keeps as it puts a document away, and all of it as it ends.
    await server.stop();
    const sent = existsSync(join(work, 'new-server', 'homes'))
      ? readdirSync(join(work, 'new-server', 'homes')).flatMap((home) => {
          const of = join(work, 'new-server', 'homes', home, 'docs', 'project');
          return existsSync(of) ? readdirSync(of) : [];
        }).length
      : 0;
    check('the home keeps every document', sent === COUNT + BESIDE, `${sent} of ${COUNT + BESIDE}`);
  } finally {
    await app?.close().catch(() => {});
    await server.stop();
    await run.end();
  }
}

async function partFirst(made) {
  console.log('\n   the first round of a computer that has nothing');
  const run = await copy(made);
  let desk;
  let laptop;
  const laptopData = join(work, 'laptop');
  try {
    ({ app: desk } = await started(run.data));
    await until('the round of the start', () => same(desk), 600000, 250);
    const times = [];
    for (let i = 0; i < Math.min(TIMES, 2); i++) {
      rmSync(laptopData, { recursive: true, force: true });
      rmSync(`${laptopData}-config`, { recursive: true, force: true });
      const { code } = await invoke(desk, 'sync_code');
      mkdirSync(laptopData, { recursive: true });
      laptop = await App.launch({ dataDir: laptopData, unfolded: false });
      await patient(laptop);
      await laptop.installErrorHook();
      const before = pageMemory(laptop);
      await laptop.exec(PROBE);
      const start = Date.now();
      await invoke(laptop, 'sync_join', { server: run.address, code, name: 'The laptop' });
      run.asked();
      await until('every document to be fetched', () => same(laptop), 3600000, 250);
      const ms = Date.now() - start;
      const requests = run.asked();
      times.push(ms);
      const still = await stood(laptop);
      // What the round told the window of is let come to it.
      await sleep(2000);
      const has = (await invoke(laptop, 'project_list')).length;
      const later = await stood(laptop);
      if (i === 0) {
        console.log(
          `      the computer that had nothing has ${has} documents after ${ms} ms and ${requests} requests; its window stood still for ${still} ms at the most while they came, and ${later} ms after; its page holds ${pageMemory(laptop)} MB (${before} MB before)`,
        );
        check('the computer that had nothing has every document', has === COUNT + BESIDE, `${has} of ${COUNT + BESIDE}`);
        check('its window does not stand still while they come', Math.max(still, later) < STILL, `${Math.max(still, later)} ms`);
        // In the list, in their folder.
        await laptop.waitFor(`[data-projects-pane] [data-folder="${made.folder}"]`, 20000);
        await pressFolder(laptop, made.folder);
        await sleep(500);
        check('and shows them in their folder', (await laptop.count('[data-projects-pane] [data-row-kind="project"]')) > BESIDE);
        await laptop.screenshot(`many-documents-${COUNT}-4-fetched`);
        const errors = await laptop.pageErrors();
        check('nothing went wrong in its page', errors.length === 0, errors.slice(0, 3).join(' | '));
      }
      // It leaves the home again, so that the home is as it was.
      await invoke(laptop, 'sync_stop');
      await laptop.quit(60000);
      laptop = null;
    }
    say('the first round of a computer that has nothing, every document fetched', times);
    await desk.quit(60000);
    desk = null;
  } finally {
    await laptop?.close().catch(() => {});
    await desk?.close().catch(() => {});
    rmSync(laptopData, { recursive: true, force: true });
    rmSync(`${laptopData}-config`, { recursive: true, force: true });
    await run.end();
  }
}

try {
  console.log(
    `   ${COUNT} documents in one folder, each thing measured ${TIMES} times${DELAY ? `, the server ${DELAY} ms away each way` : ''}   [${beside()}]`,
  );
  const made = await materialMade();
  console.log(
    `      the material: ${COUNT} documents made in ${made.made} ms, and sent to a new home in ${made.sent} ms   [${made.beside}]`,
  );
  measured['the documents made'] = { values: [made.made], unit: 'ms', beside: made.beside };
  measured['every document sent to a new home'] = { values: [made.sent], unit: 'ms', beside: made.beside };
  if (parts.includes('start')) await partStart(made);
  if (parts.includes('list')) await partList(made);
  if (parts.includes('search')) await partSearch(made);
  if (parts.includes('rounds')) await partRounds(made);
  if (parts.includes('send')) await partSend(made);
  if (parts.includes('first')) await partFirst(made);
  mkdirSync(outputDir, { recursive: true });
  const named = [COUNT, ...asked, ...(DELAY ? [`${DELAY}ms`] : []), ...(process.env.GLAUKOPIS_E2E_NAMED ? [process.env.GLAUKOPIS_E2E_NAMED] : [])];
  const file = join(outputDir, `many-documents-${named.join('-')}.json`);
  writeFileSync(file, JSON.stringify({ documents: COUNT, times: TIMES, delay: DELAY, measured }, null, 2));
  console.log(`\n      the numbers are in ${file}`);
} finally {
  // Material that is not kept goes with the run.
  if (!KEPT) rmSync(base, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(failed.length ? `\n${failed.length} of ${checks.length} failed` : `\nall ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
