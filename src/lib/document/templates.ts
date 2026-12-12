/**
 * Templates as the interface speaks of them (ADR 0038): the words for
 * their groups and for the parts the core makes itself, and what an element
 * is to say of its type when one is chosen.
 */

import type { GeneratedPart, TemplateGroup } from '$lib/api/templates';
import { t } from '$lib/i18n';

/** The groups in the order they are listed: those only a document holds first, then by what is written, then by who asks. */
export const TEMPLATE_GROUPS: readonly TemplateGroup[] = [
  'own',
  'plain',
  'article',
  'book',
  'fiction',
  'stage',
  'poetry',
  'other',
  'journal',
  'publisher',
  'style-guide',
];

export const templateGroupWords = (group: TemplateGroup): string => t(`template-group-${group}`);
export const generatedPartWords = (part: GeneratedPart): string => t(`template-generated-${part}`);

/** What a source's confidence says, in words; nothing where no source is named. */
export function confidenceWords(confidence: string | undefined): string {
  if (!confidence) return '';
  return confidence === 'high'
    ? t('format-source-high')
    : confidence === 'medium'
      ? t('format-source-medium')
      : t('format-source-low');
}

/**
 * What an element is to say of its type when one is chosen for it. The type
 * chosen, as its own; but nothing (`undefined`) where the type chosen is
 * what the document is without a word of the element's own, the type of
 * the element over it or the writer's usual: the element then is that type
 * by following it, and there is no other way back to following. `null`
 * where there is nothing to write: the element says so already.
 */
export function typeSaid(
  chosen: string,
  own: string | undefined,
  unsaid: string,
): string | undefined | null {
  if (chosen === unsaid) return own ? undefined : null;
  return chosen === own ? null : chosen;
}
