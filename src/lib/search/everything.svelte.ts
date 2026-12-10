/**
 * The search through everything, as the field of the list of projects has it
 * (record 0098): the words, the options, whether all projects or the one
 * opened last are searched, and what was found in each. The projects are read and
 * searched by the engine (`engine.ts`), in a thread of its own; a project
 * that has not changed since it was read is not read again.
 *
 * Choosing what was found opens the project at the element that holds it,
 * as text, and the text goes to it: what is to be gone to waits here as a
 * jump, which the text takes when it is shown, or at once where it is shown
 * already (`MapText.svelte`).
 *
 * Where all projects are searched, the notebook is searched after them
 * (`notebook.ts`): as this window holds it, where it is open here, so that
 * what was just written is found, and as the disk keeps it where it is not.
 * What is found in it opens the snippet.
 */

import * as Y from 'yjs';
import type { DocumentFormat } from '$lib/api/documents';
import { notebookLoad, snippetsLoad } from '$lib/api/notebook';
import { projectLoad, type ProjectInfo } from '$lib/api/projects';
import type { LabelWords } from '$lib/editor/labels';
import { citationWordsData } from '$lib/editor/references.svelte';
import { countingOf } from '$lib/figures/numbering.svelte';
import type { SnippetTree } from '$lib/notebook/tree/snippets.svelte';
import { theSnippets } from '$lib/notebook/tree/open.svelte';
import { documents, usualType } from '$lib/preview/documents.svelte';
import { PROJECT, type DocumentSettings } from '$lib/project/model/types';
import { projects } from '$lib/state/projects.svelte';
import { router } from '$lib/state/router.svelte';
import { Engine } from './engine';
import type { Found, ProjectFound, ReadDocument } from './everything';
import { NO_OPTIONS, type SearchOptions } from './matching';
import type { SnippetFound, NotebookFound } from './notebook';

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

/** The jump that waits for the text of an element in view, if one does. It is taken. */
export function takeJump(at: string): Jump | null {
  const jump = waiting;
  if (!jump || jump.at !== at) return null;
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

/**
 * The words a document shows for what stands outside its text, as the text
 * in view shows them: those of what its type comes to and its language,
 * worked out as the editor works them out (`figures/numbering.svelte.ts`,
 * `editor/references.svelte.ts`), for the worker, which has neither. A
 * type that cannot be worked out is said in the log, and the words of a
 * document without one are taken, as the text in view takes them until its
 * type is worked out.
 */
export async function labelWordsOf(
  settings: DocumentSettings,
  held?: DocumentFormat,
): Promise<LabelWords> {
  const id = settings.template || usualType();
  let format: DocumentFormat | undefined = held;
  try {
    format ??= await documents.typeFormat(id);
  } catch (error) {
    console.warn(`The type ${id} could not be worked out for the search through everything`, error);
  }
  const c = countingOf(format, settings.language);
  return {
    citation: citationWordsData(settings.language),
    pointer: {
      label: c.label,
      reference: c.reference,
      tableLabel: c.tableLabel,
      tableReference: c.tableReference,
      before: c.before,
      after: c.after,
    },
  };
}

class Everything {
  words = $state('');
  /** All projects, unless the one opened last is chosen (record 0098). */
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
  /** What was found in the notebook, where anything was. */
  notebook = $state.raw<NotebookFound | null>(null);

  #engine: Engine | null = null;
  /** What was read of each project: its time of change when it was read. */
  #read = new Map<string, string>();
  /** The documents of each project read, for the words they show. */
  #documents = new Map<string, ReadDocument[]>();
  /** The beginning of the engine's worker that `#read` is of. */
  #generation = 0;
  #round = 0;
  /** The projects, as they were changed, already said in the log to be read in part. */
  #told = new Set<string>();
  #timer: ReturnType<typeof setTimeout> | undefined;
  /**
   * The notebook of this window as the engine holds it: as it was at a
   * revision, read by a beginning of the worker. None where what the engine
   * holds was read from disk, which is read again at each search.
   */
  #notebookHeld: { notebook: SnippetTree; revision: number; generation: number } | null = null;
  /** Whether the notebook was said in the log to be read in part. */
  #notebookTold = false;

  get count(): number {
    return this.found.reduce((n, p) => n + p.count, 0) + (this.notebook?.count ?? 0);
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
    this.notebook = null;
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
    for (const target of targets) {
      if (round !== this.#round) return;
      // A project that is being closed is read when what was written in it is on disk.
      await projects.closed(target.id);
      const info = projects.list.find((p) => p.id === target.id) ?? target;
      let result: ProjectFound | { error: string } | null;
      // A project that could not be read or searched is named as such, not
      // taken for one where nothing was found; the next is searched still.
      try {
        if (!this.#holds(engine, info)) {
          this.reading = info.name;
          await this.#readInto(engine, info);
        }
        if (round !== this.#round) return;
        const labels = await this.#labelsOf(info.id);
        if (round !== this.#round) return;
        result = await engine.search(info.id, words, options, labels);
      } catch (error) {
        console.error(`${info.name} could not be read`, error);
        if (round === this.#round) this.unread = [...this.unread, info.name];
        continue;
      }
      if (round !== this.#round) return;
      if (result && 'error' in result) {
        this.error = result.error;
        break;
      }
      if (result?.unapplied) {
        this.partly = [
          ...this.partly,
          { project: info.id, name: info.name, count: result.unapplied },
        ];
        const told = `${info.id} ${info.modified}`;
        if (!this.#told.has(told)) {
          this.#told.add(told);
          console.warn(
            `${info.name} was searched in part: ${result.unapplied} of its changes could not be applied`,
          );
        }
      }
      if (result?.count) this.found = [...this.found, { ...result, name: info.name }];
    }
    if (round !== this.#round) return;
    if (this.scope === 'all' && !this.error) {
      const result = await this.#searchNotebook(engine, words, options);
      if (round !== this.#round) return;
      if (result && 'error' in result) this.error = result.error;
      else if (result?.count) this.notebook = result;
    }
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
    if (engine.generation === generation) this.#read.set(info.id, info.modified);
  }

  /** The words each document of a project that was read shows, by its tree. */
  async #labelsOf(id: string): Promise<Record<string, LabelWords>> {
    const out: Record<string, LabelWords> = {};
    for (const d of this.#documents.get(id) ?? [])
      out[d.tree] = await labelWordsOf(d.settings, d.held);
    return out;
  }

  /** Searches the notebook; one that cannot be read is passed over, and said in the log. */
  async #searchNotebook(
    engine: Engine,
    words: string,
    options: SearchOptions,
  ): Promise<NotebookFound | { error: string } | null> {
    try {
      await this.#readNotebook(engine);
      return await engine.searchNotebook(words, options);
    } catch (error) {
      console.warn('the notebook could not be searched', error);
      return null;
    }
  }

  /**
   * Gives the engine the notebook: this window's as it is now, where it has
   * changed since the engine read it; the disk's, read again each time,
   * where this window has not read it.
   */
  async #readNotebook(engine: Engine) {
    const live = theSnippets.current;
    const generation = engine.generation;
    let unapplied: number;
    if (live && !live.closed) {
      const held = this.#notebookHeld;
      const revision = live.revision;
      if (held?.notebook === live && held.revision === revision && held.generation === generation)
        return;
      this.#notebookHeld = null;
      unapplied = await engine.readNotebook(Y.encodeStateAsUpdate(live.doc), []);
      if (engine.generation === generation)
        this.#notebookHeld = { notebook: live, revision, generation };
    } else {
      this.#notebookHeld = null;
      // The tree of Snippets, or the notebook where no tree was made yet.
      const tree = await snippetsLoad();
      const loaded = tree.state || tree.updates.length ? tree : await notebookLoad();
      unapplied = await engine.readNotebook(loaded.state, loaded.updates);
    }
    if (unapplied && !this.#notebookTold) {
      this.#notebookTold = true;
      console.warn(
        `the notebook was searched in part: ${unapplied} of its changes could not be applied`,
      );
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

  /** Opens the snippet something was found in. */
  goSnippet(found: SnippetFound) {
    router.go({ view: 'notebook', note: found.snippet });
  }
}

export const everything = new Everything();
