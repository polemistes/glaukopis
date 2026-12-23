/**
 * The labels of images, tables and formulas, as they are chosen in the
 * window. An image is an image, and a table a table; either can be given a
 * label, *Figure*, *Table* or one of the writer's own, *Map*, which the
 * document counts by itself and prints before what is said of it. A formula's
 * label is its number. What says nothing of its own has the label that is
 * said for all of its kind (`labels/figure` of the design, and the others),
 * which is none in every type. How a node keeps its label is `labelOf` of the
 * editor's schema; how it is counted and printed is the core's.
 */

import { OWN_LABELS, type Labelled } from '$lib/project/model/schema';
import { t } from '$lib/i18n';
import { walkDocument } from '$lib/project/model/document';
import type { Project } from '$lib/project/model/project.svelte';

/** What is chosen in the place of a label: as for all of the kind, none, a label, or a new one to be written. */
export const AS_FOR_ALL = '\u0000usual';
export const NEW_LABEL = '\u0000new';

/** A label of the writer's own: neither none nor one of the program's. */
export const isOwnLabel = (label: string | null | undefined): label is string =>
  !!label && !OWN_LABELS.includes(label);

/** What a label is called in the window: *Figure*, *Table*, *Number*, *No label*, or its name. */
export function labelWord(label: string, kind: Labelled = 'figure'): string {
  switch (label) {
    case '':
      return t(kind === 'equation' ? 'figures-number-none' : 'figures-label-none');
    case 'figure':
      return t('figures-label-figure');
    case 'table':
      return t('figures-label-table');
    case 'equation':
      return t('figures-number-it');
    default:
      return label;
  }
}

export interface LabelOption {
  value: string;
  label: string;
}

/**
 * What a label is chosen among, with what is chosen now. *As for all* stands
 * first where all of the kind are said to have a label, with what that is;
 * where they have none, what says nothing is shown as having none. Of an image
 * and a table: none, *Figure*, *Table*, the labels of the writer's own that the
 * document has, and a new one; of a formula: a number or none.
 */
export function labelChoices(
  kind: Labelled,
  label: string | null,
  usually: string,
  own: readonly string[],
): { options: LabelOption[]; chosen: string } {
  const options: LabelOption[] = [];
  if (usually)
    options.push({
      value: AS_FOR_ALL,
      label: t('figures-label-as-for-all', { kind, label: labelWord(usually, kind) }),
    });
  if (kind === 'equation')
    options.push(
      { value: 'equation', label: labelWord('equation', kind) },
      { value: '', label: labelWord('', kind) },
    );
  else {
    const mine = [...new Set([...own, ...(isOwnLabel(label) ? [label] : [])])].filter(isOwnLabel);
    options.push(
      { value: '', label: labelWord('', kind) },
      { value: 'figure', label: labelWord('figure', kind) },
      { value: 'table', label: labelWord('table', kind) },
      ...mine.sort((a, b) => a.localeCompare(b)).map((name) => ({ value: name, label: name })),
      { value: NEW_LABEL, label: t('figures-label-new') },
    );
  }
  const chosen = label === null ? (usually ? AS_FOR_ALL : '') : label;
  return { options, chosen: options.some((o) => o.value === chosen) ? chosen : '' };
}

/** A label as it is kept, of what was chosen: null for as for all. */
export const labelChosen = (value: string): string | null => (value === AS_FOR_ALL ? null : value);

/** A label written by the writer, made a name: its spaces as one, and nothing of the program's own names, which are chosen as such. */
export function labelWritten(written: string): string | null {
  const name = written.trim().replace(/\s+/g, ' ');
  if (!name) return null;
  // *Figure* written is the label of the program's, which is written in the language of the document.
  const of = OWN_LABELS.find(
    (own) => labelWord(own).toLocaleLowerCase() === name.toLocaleLowerCase(),
  );
  return of && of !== 'equation' ? of : name;
}

/** The labels of the writer's own that images and tables of the document of an element have, in the order they first stand in. */
export function ownLabelsIn(project: Project, at: string): string[] {
  const found = new Set<string>();
  walkDocument(project, at, (placed) => {
    for (const { label } of project.node(placed.id)?.set ?? [])
      if (isOwnLabel(label)) found.add(label);
  });
  return [...found];
}
