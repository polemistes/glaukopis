/**
 * Where words on a page lead to when they are followed, as they do in the
 * PDF: what points to a figure or to its page, an entry of a contents, the
 * sign of a note, a citation, an address. The core tells it of a letter
 * (`LookTold.leads`); here is for what of that which is taken it is said, and
 * in what words.
 */

import type { AllTold, Leads, LookTold, PageOf } from '$lib/api/pages';
import { safeHref } from '$lib/project/model/schema';
import { t } from '$lib/i18n';
import { isMade } from '$lib/project/model/spots';
import { pageName } from './told';
import { stepOf, type Way } from './ways';

/** Whether an address is one that the system is asked to open: it says what it is of, and runs nothing here. */
const opens = (address: string) => safeHref(address) && /^\s*[a-z][a-z0-9+.-]*:/i.test(address);

/** What can be followed, of what the core tells: an address that is not to be opened leads nowhere. */
export const followable = (leads: Leads | undefined): Leads | null =>
  leads && (!('address' in leads) || opens(leads.address)) ? leads : null;

/**
 * Where what is taken leads: a word does, and what the program made, as all of
 * an entry does. Of a paragraph of the writer's it is only its words.
 */
export function leadsOf(way: Way, told: LookTold | AllTold | null): Leads | null {
  const step = stepOf(way);
  const all = step === 'thing' && isMade(way.thing!.place.steps);
  const leads = told && 'leads' in told ? told.leads : undefined;
  return step === 'word' || all ? followable(leads) : null;
}

/** What going there is called, from the page on which what is taken stands. */
export function leadTold(leads: Leads, pages: readonly PageOf[], from: number): string {
  if ('address' in leads) return leads.address;
  const { page } = leads.at;
  return page === from
    ? t('pages-go-there')
    : t('pages-go-to-page', { number: pageName(pages, page) });
}
