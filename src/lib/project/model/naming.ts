/**
 * Making an element and giving it its name are one step of undo: what is
 * written as its name goes into the step that made it, however long the
 * writer waits before the first letter. What is written there after a pause
 * can be taken back by itself as long as the name is being written, as
 * anywhere; when the name is left it is all of that one step.
 */

import * as Y from 'yjs';

/** How long after a change the next is of the same step of undo, in milliseconds. */
export const ONE_STEP = 600;

type Step = Y.UndoManager['undoStack'][number];

export class Naming {
  #undo: Y.UndoManager;
  #now: { id: string; step: Step } | null = null;

  /** `isNamed` says whether an element has a name. */
  constructor(undo: Y.UndoManager, isNamed: (id: string) => boolean) {
    this.#undo = undo;
    const written = () => {
      if (this.#now && isNamed(this.#now.id)) undo.captureTimeout = ONE_STEP;
    };
    undo.on('stack-item-added', written);
    undo.on('stack-item-updated', written);
    undo.on('stack-item-popped', () => {
      if (this.#now && !undo.undoStack.includes(this.#now.step)) this.#over();
    });
  }

  #over() {
    this.#now = null;
    this.#undo.captureTimeout = ONE_STEP;
  }

  /** Whether an element that was just made is being given its name. */
  is(id: string): boolean {
    return this.#now?.id === id;
  }

  /** The last step made an element, which is given its name now. */
  begin(id: string) {
    this.end();
    const step = this.#undo.undoStack.at(-1);
    if (!step) return;
    this.#now = { id, step };
    this.#undo.captureTimeout = Infinity;
    this.#undo.lastChange = Date.now();
  }

  /** The name is written: all that was done since the element was made is of the step that made it. */
  end() {
    const step = this.#now?.step;
    if (!step) return;
    this.#over();
    const stack = this.#undo.undoStack;
    for (const later of stack.splice(stack.indexOf(step) + 1)) {
      step.insertions = Y.mergeDeleteSets([step.insertions, later.insertions]);
      step.deletions = Y.mergeDeleteSets([step.deletions, later.deletions]);
      for (const [key, value] of later.meta) if (!step.meta.has(key)) step.meta.set(key, value);
    }
  }

  /**
   * The element is left without a name: the step that made it is taken
   * back, as if it had never been. Whether it was being named.
   */
  leave(id: string): boolean {
    if (!this.is(id)) return false;
    this.end();
    this.#undo.undo();
    this.#undo.clear(false, true);
    return true;
  }
}
