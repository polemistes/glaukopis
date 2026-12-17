/**
 * An element made as a part of a document, from Insert over the text and
 * from the menu of the top of a document, set as that part by its id (`as`):
 * what it is first named, and the menu of the parts. One step of undo.
 */

import { partsInOrder, suggestedParts } from '$lib/document/composition';
import { childrenStanding, standsText } from '$lib/document/stands';
import type { Template } from '$lib/api/templates';
import { documentWord, t } from '$lib/i18n';
import { templateName, typeAtCached } from '$lib/document/documents.svelte';
import { addCataloguePart, levelsAt } from '$lib/project/levels';
import type { Project } from '$lib/project/model/project.svelte';
import { partSpec, partsOffered } from '$lib/project/parts';
import type { MenuItem } from '$lib/ui/menu.svelte';

/**
 * What an element of a part is first named, in the document of `at`. Where
 * its name is printed over what Glaukopis makes, the word the document would
 * have had there, in the language of the document; else what the part is called.
 */
export function firstName(project: Project, at: string, part: string): string {
  if (!partSpec(part)) return levelsAt(project, at).called(part);
  const language = project.documentOf(at).settings.language;
  if (part === 'contents') return documentWord(language, 'Contents');
  // Its type may call it otherwise: *References*, *Works Cited*.
  if (part === 'bibliography')
    return documentWord(
      language,
      typeAtCached(project, at)?.called?.bibliography || 'Bibliography',
    );
  if (part === 'list-of-figures') return documentWord(language, 'Figures');
  if (part === 'list-of-tables') return documentWord(language, 'Tables');
  return partSpec(part)?.label() ?? part;
}

/**
 * Before a part that belongs in front of a text, a title block or an
 * abstract, is put under an element with a text of its own: that text is
 * made an element without a name, first under it, so that the part can stand
 * before it. Whether it was.
 */
function makesWay(project: Project, under: string, part: string): boolean {
  return partSpec(part)?.group === 'front' && !!project.textToElement(under);
}

/**
 * Makes an element set as the part where `make` puts one of a name. A part
 * that comes with Glaukopis and that the document has not is added to its
 * other parts, in the same step of undo.
 */
function made(project: Project, at: string, part: string, make: (title: string) => string | null) {
  project.checkpoint();
  const id = make(firstName(project, at, part));
  if (id) {
    addCataloguePart(project, id, part);
    project.setAs([id], part);
  }
  project.checkpoint();
  return id;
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

/** Whether a part is printed where it stands: all but a cover, which is on no page. */
const printed = (part: string) => partSpec(part)?.place !== 'cover';

/**
 * Adds a part of a document type to the document of `at`, where the type has
 * it: after the nearest before it that the document has, the last of them;
 * where it has none, before the first that stands of those that the type has
 * after it. The text is one of them. Where it is the own text of `at`, which
 * stands before everything under it, it is made an element for a part that
 * comes before it. What stands in another order than the type's is left so.
 */
export function addPartOfType(
  project: Project,
  at: string,
  type: Template,
  part: string,
): string | null {
  const order = partsInOrder(type);
  const nth = order.indexOf(part);
  const before = order.slice(0, nth).reverse();
  const after = order.slice(nth + 1);
  return made(project, at, part, (title) => {
    const put = (index: number) => project.addChild(at, { title, index });
    const stands = childrenStanding(project, at);
    const last = (what: string) => stands.lastIndexOf(what);
    // A cover may stand anywhere, and says nothing of where what is printed goes.
    for (const what of before.filter(printed)) {
      if (last(what) >= 0) return put(last(what) + 1);
      if (what === 'body' && standsText(project, at)) return put(0);
    }
    if (after.includes('body') && printed(part) && project.textToElement(at)) return put(0);
    const next = stands.findIndex((what) => !!what && after.includes(what));
    if (next >= 0) return put(next);
    const cover = Math.max(-1, ...before.map(last));
    if (cover >= 0) return put(cover + 1);
    return put(after.includes('body') ? 0 : stands.length);
  });
}

/**
 * The parts Insert offers where an element is written in: those the
 * document type suggests, in its order, under the type's name; every other
 * that comes with Glaukopis; the other parts of the document's own. Each is
 * placed after the element, set as the part. `onadded` is told of the element made, to show it.
 */
export function insertPartItems(
  project: Project,
  element: string,
  onadded?: (id: string) => void,
): MenuItem[] {
  // The type as the document holds it (record 0184).
  const type = typeAtCached(project, element);
  const { suggested, others } = partsOffered(type ? suggestedParts(type) : []);
  const item = (part: string, label: string): MenuItem => ({
    label,
    action: () => {
      const id = addPartAfter(project, element, part);
      if (id) onadded?.(id);
    },
  });
  const groups: MenuItem[][] = [
    suggested.map((p) => item(p.id, p.label())),
    others.map((p) => item(p.id, p.label())),
    levelsAt(project, element)
      .others.filter((other) => !partSpec(other.id))
      .map((other) => item(other.id, other.called)),
  ].filter((group) => group.length > 0);
  const items = groups.flatMap((group, i) =>
    i ? [{ kind: 'separator' } as MenuItem, ...group] : group,
  );
  if (type && suggested.length)
    items.unshift({ kind: 'heading', label: templateName(project, type.id) });
  return items;
}
