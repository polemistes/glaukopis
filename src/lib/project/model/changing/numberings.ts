/**
 * Numberings changed: those of an element, where they are started and stopped, and what is said by hand of a number. All of it is done in the
 * shared document, so that it is the same from the text, from the pages and from a list, whether an editor shows the
 * text or not. A place is named as the pages name it (`Spot`): the way to a paragraph, and a letter in it.
 *
 * These are methods of `Project`, which takes them in (see there). Each is one step of undo.
 */

import * as Y from 'yjs';
import type { Numbering, NumberingsTurned, NumberSaid } from '$lib/api/numberings';
import type { Spot, Step } from '$lib/api/pages';
import { newId } from '$lib/util/id';
import { kindsAt } from '../document-kinds';
import { isDraft, ordinaryKind } from '../families';
import { blockElements } from '../blocks';
import { FORM, raiseForm } from '../form';
import {
  addNumberingsTo,
  dropNumberings,
  keepNumbering,
  numberingsKept,
  orderNumberingsOf,
  turnedOffIn,
  turnNumberings,
} from '../numberings-kept';
import {
  numberingIn,
  numberingsTurnedIn,
  numberingTurnedIn,
  numberSaidIn,
  numbersSaidIn,
  saysSame,
} from '../numberings-read';
import type { TurnedAt } from '../numberings-turned';
import type { Project } from '../project.svelte';
import { sharedAt } from '../spots';
import { paragraph as paragraphOf } from '../text';
import { subtree } from '../tree';

/** What a numbering is made with: all but its id. */
export type NumberingDraft = Omit<Numbering, 'id'>;

/** A place in the text of an element. */
export type SpotAt = Pick<Spot, 'element' | 'steps' | 'at'>;

const says = (value: Record<string, unknown> | null): boolean =>
  !!value && Object.values(value).some((one) => one !== null && one !== undefined);

function set(el: Y.XmlElement, name: string, value: unknown) {
  if (saysSame(el.getAttribute(name) ?? null, value)) return;
  if (value === null || value === undefined) el.removeAttribute(name);
  else el.setAttribute(name, value as string);
}

/** The paragraph that a spot is in; nothing where there is none. */
function paragraphAt(p: Project, { element, steps }: Pick<Spot, 'element' | 'steps'>) {
  if (!element) return null;
  const parts = { title: p.fragment(element, 'title'), body: p.fragment(element, 'body') };
  const found = sharedAt(parts, { steps })?.node;
  return found instanceof Y.XmlElement && found.nodeName === 'paragraph' ? found : null;
}

/** Whether a spot is at the beginning of a text in which nothing was ever written: that has no paragraph yet, though an editor shows one. */
function isUnwritten(p: Project, { element, steps }: Pick<Spot, 'element' | 'steps'>): boolean {
  const [step, ...more] = steps;
  const isFirst = typeof step === 'object' && 'block' in step && step.block === 0 && !more.length;
  return isFirst && !!element && p.fragment(element, 'body')?.length === 0;
}

const longOf = (part: unknown): number => (part instanceof Y.XmlText ? part.length : 1);

/** Which of the parts of a paragraph begins so far into it, or holds that place, and how far into that. */
function partAt(paragraph: Y.XmlElement, at: number): { index: number; into: number } {
  let left = at;
  const parts = paragraph.toArray();
  for (const [index, part] of parts.entries()) {
    const long = longOf(part);
    if (left < long) return { index, into: left };
    left -= long;
  }
  return { index: parts.length, into: 0 };
}

/** Parts the words of a paragraph at a place, where it stands among them; and gives where something put there would stand. */
function partedAt(paragraph: Y.XmlElement, at: number): number {
  const { index, into } = partAt(paragraph, at);
  if (!into) return index;
  const words = paragraph.get(index) as Y.XmlText;
  const rest: { insert: string; attributes?: object }[] = [];
  let before = 0;
  for (const run of words.toDelta() as { insert: string; attributes?: object }[]) {
    const insert = run.insert.slice(Math.max(0, into - before));
    before += run.insert.length;
    if (insert) rest.push({ ...run, insert });
  }
  words.delete(into, words.length - into);
  const tail = new Y.XmlText();
  tail.applyDelta(rest);
  paragraph.insert(index + 1, [tail]);
  return index + 1;
}

/** The same of a number that is put there: after the mark of a line that begins there, which must stand first in it to be read. */
function numberAt(paragraph: Y.XmlElement, at: number): number {
  const index = partedAt(paragraph, at);
  const next = index < paragraph.length ? (paragraph.get(index) as unknown) : null;
  return next instanceof Y.XmlElement && next.nodeName === 'linemark' ? index + 1 : index;
}

/** Where the line begins that a place is in. */
function lineStart(paragraph: Y.XmlElement, at: number): number {
  let start = 0;
  let so = 0;
  for (const part of paragraph.toArray()) {
    if (so >= at) break;
    so += longOf(part);
    if (part instanceof Y.XmlElement && part.nodeName === 'hard_break') start = so;
  }
  return start;
}

/** A numbering that belongs to an element, as the document has it now. */
const ownOf = (node: Parameters<typeof numberingsKept>[0], id: string) =>
  numberingsKept(node).find((one) => one.id === id);

/** Has the document say that its texts are of the form that knows numberings, before anything of that is written. */
const sayForm = (p: Project) => raiseForm(p.doc, FORM);

/** Something is said of a number in a text, and is no writing of that: the pages are to show it at once. */
const saidOfNumber = (p: Project) => void p.pagesChanged++;

/** What is said, with a change of it laid over: what is changed to nothing is said no more. */
function changed(said: NumberSaid | null, change: Partial<NumberSaid> | null): NumberSaid | null {
  if (!change) return null;
  const next: Record<string, unknown> = { ...said, ...change };
  for (const key of Object.keys(next)) if (next[key] === undefined) delete next[key];
  return numberSaidIn(next);
}

/** Says something of a numbering at the line that a place is in. */
function sayAtLine(
  paragraph: Y.XmlElement,
  at: number,
  id: string,
  change: Partial<NumberSaid> | null,
) {
  const { mark, index } = markAt(paragraph, at);
  const said = numbersSaidIn(mark?.getAttribute('numbers')) ?? {};
  const one = changed(said[id] ?? null, change);
  const next = { ...said };
  if (one) next[id] = one;
  else delete next[id];
  const numbers = Object.keys(next).length ? next : null;
  if (mark) {
    set(mark, 'numbers', numbers);
    if (!says(mark.getAttributes())) paragraph.delete(index, 1);
  } else if (numbers) {
    const made = new Y.XmlElement('linemark');
    made.setAttribute('numbers', numbers as unknown as string);
    paragraph.insert(index, [made]);
  }
}

const placeMade = (id: string, said: NumberSaid | null): Y.XmlElement => {
  const made = new Y.XmlElement('place');
  made.setAttribute('numbering', id);
  if (said) made.setAttribute('said', said as unknown as string);
  return made;
};

/** The number at a place, of a numbering; nothing where none stands there. */
function placeAt(paragraph: Y.XmlElement, at: number, id: string) {
  const { index, into } = partAt(paragraph, at);
  const part = !into && index < paragraph.length ? (paragraph.get(index) as unknown) : null;
  return part instanceof Y.XmlElement &&
    part.nodeName === 'place' &&
    part.getAttribute('numbering') === id
    ? { place: part, index }
    : null;
}

/**
 * Says where a numbering is started and stopped at a paragraph: from it on, and after it. What is `null` is said no more,
 * and what is left out stays as it is.
 */
export function turn(paragraph: Y.XmlElement, id: string, said: Pick<TurnedAt, 'from' | 'after'>) {
  const all: NumberingsTurned = { ...numberingsTurnedIn(paragraph.getAttribute('numberings')) };
  const next = numberingTurnedIn({ ...all[id], ...said });
  if (next) all[id] = next;
  else delete all[id];
  set(paragraph, 'numberings', Object.keys(all).length ? all : null);
}

/** The mark of the line that a place is in, and where that stands or would. */
function markAt(paragraph: Y.XmlElement, at: number) {
  const { index } = partAt(paragraph, lineStart(paragraph, at));
  const first = index < paragraph.length ? (paragraph.get(index) as unknown) : null;
  const mark = first instanceof Y.XmlElement && first.nodeName === 'linemark' ? first : null;
  return { mark, index };
}

/** Everything in a text, from the innermost on and from the end, so that what has been gone through can be taken away. */
function within(part: Y.XmlFragment | Y.XmlElement, visit: (el: Y.XmlElement) => void) {
  for (const child of part.toArray().reverse())
    if (child instanceof Y.XmlElement) {
      within(child, visit);
      visit(child);
    }
}

export const numberingChanges = {
  /** Gives an element a numbering, last among its own. Returns its id. */
  addNumbering(this: Project, element: string, draft: NumberingDraft, id = newId()): string | null {
    return this.addNumberings(element, [{ ...draft, id }])[0] ?? null;
  },

  /** The same of several, each with the id that it has where the element has none of that: a set that was saved is so given. Returns their ids. */
  addNumberings(this: Project, element: string, numberings: readonly Numbering[]): string[] {
    const node = this.yNodes.get(element);
    const given = numberings.flatMap((one) => numberingIn(one) ?? []);
    if (!node || !given.length) return [];
    sayForm(this);
    this.transact(() => addNumberingsTo(node, given));
    return given.map((one) => one.id);
  },

  /** Changes what is said of a numbering of an element: what is changed to nothing is said no more. */
  changeNumbering(this: Project, element: string, id: string, change: Partial<NumberingDraft>) {
    const node = this.yNodes.get(element);
    const one = ownOf(node, id);
    const next = one && numberingIn({ ...one, ...change, id });
    if (!node || !next || saysSame(one, next)) return;
    this.transact(() => keepNumbering(node, next));
  },

  /** Has one of the numberings of an element be what is given, as it was at another time: the whole of it, and at that place among them where there is none of its id. */
  putNumbering(this: Project, element: string, numbering: Numbering, index: number) {
    const node = this.yNodes.get(element);
    if (!node) return;
    sayForm(this);
    this.transact(() => {
      if (ownOf(node, numbering.id)) keepNumbering(node, numbering);
      else addNumberingsTo(node, [numbering], index);
    });
  },

  /** Puts the numberings of an element in another order. */
  orderNumberings(this: Project, element: string, ids: readonly string[]) {
    const node = this.yNodes.get(element);
    if (node) this.transact(() => orderNumberingsOf(node, ids));
  },

  /** Has a numbering belong to another element, over or under the one it belonged to, last among the numberings of that. */
  moveNumbering(this: Project, element: string, id: string, to: string) {
    const [node, target] = [this.yNodes.get(element), this.yNodes.get(to)];
    const one = ownOf(node, id);
    if (!node || !one || !target || to === element || ownOf(target, id)) return;
    this.transact(() => {
      dropNumberings(node, [id]);
      addNumberingsTo(target, [one]);
    });
  },

  /**
   * Takes a numbering away, and with it all that is said of it in the texts that it reached: its places, what was said by
   * hand of its numbers, and where it was started and stopped.
   */
  removeNumbering(this: Project, element: string, id: string) {
    const node = this.yNodes.get(element);
    if (!node || !ownOf(node, id)) return;
    this.transact(() => {
      dropNumberings(node, [id]);
      this.forgetNumbering(element, id);
    });
  },

  /**
   * Takes numberings off an element that are the document type's from now on, with the same ids: what is said of them in the
   * texts, and where they are turned on and off, is then said of those.
   */
  handNumberings(this: Project, element: string, ids: readonly string[]) {
    const node = this.yNodes.get(element);
    const handed = ids.filter((id) => ownOf(node, id));
    if (node && handed.length) this.transact(() => dropNumberings(node, handed));
  },

  /** Lets go of all that is said of a numbering in the texts of an element and of those under it, but under one that has a numbering of the same id itself. */
  forgetNumbering(this: Project, element: string, id: string) {
    const tree = this.tree();
    const passed = new Set<string>();
    this.transact(() => {
      for (const one of subtree(tree, element)) {
        const node = this.node(one);
        const over = tree.parent.get(one);
        const has = one !== element && !!node?.numberings.some((n) => n.id === id);
        if (!node || has || (one !== element && over && passed.has(over))) {
          passed.add(one);
          continue;
        }
        if (node.numberingsOff.includes(id)) this.turnNumbering(one, id, true);
        const body = this.fragment(one, 'body');
        if (!body) continue;
        within(body, (el) => {
          const holder = el.parent as Y.XmlElement;
          const take = () => holder.delete(holder.toArray().indexOf(el), 1);
          if (el.nodeName === 'place') {
            if (el.getAttribute('numbering') === id) take();
          } else if (el.nodeName === 'linemark') {
            const { [id]: gone, ...rest } = numbersSaidIn(el.getAttribute('numbers')) ?? {};
            if (!gone) return;
            set(el, 'numbers', Object.keys(rest).length ? rest : null);
            if (!says(el.getAttributes())) take();
          } else if (el.nodeName === 'paragraph') {
            const { [id]: gone, ...rest } = numberingsTurnedIn(el.getAttribute('numberings')) ?? {};
            if (gone !== undefined) set(el, 'numberings', Object.keys(rest).length ? rest : null);
          }
        });
      }
    });
  },

  /** Turns a numbering that reaches an element off for it and all that is under it, or on again. */
  turnNumbering(this: Project, element: string, id: string, on: boolean) {
    const node = this.yNodes.get(element);
    if (!node || turnedOffIn(node).includes(id) !== on) return;
    sayForm(this);
    this.transact(() => turnNumberings(node, [id], on));
  },

  /**
   * Says where a numbering is started and stopped at some paragraphs of the text of an element (`turn`). What to say so
   * that it is on or off for some paragraphs is told by `turnedFor` (`numberings-turned.ts`).
   */
  turnNumberingAt(this: Project, element: string, id: string, turned: readonly TurnedAt[]) {
    if (!turned.length) return;
    sayForm(this);
    this.transact(() => {
      for (const { steps, ...said } of turned) {
        const paragraph = paragraphAt(this, { element, steps: [...steps] });
        if (paragraph) turn(paragraph, id, said);
      }
    });
    saidOfNumber(this);
  },

  /**
   * Says something by hand of a number, or of a line that has none. What is changed to nothing is said no more, and with
   * nothing at all everything that was said is let go. Of a numbering of places it is that which stands at the spot; of
   * the lines of the page it stands at the spot itself, by which the line is found; of any other at the line that the
   * spot is in.
   */
  sayNumber(
    this: Project,
    spots: SpotAt | readonly SpotAt[],
    of: Pick<Numbering, 'id' | 'numbers'>,
    change: Partial<NumberSaid> | null,
  ) {
    sayForm(this);
    this.transact(() => {
      // From the end, since what is put in moves what comes after it.
      for (const spot of Array.isArray(spots) ? [...spots].reverse() : [spots as SpotAt]) {
        const paragraph = paragraphAt(this, spot);
        if (!paragraph) continue;
        if (of.numbers !== 'places' && of.numbers !== 'page-lines') {
          sayAtLine(paragraph, spot.at, of.id, change);
          continue;
        }
        const there = placeAt(paragraph, spot.at, of.id);
        const said = changed(numberSaidIn(there?.place.getAttribute('said')), change);
        if (there) {
          if (said || of.numbers === 'places') set(there.place, 'said', said);
          else paragraph.delete(there.index, 1);
        } else if (said && of.numbers === 'page-lines')
          paragraph.insert(numberAt(paragraph, spot.at), [placeMade(of.id, said)]);
      }
    });
    saidOfNumber(this);
  },

  /** What is said by hand of a number, or of a line that has none, by the same spot; nothing where that is nothing. */
  numberSaid(
    this: Project,
    spot: SpotAt,
    of: Pick<Numbering, 'id' | 'numbers'>,
  ): NumberSaid | null {
    const paragraph = paragraphAt(this, spot);
    if (!paragraph) return null;
    if (of.numbers === 'places' || of.numbers === 'page-lines')
      return numberSaidIn(placeAt(paragraph, spot.at, of.id)?.place.getAttribute('said'));
    return numbersSaidIn(markAt(paragraph, spot.at).mark?.getAttribute('numbers'))?.[of.id] ?? null;
  },

  /** Whether a number of places can stand at a spot: in a paragraph that is counted, and so in no note, name or draft note. */
  takesPlace(this: Project, spot: SpotAt): boolean {
    if (isUnwritten(this, spot)) return true;
    const paragraph = paragraphAt(this, spot);
    const kind = paragraph?.getAttribute('kind') ?? ordinaryKind();
    return !!paragraph && !isDraft(kind, kindsAt(this, spot.element!));
  },

  /** Puts a number of a numbering of places at a spot, with what is said of it. Whether it could stand there. */
  putPlace(this: Project, spot: SpotAt, id: string, said: NumberSaid | null = null): boolean {
    if (!this.takesPlace(spot)) return false;
    sayForm(this);
    this.transact(() => {
      // Nothing has been written there yet: it is written in now.
      if (isUnwritten(this, spot))
        this.fragment(spot.element!, 'body')!.insert(0, blockElements([paragraphOf([])]));
      const paragraph = paragraphAt(this, spot)!;
      paragraph.insert(numberAt(paragraph, spot.at), [placeMade(id, numberSaidIn(said))]);
    });
    saidOfNumber(this);
    return true;
  },

  /** Takes away the number that stands at a spot. */
  takePlace(this: Project, spot: SpotAt, id: string) {
    const paragraph = paragraphAt(this, spot);
    const there = paragraph && placeAt(paragraph, spot.at, id);
    if (!there) return;
    this.transact(() => paragraph.delete(there.index, 1));
    saidOfNumber(this);
  },

  /** Moves a number to another spot, with what is said of it. */
  movePlace(this: Project, from: SpotAt, to: SpotAt, id: string) {
    const [source, target] = [paragraphAt(this, from), paragraphAt(this, to)];
    const there = source && placeAt(source, from.at, id);
    if (!there || !target) return;
    if (source === target && (to.at === from.at || to.at === from.at + 1)) return;
    this.transact(() => {
      const said = numberSaidIn(there.place.getAttribute('said'));
      source.delete(there.index, 1);
      const at = source === target && to.at > from.at ? to.at - 1 : to.at;
      target.insert(numberAt(target, at), [placeMade(id, said)]);
    });
    saidOfNumber(this);
  },

  /**
   * Has numbers stand in the place of what was typed, each from a letter to another, given in the order that they stand in.
   * Of a numbering of places they stand there themselves. Of any other what is said is said of the line or of the paragraph
   * that they stood in, or at another place, `saidAt`, as that is once all of them are gone.
   */
  placesForTyped(
    this: Project,
    typed: readonly (SpotAt & {
      to: number;
      said: NumberSaid | null;
      saidAt?: Pick<Spot, 'steps' | 'at'>;
    })[],
    of: Pick<Numbering, 'id' | 'numbers'>,
  ) {
    sayForm(this);
    this.transact(() => {
      /** How much of each paragraph goes out of it. */
      const gone = new Map<Y.XmlElement, number>();
      const inOrder = typed
        .flatMap(({ to, said, saidAt, ...spot }) => {
          const paragraph = paragraphAt(this, spot);
          if (!paragraph) return [];
          const before = gone.get(paragraph) ?? 0;
          gone.set(paragraph, before + to - spot.at);
          const at = saidAt ?? { steps: spot.steps, at: spot.at - before };
          return [{ paragraph, at: spot.at, to, said, saidAt: { element: spot.element, ...at } }];
        })
        .reverse();
      for (const { paragraph, at, to, said } of inOrder) {
        const [first, last] = [partedAt(paragraph, at), partedAt(paragraph, to)];
        // Parted once more at the second place, the first is where it was.
        paragraph.delete(first, last - first);
        if (of.numbers === 'places')
          paragraph.insert(first, [placeMade(of.id, numberSaidIn(said))]);
      }
      if (of.numbers === 'places') return;
      // Said once all of them are gone, and from the end: what is put in to say it moves what stands after it.
      for (const { said, saidAt } of inOrder.sort((a, b) => b.saidAt.at - a.saidAt.at)) {
        const its = said && paragraphAt(this, saidAt);
        if (!its) continue;
        if (of.numbers === 'page-lines')
          its.insert(numberAt(its, saidAt.at), [placeMade(of.id, numberSaidIn(said))]);
        else sayAtLine(its, of.numbers === 'lines' ? saidAt.at : 0, of.id, said);
      }
    });
    saidOfNumber(this);
  },
};
