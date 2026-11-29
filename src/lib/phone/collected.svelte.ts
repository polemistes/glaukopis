/**
 * What was collected on the phone, as the page last read it (stage 6 of
 * `docs/plans/a-general-writing-program.md`): read when the list is shown,
 * after anything is collected or deleted, and every few seconds while the
 * list is in view, so that what was sent says so. One reading at a time.
 */

import { collectedList, type CollectedThing } from '$lib/api/collected';

class Collected {
  /** The things, the newest first. */
  things = $state.raw<CollectedThing[]>([]);
  /** Whether it has been read once: before that, the list says nothing. */
  readOnce = $state(false);
  #reading: Promise<void> | null = null;

  /** Reads the list again; where a reading goes on, waits for it and reads after. */
  async read(): Promise<void> {
    const before = this.#reading;
    const now = (async () => {
      await before?.catch(() => {});
      try {
        this.things = await collectedList();
      } catch (error) {
        console.warn('what was collected could not be read', error);
      } finally {
        this.readOnce = true;
      }
    })();
    this.#reading = now;
    return now;
  }
}

export const collected = new Collected();
