/**
 * The numberings of a text (`api/numberings.ts`) as Org.
 *
 * Those of an element stand in a drawer of their own, one a line, as the kinds of the project do:
 *
 *     :NUMBERINGS:
 *     - chapter :: id=k3 name=Chapter numbers=places position=left
 *     - verse :: id=v1 name=Verse numbers=places again=@chapter first=never refers=%{chapter}:%n
 *     :END:
 *
 * What stands first is what the text calls it by: the name it has, or what it numbers, as a word, and with a number after
 * it where another is called that. Two that have the same id, as an element and its copy have, are called the same. The
 * numberings that are turned off for an element are a property of it, `:NUMBERINGS_OFF: verse`.
 *
 * In the text, `:numberings "verse -lines"` on the settings line of a paragraph starts one numbering there and stops
 * another, from the paragraph on; and with `>` after the word it is said of what comes after the paragraph: `-verse>`. One
 * numbering can be said both of, as `"verse -verse>"`, which has it on for that paragraph alone. On the settings line of a
 * block, what is said from the paragraph on is said of the first of its paragraphs, and what is said for after it of the last,
 * so that a block is numbered from its first line to its last by that same line before it; what is said at any other stands
 * before that in the block. The words stand in the order of the letters, so that the same is always written the same.
 *
 * What is said by hand of the number of a line stands at its end, with what else is said of the line, `{:lines 312 shown}`,
 * and a number at a place stands there, `{@verse}`, or with what was typed `{@verse 17a}`. After the name come the number,
 * bare or in quotes, and any of the words of `SAID`, each with `not-` before it where that is otherwise. A cross-reference
 * to the number of a place is `[[id:…][@verse]]`.
 *
 * One that the file does not have, as those of a document type, is called by its id, with `id:` before it where that could
 * be taken for something else.
 */

import {
  HEADINGS,
  NUMBER_POSITIONS,
  TABLES,
  type Numbering,
  type NumberingsTurned,
  type NumberSaid,
  type NumbersSaid,
} from '$lib/api/numberings';
import { numberingIn, numberSaidIn, othersNamed } from '$lib/project/model/numberings-read';
import { slug } from './escape';
import { bool, kindLine, num, readKindLine, str, type Value } from './properties';

/** What a file calls each numbering by, and which it means by that; so also with the kinds of paragraph that one counts. */
export interface Words {
  wordOf: (id: string) => string;
  idOf: (word: string) => string;
}

const PLAIN = /^[\p{L}\p{N}][\p{L}\p{N}_-]*$/u;
const BY_ID = 'id:';

/** An id said to be one, as it is written, and read again, with any sign in it that is none of a word by its number. */
export const idWritten = (id: string) =>
  BY_ID + id.replace(/[^\p{L}\p{N}_-]/gu, (sign) => `%${sign.codePointAt(0)!.toString(16)};`);
const idRead = (word: string) =>
  word
    .slice(BY_ID.length)
    .replace(/%(10[0-9a-f]{4}|[0-9a-f]{1,5});/g, (_, sign: string) =>
      String.fromCodePoint(parseInt(sign, 16)),
    );

/** By the words that some are called by, each by its id; the first that is said of either holds. */
export function byWords(called: Iterable<readonly [id: string, word: string]>): Words {
  const words = new Map<string, string>();
  const ids = new Map<string, string>();
  for (const [id, word] of called) {
    if (!words.has(id)) words.set(id, word);
    if (!ids.has(word)) ids.set(word, id);
  }
  return {
    wordOf: (id) => words.get(id) ?? (PLAIN.test(id) && !ids.has(id) ? id : idWritten(id)),
    idOf: (word) => ids.get(word) ?? (word.startsWith(BY_ID) ? idRead(word) : word),
  };
}

/** The words for numberings that are to be written: each its name, or what it numbers, and no two the same. */
export function wordsFor(numberings: readonly Numbering[]): Words {
  const called: [string, string][] = [];
  const known = new Set<string>();
  const taken = new Set<string>();
  for (const { id, name, numbers } of numberings) {
    if (known.has(id)) continue;
    known.add(id);
    const base = name && /[\p{L}\p{N}]/u.test(name) ? slug(name) : numbers;
    let word = base;
    for (let n = 2; taken.has(word); n++) word = `${base}-${n}`;
    taken.add(word);
    called.push([id, word]);
  }
  return byWords(called);
}

/** What is printed, naming others by their words, or by their ids again; nothing where nothing is said. */
const renamed = (pattern: string | undefined, other: (name: string) => string) =>
  pattern && othersNamed(pattern, other);

/** One that is ticked, started or turned on, by its word, or with `-` before that where it is not: `verse`, `-lines`. */
const signed = (word: string, on: boolean) => `${on ? '' : '-'}${word}`;
const readSigned = (said: string): [word: string, on: boolean] =>
  said.startsWith('-') ? [said.slice(1), false] : [said, true];

/** What is ticked and what is not, on one line, as the kinds that a numbering counts: `letter -quote`. */
export const ticksText = (
  ticks: Record<string, boolean> | undefined,
  word: (id: string) => string,
): string =>
  Object.entries(ticks ?? {})
    .map(([id, on]) => signed(word(id), on))
    .join(' ');

export function readTicks(text: string, id: (word: string) => string): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  for (const said of text.split(/\s+/).filter(Boolean)) {
    const [word, on] = readSigned(said);
    out[id(word)] = on;
  }
  return out;
}

/** What stands after the word of a numbering where it is started or stopped after the paragraph. No word ends in it: a name is made of letters, digits and hyphens, and an id with any other sign is written with the number of that. */
const AFTER = '>';

/** Where numberings are started and stopped at a paragraph, on one line: `-lines verse verse>`. */
export const turnedText = (
  turned: NumberingsTurned | undefined,
  word: (id: string) => string,
): string =>
  Object.entries(turned ?? {})
    .map(([id, said]) => ({ word: word(id), said }))
    .sort((a, b) => (a.word < b.word ? -1 : 1))
    .flatMap(({ word, said: { from, after } }) => [
      ...(from === undefined ? [] : [signed(word, from)]),
      ...(after === undefined ? [] : [signed(word, after) + AFTER]),
    ])
    .join(' ');

export function readTurned(text: string, id: (word: string) => string): NumberingsTurned {
  const out: NumberingsTurned = {};
  for (const said of text.split(/\s+/).filter(Boolean)) {
    const isAfter = said.endsWith(AFTER);
    const [word, on] = readSigned(isAfter ? said.slice(0, -AFTER.length) : said);
    if (word) out[id(word)] = { ...out[id(word)], [isAfter ? 'after' : 'from']: on };
  }
  return out;
}

/** Only what is said from a paragraph on, or only what is said for after it. */
export const onlyTurned = (
  turned: NumberingsTurned | undefined,
  where: 'from' | 'after',
): NumberingsTurned =>
  Object.fromEntries(
    Object.entries(turned ?? {}).flatMap(([id, { [where]: on }]) =>
      on === undefined ? [] : [[id, { [where]: on }]],
    ),
  );

/** Two such together: what the second says holds over what the first does. */
export function bothTurned(
  a: NumberingsTurned | undefined,
  b: NumberingsTurned | undefined,
): NumberingsTurned {
  const out = { ...a };
  for (const [id, said] of Object.entries(b ?? {})) out[id] = { ...out[id], ...said };
  return out;
}

// ---- those of an element ----

const AGAIN = ['page', 'element', 'start'] as const;

/** The drawer of the numberings of an element; nothing where it has none. */
export function writeNumberings(
  numberings: readonly Numbering[],
  { wordOf }: Words,
  kinds: Words,
): string[] {
  if (!numberings.length) return [];
  const line = (of: Numbering) => {
    const word = wordOf(of.id);
    const { again } = of;
    const said: [string, Value | undefined][] = [
      ['id', of.id === word ? undefined : of.id],
      ['name', of.name],
      ['numbers', of.numbers],
      ['every', of.every],
      ['position', of.position],
      ['chosen', of.chosen],
      ['kinds', ticksText(of.kinds, kinds.wordOf)],
      ['empty', of.empty],
      ['form', of.form],
      ['text', renamed(of.text, wordOf)],
      ['refers', renamed(of.refers, wordOf)],
      ['begin', of.begin],
      ['step', of.step],
      ['again', typeof again === 'object' ? `@${wordOf(again.at)}` : again],
      ['first', of.first],
      ['distance', of.distance],
      ['from-paragraph', of.fromParagraph],
      ['look', of.look && { json: of.look }],
    ];
    return kindLine(word, said);
  };
  return [':NUMBERINGS:', ...numberings.map(line), ':END:'];
}

/** A line of the drawer, before it is known what it calls others by. */
export interface NumberingLine {
  id: string;
  word: string;
  said: Map<string, unknown>;
}

/** The lines of the drawer. One that says no id has the word itself for that. */
export const readNumberingLines = (lines: readonly string[]): NumberingLine[] =>
  lines.flatMap((line) => {
    const read = readKindLine(line);
    if (!read?.name) return [];
    const { name: word, said } = read;
    return [{ id: str(said.get('id')) || word, word, said }];
  });

/** The words that a file calls its numberings by, from all the lines of its drawers. */
export const wordsIn = (lines: readonly NumberingLine[]): Words =>
  byWords(lines.map(({ id, word }) => [id, word]));

/** The numberings that some lines say, once all the words of the file are known; what is none is left out. */
export function numberingsOf(
  lines: readonly NumberingLine[],
  { idOf }: Words,
  kinds: Words,
): Numbering[] {
  return lines.flatMap(({ id, said }) => {
    const again = str(said.get('again'));
    const counted = str(said.get('kinds'));
    return (
      numberingIn({
        id,
        name: str(said.get('name')),
        numbers: said.get('numbers'),
        every: num(said.get('every')),
        position: said.get('position'),
        chosen: bool(said.get('chosen')),
        kinds: counted && readTicks(counted, kinds.idOf),
        empty: bool(said.get('empty')),
        form: str(said.get('form')),
        text: renamed(str(said.get('text')), idOf),
        refers: renamed(str(said.get('refers')), idOf),
        begin: str(said.get('begin')),
        step: num(said.get('step')),
        again: again?.startsWith('@')
          ? { at: idOf(again.slice(1)) }
          : AGAIN.find((one) => one === again),
        first: said.get('first'),
        distance: num(said.get('distance')),
        fromParagraph: bool(said.get('from-paragraph')),
        look: said.get('look'),
      }) ?? []
    );
  });
}

/** What stands among the kinds of a numbering and is no kind of paragraph: no kind of the writer's own is written so. */
export const NOT_KINDS: ReadonlySet<string> = new Set([HEADINGS, TABLES]);

// ---- what is said by hand of a number ----

/** What can be said of a number besides what it is, each by the word for it. */
const SAID = new Map<string, NumberSaid>([
  ...(['counted', 'shown', 'again'] as const).flatMap((what): [string, NumberSaid][] => [
    [what, { [what]: true }],
    [`not-${what}`, { [what]: false }],
  ]),
  ['joined', { joined: true }],
  ...NUMBER_POSITIONS.map((position): [string, NumberSaid] => [position, { position }]),
]);

/** What was typed for a number: bare where it can be, else in quotes with no brace in them. */
const typed = (number: string) =>
  /^[\p{L}\p{N}][\p{L}\p{N}.,:–-]*$/u.test(number) && !SAID.has(number)
    ? number
    : JSON.stringify(number).replace(/[{}]/g, (c) => (c === '{' ? '\\u007b' : '\\u007d'));

/** What is said of a number, in words. */
function saidText(said: NumberSaid | undefined): string {
  if (!said) return '';
  const { number, ...others } = said;
  const words = [...SAID]
    .filter(([, one]) =>
      Object.entries(one).every(([key, value]) => others[key as keyof typeof others] === value),
    )
    .map(([word]) => word);
  return [...(number ? [typed(number)] : []), ...words].join(' ');
}

const NAMED = /^[^\s{}"|\\]+/;
const QUOTED = /^"(?:\\.|[^"\\])*"/;
const BARE = /^[\p{L}\p{N}][^\s{}"|\\]*/u;

/** What is said of a number at the beginning of some text, and what of the text is left. */
function readSaid(text: string): { said: NumberSaid | null; rest: string } {
  const said: NumberSaid = {};
  let rest = text;
  for (;;) {
    const next = rest.trimStart();
    const found = QUOTED.exec(next)?.[0] ?? BARE.exec(next)?.[0];
    const known = found && SAID.get(found);
    // A number is what it says first.
    if (!found || (!known && Object.keys(said).length)) break;
    if (known) Object.assign(said, known);
    else
      try {
        said.number = found.startsWith('"') ? JSON.parse(found) : found;
      } catch {
        break;
      }
    rest = next.slice(found.length);
  }
  return { said: numberSaidIn(said), rest };
}

/** What is said of the numbers of a line, for the braces at its end: `:lines 312 shown :verse not-counted`. */
export const numbersText = (numbers: NumbersSaid | undefined, word: (id: string) => string) =>
  Object.entries(numbers ?? {}).map(([id, said]) => `:${word(id)} ${saidText(said)}`);

/** The first of them at the beginning of what stands in the braces; nothing where none does. */
export function readNumbersText(
  text: string,
  id: (word: string) => string,
): { numbers: NumbersSaid; rest: string } | null {
  const word = text.startsWith(':') ? NAMED.exec(text.slice(1))?.[0] : undefined;
  if (!word) return null;
  const { said, rest } = readSaid(text.slice(1 + word.length));
  return said && /^(\s|$)/.test(rest) ? { numbers: { [id(word)]: said }, rest } : null;
}

/** A number at a place, `{@verse 17a}`. */
export function placeText(
  { numbering, said }: { numbering: string; said?: NumberSaid },
  word: (id: string) => string,
): string {
  const says = saidText(said);
  return `{@${word(numbering)}${says ? ` ${says}` : ''}}`;
}

const PLACE = /\{@([^\s{}"|\\]+)((?:[^{}"\n\0]|"(?:\\.|[^"\\\n\0])*")*)\}/y;

/** The same read, at `at` in some text, and where it ends; nothing where that is no number. */
export function readPlace(
  text: string,
  at: number,
  id: (word: string) => string,
): { numbering: string; said?: NumberSaid; end: number } | null {
  PLACE.lastIndex = at;
  const found = PLACE.exec(text);
  const read = found && readSaid(found[2]);
  if (!read || read.rest.trim()) return null;
  const { said } = read;
  return { numbering: id(found[1]), ...(said ? { said } : {}), end: PLACE.lastIndex };
}
