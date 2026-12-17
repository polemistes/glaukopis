/** What the rows of everything about one thing need that is no markup (`Row.svelte`). */

import type { AllTold } from '$lib/api/pages';
import { t } from '$lib/i18n';
import type { DialOf, Taken } from '../adjusting';
import { tabField, type FieldOf } from '../fields/fields-text';
import type { About } from '../told';
import { divisionsOf } from './groups';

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

/** What can be put into words that have fields: those of an entry of a contents, or of what a page says of itself. */
export function fieldsOf(id: string, taken: Taken, about: About): FieldOf[] {
  const field = (said: string, name: string, args?: Record<string, string>): FieldOf => ({
    said: `{${said}}`,
    name: t(`adjust-field-${name}`, args),
  });
  if (id === 'entry')
    return [field('number', 'number'), field('name', 'name'), field('page', 'page'), tabField()];
  const divisions = divisionsOf(about, taken.whole as AllTold | null | undefined);
  const each = divisions.length
    ? divisions.flatMap(({ value, label }) => [
        field(`name-${value}`, 'name-of', { name: label }),
        field(`number-${value}`, 'number-of', { name: label }),
      ])
    : [field('name-1', 'name'), field('number-1', 'number')];
  return [
    field('page', 'page'),
    field('pages', 'pages'),
    field('title', 'title'),
    field('author', 'author'),
    field('affiliation', 'affiliation'),
    field('email', 'email'),
    field('date', 'date'),
    field('place', 'place'),
    ...each,
  ];
}
