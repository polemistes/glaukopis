/**
 * An element made as a part of a document, from Add a part in Look and from
 * Insert over the text: what it is first named, and the menu of the parts,
 * which are the same in both. One step of undo.
 */

import { suggestedParts } from '$lib/document/composition';
import { documentWord, t } from '$lib/i18n';
import { documents, templateName, typeAtCached } from '$lib/preview/documents.svelte';
import { kindColour } from '$lib/project/kinds';
import type { Project } from '$lib/project/model/project.svelte';
import { partOf, partSpec, partsOffered } from '$lib/project/parts';
import type { MenuItem } from '$lib/ui/menu.svelte';

/**
 * What an element of a part is first named, in the document of `at`. Where
 * its name is printed over what Glaukopis makes, the word the document would
 * have had there, in the language of the document; else the name of the part.
 */
export function firstName(project: Project, at: string, part: string): string {
  const own = project.kind(part);
  if (own) return own.name;
  const language = project.documentOf(at).settings.language;
  const layout = documents.formatForCached(project, at);
  if (part === 'contents') return documentWord(language, 'Contents');
  if (part === 'bibliography' && layout?.bibliography.title.trim())
    return documentWord(language, layout.bibliography.title.trim());
  if (part === 'list-of-figures' && layout?.figures.endTitle.trim())
    return documentWord(language, layout.figures.endTitle.trim());
  if (part === 'list-of-tables' && layout?.tables.endTitle.trim())
    return documentWord(language, layout.tables.endTitle.trim());
  return partSpec(part)?.label() ?? part;
}

/**
 * Before a part that belongs in front of a text, a title block or an
 * abstract, is put under an element with a text of its own: that text is
 * made an element without a name, first under it, so that the part can stand
 * before it. Whether it was.
 */
function makesWay(project: Project, under: string, part: string): boolean {
  return partOf(project, part)?.group === 'front' && !!project.textToElement(under);
}

/** Makes an element of the part where `make` puts one of a name. */
function made(project: Project, at: string, part: string, make: (title: string) => string | null) {
  project.checkpoint();
  const id = make(firstName(project, at, part));
  if (id) project.setKind([id], part);
  project.checkpoint();
  return id;
}

/**
 * Adds a part under an element, last among what stands there: it is the
 * writer who moves it. One that belongs in front stands before the element's
 * own text, where it has one, which nothing could be moved before.
 */
export function addPartUnder(project: Project, at: string, part: string): string | null {
  return made(project, at, part, (title) =>
    project.addChild(at, makesWay(project, at, part) ? { title, index: 0 } : { title }),
  );
}

/**
 * Adds a part after the element being written in, its next sibling; from
 * the text of the top of the document, which has no level beside it, first
 * under the top, so that it stands first in the document: before its text
 * where the part belongs in front, else after it.
 */
export function addPartAfter(project: Project, element: string, part: string): string | null {
  const top = !project.tree().parent.get(element);
  return made(project, element, part, (title) => {
    if (!top) return project.addSibling(element, { title });
    makesWay(project, element, part);
    return project.addChild(element, { title, index: 0 });
  });
}

/**
 * The parts Insert offers where an element is written in: those the
 * document type suggests, in its order, under the type's name; every other
 * that comes with Glaukopis; the document's own, in their colours. Each is
 * placed after the element. `onadded` is told of the element made, to show it.
 */
export function insertPartItems(
  project: Project,
  element: string,
  onadded?: (id: string) => void,
): MenuItem[] {
  // The type as the document holds it (record 0184).
  const type = typeAtCached(project, element);
  const { suggested, others } = partsOffered(type ? suggestedParts(type) : []);
  const item = (part: string, label: string, colour?: string): MenuItem => ({
    label,
    ...(colour ? { colour } : {}),
    action: () => {
      const id = addPartAfter(project, element, part);
      if (id) onadded?.(id);
    },
  });
  const groups: MenuItem[][] = [
    suggested.map((p) => item(p.id, p.label())),
    others.map((p) => item(p.id, p.label())),
    project.kinds.map((k) => item(k.id, k.name, kindColour(k.colour).ink)),
  ].filter((group) => group.length > 0);
  const items = groups.flatMap((group, i) =>
    i ? [{ kind: 'separator' } as MenuItem, ...group] : group,
  );
  if (type && suggested.length)
    items.unshift({ kind: 'heading', label: templateName(project, type.id) });
  return items;
}
