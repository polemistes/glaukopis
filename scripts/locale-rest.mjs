// What is left to translate of a language: what it lacks, and what was
// translated before its English was changed, which the history of the files
// tells. It is taken out into a folder, in parts that can be translated one at
// a time, and what is translated is put back where the English has it, so
// that nobody has to write whole files anew. See locales/TRANSLATING.md.
//
//   node scripts/locale-rest.mjs take fr <folder>   writes <folder>/fr/*.ftl
//   node scripts/locale-rest.mjs put fr <folder>    puts in <folder>/fr/done/*.ftl
//   node scripts/locale-rest.mjs count [fr …]       how much is left, a line each
//
// A part that is taken out has the English, with its comments. What is
// translated already and is to be done again has two comments more, that
// begin with #~: what the English was, and what the translation is.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from '@fluent/syntax';

const top = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = join(top, 'locales');
/** The most messages in one part. */
const MOST = 160;

const git = (args, input) =>
  execFileSync('git', args, { cwd: top, input, maxBuffer: 1 << 30, encoding: 'utf8' });

/** The files of a language; none of what is no folder, as the glossary for all. */
const filesOf = (tag) => {
  const dir = join(root, tag);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.ftl')).sort();
};

/** The messages of a file as they are written, by name, without their comments. Read by its lines, since the history has thousands of files. */
function written(text) {
  const out = new Map();
  let name = null;
  let lines = [];
  const end = () => {
    if (name) out.set(name, lines.join('\n').trimEnd());
    name = null;
  };
  for (const line of text.split('\n')) {
    const begins = /^(-?[a-zA-Z][\w-]*) *=/.exec(line);
    if (begins) {
      end();
      name = begins[1];
      lines = [line];
    } else if (name && (/^[ \t}]/.test(line) || !line)) lines.push(line);
    else end();
  }
  end();
  return out;
}

/** What a message says, however its lines are broken. */
const said = (text) => text.replace(/\s+/g, ' ').trim();

/** For each language asked for, the English that each of its messages was translated from. */
function translatedFrom(tags) {
  const paths = ['en', ...tags].map((tag) => `locales/${tag}`);
  const log = git(['log', '--reverse', '--topo-order', '--format=%x00%H', '--name-only', '--diff-filter=AMR', '--', ...paths]);
  const wanted = [];
  for (const commit of log.split('\0').slice(1)) {
    const [hash, ...files] = commit.split('\n').filter(Boolean);
    const ftl = files.filter((f) => f.endsWith('.ftl'));
    // The English first, so that what was translated with it is held to it.
    ftl.sort((a, b) => Number(b.startsWith('locales/en/')) - Number(a.startsWith('locales/en/')));
    for (const file of ftl) wanted.push([hash, file]);
  }
  const raw = execFileSync('git', ['cat-file', '--batch'], {
    cwd: top,
    input: wanted.map(([hash, file]) => `${hash}:${file}\n`).join(''),
    maxBuffer: 1 << 30,
  });
  const english = new Map();
  const from = new Map(tags.map((tag) => [tag, new Map()]));
  const own = new Map(tags.map((tag) => [tag, new Map()]));
  let at = 0;
  for (const [, file] of wanted) {
    const line = raw.indexOf(10, at);
    const size = Number(raw.toString('utf8', at, line).split(' ')[2]);
    if (!Number.isFinite(size)) {
      at = line + 1;
      continue;
    }
    const messages = written(raw.toString('utf8', line + 1, line + 1 + size));
    at = line + 1 + size + 1;
    const tag = file.split('/')[1];
    for (const [name, text] of messages) {
      if (tag === 'en') english.set(name, said(text));
      else if (own.get(tag).get(name) !== said(text)) {
        own.get(tag).set(name, said(text));
        from.get(tag).set(name, english.get(name));
      }
    }
  }
  return from;
}

/** What is left of a language: by file, the messages to translate, each with what it was translated from and as, where it was. */
function leftOf(tag, from) {
  const have = new Map(filesOf(tag).flatMap((f) => [...written(readFileSync(join(root, tag, f), 'utf8'))]));
  const out = new Map();
  for (const file of filesOf('en')) {
    const left = new Map();
    for (const [name, text] of written(readFileSync(join(root, 'en', file), 'utf8'))) {
      const is = have.get(name);
      const was = from.get(name);
      if (is === undefined) left.set(name, null);
      else if (was !== undefined && was !== said(text)) left.set(name, { was, is: said(is) });
    }
    if (left.size) out.set(file, left);
  }
  return out;
}

/** The entries of an English file: each message with its comment, and what stands between. */
function entriesOf(file) {
  const text = readFileSync(join(root, 'en', file), 'utf8');
  return { text, entries: parse(text, { withSpans: true }).body };
}

function take(tag, folder) {
  const dir = join(folder, tag);
  mkdirSync(join(dir, 'done'), { recursive: true });
  let count = 0;
  for (const [file, left] of leftOf(tag, translatedFrom([tag]).get(tag))) {
    const { text, entries } = entriesOf(file);
    const parts = [[]];
    let section = '';
    let inPart = 0;
    for (const entry of entries) {
      if (entry.type === 'GroupComment' || entry.type === 'ResourceComment') {
        section = text.slice(entry.span.start, entry.span.end);
        continue;
      }
      const name = entry.type === 'Message' ? entry.id.name : entry.type === 'Term' ? `-${entry.id.name}` : null;
      if (!name || !left.has(name)) continue;
      if (inPart === MOST) {
        parts.push([]);
        inPart = 0;
      }
      if (section) parts.at(-1).push(section);
      section = '';
      const old = left.get(name);
      const told = old ? `#~ The English was: ${old.was}\n#~ The translation is: ${old.is}\n` : '';
      parts.at(-1).push(told + text.slice(entry.span.start, entry.span.end));
      inPart++;
      count++;
    }
    parts.forEach((part, i) => {
      const name = parts.length > 1 ? file.replace('.ftl', `.${i + 1}.ftl`) : file;
      writeFileSync(join(dir, name), `${part.join('\n\n')}\n`);
    });
  }
  console.log(`${tag}: ${count} messages in ${dir}`);
}

function put(tag, folder) {
  const done = join(folder, tag, 'done');
  const now = new Map();
  for (const file of filesOf(tag))
    for (const [name, text] of written(readFileSync(join(root, tag, file), 'utf8'))) now.set(name, text);
  let count = 0;
  for (const file of readdirSync(done).filter((f) => f.endsWith('.ftl')).sort())
    for (const [name, text] of written(readFileSync(join(done, file), 'utf8'))) {
      now.set(name, text);
      count++;
    }
  mkdirSync(join(root, tag), { recursive: true });
  for (const file of filesOf('en')) {
    const { text, entries } = entriesOf(file);
    const out = [];
    let any = false;
    for (const entry of entries) {
      if (entry.type !== 'Message' && entry.type !== 'Term') {
        out.push(text.slice(entry.span.start, entry.span.end).trimEnd());
        continue;
      }
      const name = entry.type === 'Term' ? `-${entry.id.name}` : entry.id.name;
      if (!now.has(name)) continue;
      any = true;
      const comment = text.slice(entry.span.start, entry.id.span.start - (entry.type === 'Term' ? 1 : 0));
      // A message that stands right after the one before it in English does so here.
      const stands = text.slice(0, entry.span.start);
      const isClose = !/\n\s*\n$/.test(stands) && stands.length > 0;
      out.push(`${isClose ? '\0' : ''}${comment}${now.get(name)}`);
    }
    if (any) writeFileSync(join(root, tag, file), `${out.join('\n\n').replaceAll('\n\n\0', '\n').replaceAll('\0', '')}\n`);
  }
  console.log(`${tag}: ${count} messages put in`);
}

const [what, ...rest] = process.argv.slice(2);
if (what === 'take' || what === 'put') {
  const [tag, folder] = rest;
  if (!tag || !folder) throw new Error('say the language and the folder');
  (what === 'take' ? take : put)(tag, folder);
} else if (what === 'count') {
  const tags = rest.length ? rest : readdirSync(root).filter((d) => d !== 'en' && filesOf(d).length);
  const from = translatedFrom(tags);
  for (const tag of tags) {
    const all = [...leftOf(tag, from.get(tag)).values()].flatMap((left) => [...left.values()]);
    const again = all.filter(Boolean).length;
    console.log(`${tag}: ${all.length} left, ${all.length - again} that it lacks and ${again} to do again`);
  }
} else throw new Error('take, put or count');
