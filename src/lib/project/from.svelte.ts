/**
 * Where an element came from, shown from its menu (record 0142): its
 * sources and what is known of it, as *From* and *About* are shown for a
 * snippet. Asked for here; the host in App shows it. Never printed.
 */

import type { Project } from './model/project.svelte';

class ElementFrom {
  /** The element whose window is open, and its project; none while none is. */
  current = $state.raw<{ project: Project; id: string } | null>(null);

  show(project: Project, id: string) {
    this.current = { project, id };
  }

  close() {
    this.current = null;
  }
}

export const elementFrom = new ElementFrom();

/** Whether an element has anything to say of where it came from. */
export function saysWhence(project: Project, id: string): boolean {
  const n = project.node(id);
  return !!n && (n.sources.length > 0 || Object.keys(n.about).length > 0);
}
