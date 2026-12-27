/**
 * What was said on the pages of a table, an image or a formula stays with it
 * where it is moved: dragged elsewhere in its text, put beside another or by
 * itself, cut and pasted in the same text, into another element or into another
 * document; and comes back with it by undo (`project/model/things-said.ts` says why it
 * must be moved at all). Its captions go with it, and what was said of them.
 *
 * A thing is known by its id, which goes with it through a drag and through the
 * clipboard, and which no two things of a text share (`ids` of
 * `editor/plugins.ts`). Where a change of the editor takes a thing out of its
 * text or puts one in, what is said within each thing of the text is read just
 * before the shared document is told of the change; and once it has been:
 *
 * - a thing that another stands for now, in the same text, has it said of that
 *   one, and the old lets it go;
 * - a thing that is no longer in the text is remembered with what was said
 *   within it, for a while;
 * - a thing put into a text that was remembered so, as one that was cut, has it
 *   said of it, and the old lets it go. Not where the old has come back, as when
 *   the cut was undone: then what was pasted is a copy.
 *
 * A copy is a thing of its own, and takes nothing of what was said on the pages of
 * the first, as a copy of an image never has: what it says in the text itself,
 * how wide it is and where it stands, it has as its first had it.
 *
 * Nothing is done for a change that moves no thing, as a letter typed: the
 * steps of the change are looked at where they are, and the text is not read.
 * What is put is part of the step of undo of the change that moved it.
 */

import { Plugin, PluginKey, type Transaction } from 'prosemirror-state';
import { ReplaceAroundStep, ReplaceStep } from 'prosemirror-transform';
import type { Node } from 'prosemirror-model';
import { ySyncPluginKey } from 'y-prosemirror';
import type * as Y from 'yjs';
import type { Project } from '$lib/project/model/project.svelte';
import {
  THINGS,
  letGo,
  putWithin,
  saidWithin,
  standsIn,
  thingsOf,
  type SaidWithin,
} from '$lib/project/model/things-said';

/** Of the binding of the editor to the document, what is asked here. */
interface Binding {
  type: Y.XmlFragment;
  _prosemirrorChanged(doc: Node): void;
}

/** A thing that left its text, with what was said within it. */
interface Left {
  project: WeakRef<Project>;
  element: string;
  ids: string[];
  said: SaidWithin['said'];
}

/** The things that left their texts last, by their ids: so many at most. */
const MOST_REMEMBERED = 64;
const left = new Map<string, Left>();

function remember(id: string, one: Left) {
  left.delete(id);
  left.set(id, one);
  for (const old of left.keys()) {
    if (left.size <= MOST_REMEMBERED) break;
    left.delete(old);
  }
}

/** Remembers a thing that is taken out of its text where no editor does it, as one that is cut on the pages. */
export function thingLeaves(project: Project, element: string, id: string, said: SaidWithin) {
  remember(id, { project: new WeakRef(project), element, ...said });
}

/** Forgets every thing that left its text: for tests. */
export const forgetLeft = () => left.clear();

/** Whether a node is a thing, or holds one, short of the text of a paragraph. */
function holdsThing(node: Node): boolean {
  if (THINGS.includes(node.type.name)) return true;
  if (node.isTextblock || node.isLeaf) return false;
  let found = false;
  node.forEach((child) => (found ||= holdsThing(child)));
  return found;
}

/** Whether a change takes a thing out of the text or puts one in: by its steps alone. */
function movesThings(tr: Transaction): boolean {
  return tr.steps.some((step, n) => {
    if (!(step instanceof ReplaceStep || step instanceof ReplaceAroundStep)) return false;
    const { from, to, slice } = step as ReplaceStep & { from: number; to: number };
    let found = false;
    slice.content.forEach((node) => (found ||= holdsThing(node)));
    if (found || from === to) return found;
    // What is taken out whole; what is wrapped or lifted is made anew too.
    const around = step instanceof ReplaceAroundStep;
    tr.docs[n].nodesBetween(from, to, (node, pos) => {
      if (found) return false;
      if (THINGS.includes(node.type.name) && (around || (pos >= from && pos + node.nodeSize <= to)))
        found = true;
      return !found && !node.isTextblock;
    });
    return found;
  });
}

const key = new PluginKey<number>('things moved');

/** What a text was before a change that moves things: its things, and what was said within them. */
interface Before {
  element: string;
  text: Y.XmlFragment;
  things: Map<string, Y.XmlElement>;
  said: Map<string, SaidWithin>;
}

function before(p: Project, text: Y.XmlFragment): Before | null {
  const element = p.ownerOf(text);
  if (!element) return null;
  const things = thingsOf(text);
  return { element, text, things, said: saidWithin(p, element, things) };
}

/** Once the document has been told of the change: what was said goes with the things it was said within. */
function after(p: Project, was: Before) {
  if (p.doc.isDestroyed || !p.yNodes.has(was.element)) return;
  const { element } = was;
  const now = thingsOf(was.text);
  p.transact(() => {
    for (const [id, within] of was.said) {
      const thing = now.get(id);
      if (thing === was.things.get(id)) continue;
      // What cannot be said of the thing it is now stays where it was.
      if (thing) {
        if (putWithin(p, element, thing, within.said)) letGo(p, element, within.ids);
      } else remember(id, { project: new WeakRef(p), element, ...within });
    }
    for (const [id, thing] of now) {
      if (was.things.has(id)) continue;
      const gone = left.get(id);
      if (!gone) continue;
      left.delete(id);
      const from = gone.project.deref();
      const there = from && !from.doc.isDestroyed ? from : null;
      // The first is there again: this is a copy of it.
      if (there && standsIn(there, gone.element, gone.ids)) continue;
      if (!putWithin(p, element, thing, gone.said)) continue;
      if (there === p) letGo(p, gone.element, gone.ids);
      else if (there) there.transact(() => letGo(there, gone.element, gone.ids));
    }
  });
}

/** The plugin of a project's editors that has what was said of a thing go with it. */
export function thingsMoved(project: Project): Plugin<number> {
  return new Plugin<number>({
    key,
    state: {
      init: () => 0,
      apply: (tr, count) =>
        tr.docChanged && !tr.getMeta(ySyncPluginKey) && movesThings(tr) ? count + 1 : count,
    },
    view(view) {
      const binding = (ySyncPluginKey.getState(view.state) as { binding?: Binding } | undefined)
        ?.binding;
      if (!binding) return {};
      let told = key.getState(view.state) ?? 0;
      const tell = binding._prosemirrorChanged;
      binding._prosemirrorChanged = function (doc) {
        const count = key.getState(view.state) ?? 0;
        const was = doc === view.state.doc && count !== told ? before(project, binding.type) : null;
        told = count;
        tell.call(this, doc);
        // Not while the binding is telling the document: what is put marks the cells of a table, which
        // the editor is to be told of in turn.
        if (was) queueMicrotask(() => after(project, was));
      };
      return { destroy: () => (binding._prosemirrorChanged = tell) };
    },
  });
}
