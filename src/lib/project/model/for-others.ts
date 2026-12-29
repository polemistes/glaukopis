/**
 * What another program is told that a paragraph is, where something is copied for it or written in a mind map: the few things
 * that HTML has a word for and a kind does not say of itself. It goes by the ids that these kinds have in the document types
 * that come with the program, as the files of other kinds do (`crates/core/src/export/`), and lies apart, since nothing in a
 * document, where one writes or on the pages is as it is for their sake.
 */

import { wayOf, type BasedKind } from './families';

/** The kinds of a quotation and of what stands with one, of which the first alone is one to another program. */
const QUOTATION = 'quote';
const WITH_A_QUOTATION: readonly string[] = [QUOTATION, 'epigraph', 'attribution'];

/** Whether paragraphs of a kind are a quotation to another program: by the nearest on its way that is one, or stands with one. */
export const isQuotation = (kind: string, own: readonly BasedKind[] = []): boolean =>
  wayOf(kind, own).find((id) => WITH_A_QUOTATION.includes(id)) === QUOTATION;
