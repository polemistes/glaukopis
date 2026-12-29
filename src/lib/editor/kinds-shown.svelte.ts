/**
 * How the kinds that the document types bring stand on screen in the texts that are in no document, as a note and what is told of
 * something found: each of these texts can be of any of them (`document/kinds-of-types.ts`). In a document the kinds are those
 * that it has, and `frame/ProjectView.svelte` sets them.
 */

import { kindsOfAllTypes } from '$lib/document/kinds-of-types';
import { kindsCss, showSheet, TEXTS_ELSEWHERE } from './base/kinds';

/** Keeps the style sheet of them, for as long as the window is there. */
export function showKindsOfTypes() {
  $effect.root(() => {
    $effect(() => {
      const kinds = kindsOfAllTypes();
      showSheet('kinds-of-types', kindsCss(kinds, kinds, TEXTS_ELSEWHERE));
    });
  });
}
