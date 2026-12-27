/**
 * What the editor knows about references: enough to show a citation in the
 * text. A project carries copies of the references it uses; the library has
 * the rest.
 */

import { untrack } from 'svelte';
import { libraryKept, type Kept, type Summary } from '$lib/api/library';
import { documentWord, primary, t } from '$lib/i18n';
import { library } from '$lib/references/library.svelte';
import type { Project } from '$lib/project/model/project.svelte';
import type { RefRecord } from '$lib/project/model/types';
import terms from '../../../../resources/csl/locator-terms.json';
import { LOCATOR_LABELS } from '$lib/project/model/schema';
import type { CiteItem, CiteMode } from '$lib/api/text';
import {
  citationText,
  itemText,
  type CitationWords,
  type LabelWords,
} from '$lib/project/model/labels';
import { notifyError } from '$lib/ui/toast.svelte';

export interface RefLabel {
  authors: string;
  year: string;
  title: string;
  container: string;
  type: string;
  key: string;
  /** Whether the reference is in this user's library, and not only in the project. */
  inLibrary: boolean;
}

/** The project whose references the editors look up. Set by the project view. */
let current = $state.raw<Project | null>(null);

export function setProject(project: Project | null) {
  current = project;
}

/** The project that is open, if one is. */
export function currentProject(): Project | null {
  return current;
}

/**
 * The language the text of an element is written in, where it is known:
 * what its document says, by the element itself or one over it. What reads
 * it is read anew at every change to the element's text, since the record
 * of the element is made anew then: it should write nothing that has not
 * changed.
 */
export function languageOf(element: string | null | undefined): string | undefined {
  if (!element || !current?.node(element)) return undefined;
  return current.documentOf(element).settings.language;
}

export function lookup(id: string): RefLabel | null {
  const s: Summary | undefined = library.get(id);
  if (s) {
    return {
      authors: s.authors,
      year: s.year,
      title: s.title,
      container: s.container,
      type: s.type,
      key: s.key,
      inLibrary: true,
    };
  }
  const r = current?.refs.get(id);
  if (r) {
    return {
      authors: r.authors,
      year: r.year,
      title: r.title,
      container: r.container,
      type: r.type,
      key: r.key,
      inLibrary: false,
    };
  }
  return null;
}

/**
 * Puts into a project its copies of references, as the library has them now.
 * One the library has not (a citation that came with a shared project) the
 * project has its own copy of already.
 */
export async function keepNow(project: Project, ids: string[]) {
  if (!ids.length) return;
  const kept = await libraryKept(ids);
  if (project.closed) return;
  for (const reference of kept) project.putReference(recordOf(reference));
}

/**
 * Puts into a project its copy of a reference it cites. A failure, a library
 * that could not be read, is said: the project would be left without the
 * record, and the citation later read "missing" with no hint why.
 */
export async function keepReference(project: Project, id: string) {
  try {
    await keepNow(project, [id]);
  } catch (error) {
    notifyError(t('editor-reference-not-kept'), error);
  }
}

/**
 * Has the copies of an open project say what the library says of the works,
 * until what it gives back is called: from when it is opened, and as a
 * reference is changed. So the project has the corrections too where the
 * reference is deleted, and so do those it is shared with.
 */
export function holdReferences(project: Project): () => void {
  return $effect.root(() => {
    void library.load();
    let before = new Map<string, Summary>();
    $effect(() => {
      const { loaded, entries } = library;
      if (!loaded) return;
      const now = new Map(entries.map((entry) => [entry.id, entry]));
      untrack(() => {
        // Those that are said anew, and at first all. One that the library does not list may have
        // been made one with another there.
        const changed = [...project.refs.keys()].filter(
          (id) => !now.has(id) || now.get(id) !== before.get(id),
        );
        before = now;
        keepNow(project, changed).catch((error) =>
          console.warn('the copies of the works could not be renewed in the project', error),
        );
      });
    });
  });
}

export function recordOf(reference: Kept): RefRecord {
  return {
    id: reference.id,
    key: reference.key,
    type: reference.type,
    fields: { ...reference.fields },
    names: structuredClone(reference.names),
    modified: reference.modified,
    authors: reference.summary.authors,
    year: reference.summary.year,
    title: reference.summary.title,
    container: reference.summary.container,
  };
}

/** The words of CSL for each kind of locator, long and short, in the singular and the plural. */
const TERMS = terms as Record<string, Record<string, { long?: string[]; short?: string[] }>>;

/** The variant of a language that stands for it as a whole, where CSL has several. */
const USUAL: Record<string, string> = {
  en: 'en-US',
  de: 'de-DE',
  fr: 'fr-FR',
  es: 'es-ES',
  pt: 'pt-PT',
  zh: 'zh-CN',
  sr: 'sr-Latn-RS',
  no: 'nb-NO',
};

const locales = new Map<string, string | null>();

/**
 * The locale of CSL whose words stand for a language, chosen as the core
 * chooses it (`locale_for` in `written/locators.rs`): the language itself,
 * the usual variant of it, or the first there is. Nothing, where CSL does
 * not have the language.
 */
function localeOf(language: string): string | null {
  const known = locales.get(language);
  if (known !== undefined) return known;
  const all = Object.keys(TERMS);
  const find = (tag: string) => all.find((k) => k.toLowerCase() === tag.toLowerCase());
  const first = primary(language);
  const found =
    find(language.trim()) ??
    (USUAL[first] ? find(USUAL[first]) : undefined) ??
    all.filter((k) => primary(k) === first).sort()[0] ??
    null;
  locales.set(language, found);
  return found;
}

/**
 * What a kind of locator is called in a citation in a text: the short form
 * of CSL in the language of the text, or its word where CSL has no short
 * form. A text in English, or in a language CSL does not have, shows the
 * forms of English; signs (§, ¶) are the same in every language.
 */
export function locatorWord(kind: string, language?: string | null): string {
  const english = LOCATOR_LABELS.find(([id]) => id === kind)?.[1] ?? '';
  if (!english || !language || primary(language) === 'en' || !/\p{L}/u.test(english))
    return english;
  const locale = localeOf(language);
  const forms = locale ? TERMS[locale]?.[kind] : undefined;
  return forms?.short?.[0] || forms?.long?.[0] || english;
}

/**
 * The words a citation in a text is shown with: those of the interface for
 * what is missing, and in the language of the text, where that is given,
 * for a work without a year and for what a locator counts. Read as they
 * are asked for.
 */
function citationWords(language?: string | null): CitationWords {
  return {
    get missing() {
      return t('editor-citation-missing');
    },
    get empty() {
      return t('editor-citation-empty');
    },
    // A word of the text, as documents have it in its language, where they have it.
    get noDate() {
      return documentWord(language, 'n.d.');
    },
    locator: (kind) => locatorWord(kind, language),
  };
}

/**
 * The words of a citation as data, for the search through everything,
 * which shows citations as the text does without the interface at hand.
 */
export function citationWordsData(language?: string | null): LabelWords['citation'] {
  return {
    missing: t('editor-citation-missing'),
    empty: t('editor-citation-empty'),
    noDate: documentWord(language, 'n.d.'),
    locators: Object.fromEntries(
      LOCATOR_LABELS.map(([kind]) => [kind, locatorWord(kind, language)]),
    ),
  };
}

/**
 * One cited work in short: "Nagy 1979, 45". With the language of the text,
 * what the locator counts is said in it. The rule is `project/model/labels.ts`.
 */
export function itemLabel(
  item: CiteItem,
  options: { suppressAuthor?: boolean; language?: string | null } = {},
): string {
  return itemText(item, lookup(item.id), citationWords(options.language), options.suppressAuthor);
}

/**
 * A citation as the editor shows it. The reference style is applied in the
 * preview; in the text a neutral short form stands for it, with what the
 * locators count in the language of the text, where that is given.
 */
export function citationLabel(items: CiteItem[], mode: CiteMode, language?: string | null): string {
  return citationText(items, mode, lookup, citationWords(language));
}

export function isMissing(items: CiteItem[]): boolean {
  return items.some((i) => !lookup(i.id));
}
