/**
 * The items of the menu by which a language is given to words or to a
 * passage (ADR 0020): the text's own language first, then the languages
 * texts are written in, and any other by its tag. The menu of spelling in
 * the row of tools has it for what is selected (record 0170), and the
 * bracket of a passage for the whole passage (ADR 0040); the menu of
 * spelling has the language of the document as well.
 */

import { languageName, t, TEXT_LANGUAGES } from '$lib/i18n';
import type { MenuItem } from '$lib/ui/menu.svelte';

export interface LanguageChoice {
  /** The language of the document, as a tag; nothing where it is not known. */
  language: string | null | undefined;
  /** The language the words have of their own now; nothing where it is the text's. */
  current: string | null;
  /** Gives the words the language, or, with nothing, the text's own. */
  set: (tag: string | null) => void;
  /** Asks for any other language, by its tag. */
  other: () => void;
}

export function languageItems({ language, current, set, other }: LanguageChoice): MenuItem[] {
  // The languages of texts but the text's own, and the one the words have where it is no language of texts.
  const offered = [
    ...(current && (current === language || !TEXT_LANGUAGES.includes(current)) ? [current] : []),
    ...TEXT_LANGUAGES.filter((l) => l !== language),
  ];
  return [
    {
      label: t('editor-language-of-text'),
      hint: language ? languageName(language) : undefined,
      checked: !current,
      action: () => set(null),
    },
    { kind: 'separator' },
    ...offered.map((tag): MenuItem => ({
      label: languageName(tag),
      hint: TEXT_LANGUAGES.includes(tag) ? undefined : tag,
      checked: current === tag,
      action: () => set(tag),
    })),
    { kind: 'separator' },
    { label: t('editor-language-other'), action: other },
  ];
}

export interface DocumentLanguageChoice {
  /** The language of the document in force, as a tag; nothing where none is said. */
  language: string | null | undefined;
  /** Gives the document the language. */
  set: (tag: string) => void;
  /** Asks for any other language, by its tag. */
  other: () => void;
}

/**
 * The items of the menu by which a document is given its language (record
 * 0170): the languages of texts, the one in force ticked, and before them
 * that one where it is none of them; then any other by its tag.
 */
export function documentLanguageItems({
  language,
  set,
  other,
}: DocumentLanguageChoice): MenuItem[] {
  const offered = [
    ...(language && !TEXT_LANGUAGES.includes(language) ? [language] : []),
    ...TEXT_LANGUAGES,
  ];
  return [
    ...offered.map((tag): MenuItem => ({
      label: languageName(tag),
      hint: TEXT_LANGUAGES.includes(tag) ? undefined : tag,
      checked: language === tag,
      action: () => set(tag),
    })),
    { kind: 'separator' },
    { label: t('editor-language-other'), action: other },
  ];
}
