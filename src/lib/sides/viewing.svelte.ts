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
  /** The element marked as the document of the project, or none. */
  document?: string | null;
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
  sides = $state.raw<ShownSide[]>([]);
  enter: ((project: string, id: string) => void) | null = null;
  beside: ((projectId: string, at?: string) => void) | null = null;
  close: ((projectId: string) => void) | null = null;
  share: ((projectId: string) => void) | null = null;
  shareWanted: string | null = null;
}

export const viewing = new Viewing();
