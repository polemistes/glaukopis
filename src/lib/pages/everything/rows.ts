/** What the rows of everything about one thing need that is no markup (`Row.svelte`). */

import { t } from '$lib/i18n';
import type { DialOf } from '../adjusting';
import { tabField, type FieldOf } from '../fields/fields-text';

/** The fields that stand under their name, with all the room there is. */
export const UNDER: ReadonlySet<DialOf> = new Set([
  'forms',
  'tabs',
  'widths',
  'panels',
  'fields',
  'designs',
  'colours',
  'fonts',
]);

/** A share as someone writes it, in per cent: nothing where it is none. */
export function shareRead(written: string): number | null {
  const found = /^([-−])?\s*(\d+(?:[.,]\d*)?|[.,]\d+)\s*%?$/.exec(written.trim());
  if (!found) return null;
  const share = Number(found[2].replace(',', '.')) / 100;
  return Math.round((found[1] ? -share : share) * 1e6) / 1e6;
}

/** What can be put into the words of an entry of a contents. */
export function entryFields(): FieldOf[] {
  const field = (said: string, name: string): FieldOf => ({ said: `{${said}}`, name: t(name) });
  return [
    field('number', 'adjust-field-number'),
    field('name', 'adjust-field-name'),
    field('page', 'adjust-field-page'),
    tabField(),
  ];
}
