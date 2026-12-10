/**
 * Off a surface (`docs/plans/the-inbox-and-surfaces.md`, stage 2, *Off a
 * surface*): a thing of a surface is saved as a new document, or copied into
 * a document at a place in its tree. **The copy stays on the surface**:
 * nothing is ever moved off one. What goes is the thing with all that stands
 * under it and what it remembers of where it came from, without how it lay
 * and was drawn on the surface.
 */

import { t } from '$lib/i18n';
import { documentOf } from '$lib/project/document-of';
import { openElsewhere } from '$lib/project/elsewhere';
import { makePortable, portable } from '$lib/project/model/portable';
import type { Project } from '$lib/project/model/project.svelte';
import { topmost } from '$lib/project/model/tree';
import { PROJECT } from '$lib/project/model/types';
import { pickElement } from '$lib/project/picker.svelte';
import { projects } from '$lib/state/projects.svelte';
import { router } from '$lib/state/router.svelte';
import { notifyError, toasts } from '$lib/ui/toast.svelte';
import { arriving } from './taking';

/** Of these, the things of the surface that go: each without what stands under another of them. */
function going(surface: Project, ids: readonly string[]): string[] {
  return topmost(
    surface.tree(),
    ids.filter((id) => id !== PROJECT && surface.node(id)),
  );
}

/**
 * *Save as a document*: a new document is made of each of the things, where
 * a new document is put, and each is said with a way to show it. Gives the
 * ids of the documents made.
 */
export async function saveAsDocuments(surface: Project, ids: readonly string[]): Promise<string[]> {
  const made: string[] = [];
  for (const id of going(surface, ids)) {
    try {
      // A surface is no document: the new one remembers what the thing remembered, and no surface.
      const document = await documentOf(surface, id, { came: null });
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
    const written = (async () => {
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
        await there.project.flush();
        if (there.project.status === 'error') throw new Error(there.project.saveError ?? '');
        return made.length;
      } finally {
        await there.close();
      }
    })();
    // What reads that document from disk meanwhile waits for it.
    projects.closing(document.id, written);
    const count = await written;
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
