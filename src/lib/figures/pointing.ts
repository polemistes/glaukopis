/**
 * What a cross-reference says in a document, and the ways in which it can point to something: as that is called there, by
 * its page, or by the number that a numbering of the text gives the place. All that shows one shows it by this.
 *
 * The number of a place is that of the letter that the words begin at (`refersAt`, `project/model/numberings.ts`), and is
 * known as one writes, as the numbers in the text are. Of what only the pages count it is said which number it is.
 */

import { t } from '$lib/i18n';
import { namesAt } from '$lib/numberings/changing';
import { numbersOfTexts, onBeforeText, refersIn } from '$lib/numberings/counted.svelte';
import { nameOf } from '$lib/numberings/names';
import { kindsOn } from '$lib/project/model/document-kinds';
import { targetsIn } from '$lib/project/model/in-lines';
import { inShort, type Pointed } from '$lib/project/model/labels';
import { holdsAt, isReferredOnPages } from '$lib/project/model/numberings';
import type { Project } from '$lib/project/model/project.svelte';
import type { Pointing } from '$lib/project/model/schema';
import type { Shown } from './counted';
import { formsOf, numbering, pointerShown as shownBy } from './numbering.svelte';

/** A document, by the element it is of. */
export interface InDocument {
  project: Project;
  at: string;
}

/** The number that is not known here, by what it is called and the words that it is the number of. */
const unknownNumber = (name: string, words: string) =>
  t('figures-number-of-words', { name, words: inShort(words) || '…' });

/** What the numberings that hold where some words begin are called and say of them; nothing of one by which they have no number. */
function numbersThere({ project, at }: InDocument, { id, element, words }: Pointed) {
  const text = numbersOfTexts(project, at).texts.get(element);
  // That it is read of the element as it is now, which is told of when its words are changed.
  const spot = project.node(element) && targetsIn(project.blocksOf(element)).get(id);
  if (!text || !spot) return [];
  const all = text.reaching.map(({ of }) => of);
  const names = namesAt(project, at, element);
  return text.reaching.flatMap((one) => {
    const { of } = one;
    const name = names.get(of.id) ?? nameOf(of);
    if (!isReferredOnPages(of, all)) {
      const says = refersIn(project, at, element, one, spot);
      return says === null ? [] : [{ of, name, says }];
    }
    const before = onBeforeText(project, at, element, of);
    const own = kindsOn(project, at, element);
    const holds = holdsAt(of, project.blocksOf(element), spot, own, before);
    return holds ? [{ of, name, says: unknownNumber(name, words) }] : [];
  });
}

/** What a cross-reference says; nothing where what it points to is not there, or has no such number. */
export function pointerShown(document: InDocument, target: string, by: Pointing): Shown {
  const pointed = numbering.of(document.project, document.at).byId.get(target);
  if (by.form !== 'numbering') return shownBy(pointed, by.form);
  if (pointed?.kind !== 'words') return { text: '' };
  const found = numbersThere(document, pointed).find(({ of }) => of.id === by.numbering);
  return { text: found?.says ?? '' };
}

export const pointerText = (document: InDocument, target: string, by: Pointing): string =>
  pointerShown(document, target, by).text;

/** A way to point to something: what it is called in the interface, and what a cross-reference says by it. */
export interface Way {
  by: Pointing;
  label: string;
  shown: Shown;
}

/** The ways in which something can be pointed to: words in a text by their page, and by each numbering that gives them a number. */
export function waysTo(document: InDocument, pointed: Pointed): Way[] {
  const { kind, number } = pointed;
  return [
    ...formsOf(kind, number !== null).map(({ form, label }) => ({
      by: { form },
      label,
      shown: shownBy(pointed, form),
    })),
    ...(kind === 'words' ? numbersThere(document, pointed) : []).map(({ of, name, says }) => ({
      by: { form: 'numbering' as const, numbering: of.id },
      label: name,
      shown: { text: says },
    })),
  ];
}

export const samePointing = (a: Pointing, b: Pointing): boolean =>
  a.form === b.form && (a.numbering ?? null) === (b.numbering ?? null);
