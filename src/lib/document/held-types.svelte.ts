/**
 * The document types a document holds (record 0184): when a type is taken
 * from this computer, and given to the element whose type it is. A document
 * holds its type as it was when it was chosen, and nothing reaches it
 * afterwards: not a new version of Glaukopis, not the usual type changed in
 * the settings. What reads it is `documents.svelte.ts` (`heldAt`).
 *
 * A type is taken when it is chosen (`chooseType`), the same type chosen
 * again too, in the change that chooses it; and, by the one watcher of an
 * open document (`holdTypes`), where a document lacks it: the top holds
 * none (a new document, one written before), or an element says a type and
 * holds none or another. A type that is held from before types had designs of
 * pages is given its design, and is else as it was. One held in the shape of an
 * earlier version, with divisions in place of levels, is taken anew by its id,
 * and what the document said of it by paths that are no more is let go. Where this computer lacks the type said, another
 * element of the document that holds it gives it; where none does, the
 * document is read as the plain document, and is given the type when this
 * computer has it.
 */

import { untrack } from 'svelte';
import type { DesignChanges } from '$lib/api/pages';
import { isOldDesign, type HeldType } from '$lib/project/model/changing/held-types';
import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { carryTypeFonts, kindsCarried } from './type-carries';
import {
  documents,
  heldBy,
  holderOf,
  typeIdAt,
  usualType,
  type TypeHolder,
} from './documents.svelte';

/**
 * Where the documents of a project say their types, each element that
 * holds or is to hold one, with the type it is to hold: the top, with the
 * type it says, holds or the usual; and every element that says a type.
 * Read without following the elements: the caller follows what they say of
 * their documents (`Project.documentsSaid`).
 */
export function typeHolders(project: Project): (TypeHolder & { wants: string })[] {
  const ids = project.documentElements();
  return untrack(() => {
    const out: (TypeHolder & { wants: string })[] = [];
    for (const id of ids) {
      const said = project.node(id)?.document.template || undefined;
      if (id === PROJECT) {
        const held = project.node(id)?.heldType;
        out.push({ holder: id, said, wants: said || held?.type.id || usualType() });
      } else if (said) out.push({ holder: id, said, wants: said });
    }
    return out;
  });
}

/**
 * Gives the element the type to hold where it does not hold it: a change
 * of the program's, no part of undo. Whether it holds it now.
 */
async function fillIn(project: Project, holder: string, id: string): Promise<boolean> {
  const held = await documents.typeToHold(id, project);
  if (project.closed) return false;
  // The writer may have chosen another meanwhile, or another computer given it.
  const now = typeHolders(project).find((h) => h.holder === holder);
  if (!now || now.wants !== id) return false;
  const has = heldBy(project, now);
  const old = isOldDesign(has?.design);
  if (has?.design && !old) return true;
  const holds = project.holdType(holder, has && !old ? { ...has, design: held.design } : held);
  if (holds && old) project.letOldDesignGo();
  if (holds && !has) carried(project, held, false);
  return holds;
}

/**
 * What a type of the writer's own carries, given to the document that comes
 * to hold it (`type-carries.ts`): its kinds in the change that has it held,
 * where that is the writer's (`chosen`), and its fonts after it.
 */
function carried(project: Project, held: HeldType, chosen: boolean) {
  kindsCarried(project, held.type, chosen);
  void carryTypeFonts(project, held.type);
}

/**
 * Keeps the types of an open project, until what it gives back is called:
 * every element that is to hold a type and does not hold it is given it as
 * this computer has it now, or as another element of the document holds it.
 * Follows what elements say of their documents and the types this computer
 * has, and never a text written. A type that could not be taken is not
 * asked for again until the types of this computer change.
 */
export function holdTypes(project: Project): () => void {
  return $effect.root(() => {
    void documents.load();
    /** Being taken, or failed: not asked for again. By the holder and the type. */
    const asked = new Set<string>();
    let types = documents.templates;
    $effect(() => {
      void project.documentsSaid;
      const listed = documents.templates;
      if (!documents.loaded || project.closed) return;
      untrack(() => {
        // The types of this computer changed: what failed is tried again.
        if (listed !== types) {
          types = listed;
          asked.clear();
        }
        for (const { holder, said, wants } of typeHolders(project)) {
          // The top of a document joined that has not arrived yet is not there to hold anything.
          if (!project.node(holder)) continue;
          const has = heldBy(project, { holder, said });
          const here = !!documents.templateSummary(wants);
          if (has && ((has.design && !isOldDesign(has.design)) || !here)) continue;
          if (!here && !project.heldType(wants)) continue;
          const key = `${holder}\n${wants}`;
          if (asked.has(key)) continue;
          asked.add(key);
          // Asked again at the next change of what the document says, where it is still lacking.
          fillIn(project, holder, wants).then(
            () => asked.delete(key),
            (error) => console.warn(`the type ${wants} could not be held by ${holder}`, error),
          );
        }
      });
    });
  });
}

/**
 * Whether what an element is to say of its type makes it another than it is
 * now; `null` where it says what it said, and nothing where it is to follow
 * the element over it.
 */
export function isAnother(
  project: Project,
  { at, template }: { at: string; template?: string | null },
) {
  if (template === null) return false;
  const over = project.pathTo(at).at(-2);
  return (template ?? typeIdAt(project, over)) !== typeIdAt(project, at);
}

/**
 * What an element says otherwise than its design, where that goes when it
 * is to say what the chooser says of its type (`typeSaid`): nothing where the
 * type is the one it has.
 */
export function goesWith(
  project: Project,
  at: string,
  chosen: string,
  said: string | undefined | null,
): DesignChanges {
  const template = at === PROJECT ? chosen : said;
  return isAnother(project, { at, template }) ? project.designSaid(at) : {};
}

/**
 * Has `holder` hold a type chosen for it, read already (`typeToHold`), with
 * what the chooser writes of the element's document, and what a type of the
 * writer's own carries (`type-carries.ts`): one step of undo. Where
 * the type is another, what the element says otherwise than its design goes
 * with the design it was said of; what is said in the elements under it, and
 * what was adjusted at one place, stays.
 */
export function holdChosen(
  project: Project,
  writes: { at: string; template?: string | null } | null,
  holder: string | null,
  held: HeldType | null,
) {
  const another = !!writes && isAnother(project, writes);
  project.checkpoint();
  project.transact(() => {
    if (writes && writes.template !== null) {
      project.setDocument(writes.at, { template: writes.template });
      if (writes.template === undefined && writes.at !== holder) project.letTypeGo(writes.at);
      if (another) project.letDesignGo(writes.at);
    }
    if (holder && held && project.holdType(holder, held, true)) carried(project, held, true);
  });
  project.checkpoint();
}

/**
 * Chooses a type for the document of `at` (record 0184), as the chooser
 * says what the element is to say (`typeSaid`): a type of its own, which it
 * then holds as this computer has it now, with the options of its choices
 * that are taken (`typeToHold`); nothing, so that it follows the element
 * over it; or what it says already (`null`), which is taken anew where it is
 * held. One step of undo. The top always says what it holds.
 */
export async function chooseType(
  project: Project,
  at: string,
  chosen: string,
  said: string | undefined | null,
  options: Record<string, string> = {},
) {
  if (at === PROJECT) said = chosen;
  if (said === undefined) {
    holdChosen(project, { at, template: undefined }, null, null);
    return;
  }
  const holder = said === null ? holderOf(project, at).holder : at;
  const held = await documents.typeToHold(chosen, project, options).catch(() => null);
  holdChosen(project, { at, template: said }, holder, held);
}
