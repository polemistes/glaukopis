/**
 * How the numberings of a text count (`api/numberings.ts`). The same rule is kept in Rust
 * (`crates/document/src/numberings.rs`), by which the pages are made; both are held to `tests/numberings.json`.
 *
 * A text is gone through once, in its order, with all its numberings at a time. What each of them numbers there is its
 * *unit*: a passage, a paragraph, a line, a place. For every unit:
 *
 * - It is counted where the numbering holds for its paragraph, the kind of that is ticked and there is something in it to
 *   read, or where the writer said that it is. A numbering that is turned on for some paragraphs counts no other kinds
 *   among them than those that are ticked.
 * - The count begins again where that is said of the numbering, or by hand of this unit.
 * - What was typed by hand is its number, and the count goes on from the last number in that: 46 after 45a, 1094a2 after
 *   1094a1, 7 after 4-6, -2 after -3. Something without a number is printed, and the count goes on as if the unit was
 *   not there.
 * - One that is said to be part of the one before has the number of that.
 * - It is printed where its number can be divided by *Show every*, where it was typed, and where it is said by hand.
 *
 * Two texts side by side are counted each by itself, and the text around them by itself; but what another numbering
 * begins again at in the text around them holds for all three.
 *
 * What stands at one place in the text is counted in the order of what leans on what: a chapter before the verse that
 * begins again at it.
 *
 * What only the pages know is not told here: the lines of the page, and a count that begins again on each page.
 */

import {
  HEADINGS,
  TABLES,
  type Numbering,
  type NumberPosition,
  type NumberSaid,
} from '$lib/api/numberings';
import type { Spot, Step } from '$lib/api/pages';
import type { Block, Inline, ParagraphBlock } from '$lib/api/text';
import { numberIn } from '$lib/util/number-forms';
import { baseOf, factsOf, isDraft, renamed, type BasedKind } from './families';

// ---- what is not said of a numbering ----

export const everyOf = (of: Numbering): number =>
  of.every && of.every > 0
    ? Math.round(of.every)
    : of.numbers === 'lines' || of.numbers === 'page-lines'
      ? 5
      : 1;

export const positionOf = (of: Numbering): NumberPosition =>
  of.position ?? (of.numbers === 'places' ? 'text' : 'left');

export const formOf = (of: Numbering): string => of.form || '1';

export const stepOf = (of: Numbering): number => Math.round(of.step ?? 1) || 1;

/**
 * Whether what it counts is known on the pages alone: the lines of these, and a count that begins again on each; and so
 * one that begins again at such a one among `all`, or prints the number of it.
 */
export function isOfPages(of: Numbering, all: readonly Numbering[] = []): boolean {
  const seen = new Set<string>();
  const is = (one: Numbering): boolean => {
    if (one.numbers === 'page-lines' || one.again === 'page') return true;
    if (seen.has(one.id)) return false;
    seen.add(one.id);
    const leansOn = [
      ...namedIn(one.text),
      ...(typeof one.again === 'object' ? [one.again.at] : []),
    ];
    return all.some((other) => leansOn.includes(other.id) && is(other));
  };
  return is(of);
}

/** Whether what a cross-reference to it says is known on the pages alone, as where that has the number of such a one. */
export const isReferredOnPages = (of: Numbering, all: readonly Numbering[]): boolean =>
  isOfPages(of, all) ||
  all.some((other) => namedIn(of.refers).includes(other.id) && isOfPages(other, all));

/** Whether a numbering counts the paragraphs of a kind, by its ticks, or else as the kind itself says. */
export function countsKind(of: Numbering, kind: string, own: readonly BasedKind[] = []): boolean {
  const seen = new Set<string>();
  let at: string | null = renamed(kind);
  while (at && !seen.has(at)) {
    seen.add(at);
    const said = of.kinds?.[at];
    if (said !== undefined) return said;
    const mine = own.find((k) => k.id === at);
    at = mine?.basedOn ? renamed(mine.basedOn) : null;
  }
  // All text that stands together is no passage of its own, as a poem is: where it is to be one, that is said.
  if (of.numbers === 'passages' && renamed(kind) === 'text') return false;
  return factsOf(kind, own).counted;
}

/**
 * Whether a numbering that reaches a text holds where a paragraph of it stands: as was said of the paragraph, or else
 * everywhere, but of one that holds only where it is turned on. Which of the paragraphs there it counts, their kinds say.
 * The numbers of places stand wherever they were put, but where they are turned off.
 */
export const isOnFor = (of: Numbering, p: Pick<ParagraphBlock, 'numberings'>): boolean =>
  p.numberings?.[of.id] ?? (of.numbers === 'places' || !of.chosen);

/**
 * Whether it holds for a paragraph and counts it: a kind that is not ticked is not counted, nor is what stands in a table
 * where that is not. Of places no kind is asked.
 */
export function holdsFor(
  of: Numbering,
  p: Pick<ParagraphBlock, 'name' | 'numberings'>,
  inTable = false,
  own: readonly BasedKind[] = [],
): boolean {
  if (of.numbers === 'places') return isOnFor(of, p);
  return isOnFor(of, p) && (!inTable || !!of.kinds?.[TABLES]) && countsKind(of, p.name, own);
}

// ---- numbers as they are written ----

/**
 * A count as it stands: what comes before the number, the number, how it is written, how many digits it has where it
 * began with a nought, and the sign before one that is less than nought.
 */
export interface Count {
  before: string;
  n: number;
  form: string;
  width: number;
  minus: string;
}

const DASH = /[-–—]/;
/** A number under nought: a hyphen or a minus sign that stands first, and nothing but digits after it. */
const UNDER_NOUGHT = /^([-\u2212])(\d+)$/;

/** The number that letters stand for in a form: 2 of `b`, 28 of `bb`, 4 of `iv`; nothing where they stand for none. */
function ofLetters(form: string, letters: string): number | null {
  if (!letters) return null;
  const low = letters.toLowerCase();
  if (form === 'a' || form === 'A') {
    if (!/^([a-z])\1*$/.test(low)) return null;
    return (low.length - 1) * 26 + low.charCodeAt(0) - 96;
  }
  const values: Record<string, number> = { i: 1, v: 5, x: 10, l: 50, c: 100, d: 500, m: 1000 };
  let n = 0;
  for (let k = 0; k < low.length; k++) {
    const value = values[low[k]];
    if (!value) return null;
    n += value < (values[low[k + 1]] ?? 0) ? -value : value;
  }
  return numberIn('i', n) === low ? n : null;
}

/** The number in one part of what was typed. `raised` where a letter after a number is what is raised, as at places. */
function readPart(part: string, form: string, raised: boolean): Count | null {
  if (form !== '1') {
    const n = ofLetters(form, part.trim());
    if (n !== null) return { before: '', n, form, width: 0, minus: '-' };
  }
  if (raised) {
    const lettered = /^(.*\d)([a-z]|[A-Z])$/.exec(part);
    if (lettered) {
      const as = lettered[2] === lettered[2].toLowerCase() ? 'a' : 'A';
      const n = ofLetters(as, lettered[2])!;
      return { before: lettered[1], n, form: as, width: 0, minus: '-' };
    }
  }
  const found = /^(.*?)(\d+)\D*$/s.exec(part);
  if (!found || !Number.isSafeInteger(Number(found[2]))) return null;
  const digits = found[2];
  const width = digits.length > 1 && digits[0] === '0' ? digits.length : 0;
  // Digits typed where the numbers are letters say which number it is.
  return {
    before: found[1],
    n: Number(digits),
    form: form === '1' || found[1] ? '1' : form,
    width,
    minus: '-',
  };
}

/**
 * What was typed, read for the count: of a range, what stands after its last dash. A hyphen is the sign of the number
 * only where the two are all that was typed. Nothing where there is no number in it.
 */
export function readNumber(typed: string, of: Numbering): Count | null {
  const [form, raised] = [formOf(of), of.numbers === 'places'];
  const read = (part: string) => readPart(part, form, raised);
  const [, minus, digits] = UNDER_NOUGHT.exec(typed.trim()) ?? [];
  if (minus) {
    const under = read(digits);
    return under && { ...under, n: -under.n, minus };
  }
  for (let at = typed.length - 1; at > 0; at--) {
    if (!DASH.test(typed[at])) continue;
    const [first, last] = [read(typed.slice(0, at).trim()), read(typed.slice(at + 1).trim())];
    if (first && last) return last;
    break;
  }
  return read(typed.trim());
}

export const writeNumber = ({ before, n, form, width, minus }: Count): string => {
  if (form !== '1' && n > 0) return before + numberIn(form, n);
  return `${before}${n < 0 ? minus : ''}${String(Math.abs(n)).padStart(width, '0')}`;
};

/** The number that comes after another in a numbering, as it was typed. Nothing where that has no number in it. */
export function numberAfter(typed: string, of: Numbering): string | null {
  const read = readNumber(typed, of);
  return read && writeNumber({ ...read, n: read.n + stepOf(of) });
}

const beginOf = (of: Numbering): Count =>
  readNumber(of.begin ?? '1', of) ?? { before: '', n: 1, form: formOf(of), width: 0, minus: '-' };

/** What a pattern says of a number: `%n` is the number, `%{id}` that of another numbering, `%%` the sign itself. */
export const patterned = (
  pattern: string | undefined,
  label: string,
  another: (id: string) => string,
): string =>
  !pattern || pattern === '%n'
    ? label
    : pattern.replace(/%(%|n|\{([^}]*)\})/g, (_, sign: string, id: string) =>
        sign === '%' ? '%' : sign === 'n' ? label : another(id),
      );

/** The ids of the numberings that a pattern names. */
export const namedIn = (pattern: string | undefined): string[] =>
  [...(pattern ?? '').matchAll(/%(?:%|\{([^}]*)\})/g)].flatMap((m) => (m[1] ? [m[1]] : []));

// ---- the units of a text ----

/** Which of the three texts something is of: the text itself, or the left or the right of two side by side. */
type Lane = 0 | 1 | 2;

/** Something in the text of an element that one of the numberings may give a number. */
export interface Unit {
  /** Which of the numberings, by its number among those of the document. */
  n: number;
  spot: Pick<Spot, 'steps' | 'at'>;
  /** Of a passage that has more paragraphs than one: the way to the last of them. */
  upto?: Step[];
  said: NumberSaid;
  /** Whether the numbering holds for the paragraph and counts it. */
  holds: boolean;
  /** Whether there is nothing in it to read. */
  blank: boolean;
  lane: Lane;
  /** Which passage it is of, by its number in the text. */
  run: number;
}

/** A numbering that reaches a text, with its number among those of the document. */
export interface Reaching {
  n: number;
  of: Numbering;
}

/** Whether a unit is counted: as was said of it by hand, or else by itself. */
export const isCounted = (of: Numbering, unit: Pick<Unit, 'said' | 'holds' | 'blank'>): boolean =>
  unit.said.counted ?? countsItself(of, unit);

/** The same of one of which nothing is said by hand. */
export const countsItself = (of: Numbering, { holds, blank }: Pick<Unit, 'holds' | 'blank'>) =>
  holds && (!blank || !!of.empty);

/** Whether the count goes on from a unit: it is counted, and what was typed there, if anything, has a number in it. */
export function isGoneOnFrom(of: Numbering, unit: Pick<Unit, 'said' | 'holds' | 'blank'>): boolean {
  const typed = unit.said.number?.trim();
  return isCounted(of, unit) && (!typed || !!readNumber(typed, of));
}

/** A line of a paragraph: where it begins, what is said of it, and whether there is nothing in it to read. */
interface LineIn {
  at: number;
  said: Readonly<Record<string, NumberSaid>>;
  blank: boolean;
  /** The places in it, and where they stand: all before something to read stand where the line begins. */
  places: { at: number; numbering: string; said: NumberSaid; first: boolean; group: number }[];
}

const NOTHING_SAID: Readonly<Record<string, NumberSaid>> = {};

const isRead = (i: Inline): boolean =>
  i.kind === 'text'
    ? !!i.text.trim()
    : i.kind !== 'linemark' && i.kind !== 'break' && i.kind !== 'place';

function linesIn(content: readonly Inline[]): LineIn[] {
  const out: LineIn[] = [];
  let at = 0;
  let group = 0;
  const begin = (): LineIn => ({ at, said: NOTHING_SAID, blank: true, places: [] });
  let line = begin();
  for (const i of content) {
    if (i.kind === 'break') {
      at++;
      out.push(line);
      line = begin();
      group++;
      continue;
    }
    if (i.kind === 'linemark') {
      if (at === line.at && i.numbers) line.said = i.numbers;
    } else if (i.kind === 'place') {
      line.places.push({
        at,
        numbering: i.numbering,
        said: i.said ?? {},
        first: line.blank,
        group,
      });
    } else {
      if (isRead(i)) {
        line.blank = false;
        group++;
      }
    }
    at += i.kind === 'text' ? i.text.length : 1;
  }
  out.push(line);
  return out;
}

/** A paragraph of a text, with the way to it. */
export interface ParagraphIn {
  p: ParagraphBlock;
  steps: Step[];
  inTable: boolean;
}

/** The paragraphs of a text, also those in tables, beside each other and beside images, in the order in which it is drawn. */
export function* paragraphsOf(
  blocks: readonly Block[],
  steps: readonly Step[] = [],
  inTable = false,
): Generator<ParagraphIn> {
  for (const [n, block] of blocks.entries())
    yield* within(block, [...steps, { block: n }], inTable);
}

function* within(block: Block, steps: Step[], inTable: boolean): Generator<ParagraphIn> {
  if (block.kind === 'paragraph') yield { p: block, steps, inTable };
  else if (block.kind === 'parallel') {
    yield* paragraphsOf(block.left, [...steps, { side: 0 }], inTable);
    yield* paragraphsOf(block.right, [...steps, { side: 1 }], inTable);
  } else if (block.kind === 'row')
    for (const [n, item] of block.items.entries())
      yield* within(item, [...steps, { of: n }], inTable);
  else if (block.kind === 'table')
    for (const [row, cells] of block.rows.entries())
      for (const [n, cell] of cells.entries())
        yield* paragraphsOf(cell.content, [...steps, { cell: [row, n] }], true);
}

/** The kinds that stand among others and part no passage. */
const isAmong = (kind: string, own: readonly BasedKind[]): boolean =>
  ['speaker', 'direction'].includes(baseOf(kind, own));

/**
 * What the numberings that reach a text may number in it, in the order it is counted. `heading` where the name of the
 * element is printed.
 */
export function unitsOf(
  blocks: readonly Block[],
  heading: boolean,
  reaching: readonly Reaching[],
  own: readonly BasedKind[] = [],
): Unit[] {
  const here = reaching.filter(({ of }) => of.numbers !== 'page-lines');
  if (!here.length) return [];
  const order = rankOf(here);
  const out: Unit[] = [];
  let run = 0;

  /** Units that stand at one place are counted in the order of what leans on what. */
  const put = (units: Unit[]) => {
    if (units.length > 1) units.sort((a, b) => order.get(a.n)! - order.get(b.n)!);
    out.push(...units);
  };

  if (heading) {
    const units: Unit[] = [];
    for (const { n, of } of here) {
      if (of.numbers === 'places' || of.numbers === 'passages' || !of.kinds?.[HEADINGS]) continue;
      const spot = { steps: ['name'] as Step[], at: 0 };
      units.push({ n, spot, said: {}, holds: !of.chosen, blank: false, lane: 0, run });
    }
    run++;
    put(units);
  }

  /** The paragraphs that stand in one text, one after another; what is no paragraph parts them, and a draft note is not there. */
  const paragraphs = (
    all: readonly { p: ParagraphBlock | null; steps: Step[] }[],
    lane: Lane,
    inTable: boolean,
  ) => {
    const list = all.filter(({ p }) => !p || !isDraft(p.name, own));
    const runs = runsOf(
      list.map(({ p }) => p),
      own,
    );
    /** Of each numbering that a run of plain text is parted by, whether it was on for the paragraph before. */
    const held = new Map<number, { run: number; on: boolean; part: number }>();
    /** The numberings of passages, with the unit that they were given last. */
    const begun = new Map<number, Unit>();
    for (const [k, { p, steps }] of list.entries()) {
      if (!p) continue;
      const lines = linesIn(p.content);
      const blank = lines.every((line) => line.blank);
      const passage = run + runs[k] * list.length;
      const atStart: Unit[] = [];
      const runIn = new Map<number, number>();
      for (const { n, of } of here) {
        const is = holdsFor(of, p, inTable, own);
        // Plain text is a passage where the numbering is on, and not all of the text that stands together.
        let part = passage;
        if (renamed(p.name) === 'text') {
          const on = isOnFor(of, p);
          const last = held.get(n);
          part = last && last.run === passage && last.on === on ? last.part : passage + k;
          held.set(n, { run: passage, on, part });
        }
        runIn.set(n, part);
        const unit = { n, holds: is, lane, run: part };
        if (of.numbers === 'passages') {
          const there = begun.get(n);
          if (there?.run === part) {
            there.upto = steps;
            continue;
          }
          if ((!is && !lines[0].said[of.id]) || (blank && !of.empty)) continue;
          const said = lines[0].said[of.id] ?? {};
          const made: Unit = { ...unit, spot: { steps, at: 0 }, said, blank: false };
          begun.set(n, made);
          atStart.push(made);
        } else if (of.numbers === 'paragraphs') {
          atStart.push({
            ...unit,
            spot: { steps, at: 0 },
            said: lines[0].said[of.id] ?? {},
            blank,
          });
        }
      }
      for (const [nth, line] of lines.entries()) {
        const first = nth ? [] : atStart;
        for (const { n, of } of here)
          if (of.numbers === 'lines')
            first.push({
              n,
              holds: holdsFor(of, p, inTable, own),
              lane,
              run: runIn.get(n)!,
              spot: { steps, at: line.at },
              said: line.said[of.id] ?? {},
              blank: line.blank,
            });
        let group = -1;
        let units = first;
        for (const place of line.places) {
          const found = here.find(({ of }) => of.id === place.numbering && of.numbers === 'places');
          if (!found) continue;
          if (!place.first && place.group !== group) {
            put(units);
            units = [];
          }
          group = place.group;
          units.push({
            n: found.n,
            holds: isOnFor(found.of, p),
            lane,
            run: runIn.get(found.n)!,
            spot: { steps, at: place.at },
            said: place.said,
            blank: false,
          });
        }
        put(units);
      }
    }
    run += (list.length + 1) * (list.length + 1);
  };

  const texts = (list: readonly Block[], steps: Step[], lane: Lane) => {
    let together: { p: ParagraphBlock | null; steps: Step[] }[] = [];
    const settle = () => {
      if (together.length) paragraphs(together, lane, false);
      together = [];
    };
    for (const [nth, block] of list.entries()) {
      const at: Step[] = [...steps, { block: nth }];
      if (block.kind === 'paragraph') {
        together.push({ p: block, steps: at });
        continue;
      }
      settle();
      if (block.kind === 'parallel') {
        texts(block.left, [...at, { side: 0 }], 1);
        texts(block.right, [...at, { side: 1 }], 2);
      } else if (block.kind === 'table') {
        cells(block, at, lane);
      } else if (block.kind === 'row') {
        for (const [k, item] of block.items.entries()) {
          if (item.kind === 'paragraph')
            paragraphs([{ p: item, steps: [...at, { of: k }] }], lane, false);
          else if (item.kind === 'table') cells(item, [...at, { of: k }], lane);
        }
      }
    }
    settle();
  };
  const cells = (table: Extract<Block, { kind: 'table' }>, at: Step[], lane: Lane) => {
    for (const [row, all] of table.rows.entries())
      for (const [nth, cell] of all.entries()) {
        const list = cell.content.map((p, k) => ({
          p: p.kind === 'paragraph' ? p : null,
          steps: [...at, { cell: [row, nth] as [number, number] }, { block: k }] as Step[],
        }));
        if (list.some(({ p }) => p)) paragraphs(list, lane, true);
      }
  };
  texts(blocks, [], 0);
  return out;
}

/**
 * Which passage each of some paragraphs that stand together is of, from nought: those of one kind, with the speakers and
 * the directions among them, as the bracket beside them has it (`runsIn` in `editor/base/shape.ts`).
 */
function runsOf(list: readonly (ParagraphBlock | null)[], own: readonly BasedKind[]): number[] {
  const out: number[] = new Array<number>(list.length).fill(0);
  let last = -1;
  let current: { kind: string; among: boolean } | null = null;
  let waiting: number[] = [];
  let parted = false;
  const settle = () => {
    if (!waiting.length) return;
    if (!current || current.among) {
      current = { kind: renamed(list[waiting[0]]!.name), among: true };
      last++;
    }
    for (const k of waiting) out[k] = last;
    waiting = [];
  };
  for (const [k, p] of list.entries()) {
    if (!p) {
      settle();
      current = null;
      parted = false;
      continue;
    }
    const kind = renamed(p.name);
    if (isAmong(kind, own)) {
      if (p.new && !parted) {
        settle();
        parted = true;
      }
      waiting.push(k);
      continue;
    }
    // `settle` changes it too, which the checker does not see.
    const on = current as { kind: string; among: boolean } | null;
    const goesOn = !!on && !on.among && on.kind === kind && !p.new && !parted;
    parted = false;
    if (!goesOn) {
      if (kind === 'text') settle();
      current = { kind, among: false };
      last++;
    }
    for (const w of waiting) out[w] = last;
    waiting = [];
    out[k] = last;
  }
  settle();
  return out;
}

/** The order in which numberings are counted at one place: each after those that it leans on, and else as they stand. */
function rankOf(here: readonly Reaching[]): Map<number, number> {
  const leansOn = ({ of }: Reaching) => {
    const ids = [...namedIn(of.text), ...namedIn(of.refers)];
    if (typeof of.again === 'object') ids.push(of.again.at);
    return here.filter((one) => ids.includes(one.of.id));
  };
  const out = new Map<number, number>();
  const going = new Set<number>();
  const visit = (one: Reaching) => {
    if (out.has(one.n) || going.has(one.n)) return;
    going.add(one.n);
    for (const other of leansOn(one)) visit(other);
    out.set(one.n, out.size);
  };
  for (const one of here) visit(one);
  return out;
}

// ---- the count ----

/** How far one numbering has counted in one of the three texts. */
interface Counted {
  count: Count | null;
  /** The count begins again at the next. */
  anew: boolean;
  /** The passage of the last that was counted. */
  run: number;
  /** The last number, as it is printed in a pattern and as a cross-reference says it. */
  label: string | null;
  refers: string;
  /** What a cross-reference to what comes after a place says: that of the last, also where what was typed there has no number in it. */
  last: string | null;
}

/**
 * How far all numberings of a document have counted, by their numbers in it: what is asked for the next text. Of two
 * that say the same, the same comes after.
 */
export type CountedTo = Readonly<Record<number, readonly [Counted, Counted, Counted]>>;

export const NOTHING_COUNTED: CountedTo = {};

/** The number of a unit. */
export interface NumberAt {
  /** Which numbering, by its number among those of the document. */
  n: number;
  spot: Pick<Spot, 'steps' | 'at'>;
  /** Its number; nothing where it is not counted. */
  label: string | null;
  /** What is printed; nothing where it is not. */
  printed: string | null;
  /** What a cross-reference to it says. */
  refers: string;
  position: NumberPosition;
  /** Something is said of it by hand. */
  set: boolean;
  /** It is counted as one with the one before. */
  joined: boolean;
  /** The count begins at it. */
  begins?: boolean;
  /** How it would be where nothing was said of just that by hand. */
  usually?: Usually;
}

/** Whether something is counted, whether its number is printed, and whether the count begins at it. */
export interface Usually {
  counted: boolean;
  shown: boolean;
  begins: boolean;
}

const fresh = (): Counted => ({
  count: null,
  anew: true,
  run: -1,
  label: null,
  refers: '',
  last: null,
});

/** Numbers that some units are to have, as those that were typed in the text: what is to be said of them by hand for that. */
export interface Wanted {
  number: ReadonlyMap<Unit, string>;
  /** Those of them to which the count does not come by itself, told here: it is as if theirs was typed. */
  said: Set<Unit>;
}

/**
 * The numbers of the units of one text (`unitsOf`), and how far the count has come after it. `reaching` are the
 * numberings that reach it.
 */
export function countText(
  units: readonly Unit[],
  reaching: readonly Reaching[],
  before: CountedTo = NOTHING_COUNTED,
  wanted?: Wanted,
): { numbers: NumberAt[]; after: CountedTo } {
  const numbers: NumberAt[] = [];
  const after: Record<number, [Counted, Counted, Counted]> = {};
  for (const key of Object.keys(before))
    after[+key] = before[+key].map((c) => ({ ...c })) as (typeof after)[number];
  for (const { n, of } of reaching) {
    after[n] ??= [fresh(), fresh(), fresh()];
    for (const lane of after[n]) {
      // A passage does not go over from one element to the next.
      lane.run = -1;
      if (of.again === 'element') lane.anew = true;
    }
  }
  const byNumber = new Map(reaching.map((one) => [one.n, one.of]));
  const all = reaching.map((one) => one.of);
  const ofPages = new Set(all.filter((of) => isOfPages(of, all)));
  /** The number that another numbering has come to, for one that names it: in the same of the three texts. */
  const another = (lane: Lane) => (id: string) => {
    const found = reaching.find((one) => one.of.id === id);
    return (found && after[found.n][lane].label) ?? '';
  };
  /** Has those that begin again at the numbers of one do so. */
  const beginAgain = (id: string, lane: Lane) => {
    for (const { n, of } of reaching)
      if (typeof of.again === 'object' && of.again.at === id)
        for (const [k, one] of after[n].entries()) if (!lane || k === lane) one.anew = true;
  };
  /** What stands in the text around two that stand side by side is said in those too. */
  const say = (n: number, lane: Lane, said: Partial<Counted>) => {
    for (const [k, one] of after[n].entries()) if (!lane || k === lane) Object.assign(one, said);
  };

  for (const unit of units) {
    const { n, spot, said, holds, lane, run } = unit;
    const of = byNumber.get(n);
    if (!of) continue;
    const at = after[n][lane];
    const position = said.position ?? positionOf(of);
    const set = Object.keys(said).length > 0;
    const told = { n, spot, position, set };
    const counted = countsItself(of, unit);
    if (!isCounted(of, unit)) {
      const usually = { counted, shown: false, begins: false };
      if (holds || set)
        numbers.push({ ...told, label: null, printed: null, refers: '', joined: false, usually });
      continue;
    }
    const begins = !at.count || at.anew || (of.again === 'passage' && at.run !== run);
    const isFirst = !at.count || (said.again ?? begins);
    let typed = said.number?.trim() ?? '';
    const want = wanted?.number.get(unit);
    if (want) {
      const comes = isFirst || !at.count ? beginOf(of) : at.count;
      // Of a count that begins again on each page only the pages know what it comes to.
      if (ofPages.has(of) || writeNumber(comes) !== want) wanted!.said.add(unit);
      typed = want;
    }
    if (said.joined && !typed && ofPages.has(of) && at.count) {
      Object.assign(at, { run, anew: false });
      continue;
    }
    if (said.joined && !typed && at.label !== null) {
      const words = said.shown ? patterned(of.text, at.label, another(lane)) : null;
      const usually = { counted, shown: false, begins: false };
      const { label, refers } = at;
      numbers.push({ ...told, label, printed: words, refers, joined: true, usually });
      Object.assign(at, { run, anew: false });
      say(n, lane, { last: at.refers });
      continue;
    }
    const read = typed ? readNumber(typed, of) : null;
    if (typed && !read) {
      const [words, refers] = [of.text, of.refers].map((as) => patterned(as, typed, another(lane)));
      const printed = said.shown === false ? null : words;
      const usually = { counted, shown: true, begins: false };
      numbers.push({ ...told, label: typed, printed, refers, joined: false, usually });
      say(n, lane, { last: refers });
      continue;
    }
    const count: Count = read ?? (isFirst || !at.count ? beginOf(of) : at.count);
    const label = typed || writeNumber(count);
    const shown = typed
      ? true
      : isFirst && of.first
        ? of.first === 'always'
        : count.n % everyOf(of) === 0;
    if (ofPages.has(of)) {
      // Only the pages know which number it is.
      Object.assign(at, { count, anew: false, run });
    } else {
      const refers = patterned(of.refers, label, another(lane));
      const printed = (said.shown ?? shown) ? patterned(of.text, label, another(lane)) : null;
      const usually = { counted, shown, begins };
      numbers.push({ ...told, label, printed, refers, joined: false, begins: isFirst, usually });
      Object.assign(at, { count: { ...count, n: count.n + stepOf(of) }, anew: false, run });
      say(n, lane, { label, refers, last: refers });
    }
    beginAgain(of.id, lane);
  }
  return { numbers, after };
}

/** Whether the count has come as far in one as in another, so that all after it is as it was. */
export function sameCounted(a: CountedTo, b: CountedTo): boolean {
  if (a === b) return true;
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every((n) => !!b[+n] && a[+n].every((one, lane) => sameLane(one, b[+n][lane])))
  );
}

/** Whether two say the same in all but the count itself, and in that. */
const sameLane = ({ count: a, ...one }: Counted, { count: b, ...other }: Counted): boolean =>
  sameIn(one, other) && (a === b || (!!a && !!b && sameIn(a, b)));

const sameIn = <T extends object>(a: T, b: T): boolean =>
  (Object.keys(a) as (keyof T)[]).every((key) => a[key] === b[key]);

// ---- the number of a place, for a cross-reference to it ----

/** A way through a text as numbers, by which one place is told to stand before another. */
const wayOf = (steps: readonly Step[]): number[] =>
  steps.flatMap((step) => (typeof step === 'string' ? [-1] : Object.values(step).flat()));

/** Which of two places in a text stands first: less than nought where that is the first of them. */
export function compareSpots(a: Pick<Spot, 'steps' | 'at'>, b: Pick<Spot, 'steps' | 'at'>): number {
  const [x, y] = [wayOf(a.steps), wayOf(b.steps)];
  for (let k = 0; k < Math.min(x.length, y.length); k++) if (x[k] !== y[k]) return x[k] - y[k];
  // What stands in a paragraph, as a note, is after its beginning.
  return x.length - y.length || a.at - b.at;
}

const laneOf = (steps: readonly Step[]): Lane => {
  const side = steps.find((step) => typeof step === 'object' && 'side' in step) as
    { side: number } | undefined;
  return side ? ((side.side + 1) as Lane) : 0;
};

/** Whether a numbering holds for the paragraph that a letter of a text is in: of one that only the pages count, that has its number there. */
export function holdsAt(
  of: Numbering,
  blocks: readonly Block[],
  spot: Pick<Spot, 'steps' | 'at'>,
  own: readonly BasedKind[] = [],
): boolean {
  const way = wayOf(calledFrom(spot).steps).join();
  for (const { p, steps, inTable } of paragraphsOf(blocks))
    if (wayOf(steps).join() === way) return holdsFor(of, p, inTable, own);
  return false;
}

/** Of a place in a note, in which nothing is counted, where the note is called from; any other as it is. */
function calledFrom(spot: Pick<Spot, 'steps' | 'at'>): Pick<Spot, 'steps' | 'at'> {
  for (const [nth, step] of spot.steps.entries())
    if (typeof step === 'object' && 'note' in step)
      return { steps: spot.steps.slice(0, nth), at: step.note };
  return spot;
}

/**
 * What a cross-reference to a letter of a text says of a numbering: that of the line, the paragraph or the passage which the
 * letter is in, also where its number is not shown; and of places that of the last before the letter or at it, also in
 * a text before this one. Words in a note have that of what the note is called from. Nothing where there is no such number,
 * and where only the pages know it (`isOfPages`): `all` are the numberings that reach the text.
 *
 * `units` are those of the text, `numbers` what they came to and `before` how far the count had come (`countText`).
 */
export function refersAt(
  {
    units,
    numbers,
    before,
  }: Record<'units', readonly Unit[]> & {
    numbers: readonly NumberAt[];
    before: CountedTo;
  },
  { n, of }: Reaching,
  letter: Pick<Spot, 'steps' | 'at'>,
  all: readonly Numbering[] = [],
): string | null {
  if (isReferredOnPages(of, all)) return null;
  const spot = calledFrom(letter);
  const lane = laneOf(spot.steps);
  const isIt = (one: { n: number }) => one.n === n;
  if (of.numbers === 'places') {
    const last = numbers.findLast((one) => {
      const its = laneOf(one.spot.steps);
      return (
        isIt(one) &&
        one.label !== null &&
        (!its || its === lane) &&
        compareSpots(one.spot, spot) <= 0
      );
    });
    return last ? last.refers : (before[n]?.[lane].last ?? null);
  }
  const unit = units.findLast((one) => {
    if (!isIt(one) || laneOf(one.spot.steps) !== lane) return false;
    // A passage is of paragraphs that stand together; what stands in another text, as in a cell, is not among them.
    const { steps } = one.spot;
    if (steps.length !== spot.steps.length) return false;
    const begins = compareSpots(one.spot, spot) <= 0;
    const upto = one.upto ?? steps;
    return begins && compareSpots({ steps: spot.steps, at: 0 }, { steps: upto, at: 0 }) <= 0;
  });
  const found = unit && numbers.find((one) => isIt(one) && !compareSpots(one.spot, unit.spot));
  return found && found.label !== null ? found.refers : null;
}
