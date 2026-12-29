/**
 * Numbers that were typed in a text, found by one of them that is given: what is looked for follows from that one alone.
 *
 * - The same signs about a number of the same shape, with the same formatting: `[1094a]` finds `[1094b]`, and a small raised
 *   `16` the raised numbers and none of the years. A number of letters is found by its signs in the same way, `(b)` by `(a)`.
 * - Where there is no number in it, that sign itself, as a stroke or a star.
 *
 * Which of those found follow each other in order is told by what each says and the ones about it, so that a year among the
 * verses is passed over and a chapter that begins anew is not. Nothing here changes a text (`placesForTyped`).
 */

import type { Numbering, NumberSaid } from '$lib/api/numberings';
import type { Spot, Step } from '$lib/api/pages';
import type { Block, Inline, InlineText } from '$lib/api/text';
import { isDraft, type BasedKind } from '$lib/project/model/families';
import { longOf } from '$lib/project/model/in-lines';
import {
  compareSpots,
  countsFor,
  countText,
  NOTHING_COUNTED,
  paragraphsOf,
  readNumber,
  standingIn,
  stepOf,
  unitsOf,
  type Found,
  type ParagraphIn,
  type Reaching,
  type Unit,
} from '$lib/project/model/numberings';
import { sameWay } from '$lib/project/model/spots';
import { linemark } from '$lib/project/model/text';

/** What is looked for. */
export interface Like {
  /** What stands right before the number and right after it. Without a number, the sign itself, and nothing. */
  before: string;
  after: string;
  /** The shape of the number, as an expression that finds it; nothing where there is none. */
  number: string | null;
  /** How the number looks, or the sign: by what the words of a text have, as few signs. */
  look: string;
}

/** What stands in a paragraph for what is no letter: a break, what is no part of the words, and anything else. */
const [BREAK, NOTHING, THING] = ['\n', '\0', '\uFFFC'];

/** The letters of a paragraph, each at its place, with how they look. */
interface Letters {
  text: string;
  /** Stretches of letters that look the same, one after the other. */
  looks: { from: number; to: number; look: string }[];
}

/** What is said of words that is no look of theirs. */
const NO_LOOK = new Set(['target', 'found', 'lang', 'link']);

const lookOf = (marks: InlineText['marks']): string =>
  JSON.stringify(
    Object.entries(marks)
      .filter(([name]) => !NO_LOOK.has(name))
      .sort(([a], [b]) => (a < b ? -1 : 1)),
  );

const PLAIN = lookOf({});

function lettersOf(content: readonly Inline[]): Letters {
  let text = '';
  const looks: Letters['looks'] = [];
  for (const i of content) {
    const from = text.length;
    if (i.kind === 'text') {
      text += i.text;
      const look = lookOf(i.marks);
      const last = looks.at(-1);
      if (last?.to === from && last.look === look) last.to = text.length;
      else looks.push({ from, to: text.length, look });
    } else
      text += i.kind === 'break' ? BREAK : ['linemark', 'place'].includes(i.kind) ? NOTHING : THING;
  }
  return { text, looks };
}

/** A number in some letters: figures, with a letter or more after them, and more of the same, as in 1094a1, 3:16 and 4–6. */
const NUMBER = /\d+(?:\p{L}{1,2}(?!\p{L}))?(?:[:.,\-–—]?\d+(?:\p{L}{1,2}(?!\p{L}))?)*/u;
/** A number of letters, between signs: a, B, iv. */
const LETTERS = /^([^\p{L}\p{N}\s]*)(\p{L}|[ivxlcdm]+|[IVXLCDM]+)([^\p{L}\p{N}\s]*)$/u;
/** Whether some letters are a number: one letter, or a Roman number. */
const isNumeral = (letters: string) =>
  letters.length === 1 || readNumber(letters, { id: '', numbers: 'lines', form: 'i' }) !== null;
/** So long can a sign be that stands for a number: longer, it is words. */
const SIGN = /^[^\p{L}\p{N}\s]{1,8}$/u;

/** Words as an expression that finds them. A hyphen means nothing outside brackets, and with the flag `u` it may not be escaped there. */
const literal = (words: string) =>
  words.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&').replace(/\s+/g, '\\s+');

/** The shape of a number: figures for figures, letters for letters, and every sign between them itself. */
const shapeOf = (number: string): string =>
  number.replace(/\d+|\p{Ll}+|\p{Lu}+|[^\p{L}\p{N}]/gu, (part) =>
    /\d/.test(part)
      ? '\\d+'
      : /\p{Ll}/u.test(part)
        ? '\\p{Ll}{1,2}'
        : /\p{Lu}/u.test(part)
          ? '\\p{Lu}{1,2}'
          : literal(part),
  );

const isSpace = (sign: string | undefined) => !!sign && /[ \t\u00a0]/.test(sign);

/** What is looked for, by what stands from one place in a paragraph to another; nothing where that is no number with signs about it, and no sign. */
export function likeAt(content: readonly Inline[], from: number, to: number): Like | null {
  const { text, looks } = lettersOf(content);
  while (from < to && isSpace(text[from])) from++;
  while (from < to && isSpace(text[to - 1])) to--;
  const typed = text.slice(from, to);
  if (!typed || typed.length > 40 || /[\n\0\uFFFC]/.test(typed)) return null;
  const lookAt = (at: number) => looks.find((one) => one.from <= at && at < one.to)?.look ?? PLAIN;
  const found = NUMBER.exec(typed);
  if (found) {
    const [before, after] = [
      typed.slice(0, found.index),
      typed.slice(found.index + found[0].length),
    ];
    // A word may stand before a number, as in *v. 16*, but what has more words than that is a text with a number in it.
    if (!/^[^\s\d]*\s?$/u.test(before) || !/^\s?[^\s\d\p{L}]*$/u.test(after)) return null;
    return { before, after, number: shapeOf(found[0]), look: lookAt(from + found.index) };
  }
  const letters = LETTERS.exec(typed);
  const isSet = letters && (letters[1] || letters[3] || lookAt(from) !== PLAIN);
  if (isSet && isNumeral(letters[2])) {
    const [, before, number, after] = letters;
    const cases = number === number.toLowerCase() ? '\\p{Ll}+' : '\\p{Lu}+';
    return { before, after, number: cases, look: lookAt(from + before.length) };
  }
  return SIGN.test(typed) ? { before: typed, after: '', number: null, look: lookAt(from) } : null;
}

/** Something typed that was found: from which letter to which it goes out of the text, with a space that it stood by. */
export interface Typed {
  element: string;
  steps: Step[];
  at: number;
  to: number;
  /** The number in it; empty where a sign stands for one. */
  number: string;
  /** All that was typed, and some words before it and after it. */
  words: string;
  before: string;
  after: string;
}

/** What was typed from one place to another, with what goes out of the text with it. */
function typedAt(text: string, from: number, to: number, number: string) {
  const around = (words: string) =>
    words
      .replace(/[\0\uFFFC]/g, '')
      .replace(/\n/g, ' ')
      .replace(/\s+/g, ' ');
  const said = {
    number,
    words: text.slice(from, to),
    before: around(text.slice(Math.max(0, from - 60), from)),
    after: around(text.slice(to, to + 60)),
  };
  let [at, end] = [from, to];
  while (isSpace(text[end])) end++;
  const isLast = end >= text.length || text[end] === BREAK;
  const isParted = !from || isSpace(text[from - 1]) || [BREAK, NOTHING].includes(text[from - 1]);
  if (isLast) while (isSpace(text[at - 1])) at--;
  // Of the two spaces that it stood between one is enough.
  else if (!isParted) end = to;
  return { at, to: end, from, ends: to, ...said };
}

/** What is like that in one paragraph, in its order. */
export function foundIn(content: readonly Inline[], like: Like) {
  const { text, looks } = lettersOf(content);
  const out: ReturnType<typeof typedAt>[] = [];
  const { before, after, number, look } = like;
  const isLetter = (sign: string | undefined) => !!sign && /[\p{L}\p{N}]/u.test(sign);
  const [opens, closes] = [before, after].map((signs) => literal(signs));
  const finds = new RegExp(number ?? literal(before), 'gu');
  for (const one of looks) {
    if (one.look !== look) continue;
    for (const { 0: found, index } of text.slice(one.from, one.to).matchAll(finds)) {
      const [from, to] = [one.from + index, one.from + index + found.length];
      if (number === null) {
        out.push(typedAt(text, from, to, ''));
        continue;
      }
      if (/^\p{L}/u.test(found) && !isNumeral(found)) continue;
      // What looks otherwise is another word, though it stands close.
      const last = text.slice(Math.max(one.from, from - 2), from);
      const next = text.slice(to, Math.min(one.to, to + 2));
      const goesOn = isLetter(next[0]) || (!after && /^[:.,\-–—]\d/.test(next));
      if (isLetter(last.at(-1)) || goesOn || (!before && /\d[:.,\-–—]$/.test(last))) continue;
      // A little more than they are long, since more spaces than one may stand where one was selected.
      const [over, under] = [before, after].map((signs) => signs.length + 8);
      const opened = before
        ? new RegExp(`${opens}$`, 'u').exec(text.slice(Math.max(0, from - over), from))
        : [''];
      const closed = after ? new RegExp(`^${closes}`, 'u').exec(text.slice(to, to + under)) : [''];
      if (!opened || !closed) continue;
      const begins = from - opened[0].length;
      if (/^\p{L}/u.test(before) && isLetter(text[begins - 1])) continue;
      out.push(typedAt(text, begins, to + closed[0].length, found));
    }
  }
  // Two that share a sign, as 3 and 4 in *|3|4|*, cannot both have it; and a space between two goes with the first.
  let so = 0;
  return out
    .sort((a, b) => a.from - b.from)
    .flatMap(({ from, ends, ...one }) => {
      if (from < so) return [];
      const at = Math.max(one.at, so);
      so = Math.max(ends, one.to);
      return [{ ...one, at }];
    });
}

/** The text of an element, with the kinds of the document that it is of: those of the program alone where none are said. */
interface TextOf {
  element: string;
  blocks: readonly Block[];
  own?: readonly BasedKind[];
}

/**
 * What is like that in the texts of some elements, but in the paragraphs that the numbering is not on for, and in draft
 * notes. `on` of a text is whether the numbering is on as it begins (`onBefore`): where that is not said, it is.
 */
export function findLike(
  texts: readonly (TextOf & { on?: boolean })[],
  like: Like,
  of: Pick<Numbering, 'id'> | null = null,
): Typed[] {
  const out: Typed[] = [];
  for (const { element, blocks, own, on: before = true } of texts)
    for (const { p, steps, on } of standingIn(blocks, of ?? { id: '' }, before)) {
      if (isDraft(p.name, own) || !on) continue;
      for (const one of foundIn(p.content, like)) out.push({ element, steps, ...one });
    }
  return out;
}

// ---- which of them follow each other ----

/** How numbers are written that are letters: as Roman ones where one of them has more letters than one. */
const letterForm = (numbers: readonly string[]): string =>
  numbers.some((number) => /^\p{L}{2,}$/u.test(number)) ? 'i' : 'a';

/** A number as those in it, one after the other: 1094 and 1 of 1094a, 3 and 16 of 3:16. */
function partsOf(typed: string, letters: string): number[] {
  const parts = typed.match(/\d+|\p{L}+/gu) ?? [];
  const valueOf = (part: string) => {
    if (/\d/.test(part)) return Number(part);
    const form = part === part.toLowerCase() ? letters : letters.toUpperCase();
    return readNumber(part, { id: '', numbers: 'lines', form })?.n ?? 0;
  };
  return parts.map(valueOf);
}

/** The first and the last number of a range, which are one where it is none. */
function endsOf(typed: string, letters: string): { first: number[]; last: number[] } {
  const [first, last] = typed.split(/[-–—]/, 2).map((part) => partsOf(part, letters));
  return { first, last: last?.length ? last : first };
}

const isBegun = (rest: readonly number[]) => rest.every((n) => n === 1);

/**
 * How far one is from being the one after another: nought where it is that. One that is far from it is passed over, where
 * the next that is not far comes soon. `alone` is said of one that nothing led to, as a year before the first verse.
 */
function away(
  from: readonly number[],
  to: readonly number[],
  step: number,
  alone: boolean,
): number {
  const at = to.findIndex((n, k) => n !== from[k]);
  if (at < 0) return 2;
  const more = to[at] - (from[at] ?? 0);
  const isLast = at === to.length - 1;
  if (isBegun(to.slice(at + 1)) && (more === 1 || (isLast && more === step))) return 0;
  if (more > 0) return more <= 5 * step ? 0.8 : 1.5;
  // It begins again, as the verses of the next chapter.
  const begins = isBegun(to) || (isLast && to[at] <= step);
  return !begins ? 2 : alone && !isBegun(from) ? 1.2 : 0.3;
}

/** So many of those before one are looked at for that which it comes after. */
const BACK = 60;

/**
 * Which of some numbers, in the order that they stand in, follow each other: as many as can, with as few that are left out or
 * begin again as can be. One in which there is no number follows whatever is before it.
 */
export function followingOf(numbers: readonly string[], of?: Numbering): boolean[] {
  const letters = of?.form && of.form !== '1' ? of.form.toLowerCase() : letterForm(numbers);
  const ends = numbers.map((number) => endsOf(number, letters));
  const steps = new Map<number, number>();
  for (const [n, { first }] of ends.entries()) {
    const last = ends[n - 1]?.last;
    const more = last?.length === first.length ? (first.at(-1) ?? 0) - (last.at(-1) ?? 0) : 0;
    if (more > 0) steps.set(more, (steps.get(more) ?? 0) + 1);
  }
  const [usual, times] = [...steps].reduce((a, b) => (b[1] > a[1] ? b : a), [1, 1]);
  const step = times > 1 ? usual : Math.abs(of ? stepOf(of) : 1);
  const best: { score: number; before: number }[] = [];
  let end = -1;
  for (const [n, { first }] of ends.entries()) {
    let [score, before] = [1, -1];
    for (let k = n - 1; first.length && k >= Math.max(0, n - BACK); k--) {
      if (!ends[k].last.length) continue;
      const its = best[k].score + 1 - away(ends[k].last, first, step, best[k].before < 0);
      if (its > score) [score, before] = [its, k];
    }
    best.push({ score, before });
    if (first.length && (end < 0 || score > best[end].score)) end = n;
  }
  const out = ends.map(({ first }) => !first.length);
  for (let n = end; n >= 0; n = best[n].before) out[n] = true;
  return out;
}

// ---- which number each becomes ----

/** The text of an element, for the count: with the numberings that reach it, and what in it they number. */
export interface TextCounted extends TextOf {
  reaching: readonly Reaching[];
  /** What was found in it as the document was counted (`unitsOf`). */
  found: Pick<Found, 'units' | 'stands'>;
  /** It is not in the document that is counted: what the count comes to in it is not known. */
  apart?: boolean;
}

/** A place in a text. */
type Place = Pick<Spot, 'steps' | 'at'>;

/** What becomes of something typed: its number, and what must be said of that by hand for it to be so. */
export interface Becomes {
  /** Nothing where only the pages know it. */
  label: string | null;
  /** What is in it and is nothing is to be said no more. */
  said: NumberSaid | null;
  /** Where that is said, once all that was typed is gone: at its passage, its paragraph or its line, or where it stood. */
  at: Place;
}

/**
 * Which number each of some that were typed becomes in a numbering, as the texts of the document are counted with all of
 * them in it. What was typed is said by hand only where the count comes to another number by itself. `texts` are those of
 * the whole document in its order, and others that something was typed in. One that nothing can have is not in what is given.
 */
export function becomingOf(
  texts: readonly TextCounted[],
  numbering: Reaching,
  typed: readonly Typed[],
): Map<Typed, Becomes> {
  const { n, of } = numbering;
  const isOfPage = of.numbers === 'page-lines';
  const byElement = grouped(typed, (one) => one.element);
  const out = new Map<Typed, Becomes>();
  let counted = NOTHING_COUNTED;
  for (const { element, blocks, own = [], reaching, found: before, apart } of texts) {
    const here = byElement.get(element) ?? [];
    let found = before;
    const wanted = { number: new Map<Unit, string>(), said: new Set<Unit>() };
    const its = new Map<Typed, { unit: Unit; at: Place }>();
    const last = apart ? NOTHING_COUNTED : counted;
    if (here.length) {
      const isNamed = before.units.some(({ spot }) => spot.steps[0] === 'name');
      const made = withPlaces(blocks, here, of);
      found = unitsOf(made.blocks, isNamed, reaching, own, last);
      // The lines of the page are not known, but a line of the text begins one.
      const asLines = [{ n, of: { ...of, numbers: 'lines' as const } }];
      const mine = isOfPage
        ? unitsOf(made.blocks, false, asLines, own, last).units
        : found.units.filter((unit) => unit.n === n);
      const unitFor = whichHas(made.blocks, mine, of, own);
      for (const [one, spot] of made.at) {
        const unit = unitFor(spot, one.number);
        if (!unit) continue;
        const isIn = isOfPage && compareSpots(unit.spot, spot) <= 0;
        its.set(one, { unit, at: isIn ? spot : unit.spot });
        if (one.number) wanted.number.set(unit, one.number);
        // Of a kind that is not counted, it is counted where a number was typed.
        if (!unit.holds && one.number) unit.said = { ...unit.said, counted: true };
      }
    }
    const { numbers, after } = countText(found, reaching, last, wanted);
    if (!apart) counted = after;
    const isKnown = !apart && !isOfPage && of.again !== 'page';
    for (const [one, { unit, at }] of its) {
      const label = numbers.find((number) => number.n === n && number.spot === unit.spot)?.label;
      // Of several in one line, or in one passage, the last is what it becomes. On the pages each may have a line of its own.
      const number = isOfPage ? one.number : wanted.number.get(unit);
      const isSaid = number && (apart || isOfPage || wanted.said.has(unit));
      const said: NumberSaid = {
        // What was said by hand of its number before is so no more.
        ...(number && unit.said.number ? { number: undefined } : {}),
        ...(number && unit.said.joined ? { joined: undefined } : {}),
        ...(isSaid ? { number } : {}),
        ...(!unit.holds && one.number ? { counted: true } : {}),
      };
      out.set(one, {
        label: isKnown ? (label ?? null) : one.number || null,
        said: Object.keys(said).length ? said : null,
        at,
      });
    }
  }
  if (out.size === typed.length) return out;
  // What nothing can have stays in the text, and the text is counted with it.
  const left = typed.filter((one) => out.has(one));
  return becomingOf(texts, numbering, left);
}

const wayOf = (steps: readonly Step[]) => JSON.stringify(steps);

/** Whether a paragraph is one of those of a passage. */
const isOf = ({ spot, upto }: Unit, steps: Step[]) =>
  steps.length === spot.steps.length &&
  compareSpots(spot, { steps, at: 0 }) <= 0 &&
  compareSpots({ steps, at: 0 }, { steps: upto ?? spot.steps, at: 0 }) <= 0;

/** Whether one paragraph stands right after another in the same text. */
function isNext(steps: readonly Step[], after: readonly Step[]): boolean {
  const [last, before] = [steps.at(-1), after.at(-1)];
  return (
    typeof last === 'object' &&
    typeof before === 'object' &&
    'block' in last &&
    'block' in before &&
    last.block === before.block + 1 &&
    sameWay(steps.slice(0, -1), after.slice(0, -1))
  );
}

const isBlank = (content: readonly Inline[]): boolean =>
  content.every((i) =>
    i.kind === 'text' ? !i.text.trim() : ['linemark', 'break', 'place'].includes(i.kind),
  );

/**
 * Tells which passage, paragraph or line has a number that was typed at a place, once it is gone from there: the one that the
 * place is in. Where nothing is left in that, as where the number stood on a line of its own, it is the one that comes right
 * after. Passed over between them is what is empty, and what the numbering does not count: a paragraph of a kind that is not
 * ticked in it, and what is not printed. Nothing where the one that comes then is not counted, as where the numbering is not on.
 */
function whichHas(
  blocks: readonly Block[],
  units: readonly Unit[],
  of: Numbering,
  own: readonly BasedKind[],
): (place: Place, number: string) => Unit | undefined {
  const byWay = grouped(units, ({ spot }) => wayOf(spot.steps));
  if (of.numbers === 'places')
    return ({ steps, at }) => byWay.get(wayOf(steps))?.find((unit) => unit.spot.at === at);
  const all: ParagraphIn[] = [...paragraphsOf(blocks)];
  const nth = new Map(all.map(({ steps }, n) => [wayOf(steps), n]));
  const isCounted = ({ said, holds, blank }: Unit) =>
    said.counted ?? (holds && (!blank || !!of.empty));
  const isPassed = ({ p, inTable }: ParagraphIn) => !countsFor(of, p, inTable, own);
  return ({ steps, at }, number) => {
    let n = nth.get(wayOf(steps))!;
    const here = byWay.get(wayOf(steps)) ?? [];
    const its =
      of.numbers === 'passages'
        ? units.findLast((unit) => isOf(unit, steps))
        : here.findLast((unit) => unit.spot.at <= at);
    if (its && (isCounted(its) || (number && !its.holds && !its.blank))) return its;
    if (its ? !its.blank : !isBlank(all[n].p.content)) return undefined;
    let after = here.filter((unit) => unit.spot.at > at);
    for (;;) {
      const next = after.find((unit) => !unit.blank || isCounted(unit));
      if (next && isCounted(next)) return next;
      if (next && !isPassed(all[n])) return undefined;
      n++;
      if (n === all.length || !isNext(all[n].steps, all[n - 1].steps)) return undefined;
      after = byWay.get(wayOf(all[n].steps)) ?? [];
      // Words that are no passage.
      if (!after.length && !isBlank(all[n].p.content) && !isPassed(all[n])) return undefined;
    }
  };
}

function grouped<T>(all: Iterable<T>, by: (one: T) => string): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const one of all) {
    const those = out.get(by(one));
    if (those) those.push(one);
    else out.set(by(one), [one]);
  }
  return out;
}

/** What is in a paragraph, with its first line said to be numbered, where nothing is said of that. */
function numbered(content: readonly Inline[], id: string): Inline[] {
  const [first, ...rest] = content;
  const { kind: _, ...said } = first?.kind === 'linemark' ? first : linemark();
  const numbers = { ...said.numbers, [id]: { counted: true, ...said.numbers?.[id] } };
  return [linemark({ ...said, numbers }), ...(first?.kind === 'linemark' ? rest : content)];
}

/**
 * A text with what was typed in it gone, and with places in its stead where the numbering is one of those; and where each stands
 * then. Of a kind that is no passage, a paragraph is one where a number was typed in it.
 */
function withPlaces(blocks: readonly Block[], typed: readonly Typed[], of: Numbering) {
  const at = new Map<Typed, { steps: Step[]; at: number }>();
  const contents = new Map<object, Inline[]>();
  const byWay = grouped(typed, (one) => wayOf(one.steps));
  for (const { p, steps } of paragraphsOf(blocks)) {
    const here = byWay.get(wayOf(steps));
    if (!here) continue;
    const content: Inline[] = [];
    let so = 0;
    let long = 0;
    const put = (i: Inline) => {
      content.push(i);
      long += longOf(i);
    };
    let left = [...here];
    for (const i of p.content) {
      if (i.kind !== 'text') {
        put(i);
        so++;
        continue;
      }
      let done = 0;
      for (const one of left) {
        const [from, to] = [one.at - so, one.to - so];
        if (from >= i.text.length) break;
        if (from >= done && from >= 0) {
          if (from > done) put({ ...i, text: i.text.slice(done, from) });
          at.set(one, { steps, at: long });
          if (of.numbers === 'places') put({ kind: 'place', numbering: of.id });
        }
        // What was typed may go on in words that look otherwise.
        done = Math.min(i.text.length, Math.max(done, to));
      }
      if (done < i.text.length) put({ ...i, text: i.text.slice(done) });
      so += i.text.length;
      left = left.filter((one) => one.to > so);
    }
    const isPassage = of.numbers === 'passages' && here.some((one) => one.number);
    contents.set(p, isPassage ? numbered(content, of.id) : content);
  }
  const block = (b: Block): Block => {
    if (b.kind === 'paragraph') {
      const content = contents.get(b);
      return content ? { ...b, content } : b;
    }
    if (b.kind === 'parallel') return { ...b, left: b.left.map(block), right: b.right.map(block) };
    if (b.kind === 'row') return { ...b, items: b.items.map(block) };
    if (b.kind !== 'table') return b;
    const cell = (c: (typeof b.rows)[number][number]) => ({ ...c, content: c.content.map(block) });
    return { ...b, rows: b.rows.map((row) => row.map(cell)) };
  };
  return { blocks: blocks.map(block), at };
}

/** A numbering for what was typed, as it was: with its signs about each number, and with letters where those were. */
export function numberingFor(like: Like, numbers: readonly string[]): Omit<Numbering, 'id'> {
  const signs = (words: string) => words.replaceAll('%', '%%');
  const { before, after, number } = like;
  const text = number === null ? '%n' : `${signs(before)}%n${signs(after)}`;
  const [first = ''] = numbers;
  const form = letterForm(numbers);
  return {
    numbers: 'places',
    ...(text === '%n' ? {} : { text }),
    ...(/^\p{L}+$/u.test(first)
      ? { form: first === first.toLowerCase() ? form : form.toUpperCase() }
      : {}),
  };
}
