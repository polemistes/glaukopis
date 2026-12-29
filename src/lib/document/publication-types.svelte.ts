/** The document types that are made for one journal, one publisher or one style guide, and whether they are offered. */

import type { TemplateGroup } from '$lib/api/templates';
import { testHook } from '$lib/shell/testing';

/** Whom a document is written for: the groups of these types, in the order they are listed. */
export const PUBLICATION_GROUPS: readonly TemplateGroup[] = ['journal', 'publisher', 'style-guide'];

/**
 * Whether these types are offered where a document type is chosen. They are not, for now, on the owner's word of
 * 2026-12-29: they are left aside until they can be worked on by themselves. Nothing of them is removed, and a
 * document that has one keeps it. Set this to true, and bring back what the guide said of them, to offer them again.
 */
export const publicationTypes = $state({ offered: false });

/** Whether a type is offered where one is chosen. */
export const isOffered = ({ group }: { group: TemplateGroup }): boolean =>
  publicationTypes.offered || !PUBLICATION_GROUPS.includes(group);

// The e2e scripts of what these types do turn it on for themselves.
testHook('__glaukopisPublicationTypes', publicationTypes);
