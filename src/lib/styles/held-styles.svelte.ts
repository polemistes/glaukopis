/**
 * The reference styles a project holds: which it uses, when
 * a copy is taken from this computer, and when one is let go. A project
 * holds each style its documents use, as the style was when it was taken,
 * and cites with that and never with the computer's style of the same id
 * (`styleAsked` of `documents.svelte.ts`).
 *
 * A copy is taken when a style is chosen (`styleChosen`), and, by the one
 * watcher of an open project (`holdStyles`), when the project cites and
 * lacks the style its documents use, however the citation came: put in,
 * pasted, brought in with a file, arriving from another computer, or
 * written with an earlier version. A project that cites nothing and in
 * which no style was chosen holds none. Choosing a style again takes it
 * anew; nothing else replaces a copy.
 */

import { untrack } from 'svelte';
import { stylesRead } from '$lib/api/documents';
import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { documents, isTypeset } from '$lib/document/documents.svelte';

/**
 * The elements whose documents may have a style of their own: the top of the
 * project, and every element that says a document type or a reference style
 * (an element can be printed by itself, with a type of its own). Read
 * without following the elements: the caller follows what they say of
 * their documents (`Project.documentsSaid`), which a text written does not
 * change.
 */
function sayers(project: Project): string[] {
  const ids = project.documentElements();
  return untrack(() =>
    ids.filter((id) => {
      if (id === PROJECT) return true;
      const said = project.node(id)?.document;
      return !!(said?.template || said?.style);
    }),
  );
}

/**
 * The ids of the styles a project uses, as read already: nothing
 * until every type its documents have has been read. Follows what the
 * elements say of their documents, the types they hold and the types this
 * computer has read, and never a text written: the elements are
 * read without being followed.
 */
export function stylesUsedCached(project: Project): Set<string> | undefined {
  if (!documents.loaded) return undefined;
  void documents.typesRead;
  const at = sayers(project);
  return untrack(() => {
    const out = new Set<string>();
    for (const id of at) {
      const style = documents.styleKnown(project, id);
      if (style === undefined) return undefined;
      out.add(style);
    }
    return out;
  });
}

/**
 * The styles of the types that elements have kept from when they were typeset
 * (*Typeset from here*, turned off): each has its own again when it is so again.
 */
const stylesAside = (project: Project): Set<string> =>
  new Set(
    project.documentElements().flatMap((id) => {
      const style = isTypeset(project, id) ? undefined : project.node(id)?.heldType?.type.style;
      return style ? [style] : [];
    }),
  );

/** The same, once every type its documents have has been read. */
export async function stylesUsed(project: Project): Promise<Set<string>> {
  const out = new Set<string>();
  for (const at of sayers(project)) out.add((await documents.choiceRead(project, at)).style);
  return out;
}

/**
 * Takes a style into a project as this computer has it now, in place of
 * any copy it held. Whether it was taken: a style this computer does not
 * have is not.
 */
export async function takeStyle(project: Project, id: string): Promise<boolean> {
  await documents.load();
  const summary = documents.style(id);
  if (!summary) return false;
  const xml = await stylesRead(id);
  return project.keepStyle({ id, title: summary.title, xml });
}

/**
 * A style was chosen for a document of a project, by itself or by its type:
 * the style chosen, where one is named, is taken anew as this computer has
 * it now; every other style the project now uses and does not hold is
 * taken; and the copies that no document uses any longer are let go, but for
 * those of the types that elements have put aside.
 */
export async function styleChosen(project: Project, id?: string) {
  try {
    if (id) await takeStyle(project, id);
    const used = await stylesUsed(project);
    for (const style of used) if (!project.styleCopy(style)) await takeStyle(project, style);
    const aside = stylesAside(project);
    for (const held of project.styles)
      if (!used.has(held.id) && !aside.has(held.id)) project.dropStyle(held.id);
  } catch (error) {
    // The document is cited with the computer's style meanwhile; the log says why.
    console.warn('the styles of the project could not be kept', error);
  }
}

/**
 * Keeps the styles of an open project, until what it gives back is called:
 * where the project cites, every style its documents use that it does not hold
 * is taken, as this computer has it; and a style they come to use while it
 * is open, by a choice of any kind, is taken though it cites nothing yet.
 * No copy is replaced here and none let go. A style this computer does not
 * have is not taken, and one that could not be taken is not asked for again.
 */
export function holdStyles(project: Project): () => void {
  return $effect.root(() => {
    void documents.load();
    /** The styles used when they were first known: those a project that does not cite is not given. */
    let first: Set<string> | null = null;
    /** Being taken, or failed: not asked for again. */
    const asked = new Set<string>();
    $effect(() => {
      const used = stylesUsedCached(project);
      const cites = project.refs.size > 0;
      void project.styles;
      void documents.styles;
      if (!used || project.closed) return;
      untrack(() => {
        first ??= new Set(used);
        for (const id of used) {
          if (project.styleCopy(id) || asked.has(id) || !documents.style(id)) continue;
          if (!cites && first.has(id)) continue;
          asked.add(id);
          takeStyle(project, id).then(
            (taken) => {
              if (taken) asked.delete(id);
            },
            (error) => console.warn(`the style ${id} could not be kept in the project`, error),
          );
        }
      });
    });
  });
}
