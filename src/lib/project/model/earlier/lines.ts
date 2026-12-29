/**
 * The numbers of lines. A paragraph said how its lines were numbered, and consecutive paragraphs that said the same were a
 * stretch, which counted by itself; a line said by a mark at its start what was otherwise with its number. Now a numbering
 * belongs to an element, is started at the first of the paragraphs that were numbered and stopped after the last of them, and
 * a line says of it what is otherwise.
 *
 * What is printed beside each line is worked out by the rule of the old program (`countedBefore`), and then what has to be
 * said for the count of now to print the same (`saidFor`). So a number stays what it was where the two count otherwise, as after
 * *4-6*, or where a number was given to a line that was not counted; it is typed there.
 *
 * - One numbering for each *Show every* and each side, on the top of the project, started and stopped at the stretches.
 * - A stretch that had no numbers but those that were typed has them as numbers at places, at the start of the lines: nothing
 *   is counted between them.
 * - A stretch that never printed anything, since no number was given it to begin from, is not numbered.
 * - The number that a point of a list was given is another thing, by the same name, and stays.
 */

import * as Y from 'yjs';
import { TABLES, type Numbering, type NumberingTurned, type NumberSaid } from '$lib/api/numberings';
import { idOf } from '$lib/util/id';
import type { Held, Part } from '../made-alike';
import { everyOf, readNumber, writeNumber, type Count } from '../numberings';
import type { Batch } from './batch';
import { calledNow, kindThen } from './kinds';
import { numberingAt } from './numberings';
import type { Text } from './text';

/** What a paragraph said of how its lines were numbered, and a line of its number. */
const OF_PARAGRAPH = ['numbering', 'every', 'side', 'only', 'from'];
const OF_LINE = ['counted', 'hidden', 'shown'];

const isElement = (part: unknown, name?: string): part is Y.XmlElement =>
  part instanceof Y.XmlElement && (!name || part.nodeName === name);
const words = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

// ---- as it was ----

/** How a stretch was numbered. */
interface Settings {
  how: 'counted' | 'given';
  every: number;
  side: 'left' | 'right';
  /** The one kind whose lines are counted; empty for every kind that is. */
  only: string;
  /** The number that the count begins from; empty where it begins at the first number given. */
  from: string;
}

/** A line as it was, with the parts of its paragraph that are of it. */
export interface Line {
  paragraph: Y.XmlElement;
  /** What it stands right after; nothing where it is the first. */
  after: Y.XmlElement | null;
  mark: Y.XmlElement | null;
  /** Whether there was something to read in it, and whether there is now: an inline number is none of the words any more. */
  wasBlank: boolean;
  isBlank: boolean;
}

/** What was printed beside a line, and which number it had; both nothing where it had none. */
export interface Before {
  label: string | null;
  isPrinted: boolean;
  /** The number was typed. */
  isTyped: boolean;
  /** The line was counted. */
  isCounted: boolean;
}

/** The lines of a paragraph. */
export function linesOf(paragraph: Y.XmlElement): Line[] {
  const out: Line[] = [];
  let parts: Part[] = [];
  let after: Y.XmlElement | null = null;
  const settle = () => {
    const isEmpty = (part: Part) => part instanceof Y.XmlText && !part.length;
    const first = parts.find((part) => !isEmpty(part));
    const mark = isElement(first, 'linemark') ? first : null;
    const isWord = (part: Part) =>
      part instanceof Y.XmlText
        ? (part.toDelta() as { insert: unknown }[]).some((run) => !!String(run.insert).trim())
        : part.nodeName !== 'linemark';
    out.push({
      paragraph,
      after,
      mark,
      wasBlank: !parts.some(isWord),
      isBlank: !parts.some((part) => isWord(part) && !isElement(part, 'place')),
    });
    parts = [];
  };
  for (const part of paragraph.toArray() as Part[]) {
    if (isElement(part, 'hard_break')) {
      settle();
      after = part;
    } else parts.push(part);
  }
  settle();
  return out;
}

const kindOf = (paragraph: Y.XmlElement): string =>
  words(paragraph.getAttribute('kind')) || 'text';

/** How a paragraph said that its lines were numbered; nothing where they were not. */
function settingsOf(paragraph: Y.XmlElement, text: Text): Settings | null {
  const said = (name: string): unknown => paragraph.getAttribute(name);
  const how = said('numbering');
  if (how !== 'counted' && how !== 'given') return null;
  const whole = (value: unknown): number => {
    const n = Math.round(Number(value ?? 0));
    return Number.isFinite(n) && n >= 1 ? n : 0;
  };
  const sideIn = (value: unknown) => (value === 'left' || value === 'right' ? value : null);
  const { looks, element } = text;
  const look = (what: string) =>
    looks.lookOf(element, 'verse', what) ?? looks.designOf(element, 'lines', what);
  return {
    how,
    every: whole(said('every')) || whole(look('every')) || 5,
    side: sideIn(said('side')) ?? sideIn(look('side')) ?? 'left',
    only: calledNow(words(said('only'))),
    from: words(said('from')),
  };
}

/** Whether the settings of a paragraph were the same as those of the one before, as they were said. */
const together = (a: Y.XmlElement, b: Y.XmlElement): boolean =>
  OF_PARAGRAPH.every((name) => (a.getAttribute(name) ?? null) === (b.getAttribute(name) ?? null));

/** A number given by hand, read for the count: what is before its last run of digits, and that run. */
function readLabel(label: string): Count | null {
  const found = /^(.*?)(\d+)\D*$/.exec(label);
  if (!found || !Number.isSafeInteger(Number(found[2]))) return null;
  const digits = found[2];
  const width = digits.length > 1 && digits[0] === '0' ? digits.length : 0;
  return { before: found[1], n: Number(digits), form: '1', width, minus: '-' };
}

/** What was printed beside the lines of a stretch that was counted: the rule of `project/model/lines.ts` in v0.3.3. */
export function countedBefore(
  lines: readonly { isCounted: boolean; number: string; isShown: boolean; isHidden: boolean }[],
  every: number,
  from: string,
): Before[] {
  let count: Count | null = null;
  let begins = from ? readLabel(from) : null;
  return lines.map(({ isCounted, number, isShown, isHidden }) => {
    if (number) {
      if (isCounted) {
        begins = null;
        const read = readLabel(number);
        if (read) count = { ...read, n: read.n + 1 };
      }
      return { label: number, isPrinted: !isHidden, isTyped: true, isCounted };
    }
    if (isCounted && !count) [count, begins] = [begins, null];
    if (!isCounted || !count) return { label: null, isPrinted: false, isTyped: false, isCounted };
    const now: Count = count;
    count = { ...now, n: now.n + 1 };
    const isPrinted = !isHidden && (now.n % every === 0 || isShown);
    return { label: writeNumber(now), isPrinted, isTyped: false, isCounted };
  });
}

// ---- as it is now ----

/** A line that is to have a number, or none: whether it is counted when nothing is said of it, and what was said by hand. */
export interface Wanted extends Before {
  comes: boolean;
  byHand: NumberSaid;
}

/** What has to be said at each line for a numbering to print there what was printed; the first of them begins the count. */
export function saidFor(lines: readonly Wanted[], of: Numbering): (NumberSaid | null)[] {
  /** The number that comes next by itself; nothing before the count has begun here. */
  let next: Count | null = null;
  return lines.map(({ label, isPrinted, isTyped, isCounted, comes, byHand }) => {
    const said: NumberSaid = { ...byHand };
    if (label === null) {
      if (comes) said.counted = false;
      return Object.keys(said).length && comes ? said : null;
    }
    // Typed, and neither counted nor printed: it stays with the line, and says nothing.
    if (isTyped && !isPrinted && !isCounted) return { number: label, counted: false, shown: false };
    delete said.counted;
    if (!comes) said.counted = true;
    let usual = true;
    let now: Count | null = next;
    if (isTyped || !next || writeNumber(next) !== label) {
      if (!isTyped && !next && label === '1') {
        said.again = true;
        now = { before: '', n: 1, form: '1', width: 0, minus: '-' };
        usual = 1 % everyOf(of) === 0;
      } else {
        said.number = label;
        now = readNumber(label, of);
      }
    } else usual = next.n % everyOf(of) === 0;
    if (usual !== isPrinted) said.shown = isPrinted;
    if (now) next = { ...now, n: now.n + 1 };
    return Object.keys(said).length ? said : null;
  });
}

/**
 * The kinds whose lines the program of then did not count, which said so of each kind itself. A kind of the writer's own was
 * as the one that it was based on.
 */
const NOT_COUNTED_THEN = [
  'attribution',
  'speaker',
  'direction',
  'caption',
  'table-caption',
  'break',
  'draft',
];
const countedThen = (kind: string, own: Text['own']): boolean =>
  !NOT_COUNTED_THEN.includes(kindThen(kind, own));

/**
 * It is on only from where it is started to where it is stopped (`turnedFor`), which may be in a table, and counts the kinds
 * that were counted then: a numbering of now counts every kind that it does not say otherwise of, but a caption and what is not
 * printed.
 */
const linesNumbering = (every: number, side: 'left' | 'right'): Numbering => ({
  id: idOf(`earlier lines ${every} ${side}`),
  numbers: 'lines',
  every,
  position: side,
  chosen: true,
  kinds: { [TABLES]: true, attribution: false, speaker: false, direction: false, break: false },
});
const givenNumbering = (side: 'left' | 'right'): Numbering => ({
  id: idOf(`earlier numbers of lines ${side}`),
  numbers: 'places',
  position: side,
});

// ---- from the one to the other ----

/** Paragraphs that stand together, in which a stretch may be: those of a text, of a cell or of one of two texts side by side. A sheet of rich text parts nothing. */
function* standingTogether(holder: Y.XmlFragment | Y.XmlElement): Generator<Y.XmlElement[]> {
  let run: Y.XmlElement[] = [];
  const inner: Y.XmlElement[] = [];
  const parts = (holder.toArray() as unknown[]).flatMap((part) =>
    isElement(part, 'rich') ? (part.toArray() as unknown[]) : [part],
  );
  for (const part of parts) {
    if (!isElement(part)) continue;
    if (part.nodeName === 'paragraph') {
      run.push(part);
      continue;
    }
    if (run.length) yield run;
    run = [];
    inner.push(part);
    yield* standingTogether(part);
  }
  if (run.length) yield run;
}

/** Has the mark of a line say what is given of a numbering, and nothing of how it said it before. */
function markLine(
  batch: Batch,
  line: Line,
  numbering: string,
  said: NumberSaid | null,
  keepsNumber: boolean,
) {
  const { mark, paragraph, after } = line;
  if (!mark) {
    if (!said) return;
    const held: Held = { name: 'linemark', attrs: [['numbers', { [numbering]: said }]], parts: [] };
    batch.put(paragraph, after, [held]);
    return;
  }
  const gone = keepsNumber ? OF_LINE : ['number', ...OF_LINE];
  if (said) batch.say(mark, 'numbers', { [numbering]: said });
  const left = Object.entries(mark.getAttributes()).some(
    ([name, value]) => !gone.includes(name) && value !== null && value !== undefined,
  );
  if (said || left) batch.unsay(mark, gone);
  else batch.take(mark);
}

/** The kinds in which the number of a line is that of a point of a list. */
const isPoint = (paragraph: Y.XmlElement, text: Text): boolean =>
  kindThen(kindOf(paragraph), text.own) === 'numbered';

/**
 * Where a numbering is started and stopped for those paragraphs of a stretch that were counted to be counted, and no other. It
 * is started at the first of them, and stopped at one that was not counted though its kind is, as where only another kind
 * was, or after the stretch. One of a kind that is not counted, as a speaker among verse, is passed over and stops nothing.
 */
function* turnedFor(
  stretch: readonly Y.XmlElement[],
  holds: (paragraph: Y.XmlElement) => boolean,
  isOfCounted: (paragraph: Y.XmlElement) => boolean,
): Generator<[Y.XmlElement, NumberingTurned]> {
  let was = false;
  for (const [nth, paragraph] of stretch.entries()) {
    const is: boolean = holds(paragraph) || (was && !isOfCounted(paragraph));
    const isLast = nth === stretch.length - 1;
    if (is !== was || (is && isLast))
      yield [
        paragraph,
        { ...(is === was ? {} : { from: is }), ...(is && isLast ? { after: false } : {}) },
      ];
    was = is;
  }
}

/**
 * Has some paragraphs be numbered so that what was printed beside their lines is printed there: `before` tells that, line by
 * line, `byHand` what the writer had said, and `holds` which paragraphs are counted.
 */
export function* numbered(
  text: Text,
  stretch: readonly Y.XmlElement[],
  { every, side }: Pick<Settings, 'every' | 'side'>,
  before: readonly Before[],
  byHand: readonly NumberSaid[],
  holds: (paragraph: Y.XmlElement) => boolean,
): Generator<Batch> {
  const lines = stretch.flatMap(linesOf);
  const batch = text.batch();
  if (before.some(({ label }) => label !== null)) {
    const of = linesNumbering(every, side);
    yield* numberingAt(text, of);
    const now = saidFor(
      lines.map((line, n) => ({
        ...before[n],
        comes: holds(line.paragraph) && !line.isBlank,
        byHand: byHand[n] ?? {},
      })),
      of,
    );
    const isOfCounted = (paragraph: Y.XmlElement) => countedThen(kindOf(paragraph), text.own);
    for (const [paragraph, turned] of turnedFor(stretch, holds, isOfCounted))
      batch.say(paragraph, 'numberings', { [of.id]: turned });
    for (const [n, line] of lines.entries())
      markLine(batch, line, of.id, now[n], isPoint(line.paragraph, text));
  } else for (const line of lines) markLine(batch, line, '', null, isPoint(line.paragraph, text));
  for (const paragraph of stretch) batch.unsay(paragraph, OF_PARAGRAPH);
  if (!batch.empty) yield batch;
}

function* counted(text: Text, stretch: Y.XmlElement[], settings: Settings): Generator<Batch> {
  const { every, only, from } = settings;
  const holds = (paragraph: Y.XmlElement) =>
    countedThen(kindOf(paragraph), text.own) && (!only || kindOf(paragraph) === only);
  const lines = stretch.flatMap(linesOf).map((line) => {
    const is = (name: string): unknown => line.mark?.getAttribute(name);
    const isHidden = is('hidden') === true;
    const isOut = is('counted') === false;
    return {
      number: words(is('number')),
      isCounted: holds(line.paragraph) && !isOut && !line.wasBlank,
      isHidden,
      isShown: is('shown') === true && !isHidden,
      isOut,
    };
  });
  const byHand = lines.map(({ isOut, isHidden, isShown }): NumberSaid => ({
    ...(isOut ? { counted: false } : {}),
    ...(isHidden ? { shown: false } : isShown ? { shown: true } : {}),
  }));
  yield* numbered(text, stretch, settings, countedBefore(lines, every, from), byHand, holds);
}

function* given(text: Text, stretch: Y.XmlElement[], { side }: Settings): Generator<Batch> {
  const lines = stretch.flatMap(linesOf);
  const numberOf = ({ mark }: Line) => words(mark?.getAttribute('number'));
  const of = givenNumbering(side);
  if (lines.some(numberOf)) yield* numberingAt(text, of);
  const batch = text.batch();
  for (const line of lines) {
    const number = numberOf(line);
    if (number) {
      const isHidden = (line.mark!.getAttribute('hidden') as unknown) === true;
      const said: NumberSaid = { number, ...(isHidden ? { shown: false } : {}) };
      const place: Held = {
        name: 'place',
        attrs: [
          ['numbering', of.id],
          ['said', said],
        ],
        parts: [],
      };
      batch.put(line.paragraph, line.mark, [place]);
    }
    markLine(batch, line, '', null, isPoint(line.paragraph, text));
  }
  for (const paragraph of stretch) batch.unsay(paragraph, OF_PARAGRAPH);
  yield batch;
}

/** What was said of numbers where nothing was numbered: it goes, but for a number that was typed. */
function unnumbered(text: Text, paragraph: Y.XmlElement): Batch {
  const batch = text.batch();
  for (const { mark } of linesOf(paragraph)) {
    if (!mark || !OF_LINE.some((name) => mark.getAttribute(name) !== undefined)) continue;
    const left = Object.keys(mark.getAttributes()).some((name) => !OF_LINE.includes(name));
    if (left) batch.unsay(mark, OF_LINE);
    else batch.take(mark);
  }
  batch.unsay(paragraph, OF_PARAGRAPH);
  return batch;
}

export function* linesIn(text: Text): Generator<Batch> {
  for (const run of standingTogether(text.text)) {
    let stretch: Y.XmlElement[] = [];
    const settle = function* (): Generator<Batch> {
      const [first] = stretch;
      const settings = first && settingsOf(first, text);
      if (settings) yield* (settings.how === 'counted' ? counted : given)(text, stretch, settings);
      stretch = [];
    };
    for (const paragraph of run) {
      if (stretch.length && !together(stretch[0], paragraph)) yield* settle();
      if (settingsOf(paragraph, text)) {
        stretch.push(paragraph);
        continue;
      }
      const batch = unnumbered(text, paragraph);
      if (!batch.empty) yield batch;
    }
    yield* settle();
  }
}
