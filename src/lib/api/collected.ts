/**
 * What the app that collects collected (stage 6 of
 * `docs/plans/a-general-writing-program.md`): the things of the inbox on
 * the phone, until they are sent to the writer's computers and, where the
 * writer keeps them, after. Mirrors `src-tauri/src/commands/collected.rs`.
 */

import { call } from './backend';
import type { InboxKind } from './notebook';

/** A thing collected, as the page lists it. */
export interface CollectedThing {
  id: string;
  kind: InboxKind;
  /** The subject it came with, where it came with one. */
  title: string;
  /** Its words, at most the first thousand signs. */
  text: string;
  /** When it was collected, where it says: an ISO date-time. */
  when: string;
  /** Its pictures, by their places in its folder, for `collectedSmall`. */
  pictures: string[];
  /** The names of its files that are no pictures. */
  files: string[];
  /** Whether it is on its way to the writer's computers. */
  sent: boolean;
}

/** What was collected, the newest first. */
export const collectedList = () => call<CollectedThing[]>('collected_list');

/** Deletes a thing collected; one on its way is taken back where it can be. */
export const collectedDelete = (id: string) => call<void>('collected_delete', { id });

/** A picture of a thing collected, small. */
export const collectedSmall = async (id: string, place: string): Promise<Uint8Array> =>
  new Uint8Array(await call<ArrayBuffer>('collected_small', { id, place }));

/**
 * Takes files the page sent in pieces (`notebookTakePiece`) into one thing:
 * photographs of the app's camera, or pictures and files chosen. Gives its id.
 */
export const collectedTake = (files: { ticket: string; name: string }[], camera: boolean) =>
  call<string>('collected_take', { files, camera });
