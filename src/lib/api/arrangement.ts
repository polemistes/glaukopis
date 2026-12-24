/**
 * What the window keeps of its sides, with the settings: which there are, what each shows, and what the
 * pane beside them does.
 */

/** A place in a file: a page, counted from one, and how far down it, from 0 at its top to 1 at its foot. */
export interface Place {
  page: number;
  at: number;
}

/** A tab: a file of the library, by its hash, the place in it, and how large its pages are shown. */
export interface SourceTab {
  id: string;
  file: string;
  place: Place;
  /** A factor of the size on paper; none for the width of the side. */
  zoom: number | null;
}

export interface Sources {
  tabs: SourceTab[];
  /** The tab shown; none only where there are no tabs. */
  active: string | null;
}

export type MapMode = 'diagram' | 'text' | 'pages' | 'timeline';

/** A side of the window that shows a project, as the window keeps it. */
export interface MapSide {
  kind: 'map';
  /** Lasts while the side is shown: the panes and the bars name the side by it. */
  key: string;
  project: string;
  /** The element in view; none until the project says where it was left. */
  at: string | null;
  mode: MapMode;
  /** Whether the outline stands beside the text of this side. */
  outline: boolean;
  /**
   * Whether the view is to be that the project was left in, where no
   * element is named: none was asked for. Not kept.
   */
  fresh?: boolean;
  /**
   * Whether the project has just come into this side, opened from the list,
   * a link or the start screen: it brings what stood beside it when it was
   * left, where the other side is free. Not kept.
   */
  arriving?: boolean;
  /**
   * Whether the other side was of the project this one took the place of,
   * its tabs or its second view: it went with that project, so that it is
   * this one's to fill, or to close where this one was left with nothing
   * beside it. Not kept.
   */
  freed?: boolean;
}

/**
 * A side of the window that shows files of the library in tabs:
 * the sources of a project, the one beside it or the one the window
 * was last in; or, where there is no project at all, tabs of its own.
 */
export interface FileSide {
  kind: 'file';
  key: string;
  /** The project whose sources it shows; none where there was none to show. */
  project: string | null;
  /** Its own tabs, where it has no project. */
  own: Sources | null;
}

/** A side of the window: a project at an element, or a file. */
export type SideSpec = MapSide | FileSide;

/** What the document pane shows. */
export type DocumentTab =
  'references' | 'images' | 'comments' | 'found' | 'history' | 'changes' | 'chat';

/** What the window keeps of its sides and its panes, with the settings. */
export interface Arrangement {
  sides: SideSpec[];
  focused: number;
  mirrored: boolean;
  /** The part of the width the first of two sides has. */
  split: number;
  /** The project the window was last in: a file shown with no project open shows its sources. */
  lastProject: string | null;
  /** Whether the document pane is open, and what it shows. */
  document: boolean;
  tab: DocumentTab;
  /** Whether the marks of whitespace are shown. */
  marks: boolean;
  /** The width of the document pane, in pixels; nought for what is given. */
  documentWidth: number;
  /** Whether the panel beside the pages is open, and its width in the same way. */
  pagesPanel: boolean;
  pagesPanelWidth: number;
}
