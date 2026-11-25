/**
 * What the ways of catching in the list of snippets bring in (stage 5 of
 * `docs/plans/snippets-and-stacks.md`, *Catching on the phone*): pictures
 * chosen, a photograph of the system's camera, and the photographs of the
 * camera screen, made image snippets where a new snippet goes (the box in
 * view, else the box that receives), several at once one stack, with
 * nothing asked; only what could not be taken is said. One catching at a
 * time: the ways that bring pictures are not there to be pressed meanwhile,
 * and the list shows that something is being taken in.
 */

import type { NotebookFile } from '$lib/api/notebook';
import { t } from '$lib/i18n';
import type { Notebook } from '$lib/notebook/model/notebook.svelte';
import { describeError, notifyError } from '$lib/ui/toast.svelte';
import { makeImages, takePictures, takeSent, type Sent } from './taking';

class Catching {
  /** Whether pictures are being taken in. */
  taking = $state(false);
}

export const catching = new Catching();

/** What could not be taken, said once, a line each. */
function sayProblems(problems: string[]) {
  if (problems.length) notifyError(t('notebook-files-not-taken'), problems.slice(0, 4).join('\n'));
}

/**
 * Files chosen in the system's picker, or a photograph of the system's
 * camera, taken in and made image snippets in `box`. After a photograph that
 * was taken in, the Android part is told, so that the file the camera left
 * is removed. Gives how many snippets were made.
 */
export async function catchFiles(
  notebook: Notebook,
  files: readonly File[],
  way: 'camera' | 'file',
  box: string,
): Promise<number> {
  if (catching.taking || !files.length) return 0;
  catching.taking = true;
  try {
    const added = await takePictures(notebook, files, way, null, box);
    sayProblems(added.problems);
    if (way === 'camera' && added.count) window.glaukopisAndroid?.photographed?.();
    return added.count;
  } catch (error) {
    notifyError(t('notebook-files-not-taken'), error);
    return 0;
  } finally {
    catching.taking = false;
  }
}

/**
 * The photographs the camera screen sent as they were taken, taken in and
 * made image snippets in `box` in the order they were taken: one an image
 * snippet, several one stack. `sending` is what is still on its way, waited
 * for first. Gives how many snippets were made.
 */
export async function catchSent(
  notebook: Notebook,
  sending: Promise<unknown>,
  sent: readonly Sent[],
  box: string,
): Promise<number> {
  catching.taking = true;
  try {
    await sending.catch(() => {});
    const problems: string[] = [];
    const taken: NotebookFile[] = [];
    for (const one of sent) {
      try {
        taken.push(await takeSent(one));
      } catch (error) {
        problems.push(describeError(error) ?? one.name);
      }
    }
    const made = makeImages(notebook, taken, 'camera', null, box);
    sayProblems(problems);
    return made?.snippets.length ?? 0;
  } finally {
    catching.taking = false;
  }
}
