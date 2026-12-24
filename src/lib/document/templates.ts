/**
 * Templates as the interface speaks of them: the words for
 * their groups and for the parts the core makes itself.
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
