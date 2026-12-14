/**
 * The document type an element holds (record 0184): the type as it was when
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

import type { DocumentFormat } from '$lib/api/documents';
import type { Design } from '$lib/api/pages';
import type { Template } from '$lib/api/templates';
import { TYPE_HELD } from '../origins';
import type { Project } from '../project.svelte';

/** A document type as an element holds it. */
export interface HeldType {
  /**
   * The type as it was: its id and name, the parts it suggests, the kinds
   * it puts in hand, the keys of the kinds, what it requires and what is made
   * of it; and what it said of its look otherwise than its base, which is
   * only told of. What a document is set with is `format`, the look whole.
   */
  type: Template;
  /** What the type came to: its look whole, the reference style among it. */
  format: DocumentFormat;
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

/** The keys of the kinds, digits to kinds (ADR 0066), as an element can hold them: nothing where there are none. */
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
      ...(record(given.look) ? { look: given.look } : {}),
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
    }),
  ) as Template;
}

/**
 * A held type as an element can hold it, made of plain data; nothing where
 * what is given is no type with a look. The look is the core's, as the type
 * came to it, and is taken as it is.
 */
export function cleanHeldType(value: unknown): HeldType | null {
  const given = record(value);
  const type = cleanType(given?.type);
  const format = record(given?.format);
  const design = record(given?.design);
  if (!type || !format || !record(format.page) || !record(format.font)) return null;
  return {
    type,
    format: { ...(JSON.parse(JSON.stringify(format)) as DocumentFormat), id: type.id },
    ...(design ? { design: JSON.parse(JSON.stringify(design)) as Design } : {}),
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
    if (chosen) this.transact(() => n.set(HELD_TYPE, clean));
    else this.doc.transact(() => n.set(HELD_TYPE, clean), TYPE_HELD);
    return true;
  },

  /** Lets the type an element holds go, as part of a change of the writer's. */
  letTypeGo(this: Project, at: string) {
    const n = this.yNodes.get(at);
    if (!n?.has(HELD_TYPE)) return;
    this.transact(() => n.delete(HELD_TYPE));
  },
};
