/**
 * What answers the questions of the search through everything, in its
 * worker or, where there is none, in the window: the projects read, by
 * id, and searched. Apart from `engine.ts`, so that the worker does not
 * take in the code that makes it.
 */

import type { Answerer } from '$lib/util/worker-client';
import type { LabelWords } from '$lib/editor/labels';
import {
  citedIn,
  documentsOf,
  readProject,
  searchProject,
  type ProjectFound,
  type ProjectRead,
} from './everything';
import type { SearchOptions } from './matching';

export type Asked =
  | {
      kind: 'read';
      id: string;
      name: string;
      state: Uint8Array | null;
      updates: Uint8Array[];
    }
  | {
      kind: 'search';
      id: string;
      words: string;
      options: SearchOptions;
      /** The words each document of the project shows, by its tree (`everything.ts`). */
      labels?: Record<string, LabelWords>;
    }
  /**
   * Which of these projects hold the words, and how many times: where a
   * writer has thousands of documents, they are asked about many at once
   * (record 0186). What holds them is then searched with the words around
   * what is found (`search-many`). Not asked where what stands outside the
   * texts is searched, which is read with the words each document shows.
   */
  | { kind: 'count-many'; ids: string[]; words: string; options: SearchOptions }
  /**
   * Many projects searched at once. `shown` is the words documents show,
   * each said once, and `labels` says which of them each tree of each
   * project shows, by its place there.
   */
  | {
      kind: 'search-many';
      ids: string[];
      words: string;
      options: SearchOptions;
      shown: LabelWords[];
      labels: Record<string, Record<string, number>>;
    }
  | { kind: 'cited'; id: string }
  | { kind: 'forget'; id: string };

/** A project that holds the words, or was read only in part: how many times it holds them, and how many of its changes could not be applied. */
export interface Counted {
  id: string;
  count: number;
  unapplied: number;
}

/** A reader of its own, holding what it was given to read until it is forgotten. */
export function reader(): Answerer<Asked> {
  const read = new Map<string, ProjectRead>();
  return {
    answer(asked) {
      if (asked.kind === 'read') {
        const project = readProject(asked.id, asked.name, asked.state, asked.updates);
        read.set(asked.id, project);
        return documentsOf(project);
      }
      if (asked.kind === 'forget') {
        read.delete(asked.id);
        return null;
      }
      if (asked.kind === 'count-many') {
        const out: Counted[] = [];
        for (const id of asked.ids) {
          const project = read.get(id);
          if (!project) continue;
          // With nothing kept of what is found, it is only counted, and no document's words are needed.
          const found = searchProject(project, asked.words, asked.options, 0);
          if (found && 'error' in found) return found;
          if (found?.count || project.unapplied)
            out.push({ id, count: found?.count ?? 0, unapplied: project.unapplied });
        }
        return out;
      }
      if (asked.kind === 'search-many') {
        const out: ProjectFound[] = [];
        for (const id of asked.ids) {
          const project = read.get(id);
          if (!project) continue;
          const labels = Object.fromEntries(
            Object.entries(asked.labels[id] ?? {}).map(([tree, at]) => [tree, asked.shown[at]]),
          );
          const found = searchProject(project, asked.words, asked.options, undefined, labels);
          if (found && 'error' in found) return found;
          if (found && (found.count || found.unapplied)) out.push(found);
        }
        return out;
      }
      const project = read.get(asked.id);
      if (asked.kind === 'cited') return project ? citedIn(project) : [];
      return project
        ? searchProject(project, asked.words, asked.options, undefined, asked.labels)
        : null;
    },
  };
}
