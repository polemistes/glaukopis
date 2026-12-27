/**
 * The document type an element holds: the type as it was when
 * it was chosen, or when the document first lacked it, kept with the element
 * whose type it is, so that nothing reaches the document afterwards: not a
 * new version of Glaukopis. It is the element's own value `heldType` in the
 * document, beside what the element says of its document and not in it, so
 * that changing a title or a date does not write it anew; it goes with the
 * element wherever the element is copied or moved, as every other value of
 * an element does. These are methods of `Project`, which takes them in (see
 * there). When a type is taken, and what reads it, is
 * `document/held-types.svelte.ts`'s and `document/documents.svelte.ts`'s to say.
 */

import type { OwnKind } from '$lib/api/documents';
import type { Design } from '$lib/api/pages';
import type { ElementOfType, Template } from '$lib/api/templates';
import type { Block } from '$lib/api/text';
import type * as Y from 'yjs';
import { TYPE_HELD } from '../origins';
import { DESIGN, pointed } from './designs';
import type { Project } from '../project.svelte';
import { family } from './passage-kinds';

/** A document type as an element holds it. */
export interface HeldType {
  /**
   * The type as it was: its id and name, the parts it suggests, the kinds
   * it puts in hand, the keys of the kinds, its reference style, what it
   * requires and what is made of it.
   */
  type: Template;
  /** The design its pages are made by, as the type gave it; the plain one where a type was held before there were any. */
  design?: Design;
}

/** The key of an element's map under which it holds its type. */
export const HELD_TYPE = 'heldType';

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];

const record = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

/** The keys of the kinds, digits to kinds, as an element can hold them: nothing where there are none. */
function kindKeysOf(value: unknown): { kindKeys?: Record<string, string> } {
  const given = record(value);
  if (!given) return {};
  const keys = Object.fromEntries(
    Object.entries(given).filter(
      (e): e is [string, string] => /^[0-9]$/.test(e[0]) && typeof e[1] === 'string' && !!e[1],
    ),
  );
  return Object.keys(keys).length ? { kindKeys: keys } : {};
}

/**
 * The writer's own kinds of paragraph and of words that a type carries, each
 * with an id and a name, once; nothing where there are none.
 */
function ownKindsOf(value: unknown): { ownKinds?: OwnKind[] } {
  const seen = new Set<string>();
  const kinds = (Array.isArray(value) ? value : []).flatMap((given): OwnKind[] => {
    const kind = record(given);
    if (!kind || typeof kind.id !== 'string' || !kind.id || seen.has(kind.id)) return [];
    if (typeof kind.name !== 'string' || !kind.name.trim()) return [];
    seen.add(kind.id);
    return [
      {
        id: kind.id,
        name: kind.name,
        family: family(kind.family),
        basedOn: typeof kind.basedOn === 'string' ? kind.basedOn : '',
      },
    ];
  });
  return kinds.length ? { ownKinds: kinds } : {};
}

/** The elements that a type brings for its boxes, each with an id, once; nothing where there are none. */
function elementsOf(value: unknown): { elements?: ElementOfType[] } {
  const seen = new Set<string>();
  const read = (given: unknown, isTop: boolean): ElementOfType[] => {
    const one = record(given);
    const id = typeof one?.id === 'string' ? one.id.trim() : '';
    if (!one || (isTop && (!id || seen.has(id)))) return [];
    if (isTop) seen.add(id);
    const blocks = Array.isArray(one.blocks) ? (one.blocks.filter(record) as unknown[]) : [];
    const under = (Array.isArray(one.under) ? one.under : []).flatMap((of) => read(of, false));
    return [
      {
        id,
        name: typeof one.name === 'string' ? one.name : '',
        ...(blocks.length ? { blocks: blocks as Block[] } : {}),
        ...(under.length ? { under } : {}),
      },
    ];
  };
  const elements = (Array.isArray(value) ? value : []).flatMap((one) => read(one, true));
  return elements.length ? { elements } : {};
}

/** The kinds of file that were made once and are no more: a type held from before may name them. */
const GONE = new Set(['pdf-latex']);

/** What is made of a type, with no kind of file that is made no more. */
const outputsOf = (value: unknown): Record<string, unknown>[] =>
  (Array.isArray(value) ? value : []).flatMap((given) => {
    const output = record(given);
    if (!output) return [];
    return [{ ...output, targets: strings(output.targets).filter((t) => !GONE.has(t)) }];
  });

/**
 * A type as an element can hold it: a plain record with what a type has,
 * each field as it should be; nothing where what is given has no id.
 */
export function cleanType(value: unknown): Template | null {
  const given = record(value);
  if (!given || typeof given.id !== 'string' || !given.id.trim()) return null;
  const requirements = record(given.requirements) ?? {};
  const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  return JSON.parse(
    JSON.stringify({
      id: given.id.trim(),
      name: typeof given.name === 'string' ? given.name : '',
      group: typeof given.group === 'string' && given.group ? given.group : 'own',
      description: typeof given.description === 'string' ? given.description : '',
      ...(record(given.source) ? { source: given.source } : {}),
      ...(typeof given.basedOn === 'string' && given.basedOn ? { basedOn: given.basedOn } : {}),
      ...(typeof given.style === 'string' && given.style ? { style: given.style } : {}),
      ...(given.lineNumbers === true ? { lineNumbers: true } : {}),
      ...(record(given.called) ? { called: given.called } : {}),
      contents: Array.isArray(given.contents)
        ? given.contents.filter((c) => c && typeof c === 'object')
        : [],
      kinds: strings(given.kinds),
      passageKinds: strings(given.passageKinds),
      ...kindKeysOf(given.kindKeys),
      requirements: {
        words: count(requirements.words),
        abstractWords: count(requirements.abstractWords),
        keywords: count(requirements.keywords),
        anonymous: requirements.anonymous === true,
        note: typeof requirements.note === 'string' ? requirements.note : '',
        ...(count(requirements.quoteWords) ? { quoteWords: count(requirements.quoteWords) } : {}),
        ...(count(requirements.quoteLines) ? { quoteLines: count(requirements.quoteLines) } : {}),
      },
      outputs: outputsOf(given.outputs),
      ...(Array.isArray(given.choices) && given.choices.length ? { choices: given.choices } : {}),
      ...(strings(given.fonts).length ? { fonts: strings(given.fonts) } : {}),
      ...ownKindsOf(given.ownKinds),
      ...elementsOf(given.elements),
    }),
  ) as Template;
}

/**
 * A held type as an element can hold it, made of plain data; nothing where
 * what is given is no type. The design is the core's, and is taken as it is.
 */
export function cleanHeldType(value: unknown): HeldType | null {
  const given = record(value);
  const type = cleanType(given?.type);
  const design = record(given?.design);
  if (!type) return null;
  return {
    type,
    ...(design ? { design: JSON.parse(JSON.stringify(design)) as Design } : {}),
  };
}

/**
 * A type as another element holds it, where the elements of the document that its boxes name by their ids are called
 * what they are there: those of a type that was saved of the document itself (`document/own-types.ts`).
 */
export function heldPointed(held: HeldType, point: (id: string) => string): HeldType {
  const { type, design } = held;
  const { elements, choices } = type;
  return {
    type: {
      ...type,
      ...(elements ? { elements: elements.map((one) => ({ ...one, id: point(one.id) })) } : {}),
      ...(choices ? { choices: pointed(choices, point) } : {}),
    },
    ...(design ? { design: pointed(design, point) } : {}),
  };
}

/** What was made of each value read, so that the same value is the same held type. */
const read = new WeakMap<object, HeldType | null>();

/**
 * The type an element holds, as its map has it: the same object for the
 * same value, however often the element is read, so that what is made of
 * it is made once; nothing where it holds none that can be read.
 */
export function heldTypeOf(value: unknown): HeldType | null {
  if (!value || typeof value !== 'object') return null;
  let held = read.get(value);
  if (held === undefined) {
    held = cleanHeldType(value);
    read.set(value, held);
  }
  return held;
}

/** A path of a design that an earlier version said and no design has now: its divisions, and what a part said of its heading and of how it was found. */
const OLD_PATH = /^(divisions(\/|$)|parts\/[^/]+\/(heading|said|through)$)/;

/** Whether a design is of the shape of an earlier version: it says its divisions, or what a part's heading is. */
export function isOldDesign(design: Design | undefined): boolean {
  if (!design) return false;
  if ('divisions' in design) return true;
  const parts = record(design.parts) ?? {};
  return Object.values(parts).some((part) => {
    const said = record(part);
    return !!said && ('heading' in said || 'said' in said || 'through' in said);
  });
}

export const heldTypeChanges = {
  /**
   * Has an element hold a type, in place of any it held. Where `chosen`,
   * the writer chose it, and it is undone with what was chosen, which the
   * caller writes in the same change; else it only fills in what the
   * document lacked, and is no part of undo. Returns whether it is held.
   */
  holdType(this: Project, at: string, held: HeldType, chosen = false): boolean {
    const n = this.yNodes.get(at);
    const clean = cleanHeldType(held);
    if (!n || !clean) return false;
    const before = cleanHeldType(n.get(HELD_TYPE));
    if (before && JSON.stringify(before) === JSON.stringify(clean)) return true;
    if (chosen)
      this.transact(() => {
        this.boxesChange();
        n.set(HELD_TYPE, clean);
      });
    else this.doc.transact(() => n.set(HELD_TYPE, clean), TYPE_HELD);
    return true;
  },

  /**
   * Lets go of what any element of the project says of its design by a path
   * that no design has now (`OLD_PATH`): a change of the program's, no part of
   * undo, made where a type held in the shape of an earlier version is taken
   * anew. Whether anything was let go.
   */
  letOldDesignGo(this: Project): boolean {
    const gone: [Y.Map<unknown>, string][] = [];
    for (const n of this.yNodes.values())
      for (const key of n.keys())
        if (key.startsWith(DESIGN) && OLD_PATH.test(key.slice(DESIGN.length))) gone.push([n, key]);
    if (!gone.length) return false;
    this.doc.transact(() => gone.forEach(([n, key]) => n.delete(key)), TYPE_HELD);
    return true;
  },
};
