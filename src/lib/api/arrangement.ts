/**
 * What the window keeps of its sides, with the settings: which there are, what each shows, and what the
 * pane beside them does.
 */

import type { FileKind } from './files';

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
  /**
   * The references or the files that stood alone in the window when the project
   * came in their place: they come back beside it, as they are, where it was
   * left with their kind beside it. Not kept.
   */
  took?: ListSide;
}

/**
 * A side of the window that shows files of the library in tabs:
 * the sources of a project, the one beside it or the one the window
 * was last in; or, where there is no project at all, tabs of its own.
 */
export interface TabsSide {
  kind: 'tabs';
  key: string;
  /** The project whose sources it shows; none where there was none to show. */
  project: string | null;
  /** Its own tabs, where it has no project. */
  own: Sources | null;
}

/** A side of the window that shows the references. */
export interface ReferencesSide {
  kind: 'references';
  key: string;
  project: null;
  shown: ReferencesShown;
}

/** And one that shows the files. */
export interface FilesSide {
  kind: 'files';
  key: string;
  project: null;
  shown: FilesShown;
}

/** A side that shows a list, beside which one works. */
export type ListSide = ReferencesSide | FilesSide;

/** A side of the window that shows a surface: one works in it, as in a project. */
export interface SurfaceSide {
  kind: 'surface';
  key: string;
  project: null;
  /** The surface, by its id. */
  surface: string;
}

/** What a side shows that one works in, and which gives way to no list and no tabs. */
export type WorkSide = MapSide | SurfaceSide;

/** A side of the window: a project at an element, a surface, files in tabs, or a list. */
export type SideSpec = WorkSide | TabsSide | ListSide;

/** What the references are sorted by. */
export type SortKey = 'authors' | 'year' | 'title' | 'added' | 'modified';

/** The filters of the references: what they are, who published them, and when. */
export interface Filters {
  /** The entry types that are let through; none means all. */
  kinds: string[];
  /** Words of the publisher; empty means any. */
  publisher: string;
  /** The first and the last year let through, either or both. */
  from: number | null;
  to: number | null;
}

/** All that a view of the references shows. */
export interface ReferencesShown {
  /** The collection in view; none for all the references. */
  collection: string | null;
  /** The references selected, in the order they were selected. */
  selection: string[];
  /** A reference that is to be selected and brought into view, once it is known. */
  wanted: string | null;
  /** A file of the reference selected, which is read. */
  reading: string | null;
  query: string;
  filters: Filters;
  sortKey: SortKey;
  descending: boolean;
  /** How far the list is scrolled, read and written by the list itself. */
  scroll: { top: number };
}

export type FileColumn = 'folder' | 'name' | 'size' | 'reference' | 'added' | 'kind';

/** A column of the list of files that is shown, and how wide it is, in pixels. */
export interface ColumnSetting {
  id: FileColumn;
  width: number;
}

/** How files are shown: for every folder, not one by one. */
export interface FilesLook {
  /** One line each, or their thumbnails. */
  mode: 'list' | 'grid';
  /** How large the thumbnails are. */
  size: 'small' | 'medium' | 'large';
  /** What the files are sorted by: a column. */
  sort: FileColumn;
  descending: boolean;
  /** Whether a folder shows the files of the folders under it as well. */
  below: boolean;
  /** The columns of the list, in their order, with their widths. */
  columns: ColumnSetting[];
}

/** All that a view of the files shows. */
export interface FilesShown extends FilesLook {
  /** The folder in view; none for all the files, or those of a type. */
  folder: string | null;
  /** The type of the files in view, where one is chosen. */
  type: FileKind | null;
  /** The files selected, by their hashes, in the order they were selected. */
  selection: string[];
  /** A file that is to be selected and brought into view, once the files are known. */
  wanted: string | null;
  /** Whether the file selected is read. */
  viewing: boolean;
  query: string;
  /** The filters: one type of file, those of no reference, and whether the search is through them all. */
  kind: FileKind | 'all';
  unassignedOnly: boolean;
  searchAll: boolean;
  /** How far the list is scrolled, read and written by the list itself. */
  scroll: { top: number };
}

/** What the document pane shows. */
export type DocumentTab =
  'references' | 'images' | 'comments' | 'found' | 'history' | 'changes' | 'chat';

/** What is kept of a side with a list: what it showed, but for what was searched for. */
export interface KeptList extends Omit<ListSide, 'shown'> {
  shown: Partial<ReferencesShown> | Partial<FilesShown>;
}

/** What the window keeps of its sides and its panes, with the settings. */
export interface Arrangement {
  sides: (WorkSide | TabsSide | KeptList)[];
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
