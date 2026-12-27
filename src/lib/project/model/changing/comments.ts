/**
 * Changing the comments of a project: beginning a thread on an element or
 * on a passage of its text, answering in it, changing and taking back one's
 * own notes, and settling a thread. These are methods of `Project`, which
 * takes them in (see there).
 *
 * A note is its author's: only they change or take it back, which the
 * interface sees to, as it does every other rule of a shared project. What
 * is done here is outside undo, by its own origin (`COMMENTS`): the comments
 * are not the text, and Ctrl+Z while one writes must not take a comment
 * away. The threads of an element removed go in the step that removes it,
 * and come back with it on undo.
 */

import * as Y from 'yjs';
import { newId } from '$lib/util/id';
import type { Spot } from '$lib/api/pages';
import { COMMENTS, nowIso } from '../origins';
import type { Project } from '../project.svelte';
import { anchored, sameWay, sharedAt, spotOf, standingsOf } from '../spots';
import type { Note, Position, Thread } from '../types';

/** A place in the text of an element, or in its name. */
type Place = Pick<Spot, 'steps' | 'at'>;

/** A thread in a form that another project can take: the ends of its passage as places in the text, none where they are gone. */
export interface ThreadCarried extends Omit<Thread, 'element' | 'passage'> {
  passage: { from: Place | null; to: Place | null; text: string } | null;
}

/** The notes of a thread as the document holds them. */
type YNotes = Y.Array<Note>;

function notesOf(thread: Y.Map<unknown> | undefined): YNotes | null {
  const notes = thread?.get('notes');
  return notes instanceof Y.Array ? (notes as YNotes) : null;
}

/** Who writes here, as a note names them. */
function author(p: Project): Note['author'] {
  return { id: p.me?.id ?? '', name: p.me?.name ?? '' };
}

export const commentChanges = {
  /**
   * Begins a thread on an element, or on a passage of its text, with its
   * first note. Returns the id of the thread.
   */
  comment(this: Project, element: string, passage: Thread['passage'], text: string): string | null {
    const clean = text.trim();
    if (!clean || !this.yNodes.has(element)) return null;
    const id = newId();
    this.doc.transact(() => {
      const thread = new Y.Map<unknown>();
      thread.set('element', element);
      if (passage)
        thread.set('passage', { from: passage.from, to: passage.to, text: passage.text });
      const notes = new Y.Array<Note>();
      notes.push([{ id: newId(), author: author(this), created: nowIso(), text: clean }]);
      thread.set('notes', notes);
      this.yComments.set(id, thread);
    }, COMMENTS);
    return id;
  },

  /** Answers in a thread, under what was said. */
  reply(this: Project, thread: string, text: string): string | null {
    const clean = text.trim();
    const notes = notesOf(this.yComments.get(thread));
    if (!clean || !notes) return null;
    const id = newId();
    this.doc.transact(
      () => notes.push([{ id, author: author(this), created: nowIso(), text: clean }]),
      COMMENTS,
    );
    return id;
  },

  /** Changes a note: its author's own. */
  editNote(this: Project, thread: string, note: string, text: string) {
    const clean = text.trim();
    const notes = notesOf(this.yComments.get(thread));
    if (!clean || !notes) return;
    const i = notes.toArray().findIndex((n) => n.id === note);
    if (i < 0) return;
    const before = notes.get(i);
    if (before.text === clean) return;
    this.doc.transact(() => {
      notes.delete(i, 1);
      notes.insert(i, [{ ...before, text: clean, edited: nowIso() }]);
    }, COMMENTS);
  },

  /**
   * Takes a note back: its author's own. The thread goes with its last
   * note. Returns what was taken, so that it can be put back.
   */
  deleteNote(this: Project, thread: string, note: string): { index: number; note: Note } | null {
    const notes = notesOf(this.yComments.get(thread));
    if (!notes) return null;
    const index = notes.toArray().findIndex((n) => n.id === note);
    if (index < 0) return null;
    const taken = notes.get(index);
    this.doc.transact(() => {
      if (notes.length === 1) this.yComments.delete(thread);
      else notes.delete(index, 1);
    }, COMMENTS);
    return { index, note: taken };
  },

  /** Puts a note back where it was taken from; or the thread anew, where the note was its last. */
  restoreNote(this: Project, thread: string, taken: { index: number; note: Note }, as: Thread) {
    this.doc.transact(() => {
      let notes = notesOf(this.yComments.get(thread));
      if (!notes) {
        if (!this.yNodes.has(as.element)) return;
        const made = new Y.Map<unknown>();
        made.set('element', as.element);
        if (as.passage) made.set('passage', as.passage);
        if (as.resolved) made.set('resolved', true);
        if (as.card) made.set('card', as.card);
        notes = new Y.Array<Note>();
        made.set('notes', notes);
        this.yComments.set(thread, made);
      }
      notes.insert(Math.min(taken.index, notes.length), [taken.note]);
    }, COMMENTS);
  },

  /** Settles a thread, or opens it again: anyone may. */
  setResolved(this: Project, thread: string, resolved: boolean) {
    const y = this.yComments.get(thread);
    if (!y || (y.get('resolved') === true) === resolved) return;
    this.doc.transact(() => {
      if (resolved) y.set('resolved', true);
      else y.delete('resolved');
    }, COMMENTS);
  },

  /** Has threads be on another element, as where their words are the name of that now: a part of the step that made them so. */
  threadsTo(this: Project, threads: readonly string[], element: string) {
    this.transact(() => {
      for (const id of threads) {
        const y = this.yComments.get(id);
        y?.set('element', element);
        // Where its card stood is said from the element it was of.
        y?.delete('card');
      }
    });
  },

  /** The threads on an element, in a form that another project can take. */
  threadsCarried(this: Project, element: string): ThreadCarried[] {
    const threads = this.threadsOf(element);
    if (!threads.length) return [];
    const parts = { title: this.fragment(element, 'title'), body: this.fragment(element, 'body') };
    const standings = standingsOf(parts);
    const placeOf = (encoded: Uint8Array): Place | null => {
      try {
        const place = Y.decodeRelativePosition(encoded);
        const spot = spotOf(this.doc, parts, place, false, standings);
        return spot && { steps: spot.place, at: spot.at };
      } catch {
        // Bytes that are no place in a text.
        return null;
      }
    };
    return threads.map(({ id, passage, resolved, card, notes }) => ({
      id,
      passage: passage && {
        from: placeOf(passage.from),
        to: placeOf(passage.to),
        text: passage.text,
      },
      resolved,
      card,
      notes: structuredClone(notes),
    }));
  },

  /** Gives an element the threads of another (`threadsCarried`), once it has the text of that: part of the change that makes it. */
  takeThreads(this: Project, element: string, threads: readonly ThreadCarried[]) {
    const parts = { title: this.fragment(element, 'title'), body: this.fragment(element, 'body') };
    const placeIn = (place: Place, before: boolean) => {
      const text = sharedAt(parts, place);
      return text?.text ? anchored(text.node, place.at, before) : null;
    };
    for (const { id, passage, resolved, card, notes } of threads) {
      const thread = new Y.Map<unknown>();
      thread.set('element', element);
      if (passage && parts.body) {
        const [first, last] = [passage.from, passage.to];
        const isThere = first && last && !(sameWay(first.steps, last.steps) && first.at >= last.at);
        const [from, to] = isThere ? [placeIn(first, false), placeIn(last, true)] : [];
        // Words that are gone are quoted yet, and stand nowhere: both ends are at one place.
        const nowhere = Y.createRelativePositionFromTypeIndex(parts.body, 0);
        thread.set('passage', {
          from: Y.encodeRelativePosition(from && to ? from : nowhere),
          to: Y.encodeRelativePosition(from && to ? to : nowhere),
          text: passage.text,
        });
      }
      if (resolved) thread.set('resolved', true);
      if (card) thread.set('card', { ...card });
      const said = new Y.Array<Note>();
      said.push(structuredClone(notes));
      thread.set('notes', said);
      this.yComments.set(this.yComments.has(id) ? newId() : id, thread);
    }
  },

  /** Moves the card of a thread in the diagram, from its element; with nothing, puts it back. */
  setCard(this: Project, thread: string, card: Position | null) {
    const y = this.yComments.get(thread);
    if (!y) return;
    this.doc.transact(() => {
      if (card) y.set('card', { x: Math.round(card.x), y: Math.round(card.y) });
      else y.delete('card');
    }, COMMENTS);
  },
};

/** Takes away the threads of elements that go. */
export function deleteComments(p: Project, elements: Set<string>) {
  for (const [id, thread] of p.yComments) {
    if (elements.has(String(thread.get('element')))) p.yComments.delete(id);
  }
}
