/**
 * What a document requires otherwise than its template, each
 * limit present only where the document says it, and the parts a type
 * suggests. What an element says is laid over what the elements above it
 * say (`Project.compositionOf`), and the result over the template: that is
 * the template every file and the checklist are made with (`templateUsed`).
 * The core is given the template as it is to be used, and knows nothing of
 * changes.
 *
 * Pure: no words of the interface, nothing reactive, so that the model and
 * the Org form can use it.
 */

import type { Template } from '$lib/api/templates';

/** What is required, set otherwise than the template; null takes a requirement away. */
export interface RequirementChanges {
  words?: number | null;
  withNotes?: boolean | null;
  abstractWords?: number | null;
  keywords?: number | null;
  quoteWords?: number | null;
  quoteLines?: number | null;
  anonymous?: boolean | null;
  note?: string | null;
}

/** A requirement a document can say otherwise than its template. */
export type Required = keyof RequirementChanges;

/** What a document sets otherwise than its template, each present only where set. */
export interface CompositionChanges {
  requirements?: RequirementChanges;
}

/** The requirements that are the most there may be: words, words of the abstract, keywords; nothing or nought for none. */
export const LIMITS = ['words', 'abstractWords', 'keywords'] as const;
export type Limit = (typeof LIMITS)[number];
/** From how many words, and from how many lines, a quotation stands by itself; nothing or nought for any number. */
export const QUOTED = ['quoteWords', 'quoteLines'] as const;
export type Quoted = (typeof QUOTED)[number];
const COUNTED = [...LIMITS, ...QUOTED];

/** Every requirement a document can say otherwise. */
export const REQUIRED: readonly Required[] = [...COUNTED, 'withNotes', 'anonymous', 'note'];

/**
 * What the changes of one element say of each requirement, as far as it is
 * of its shape: a file written by hand may hold anything.
 */
export function requiredOtherwise(changes: CompositionChanges | undefined): RequirementChanges {
  const said = changes?.requirements;
  const out: RequirementChanges = {};
  if (!said || typeof said !== 'object') return out;
  for (const limit of COUNTED) {
    const value = said[limit];
    if (value === null || (typeof value === 'number' && Number.isFinite(value) && value >= 0))
      out[limit] = value;
  }
  for (const which of ['withNotes', 'anonymous'] as const) {
    const value = said[which];
    if (value === null || typeof value === 'boolean') out[which] = value;
  }
  if (said.note === null || typeof said.note === 'string') out.note = said.note;
  return out;
}

/** The changes with a requirement said, or with nothing said of it; nothing where they are then empty. */
export function withRequired<K extends Required>(
  changes: CompositionChanges | undefined,
  which: K,
  value: RequirementChanges[K] | undefined,
): CompositionChanges | undefined {
  const requirements = { ...requiredOtherwise(changes) };
  if (value === undefined) delete requirements[which];
  else requirements[which] = value;
  return Object.keys(requirements).length ? { requirements } : undefined;
}

/**
 * What a document type lists, in its order, each once: its parts by their
 * kinds, and `body` where it has the text. The notes are no element, and
 * stand wherever the document has them.
 */
export function partsInOrder(template: Template): string[] {
  const all = template.contents.map((item) => ('kind' in item ? item.kind : item.part));
  return [...new Set(all)].filter((what) => what !== 'notes');
}

/**
 * The kinds of elements a document type suggests, in its usual order:
 * what its contents list, a part Glaukopis makes by the kind of
 * element that places it, then the kinds it names without listing them.
 * The text and the notes are of no kind. Each once.
 */
export function suggestedParts(template: Template): string[] {
  const listed = partsInOrder(template).filter((what) => what !== 'body');
  return [...new Set([...listed, ...template.kinds])];
}

/**
 * A copy of the template with the changes laid over it: the requirements
 * are set, null (or nought, for a limit) meaning none.
 */
export function composed(template: Template, changes: CompositionChanges | undefined): Template {
  const out = JSON.parse(JSON.stringify(template)) as Template;
  const asked = requiredOtherwise(changes);
  for (const limit of LIMITS)
    if (asked[limit] !== undefined) out.requirements[limit] = asked[limit] || null;
  for (const quoted of QUOTED) {
    const from = asked[quoted];
    if (from) out.requirements[quoted] = from;
    else if (from !== undefined) delete out.requirements[quoted];
  }
  if (asked.withNotes) out.requirements.withNotes = true;
  else if (asked.withNotes !== undefined) delete out.requirements.withNotes;
  if (asked.anonymous !== undefined) out.requirements.anonymous = asked.anonymous ?? false;
  if (asked.note !== undefined) out.requirements.note = asked.note ?? '';
  return out;
}
