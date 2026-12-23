/**
 * The changes of the surfaces made in the list at the left: one made, one
 * renamed, one deleted. Each is made, said in a message, and remembered
 * with its way back, as the changes of folders and projects are
 * (`projects/changes/changes.ts`, `projects/changes/undo.svelte.ts`), so that it is undone from the
 * message or by the keys of the list. One that asks for a name throws where
 * it fails, so that whoever asked can say why.
 */

import { surfaceTrash, type SurfaceInfo } from '$lib/api/surfaces';
import { homeUndo } from '$lib/projects/changes/undo.svelte';
import { t } from '$lib/i18n';
import { router } from '$lib/state/router.svelte';
import { confirm } from '$lib/ui/confirm.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { tick } from 'svelte';
import { surfaces } from '$lib/projects/surfaces.svelte';
import { closeSurface, nameSurface } from './open.svelte';

/**
 * Puts a surface in the trash. Where it is shown, the view is left first,
 * for the start screen; it goes to the trash once it is closed and what was
 * written in it is on disk.
 */
async function trash(id: string) {
  const route = router.route;
  if (route.view === 'surface' && route.surface === id) {
    router.replace({ view: 'home' });
    // The view that held it lets it go before it is closed under it.
    await tick();
  }
  await closeSurface(id);
  await surfaces.remove(id);
}

/** Brings a surface back from the trash, the last it went there: what undoes its deletion, and does its making again. */
async function bringBack(id: string) {
  const entry = (await surfaceTrash()).find((x) => x.info.id === id);
  if (!entry) throw new Error(t('surfaces-not-in-trash'));
  await surfaces.restore(entry.entry);
}

/** Makes a surface. */
export async function makeSurface(name: string): Promise<SurfaceInfo> {
  const made = await surfaces.create(name);
  homeUndo.remember({
    message: t('home-project-made', { name: made.name }),
    undo: () => trash(made.id),
    redo: () => bringBack(made.id),
  });
  return made;
}

/** Renames a surface: its row in the list, and its top element. */
export async function renameSurface(surface: SurfaceInfo, name: string) {
  const old = surface.name;
  const clean = name.replace(/\s+/g, ' ').trim();
  if (!clean || clean === old) return;
  await nameSurface(surface.id, clean);
  homeUndo.remember({
    message: t('home-renamed', { old, name: clean }),
    undo: () => nameSurface(surface.id, old),
    redo: () => nameSurface(surface.id, clean),
  });
}

/** Moves a surface to the trash, when that is confirmed; it can be undone. Whether it was deleted. */
export async function deleteSurface(surface: SurfaceInfo): Promise<boolean> {
  const ok = await confirm({
    title: t('home-delete-title', { name: surface.name }),
    message: t('surfaces-delete-message'),
    confirm: t('surfaces-delete-confirm'),
    danger: true,
  });
  if (!ok) return false;
  try {
    await trash(surface.id);
  } catch (error) {
    notifyError(t('surfaces-delete-failed'), error);
    return false;
  }
  homeUndo.remember({
    message: t('home-deleted', { name: surface.name }),
    undo: () => bringBack(surface.id),
    redo: () => trash(surface.id),
  });
  return true;
}
