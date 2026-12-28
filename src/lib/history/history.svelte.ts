/**
 * The history of a project that is open, as the window has it: the
 * `History` of the contract, answered by the engine in a worker, which reads
 * the history only when it is first asked something, never when the project
 * is opened. What changes the project is done here, in the document that is
 * worked in, as a change of this person's.
 *
 * `historyOf(project, id)` gives the one of a project; the review asks it
 * the same way.
 */

import * as Y from 'yjs';
import { historyCut, historyMerge, historyRead, historyRoom } from '$lib/api/history';
import { citationLabel } from '$lib/editor/base/references.svelte';
import { fieldName } from '$lib/figures/fields';
import type { CiteItem, CiteMode } from '$lib/api/text';
import { shapingToOpen } from '$lib/project/model/earlier/shaping';
import { HISTORY, type Project } from '$lib/project/model/project.svelte';
import { numberSaidIn } from '$lib/project/model/numberings-read';
import { field } from '$lib/project/model/text';
import { toBase64 } from '$lib/util/base64';
import { newId } from '$lib/util/id';
import { wasEnded, WorkerClient, WorkerError } from '$lib/util/worker-client';
import { applyEdits } from './applying';
import { lineSaid, placeSaid } from './numbers-said';
import { Engine, type Edit, type TakenBack, type When } from './engine';
import { Host, type Message, type Method, type Question } from './protocol';
import { readRecords, writeRecords, type HistoryRecord } from './records';
import type {
  History,
  Items,
  BranchChanges,
  Moment,
  Named,
  ObjectChange,
  Passage,
  Person,
  Piece,
  PutBack,
  Reference,
  Session,
  Taken,
  Version,
} from './types';

/** An element and all under it at a moment, compared with the moment before: for looking at the history. */
export type BranchAt = BranchChanges & {
  all: Passage[];
  order: { element: string; before: boolean; after: boolean; level: number }[];
};

/**
 * How long a question of the history may take: reading a long history and
 * keeping it less finely take seconds; nothing should take minutes.
 */
const TIMEOUT = 180_000;

/** How many times a question is asked again of a history read anew while it waited. */
const ASKED_AGAIN = 3;

export class ProjectHistory implements History {
  readonly project: Project;
  readonly id: string;
  /** Whether the history has been read, and is followed. */
  ready = $state(false);
  /**
   * The engine, in a worker of its own, or here where there is none (the
   * tests). A worker that fails stops the history: what was asked of it
   * fails with the reason, and the next question reads the history anew.
   */
  readonly #client = new WorkerClient<Question, Message>({
    name: 'the history',
    make: () =>
      typeof Worker === 'undefined'
        ? null
        : new Worker(new URL('./engine.worker.ts', import.meta.url), { type: 'module' }),
    here: () => new Host(() => new Engine()),
    timeout: TIMEOUT,
    onFault: (error) => {
      this.#failure = error;
      this.stop();
    },
  });
  /** Why the history stopped last, where its engine failed. */
  #failure: Error | null = null;
  #started: Promise<void> | null = null;
  /** Whether older history has been kept less finely since the project was opened. */
  #thinned = false;
  /** Which reading of the history this is: an older one still under way leaves off. */
  #run = 0;
  #unfollow: (() => void) | null = null;
  /** Where the history is read from, where it is not the project's own: an archive. */
  readonly #read: () => Promise<Uint8Array>;

  /** An archive, which is read and not followed: its project may be another, and it changes no more. */
  readonly archive: string | null;

  /**
   * With `archive`, the history is that of an archive, named so; `read`
   * reads it from elsewhere than the project's store.
   */
  constructor(
    project: Project,
    id: string,
    options: { archive?: string; read?: () => Promise<Uint8Array> } = {},
  ) {
    this.project = project;
    this.id = id;
    this.archive = options.archive ?? null;
    this.#read = options.read ?? (() => historyRead(id));
  }

  /** Whether the project keeps its history. */
  get on(): boolean {
    return this.project.history.on;
  }

  /** Turns the history on: it begins with the project as it is. */
  async turnOn() {
    await this.project.setHistory({ on: true });
    this.restart();
  }

  #post(message: Message) {
    this.#client.tell(message);
  }

  /** Reads the history, and follows the project from then on. Once. */
  start(): Promise<void> {
    this.#started ??= this.#begin().catch((error) => {
      // A reading that failed leaves nothing behind: no worker that nothing
      // could end, and no following of the project that would tell every
      // change to an engine that never read anything, which holds them all.
      // A later question begins it again.
      if (this.#started === started) this.stop();
      throw error;
    });
    const started = this.#started;
    return started;
  }

  #begin(): Promise<void> {
    return (async () => {
      // A reading that is stopped while it waits leaves off: another has
      // begun, and this one must touch neither it nor what it has made.
      const run = ++this.#run;
      const stale = () => run !== this.#run;
      this.#failure = null;
      // Followed before it is read: what is written meanwhile is both on disk
      // and told, and the engine takes it once.
      const follow = () => {
        if (this.archive) return;
        this.#unfollow = this.project.follow({
          change: (update, here) => this.#post({ kind: 'change', update, here }),
          written: (time, here, changes) => this.#post({ kind: 'written', time, here, changes }),
        });
      };
      const load = async () => {
        const records = readRecords(await this.#read());
        if (stale()) return;
        this.#post({ kind: 'load', records, me: this.project.me?.id ?? null });
      };
      follow();
      await load();
      // An engine that could not take it, here, has stopped the history already.
      if (stale()) return;
      // Older history is kept less finely, once each time the project is opened.
      // Only what was merged on disk makes the history be read anew, which a
      // long history takes long to be: most often nothing is old enough.
      if (!this.archive && !this.#thinned) {
        this.#thinned = true;
        let again = true;
        try {
          again = (await this.#thin(Date.now())) > 0;
        } catch (error) {
          if (stale()) return;
          // What was merged before it failed is not known: read anew.
          console.error('older history could not be kept less finely', error);
        }
        if (stale()) return;
        if (again) {
          // Read anew as at the beginning: what is told from now on goes to
          // the engine that reads the history as it is now on disk.
          this.#unfollow?.();
          this.#unfollow = null;
          this.#post({ kind: 'reset' });
          follow();
          await load();
          if (stale()) return;
        }
      }
      this.ready = true;
    })();
  }

  /** Reads the history anew: after it was kept less finely, or taken out. */
  restart() {
    this.stop();
    return this.start();
  }

  /** Stops following the project and ends the engine; what was asked of it fails, as ended. */
  stop() {
    this.#run++;
    this.#unfollow?.();
    this.#unfollow = null;
    this.#started = null;
    this.ready = false;
    this.#client.end('the history was closed');
  }

  /**
   * Asks the engine, once the history is read. A question whose history was
   * read anew while it waited (after it was taken out or kept less finely)
   * is asked again of the new reading, so that the one who asked does not
   * take a routine beginning again for a failure; one whose history was
   * stopped, or whose engine failed, fails with the reason.
   */
  async #ask<T>(method: Method, ...args: unknown[]): Promise<T> {
    for (let tries = 0; ; tries++) {
      const started = this.start();
      try {
        await started;
        if (this.#started !== started) {
          // Stopped, or begun anew, while it was read.
          if (!this.#started)
            throw this.#failure ?? new WorkerError('ended', 'the history was closed');
          if (tries < ASKED_AGAIN) continue;
        }
        return await this.#send<T>(method, ...args);
      } catch (error) {
        if (wasEnded(error) && this.#started && tries < ASKED_AGAIN) continue;
        throw error;
      }
    }
  }

  #send<T>(method: Method, ...args: unknown[]): Promise<T> {
    return this.#client.ask<T>({ method, args });
  }

  // ---- the contract ----

  async people(): Promise<Person[]> {
    const people = await this.#ask<Person[]>('people');
    const me = this.project.me;
    // This person as they are named now, whether or not the project has been told.
    return me
      ? people.map((p) => (p.id === me.id ? { ...p, name: me.name || p.name } : p))
      : people;
  }

  now(): Promise<Moment> {
    return this.#ask('now');
  }

  begins(): Promise<Moment> {
    return this.#ask('begins');
  }

  sessions(): Promise<Session[]> {
    return this.#ask('sessions');
  }

  moment(record: number): Promise<Moment> {
    return this.#ask('moment', record);
  }

  named(): Promise<Named[]> {
    return this.#ask('named');
  }

  /** After which record a moment comes: see `Engine.recordOf`. Nothing, where the history begins after it. */
  recordOf(moment: Uint8Array): Promise<number | null> {
    return this.#ask('recordOf', moment);
  }

  async compare(at: string, reference: Reference, elements?: string[]): Promise<BranchChanges> {
    const changes = await this.#ask<BranchChanges>('compare', at, reference, elements);
    for (const p of changes.passages) label(p.pieces, this.project, p.place.element);
    return changes;
  }

  async versions(stretch: Taken, reference: Reference): Promise<Version[]> {
    const versions = await this.#ask<Version[]>('versions', stretch, reference);
    for (const v of versions) label(v.pieces, this.project, stretch.passage.place.element);
    return versions;
  }

  async revert(stretches: Taken[], reference: Reference): Promise<PutBack> {
    return this.#take('revert', stretches, reference);
  }

  async revertObject(object: ObjectChange, reference: Reference): Promise<PutBack> {
    return this.#take('revertObject', object, reference);
  }

  async restore(stretch: Taken, moment: Uint8Array): Promise<PutBack> {
    return this.#take('restore', stretch, moment);
  }

  async #take(
    method: 'revert' | 'revertObject' | 'restore',
    ...given: unknown[]
  ): Promise<PutBack> {
    await this.project.flush();
    const { edits, gone } = await this.#ask<TakenBack>(method, ...given);
    const { made, written } = applyEdits(this.project, edits);
    return { made, written, gone };
  }

  // ---- for looking at the history ----

  /** An element and all under it after a record, compared with them after another. */
  async branchAt(at: string, when: When, since: When | null): Promise<BranchAt> {
    const reading = await this.#ask<BranchAt>('branchAt', at, when, since);
    for (const p of reading.all) label(p.pieces, this.project, p.place.element);
    return reading;
  }

  /**
   * Brings an element (or, with none, all under the element in view) back as it was at a moment: where the project
   * was as an earlier version wrote it then, in the shape of this one, since an editor would take an image
   * with its caption in it out of the text, and all that is as nothing is now.
   */
  async bringBack(at: string, element: string | null, when: When): Promise<number> {
    await this.project.flush();
    const then = shapingToOpen(this.project.name, await this.stateAt(when), []);
    const shaped = then ? Y.mergeUpdates([then.before, then.change]) : undefined;
    const edits = await this.#ask<Edit[]>('bringBack', at, element, when, shaped);
    return applyEdits(this.project, edits).count;
  }

  /** The whole project as it was at a moment, as one update. */
  stateAt(when: When): Promise<Uint8Array> {
    return this.#ask('stateAt', when);
  }

  /**
   * The moments that must not be thinned away: those given a name, and
   * those the review compares with (`KeptReview` in `reviews`).
   */
  kept(): Uint8Array[] {
    const out: Uint8Array[] = [];
    for (const value of this.project.doc.getMap('moments').values()) {
      const snapshot = (value as { snapshot?: unknown }).snapshot;
      if (snapshot instanceof Uint8Array) out.push(snapshot);
    }
    for (const value of this.project.doc.getMap('reviews').values()) {
      const moment =
        value instanceof Y.Map ? value.get('moment') : (value as { moment?: unknown })?.moment;
      if (moment instanceof Uint8Array) out.push(moment);
    }
    return out;
  }

  /**
   * What taking out the history before the moment after a record would take,
   * once what the log holds is in the store. Nothing, where it cannot be done.
   */
  async cutting(record: number): Promise<{ count: number; before: number } | null> {
    await this.project.snapshot(true);
    await this.restart();
    return this.#ask('cut', record, this.kept());
  }

  /**
   * Takes out the history before the moment after a record: into an archive
   * where a path is given, or for good. What is left begins with the project
   * as it was then.
   */
  async cut(record: number, archive: string | null): Promise<void> {
    const cut = await this.#ask<{ count: number; time: number; until: number } | null>(
      'cut',
      record,
      this.kept(),
    );
    if (!cut) throw new Error('the history cannot be taken out there');
    const start = await this.#ask<Uint8Array>('startAt', record);
    await historyCut(
      this.id,
      { first: 0, count: cut.count, time: cut.time, until: cut.until },
      toBase64(start),
      cut.until,
      archive,
    );
    await this.restart();
  }

  /** The items accepted in reviews, which older history must keep. */
  #acceptedItems(): Items[] {
    const out: Items[] = [];
    for (const value of this.project.doc.getMap('reviews').values()) {
      const accepted =
        value instanceof Y.Map
          ? value.get('accepted')
          : (value as { accepted?: unknown })?.accepted;
      const list = accepted instanceof Y.Array ? accepted.toArray() : accepted;
      if (!Array.isArray(list)) continue;
      for (const a of list) {
        const visible = (a as { visible?: unknown })?.visible;
        if (visible && typeof visible === 'object') out.push(visible as Items);
      }
    }
    return out;
  }

  /** Merges older history in the store, as the project's settings say: see `Engine.thin`. */
  async #thin(now: number): Promise<number> {
    const { hourly, daily } = this.project.history;
    const stretches = await this.#send<
      { first: number; count: number; time: number; until: number; record: HistoryRecord }[]
    >('thin', now, hourly, daily, this.kept(), this.#acceptedItems());
    for (const s of stretches)
      await historyMerge(
        this.id,
        { first: s.first, count: s.count, time: s.time, until: s.until },
        toBase64(writeRecords([s.record])),
      );
    return stretches.length;
  }

  /**
   * Keeps older history less finely now, as if it were `now`: for the tests,
   * which cannot wait weeks. Reads the history anew.
   */
  async thinAsOf(now: number): Promise<number> {
    await this.project.snapshot(true);
    await this.restart();
    const merged = await this.#thin(now);
    await this.restart();
    return merged;
  }

  /** How much room the history takes on disk, in bytes. */
  room(): Promise<number> {
    return historyRoom(this.id);
  }

  /** Gives a moment a name, in the project, for every copy. */
  name(moment: Moment, name: string): string {
    const id = newId();
    this.project.doc.transact(() => {
      this.project.doc.getMap('moments').set(id, {
        name,
        time: moment.time,
        by: this.project.me?.id ?? null,
        snapshot: moment.snapshot,
      });
    }, HISTORY);
    return id;
  }

  /** Takes the name from a moment. */
  unname(id: string) {
    this.project.doc.transact(() => this.project.doc.getMap('moments').delete(id), HISTORY);
  }
}

/** What objects in the text are called, as they are shown. */
function label(pieces: Piece[], project: Project, at: string) {
  for (const p of pieces) {
    for (const object of [p.object, p.objectBefore]) {
      if (!object) continue;
      if (object.kind === 'citation')
        object.label = citationLabel(
          (object.attrs.items as CiteItem[] | undefined) ?? [],
          (object.attrs.mode as CiteMode | undefined) ?? 'normal',
        );
      else if (object.kind === 'math') object.label = String(object.attrs.tex ?? '');
      // What a number was is not known, but where it was typed.
      else if (object.kind === 'place') object.label = placeSaid(object.attrs.said);
      // What a field said then is not known: it is shown by what it is called.
      else if (object.kind === 'field') {
        const said = field(object.attrs as { says: unknown });
        if (said) object.label = fieldName(said, project.node(at) ? { project, at } : null);
      }
      // A line mark is shown by the number given its line, where it has one.
      else if (object.kind === 'linemark') object.label = String(object.attrs.number ?? '');
      if (object.kind === 'linemark' && !object.label)
        object.label = lineSaid(object.attrs.numbers);
    }
  }
}

const histories = new WeakMap<Project, ProjectHistory>();

/** The history of a project that is open: one for each. */
export function historyOf(project: Project, id: string): ProjectHistory {
  let history = histories.get(project);
  if (!history) {
    history = new ProjectHistory(project, id);
    histories.set(project, history);
  }
  return history;
}
