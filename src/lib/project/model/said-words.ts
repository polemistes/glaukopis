import { t } from '$lib/i18n';
import type { SaidWords } from './solve';

/** The words with which a placement in time is said, in the language of the interface. */
export function saidWords(): SaidWords {
  return {
    after: (name) => t('when-said-after-name', { name }),
    before: (name) => t('when-said-before-name', { name }),
    during: (name) => t('when-said-during-name', { name }),
    between: t('ui-list-between'),
    to: t('when-said-to'),
    approx: t('when-said-approx'),
  };
}
