/**
 * The other parts of a document that come with the application (ADR 0038):
 * the abstract, a dedication, an appendix, the cover; and what Glaukopis
 * makes itself, a title page, a table of contents, a bibliography, each
 * printed where an element set as it stands and nowhere where there is none
 * (ADR 0118). An element is set as one by its id (`as`, *Set as*), which is
 * never read as a word; as many as the writer has are printed. The core has
 * the same catalogue (`templates/kinds.rs`), and a test holds the ids alike.
 * The writer's own labels (`KindRecord`) are none of these, and change nothing
 * that is printed. Every element is printed where it stands in the tree:
 * `place` says only what is on no page, a cover, and is otherwise how the
 * parts were grouped.
 */

import type { PartGroup, PartPlace } from '$lib/api/templates';
import { t } from '$lib/i18n';
import type { MenuItem } from '$lib/ui/menu.svelte';
import type { Project } from './model/project.svelte';

export interface PartSpec {
  id: string;
  /** The group the core has it in; the menus list the parts in one list (ADR 0065). */
  group: PartGroup;
  place: PartPlace;
  /** What Glaukopis makes where an element set as it stands: it is named as the part is. */
  made: boolean;
  label(): string;
}

function spec(id: string, group: PartGroup, place: PartPlace, made = false): PartSpec {
  return { id, group, place, made, label: () => t(`parts-${id}`) };
}

/** The parts that come with the application. */
export const PARTS: readonly PartSpec[] = [
  spec('cover', 'cover', 'cover'),
  // Front matter.
  spec('abstract', 'front', 'front'),
  spec('dedication', 'front', 'front'),
  spec('epigraph', 'front', 'front'),
  spec('copyright', 'front', 'front'),
  spec('foreword', 'front', 'front'),
  spec('preface', 'front', 'front'),
  spec('cast', 'front', 'front'),
  spec('setting', 'front', 'front'),
  spec('standfirst', 'front', 'front'),
  spec('recipient', 'front', 'front'),
  // Back matter.
  spec('acknowledgements', 'back', 'back'),
  spec('appendix', 'back', 'back'),
  spec('afterword', 'back', 'back'),
  spec('glossary', 'back', 'back'),
  spec('about-the-author', 'back', 'back'),
  spec('signature', 'back', 'back'),
  // The cover.
  spec('blurb', 'cover', 'cover'),
  // What Glaukopis makes, where an element set as it stands.
  spec('title-page', 'front', 'here', true),
  spec('half-title', 'front', 'here', true),
  spec('keywords', 'front', 'here', true),
  spec('contents', 'front', 'here', true),
  spec('list-of-figures', 'front', 'here', true),
  spec('list-of-tables', 'front', 'here', true),
  spec('bibliography', 'back', 'here', true),
];

const byId = new Map(PARTS.map((p) => [p.id, p]));

/** Whether an id names a part of the catalogue. */
export function isCatalogueKind(id: string | null | undefined): boolean {
  return !!id && byId.has(id);
}

/** A part of the catalogue by its id. */
export function partSpec(id: string | null | undefined): PartSpec | undefined {
  return id ? byId.get(id) : undefined;
}

/** The part of the catalogue an element is set as; nothing where it is set as none of them. */
export function partOf(
  project: Pick<Project, 'node'>,
  id: string | null | undefined,
): PartSpec | null {
  return (id && byId.get(project.node(id)?.as ?? '')) || null;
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

/** Where an element is printed, by the part it is set as; nothing where that says nothing of the document. */
export function placeOf(
  project: Pick<Project, 'node'>,
  id: string | null | undefined,
): PartPlace | null {
  return partOf(project, id)?.place ?? null;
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

/** The label of the writer's own an element has, in its colour: nothing where it has none that is known. */
export function kindLabel(
  project: Project,
  kindId: string | null | undefined,
): { name: string; colour: string } | null {
  const own = kindId ? project.kind(kindId) : undefined;
  return own ? { name: own.name, colour: own.colour } : null;
}
