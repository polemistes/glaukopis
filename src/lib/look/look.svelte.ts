/**
 * The look of a document (ADR 0042, in the order of 2026-10-19), as it is
 * asked for from anywhere in the window: from the foot of the kind menu,
 * from a line of the pages, from the palette and by its key. The window
 * opens it as the Look column of the typesetting pane, on the document the
 * pane shows, and opens the pane for the active side where it is closed.
 */

/** The parts of the panel, in the order of the page from the outside in, as its chips name them. */
export type LookSection =
  | 'page'
  | 'type'
  | 'paragraphs'
  | 'headings'
  | 'numbers'
  | 'notes'
  | 'figures'
  | 'contents'
  | 'document-type';

export const LOOK_SECTIONS: readonly LookSection[] = [
  'page',
  'type',
  'paragraphs',
  'headings',
  'numbers',
  'notes',
  'figures',
  'contents',
  'document-type',
];

export interface LookRequest {
  /** The part to bring into view; where nothing is said, the panel stays where it was. */
  section?: LookSection;
  /** The kind whose look is opened and brought into view, under Paragraphs. */
  kind?: string;
  /** The level of heading whose rows are opened, under Headings. */
  level?: number;
  /** A heading within a part to bring into view: `quotations`, `kinds`, `citations`, `bibliography`. */
  at?: string;
  /** A kind of part whose look is opened and brought into view, under Parts: `title-page`. */
  part?: string;
  /** The element a chip was pressed in, whose look the changes may be set on alone (ADR 0059). */
  element?: string;
  /**
   * The element whose part is asked for, from the text or its menu: the
   * changes hold for all that is typeset, since much of what a part is, such
   * as a page of its own, is the document's, and this element is offered
   * among those they may hold for alone.
   */
  of?: string;
  /** What a chip pressed on the pages names (`spots.ts`): it stands at the top of Look, with its rows. */
  what?: string;
}

class LookUi {
  /** Rises each time the panel is asked for: the view of the project opens it. */
  asked = $state(0);
  /** What it was last asked for. */
  request = $state.raw<LookRequest>({});
  /**
   * The document type of the writer's own being edited, by its id; nothing
   * while none is. While it is the type of the document Look is on, every
   * change written in Look goes into the type at once.
   */
  editing = $state<string | null>(null);

  open(request: LookRequest = {}) {
    this.request = request;
    this.asked++;
  }
}

export const lookUi = new LookUi();
