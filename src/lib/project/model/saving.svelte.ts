/**
 * How a project is written to disk: every change to the log a moment after
 * it is made, in batches, and now and then the whole of it as one state,
 * which empties the log. What follows the changes, the history while it is
 * looked at, is told of each as it is made and of each batch as it is
 * written.
 */

import type { Kept } from './whence';
import * as Y from 'yjs';
import type { Project } from './project.svelte';

/**
 * Where what is saved is written. `S` is what is told of it when the whole
 * is saved: a project's summary, unless another is said (the notebook's).
 */
export interface Persistence<S = Summary> {
  /**
   * Writes a batch of changes to the log: whether they were made here or
   * came from another, and when, in milliseconds since 1970. `quiet` says
   * that the writer wrote nothing of it: what the program writes into a
   * project by itself, as who is who in its history.
   */
  append(update: Uint8Array, here: boolean, time: number, quiet?: boolean): Promise<void>;
  /** With `keep`, where the project's full history is on, the log is kept in it. */
  saveState(state: Uint8Array, summary: S, keep: boolean): Promise<void>;
  /**
   * Writes the readable copy of the project into its folder: its Org form,
   * the pictures it shows by their hash, and the works it cites. Where it
   * is given, it is written a little after the whole is saved.
   */
  readable?(project: Project): Promise<void>;
  /**
   * Keeps where things came from with the project on this computer, where it
   * does not follow the project to the others; none where
   * nothing is kept.
   */
  saveKept?(kept: Kept | null): Promise<void>;
}

/**
 * What follows the changes of the project as they are made: the history,
 * while it is looked at. Each change is told as it is made, and each batch
 * as it is written, with the number of changes in it.
 */
export interface Follower {
  change(update: Uint8Array, here: boolean): void;
  written(time: number, here: boolean, changes: number): void;
}

/** What is told of a project where the projects are listed, when it is saved. */
export interface Summary {
  name?: string;
  /** The first words of the project's text, for its card on the home page. */
  description?: string;
  /** The trees under the project, each with its elements counted: what the list of projects shows of it. */
  maps: { id: string; name: string; elements: number }[];
  words: number;
  references: number;
  /** The pictures the project uses, by the names the store keeps them by. */
  pictures: string[];
  /** The files of the fonts it carries, by their hashes; not there where it carries none. */
  fonts?: string[];
  /** The files of the profiles of printing presses it carries, by their hashes; not there where it carries none. */
  profiles?: string[];
  /** The references the project cites, by their ids. */
  cited: string[];
}

export type SaveStatus = 'saved' | 'unsaved' | 'saving' | 'error';

/** What the saving asks of the project it saves, or of whatever else is saved so. */
export interface Saved<S = Summary> {
  readonly doc: Y.Doc;
  summary(): S;
  /** Whether the full history is kept, and the log with it. */
  keepsHistory(): boolean;
  /** Before a batch is written: what was deleted here is written into the document. */
  beforeBatch(): void;
  /** Before the whole is written: the records of the history are put in order. */
  beforeState(): void;
  /** After the whole was written: the readable copy is kept up. */
  afterState?(): void;
}

const SNAPSHOT_AFTER_UPDATES = 150;
const SNAPSHOT_AFTER_BYTES = 200_000;
const APPEND_DELAY = 400;
const SNAPSHOT_IDLE = 90_000;

export class Saving<S = Summary> {
  status = $state<SaveStatus>('saved');
  saveError = $state<string | null>(null);

  readonly #persistence: Persistence<S> | null;
  readonly #project: Saved<S>;
  /** Changes not yet written, each with whether it was made here, and whether the writer wrote nothing of it. */
  #pending: { update: Uint8Array; here: boolean; quiet: boolean }[] = [];
  #followers = new Set<Follower>();
  #appendTimer: ReturnType<typeof setTimeout> | undefined;
  #idleTimer: ReturnType<typeof setTimeout> | undefined;
  #sinceSnapshot = { updates: 0, bytes: 0 };
  #writing: Promise<void> = Promise.resolve();

  constructor(persistence: Persistence<S> | null, project: Saved<S>) {
    this.#persistence = persistence;
    this.#project = project;
  }

  /** What was read from disk: the changes after the state count toward the next state. */
  loaded(updates: Uint8Array[]) {
    this.#sinceSnapshot = {
      updates: updates.length,
      bytes: updates.reduce((n, u) => n + u.length, 0),
    };
  }

  /** A change was made, here or by another: it is written a moment later, with those that follow it. */
  change(update: Uint8Array, here: boolean, quiet = false) {
    for (const f of this.#followers) f.change(update, here);
    this.#pending.push({ update, here, quiet });
    this.status = 'unsaved';
    clearTimeout(this.#appendTimer);
    this.#appendTimer = setTimeout(() => void this.flush(), APPEND_DELAY);
    clearTimeout(this.#idleTimer);
    this.#idleTimer = setTimeout(() => void this.snapshot(), SNAPSHOT_IDLE);
  }

  /**
   * Writes pending changes to the log: those made here and those that came
   * from others in batches of their own, in the order they came.
   */
  flush(): Promise<void> {
    clearTimeout(this.#appendTimer);
    this.#project.beforeBatch();
    if (!this.#pending.length || !this.#persistence) {
      if (!this.#persistence) this.#pending = [];
      return this.#writing;
    }
    const time = Date.now();
    const batches: { update: Uint8Array; here: boolean; quiet: boolean; changes: number }[] = [];
    let run: Uint8Array[] = [];
    // A batch is quiet where every change in it is: one word of the writer's among them makes it writing.
    let quiet = true;
    this.#pending.forEach(({ update, here, quiet: silent }, i) => {
      run.push(update);
      quiet &&= silent;
      const next = this.#pending[i + 1];
      if (next && next.here === here) return;
      batches.push({
        update: run.length === 1 ? run[0] : Y.mergeUpdates(run),
        here,
        quiet,
        changes: run.length,
      });
      run = [];
      quiet = true;
    });
    this.#pending = [];
    for (const b of batches) for (const f of this.#followers) f.written(time, b.here, b.changes);
    this.status = 'saving';
    for (const batch of batches) {
      this.#writing = this.#writing
        .then(() => this.#persistence!.append(batch.update, batch.here, time, batch.quiet))
        .then(() => {
          this.#sinceSnapshot.updates++;
          this.#sinceSnapshot.bytes += batch.update.length;
          this.saveError = null;
          if (!this.#pending.length) this.status = 'saved';
          if (
            this.#sinceSnapshot.updates >= SNAPSHOT_AFTER_UPDATES ||
            this.#sinceSnapshot.bytes >= SNAPSHOT_AFTER_BYTES
          ) {
            void this.snapshot();
          }
        })
        .catch((error) => {
          // Keep what could not be written, to try again with the next change.
          this.#pending.unshift({ update: batch.update, here: batch.here, quiet: batch.quiet });
          this.status = 'error';
          this.saveError = error?.message ?? String(error);
          console.error('the project could not be saved', error);
        });
    }
    return this.#writing;
  }

  /** Whether changes are waiting to be written, are being written, or could not be: kept to be tried again. */
  get unwritten(): boolean {
    return this.#pending.length > 0 || this.status === 'saving';
  }

  /** Writes to the log all that is not written, with what comes meanwhile; throws where it cannot be written. */
  async written(): Promise<void> {
    while (this.unwritten) {
      await this.flush();
      if (this.unwritten && this.saveError) throw new Error(this.saveError);
    }
  }

  /** Follows the changes as they are made, until the function returned is called. */
  follow(follower: Follower): () => void {
    // What is made and not yet written is told first, so that the follower
    // knows every change that a batch it is told of holds.
    for (const p of this.#pending) follower.change(p.update, p.here);
    this.#followers.add(follower);
    return () => this.#followers.delete(follower);
  }

  /** Writes the whole document as one state, and empties the log; with `always`, even when nothing was written since. */
  async snapshot(always = false): Promise<void> {
    clearTimeout(this.#idleTimer);
    await this.flush();
    if (!this.#persistence || this.status === 'error') return;
    if (this.#sinceSnapshot.updates === 0 && !always) return;
    this.#project.beforeState();
    const state = Y.encodeStateAsUpdate(this.#project.doc);
    const summary = this.#project.summary();
    const keep = this.#project.keepsHistory();
    this.#sinceSnapshot = { updates: 0, bytes: 0 };
    this.#writing = this.#writing
      .then(() => this.#persistence!.saveState(state, summary, keep))
      .then(() => this.#project.afterState?.())
      .catch((error) => {
        this.#sinceSnapshot.updates = 1;
        this.status = 'error';
        this.saveError = error?.message ?? String(error);
        console.error('the project could not be saved', error);
      });
    return this.#writing;
  }

  /** Nothing more is written of itself: the project is closed. */
  stop() {
    clearTimeout(this.#appendTimer);
    clearTimeout(this.#idleTimer);
  }
}
