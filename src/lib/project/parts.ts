/**
 * The kinds of elements that make a document, which come with the
 * application (ADR 0038): the abstract, a dedication, an appendix, the
 * cover; and what Glaukopis makes itself, a title page, a table of
 * contents, a bibliography, each printed where an element of its kind
 * stands and nowhere where there is none (ADR 0118). Each has a base and
 * whether a document has one of it or many; the core has the same
 * catalogue (`templates/kinds.rs`), and a test holds
 * the ids alike. A kind of the writer's own may be based on one of these
 * (`KindRecord.basedOn`), and is then that in the document. Every element
 * is printed where it stands in the tree: `place` says only what is on no
 * page, a cover, and is otherwise how the kinds were grouped.
 */

import type { PartGroup, PartPlace } from '$lib/api/templates';
import { t } from '$lib/i18n';
import type { MenuItem } from '$lib/ui/menu.svelte';
import type { Project } from './model/project.svelte';
import type { KindRecord } from './model/types';

export interface PartSpec {
  id: string;
  /** The group the core has it in; the menus list the kinds in one list (ADR 0065). */
  group: PartGroup;
  /** The id of the kind it is based on; nothing for a base. */
  basedOn: string | null;
  place: PartPlace;
  /** Whether a document has one of it, or many. */
  one: boolean;
  /** What Glaukopis makes where an element of the kind stands: the kind is named as the part is. */
  made: boolean;
  label(): string;
}

function spec(
  id: string,
  group: PartGroup,
  place: PartPlace,
  more: { basedOn?: string; one?: boolean; made?: boolean } = {},
): PartSpec {
  return {
    id,
    group,
    basedOn: more.basedOn ?? null,
    place,
    one: more.one ?? false,
    made: more.made ?? false,
    label: () => t(`parts-${id}`),
  };
}

/** The kinds that come with the application: the bases first, then those based on them. */
export const PARTS: readonly PartSpec[] = [
  // The bases.
  spec('front-section', 'front', 'front'),
  spec('back-section', 'back', 'back'),
  spec('own-page', 'front', 'front'),
  spec('cover', 'cover', 'cover', { one: true }),
  // Front matter.
  spec('abstract', 'front', 'front', { basedOn: 'front-section', one: true }),
  spec('dedication', 'front', 'front', { basedOn: 'own-page' }),
  spec('epigraph', 'front', 'front', { basedOn: 'own-page' }),
  spec('copyright', 'front', 'front', { basedOn: 'own-page', one: true }),
  spec('foreword', 'front', 'front', { basedOn: 'front-section' }),
  spec('preface', 'front', 'front', { basedOn: 'front-section' }),
  spec('cast', 'front', 'front', { basedOn: 'front-section' }),
  spec('setting', 'front', 'front', { basedOn: 'front-section' }),
  spec('standfirst', 'front', 'front', { basedOn: 'front-section', one: true }),
  spec('recipient', 'front', 'front', { basedOn: 'front-section', one: true }),
  // Back matter.
  spec('acknowledgements', 'back', 'back', { basedOn: 'back-section' }),
  spec('appendix', 'back', 'back', { basedOn: 'back-section' }),
  spec('afterword', 'back', 'back', { basedOn: 'back-section' }),
  spec('glossary', 'back', 'back', { basedOn: 'back-section' }),
  spec('about-the-author', 'back', 'back', { basedOn: 'back-section', one: true }),
  spec('signature', 'back', 'back', { basedOn: 'back-section', one: true }),
  // The cover.
  spec('blurb', 'cover', 'cover', { basedOn: 'cover', one: true }),
  // What Glaukopis makes, where an element of the kind stands.
  spec('title-page', 'front', 'here', { one: true, made: true }),
  spec('half-title', 'front', 'here', { one: true, made: true }),
  spec('keywords', 'front', 'here', { one: true, made: true }),
  // A book may have more than one, as one of titles and one of first lines.
  spec('contents', 'front', 'here', { made: true }),
  spec('list-of-figures', 'front', 'here', { one: true, made: true }),
  spec('list-of-tables', 'front', 'here', { one: true, made: true }),
  spec('bibliography', 'back', 'here', { one: true, made: true }),
];

const byId = new Map(PARTS.map((p) => [p.id, p]));

/** Whether an id names a kind of the catalogue, and not a kind of a project. */
export function isCatalogueKind(id: string | null | undefined): boolean {
  return !!id && byId.has(id);
}

/** A kind of the catalogue by its id. */
export function partSpec(id: string | null | undefined): PartSpec | undefined {
  return id ? byId.get(id) : undefined;
}

/**
 * What a kind is in the document: a kind of the catalogue is itself; a
 * kind of the project based on one is that; a kind based on nothing, or
 * none, is nothing there. `kinds` can be given in place of the project.
 */
export function partOf(
  project: Project | { kind(id: string): KindRecord | undefined },
  kindId: string | null | undefined,
): PartSpec | null {
  if (!kindId) return null;
  const own = byId.get(kindId);
  if (own) return own;
  const base = project.kind(kindId)?.basedOn;
  return base ? (byId.get(base) ?? null) : null;
}

/**
 * Where a kind puts an element in the document, in words, where that is
 * more than an order: on the cover only, or nowhere. Nothing for the
 * front and the back, whose order the document type says (ADR 0065), nor
 * for a kind that leaves it where it stands. `short` for the tag beside the
 * element's kind in the text.
 */
export function placeWords(place: PartPlace | null | undefined, short = false): string | null {
  if (place !== 'cover' && place !== 'none') return null;
  return t(short ? `parts-placed-${place}-short` : `parts-placed-${place}`);
}

/** Where an element of a kind is printed; nothing where the kind says nothing of the document. */
export function placeOf(project: Project, kindId: string | null | undefined): PartPlace | null {
  return partOf(project, kindId)?.place ?? null;
}

/**
 * Every kind of the catalogue, in the order a list of them is offered: the
 * kinds a document type suggests first, in the type's order, then the
 * others in the catalogue's order. Nothing leaves the list by being in the
 * document already. An id the catalogue does not have is passed over, as is
 * one named twice.
 */
export function partsOffered(suggested: readonly string[]): {
  suggested: PartSpec[];
  others: PartSpec[];
} {
  const first: PartSpec[] = [];
  for (const id of suggested) {
    const part = byId.get(id);
    if (part && !first.includes(part)) first.push(part);
  }
  return { suggested: first, others: PARTS.filter((p) => !first.includes(p)) };
}

/**
 * The entries of a menu that offers every part: the type's first, a
 * separator, the others. What an entry does is the caller's; that is what
 * gives Add a part and the kinds of an element's menu one order.
 */
export function partsMenu(
  suggested: readonly string[],
  entry: (part: PartSpec) => MenuItem,
): MenuItem[] {
  const { suggested: first, others } = partsOffered(suggested);
  return [
    ...first.map(entry),
    ...(first.length && others.length ? [{ kind: 'separator' } as MenuItem] : []),
    ...others.map(entry),
  ];
}

/**
 * Whether an element is a later one of a kind the document has one of,
 * among its siblings: the first in order is printed, and this one is not.
 */
export function isDoubled(project: Project, id: string): boolean {
  const node = project.node(id);
  const part = partOf(project, node?.kind);
  if (!node || !part?.one) return false;
  const parent = project.tree().parent.get(id);
  if (!parent) return false;
  for (const sibling of project.tree().children.get(parent) ?? []) {
    if (sibling === id) return false;
    const other = project.node(sibling);
    // One that is left out of the document does not come first in it.
    if (other && !other.excluded && partOf(project, other.kind)?.id === part.id) return true;
  }
  return false;
}

/**
 * The label an element's kind is shown with: the name and colour of a kind
 * of the project, or the name of a kind of the catalogue in the plain
 * colour of the parts of a document. Nothing where the element has no
 * kind that is known.
 */
export function kindLabel(
  project: Project,
  kindId: string | null | undefined,
): { name: string; colour: string; part: boolean } | null {
  if (!kindId) return null;
  const own = project.kind(kindId);
  if (own) return { name: own.name, colour: own.colour, part: false };
  const part = byId.get(kindId);
  return part ? { name: part.label(), colour: 'part', part: true } : null;
}
