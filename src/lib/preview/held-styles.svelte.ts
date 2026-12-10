/**
 * The reference styles a project holds (record 0183): which it uses, when
 * a copy is taken from this computer, and when one is let go. A project
 * holds each style its look uses, as the style was when it was taken, and
 * is typeset with that and never with the computer's style of the same id
 * (`styleAsked` of `documents.svelte.ts`).
 *
 * A copy is taken when a style is chosen (`styleChosen`), and, by the one
 * watcher of an open project (`holdStyles`), when the project cites and
 * lacks the style its look names, however the citation came: put in,
 * pasted, brought in with a file, arriving from another computer, or
 * written with an earlier version. A project that cites nothing and in
 * which no style was chosen holds none. Choosing a style again takes it
 * anew; nothing else replaces a copy.
 */

import { untrack } from 'svelte';
import { stylesRead } from '$lib/api/documents';
import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { documents } from './documents.svelte';

/**
 * The elements whose look may come to a style of their own: the top of the
 * project, and every element that says a document type or a look of its
 * own (an element can be typeset by itself, with a type of its own). Read
 * without following the elements: the caller follows what they say of
 * their documents (`Project.documentsSaid`), which a text written does not
 * change.
 */
function lookers(project: Project): string[] {
  const ids = project.documentElements();
  return untrack(() =>
    ids.filter((id) => {
      if (id === PROJECT) return true;
      const said = project.node(id)?.document;
      return !!(said?.template || said?.look);
    }),
  );
}

/**
 * The ids of the styles a project uses, as worked out already: nothing
 * until every type its looks come to has been worked out. Follows what the
 * elements say of their documents, the types they hold and the types this
 * computer has worked out, and never a text written: the elements are
 * read without being followed.
 */
export function stylesUsedCached(project: Project): Set<string> | undefined {
  if (!documents.loaded) return undefined;
  void documents.workedOut;
  const at = lookers(project);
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

/** The same, once every type its looks come to has been worked out. */
export async function stylesUsed(project: Project): Promise<Set<string>> {
  const out = new Set<string>();
  for (const at of lookers(project)) out.add((await documents.choiceRead(project, at)).style);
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
 * A style was chosen for a document of a project, in Look or by its type:
 * the style chosen, where one is named, is taken anew as this computer has
 * it now; every other style the project now uses and does not hold is
 * taken; and the copies that no element's look names any longer are let go.
 */
export async function styleChosen(project: Project, id?: string) {
  try {
    if (id) await takeStyle(project, id);
    const used = await stylesUsed(project);
    for (const style of used) if (!project.styleCopy(style)) await takeStyle(project, style);
    for (const held of project.styles) if (!used.has(held.id)) project.dropStyle(held.id);
  } catch (error) {
    // The document is typeset with the computer's style meanwhile; the log says why.
    console.warn('the styles of the project could not be kept', error);
  }
}

/**
 * Keeps the styles of an open project, until what it gives back is called:
 * where the project cites, every style its look uses that it does not hold
 * is taken, as this computer has it; and a style its look comes to while it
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
