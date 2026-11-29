/**
 * Where an element came from (record 0142): its sources, each kept once in
 * the map `sources` of the document and named by the elements, in order,
 * and what is known of how it came, as a snippet has them
 * (`../sources.ts`). Written where an element is made of something that
 * came: a copy from another project, a snippet; an element written where it
 * stands says nothing. These are methods of `Project`, which takes them in
 * (see there).
 */

import * as Y from 'yjs';
import { newId } from '$lib/util/id';
import type { Project } from '../project.svelte';
import {
  aboutOf,
  plain,
  sameSource,
  sourceOf,
  sourcesIn,
  type About,
  type NewSource,
  type Source,
} from '../sources';

export const sourceChanges = {
  /** Makes a source and gives its id; the same source again is the one that is there. */
  addSource(this: Project, source: NewSource): string {
    // In the document, where one made earlier in the same step already is.
    for (const [id, value] of this.ySources) {
      const s = sourceOf(id, value);
      if (s && sameSource(s, source)) return id;
    }
    const id = newId();
    this.transact(() => this.ySources.set(id, plain({ ...source, id })));
    return id;
  },

  /** The sources of an element, in its order; those that are gone are passed over. */
  sourcesOf(this: Project, id: string): Source[] {
    return (this.node(id)?.sources ?? []).flatMap((s) => this.sources.get(s) ?? []);
  },

  /** Gives an element its sources, in order, each once; none takes them away. */
  setSources(this: Project, id: string, sources: readonly string[]) {
    const n = this.yNodes.get(id);
    if (!(n instanceof Y.Map)) return;
    const given = sourcesIn([...sources]);
    // Where where things came from stays here, what is kept here is the list.
    if (!given.length && this.whenceHere) this.dropKept(id, 'sources');
    if (JSON.stringify(given) === JSON.stringify(sourcesIn(n.get('sources')))) return;
    this.transact(() => {
      if (given.length) n.set('sources', given);
      else n.delete('sources');
    });
  },

  /** Adds sources to an element, after those it has. */
  addSourcesTo(this: Project, id: string, sources: readonly NewSource[]) {
    if (!sources.length) return;
    this.transact(() => {
      const ids = sources.map((s) => this.addSource(s));
      this.setSources(id, [...(this.node(id)?.sources ?? []), ...ids]);
    });
  },

  /**
   * An element joined to another: the one it is joined to keeps its own
   * sources and takes those of the other after them, and what is known of
   * the other where it knows nothing itself.
   */
  joinSources(this: Project, into: string, from: string) {
    const a = this.node(into);
    const b = this.node(from);
    if (!a || !b) return;
    this.transact(() => {
      this.setSources(into, [...a.sources, ...b.sources]);
      if (!Object.keys(a.about).length && Object.keys(b.about).length) this.setAbout(into, b.about);
    });
  },

  /** An element divided: the part made an element of its own has the sources of the whole, and what is known of it. */
  shareSources(this: Project, from: string, to: string) {
    const a = this.node(from);
    if (!a) return;
    this.transact(() => {
      this.setSources(to, a.sources);
      if (Object.keys(a.about).length) this.setAbout(to, a.about);
    });
  },

  /** What is known of an element: what was said of it when it was made of something that came. */
  setAbout(this: Project, id: string, about: About) {
    const n = this.yNodes.get(id);
    if (!(n instanceof Y.Map)) return;
    const clean = aboutOf(about);
    if (!Object.keys(clean).length && this.whenceHere) this.dropKept(id, 'about');
    this.transact(() => {
      if (Object.keys(clean).length) n.set('about', clean);
      else n.delete('about');
    });
  },
};
