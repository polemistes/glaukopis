/**
 * One change of a document that is brought forward: what is put in, what is said and what is taken away, gathered first and
 * then written. It is written under a number made of all that it puts in and of what that stands between (`made-alike.ts`),
 * so that two copies that do the same write the very same change: what one of them had written elsewhere in the text does
 * not matter for that. What is only taken away needs no number.
 */

import * as Y from 'yjs';
import { placeAt, standOf } from '../changing/texts';
import { isWritten, made, numberOf, writeUnder, type Held, type Part } from '../made-alike';
import type { Thread } from '../types';

type Values = Y.Map<unknown>;
type Holder = Y.XmlFragment | Y.XmlElement;
type Stand = NonNullable<ReturnType<typeof standOf>>;

/** By which something in the document is known in every copy of it. */
const idOf = (item: Y.Item | null | undefined): unknown =>
  item ? [item.id.client, item.id.clock] : null;

export class Batch {
  readonly #doc: Y.Doc;
  /** What the number is made of: all that decides what is written. */
  readonly #told: unknown[] = [];
  readonly #writes: (() => void)[] = [];
  readonly #threads: readonly Values[];

  /** `threads` are the comments on the element that is changed, in an order that is the same in every copy. */
  constructor(doc: Y.Doc, threads: readonly Values[] = []) {
    this.#doc = doc;
    this.#threads = threads;
  }

  /** Whether there is nothing to do. */
  get empty(): boolean {
    return !this.#writes.length;
  }

  /** Puts parts in after another, or first in what holds them. Gives them as they will be there, and in `all` those in them too. */
  put(holder: Holder, after: Part | null, held: readonly Held[], all?: Map<Held, Part>): Part[] {
    const next = after ? after._item!.right : holder._start;
    this.#told.push(['put', idOf(holder._item), idOf(after?._item), idOf(next), held]);
    const parts = held.map((one) => made(one, all));
    this.#writes.push(() => holder.insertAfter(after, parts));
    return parts;
  }

  /** The same before another. */
  putBefore(before: Part, held: readonly Held[], all?: Map<Held, Part>): Part[] {
    return this.put(before.parent as Holder, before.prevSibling as Part | null, held, all);
  }

  /** Says something of a part of a text. */
  say(of: Y.XmlElement, name: string, value: unknown) {
    this.#told.push(['say', idOf(of._item), name, idOf(of._map.get(name)), value]);
    this.#writes.push(() => of.setAttribute(name, value as string));
  }

  /** Says something of an element of the project. */
  sayOfElement(of: Values, name: string, value: unknown) {
    this.#told.push(['of', idOf(of._item), name, idOf(of._map.get(name)), value]);
    this.#writes.push(() => of.set(name, value));
  }

  /** Does something else to it, that `told` tells all of. */
  change(told: unknown, write: () => void) {
    this.#told.push(['change', told]);
    this.#writes.push(write);
  }

  /** Has a part of a text say something no more. */
  unsay(of: Y.XmlElement, names: readonly string[]) {
    const said = names.filter((name) => of.getAttribute(name) !== undefined);
    if (said.length) this.#writes.push(() => said.forEach((name) => of.removeAttribute(name)));
  }

  /** Takes a part out of a text. */
  take(part: Part | Y.Item) {
    const item = part instanceof Y.Item ? part : part._item!;
    this.#writes.push(() => this.#doc.transact((change) => item.delete(change)));
  }

  /**
   * Has the comments on words in one part be on the same words in another, which holds all that the first does after
   * `before` parts of its own. Said before the first is taken out: an end of a comment that stands elsewhere stays there.
   */
  moveComments(from: Y.XmlElement, to: Y.XmlElement, before = 0) {
    for (const thread of this.#threads) {
      const passage = thread.get('passage') as Thread['passage'] | undefined;
      if (!passage) continue;
      const stands = (['from', 'to'] as const).flatMap((end) => {
        const stand = standOf(this.#doc, from, passage[end]);
        return stand ? [{ end, stand }] : [];
      });
      if (!stands.length) continue;
      this.#told.push(['comment', idOf(thread._item), idOf(thread._map.get('passage')), stands]);
      this.#writes.push(() => moveComment(thread, stands, to, before));
    }
  }

  /** Writes all of it; within a change of the document that the caller has begun. */
  write() {
    let number = numberOf(JSON.stringify(this.#told));
    // The same number would be of something else: what this puts in is not there, since what it takes away still is.
    while (isWritten(this.#doc, number)) number = numberOf(`${number}`);
    writeUnder(this.#doc, number, () => {
      for (const write of this.#writes) write();
    });
  }
}

function moveComment(
  thread: Values,
  stands: readonly { end: 'from' | 'to'; stand: Stand }[],
  to: Y.XmlElement,
  before: number,
) {
  const passage = { ...(thread.get('passage') as NonNullable<Thread['passage']>) };
  for (const { end, stand } of stands) passage[end] = placeAt(to, before, stand) ?? passage[end];
  thread.set('passage', passage);
}
