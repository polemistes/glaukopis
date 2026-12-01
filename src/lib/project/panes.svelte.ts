/**
 * The panes of the window beside the sides (ADR 0064): the typesetting pane,
 * which shows the side whose button was pressed, with its Look column; and
 * the document pane, which shows the document of the active side. Their
 * state is the window's, kept with its arrangement, not a project's.
 */

import {
  paneParts,
  sides,
  type Arrangement,
  type DocumentTab,
  type PaneParts,
} from './sides.svelte';

export class Panes {
  /** The key of the side the typesetting pane shows; none while it is closed. */
  typesetting = $state<string | null>(null);
  /** Whether the Look column of the typesetting pane is open. */
  look = $state(false);
  /** Whether the document pane is open. */
  document = $state(false);
  /** What the document pane shows, and shows when it is opened again. */
  tab = $state<DocumentTab>('references');
  /** Whether the marks of whitespace are shown in the texts. */
  marks = $state(true);
  /** The widths of the panes, and of the Look column, in pixels; nought for what is given. */
  typesettingWidth = $state(0);
  documentWidth = $state(0);
  lookWidth = $state(0);
  /** How large the pages of the typesetting pane are shown: a factor of their size on paper, or none for the width of the pane. */
  zoom = $state<number | null>(null);

  /**
   * What a side's Typesetting button does: opens the pane for the side where
   * it is closed, turns it to the side where it shows another, closes it
   * where it shows this one.
   */
  /**
   * Whether the typesetting pane stands in a window of its own (record
   * 0172): it shows the side as it would here, and takes no room. Not kept:
   * a window begins with its pane in it.
   */
  apart = $state(false);
  /** Brings the window of the pane to the front, where it stands apart: given by the project view. */
  front: (() => void) | null = null;

  /** The typesetting pane for a side, or closed for it; where it stands apart, its window to the front, showing that side. */
  typesetFor(key: string) {
    if (this.apart) {
      this.typesetting = key;
      this.front?.();
      return;
    }
    this.typesetting = this.typesetting === key ? null : key;
  }

  closeTypesetting() {
    this.typesetting = null;
  }

  /** Opens the Look column, and the typesetting pane for the side where it is closed. */
  openLook(key: string) {
    this.typesetting ??= key;
    this.look = true;
    if (this.apart) this.front?.();
  }

  /**
   * What the Look button and its key do for a side: open the Look column
   * (and the typesetting pane for the side where it is closed), or close the
   * column where it is open on the pane that shows this side.
   */
  toggleLook(key: string) {
    if (this.look && this.typesetting === key) this.look = false;
    else this.openLook(key);
  }

  toggleDocument() {
    this.document = !this.document;
  }

  /** Opens the document pane at a tab; with `toggle`, closes it where it shows that tab already. */
  showTab(tab: DocumentTab, toggle = false) {
    if (toggle && this.document && this.tab === tab) {
      this.document = false;
      return;
    }
    this.tab = tab;
    this.document = true;
  }

  /** A side closed: the typesetting pane that showed it closes with it. */
  sideGone(key: string) {
    if (this.typesetting === key) this.typesetting = null;
  }

  /** The parts of the arrangement the panes hold. */
  parts(): PaneParts {
    return {
      typesetting: this.typesetting,
      look: this.look,
      document: this.document,
      tab: this.tab,
      marks: this.marks,
      typesettingWidth: this.typesettingWidth,
      documentWidth: this.documentWidth,
      lookWidth: this.lookWidth,
      zoom: this.zoom,
    };
  }

  /** Takes the panes as they were kept, the sides already laid out. */
  take(kept: Partial<Arrangement> | null | undefined) {
    const p = paneParts(kept, sides);
    this.typesetting = p.typesetting;
    this.look = p.look;
    this.document = p.document;
    this.tab = p.tab;
    this.marks = p.marks;
    this.typesettingWidth = p.typesettingWidth;
    this.documentWidth = p.documentWidth;
    this.lookWidth = p.lookWidth;
    this.zoom = p.zoom;
  }
}

export const panes = new Panes();
