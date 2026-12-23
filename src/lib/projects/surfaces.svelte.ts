/**
 * The surfaces there are, by name (the plan
 * `docs/plans/the-inbox-and-surfaces.md`, stage 2): things of their own,
 * made and named, which the list at the left shows above the documents.
 * What every window holds of them: read when the list first shows them, and
 * again when the core says they changed, by another window or a round of
 * the synchronization (`state/changes.svelte.ts`). A surface is no project,
 * and is in no list of projects.
 */

import {
  surfaceCreate,
  surfaceDelete,
  surfaceList,
  surfaceRename,
  surfaceRestore,
  type SurfaceInfo,
} from '$lib/api/surfaces';
import { languages, t } from '$lib/i18n';
import { notifyError } from '$lib/ui/toast.svelte';

/** The surfaces in the order the list shows them: by name, as the language of the interface sorts. */
export function byName(list: readonly SurfaceInfo[], language?: string): SurfaceInfo[] {
  const compare = new Intl.Collator(language, { numeric: true, sensitivity: 'base' }).compare;
  return [...list].sort((a, b) => compare(a.name, b.name) || a.id.localeCompare(b.id));
}

class SurfacesState {
  #list = $state.raw<SurfaceInfo[]>([]);
  loaded = $state(false);
  /** Counts the times a surface went into the trash or came out of it: what shows the trash reads it again. */
  trashed = $state(0);
  /** Counts the times a new surface was asked for from elsewhere, as by the menu at the head of the list: its rows name it in place. */
  newAsked = $state(0);
  /** Counts what this window changed of the list itself: a reading begun before a change does not know of it. */
  #changed = 0;

  /** The surfaces, by name. */
  readonly list = $derived(byName(this.#list, languages.current));

  /** The surface of that id, where there is one. */
  of(id: string): SurfaceInfo | undefined {
    return this.#list.find((s) => s.id === id);
  }

  /**
   * Reads the surfaces from the core. What was read while this window made,
   * renamed, deleted or brought back one is read anew: it may have been
   * read before that was on disk, and would take the surface just made out
   * of the list, or put the one just deleted back in it.
   */
  async load() {
    try {
      for (let tries = 0; tries < 4; tries++) {
        const before = this.#changed;
        const read = await surfaceList();
        if (before !== this.#changed && tries < 3) continue;
        this.#list = read;
        break;
      }
    } catch (error) {
      notifyError(t('surfaces-list-unreadable'), error);
    }
    this.loaded = true;
  }

  /** Reads them again, with the trash: they changed on disk. */
  async reload() {
    this.trashed++;
    await this.load();
  }

  /** Asks for a new surface to be named, where the rows of the surfaces are shown. */
  askNew() {
    this.newAsked++;
  }

  async create(name: string): Promise<SurfaceInfo> {
    const info = await surfaceCreate(name);
    this.put(info);
    return info;
  }

  /** Names a surface as the list shows it; its top element is named by whoever asks (`surfaces/open.svelte.ts`). */
  async rename(id: string, name: string): Promise<SurfaceInfo> {
    const info = await surfaceRename(id, name);
    this.put(info);
    return info;
  }

  /** Moves a surface to the trash. It is to be open nowhere by then. */
  async remove(id: string) {
    await surfaceDelete(id);
    this.#changed++;
    this.#list = this.#list.filter((s) => s.id !== id);
    this.trashed++;
  }

  /** Brings a surface back from the trash, by its entry there. */
  async restore(entry: string): Promise<SurfaceInfo> {
    const info = await surfaceRestore(entry);
    this.put(info);
    this.trashed++;
    return info;
  }

  /** What is said of a surface now, as a save of it answers: it takes the place of what was said before. */
  put(info: SurfaceInfo) {
    this.#changed++;
    this.#list = this.#list.some((s) => s.id === info.id)
      ? this.#list.map((s) => (s.id === info.id ? info : s))
      : [...this.#list, info];
  }
}

export const surfaces = new SurfacesState();
