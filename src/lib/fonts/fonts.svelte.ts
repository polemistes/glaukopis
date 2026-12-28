/**
 * The fonts there are to choose among, and whose each is. The core lists those
 * that come with Glaukopis and those of this computer, once for every chooser
 * of fonts; those that a document carries are its own to tell
 * (`document/fonts.ts`). A family is told once, as the pages take it: one that
 * comes with Glaukopis is never anyone else's, and one that the document
 * carries is the document's, also where the computer has it.
 */

import { fontsList } from '$lib/api/documents';
import type { FontFamily, Whose } from '$lib/api/pages';
import { t } from '$lib/i18n';

/** A file of a font that a document carries. */
export interface Carried {
  hash: string;
  family: string;
}

const WHOSE: Record<Whose, () => string> = {
  glaukopis: () => t('dials-fonts-glaukopis'),
  document: () => t('dials-fonts-document'),
  computer: () => t('dials-fonts-computer'),
};

/** Whose fonts are, as it stands over them in a list. */
export const whoseTold = (whose: Whose) => WHOSE[whose]();

/** The fonts of one, in the order of their names. */
export interface FontsOf {
  whose: Whose;
  families: string[];
}

/** A family by its name, however it is written. */
export const familyKey = (family: string) => family.trim().toLowerCase();

/** The hashes of the files that a document carries of a family. */
export const filesOf = (family: string, carried: readonly Carried[]): string[] =>
  carried.filter((one) => familyKey(one.family) === familyKey(family)).map((one) => one.hash);

/** The fonts in three groups, each family once, with those that a document carries among them; a group without any is left out. */
export function grouped(
  list: readonly FontFamily[],
  carried: readonly Carried[],
  language?: string,
): FontsOf[] {
  const taken = new Set<string>();
  const { compare } = new Intl.Collator(language);
  const of = (whose: Whose, names: readonly string[]): FontsOf => {
    const families = names.filter((name) => {
      const key = familyKey(name);
      return key && !taken.has(key) && taken.add(key);
    });
    return { whose, families: families.sort(compare) };
  };
  const listed = (whose: Whose) => list.filter((one) => one.whose === whose).map((one) => one.name);
  return [
    of('glaukopis', listed('glaukopis')),
    of(
      'document',
      carried.map((one) => one.family),
    ),
    of('computer', listed('computer')),
  ].filter((group) => group.families.length);
}

class Fonts {
  /** The fonts of Glaukopis and of this computer; nothing until they have been listed. */
  list = $state.raw<readonly FontFamily[] | null>(null);
  #listing: Promise<readonly FontFamily[]> | undefined;
  readonly #listed = $derived(new Map((this.list ?? []).map((one) => [familyKey(one.name), one])));

  /** Lists them, once; where they could not be listed, that is asked again the next time. */
  listed(): Promise<readonly FontFamily[]> {
    return (this.#listing ??= fontsList()
      .then((list) => (this.list = list))
      .catch((error) => {
        this.#listing = undefined;
        throw error;
      }));
  }

  /** Has them listed, for a chooser that shows those there are. */
  ask() {
    this.listed().catch((error) => console.error('the fonts could not be listed', error));
  }

  /** Whose a family is; null of one that is not there, undefined while the fonts are not listed. */
  whose(family: string, carried: readonly Carried[] = []): Whose | null | undefined {
    const of = this.#listed.get(familyKey(family))?.whose;
    if (of === 'glaukopis') return of;
    if (filesOf(family, carried).length) return 'document';
    return of ?? (this.list ? null : undefined);
  }

  /** Whether a family is made for formulas; undefined of one that is not listed, as one that only a document has. */
  forFormulas(family: string): boolean | undefined {
    const of = this.#listed.get(familyKey(family));
    return of && !!of.formulas;
  }

  /** Forgets them, for the tests. */
  forget() {
    this.list = null;
    this.#listing = undefined;
  }
}

export const fonts = new Fonts();
