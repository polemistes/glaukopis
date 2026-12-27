/**
 * Elements dropped on the row of a folder in the list at the left
 * (`docs/plans/the-inbox-and-surfaces.md`, stage 4): each becomes a
 * document of its own in that folder, whose top it is (`documentOf`), by the
 * one rule of a drag between documents: moved out of the document it stood
 * in, or copied where Ctrl was held. One change of the list, undone as one:
 * the documents go to the trash, and what was moved stands where it stood.
 */

import { t } from '$lib/i18n';
import type { ElementsOf } from '$lib/projects/elements-of';
import { documentOf } from '$lib/projects/changes/document-of';
import { writeElsewhere } from '$lib/projects/elsewhere';
import { makePortable, portable, type Portable } from '$lib/projects/portable';
import { inlineText } from '$lib/project/model/text';
import { topmost } from '$lib/project/model/tree';
import { PROJECT } from '$lib/project/model/types';
import { projects } from '$lib/projects/projects.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { bringBack, trash } from '$lib/projects/changes/changes';
import { closedTrees } from '$lib/projects/changes/closed.svelte';
import { ancestors } from '$lib/ui/folders';
import { listUi } from '$lib/sides/list.svelte';
import { homeUndo } from '$lib/projects/changes/undo.svelte';

/** A document made of an element, and the element as it stood, for the way back of a move. */
interface Made {
  document: string;
  name: string;
  /** The element as it was, to be made again where it stood. */
  was: Portable;
  parent: string;
  before: string | null;
  /** The element made again by undo, to be taken out by redo. */
  back: string[];
}

/**
 * Makes a document of each of the elements, in a folder: moved, or copied
 * where `copy`. Gives the ids of the documents made, in the order of the
 * elements.
 */
export async function elementsIntoFolder(
  of: ElementsOf,
  folder: string,
  copy: boolean,
): Promise<string[]> {
  const made: Made[] = [];
  try {
    await writeElsewhere(of.project, async (p) => {
      const tree = p.tree();
      const tops = topmost(
        tree,
        of.ids.filter((id) => id !== PROJECT && p.node(id)),
      );
      for (const id of tops) {
        const parent = tree.parent.get(id) ?? PROJECT;
        // As the tree stands now: one that went before it is gone, and one after it is put back first by undo.
        const beside = p.tree().children.get(parent) ?? [];
        const was = portable(p, [id], null);
        const document = await documentOf(p, id, {
          folder,
          move: !copy,
          quiet: true,
          came: of.project,
        });
        made.push({
          document,
          name: inlineText(was.elements[0]?.name ?? []).trim() || t('project-untitled'),
          was,
          parent,
          before: beside[beside.indexOf(id) + 1] ?? null,
          back: [],
        });
      }
    });
  } catch (error) {
    notifyError(t('home-failed'), error);
  }
  if (!made.length) return [];
  closedTrees.again(of.project);
  // The folder is unfolded, so that what was made is seen.
  listUi.reveal(ancestors(projects.folders, folder));
  const where = projects.folder(folder)?.name ?? '';
  homeUndo.remember({
    message:
      made.length === 1
        ? t('home-document-of', { name: made[0].name, folder: where })
        : t('home-documents-of', { count: made.length, folder: where }),
    undo: async () => {
      for (const m of made.slice().reverse()) {
        if (!copy)
          m.back = await writeElsewhere(of.project, (p) =>
            makePortable(
              p,
              m.was,
              {
                under: p.node(m.parent) ? m.parent : PROJECT,
                before: m.before ?? undefined,
                keepFolded: true,
              },
              of.project,
              { keepIds: true, moved: true },
            ),
          );
        await trash(m.document);
      }
      closedTrees.again(of.project);
    },
    redo: async () => {
      for (const m of made) {
        await bringBack(m.document);
        if (!copy) await writeElsewhere(of.project, (p) => void p.remove(m.back));
      }
      closedTrees.again(of.project);
    },
  });
  return made.map((m) => m.document);
}
