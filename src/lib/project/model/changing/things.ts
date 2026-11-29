/**
 * The elements that tools make and change, in any project (stage 8 of
 * `docs/plans/a-general-writing-program.md`): an element whose text is a
 * picture, or words, after an element or under one; elements made in one
 * change laid under another; the picture of an element set to another file
 * made from it. Snippets makes its snippets and stacks through these, adding
 * what is its own (the box, the name of the time). An element *is a picture*
 * where its text is one figure of a file and nothing else but empty
 * paragraphs (`pictureIn`).
 *
 * What is made after an element that lies on the surface of what it stands
 * under is put beside it there, to its right. These are methods of
 * `Project`, which takes them in (see there).
 */

import { generateKeyBetween, generateNKeysBetween } from 'fractional-indexing';
import * as Y from 'yjs';
import { widthFor } from '$lib/editor/commands';
import { newId } from '$lib/util/id';
import { writeBody } from '../blocks';
import { str } from '../origins';
import type { Project } from '../project.svelte';
import { PROJECT as PROJECT_ID } from '../types';
import { aboutOf, sourcesIn, type About } from '../sources';
import { nameFor } from '$lib/notebook/model/names';
import { placesOf } from './surface';
import { makeNode } from './elements';

/** The picture an element's text is. */
export interface ElementPicture {
  hash: string;
  extension: string;
  name: string;
  alt?: string;
  /** Its width in pixels, where it is known: for the width of the figure. */
  width?: number | null;
}

/** Where a new element goes: after one, among what stands with it; or under one, at a place among what is under it, at the end where none is given. */
export type ThingPlace = { after: string } | { under: string; index?: number };

/** What a new element is made with: its name, and what it remembers. */
export interface ThingFacts {
  id?: string;
  name?: string;
  /** When it was collected; none for one written where it stands. */
  made?: string | null;
  /** Its tags, clean and sorted. */
  tags?: readonly string[];
  /** False for one not yet looked at. */
  seen?: boolean;
  sources?: readonly (string | null)[];
  about?: About;
  /** Of words taken in, how they read when they came. */
  first?: string;
}

/** How far to the right of a card one made after it is put, and the width of a card where it has none of its own. */
const BESIDE_GAP = 24;
const CARD_WIDTH = 280;

/**
 * Whether a name is the name of the time an element was collected, which
 * Snippets gives what has no name of its own: the time to the second, after
 * what names begin with, and a number where several came in one second.
 */
export function isNameOfTime(name: string, made: string | null): boolean {
  if (!made || !name) return false;
  const stamp = nameFor(made);
  if (!stamp) return false;
  const at = name.indexOf(stamp);
  if (at < 0 || (at > 0 && name[at - 1] !== ' ')) return false;
  return /^( \d+)?$/.test(name.slice(at + stamp.length));
}

/** Whether a text holds nothing but empty paragraphs. */
function holdsNothing(fragment: Y.XmlFragment): boolean {
  return (fragment.toArray() as (Y.XmlElement | Y.XmlText)[]).every(isEmptyParagraph);
}

/** Whether a part of a text is a paragraph with nothing in it. */
function isEmptyParagraph(part: Y.XmlElement | Y.XmlText): boolean {
  if (!(part instanceof Y.XmlElement) || part.nodeName !== 'paragraph') return false;
  return part.toArray().every((c) => c instanceof Y.XmlText && !c.toString().trim());
}

/** The picture a text is, where it is one figure and nothing else but empty paragraphs; with the figure. */
export function pictureIn(
  fragment: Y.XmlFragment | null | undefined,
): { picture: ElementPicture; at: Y.XmlElement } | null {
  if (!fragment) return null;
  let found: Y.XmlElement | null = null;
  for (const part of fragment.toArray() as (Y.XmlElement | Y.XmlText)[]) {
    if (isEmptyParagraph(part)) continue;
    if (found || !(part instanceof Y.XmlElement) || part.nodeName !== 'figure') return null;
    found = part;
  }
  if (!found) return null;
  const hash = str(found.getAttribute('file') as unknown);
  if (!hash) return null;
  const picture: ElementPicture = {
    hash,
    extension: str(found.getAttribute('extension') as unknown),
    name: str(found.getAttribute('name') as unknown),
  };
  const alt = str(found.getAttribute('alt') as unknown);
  if (alt) picture.alt = alt;
  return { picture, at: found };
}

/** A paragraph of text, as the editor writes one, with words. */
export function paragraphWith(fragment: Y.XmlFragment, words: string) {
  const el = new Y.XmlElement('paragraph');
  el.setAttribute('kind', 'text');
  el.setAttribute('indent', 0 as unknown as string);
  const text = new Y.XmlText();
  el.insert(0, [text]);
  fragment.insert(fragment.length, [el]);
  if (words) text.insert(0, words);
}

/** What stands under an element, in its order, as the document has it now: within a change too. */
export function childrenNow(p: Project, parent: string): string[] {
  const list: { id: string; order: string }[] = [];
  for (const [id, n] of p.yNodes)
    if (n.get('parent') === parent) list.push({ id, order: str(n.get('order'), 'a0') });
  return list
    .sort((a, b) =>
      a.order < b.order ? -1 : a.order > b.order ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
    )
    .map((x) => x.id);
}

/** The element an element stands under, as the document has it now. */
export function parentNow(p: Project, id: string): string | null {
  const parent = p.yNodes.get(id)?.get('parent');
  return typeof parent === 'string' ? parent : null;
}

/** An order key at a place among siblings: before `index`, or at the end. */
export function keyAmong(p: Project, siblings: readonly string[], index: number): string {
  const orderOf = (id: string) => str(p.yNodes.get(id)?.get('order'), 'a0');
  const at = Math.max(0, Math.min(index, siblings.length));
  const lo = at > 0 ? orderOf(siblings[at - 1]) : null;
  const hi = at < siblings.length ? orderOf(siblings[at]) : null;
  try {
    return generateKeyBetween(lo, hi);
  } catch {
    return generateKeyBetween(lo ?? hi, null);
  }
}

/** Writes on a new element what it remembers. */
export function writeFacts(n: Y.Map<unknown>, facts: ThingFacts) {
  if (facts.made) n.set('made', facts.made);
  const tags = [...new Set(facts.tags ?? [])].filter(Boolean);
  if (tags.length) n.set('tags', tags);
  if (facts.seen === false) n.set('seen', false);
  const sources = sourcesIn([...(facts.sources ?? [])]);
  if (sources.length) n.set('sources', sources);
  const about = aboutOf(facts.about);
  if (Object.keys(about).length) n.set('about', about);
  if (typeof facts.first === 'string' && facts.first) n.set('first', facts.first);
}

/** The figure of a picture, as the editor makes one. */
function figureBlock(id: string, picture: ElementPicture) {
  return {
    kind: 'figure' as const,
    id,
    file: picture.hash,
    extension: picture.extension,
    name: picture.name,
    caption: [],
    alt: picture.alt ?? '',
    width: widthFor(picture),
    numbered: null,
  };
}

export const thingChanges = {
  /** The picture an element's text is; none where it is not one picture. */
  pictureOf(this: Project, id: string): ElementPicture | null {
    return pictureIn(this.fragment(id, 'body'))?.picture ?? null;
  },

  /**
   * Makes an element where `place` says, with what it remembers, and gives
   * its id: what `fill` puts in its text, else one empty paragraph. One made
   * after an element that lies on the surface of what it stands under lies
   * beside it there.
   */
  addThing(
    this: Project,
    place: ThingPlace,
    facts: ThingFacts,
    fill?: (body: Y.XmlFragment, id: string) => void,
  ): string {
    const id = facts.id || newId();
    this.transact(() => {
      let parent: string;
      let order: string;
      let beside: { x: number; y: number } | null = null;
      if ('after' in place) {
        parent = parentNow(this, place.after) ?? 'project';
        const siblings = childrenNow(this, parent);
        order = keyAmong(this, siblings, siblings.indexOf(place.after) + 1);
        const places = placesOf(this.yNodes.get(parent)?.get('surface'));
        const at = places[place.after];
        if (at) {
          const width = this.node(place.after)?.card.width ?? CARD_WIDTH;
          beside = { x: at.x + width + BESIDE_GAP, y: at.y };
        }
      } else {
        parent = place.under;
        const siblings = childrenNow(this, parent);
        order = keyAmong(this, siblings, place.index ?? siblings.length);
      }
      const n = makeNode(this, id, { parent, order, title: facts.name ?? '' });
      writeFacts(n, facts);
      const body = n.get('body') as Y.XmlFragment;
      if (fill) fill(body, id);
      else paragraphWith(body, '');
      if (beside) this.placeOnSurface(parent, { [id]: beside });
    });
    return id;
  },

  /** Makes an element whose text is a picture (its figure has the element's id), and gives its id. */
  addPicture(this: Project, picture: ElementPicture, place: ThingPlace, facts: ThingFacts): string {
    return this.addThing(place, facts, (body, id) => writeBody(body, [figureBlock(id, picture)]));
  },

  /** Makes an element of words, each line a paragraph, and gives its id. */
  addWords(this: Project, words: string, place: ThingPlace, facts: ThingFacts): string {
    return this.addThing(place, facts, (body) => {
      const lines = words.split(/\r?\n/).filter((l) => l.trim());
      if (!lines.length) paragraphWith(body, '');
      for (const line of lines) paragraphWith(body, line);
    });
  },

  /** Lays elements made in the same change under another, in the order given, off any surface they lay on. */
  layUnder(this: Project, parent: string, ids: readonly string[]) {
    if (!this.yNodes.has(parent) || !ids.length) return;
    const orders = generateNKeysBetween(null, null, ids.length);
    this.transact(() =>
      ids.forEach((id, i) => {
        const n = this.yNodes.get(id);
        if (!n || id === parent) return;
        const was = parentNow(this, id);
        if (was && was !== parent && placesOf(this.yNodes.get(was)?.get('surface'))[id])
          this.placeOnSurface(was, { [id]: null });
        if (was !== parent) n.set('parent', parent);
        n.set('order', orders[i]);
        n.delete('pos');
      }),
    );
  },

  /**
   * Shows in an element that is a picture another file, made from the one it
   * shows, which the project then holds with the source and, unless it is the
   * one edited (`words: false`), the words read of the one it was made from.
   * Nothing for an element that is no picture.
   */
  setPicture(
    this: Project,
    id: string,
    picture: ElementPicture,
    { words = true }: { words?: boolean } = {},
  ) {
    const found = pictureIn(this.fragment(id, 'body'));
    const was = found?.picture;
    if (!found || !was || !picture.hash || was.hash === picture.hash) return;
    const from = this.files.get(was.hash);
    this.transact(() => {
      this.holdFile(
        {
          hash: picture.hash,
          name: picture.name,
          extension: picture.extension,
          madeFrom: was.hash,
          ...(words && from?.text !== undefined && !this.files.get(picture.hash)?.text
            ? { text: from.text }
            : {}),
        },
        from?.source ?? null,
      );
      found.at.setAttribute('file', picture.hash);
      found.at.setAttribute('extension', picture.extension);
      found.at.setAttribute('name', picture.name);
    });
  },

  /**
   * Joins elements with nothing under them, in the order given: the first
   * keeps its name, or takes the first name of the others where it has none
   * (a name of its own before a name of the time);
   * the texts of the others follow its own, each after its name as a
   * paragraph where it has a name of its own (not the name of the time it was
   * collected, nor the one the first took), so that no heading is lost. It
   * has the sources and tags of all, what is known of the first (of another
   * where the first knew nothing), and their associations; its first reading
   * goes. The others go. Gives the one kept; none where fewer than two can be
   * joined. One step of undo.
   */
  joinElements(this: Project, ids: readonly string[]): string | null {
    const tree = this.tree();
    const joined = [...new Set(ids)].filter(
      (id) => id !== PROJECT_ID && this.node(id) && !(tree.children.get(id) ?? []).length,
    );
    if (joined.length < 2) return null;
    const [first, ...others] = joined;
    const keep = this.yNodes.get(first)!;
    const nodes = joined.map((id) => this.node(id)!);
    const own = nodes[0].title;
    // A name of its own before a name of the time.
    const named = (id: string, ofTime: boolean) => {
      const n = this.node(id)!;
      return !!n.title && isNameOfTime(n.title, n.made) === ofTime;
    };
    const taken = own
      ? null
      : (others.find((id) => named(id, false)) ?? others.find((id) => named(id, true)) ?? null);
    this.checkpoint();
    this.transact(() => {
      const into = this.fragment(first, 'body')!;
      const parts: (Y.XmlElement | Y.XmlText)[] = [];
      for (const id of others) {
        const node = this.node(id)!;
        if (node.title && id !== taken && !isNameOfTime(node.title, node.made)) {
          const name = new Y.XmlElement('paragraph');
          name.setAttribute('kind', 'text');
          name.setAttribute('indent', 0 as unknown as string);
          name.insert(0, [new Y.XmlText(node.title)]);
          parts.push(name);
        }
        const text = this.fragment(id, 'body');
        if (text && !holdsNothing(text))
          parts.push(...text.toArray().map((c) => (c as Y.XmlElement | Y.XmlText).clone()));
      }
      if (parts.length) {
        if (holdsNothing(into)) into.delete(0, into.length);
        into.insert(into.length, parts);
      }
      const tags = [...new Set(nodes.flatMap((n) => n.tags))].sort((a, b) => a.localeCompare(b));
      if (tags.length) keep.set('tags', tags);
      const sources = sourcesIn(nodes.flatMap((n) => n.sources));
      if (sources.length) keep.set('sources', sources);
      if (!Object.keys(nodes[0].about).length) {
        const known = nodes.find((n) => Object.keys(n.about).length)?.about;
        if (known) keep.set('about', aboutOf(known));
      }
      keep.delete('first');

      // The associations: those of the first, then those of each of the others.
      const all = new Set(joined);
      const pairs = new Set<string>();
      const done = new Set<string>();
      const links = [...this.yLinks].sort(([a], [b]) => (a < b ? -1 : 1));
      for (const id of joined)
        for (const [linkId, l] of links) {
          if (done.has(linkId) || !(l instanceof Y.Map)) continue;
          const from = str(l.get('from'));
          const to = str(l.get('to'));
          if (from !== id && to !== id) continue;
          done.add(linkId);
          const ends = [all.has(from) ? first : from, all.has(to) ? first : to];
          const pair = [...ends].sort().join('\n');
          if (ends[0] === ends[1] || pairs.has(pair)) {
            this.yLinks.delete(linkId);
            continue;
          }
          pairs.add(pair);
          if (ends[0] !== from) l.set('from', ends[0]);
          if (ends[1] !== to) l.set('to', ends[1]);
        }

      if (taken) this.setTitle(first, this.node(taken)!.title);
      // Off the surfaces they lay on.
      for (const id of others) {
        const parent = parentNow(this, id);
        if (parent && placesOf(this.yNodes.get(parent)?.get('surface'))[id])
          this.placeOnSurface(parent, { [id]: null });
      }
      this.remove(others);
    });
    this.checkpoint();
    return first;
  },
};
