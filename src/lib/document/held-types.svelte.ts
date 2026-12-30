/**
 * The document types a document holds: when a type is taken
 * from this computer, and given to the element whose type it is. A document
 * holds its type as it was when it was chosen, and nothing reaches it
 * afterwards: not a new version of Glaukopis, not the usual type changed in
 * the settings. What reads it is `documents.svelte.ts` (`heldAt`).
 *
 * An element is typeset where it says a type, and has pages of its own from
 * then on: *Typeset from here* turns that on and off (`typesetFrom`). Turned
 * off, it says no type, but keeps the one it held and what was said of its
 * pages, for when it is turned on again.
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
import { TYPE_HELD } from '$lib/project/model/origins';
import { takeBrought, type Kept } from './boxes';
import { addCaptions, beginCaptionsAnew, captionsAsNow } from './captions';
import { keepingOwn } from './choices';
import { bringAlong, kindsUsed } from '$lib/project/model/changing/kinds-moved';
import { bringLooks } from './kinds-of-types';
import { kindsKept } from '$lib/project/model/kinds-whole';
import { isSame, valueAt } from '$lib/project/model/laid';
import { carryTypeFonts, kindsCarried } from './type-carries';
import {
  documents,
  heldBy,
  isTypeset,
  PLAIN_TEMPLATE,
  typeIdAt,
  typesetOver,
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
  if (holds) {
    takeBrought(project, holder, held, null, { origin: TYPE_HELD });
    project.doc.transact(() => bringLooks(project, holder), TYPE_HELD);
  }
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
 * Whether a type is another than an element has: than the one of its
 * document where it is typeset, and else than the one it has kept from when
 * it was.
 */
export const isAnother = (project: Project, at: string, chosen: string): boolean =>
  chosen !== (isTypeset(project, at) ? typeIdAt(project, at) : project.node(at)?.heldType?.type.id);

/** A style that is said whole: it came with a kind (`project/model/kinds-whole.ts`), and is nothing that the writer adjusted. */
const CAME_WITH_A_KIND = /^styles\/[^/]+$/;

/**
 * What an element says of its own pages otherwise than its design, where that
 * goes with the type it has as another is chosen, with the options of its
 * choices that are taken: nothing where the type is the one it has, nothing of
 * the kinds that stay, and nothing that the new one says the same.
 */
export async function goesWith(
  project: Project,
  at: string,
  chosen: string,
  options: Record<string, string> = {},
): Promise<DesignChanges> {
  if (!isAnother(project, at, chosen)) return {};
  const held = await documents.typeToHold(chosen, project, options).catch(() => null);
  const kept = kindsKept(project, at, held);
  const goes = ([path, value]: [string, unknown]) =>
    !(path in kept) &&
    !CAME_WITH_A_KIND.test(path) &&
    !isSame(value ?? null, valueAt(held?.design, path) ?? null);
  return Object.fromEntries(Object.entries(project.designSaid(at)).filter(goes));
}

/**
 * Has an element say a type chosen for it, read already (`typeToHold`), and
 * hold it, with what a type of the writer's own carries (`type-carries.ts`)
 * and the elements that its boxes show (`boxes.ts`): one step of undo. Where the type is another, what the element says of its
 * pages otherwise than its design goes with the design it was said of, but for
 * the kinds that the new type has not, which stay as they were and are said by
 * the element from then on (`project/model/kinds-whole.ts`); what
 * holds within it or within the elements under it, and what was adjusted at
 * one place, stays. A caption that is still just as the type it had began it
 * is as the new one begins it, or goes; and with `captions` all that has none
 * gets one. In what is typeset only now, the captions are as they were in the
 * document that it is in.
 */
function holdChosen(
  project: Project,
  at: string,
  chosen: string,
  held: HeldType | null,
  captions: boolean,
  keep?: Kept,
) {
  const another = isAnother(project, at, chosen);
  const before = project.node(at)?.heldType;
  const begun = isTypeset(project, at) ? captionsAsNow(project, at) : null;
  const kept = another ? kindsKept(project, at, held) : {};
  // What is typeset only now takes along the kinds that its texts are of.
  const used = isTypeset(project, at) ? null : kindsUsed(project, [at]);
  project.checkpoint();
  project.transact(() => {
    project.setDocument(at, { template: chosen });
    if (another) {
      project.letDesignGo(at);
      project.sayDesign(at, kept);
    }
    if (!held || !project.holdType(at, held, true)) return;
    carried(project, held, true);
    takeBrought(project, at, held, before, { keep });
    if (used) bringAlong(project, at, used);
  });
  if (begun && held) beginCaptionsAnew(project, at, begun);
  if (captions) addCaptions(project, at);
  project.checkpoint();
}

/**
 * Chooses a type for an element, which is then typeset with it, and holds it
 * as this computer has it now, with the options of its choices that are taken
 * (`typeToHold`); the type it has already is taken anew, but for the choices
 * that the writer made or changed. With `captions`, what has none gets one; and of what the writer has made or changed among
 * what the type that it leaves brought, `keep` stays, or all of it. One step of undo.
 */
export async function chooseType(
  project: Project,
  at: string,
  chosen: string,
  options: Record<string, string> = {},
  captions = false,
  keep?: Kept,
) {
  const held = await documents.typeToHold(chosen, project, options).catch(() => null);
  if (project.closed || !project.node(at)) return;
  const before = isAnother(project, at, chosen) ? undefined : project.node(at)?.heldType;
  holdChosen(project, at, chosen, held && keepingOwn(held, before), captions, keep);
}

/**
 * *Typeset from here*, turned on or off at an element: one step of undo.
 * On, it is typeset with the type it had when it was so before, as it held
 * it, and else as a plain document. Off, it is in the document of what is
 * typeset over it, and keeps its type and what was said of its pages. The top
 * is always typeset, and nothing is done to it.
 */
export async function typesetFrom(project: Project, at: string, on: boolean) {
  if (at === PROJECT || !project.node(at) || isTypeset(project, at) === on) return;
  const kept = project.node(at)?.heldType?.type.id;
  if (on && !kept) return chooseType(project, at, PLAIN_TEMPLATE);
  // The kinds that its texts are of go along into the document that they are in from then on.
  const used = kindsUsed(project, [at]);
  project.checkpoint();
  project.transact(() => {
    project.setDocument(at, { template: on ? kept : undefined });
    bringAlong(project, on ? at : typesetOver(project, at), used);
  });
  project.checkpoint();
}
