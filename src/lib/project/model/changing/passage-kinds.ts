/**
 * Changing the kinds of paragraph and of words of the writer's own: making
 * them, saying what each is based on, deleting them. How a kind looks is
 * the design's, under its id, and said in the panel of everything about it.
 * These are methods of `Project`, which takes them in (see there). The
 * kinds that a document has of its design are not here: see `project/model/kinds-whole.ts`.
 */

import { generateKeyBetween } from 'fractional-indexing';
import * as Y from 'yjs';
import type { KindFamily, OwnKind } from '$lib/api/documents';
import { newId } from '$lib/util/id';
import type { Project } from '../project.svelte';
import { TYPE_HELD } from '../origins';
import type { PassageKindRecord } from '../types';

/** What can be said of a kind. */
export type PassageKindDraft = Pick<PassageKindRecord, 'name' | 'family' | 'basedOn'>;

/** Some kinds as a document and a type carry them: what each is, with what is said of it, and nothing of how it is kept. */
export const kindsCarried = (kinds: readonly OwnKind[]): OwnKind[] =>
  kinds.map(({ id, name, family, basedOn, printed, asWritten, ordinary }) => ({
    id,
    name,
    family,
    basedOn,
    ...(printed !== undefined ? { printed } : {}),
    ...(asWritten !== undefined ? { asWritten } : {}),
    ...(ordinary ? { ordinary } : {}),
  }));

/** The writer's own kinds of a project, carried so. */
export const ownKindsOf = (project: Pick<Project, 'passageKinds'>): OwnKind[] =>
  kindsCarried(project.passageKinds);

export function family(value: unknown): KindFamily {
  return value === 'words' ? 'words' : 'paragraph';
}

function clean(draft: Partial<PassageKindDraft>): Partial<PassageKindDraft> {
  const out: Partial<PassageKindDraft> = {};
  if (draft.name !== undefined) out.name = draft.name.replace(/\s+/g, ' ').trim();
  if (draft.family !== undefined) out.family = family(draft.family);
  if (draft.basedOn !== undefined) out.basedOn = draft.basedOn.trim();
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
      k.set('order', generateKeyBetween(last, null));
      this.yPassageKinds.set(id, k);
    });
    return id;
  },

  /** Changes what is said of a kind: its name, its family, what it is based on. */
  updatePassageKind(this: Project, id: string, draft: Partial<PassageKindDraft>) {
    const k = this.yPassageKinds.get(id);
    if (!k) return;
    const given = clean(draft);
    if (given.name === '') delete given.name;
    this.transact(() => {
      for (const [key, value] of Object.entries(given)) {
        if (value === undefined) continue;
        if (value === '') k.delete(key);
        else if (k.get(key) !== value) k.set(key, value);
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
