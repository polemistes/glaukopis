/**
 * The kinds of paragraph and of words of the writer's own, as the interface
 * asks for them: a kind to be made or changed, in the dialog the view of
 * the project shows (`PassageKindDialog.svelte`).
 */

import type { KindFamily } from '$lib/api/documents';

class OwnKindsUi {
  /** Whether the window has the dialog: that of the pages alone has not. */
  has = $state(false);
  /**
   * A kind being made (`id` null) or changed, of a family; `apply`: what is
   * done with the id of a kind that is made, as putting it on the selection.
   */
  editing = $state<{ id: string | null; family: KindFamily; apply?: (id: string) => void } | null>(
    null,
  );
}

export const ownKindsUi = new OwnKindsUi();

/** Asks for a kind of paragraph or of words to be made; `apply` is called with its id when it is. */
export function newPassageKind(family: KindFamily, apply?: (id: string) => void) {
  ownKindsUi.editing = { id: null, family, apply };
}

/** Asks for a kind of the writer's own to be changed. */
export function editPassageKind(id: string, family: KindFamily) {
  ownKindsUi.editing = { id, family };
}
