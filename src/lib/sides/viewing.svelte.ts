import type { FileKind } from '$lib/api/files';
import type { Project } from '$lib/project/model/project.svelte';

/** A side of the view, as the list of projects is told of it. */
export interface ShownSide {
  /** The project's id. */
  id: string;
  /** The project itself, once it is open: the list shows its tree from it. */
  project: Project | null;
  /** The element in view in that side. */
  at: string;
  /** Whether the side has the focus. */
  focused: boolean;
}

/** A collection that a side shows, or all the references where it is none. */
export interface CollectionShown {
  collection: string | null;
  focused: boolean;
}

/** A folder or a type of files that a side shows, or all the files where it is neither. */
export interface FolderShown {
  folder: string | null;
  type: FileKind | null;
  focused: boolean;
}

/**
 * What the list of projects, which stands outside the view, is told of
 * what is shown: the projects of the sides, each once, with the element in
 * view there; how an element of one is entered; how another project, or
 * an element of it, is opened beside, in the other side; how the sides
 * that show a project are closed; and how the window of a project's
 * sharing is opened. Nothing while no project is open; a sharing asked
 * for then is `shareWanted`, which the view opens once it is there.
 */
class Viewing {
  /** Whether the window has sides, beside which something can be opened, and the dialogs of a project over them: not on the start screen. */
  there = $state(false);
  sides = $state.raw<ShownSide[]>([]);
  /** The same for the other two lists of the pane. */
  collections = $state.raw<CollectionShown[]>([]);
  folders = $state.raw<FolderShown[]>([]);
  /** The surfaces that the sides show, which are marked in the list of projects. */
  surfaces = $state.raw<{ id: string; focused: boolean }[]>([]);
  enter: ((project: string, id: string) => void) | null = null;
  beside: ((projectId: string, at?: string) => void) | null = null;
  close: ((projectId: string) => void) | null = null;
  share: ((projectId: string) => void) | null = null;
  shareWanted: string | null = null;
}

export const viewing = new Viewing();
