/**
 * The order the rows of Snippets stand in under a folder in the list at the
 * left (`snippets-rows.ts`): the stacks by their names as the language of
 * the interface sorts them, numbers by their worth, and the snippets as
 * Snippets' own list sorts them. What a folder holds is laid out on the
 * surface in this order too. It depends on the language and on how the list
 * is sorted: read where that is followed.
 */

import { languages } from '$lib/i18n';
import { sortOrder } from '$lib/notebook/list-rows';
import { stackName } from '$lib/notebook/page.svelte';
import { pageView } from '$lib/notebook/page-view.svelte';
import type { RowsOrder } from './snippets-rows';

export function rowsOrder(): RowsOrder {
  const collator = new Intl.Collator(languages.current, { numeric: true });
  return {
    name: stackName,
    compare: (a, b) => collator.compare(a, b),
    snippets: sortOrder({ by: pageView.sortBy, descending: pageView.descending }),
  };
}
