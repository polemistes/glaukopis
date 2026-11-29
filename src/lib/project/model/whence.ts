/**
 * Where things came from, when it does not follow a project to the others
 * (stage 9 of `docs/plans/a-general-writing-program.md`, record 0148).
 *
 * Where things came from is the sources (the map `sources` of the
 * document, and of each element the list of its own), what is known of an
 * element and when it was collected (`about`, `made`), and of each file a
 * project holds its source, when it was taken and what it was made from.
 * A shared project says whether this goes to the others (`meta.whence`).
 * Where it does not, it is kept here, with the project on this computer, in
 * the shape the document would have it: this record. The project reads the
 * two together (`project.svelte.ts`), and no change of one's own writes it
 * into the document (`Project.transact`).
 */

import type { About } from './sources';

/** The value of `meta.whence` by which a project says that where things came from stays with each writer. */
export const HERE = 'here';

/** What of an element is where it came from. */
export const ELEMENT_KEYS = ['sources', 'about', 'made'] as const;
/** What of a file held is where it came from. */
export const FILE_KEYS = ['source', 'taken', 'madeFrom'] as const;

/** What is kept here of an element: what the document would hold under these keys. */
export interface KeptElement {
  sources?: string[];
  about?: About;
  made?: string;
}

/** What is kept here of a file the project holds. */
export interface KeptFile {
  source?: string;
  taken?: string;
  madeFrom?: string;
}

export interface Kept {
  /** The sources, by their ids, as the document keeps them. */
  sources: Record<string, Record<string, unknown>>;
  elements: Record<string, KeptElement>;
  files: Record<string, KeptFile>;
}

export const emptyKept = (): Kept => ({ sources: {}, elements: {}, files: {} });

export const keptIsEmpty = (kept: Kept): boolean =>
  !Object.keys(kept.sources).length &&
  !Object.keys(kept.elements).length &&
  !Object.keys(kept.files).length;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

/** What was kept, as this version knows it; nothing where it is not a record. */
export function readKept(value: unknown): Kept {
  const kept = emptyKept();
  if (!isRecord(value)) return kept;
  if (isRecord(value.sources))
    for (const [id, source] of Object.entries(value.sources))
      if (isRecord(source)) kept.sources[id] = source;
  if (isRecord(value.elements))
    for (const [id, element] of Object.entries(value.elements)) {
      if (!isRecord(element)) continue;
      const e: KeptElement = {};
      if (Array.isArray(element.sources))
        e.sources = element.sources.filter((s): s is string => typeof s === 'string' && !!s);
      if (isRecord(element.about)) e.about = element.about as About;
      if (typeof element.made === 'string' && element.made) e.made = element.made;
      if (Object.keys(e).length) kept.elements[id] = e;
    }
  if (isRecord(value.files))
    for (const [hash, file] of Object.entries(value.files)) {
      if (!isRecord(file)) continue;
      const f: KeptFile = {};
      for (const key of FILE_KEYS)
        if (typeof file[key] === 'string' && file[key]) f[key] = file[key];
      if (Object.keys(f).length) kept.files[hash] = f;
    }
  return kept;
}

/**
 * Takes what is where something came from out of a record of the document
 * (an element, or a file held), giving it and the record without it; none
 * where it holds nothing of it.
 */
export function apart<K extends string>(
  value: Record<string, unknown>,
  keys: readonly K[],
): { taken: Partial<Record<K, unknown>>; left: Record<string, unknown> } | null {
  const taken: Partial<Record<K, unknown>> = {};
  const left: Record<string, unknown> = {};
  let any = false;
  for (const [key, v] of Object.entries(value)) {
    if ((keys as readonly string[]).includes(key)) {
      if (v !== undefined && v !== null && v !== '') {
        taken[key as K] = v;
        any = true;
      }
    } else left[key] = v;
  }
  return any ? { taken, left } : null;
}
