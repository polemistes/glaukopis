/**
 * For the tests: the surfaces as a disk in memory, in the place of the
 * calls to the core (`$lib/api/surfaces`). A test mocks the calls with
 * `calls(disk)`, and reads from the disk what was written.
 */

import type { SurfaceInfo, TrashedSurface } from '$lib/api/surfaces';

interface Stored {
  name: string;
  state: Uint8Array | null;
  updates: Uint8Array[];
}

export class SurfacesDisk {
  /** The surfaces there are, by id, and those in the trash, by their entry there. */
  stored = new Map<string, Stored>();
  trash = new Map<string, { id: string; surface: Stored }>();
  /** How many times a surface was read, and the names its whole was saved with. */
  loads = 0;
  saved: { id: string; name: string | null }[] = [];
  /** Whether nothing more can be written on it. */
  full = false;
  /** What the window listens with for the changes of others, once it does. */
  heard: ((id: string, update: Uint8Array) => void) | null = null;
  #made = 0;

  clear() {
    this.stored.clear();
    this.trash.clear();
    this.loads = 0;
    this.saved = [];
    this.full = false;
    this.#made = 0;
  }

  info(id: string): SurfaceInfo {
    const surface = this.stored.get(id);
    if (!surface) throw { kind: 'not-found', message: 'not found: the surface' };
    return { id, name: surface.name, created: '', modified: '' };
  }

  /** A surface put on the disk as another computer would have left it: named, and never opened. */
  put(id: string, name: string) {
    this.stored.set(id, { name, state: null, updates: [] });
  }

  create(name: string): SurfaceInfo {
    const id = `s${++this.#made}`;
    this.put(id, name);
    return this.info(id);
  }
}

/** The calls of `$lib/api/surfaces`, answered from a disk in memory. */
export function calls(disk: SurfacesDisk) {
  return {
    surfaceList: async () => [...disk.stored.keys()].map((id) => disk.info(id)),
    surfaceCreate: async (name: string) => disk.create(name),
    surfaceRename: async (id: string, name: string) => {
      disk.info(id);
      disk.stored.get(id)!.name = name;
      return disk.info(id);
    },
    surfaceDelete: async (id: string) => {
      disk.info(id);
      disk.trash.set(`2026010${disk.trash.size + 1}T000000Z_${id}`, {
        id,
        surface: disk.stored.get(id)!,
      });
      disk.stored.delete(id);
    },
    surfaceTrash: async (): Promise<TrashedSurface[]> =>
      [...disk.trash].map(([entry, gone]) => ({
        entry,
        info: { id: gone.id, name: gone.surface.name, created: '', modified: '' },
      })),
    surfaceRestore: async (entry: string) => {
      const gone = disk.trash.get(entry);
      if (!gone) throw { kind: 'not-found', message: 'not found: the surface in the trash' };
      disk.trash.delete(entry);
      disk.stored.set(gone.id, gone.surface);
      return disk.info(gone.id);
    },
    surfacePurge: async (entry: string) => {
      disk.trash.delete(entry);
    },
    surfaceLoad: async (id: string) => {
      const info = disk.info(id);
      disk.loads++;
      const surface = disk.stored.get(id)!;
      return { info, state: surface.state, updates: [...surface.updates] };
    },
    surfaceAppend: async (id: string, update: Uint8Array) => {
      disk.info(id);
      if (disk.full) throw new Error('disk full');
      disk.stored.get(id)!.updates.push(update);
    },
    surfaceSaveState: async (id: string, state: Uint8Array, name: string | null) => {
      disk.info(id);
      const surface = disk.stored.get(id)!;
      surface.state = state;
      surface.updates = [];
      if (name?.trim()) surface.name = name;
      disk.saved.push({ id, name });
      return disk.info(id);
    },
    onSurfaceUpdate: async (heard: (id: string, update: Uint8Array) => void) => {
      disk.heard = heard;
      return () => {};
    },
  };
}

/** The one disk of a test file: what mocks the calls and what the test reads are the same. */
export const theDisk = new SurfacesDisk();
