/**
 * What is dropped on the row of a document, or of one of its elements, in
 * the list at the left (`docs/plans/the-inbox-and-surfaces.md`, stage 1):
 * a whole document, and elements of another document dragged by their rows,
 * are made elements there, at the end of what stands under the row. The
 * one rule of every drag between documents holds: **it moves, and Ctrl
 * copies**.
 *
 * A whole document moved into another is no document of its own from then:
 * it goes to the trash, from which it is brought back. That is asked first,
 * each time; and a document that is shared is not moved at all, since
 * others write in it, which is said. A copy asks nothing.
 *
 * Each is one change of the list, undone as one (`projects/changes/undo.svelte.ts`): what
 * was made is taken away, and a document that went to the trash is brought
 * back.
 */

import { t } from '$lib/i18n';
import type { ElementsOf } from '$lib/projects/elements-of';
import { readElsewhere, writeElsewhere } from '$lib/projects/elsewhere';
import { makePortable, portable, portableWhole, type Portable } from '$lib/projects/portable';
import { inlineText } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import { projects } from '$lib/projects/projects.svelte';
import { ask, confirm } from '$lib/ui/confirm.svelte';
import { notify, notifyError } from '$lib/ui/toast.svelte';
import { bringBack, carryElements, trash } from '$lib/projects/changes/changes';
import { closedTrees } from '$lib/projects/changes/closed.svelte';
import { homeUndo, NotNow } from '$lib/projects/changes/undo.svelte';

/** Where what is dropped goes: a document, and the element of it whose row took the drop; its top where none. */
export interface Into {
  project: string;
  at?: string;
}

const named = (id: string) => projects.list.find((p) => p.id === id);

/** Makes the elements carried at the end of what stands under the place, and gives the topmost made. */
async function makeIn(to: Into, carried: Portable): Promise<string[]> {
  const made = await writeElsewhere(to.project, (p) => {
    const under = to.at ?? PROJECT;
    if (!p.node(under)) throw new Error(t('project-send-no-element'));
    return makePortable(p, carried, { under, keepFolded: true }, to.project);
  });
  // The list shows the tree of a document that is not open as it was read.
  closedTrees.again(to.project);
  if (!made.length) throw new Error(t('project-send-no-element'));
  return made;
}

/** Takes elements out of a document again, each with all under it. */
async function takeOut(project: string, ids: string[]) {
  if (!ids.length) return;
  await writeElsewhere(project, (p) => void p.remove(ids));
  closedTrees.again(project);
}

/** Says that it could not be done: a document that stays open is no failure, and is said as it is. */
function failed(into: string, error: unknown) {
  if (error instanceof NotNow) notify(error.message);
  else notifyError(t('project-send-failed', { project: into }), error);
}

/**
 * A whole document dropped into another: moved there as one element named
 * as the document, with its text and all that stands in it, after it is
 * asked, and then in the trash; copied where `copy`, with nothing asked. A
 * shared document is not moved, and why is said. Whether it was done.
 */
export async function documentInto(sourceId: string, to: Into, copy: boolean): Promise<boolean> {
  const source = named(sourceId);
  const target = named(to.project);
  if (!source || !target || sourceId === to.project) return false;
  const words = { name: source.name, into: target.name };
  if (!copy) {
    if (source.sharing) {
      await ask({
        title: t('home-into-shared-title', { name: source.name }),
        message: t('home-into-shared-message'),
        confirm: t('common-close'),
        cancel: '',
      });
      return false;
    }
    const sure = await confirm({
      title: t('home-into-title', words),
      message: t('home-into-message'),
      confirm: t('home-into-confirm'),
    });
    if (!sure) return false;
  }

  let made: string[] = [];
  const put = async () => {
    // A copy remembers the document it was copied from; what is moved keeps what it remembered.
    const carried = await readElsewhere(sourceId, (p) => portableWhole(p, copy ? sourceId : null));
    made = await makeIn(to, carried);
    if (copy) return;
    try {
      await trash(sourceId);
    } catch (error) {
      // It is still a document: what was made of it is taken away again.
      await takeOut(to.project, made);
      made = [];
      throw error;
    }
  };
  try {
    await put();
  } catch (error) {
    failed(target.name, error);
    return false;
  }
  homeUndo.remember({
    message: copy ? t('home-copied-into', words) : t('home-moved-into', words),
    undo: async () => {
      if (!copy) await bringBack(sourceId);
      await takeOut(to.project, made);
      made = [];
    },
    redo: put,
  });
  return true;
}

/**
 * Elements of a document, dragged by their rows in the list, dropped into
 * another document: moved there, each with all under it, or copied where
 * `copy`. Whether anything went.
 */
export async function elementsInto(of: ElementsOf, to: Into, copy: boolean): Promise<boolean> {
  const target = named(to.project);
  if (!target || of.project === to.project || !of.ids.length) return false;
  try {
    // What is carried, and where the first of it stands, for the way back of a move.
    const read = await readElsewhere(of.project, (p) => {
      const carried = portable(p, of.ids, copy ? of.project : null);
      const first = carried.elements[0]?.id;
      if (!first) return null;
      const tree = p.tree();
      const parent = tree.parent.get(first) ?? PROJECT;
      const beside = tree.children.get(parent) ?? [];
      return { carried, back: { parent, before: beside[beside.indexOf(first) + 1] ?? null } };
    });
    if (!read) return false;
    const { carried, back } = read;
    const count = carried.elements.length;
    const name = inlineText(carried.elements[0].name).trim() || t('project-untitled');
    const message = (one: string, many: string) =>
      count === 1 ? t(one, { name, into: target.name }) : t(many, { count, into: target.name });

    if (!copy) {
      await carryElements(
        of.project,
        carried.elements.map((e) => e.id),
        to.project,
        to.at ?? PROJECT,
        back,
        message('home-moved-into', 'home-moved-many-into'),
      );
      return true;
    }
    let made = await makeIn(to, carried);
    homeUndo.remember({
      message: message('home-copied-into', 'home-copied-many-into'),
      undo: async () => {
        await takeOut(to.project, made);
        made = [];
      },
      redo: async () => {
        made = await makeIn(to, carried);
      },
    });
    return true;
  } catch (error) {
    failed(target.name, error);
    return false;
  }
}
