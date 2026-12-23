/**
 * The windows follow each other: what one window writes, the
 * others read again. The core says which area changed, at every write of
 * its file; each is read again here a moment after the last of a run of
 * writes, since bringing something in writes many times. The window that
 * wrote reads it again too, which it does after its own writes anyway.
 *
 * What every window holds is read again by what the window hands in as it
 * begins to follow (`opened/read-again.ts`), since that lies over this. What a
 * pane holds of its own (the languages imported, the own words of spelling)
 * is read again by the pane, when `changes.counts` says so.
 */

import { onChanged, type Area } from '$lib/api/changes';

/** How long a run of writes to one area is waited out before it is read again. */
export const SETTLE_MS = 100;

/** Reads again what a window holds of an area. */
type ReadAgain = (area: Area) => Promise<unknown>;

class Changes {
  /** What reads an area again in this window: see `followChanges`. */
  read: ReadAgain = async () => {};
  /** How many times each area was read again: a pane that holds something of its own reads it again when its count moves. */
  counts = $state<Record<Area, number>>({
    projects: 0,
    surfaces: 0,
    library: 0,
    files: 0,
    settings: 0,
    languages: 0,
    words: 0,
    types: 0,
  });
  #timers = new Map<Area, ReturnType<typeof setTimeout>>();

  /** A change to an area was told: it is read again once the writes have settled. */
  heard(area: Area) {
    clearTimeout(this.#timers.get(area));
    this.#timers.set(
      area,
      setTimeout(() => {
        this.#timers.delete(area);
        void this.read(area).catch((error) => console.warn(`${area} not read again`, error));
        this.counts[area]++;
      }, SETTLE_MS),
    );
  }
}

export const changes = new Changes();

/** Listens, for this window, for what changes on disk, and reads it again by `read`. Gives what ends the listening. */
export function followChanges(read: ReadAgain): Promise<() => void> {
  changes.read = read;
  return onChanged((area) => changes.heard(area));
}
