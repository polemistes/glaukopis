/** What the rows of everything about one thing need that is no markup (`Row.svelte`). */

import { t } from '$lib/i18n';
import type { AllTold } from '$lib/api/pages';
import type { Captioned } from '$lib/project/model/captions';
import type { Choice, DialOf, Taken } from '../adjusting';
import { tabField, type FieldOf } from '../fields/fields-text';
import type { About } from '../told';
import { divisionsOf } from './groups';
import { SETTINGS } from './settings';

/** The fields that stand under their name, with all the room there is. */
export const UNDER: ReadonlySet<DialOf> = new Set([
  'forms',
  'tabs',
  'widths',
  'panels',
  'fields',
  'begins',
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

/** What can be put into words that have fields: those of an entry of a contents, of the line of a text that goes on on another page, or what captions begin with. */
export function fieldsOf(id: string, taken: Taken, about: About): FieldOf[] {
  if (id === 'entry')
    return [field('number', 'number'), field('name', 'name'), field('page', 'page'), tabField()];
  if (id === 'continuedOnSays' || id === 'continuedFromSays')
    return [
      field('next', 'next'),
      field('previous', 'previous'),
      field('page', 'page'),
      field('title', 'title'),
    ];
  return beginsFields(divisionsOf(about, taken.whole as AllTold | null | undefined));
}

/** What the captions are of that a setting says the beginning of, by the path of that: `captions/figure`. */
export const captionedBy = (id: string) => SETTINGS[id].names![0].split('/')[1] as Captioned;

const field = (said: string, name: string, args?: Record<string, string>): FieldOf => ({
  said: `{${said}}`,
  name: t(`adjust-field-${name}`, args),
});

/** What can be put into what a caption, or a paragraph of a kind, begins with, in a document of some levels. */
export function beginsFields(divisions: readonly Choice[]): FieldOf[] {
  const each = divisions.length
    ? divisions.flatMap(({ value, label }) => [
        field(`name-${value}`, 'name-of', { name: label }),
        field(`number-${value}`, 'number-of', { name: label }),
      ])
    : [field('name-1', 'name'), field('number-1', 'number')];
  return [field('count', 'count'), ...each, field('title', 'title'), field('author', 'author')];
}
