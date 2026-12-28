/**
 * What the engine of the history works out, done in the document that is
 * worked in: as a change of this person's, which undo takes back and the
 * history keeps like any other. See `Edit` in `engine.ts`.
 */

import * as Y from 'yjs';
import { updateYFragment } from 'y-prosemirror';
import { bodySchema, titleSchema } from '$lib/project/model/schema';
import type { Project } from '$lib/project/model/project.svelte';
import type { Edit, NodeJSON, Put } from './engine';
import { findItem, idWord, wordId } from './moments';
import type { PutBack, Run } from './types';

/** The item with this number, where it is there. */
function standing(doc: Y.Doc, id: Y.ID | null): Y.Item | null {
  const item = id ? findItem(doc, id) : null;
  return item && !item.deleted ? item : null;
}

function typeOf(doc: Y.Doc, word: string): Y.XmlElement | null {
  const content = standing(doc, wordId(word))?.content;
  return content instanceof Y.ContentType && content.type instanceof Y.XmlElement
    ? content.type
    : null;
}

/** Makes a Yjs element what the node says, keeping what is the same. */
function fill(doc: Y.Doc, element: Y.XmlElement, node: NodeJSON) {
  let top: Y.XmlFragment = element;
  while (top.parent instanceof Y.XmlFragment) top = top.parent;
  const schema = top._item?.parentSub === 'title' ? titleSchema : bodySchema;
  const made = schema.nodeFromJSON(node);
  updateYFragment(doc, element, made, { mapping: new Map(), isOMark: new Map() });
}

const childrenOf = (block: Y.XmlFragment) => block.toArray() as (Y.XmlElement | Y.XmlText)[];

/** Where a letter is in its text, or a thing in the text in its line. */
function placeOf(item: Y.Item, clock: number): number {
  let at = clock - item.id.clock;
  for (let left = item.left; left; left = left.left)
    if (!left.deleted && left.countable) at += left.length;
  return at;
}

/** The letters and things of a run that are there, those of one item together, the last first. */
function partsOf(doc: Y.Doc, [client, clock, length]: Run) {
  const parts: { item: Y.Item; clock: number; length: number }[] = [];
  for (let at = clock; at < clock + length;) {
    const item = findItem(doc, Y.createID(client, at));
    const end = Math.min(clock + length, item ? item.id.clock + item.length : at + 1);
    if (item && !item.deleted) parts.unshift({ item, clock: at, length: end - at });
    at = end;
  }
  return parts;
}

/** The marks of the letters of a text, as Yjs has them, with nothing for those that it has elsewhere and are not among these. */
function marksOf(text: Y.XmlText, marks: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (let item = text._start; item !== null; item = item.right)
    if (!item.deleted && item.content instanceof Y.ContentFormat) out[item.content.key] = null;
  for (const [mark, said] of Object.entries(marks)) out[mark] = said === true ? {} : said;
  return out;
}

/** The letters of a text from a place on, in a text of their own, with their marks. */
function tailOf(text: Y.XmlText, from: number): Y.XmlText {
  const tail = new Y.XmlText();
  const delta: { insert: string; attributes?: object }[] = [];
  let at = 0;
  for (const part of text.toDelta() as { insert: string; attributes?: object }[]) {
    const insert = part.insert.slice(Math.max(0, from - at));
    at += part.insert.length;
    if (insert) delta.push({ ...part, insert });
  }
  tail.applyDelta(delta);
  return tail;
}

/**
 * Does what becomes of a line, from its end to its beginning: what is made goes in front of what
 * stands after it. Only what is said to go goes, by the items it is made of. A comparison with how the line is
 * to read would take other letters for them, where the same words stand beside, and with those what
 * others changed there and what is commented on. Returns what was written, and what that stands for.
 */
function writeLine(doc: Y.Doc, line: Y.XmlElement, puts: Put[]): Run[] {
  const written: Run[] = [];
  let next: Y.ID | null = null;
  const first = ([client, clock]: Run) => Y.createID(client, clock);
  for (let i = puts.length - 1; i >= 0; i--) {
    const put = puts[i];
    if (put.kind === 'keep') next = standing(doc, first(put.runs[0])) ? first(put.runs[0]) : next;
    else if (put.kind === 'drop') {
      for (const run of [...put.runs].reverse())
        for (const { item, clock, length } of partsOf(doc, run))
          (item.parent as Y.XmlText | Y.XmlElement).delete(placeOf(item, clock), length);
    } else if (put.kind === 'say') {
      for (const run of put.runs)
        for (const { item, clock, length } of partsOf(doc, run)) {
          const { parent, content } = item;
          if (put.marks && parent instanceof Y.XmlText)
            parent.format(placeOf(item, clock), length, marksOf(parent, put.marks));
          if (put.attrs && content instanceof Y.ContentType) say(content.type, put.attrs);
        }
      next = first(put.runs[0]);
    } else if (put.node.type === 'text') {
      // Words that a thing is yet to be put in front of are a text of their own.
      const before = puts[i - 1];
      const apart = before?.kind === 'make' && before.node.type !== 'text';
      const made = write(doc, line, standing(doc, next), next, put.node, apart);
      written.push(...made, ...put.was);
      if (made.length) next = first(made[0]);
    } else {
      const before = puts.slice(0, i).findLast((one) => one.kind === 'keep' || one.kind === 'say');
      const last = before && 'runs' in before ? first(before.runs.at(-1)!) : null;
      const made = putThing(doc, line, { last, next }, put);
      written.push(made, ...put.was);
      next = first(made);
    }
  }
  return written;
}

/** Has a thing in the text say what it is given, and nothing else. */
function say(thing: unknown, attrs: Record<string, unknown>) {
  if (!(thing instanceof Y.XmlElement)) return;
  const now = thing.getAttributes() as Record<string, unknown>;
  for (const name of Object.keys(now)) if (!(name in attrs)) thing.removeAttribute(name);
  for (const [name, value] of Object.entries(attrs))
    if (value === null) thing.removeAttribute(name);
    else if (JSON.stringify(now[name]) !== JSON.stringify(value))
      thing.setAttribute(name, value as string);
}

/** The part of a line that an item is in, or is: a text, or a thing. */
const childOf = (line: Y.XmlElement, item: Y.Item | null): Y.Item | null =>
  item && item.parent !== line ? (item.parent as Y.XmlText)._item : item;

/** Writes words in front of what stands in a line, or at its end; `apart`, in a text of their own. What they are made of. */
function write(
  doc: Y.Doc,
  line: Y.XmlElement,
  item: Y.Item | null,
  next: Y.ID | null,
  node: NodeJSON,
  apart: boolean,
): Run[] {
  const marks = Object.fromEntries((node.marks ?? []).map((m) => [m.type, m.attrs ?? true]));
  const from = Y.getState(doc.store, doc.clientID);
  let text = item?.parent instanceof Y.XmlText ? item.parent : null;
  let at = item ? placeOf(item, next!.clock) : 0;
  if (!text) {
    const child = item ? at : line.length;
    const before = child > 0 && !apart ? childrenOf(line)[child - 1] : null;
    text = before instanceof Y.XmlText ? before : new Y.XmlText();
    if (text !== before) line.insert(child, [text]);
    at = text.length;
  }
  text.insert(at, node.text ?? '', marksOf(text, marks));
  const made: Run[] = [];
  for (let one = text._start; one !== null; one = one.right) {
    const { client, clock } = one.id;
    if (client === doc.clientID && clock >= from && one.content instanceof Y.ContentString)
      made.push([client, clock, one.length]);
  }
  return made;
}

/** Puts a thing in the text between two signs that stand in a line, or at an end of it; what it is made of. */
function putThing(
  doc: Y.Doc,
  line: Y.XmlElement,
  { last, next }: { last: Y.ID | null; next: Y.ID | null },
  { node, was }: { node: NodeJSON; was: Run[] },
): Run {
  const thing = new Y.XmlElement(node.type);
  const item = standing(doc, next);
  const [from, to] = [childOf(line, standing(doc, last)), childOf(line, item)];
  const old = was.length ? findItem(doc, Y.createID(was[0][0], was[0][1])) : null;
  /** Whether what it stands for is between the two still. */
  const isBetween = () => {
    let begun = !from;
    for (let one = line._start; one !== null && one !== to; one = one.right) {
      if (one === old) return begun;
      begun ||= one === from;
    }
    return false;
  };
  if (old && isBetween()) {
    // Beside that, so that what else was taken out there has its place before it or after it as it had.
    line.insertAfter(old, [thing]);
  } else if (item?.parent instanceof Y.XmlText && placeOf(item, next!.clock) > 0) {
    // It parts the words, and those after it are a text of their own from then on.
    const text = item.parent;
    const at = placeOf(item, next!.clock);
    const tail = tailOf(text, at);
    text.delete(at, text.length - at);
    line.insert(childrenOf(line).indexOf(text) + 1, [thing, tail]);
  } else line.insert(to ? placeOf(to, to.id.clock) : line.length, [thing]);
  fill(doc, thing, node);
  return [thing._item!.id.client, thing._item!.id.clock, 1];
}

/** Makes the name or text of an element what a document says, keeping what is the same. */
function fillFragment(doc: Y.Doc, fragment: Y.XmlFragment, node: NodeJSON, part: 'title' | 'body') {
  const schema = part === 'title' ? titleSchema : bodySchema;
  // A name is always one line; a text that had nothing has nothing.
  const content =
    node.content?.length || part === 'body' ? (node.content ?? []) : [{ type: 'title' }];
  const made = schema.nodeFromJSON({ ...node, content });
  updateYFragment(doc, fragment, made, { mapping: new Map(), isOMark: new Map() });
}

/** What came of edits: how many were done, the blocks that were made anew, and what was written in others. */
export interface Done extends Omit<PutBack, 'gone'> {
  count: number;
}

/** Does edits in the project, as one change of this person's. */
export function applyEdits(project: Project, edits: Edit[]): Done {
  const done: Done = { count: 0, made: [], written: [] };
  project.checkpoint();
  project.transact(() => {
    for (const edit of edits) {
      try {
        if (edit.kind === 'fragment') {
          const fragment = project.fragment(edit.element, edit.part);
          if (!fragment) continue;
          fillFragment(project.doc, fragment, edit.node, edit.part);
          done.count++;
          continue;
        }
        if (edit.kind === 'element') {
          const node = new Y.Map<unknown>();
          for (const [key, value] of Object.entries(edit.values))
            node.set(key, value instanceof Y.AbstractType ? value.clone() : structuredClone(value));
          const title = new Y.XmlFragment();
          const body = new Y.XmlFragment();
          node.set('title', title);
          node.set('body', body);
          project.yNodes.set(edit.element, node);
          fillFragment(project.doc, title, edit.title, 'title');
          fillFragment(project.doc, body, edit.body, 'body');
          done.count++;
          continue;
        }
        if (edit.kind === 'place') {
          const node = project.yNodes.get(edit.element);
          if (!node) continue;
          node.set('parent', edit.parent);
          node.set('order', edit.order);
          done.count++;
          continue;
        }
        if (edit.kind === 'said') {
          const node = project.yNodes.get(edit.element);
          if (!node) continue;
          for (const [key, value] of Object.entries(edit.values))
            if (value === null) node.delete(key);
            else node.set(key, structuredClone(value));
          done.count++;
          continue;
        }
        if (edit.kind === 'remove') {
          if (!project.yNodes.has(edit.element)) continue;
          project.yNodes.delete(edit.element);
          for (const [id, link] of project.yLinks)
            if (link.get('from') === edit.element || link.get('to') === edit.element)
              project.yLinks.delete(id);
          done.count++;
          continue;
        }
        if (edit.kind === 'line') {
          const line = typeOf(project.doc, edit.block);
          if (!line) continue;
          const runs = writeLine(project.doc, line, edit.puts);
          if (edit.attrs) say(line, { ...line.getAttributes(), ...edit.attrs });
          if (runs.length) done.written.push({ block: edit.block, runs });
          done.count++;
          continue;
        }
        if (edit.kind === 'delete') {
          const element = typeOf(project.doc, edit.block);
          const holder = element?.parent;
          if (!element || !(holder instanceof Y.XmlFragment)) continue;
          if (holder instanceof Y.XmlElement && holder.length === 1) {
            // A table is not without a row, nor a row without a cell; and what holds paragraphs has one.
            if (holder.nodeName === 'table' || holder.nodeName === 'table_row') continue;
            holder.insert(1, [new Y.XmlElement('paragraph')]);
          }
          holder.delete(childrenOf(holder).indexOf(element), 1);
          done.count++;
          continue;
        }
        const container =
          'block' in edit.container
            ? typeOf(project.doc, edit.container.block)
            : project.fragment(edit.container.element, edit.container.part);
        if (!container) continue;
        // Where the block stood: right after it, or at the end.
        const old = findItem(project.doc, wordId(edit.at)!);
        const element = new Y.XmlElement(edit.node.type);
        if (old?.parent === container) container.insertAfter(old, [element]);
        else container.insert(container.length, [element]);
        fill(project.doc, element, edit.node);
        done.made.push(idWord(element._item!.id));
        done.count++;
      } catch (error) {
        console.error('a change of the history could not be made', error);
      }
    }
  });
  project.checkpoint();
  return done;
}
