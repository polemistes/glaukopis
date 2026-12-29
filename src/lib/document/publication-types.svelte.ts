/** The document types that are made for one journal, one publisher or one style guide. */

import type { TemplateGroup } from '$lib/api/templates';

/** Whom a document is written for: the groups of these types, in the order they are listed. */
export const PUBLICATION_GROUPS: readonly TemplateGroup[] = ['journal', 'publisher', 'style-guide'];
