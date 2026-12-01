/**
 * The menu of spelling in the row of writing tools (record 0170): whether
 * spelling is checked, whether case is held to, and the two languages that
 * spelling follows, the document's and that of what is selected. The
 * language of words is no kind of words, so it stands here, beside what it
 * is checked by, and no longer under *Words kind*.
 */

import FileText from '@lucide/svelte/icons/file-text';
import Globe from '@lucide/svelte/icons/globe';
import {
  documentLanguageItems,
  languageItems,
  type DocumentLanguageChoice,
  type LanguageChoice,
} from '$lib/editor/language-menu';
import { t } from '$lib/i18n';
import type { MenuItem } from '$lib/ui/menu.svelte';

export interface SpellingRowMenu {
  /** Whether spelling is checked. */
  on: boolean;
  /** Whether a word is held to the case the dictionary has it in. */
  caseSensitive: boolean;
  /** Turns the checking off or on. */
  turn: () => void;
  /** Turns the holding to case off or on. */
  turnCase: () => void;
  /** The language of the document the text belongs to; nothing where the text has none that can be set from here. */
  document: DocumentLanguageChoice | null;
  /** The language of what is selected; nothing where nothing is selected. */
  selection: LanguageChoice | null;
}

export function spellingRowItems({
  on,
  caseSensitive,
  turn,
  turnCase,
  document,
  selection,
}: SpellingRowMenu): MenuItem[] {
  return [
    { label: t('spelling-menu-check'), checked: on, action: turn },
    { label: t('spelling-case'), checked: caseSensitive, action: turnCase },
    { kind: 'separator' },
    ...(document
      ? [
          {
            kind: 'submenu' as const,
            label: t('spelling-menu-document-language'),
            icon: FileText,
            items: documentLanguageItems(document),
          },
        ]
      : []),
    {
      kind: 'submenu',
      label: t('spelling-menu-selection-language'),
      icon: Globe,
      disabled: !selection,
      items: selection ? languageItems(selection) : [],
    },
  ];
}
