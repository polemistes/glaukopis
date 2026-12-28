/**
 * The search through everything, as the field of the list of projects has it:
 * the words, the options, whether all projects or the one
 * opened last are searched, and what was found in each. The projects are read and
 * searched by the engine (`engine.ts`), in a thread of its own; a project
 * that has not changed since it was read is not read again.
 *
 * Choosing what was found opens the project at the element that holds it,
 * as text, and the text goes to it: what is to be gone to waits here as a
 * jump, which the text takes when it is shown, or at once where it is shown
 * already (`MapText.svelte`).
 */

import { projectLoad, type ProjectInfo } from '$lib/api/projects';
import type { LabelWords } from '$lib/project/model/labels';
import { partsCalled } from '$lib/figures/numbering.svelte';
import { citationWordsData } from '$lib/editor/base/references.svelte';
import { documentWord, t } from '$lib/i18n';
import { inShape } from '$lib/project/model/earlier/shaping';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT, type DocumentSettings } from '$lib/project/model/types';
import { projects } from '$lib/projects/projects.svelte';
import { router } from '$lib/state/router.svelte';
import { Engine } from './engine';
import type { Found, ProjectFound, ReadDocument } from './everything';
import { NO_OPTIONS, type SearchOptions } from './matching';

export type Scope = 'last' | 'all';

/** Where the text in view is to go when it is shown: to what was found through everything. */
export interface Jump {
  project: string;
  /**
   * The element to be in view: the tree under the project that holds what
   * was found, or the project itself; nothing for what is in no element.
   */
  at: string | null;
  element: string | null;
  part: 'title' | 'body' | null;
  passage: number;
  start: number;
  words: string;
  options: SearchOptions;
  /** Of what is written about a work: the references of the project are shown. */
  references: boolean;
}

let waiting: Jump | null = null;
/** How many times a jump was asked for: the text already in view takes one as it is asked. */
let asked = $state(0);

/** How many times a jump was asked for, read where a jump is to be taken as soon as it is asked. */
export function jumpAsked(): number {
  return asked;
}

/** The jump that waits for the text of an element in view, if one does: of that project, since the whole of each is called the same. It is taken. */
export function takeJump(project: string, at: string): Jump | null {
  const jump = waiting;
  if (!jump || jump.project !== project || jump.at !== at) return null;
  waiting = null;
  return jump;
}

/** The jump that waits for a project, if one does; it is taken where it is for no element. */
export function jumpFor(project: string): Jump | null {
  const jump = waiting;
  if (!jump || jump.project !== project) return null;
  if (!jump.at) waiting = null;
  return jump;
}

const WAIT = 260;

/** How many projects are searched at once at the most, and how many words they hold together. */
const AT_ONCE = 200;
const WORDS_AT_ONCE = 150_000;

/**
 * The projects in the runs they are searched in, in their order: a writer's
 * thousands of small documents many at once, so that the worker is asked a
 * few times and not once for each, and a few long ones at a
 * time, so that what is found in the first is shown before the last is
 * searched. Each run has one project at the least.
 */
export function runsOf<T extends { words?: number }>(
  list: readonly T[],
  most = AT_ONCE,
  words = WORDS_AT_ONCE,
): T[][] {
  const runs: T[][] = [];
  let run: T[] = [];
  let held = 0;
  for (const project of list) {
    const own = project.words ?? 0;
    if (run.length && (run.length >= most || held + own > words)) {
      runs.push(run);
      run = [];
      held = 0;
    }
    run.push(project);
    held += own;
  }
  if (run.length) runs.push(run);
  return runs;
}

/**
 * The words a document shows for what stands outside its text, in its own
 * language, for the worker, which has no words.
 */
export function labelWordsOf({ language }: DocumentSettings): LabelWords {
  return {
    citation: citationWordsData(language),
    pointer: {
      figure: documentWord(language, 'Figure'),
      table: documentWord(language, 'Table'),
      page: t('figures-page-of', { what: '{}' }),
      pageOfWords: t('figures-page-of-words', { words: '{}' }),
    },
  };
}

class Everything {
  words = $state('');
  /** All projects, unless the one opened last is chosen. */
  scope = $state<Scope>('all');
  options = $state<SearchOptions>({ ...NO_OPTIONS });
  /** What was found, by project, in the order the projects are searched. */
  found = $state.raw<ProjectFound[]>([]);
  /** The name of the project that is being read. */
  reading = $state<string | null>(null);
  /** Why the words cannot be searched for, as a regular expression that is not one. */
  error = $state<string | null>(null);
  /** The projects that could not be read. */
  unread = $state.raw<string[]>([]);
  /**
   * The projects read only in part, with how many of their changes could not
   * be applied: what is found in them may lack what those changes wrote.
   */
  partly = $state.raw<{ project: string; name: string; count: number }[]>([]);
  /** Whether what was found is for the words as they are. */
  done = $state(false);
  /** Whether there were no projects to search. */
  none = $state(false);

  #engine: Engine | null = null;
  /** What was read of each project: its time of change when it was read. */
  #read = new Map<string, string>();
  /** The documents of each project read, for the words they show. */
  #documents = new Map<string, ReadDocument[]>();
  /** What the documents of a project call the elements with a number that words in them point to, by the tree. */
  #parts = new Map<string, Promise<Record<string, LabelWords['parts']>>>();
  /** The beginning of the engine's worker that `#read` is of. */
  #generation = 0;
  #round = 0;
  /** The projects, as they were changed, already said in the log to be read in part. */
  #told = new Set<string>();
  #timer: ReturnType<typeof setTimeout> | undefined;

  get count(): number {
    return this.found.reduce((n, p) => n + p.count, 0);
  }

  /** The projects that are searched: the one opened last, or all, the last changed first. */
  targets(): ProjectInfo[] {
    const list = projects.list;
    if (this.scope === 'all') return list;
    const last = list.find((p) => p.id === projects.lastOpened) ?? list[0];
    return last ? [last] : [];
  }

  /** Searches after a pause, as the words are typed. */
  later(wait = WAIT) {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => void this.search(), wait);
  }

  /** Searches now, reading what has changed first. */
  async search(): Promise<void> {
    clearTimeout(this.#timer);
    const round = ++this.#round;
    const words = this.words;
    const options = $state.snapshot(this.options) as SearchOptions;
    this.found = [];
    this.error = null;
    this.unread = [];
    this.partly = [];
    this.done = false;
    this.none = false;
    if (!words) {
      this.reading = null;
      return;
    }
    this.#engine ??= new Engine();
    const engine = this.#engine;
    if (!projects.loaded) await projects.load();
    const targets = this.targets();
    this.none = !targets.length;
    this.#forget(engine, targets);
    search: for (const run of runsOf(targets)) {
      if (round !== this.#round) return;
      // A project that is being closed is read when what was written in it is on disk.
      for (const target of run) await projects.closed(target.id);
      const now = new Map(projects.list.map((p) => [p.id, p]));
      // Read first, where the engine does not hold a project as it is: those
      // of a run are asked for together, since the disk and the worker are
      // waited for and not the window, and a writer's thousands of small
      // documents are read in half the time. Where any of them fails, as
      // all that wait do when the worker fails, those are read once more
      // each by itself: one that cannot be read is then named as such, not
      // taken for one where nothing was found, and the others are read still.
      const infos = run.map((target) => now.get(target.id) ?? target);
      const again: ProjectInfo[] = [];
      const unheld = infos.filter((info) => !this.#holds(engine, info));
      if (unheld.length) {
        this.reading = unheld[0].name;
        await Promise.all(
          unheld.map((info) => this.#readInto(engine, info).catch(() => void again.push(info))),
        );
      }
      const unread = new Set<string>();
      for (const info of again) {
        if (round !== this.#round) return;
        try {
          this.reading = info.name;
          await this.#readInto(engine, info);
        } catch (error) {
          console.error(`${info.name} could not be read`, error);
          unread.add(info.id);
          if (round === this.#round) this.unread = [...this.unread, info.name];
        }
      }
      // A worker begun anew while those were read has read nothing: what
      // the one before it had read of this run is read again.
      for (const info of infos) {
        if (round !== this.#round) return;
        if (unread.has(info.id) || this.#holds(engine, info)) continue;
        try {
          this.reading = info.name;
          await this.#readInto(engine, info);
        } catch (error) {
          console.error(`${info.name} could not be read`, error);
          unread.add(info.id);
          if (round === this.#round) this.unread = [...this.unread, info.name];
        }
      }
      const read = infos.filter((info) => !unread.has(info.id));
      if (round !== this.#round) return;
      // Then searched, all of the run at once; where that fails, as when the
      // worker does, each by itself, so that the one that cannot be searched is named.
      let results: Map<string, ProjectFound> | { error: string };
      try {
        results = await this.#searchMany(engine, read, words, options);
      } catch (error) {
        console.warn(
          'many documents could not be searched at once, and are searched one by one',
          error,
        );
        const each = new Map<string, ProjectFound>();
        results = each;
        for (const info of read) {
          if (round !== this.#round) return;
          try {
            if (!this.#holds(engine, info)) {
              this.reading = info.name;
              await this.#readInto(engine, info);
            }
            const labels = await this.#labelsOf(info.id);
            const found = await engine.search(info.id, words, options, labels);
            if (found && 'error' in found) {
              results = found;
              break;
            }
            if (found) each.set(info.id, found);
          } catch (failed) {
            console.error(`${info.name} could not be read`, failed);
            if (round === this.#round) this.unread = [...this.unread, info.name];
          }
        }
      }
      if (round !== this.#round) return;
      if (!(results instanceof Map)) {
        this.error = results.error;
        break search;
      }
      const found: ProjectFound[] = [];
      const partly: { project: string; name: string; count: number }[] = [];
      for (const info of read) {
        const result = results.get(info.id);
        if (!result) continue;
        if (result.unapplied) {
          partly.push({ project: info.id, name: info.name, count: result.unapplied });
          const told = `${info.id} ${info.modified}`;
          if (!this.#told.has(told)) {
            this.#told.add(told);
            console.warn(
              `${info.name} was searched in part: ${result.unapplied} of its changes could not be applied`,
            );
          }
        }
        if (result.count) found.push({ ...result, name: info.name });
      }
      if (partly.length) this.partly = [...this.partly, ...partly];
      if (found.length) this.found = [...this.found, ...found];
    }
    if (round !== this.#round) return;
    this.reading = null;
    this.done = true;
  }

  /**
   * The references a project cites, read as it is searched, without its
   * being opened: for a project that did not say, when it was last saved.
   */
  async citedIn(info: ProjectInfo): Promise<string[]> {
    this.#engine ??= new Engine();
    const engine = this.#engine;
    await projects.closed(info.id);
    if (!this.#holds(engine, info)) await this.#readInto(engine, info);
    return engine.cited(info.id);
  }

  /**
   * Whether the engine holds a project as it is now. A worker begun anew,
   * after one failed, has read nothing: what was read before is read again.
   */
  #holds(engine: Engine, info: ProjectInfo): boolean {
    if (this.#generation !== engine.generation) {
      this.#read.clear();
      this.#generation = engine.generation;
    }
    return this.#read.get(info.id) === info.modified;
  }

  async #readInto(engine: Engine, info: ProjectInfo) {
    const generation = engine.generation;
    const loaded = await projectLoad(info.id);
    const read = await engine.read(info.id, info.name, loaded.state, loaded.updates);
    this.#documents.set(info.id, read);
    this.#parts.delete(info.id);
    if (engine.generation === generation) this.#read.set(info.id, info.modified);
  }

  /**
   * Searches projects that were read, at once: first which of them hold the
   * words at all, which needs no document's words, and then those, with
   * the words each of their documents shows, each such said once. Where
   * what stands outside the texts is searched, all are searched with those
   * words from the first. Gives what was found, and what was read only in
   * part, by project.
   */
  async #searchMany(
    engine: Engine,
    infos: ProjectInfo[],
    words: string,
    options: SearchOptions,
  ): Promise<Map<string, ProjectFound> | { error: string }> {
    const out = new Map<string, ProjectFound>();
    let ids = infos.map((p) => p.id);
    if (!ids.length) return out;
    if (!options.labels) {
      const counted = await engine.countMany(ids, words, options);
      if (!Array.isArray(counted)) return counted;
      for (const c of counted)
        if (!c.count)
          out.set(c.id, { project: c.id, name: '', count: 0, found: [], unapplied: c.unapplied });
      const holding = new Set(counted.filter((c) => c.count).map((c) => c.id));
      ids = ids.filter((id) => holding.has(id));
      if (!ids.length) return out;
    }
    const shown: LabelWords[] = [];
    const places = new Map<string, number>();
    const labels: Record<string, Record<string, number>> = {};
    for (const id of ids) {
      const of: Record<string, number> = {};
      for (const [tree, said] of Object.entries(await this.#labelsOf(id))) {
        const key = JSON.stringify(said);
        let place = places.get(key);
        if (place === undefined) {
          place = shown.push(said) - 1;
          places.set(key, place);
        }
        of[tree] = place;
      }
      labels[id] = of;
    }
    const found = await engine.searchMany(ids, words, options, shown, labels);
    if (!Array.isArray(found)) return found;
    for (const f of found) out.set(f.project, f);
    return out;
  }

  /** The words each document of a project that was read shows, by its tree. */
  async #labelsOf(id: string): Promise<Record<string, LabelWords>> {
    const documents = this.#documents.get(id) ?? [];
    let parts: Record<string, LabelWords['parts']> = {};
    if (documents.some((d) => d.parts)) {
      let asked = this.#parts.get(id);
      if (!asked) this.#parts.set(id, (asked = this.#partsOf(id, documents)));
      parts = await asked;
    }
    const out: Record<string, LabelWords> = {};
    for (const { tree, settings } of documents)
      out[tree] = { ...labelWordsOf(settings), ...(parts[tree] ? { parts: parts[tree] } : {}) };
    return out;
  }

  /**
   * What the documents of a project call their elements that words point to, as the text in view shows it: *Chapter 2*.
   * Only the design of a document says how they are numbered, which the worker has not: so a project with such words,
   * and no other, is read here too, once for as long as it is as it is, and let go. Where that fails they are called
   * by their names.
   */
  async #partsOf(
    id: string,
    documents: ReadDocument[],
  ): Promise<Record<string, LabelWords['parts']>> {
    const project = new Project(null);
    try {
      const loaded = await projectLoad(id);
      const { state, updates } = inShape('', loaded.state, loaded.updates);
      project.load(state, updates);
      const out: Record<string, LabelWords['parts']> = {};
      for (const { tree, parts } of documents)
        if (parts && project.node(tree)) out[tree] = await partsCalled(project, tree, parts);
      return out;
    } catch (error) {
      console.warn(`The numbers of ${id} could not be told`, error);
      return {};
    } finally {
      void project.close();
    }
  }

  /**
   * Forgets what is held of the projects that are gone, and, when only the
   * one opened last is searched, of all the others: a project read for a
   * search through all is not held for the rest of the session.
   */
  #forget(engine: Engine, targets: ProjectInfo[]) {
    const keep = new Set((this.scope === 'all' ? projects.list : targets).map((p) => p.id));
    for (const id of [...this.#read.keys()]) {
      if (keep.has(id)) continue;
      this.#read.delete(id);
      this.#documents.delete(id);
      this.#parts.delete(id);
      engine.forget(id).catch((error) => console.warn(`${id} could not be forgotten`, error));
    }
  }

  /** Opens what was found where it stands. */
  go(project: ProjectFound, found: Found) {
    const text = found.where === 'text';
    // The tree under the project that holds it; the project itself for its own element.
    const at = found.tree ?? (found.element ? PROJECT : null);
    waiting = {
      project: project.project,
      at,
      element: found.element,
      part: text ? found.part : null,
      passage: found.passage,
      start: found.start,
      words: this.words,
      // In the text what stands outside it is citations, formulas and words that point.
      options: { ...$state.snapshot(this.options), selection: false },
      references: found.where === 'note',
    };
    asked++;
    router.go({
      view: 'project',
      project: project.project,
      at: at ?? undefined,
      mode: 'text',
    });
  }
}

export const everything = new Everything();
