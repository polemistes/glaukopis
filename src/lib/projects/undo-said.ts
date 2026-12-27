/** What was done to a project, said in a message with a button that undoes it. */

import { t } from '$lib/i18n';
import type { Project } from '$lib/project/model/project.svelte';
import { toasts, type Toast } from '$lib/ui/toast.svelte';
import { lastStep } from './elsewhere';

/**
 * Says what was just done, the last step of undo, with *Undo*, which takes
 * back that and nothing else: once it is undone, or something else is done,
 * the message goes, since its button would undo the wrong thing.
 */
export function sayDone(project: Project, said: Omit<Toast, 'id' | 'action'>, ms?: number) {
  project.checkpoint();
  const step = lastStep(project);
  const still = () => !project.closed && lastStep(project) === step;
  const run = () => {
    if (still()) project.undo();
  };
  const id = toasts.show({ ...said, action: { label: t('common-undo'), run } }, ms);
  const look = () => {
    if (still()) return;
    project.undoManager.off('stack-item-added', look);
    project.undoManager.off('stack-item-popped', look);
    toasts.dismiss(id);
  };
  project.undoManager.on('stack-item-added', look);
  project.undoManager.on('stack-item-popped', look);
}
