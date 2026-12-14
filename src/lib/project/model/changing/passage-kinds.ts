/**
 * Changing the kinds of paragraph and of words of the writer's own: making
 * them, saying what each is based on and how it differs, deleting them.
 * These are methods of `Project`, which takes them in (see there). The
 * kinds of the catalogue are not here: see `editor/kinds.ts`. See ADR 0029.
 */

import { generateKeyBetween } from 'fractional-indexing';
import * as Y from 'yjs';
import type { KindFamily, Look } from '$lib/api/documents';
import { colourOf } from '$lib/ui/colours';
import { newId } from '$lib/util/id';
import type { Project } from '../project.svelte';
import { TYPE_HELD } from '../origins';
import type { PassageKindRecord } from '../types';

/** What can be said of a kind. */
export type PassageKindDraft = Pick<PassageKindRecord, 'name' | 'family' | 'basedOn' | 'look'>;

const ALIGNS = ['left', 'center', 'right', 'justified'];
const CASES = ['none', 'upper', 'smallcaps'];
/** A length as it is written: `1.27cm`, `12pt`, `0.5in`, `25mm`, or points without a unit. */
const LENGTH = /^-?\d+(?:[.,]\d+)?(?:pt|mm|cm|in)?$/i;

/**
 * The name of a font as it is kept: as it was given, without what a name
 * of a font does not hold and a style sheet or a typesetter could read as
 * something else; nothing where nothing is left.
 */
export function fontOf(given: unknown): string | null {
  if (typeof given !== 'string') return null;
  // eslint-disable-next-line no-control-regex
  const name = given
    .replace(/[\u0000-\u001f\u007f"'\\{}<>;]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return name && name.length <= 100 ? name : null;
}

/** The measures of a look, each with what it is. */
const MEASURES: Record<
  keyof Look,
  'number' | 'length' | 'boolean' | 'align' | 'case' | 'text' | 'font' | 'colour'
> = {
  size: 'number',
  lineSpacing: 'number',
  align: 'align',
  indentLeft: 'length',
  indentRight: 'length',
  firstLine: 'length',
  spaceBefore: 'length',
  spaceAfter: 'length',
  bold: 'boolean',
  italic: 'boolean',
  case: 'case',
  underline: 'boolean',
  monospace: 'boolean',
  keepWithNext: 'boolean',
  newPage: 'boolean',
  text: 'text',
  font: 'font',
  colour: 'colour',
};

/** A look as the document can carry it: only its measures, each as it should be. */
export function cleanLook(value: unknown): Look {
  const out: Record<string, unknown> = {};
  if (!value || typeof value !== 'object') return out;
  const given = value as Record<string, unknown>;
  for (const [key, what] of Object.entries(MEASURES)) {
    const v = given[key];
    if (v === undefined || v === null) continue;
    switch (what) {
      case 'number':
        if (typeof v === 'number' && Number.isFinite(v) && v >= 0) out[key] = v;
        break;
      case 'length':
        if (typeof v === 'string' && LENGTH.test(v.trim())) out[key] = v.trim();
        break;
      case 'boolean':
        if (typeof v === 'boolean') out[key] = v;
        break;
      case 'align':
        if (typeof v === 'string' && ALIGNS.includes(v)) out[key] = v;
        break;
      case 'case':
        if (typeof v === 'string' && CASES.includes(v)) out[key] = v;
        break;
      case 'text':
        if (typeof v === 'string') out[key] = v.slice(0, 40);
        break;
      case 'font': {
        const family = fontOf(v);
        if (family) out[key] = family;
        break;
      }
      case 'colour': {
        const colour = colourOf(v);
        if (colour) out[key] = colour;
        break;
      }
    }
  }
  return out as Look;
}

export function family(value: unknown): KindFamily {
  return value === 'words' ? 'words' : 'paragraph';
}

function clean(draft: Partial<PassageKindDraft>): Partial<PassageKindDraft> {
  const out: Partial<PassageKindDraft> = {};
  if (draft.name !== undefined) out.name = draft.name.replace(/\s+/g, ' ').trim();
  if (draft.family !== undefined) out.family = family(draft.family);
  if (draft.basedOn !== undefined) out.basedOn = draft.basedOn.trim();
  if (draft.look !== undefined) out.look = cleanLook(draft.look);
  return out;
}

export const passageKindChanges = {
  /** Makes a kind, last among the kinds. Returns its id; nothing without a name. */
  createPassageKind(this: Project, draft: PassageKindDraft): string | null {
    const given = clean(draft);
    if (!given.name) return null;
    const id = newId();
    this.transact(() => {
      const kinds = this.passageKinds;
      const last = kinds.length ? kinds[kinds.length - 1].order : null;
      const k = new Y.Map<unknown>();
      k.set('name', given.name);
      k.set('family', given.family ?? 'paragraph');
      if (given.basedOn) k.set('basedOn', given.basedOn);
      if (given.look && Object.keys(given.look).length) k.set('look', given.look);
      k.set('order', generateKeyBetween(last, null));
      this.yPassageKinds.set(id, k);
    });
    return id;
  },

  /** Changes what is said of a kind: its name, its family, what it is based on, its look as a whole. */
  updatePassageKind(this: Project, id: string, draft: Partial<PassageKindDraft>) {
    const k = this.yPassageKinds.get(id);
    if (!k) return;
    const given = clean(draft);
    if (given.name === '') delete given.name;
    this.transact(() => {
      for (const [key, value] of Object.entries(given)) {
        if (value === undefined) continue;
        const empty = value === '' || (typeof value === 'object' && !Object.keys(value).length);
        if (empty) k.delete(key);
        else if (typeof value === 'object' || k.get(key) !== value) k.set(key, value);
      }
    });
  },

  /**
   * Has the project the kinds a type of the writer's own carries, each with
   * its id, where it has none of that id: last among the kinds, in their
   * order. Where `chosen`, the writer chose the type, and it is undone with
   * that, which the caller writes in the same change; else it fills in what a
   * document that is given the type lacks, and is no part of undo. Gives the
   * ids of those it was given.
   */
  takeOwnKinds(
    this: Project,
    kinds: readonly (PassageKindDraft & { id: string })[],
    chosen = false,
  ): string[] {
    const lacking = kinds.filter((k) => k.id && !this.yPassageKinds.has(k.id));
    if (!lacking.length) return [];
    const take = () => {
      let last = this.passageKinds.at(-1)?.order ?? null;
      for (const kind of lacking) {
        const given = clean(kind);
        if (!given.name) continue;
        const k = new Y.Map<unknown>();
        k.set('name', given.name);
        k.set('family', given.family ?? 'paragraph');
        if (given.basedOn) k.set('basedOn', given.basedOn);
        if (given.look && Object.keys(given.look).length) k.set('look', given.look);
        last = generateKeyBetween(last, null);
        k.set('order', last);
        this.yPassageKinds.set(kind.id, k);
      }
    };
    if (chosen) this.transact(take);
    else this.doc.transact(take, TYPE_HELD);
    return lacking.map((k) => k.id);
  },

  /**
   * Deletes a kind. The paragraphs that were of it stay as they are, and
   * are set as text where a document is made.
   */
  deletePassageKind(this: Project, id: string) {
    if (!this.yPassageKinds.has(id)) return;
    this.transact(() => this.yPassageKinds.delete(id));
  },
};
