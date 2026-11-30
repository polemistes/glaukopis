/**
 * The document types and the reference styles as they are offered to
 * choose from, in groups: by what a type is for, by how a style cites.
 */

import type { TemplateGroup } from '$lib/api/templates';
import { templateGroupWords } from '$lib/document/templates';
import { t } from '$lib/i18n';
import { calledName, documents, kindWords } from '$lib/preview/documents.svelte';

/** The groups of the types, in the order they are offered: the writer's own first. */
const TYPE_GROUPS: readonly TemplateGroup[] = [
  'own',
  'plain',
  'article',
  'book',
  'fiction',
  'poetry',
  'stage',
  'other',
  'journal',
  'publisher',
  'style-guide',
];

/** The types by their groups, each by its name in the words of the interface: what *Look as in…* offers. */
export function typeGroups() {
  return TYPE_GROUPS.map((group) => ({
    name: templateGroupWords(group),
    types: documents.templates
      .filter((s) => s.group === group)
      .map((s) => ({ id: s.id, name: calledName(s) })),
  })).filter((g) => g.types.length);
}

/** The reference styles by how they cite: in notes, by author and date, by number… */
export function styleGroups() {
  const groups = new Map<string, typeof documents.styles>();
  const other = t('style-kind-other');
  for (const s of documents.styles) {
    const name = kindWords(s.kind) || other;
    groups.set(name, [...(groups.get(name) ?? []), s]);
  }
  const order = [
    ...['note', 'author-date', 'numeric', 'label', 'author'].map((kind) => kindWords(kind)),
    other,
  ];
  return [...groups].sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
}

/** A reference style by its name; its id where it is not known. */
export const styleName = (id: string | undefined) => (id ? (documents.style(id)?.title ?? id) : '');
