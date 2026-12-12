/** The reference styles as they are offered to choose from: in groups, by how they cite. */

import type { StyleSummary } from '$lib/api/documents';
import { documents, kindWords } from '$lib/document/documents.svelte';
import { t } from '$lib/i18n';

/** The reference styles by how they cite: in notes, by author and date, by number… */
export function styleGroups(): [string, StyleSummary[]][] {
  const groups = new Map<string, StyleSummary[]>();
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
