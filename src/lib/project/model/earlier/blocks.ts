/**
 * The texts of v0.1.0, in which a quotation, verse, a part of a script and a list were blocks of their own with others in them.
 * Now a text is paragraphs, each of a kind, and what stood in another stands by itself, one step in where it was in a list.
 *
 * - A quotation is paragraphs of the kind *Quotation*, one in another a step in; what had a kind of its own in it keeps that.
 * - A line of verse is a paragraph, a line, a speaker or a direction, numbered as the verse was.
 * - A point of a list is a paragraph too, as deep as its list stood. What else was in the point comes after it, a step in. A
 *   number that would no longer come by itself is given to the point by hand.
 * - Beside another text only paragraphs can stand now. The two are parted where an image, a table or an equation stood in one
 *   of them, which then stands between; all of it stands in the order in which it was read.
 *
 * A passage that held paragraphs, as for some hours after v0.1.0, says what it said of their numbers of each of them.
 */

import * as Y from 'yjs';
import { isOfTheFirst } from '../form';
import { heldBy, type Held, type Part } from '../made-alike';
import { PointsCounted, type PointLike } from '../points';
import type { Batch } from './batch';
import { linesOf, numbered, type Before } from './lines';
import type { Text } from './text';

const SCRIPT_PARTS = ['scene', 'action', 'character', 'dialogue', 'parenthetical', 'transition'];

const elementsOf = (holder: Y.XmlFragment | Y.XmlElement): Y.XmlElement[] =>
  (holder.toArray() as unknown[]).filter(
    (part): part is Y.XmlElement => part instanceof Y.XmlElement,
  );
const word = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const stepsIn = (n: number): number => Math.max(0, Math.min(8, Math.round(n) || 0));

/** A verse that was numbered: from which number, and at which one was printed. */
interface Verse {
  start: number;
  by: number;
}

/** A paragraph or a thing as it stands now, with what it was. */
interface Now {
  held: Extract<Held, { name: string }>;
  was: Y.XmlElement;
  /** How many parts stand in it before those that it had. */
  before: number;
  verse?: Verse;
  /** Of two texts side by side: what stands in them. */
  of?: Now[];
}

/** Where something stood. */
interface In {
  quotes: number;
  indent: number;
}

/** What a paragraph is made of: its kind and its steps in, and the words of what it was. */
const paragraphOf = (was: Y.XmlElement, kind: string, indent: number): Now => ({
  held: {
    name: 'paragraph',
    attrs: [
      ['indent', stepsIn(indent)],
      ['kind', kind],
    ],
    parts: (was.toArray() as Part[]).map((part) => heldBy(part)),
  },
  was,
  before: 0,
});

/** Has a paragraph say something more. */
function say(now: Now, said: Record<string, unknown>) {
  const more = Object.entries(said).filter(([, value]) => value !== null && value !== undefined);
  now.held.attrs = [...now.held.attrs, ...more].sort(([a], [b]) => (a < b ? -1 : 1));
}

/** Has the first line of a paragraph say something. */
function sayOfLine(now: Now, said: [string, unknown][]) {
  now.held.parts.unshift({ name: 'linemark', attrs: said, parts: [] });
  now.before++;
}

/** What a paragraph said of its one line itself, in the hours in which passages held paragraphs. */
const OF_LINE = ['counted', 'hidden', 'margin', 'number'];
const isSaid = ([name, value]: [string, unknown]): boolean =>
  value !== null && value !== undefined && value !== '' && !(name === 'counted' && value === true);

/** The blocks of one of the texts that stand together, gone through in their order. */
class Going {
  readonly #text: Text;
  /** The points of lists as they are counted now. */
  readonly #points: PointsCounted;

  constructor(text: Text) {
    this.#text = text;
    this.#points = new PointsCounted(text.own);
  }

  /** A paragraph of now that is gone past. */
  past(block: Y.XmlElement) {
    if (block.nodeName !== 'paragraph') return void this.#points.other();
    const [line] = linesOf(block);
    this.#points.next({
      kind: word(block.getAttribute('kind')) || 'text',
      indent: stepsIn(Number(block.getAttribute('indent'))),
      isNew: (block.getAttribute('new') as unknown) === true,
      given: word(line.mark?.getAttribute('number')),
    });
  }

  #paragraph(was: Y.XmlElement, kind: string, indent: number): Now {
    this.#points.next({ kind, indent: stepsIn(indent), isNew: false, given: '' });
    return paragraphOf(was, kind, indent);
  }

  /** A point that is to have a number, or nothing where it is to have none; the first of its list or not. */
  #point(was: Y.XmlElement, kind: string, indent: number, n: number | null, isFirst: boolean): Now {
    const now = paragraphOf(was, kind, indent);
    const point: PointLike = { kind, indent: stepsIn(indent), isNew: false, given: '' };
    let comes = this.#points.next(point)?.n;
    // It would go on from a list before it.
    if (isFirst && comes !== 1) {
      say(now, { new: true });
      comes = this.#points.next({ ...point, isNew: true })?.n;
    }
    if (n !== null && comes !== n) {
      const given = String(n);
      this.#points.next({ ...point, given });
      sayOfLine(now, [['number', given]]);
    }
    return now;
  }

  /** What a block is now. */
  blocks(block: Y.XmlElement, at: In = { quotes: 0, indent: 0 }): Now[] {
    const said = (name: string): unknown => block.getAttribute(name);
    const inner = (within: In) => elementsOf(block).flatMap((one) => this.blocks(one, within));
    switch (block.nodeName) {
      case 'blockquote':
        return inner({ quotes: at.quotes + 1, indent: at.indent + (at.quotes ? 1 : 0) });
      case 'verse':
        return this.#verse(block, at);
      case 'verse_line': {
        const kind = said('kind');
        const its = kind === 'speaker' || kind === 'direction' ? kind : 'line';
        return [this.#paragraph(block, its, at.indent + stepsIn(Number(said('indent'))))];
      }
      case 'script':
        return [
          this.#paragraph(
            block,
            SCRIPT_PARTS.find((one) => one === said('part')) ?? 'action',
            at.indent,
          ),
        ];
      case 'passage':
        return elementsOf(block).some((one) => one.nodeName === 'paragraph')
          ? inner(at).map((now) => {
              // It said of all its paragraphs what a paragraph says itself since.
              const how = said('numbering');
              if (how === 'counted' || how === 'given')
                say(now, { numbering: how, every: said('every'), side: said('side') });
              return now;
            })
          : [
              this.#paragraph(
                block,
                word(said('name')) || (at.quotes ? 'quote' : 'text'),
                at.indent,
              ),
            ];
      case 'bullet_list':
      case 'ordered_list':
        return this.#list(block, at);
      case 'list_item':
        return inner(at);
      case 'paragraph': {
        const kind = word(said('kind')) || 'text';
        const its = at.quotes && kind === 'text' ? 'quote' : kind;
        const now = this.#paragraph(block, its, at.indent + stepsIn(Number(said('indent'))));
        const { kind: _, indent: __, ...more } = block.getAttributes() as Record<string, unknown>;
        const ofLine = Object.entries(more).filter(([name]) => OF_LINE.includes(name));
        for (const [name] of ofLine) delete more[name];
        say(now, more);
        const line = ofLine.filter(isSaid).sort(([a], [b]) => (a < b ? -1 : 1));
        if (line.length) sayOfLine(now, line);
        return [now];
      }
      case 'parallel':
        this.#points.other();
        return this.#beside(block);
      default:
        // A thing that stands by itself.
        this.#points.other();
        return [{ held: heldBy(block) as Now['held'], was: block, before: 0 }];
    }
  }

  /** Two texts side by side, parted by the things in them that can stand in neither now. */
  #beside(block: Y.XmlElement): Now[] {
    const out: Now[] = [];
    let sides: [Now[], Now[]] = [[], []];
    const settle = () => {
      const of = sides.flat();
      sides.forEach((side) => {
        if (!side.length) side.push(paragraphOf(new Y.XmlElement('paragraph'), 'text', 0));
      });
      const parts = sides.map((side): Held => ({
        name: 'parallel_side',
        attrs: [],
        parts: side.map(({ held }) => held),
      }));
      if (of.length)
        out.push({ held: { name: 'parallel', attrs: [], parts }, was: block, before: 0, of });
      sides = [[], []];
    };
    for (const [n, side] of elementsOf(block).slice(0, 2).entries()) {
      const going = new Going(this.#text);
      for (const now of elementsOf(side).flatMap((one) => going.blocks(one))) {
        if (now.held.name === 'paragraph') sides[n].push(now);
        else {
          settle();
          out.push(now);
        }
      }
    }
    settle();
    return out;
  }

  #verse(block: Y.XmlElement, at: In): Now[] {
    const [start, by] = [
      block.getAttribute('start') as unknown,
      block.getAttribute('by') as unknown,
    ];
    const verse =
      typeof start === 'number' && Number.isFinite(start)
        ? { start, by: Math.max(1, Math.round(Number(by)) || 5) }
        : undefined;
    return elementsOf(block)
      .flatMap((line) => this.blocks(line, at))
      .map((now) => (verse ? { ...now, verse } : now));
  }

  #list(block: Y.XmlElement, at: In): Now[] {
    const isNumbered = block.nodeName === 'ordered_list';
    const start = Math.max(1, Math.round(Number(block.getAttribute('start'))) || 1);
    const kind = isNumbered ? 'numbered' : 'item';
    return elementsOf(block).flatMap((item, nth) => {
      const [first, ...more] = elementsOf(item);
      if (!first) return [];
      const n = isNumbered ? start + nth : null;
      const isPoint = first.nodeName === 'paragraph';
      return [
        ...(isPoint ? [this.#point(first, kind, at.indent, n, nth === 0)] : []),
        ...(isPoint ? more : [first, ...more]).flatMap((one) =>
          this.blocks(one, { quotes: 0, indent: at.indent + 1 }),
        ),
      ];
    });
  }
}

/** Whether something in the text of an element is as only v0.1.0 had it. */
const isEarliest = (block: Y.XmlElement): boolean =>
  isOfTheFirst(block) || (block.nodeName === 'parallel' && elementsOf(block).some(isOfTheFirst));

const leaves = (all: readonly Now[]): Now[] => all.flatMap((now) => now.of ?? [now]);

export function* blocksIn(text: Text): Generator<Batch> {
  const going = new Going(text);
  for (const block of elementsOf(text.text)) {
    if (!isEarliest(block)) {
      going.past(block);
      continue;
    }
    const now = going.blocks(block);
    const parts = new Map<Held, Part>();
    const batch = text.batch();
    batch.putBefore(
      block,
      now.map(({ held }) => held),
      parts,
    );
    const all = leaves(now).map((one) => ({ ...one, is: parts.get(one.held) as Y.XmlElement }));
    for (const { was, is, before } of all) batch.moveComments(was, is, before);
    batch.take(block);
    yield batch;

    for (const verse of new Set(all.flatMap((one) => one.verse ?? [])))
      yield* numberVerse(
        text,
        all.filter((one) => one.verse === verse).map(({ is }) => is),
        verse,
      );
  }
}

const isLine = (paragraph: Y.XmlElement): boolean => paragraph.getAttribute('kind') === 'line';

/** Has the lines of a verse be numbered as v0.1.0 did: the first always shown, and an empty one counted too. */
function numberVerse(text: Text, lines: Y.XmlElement[], { start, by }: Verse): Generator<Batch> {
  let n = start;
  const before = lines.flatMap((paragraph) =>
    linesOf(paragraph).map((_, nth): Before => {
      if (nth || !isLine(paragraph))
        return { label: null, isPrinted: false, isTyped: false, isCounted: false };
      const label = String(n);
      const isPrinted = n === start || n % by === 0;
      n++;
      return { label, isPrinted, isTyped: false, isCounted: true };
    }),
  );
  return numbered(text, lines, { every: by, side: 'left' }, before, [], isLine);
}
