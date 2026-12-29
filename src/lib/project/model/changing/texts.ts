/**
 * The text of an element moved whole to the end of another's: where an
 * element is joined to the one before it, is deleted and its text kept, or
 * where the text of an element is made an element of its own under it.
 * What stands in the text stands in it there, the comments on its passages
 * and what was adjusted in it on the pages too. These are methods of `Project`, which takes them in (see there).
 */

import * as Y from 'yjs';
import type { Numbering } from '$lib/api/numberings';
import { str } from '../origins';
import type { Project } from '../project.svelte';
import { PROJECT, type Thread } from '../types';
import type { Tree } from '../tree';
import { blockElements } from '../blocks';
import { moveSaid, saidInText } from '../things-said';
import { joinNumberings, settleJoined } from './numberings-moved';
import { sharedBlocks } from '../spots';
import { paragraph, readTitle } from '../text';

type Part = Y.XmlElement | Y.XmlText;

/** Whether a part of a text is a paragraph with nothing in it. */
export function isEmptyParagraph(part: Part): boolean {
  if (!(part instanceof Y.XmlElement) || part.nodeName !== 'paragraph') return false;
  return part.toArray().every((c) => c instanceof Y.XmlText && !c.toString().trim());
}

/** Whether a text holds nothing but empty paragraphs. */
export function holdsNothing(fragment: Y.XmlFragment): boolean {
  return (fragment.toArray() as Part[]).every(isEmptyParagraph);
}

/** The name of an element as a paragraph of a text, with how its words look and what else stands in it. */
export const nameAsParagraph = (p: Project, id: string): Y.XmlElement[] =>
  blockElements([paragraph(readTitle(p.fragment(id, 'title') ?? undefined))]);

/** Where a position stands in a text: the way down to what holds it, a place at each step, and the place there. */
interface Stand {
  way: number[];
  index: number;
  assoc: number;
}

export function standOf(doc: Y.Doc, text: Y.XmlFragment, encoded: Uint8Array): Stand | null {
  try {
    const position = Y.decodeRelativePosition(encoded);
    const at = Y.createAbsolutePositionFromRelativePosition(position, doc);
    if (!at) return null;
    const way: number[] = [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let type: Y.AbstractType<any> | null = at.type;
    while (type && type !== text) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const parent: Y.AbstractType<any> | null = type.parent;
      if (!(parent instanceof Y.XmlFragment)) return null;
      const place = (parent.toArray() as unknown[]).indexOf(type);
      if (place < 0) return null;
      way.unshift(place);
      type = parent;
    }
    return type ? { way, index: at.index, assoc: at.assoc } : null;
  } catch {
    return null;
  }
}

/** The same place in a text that holds the other from `from` on. */
export function placeAt(text: Y.XmlFragment, from: number, stand: Stand): Uint8Array | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let type: Y.AbstractType<any> = text;
  let index = stand.index;
  if (!stand.way.length) index += from;
  for (const [depth, place] of stand.way.entries()) {
    if (!(type instanceof Y.XmlFragment)) return null;
    const next = type.get(depth ? place : place + from) as unknown;
    if (!(next instanceof Y.AbstractType)) return null;
    type = next;
  }
  return Y.encodeRelativePosition(Y.createRelativePositionFromTypeIndex(type, index, stand.assoc));
}

/** A thread on an element whose text is moved, with where its passage stands in that. */
interface ThreadMoved {
  thread: Y.Map<unknown>;
  passage?: Thread['passage'];
  begins: Stand | null;
  ends: Stand | null;
}

/**
 * The threads on the passages of a text that is to be moved, and with `itself` those on its element too: read before
 * anything is moved, since after it the old places are gone. Without a text, where nothing of it is moved.
 */
export function threadsOn(
  p: Project,
  element: string,
  text: Y.XmlFragment | null,
  itself: boolean,
): ThreadMoved[] {
  return [...p.yComments.values()]
    .filter(
      (thread) =>
        str(thread.get('element')) === element && (itself || (!!text && !!thread.get('passage'))),
    )
    .map((thread) => {
      const passage = thread.get('passage') as Thread['passage'] | undefined;
      const at = (place: Uint8Array | undefined) =>
        text && place ? standOf(p.doc, text, place) : null;
      return { thread, passage, begins: at(passage?.from), ends: at(passage?.to) };
    });
}

/** Has threads be on the element that their text stands in now, from `from` on, each on its passage still. */
export function moveThreads(
  threads: readonly ThreadMoved[],
  into: string,
  text: Y.XmlFragment,
  from: number,
) {
  for (const { thread, passage, begins, ends } of threads) {
    const first = begins && placeAt(text, from, begins);
    const last = ends && placeAt(text, from, ends);
    if (passage && first && last) thread.set('passage', { ...passage, from: first, to: last });
    thread.set('element', into);
    // Where its card stood is said from the element it was of.
    thread.delete('card');
  }
}

/**
 * The same of the rest of a text, which is to be an element of its own and has been written there, before it is taken out
 * of the one it was in: the comments on words of it go along. Where in the other a place is, is counted from the end of
 * what holds it, since the two are the same from there on. What began before the rest begins where that does.
 */
export function moveThreadsOfRest(p: Project, from: string, into: string) {
  const [source, target] = [p.fragment(from, 'body'), p.fragment(into, 'body')];
  if (!source || !target) return;
  const inRest = (stand: Stand | null): Stand | null => {
    if (!stand) return null;
    const way: number[] = [];
    let [all, rest]: unknown[] = [source, target];
    for (const place of stand.way) {
      if (!(all instanceof Y.XmlFragment && rest instanceof Y.XmlFragment)) return null;
      const there = place - (all.length - rest.length);
      if (there < 0) return null;
      way.push(there);
      [all, rest] = [all.get(place), rest.get(there)];
    }
    if (!(all instanceof Y.AbstractType && rest instanceof Y.AbstractType)) return null;
    const index = stand.index - (all._length - rest._length);
    return index < 0 ? null : { ...stand, way, index };
  };
  const moved = threadsOn(p, from, source, false).flatMap((one) => {
    const [begins, ends] = [inRest(one.begins), inRest(one.ends)];
    const isIn = ends && (ends.index > 0 || ends.way.some((place) => place > 0));
    return isIn ? [{ ...one, begins: begins ?? { way: [], index: 0, assoc: 0 }, ends }] : [];
  });
  moveThreads(moved, into, target, 0);
}

/**
 * The element whose text stands right before an element's name in the
 * document: the last of all that is under the one before it at its level,
 * or that one itself; where none is before it, the one it stands under.
 */
export function elementBefore(tree: Tree, id: string): string | null {
  const parent = tree.parent.get(id);
  if (!parent) return null;
  const siblings = tree.children.get(parent) ?? [];
  let at = siblings[siblings.indexOf(id) - 1];
  if (!at) return parent;
  for (let last = tree.children.get(at)?.at(-1); last; last = tree.children.get(at)?.at(-1))
    at = last;
  return at;
}

export const textChanges = {
  /**
   * Moves the text of an element to the end of another's, with the comments
   * on its passages, each on its passage still. With `named`, for an element
   * that is joined to the other, its name stands before its text as a
   * paragraph, and the comments on the element itself go too. The one it
   * goes to has the sources of both. The element is left, without a text.
   * `ofType` are the numberings of the document type.
   */
  moveText(
    this: Project,
    from: string,
    into: string,
    options: { named?: boolean; ofType?: readonly Numbering[] } = {},
  ) {
    const source = this.fragment(from, 'body');
    const target = this.fragment(into, 'body');
    if (!source || !target || from === into) return;
    this.transact(() => {
      const parts: Part[] = [];
      if (options.named && this.node(from)?.title) parts.push(...nameAsParagraph(this, from));
      const before = parts.length;
      const moved = !holdsNothing(source);
      if (moved) parts.push(...(source.toArray() as Part[]).map((c) => c.clone() as Part));

      const threads = threadsOn(this, from, moved ? source : null, !!options.named);
      const said = moved ? saidInText(this, from) : null;

      if (parts.length && holdsNothing(target)) target.delete(0, target.length);
      const start = target.length;
      if (parts.length) target.insert(start, parts);
      const block = sharedBlocks(target, start + before).length;
      if (said) moveSaid(this, from, into, said, block);
      if (moved) {
        joinNumberings(this, from, into, target.toArray().slice(start + before), block);
        settleJoined(this, into, block, options.ofType);
      }
      moveThreads(threads, into, target, start + before);
      if (parts.length || options.named) this.joinSources(into, from);
      if (source.length) source.delete(0, source.length);
    });
  },

  /**
   * Where the text of an element goes when the element is deleted and its
   * text kept (`elementBefore`); nothing for the top.
   */
  textGoesTo(this: Project, id: string): string | null {
    return id === PROJECT ? null : elementBefore(this.tree(), id);
  },

  /**
   * Deletes an element and keeps what is under its name: its text goes to
   * the end of what stands before it, and its sub-elements up to its level,
   * where it stood. Gives the element that has the text; nothing where it
   * has nowhere to go, and then nothing is deleted. `ofType` as in `moveText`.
   */
  removeKeeping(this: Project, id: string, ofType?: readonly Numbering[]): string | null {
    const into = this.node(id) ? this.textGoesTo(id) : null;
    if (!into) return null;
    this.transact(() => {
      this.moveText(id, into, { ofType });
      this.remove([id], { keepChildren: true });
    });
    return into;
  },

  /**
   * Makes the text of an element an element of its own, without a name,
   * first under it, so that something can stand before the text. Gives the
   * element made; nothing where there is no text.
   */
  textToElement(this: Project, id: string): string | null {
    const body = this.fragment(id, 'body');
    if (!body || holdsNothing(body)) return null;
    return this.transact(() => {
      const made = this.addChild(id, { index: 0 });
      if (made) this.moveText(id, made);
      return made;
    });
  },
};
