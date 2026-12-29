/**
 * Captions given and taken away where no text is being written: at one thing,
 * found by the way to it as the pages have it, or at all in the text of an
 * element; and the thing itself read with its captions, and taken out of its text with them. A caption is a paragraph beside what it is said of
 * (`project/model/captions.ts`). These are methods of `Project`, which takes
 * them in (see there).
 */

import * as Y from 'yjs';
import type { Block, Inline, ParagraphBlock } from '$lib/api/text';
import type { Spot } from '$lib/api/pages';
import { beginWith, blockElements, cutBeginning, lettersOf, sayFormOf } from '../blocks';
import { formOfSaid, raiseForm } from '../form';
import {
  begunAs,
  givenTo,
  listedOf,
  spaced,
  withCaptions,
  type Begins,
  type Captioned,
  type Lacks,
  type WrittenCaption,
} from '../captions';
import { kindsAt } from '../document-kinds';
import { captionSide, type BasedKind } from '../families';
import type { Project } from '../project.svelte';
import { blocksOfElement, paragraph } from '../text';
import { at as sharedAt, shared, texts } from '../spots';
import { PROJECT } from '../types';

const THINGS: Readonly<Record<string, Captioned>> = {
  figure: 'figure',
  tabular: 'table',
  equation: 'equation',
};
/** What holds blocks as the text itself does, or something that does. */
const WITHIN = new Set([
  'row',
  'parallel',
  'parallel_side',
  'tabular',
  'table',
  'table_row',
  'table_cell',
  'table_header',
]);
type Holder = Y.XmlFragment | Y.XmlElement;

/** What a part of a text is, where it can have a caption: not an equation in which nothing is written. */
const thingOf = (part: unknown): Captioned | null =>
  part instanceof Y.XmlElement &&
  Object.hasOwn(THINGS, part.nodeName) &&
  (part.nodeName !== 'equation' || String((part.getAttribute('tex') as unknown) ?? '').trim())
    ? THINGS[part.nodeName]
    : null;

const kindOfPart = (part: Y.XmlElement) => String((part.getAttribute('kind') as unknown) ?? '');

/** Tells the kinds of the paragraphs among some parts of a text, by their places; nothing of what is none. */
const kindsOf = (parts: readonly unknown[]) => (n: number) => {
  const part = parts[n];
  return part instanceof Y.XmlElement && part.nodeName === 'paragraph' ? kindOfPart(part) : null;
};

/** The kinds of the document in whose text a part stands. */
function kindsAbout(p: Project, part: Holder): readonly BasedKind[] {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let at: Y.AbstractType<any> = part;
  while (at.parent && at.parent !== p.yNodes) at = at.parent;
  return kindsAt(p, at._item?.parentSub ?? PROJECT);
}

/**
 * The captions of what stands among the parts of a text, by their places: from the first of them up to the place after the last,
 * itself among them. `own` are the kinds of the document.
 */
function around(own: readonly BasedKind[], holder: Holder, at: number) {
  const parts = holder.toArray();
  return withCaptions(parts.length, at, kindsOf(parts), own);
}

/** Everything in a text that can have a caption, with what holds it and its place there, a table before the images in its cells. */
function* thingsIn(holder: Holder): Generator<{ holder: Holder; at: number; of: Captioned }> {
  const parts = holder.toArray();
  for (let at = 0; at < parts.length; at++) {
    const part = parts[at];
    const of = thingOf(part);
    if (of) yield { holder, at, of };
    if (part instanceof Y.XmlElement && WITHIN.has(part.nodeName)) yield* thingsIn(part);
  }
}

/** Whether a part of a paragraph is a field that counts. */
const isCount = (part: unknown) =>
  part instanceof Y.XmlElement &&
  part.nodeName === 'field' &&
  (part.getAttribute('says') as unknown) === 'count';

const isCounted = (caption: Y.XmlElement) => caption.toArray().some(isCount);

/** Everything in a text that can have a caption, and of the captions that it has that by which a list has it. */
function* captionedIn(
  own: readonly BasedKind[],
  body: Holder,
): Generator<{ holder: Holder; at: number; of: Captioned; caption?: Y.XmlElement }> {
  for (const { holder, at, of } of thingsIn(body)) {
    const { from, to } = around(own, holder, at);
    const parts = holder.toArray().slice(from, to) as Y.XmlElement[];
    const captions = parts.filter((_, n) => from + n !== at);
    yield { holder, at, of, caption: listedOf(captions, isCounted) };
  }
}

/** Everything in a text that has no caption, or none with a number in it, and that by which a list has it where it has any. */
function* lackingIn(
  own: readonly BasedKind[],
  body: Holder,
): Generator<Lacks & { holder: Holder; at: number; caption?: Y.XmlElement }> {
  for (const one of captionedIn(own, body))
    if (!one.caption) yield { ...one, what: 'caption' };
    else if (!isCounted(one.caption)) yield { ...one, what: 'count' };
}

/** What is written in a caption, after the mark of its first line; nothing where not all of it is read. */
function writtenIn(caption: Y.XmlElement): Inline[] | null {
  const [block] = blocksOfElement(caption);
  if (block?.kind !== 'paragraph') return null;
  const content = block.content.filter((i) => i.kind !== 'linemark');
  const letters = content.reduce((sum, i) => sum + (i.kind === 'text' ? i.text.length : 1), 0);
  return letters === lettersOf(caption) ? content : null;
}

/** Where a thing stands: what holds it, and its place there. */
function placeOf(p: Project, element: string, steps: Spot['steps']) {
  const body = p.fragment(element, 'body');
  const node = body && sharedAt(shared, body, steps)?.node;
  const of = thingOf(node);
  const holder = node instanceof Y.XmlElement ? (node.parent as Holder | null) : null;
  if (!of || !holder) return null;
  return { of, holder, at: (holder.toArray() as unknown[]).indexOf(node) };
}

/** The caption that a way leads to, or that by which a list has what it leads to. */
function captionAt(p: Project, element: string, steps: Spot['steps']): Y.XmlElement | null {
  const own = kindsAt(p, element);
  const there = placeOf(p, element, steps);
  if (there) {
    const { from, to } = around(own, there.holder, there.at);
    const parts = there.holder.toArray().slice(from, to) as Y.XmlElement[];
    const captions = parts.filter((_, n) => from + n !== there.at);
    return listedOf(captions, isCounted) ?? null;
  }
  const body = p.fragment(element, 'body');
  const node = body && sharedAt(shared, body, steps)?.node;
  const isCaption =
    node instanceof Y.XmlElement &&
    node.nodeName === 'paragraph' &&
    captionSide(kindOfPart(node), own);
  return isCaption ? node : null;
}

/** Which of those beside it a way leads to; nothing where it is to no such place. */
export function placeIn(steps: Spot['steps']): number | null {
  const last = steps.at(-1);
  if (typeof last !== 'object') return null;
  return 'block' in last ? last.block : 'of' in last ? last.of : null;
}

/** The way to what stands so many places after another in the same text or row, or before it. */
export function besideWay(steps: Spot['steps'], by: number): Spot['steps'] {
  const last = steps.at(-1);
  if (!by || typeof last !== 'object') return steps;
  const to =
    'block' in last ? { block: last.block + by } : 'of' in last ? { of: last.of + by } : last;
  return [...steps.slice(0, -1), to];
}

/** What is written in a caption, without what its counts are known by, and the room at its end. */
function plain(content: readonly Inline[]): string {
  const line = content.map((i) => (i.kind === 'field' ? { ...i, id: undefined } : i));
  const last = line.at(-1);
  if (last?.kind === 'text') line[line.length - 1] = { ...last, text: last.text.trimEnd() };
  return JSON.stringify(line.filter((i) => i.kind !== 'text' || i.text));
}

/** What must have something in it: a side of two that stand beside each other, and a cell. */
const NEVER_EMPTY = new Set(['parallel_side', 'table_cell', 'table_header']);

/** Takes some of what a text holds out of it. The last of a row takes that with it, and what must have something in it keeps an empty paragraph. */
function takeFrom(holder: Holder, from: number, to: number) {
  const all = to - from === holder.length;
  const over = holder instanceof Y.XmlElement ? (holder.parent as Holder | null) : null;
  if (all && over && holder instanceof Y.XmlElement && holder.nodeName === 'row') {
    const at = (over.toArray() as unknown[]).indexOf(holder);
    return takeFrom(over, at, at + 1);
  }
  holder.delete(from, to - from);
  if (all && holder instanceof Y.XmlElement && NEVER_EMPTY.has(holder.nodeName))
    holder.insert(0, blockElements([paragraph([])]));
}

function put(holder: Holder, at: number, of: Captioned, caption: ParagraphBlock) {
  const made = blockElements([caption]);
  sayFormOf(holder as Y.XmlFragment, made);
  holder.insert(of === 'table' ? at : at + 1, made);
}

export const captionChanges = {
  /** Whether an image, a table or an equation of an element has a caption; nothing where there is none such there. */
  hasCaption(this: Project, element: string, steps: Spot['steps']): boolean | null {
    void this.nodes.get(element);
    const there = placeOf(this, element, steps);
    if (!there) return null;
    const { from, to } = around(kindsAt(this, element), there.holder, there.at);
    return to - from > 1;
  },

  /**
   * What a part of a text, or of a cell of a table in it, belongs with, by their places in that: `at`, itself, or what it is a
   * caption of; and from the first caption of that up to the place after the last.
   */
  belongsWith(
    this: Project,
    holder: Holder,
    part: number,
  ): { from: number; to: number; at: number } {
    const parts = holder.toArray();
    const kindOf = kindsOf(parts);
    const own = kindsAbout(this, holder);
    const side = (n: number) => captionSide(kindOf(n) ?? '', own);
    let at = part;
    while (at + 1 < parts.length && side(at) === 'before') at++;
    while (at > 0 && side(at) === 'after') at--;
    return { ...around(own, holder, at), at };
  },

  /** The ways to the captions that one has. */
  captionsAt(this: Project, element: string, steps: Spot['steps']): Spot['steps'][] {
    const body = this.fragment(element, 'body');
    const at = placeIn(steps);
    if (!body || at === null) return [];
    const own = kindsAt(this, element);
    const out: Spot['steps'][] = [];
    for (const [side, by] of [
      ['before', -1],
      ['after', 1],
    ] as const)
      for (let n = at + by; n >= 0; n += by) {
        const node = sharedAt(shared, body, besideWay(steps, n - at))?.node;
        const kind =
          node instanceof Y.XmlElement && node.nodeName === 'paragraph' && kindOfPart(node);
        if (!kind || captionSide(kind, own) !== side) break;
        out.push(besideWay(steps, n - at));
      }
    return out;
  },

  /**
   * What a list has for a caption: that which a way leads to, or that of what it leads to. Nothing said is no words,
   * and nothing where there is no caption there.
   */
  shortCaption(this: Project, element: string, steps: Spot['steps']): string | null {
    void this.nodes.get(element);
    const caption = captionAt(this, element, steps);
    return caption && String((caption.getAttribute('short') as unknown) ?? '');
  },

  /** Says it, or with no words that the list has what the caption says. */
  setShortCaption(this: Project, element: string, steps: Spot['steps'], words: string) {
    const caption = captionAt(this, element, steps);
    const short = words.trim();
    if (!caption || short === String((caption.getAttribute('short') as unknown) ?? '')) return;
    this.transact(() => {
      if (!short) return caption.removeAttribute('short');
      if (caption.doc) raiseForm(caption.doc, formOfSaid({ short }));
      caption.setAttribute('short', short);
    });
  },

  /** An image, a table or an equation of an element as a text has it, with its captions about it; nothing where there is none such there. */
  thingAt(this: Project, element: string, steps: Spot['steps']): Block[] {
    const there = placeOf(this, element, steps);
    if (!there) return [];
    const { from, to } = around(kindsAt(this, element), there.holder, there.at);
    return (there.holder.toArray().slice(from, to) as Y.XmlElement[]).flatMap(blocksOfElement);
  },

  /** Where one is written, by its id; nothing where none has it. */
  whereIsThing(this: Project, id: string): { element: string; steps: Spot['steps'] } | null {
    for (const element of this.nodes.keys()) {
      const body = this.fragment(element, 'body');
      for (const { node, steps, text } of body ? texts(shared, body) : [])
        if (!text && node instanceof Y.XmlElement && node.getAttribute('id') === id)
          return { element, steps };
    }
    return null;
  },

  /** Takes one out of its text, with its captions. Whether it was there. */
  removeThing(this: Project, element: string, steps: Spot['steps']): boolean {
    const there = placeOf(this, element, steps);
    if (!there) return false;
    const { from, to } = around(kindsAt(this, element), there.holder, there.at);
    this.transact(() => takeFrom(there.holder, from, to));
    return true;
  },

  /** Gives one a caption, or with nothing takes away those it has; and gives the way to where it then stands. */
  setCaption(
    this: Project,
    element: string,
    steps: Spot['steps'],
    caption: ParagraphBlock | null,
  ): Spot['steps'] {
    const there = placeOf(this, element, steps);
    if (!there) return steps;
    const { holder, at, of } = there;
    const { from, to } = around(kindsAt(this, element), holder, at);
    if (caption ? to - from > 1 : to - from < 2) return steps;
    this.transact(() => {
      if (caption) return put(holder, at, of, caption);
      if (to > at + 1) holder.delete(at + 1, to - at - 1);
      if (from < at) holder.delete(from, at - from);
    });
    return besideWay(steps, caption ? (of === 'table' ? 1 : 0) : from - at);
  },

  /**
   * Which images, tables and equations in the text of an element have no caption, and which have one without a number,
   * in their order.
   */
  lackingCaptions(this: Project, element: string): Lacks[] {
    const body = this.fragment(element, 'body');
    const lacking = body ? [...lackingIn(kindsAt(this, element), body)] : [];
    return lacking.map(({ of, what }) => ({ of, what }));
  },

  /**
   * Gives each image, table and equation in the text of an element that has no caption the one that `begins` gives for
   * its sort, where it gives any. One that has a caption without a number gets that before the words that are there,
   * which stay as they were written, whatever they say.
   */
  addCaptions(this: Project, element: string, begins: Begins) {
    const body = this.fragment(element, 'body');
    if (!body) return;
    const lacking = [...lackingIn(kindsAt(this, element), body)].flatMap((one) => {
      const given = givenTo(one, begins);
      return given ? [{ ...one, given }] : [];
    });
    if (!lacking.length) return;
    this.transact(() => {
      // From the end, so that what is before stays where it is.
      for (const { holder, at, of, caption, given } of lacking.reverse()) {
        if (!caption) {
          put(holder, at, of, given);
          continue;
        }
        // The number of an equation, which stands alone, is parted from words that come after it.
        const begins = caption.length ? spaced(given.content) : given.content;
        beginWith(holder as Y.XmlFragment, caption, begins);
      }
    });
  },

  /** The captions in the text of an element by which lists have what they are of, each with its kind and what is written in it. */
  captionsIn(this: Project, element: string): WrittenCaption[] {
    const body = this.fragment(element, 'body');
    return (body ? [...captionedIn(kindsAt(this, element), body)] : []).flatMap(
      ({ of, caption }) => {
        const content = caption && writtenIn(caption);
        return content ? [{ of, kind: kindOfPart(caption), content }] : [];
      },
    );
  },

  /**
   * Has each caption that `is` tells of in the text of an element begin with some words and fields, in the place of what it
   * begins with (`begunAs`). What the writer wrote in it stays as it is, with all that stands at it.
   */
  beginCaptions(
    this: Project,
    element: string,
    is: (one: Pick<WrittenCaption, 'of' | 'kind'>) => boolean,
    begins: readonly Inline[],
  ) {
    const body = this.fragment(element, 'body');
    if (!body) return;
    this.transact(() => {
      for (const { holder, of, caption } of captionedIn(kindsAt(this, element), body)) {
        const content = caption && is({ of, kind: kindOfPart(caption) }) && writtenIn(caption);
        const begun = content && begunAs(content, begins);
        if (!begun) continue;
        cutBeginning(caption, begun.letters);
        beginWith(holder as Y.XmlFragment, caption, begun.begins);
      }
    });
  },

  /**
   * Where the caption of something in the text of an element is still just what
   * `was` gives, it becomes what `now` gives, or goes where that gives none. A
   * count in it that words refer to is the same count, and does not go.
   */
  beginCaptionsAnew(this: Project, element: string, was: Begins, now: Begins) {
    const body = this.fragment(element, 'body');
    if (!body) return;
    const own = kindsAt(this, element);
    type Anew = { holder: Holder; place: number; next: ParagraphBlock | null };
    const anew = [...thingsIn(body)].flatMap(({ holder, at, of }): Anew[] => {
      const { from, to } = around(own, holder, at);
      const before = was(of);
      if (to - from !== 2 || !before) return [];
      const place = from === at ? at + 1 : from;
      const part = holder.get(place) as Y.XmlElement;
      const [block] = blocksOfElement(part);
      if (block?.kind !== 'paragraph' || block.name !== before.name) return [];
      if (plain(block.content) !== plain(before.content)) return [];
      const ids = block.content.flatMap((i) => (i.kind === 'field' && i.id ? [i.id] : []));
      const next = now(of);
      if (!next) return ids.length ? [] : [{ holder, place, next }];
      const content = next.content.map((i) =>
        i.kind === 'field' && i.says === 'count' && ids.length ? { ...i, id: ids.shift()! } : i,
      );
      return ids.length || plain(content) === plain(block.content)
        ? []
        : [{ holder, place, next: { ...next, content } }];
    });
    if (!anew.length) return;
    this.transact(() => {
      for (const { holder, place, next } of anew.reverse()) {
        holder.delete(place, 1);
        if (!next) continue;
        const made = blockElements([next]);
        sayFormOf(holder as Y.XmlFragment, made);
        holder.insert(place, made);
      }
    });
  },
};
