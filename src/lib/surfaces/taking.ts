/**
 * Onto a surface (`docs/plans/the-inbox-and-surfaces.md`, stage 2, *Onto a
 * surface*): what is dragged there from the list at the left or out of a
 * document's own views is **always a copy**, with all that stands under it,
 * whatever key is held. A document, each document of a folder, and elements
 * of a document open or not.
 *
 * The copy is made through the form in which elements are carried between
 * documents (`projects/portable.ts`), so that it is on the surface what
 * it was where it came from, and remembers where that was as every copy does.
 * **Nothing is written into the document it came from**: one
 * that is not open is opened to be read, and let go (`readElsewhere`). A
 * whole document is one thing: the document's name, its own text, and its
 * elements under it (`portableWhole`). A picture is the same file in the
 * library's store.
 *
 * What is made is made in one step with where it lies (`arranging.ts`,
 * `inStep`), which is why the step is the surface's and not the one
 * `carryCarried` of `projects/elsewhere.ts` makes and ends: the making itself
 * is the same.
 */

import { ELEMENTS_OF, elementsOf } from '$lib/projects/elements-of';
import type { ElementsPayload } from '$lib/projects/elements-of';
import { openProjectId, readElsewhere } from '$lib/projects/elsewhere';
import {
  makePortable,
  portable,
  portableWhole,
  type Portable,
  type PortableElement,
} from '$lib/projects/portable';
import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { projects } from '$lib/projects/projects.svelte';
import { router } from '$lib/state/router.svelte';
import type { DragPayload } from '$lib/ui/drag.svelte';
import { notifyError, toasts } from '$lib/ui/toast.svelte';
import { t } from '$lib/i18n';
import { inStep } from './arranging';
import { layCards } from './model/cards';
import { holdSurface } from './open.svelte';
import { cardsSource } from './model/source';

/** What is brought to a surface. */
export type Brought =
  /** Whole documents, by their ids: one dragged by its row, or each of a folder. */
  | { kind: 'documents'; ids: string[] }
  /** Elements of a document of the list, open or not. */
  | { kind: 'elements'; project: string; ids: string[] }
  /** Elements dragged out of a document's own views. */
  | { kind: 'open'; from: Project; ids: string[] };

/** The documents in a folder of the list, and in the folders under it, in the order of the list. */
export function documentsIn(
  folder: string,
  list: readonly { id: string; folder?: string }[],
  folders: readonly { id: string; parent?: string }[],
): string[] {
  const within = new Set([folder]);
  // Folders are few: gone through until no more of them stand under one that is within.
  for (let grew = true; grew;) {
    grew = false;
    for (const f of folders)
      if (f.parent && within.has(f.parent) && !within.has(f.id)) {
        within.add(f.id);
        grew = true;
      }
  }
  return list.filter((p) => p.folder && within.has(p.folder)).map((p) => p.id);
}

/** What a drag brings to a surface, where a surface takes it; none else. */
export function broughtBy(payload: DragPayload): Brought | null {
  if (payload.kind === 'project') {
    // One by its row, or several chosen together.
    const ids = (Array.isArray(payload.data) ? payload.data : [payload.data]).filter(
      (id): id is string => typeof id === 'string',
    );
    return ids.length ? { kind: 'documents', ids } : null;
  }
  if (payload.kind === 'folder' && typeof payload.data === 'string') {
    const ids = documentsIn(payload.data, projects.list, projects.folders);
    return ids.length ? { kind: 'documents', ids } : null;
  }
  if (payload.kind === ELEMENTS_OF) {
    const of = elementsOf(payload);
    return of?.ids.length ? { kind: 'elements', project: of.project, ids: of.ids } : null;
  }
  if (payload.kind === 'elements') {
    const data = payload.data as Partial<ElementsPayload> | null;
    if (!data?.project || !Array.isArray(data.ids) || !data.ids.length) return null;
    return { kind: 'open', from: data.project, ids: data.ids };
  }
  return null;
}

/** What a thing does not bring to a surface: how it lay and was drawn elsewhere. A thing arrives collapsed. */
export const NOT_BROUGHT = ['card', 'expanded', 'surface', 'pos', 'collapsed'];

/** The form as it arrives on a surface: each thing without how it lay elsewhere, and all under it the same. */
export function arriving(carried: Portable): Portable {
  const each = (e: PortableElement): PortableElement => ({
    ...e,
    facts: Object.fromEntries(Object.entries(e.facts).filter(([k]) => !NOT_BROUGHT.includes(k))),
    children: e.children.map(each),
  });
  return { ...carried, elements: carried.elements.map(each) };
}

/**
 * Reads what is brought, in the form another document can take: one for
 * each document it comes from, in the order it was brought. Nothing is
 * written anywhere.
 */
export async function carriedOf(brought: Brought): Promise<Portable[]> {
  switch (brought.kind) {
    case 'documents': {
      const out: Portable[] = [];
      for (const id of brought.ids)
        out.push(await readElsewhere(id, (from) => portableWhole(from, id)));
      return out;
    }
    case 'elements':
      return [
        await readElsewhere(brought.project, (from) =>
          portable(from, brought.ids, brought.project),
        ),
      ];
    case 'open':
      return [portable(brought.from, brought.ids, openProjectId(brought.from))];
  }
}

/**
 * Makes what was carried on a surface, under an element of it (the top, for
 * the ground), last: each with all under it, collapsed, remembering where it
 * came from. Gives the topmost of what was made, in the order it was brought.
 * To be called within a step (`inStep`), with where they lie.
 */
export function makeOn(surface: Project, carried: readonly Portable[], under: string): string[] {
  return carried.flatMap((c) =>
    makePortable(surface, arriving(c), { under, keepFolded: true }, openProjectId(surface)),
  );
}

/**
 * What is dragged onto the row of a surface in the list at the left: a copy
 * of it is made on that surface, shown or not, on the ground, where the
 * layout lays what has no place, and it is given that place, so that it
 * stays there. One step of undo on the surface; the surface is held open
 * while what is brought is read. Gives the topmost of what was made.
 */
export async function takeOntoRow(surfaceId: string, payload: DragPayload): Promise<string[]> {
  const brought = broughtBy(payload);
  if (!brought) return [];
  try {
    const held = await holdSurface(surfaceId);
    try {
      const surface = held.project;
      const carried = await carriedOf(brought);
      const made = inStep(surface, () => {
        const copies = makeOn(surface, carried, PROJECT);
        const laid = layCards(cardsSource(surface, () => undefined));
        surface.placeOnSurface(
          PROJECT,
          Object.fromEntries(
            laid.filter((c) => copies.includes(c.id)).map((c) => [c.id, c.at] as const),
          ),
        );
        return copies;
      });
      if (made.length)
        toasts.show({
          kind: 'ok',
          message: t('project-copied-to', {
            name: surface.name || t('project-untitled'),
          }),
          action: {
            label: t('common-show'),
            run: () => router.go({ view: 'surface', surface: surfaceId }),
          },
        });
      return made;
    } finally {
      held.release();
    }
  } catch (error) {
    notifyError(t('surface-not-taken'), error);
    return [];
  }
}
