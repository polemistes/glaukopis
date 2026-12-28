/**
 * What is done from the list to an element of a document that is open: moved by the keys, or set as something. It is a
 * step of undo of that document, as it is in its own views, and a change of the list as well, among those of folders
 * and documents and in their order. Nothing is said of it, as nothing is in the views of the document.
 */

import type { Project } from '$lib/project/model/project.svelte';
import { lastStep, writeElsewhere } from '../elsewhere';
import { closedTrees } from './closed.svelte';
import { homeUndo } from './undo.svelte';

type Item = NonNullable<ReturnType<typeof lastStep>>;

/** A step of undo of a document, followed as it is undone and done again there. It does not hold the document in memory. */
class Step {
  /** Whether it is done, and not undone. */
  done = true;
  readonly #project: WeakRef<Project>;
  #item: Item;

  constructor(project: Project, item: Item) {
    this.#project = new WeakRef(project);
    this.#item = item;
    const { undoManager } = project;
    undoManager.on('stack-item-popped', ({ stackItem, type }) => {
      if (stackItem !== this.#item) return;
      this.done = type === 'redo';
      // What takes its place, to be done again or undone, is the last there.
      this.#item = (this.done ? undoManager.undoStack : undoManager.redoStack).at(-1) ?? stackItem;
    });
  }

  /** Undoes it, or does it again, where that is what the document itself would do now. Whether it did. */
  turned(): boolean {
    const project = this.#project.deref();
    if (!project || project.closed) return false;
    const { undoStack, redoStack } = project.undoManager;
    if ((this.done ? undoStack : redoStack).at(-1) !== this.#item) return false;
    if (this.done) project.undo();
    else project.redo();
    return true;
  }
}

/** Makes a change in a document as a step of its own, and gives that; none where nothing was changed. */
function stepOf(project: Project, change: () => void): Step | null {
  project.checkpoint();
  const before = lastStep(project);
  change();
  project.checkpoint();
  const item = lastStep(project);
  return item && item !== before ? new Step(project, item) : null;
}

/** Makes a change of an open document that the list undoes too, as long as nothing was done in the document since. */
export function doneInList(project: Project, change: () => void) {
  const step = stepOf(project, change);
  if (!step) return;
  const turn = (done: boolean) => async () => {
    if (step.done === done) return false;
    if (!step.turned()) throw new Error('');
  };
  homeUndo.remember({ undo: turn(false), redo: turn(true) });
}

/** Where an element stands: under which, and before which of those there; before none, it is the last. */
interface Place {
  parent: string;
  before: string | null;
}

function placeOf(project: Project, id: string): Place | null {
  const tree = project.tree();
  const parent = tree.parent.get(id);
  if (!parent) return null;
  const beside = tree.children.get(parent) ?? [];
  return { parent, before: beside[beside.indexOf(id) + 1] ?? null };
}

/** Puts an element of a document, open or not, at a place, as a step of its own. */
async function put(of: string, id: string, { parent, before }: Place): Promise<Step> {
  const step = await writeElsewhere(of, (project) => {
    const at = before ? (project.tree().children.get(parent) ?? []).indexOf(before) : -1;
    const index = at < 0 ? undefined : at;
    return stepOf(project, () => project.move([id], parent, index, { pos: null }));
  });
  // It, or what it stood under, is gone.
  if (!step) throw new Error('');
  closedTrees.again(of);
  return step;
}

/**
 * Moves an element of an open document, whose id is `of`, so that the list takes that back as well, and nothing else:
 * also where something was written in the document since, or it was closed. Then the element is put where it stood.
 * Whether it moved.
 */
export function movedInList(of: string, project: Project, id: string, move: () => void): boolean {
  const from = placeOf(project, id);
  let step = stepOf(project, move);
  const to = placeOf(project, id);
  if (!step || !from || !to) return false;
  /** Where it stands while the step is done: where it was moved, or, after it was put back by one, where it was. */
  let there = to;
  const go = (place: Place) => async () => {
    if ((there === place) === step!.done) return false;
    if (step!.turned()) return;
    step = await put(of, id, place);
    there = place;
  };
  homeUndo.remember({ undo: go(from), redo: go(to) });
  return true;
}
