/**
 * The kinds of paragraph and of words that the document types bring, and how one of them is brought into a document of another
 * type. The program has no kinds of its own: a kind that a document lacks is found with a type that has it.
 *
 * - **A kind is brought whole** (`bringKind`), with all that the design of its type says of it: what it is, how it looks, the
 *   colours, the fonts and the style that its look names, and the kinds that it is based on and begins with. What the document has
 *   already stays as the document has it. The kind is the document's from then on, and its key is none of it.
 * - **What comes from outside brings its kinds** (`bringKindsOf`): a file that is read in, a mind map, a note from the Inbox. Such
 *   texts say their kinds by the ids alone, and each that the document lacks is brought from the first type that has it.
 * - **Text that is pasted brings its kinds** (`bringPasted`), as the document that it was copied from has them, where that is
 *   open here still, and else as what comes from outside does.
 * - **A text that is in no document**, as a note, has all of them (`kindsOfAllTypes`).
 *
 * What is here writes in the project and makes no step of undo: whoever calls it does.
 */

import type { KindFamily } from '$lib/api/documents';
import type { Design, DesignChanges } from '$lib/api/pages';
import type { KindsOfType } from '$lib/api/templates';
import { kindsAt, kindsOfDesign, type KindThere } from '$lib/project/model/document-kinds';
import { isOfWords, isThere } from '$lib/project/model/families';
import { isStyleOf } from '$lib/project/model/changing/designs';
import { kindsCarried } from '$lib/project/model/changing/passage-kinds';
import type { Project } from '$lib/project/model/project.svelte';
import { bodyFacts, readBody } from '$lib/project/model/text';
import { documents, heldAt, templateName, typeIdAt, typesetAt } from './documents.svelte';
import { asStep } from '$lib/project/model/design-paths';
import { sayDesignIn } from './designs';
import { standsInMenu } from './kinds-said';
import { kindsOfDesignWith, kindsTaken, kindsWith } from '$lib/project/model/kinds-whole';
import { isRecord } from '$lib/project/model/laid';
import { isOffered } from './publication-types.svelte';
import { carryTypeFonts } from './type-carries';

/** A type with the kinds that it brings. */
export interface TypeWithKinds {
  id: string;
  name: string;
  kinds: readonly KindThere[];
}

/** What was made last of what the types bring, and of what. */
let made: {
  of: readonly KindsOfType[];
  types: readonly { of: KindsOfType; kinds: readonly KindThere[] }[];
  all: readonly KindThere[];
} | null = null;

function ofTypes() {
  const of = documents.kindsOfTypes;
  if (made && made.of === of) return made;
  const types = of
    .filter(({ id }) => {
      const type = documents.templateSummary(id);
      return !type || isOffered(type);
    })
    .map((one) => ({ of: one, kinds: kindsOfDesign(one.design, one.ownKinds) }));
  const all = new Map<string, KindThere>();
  for (const { kinds } of types)
    for (const kind of kinds) if (!all.has(kind.id)) all.set(kind.id, kind);
  return (made = { of, types, all: [...all.values()] });
}

/** Every kind that some type brings, once, as the first type that has it says it. Reactive. */
export const kindsOfAllTypes = (): readonly KindThere[] => ofTypes().all;

/**
 * The types that have kinds which the document of an element lacks, each with those of them that stand in one of the two menus
 * there. A text in no document lacks all but the ordinary one and `has`. Reactive.
 */
export function kindsOfOthers(
  project: Project | null,
  element: string,
  menu: KindFamily,
  has: readonly string[] = [],
): TypeWithKinds[] {
  const own = kindsAt(project, element);
  return ofTypes().types.flatMap(({ of, kinds }) => {
    const said = isRecord(of.design.kinds) ? of.design.kinds : {};
    const lacked = kinds.filter(
      ({ id }) =>
        !isThere(id, own) &&
        !has.includes(id) &&
        standsInMenu(said[id], isOfWords(id, kinds), menu),
    );
    return lacked.length ? [{ id: of.id, name: templateName(project, of.id), kinds: lacked }] : [];
  });
}

/** Brings some kinds of a type into the document of an element, each that this has not already. */
export function bringKind(project: Project, element: string, type: string, ids: readonly string[]) {
  const from = ofTypes().types.find(({ of }) => of.id === type)?.of;
  if (!from) return;
  const at = typesetAt(project, element);
  const own = kindsAt(project, at);
  const design: Design = from.design;
  const whole = [...kindsOfDesignWith(design, ids, from.ownKinds)];
  const lacked = whole.filter(([id]) => !isThere(id, own));
  if (!lacked.length) return;
  const ofOwn = from.ownKinds.filter(({ id }) => lacked.some(([one]) => one === id));
  project.transact(() => {
    if (ofOwn.length) project.takeOwnKinds(ofOwn, true);
    sayDesignIn(project, at, kindsTaken(project, at, lacked));
  });
  // The files of the fonts that a type of the writer's own carries, after it.
  if (documents.templateSummary(type)?.group === 'own')
    void documents
      .typeToHold(type)
      .then((held) => carryTypeFonts(project, held.type))
      .catch((error) => console.warn('the fonts of a kind could not be carried', error));
}

/** The first type that has a kind; nothing where none has. */
const firstWith = (kind: string) =>
  ofTypes().types.find(({ kinds }) => kinds.some(({ id }) => id === kind))?.of;

/** Brings some kinds by their ids into the document of an element, each that this lacks, from the first type that has it. A kind that no type has is not brought. */
function bringFromTypes(project: Project, at: string, ids: Iterable<string>) {
  const own = kindsComing(project, at);
  const byType = new Map<string, string[]>();
  for (const kind of ids) {
    if (isThere(kind, own)) continue;
    const type = firstWith(kind)?.id;
    if (type) byType.set(type, [...(byType.get(type) ?? []), kind]);
  }
  for (const [type, kinds] of byType) bringKind(project, at, type, kinds);
}

/**
 * Has the kinds that a document says itself, and of whose look nothing is said, look as they do with the first type that has
 * them: those of a document of an earlier version, which names them and leaves their looks to whoever knows them
 * (`project/model/earlier/kinds.ts`). To be asked when it has been given its type to hold, whose own kinds have theirs.
 */
export function bringLooks(project: Project, at: string) {
  const { design } = heldAt(project, at) ?? {};
  if (!design) return;
  const said = project.designSaid(at);
  const looks: DesignChanges = {};
  for (const { id } of kindsAt(project, at)) {
    const isNamed = `kinds/${asStep(id)}/name` in said;
    const hasLook = (styles: Iterable<string>) => [...styles].some((name) => isStyleOf(name, id));
    const adjusted = Object.keys(said).flatMap((path) => /^styles\/([^/]+)/.exec(path)?.[1] ?? []);
    if (
      !isNamed ||
      hasLook(adjusted) ||
      hasLook(Object.keys(isRecord(design.styles) ? design.styles : {}))
    )
      continue;
    const whole = firstWith(id) && kindsOfDesignWith(firstWith(id)!.design, [id]).get(id);
    const styles = Object.entries(whole?.said ?? {}).filter(([path]) => path.startsWith('styles/'));
    Object.assign(looks, Object.fromEntries(styles));
  }
  if (Object.keys(looks).length) sayDesignIn(project, at, looks);
}

/** The document that text was copied from last. It is not held for that. */
let copiedOf: { project: WeakRef<Project>; at: string } | null = null;

/** Has it be known which document something is being copied from: that of an element. */
export function copiedFrom(project: Project, element: string) {
  copiedOf = { project: new WeakRef(project), at: typesetAt(project, element) };
}

/** Brings the kinds that something pasted into the text of an element is of, by their ids, each that its document lacks. */
export function bringPasted(project: Project, element: string, ids: Iterable<string>) {
  const at = typesetAt(project, element);
  const own = kindsComing(project, at);
  const lacked = [...new Set(ids)].filter((id) => !isThere(id, own));
  if (!lacked.length) return;
  const from = copiedOf?.project.deref();
  if (from && !from.closed && from.yNodes.has(copiedOf!.at)) {
    const whole = [...kindsWith(from, copiedOf!.at, lacked)].filter(([id]) => !isThere(id, own));
    const ofOwn = kindsCarried(
      from.passageKinds.filter(({ id }) => whole.some(([one]) => one === id)),
    );
    if (whole.length)
      project.transact(() => {
        if (ofOwn.length) project.takeOwnKinds(ofOwn, true);
        sayDesignIn(project, at, kindsTaken(project, at, whole));
      });
  }
  bringFromTypes(project, at, lacked);
}

/** The kinds that the texts of some elements are of, as they stand now, by the document that each text is in. */
function usedIn(project: Project, elements: Iterable<string>): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  for (const id of elements) {
    const body = project.fragment(id, 'body');
    if (!body?.length) continue;
    const at = typesetAt(project, id);
    let used = out.get(at);
    if (!used) out.set(at, (used = new Set()));
    for (const kind of bodyFacts(readBody(body)).uses) used.add(kind);
  }
  return out;
}

/** The kinds that the document of an element has, or will have once it is given the type to hold that it says. */
function kindsComing(project: Project, at: string): readonly KindThere[] {
  const own = kindsAt(project, at);
  if (heldAt(project, at)?.design) return own;
  const type = typeIdAt(project, at);
  return [...own, ...(ofTypes().types.find(({ of }) => of.id === type)?.kinds ?? [])];
}

/**
 * Brings every kind that the texts of some elements are of and that their document lacks, from the first type that has it: for
 * what came from outside. A kind that no type has stays what the text calls it, and is set as the ordinary one.
 */
export function bringKindsOf(project: Project, elements: Iterable<string>) {
  for (const [at, used] of usedIn(project, elements)) bringFromTypes(project, at, used);
}
