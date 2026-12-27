/**
 * Off a surface (`docs/plans/the-inbox-and-surfaces.md`, stage 2, *Off a
 * surface*): a thing of a surface is saved as a new document, copied into
 * a document at a place in its tree, or copied to be pasted. **The copy stays on the surface**:
 * nothing is ever moved off one. What goes is the thing with all that stands
 * under it and what it remembers of where it came from, without how it lay
 * and was drawn on the surface.
 */

import { t } from '$lib/i18n';
import { documentOf } from '$lib/projects/changes/document-of';
import { openElsewhere, writeElsewhere } from '$lib/projects/elsewhere';
import { makePortable, portable } from '$lib/projects/portable';
import type { Project } from '$lib/project/model/project.svelte';
import { topmost } from '$lib/project/model/tree';
import { PROJECT } from '$lib/project/model/types';
import { pickElement } from '$lib/project/picker.svelte';
import { clipboard } from '$lib/project/clipboard.svelte';
import { giveOut } from '$lib/project/copied-out';
import { projects } from '$lib/projects/projects.svelte';
import { router } from '$lib/state/router.svelte';
import { notifyError, notifyOk, toasts } from '$lib/ui/toast.svelte';
import { arriving, NOT_BROUGHT } from './taking';

/** Of these, the things of the surface that go: each without what stands under another of them. */
function going(surface: Project, ids: readonly string[]): string[] {
  return topmost(
    surface.tree(),
    ids.filter((id) => id !== PROJECT && surface.node(id)),
  );
}

/**
 * *Copy*: holds the things, in the order given, to be pasted in a document as the elements they are, gives them to other
 * programs, and says how many there are.
 */
export function copyThings(surface: Project, ids: readonly string[]) {
  const tops = going(surface, ids);
  if (!tops.length) return;
  // A surface is no document: the copy remembers what the thing remembered, and no surface.
  const carried = arriving(portable(surface, tops, null));
  clipboard.held = { project: surface, from: null, ids: tops, portable: carried, cut: false };
  giveOut(surface, PROJECT, tops, true);
  notifyOk(t('diagram-copied', { count: tops.length }));
}

/**
 * *Save as a document*: a new document is made of each of the things, where
 * a new document is put, or in the folder given (the folder of the list a
 * thing was dropped on), and each is said with a way to show it. Gives the
 * ids of the documents made.
 */
export async function saveAsDocuments(
  surface: Project,
  ids: readonly string[],
  folder: string | null = null,
): Promise<string[]> {
  const made: string[] = [];
  for (const id of going(surface, ids)) {
    try {
      // A surface is no document: the new one remembers what the thing remembered, and no surface.
      // It is said once, here, with the way to show it; the undo of the list takes it back all the same.
      const document = await documentOf(surface, id, {
        came: null,
        folder,
        leave: NOT_BROUGHT,
        unsaid: true,
      });
      made.push(document);
      toasts.show({
        kind: 'ok',
        message: t('surface-saved-document', {
          name: projects.list.find((p) => p.id === document)?.name || t('project-untitled'),
        }),
        action: {
          label: t('common-show'),
          run: () => router.go({ view: 'project', project: document }),
        },
      });
    } catch (error) {
      notifyError(t('surface-not-saved'), error);
    }
  }
  return made;
}

/**
 * *Copy to*: the place in the tree of a document is chosen, as *Copy to* of
 * an element's menu chooses one, and the things are copied there, last under
 * it. The document is the one open in the view where it is open, and what
 * was made there is a step its undo takes back; else it is opened, written,
 * saved and let go. Gives how many of the topmost were copied; none where
 * no place was chosen.
 */
export async function copyInto(
  surface: Project,
  ids: readonly string[],
  document: { id: string; name: string },
): Promise<number> {
  const tops = going(surface, ids);
  if (!tops.length) return 0;
  const nameOf = (id: string) => surface.node(id)?.title || t('project-untitled');
  try {
    const there = await openElsewhere(document.id);
    let count: number;
    try {
      const target = await pickElement(there.project, {
        title: t('project-pick-copy-title', { count: tops.length, name: nameOf(tops[0]) }),
        action: t('project-pick-copy'),
        at: PROJECT,
      });
      if (!target || !there.project.node(target)) return 0;
      // A surface is no document: the copy remembers what the thing remembered, and no surface.
      const carried = arriving(portable(surface, tops, null));
      if (there.here) there.project.checkpoint();
      const made = makePortable(there.project, carried, { under: target }, document.id);
      if (there.here) there.project.checkpoint();
      else there.project.undoManager.clear();
      await there.project.written();
      count = made.length;
    } finally {
      await there.close();
    }
    if (count)
      toasts.show({
        kind: 'ok',
        message: t('project-copied-to', { name: document.name }),
        action: {
          label: t('common-show'),
          run: () => router.go({ view: 'project', project: document.id }),
        },
      });
    return count;
  } catch (error) {
    notifyError(t('project-send-failed', { project: document.name }), error);
    return 0;
  }
}

/**
 * Things of a surface dropped on the row of a document, or of one of its
 * elements (`at`), in the list at the left: copied there, last under it,
 * with no place to choose. The document is written as *Copy to* writes it.
 * Gives how many of the topmost were copied.
 */
export async function copyOnto(
  surface: Project,
  ids: readonly string[],
  to: { project: string; at?: string },
): Promise<number> {
  const tops = going(surface, ids);
  if (!tops.length) return 0;
  const name = projects.list.find((p) => p.id === to.project)?.name ?? '';
  try {
    // A surface is no document: the copy remembers what the thing remembered, and no surface.
    const carried = arriving(portable(surface, tops, null));
    const made = await writeElsewhere(to.project, (there) => {
      const under = to.at ?? PROJECT;
      if (!there.node(under)) throw new Error(t('project-send-no-element'));
      return makePortable(there, carried, { under, keepFolded: true }, to.project);
    });
    if (made.length)
      toasts.show({
        kind: 'ok',
        message: t('project-copied-to', { name }),
        action: {
          label: t('common-show'),
          run: () => router.go({ view: 'project', project: to.project }),
        },
      });
    return made.length;
  } catch (error) {
    notifyError(t('project-send-failed', { project: name }), error);
    return 0;
  }
}
