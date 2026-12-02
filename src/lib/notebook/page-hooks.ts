/**
 * The hooks the e2e scripts reach Snippets' page by (`shell/testing.ts`):
 * files handed in as the system's dialog would hand them, notes of other
 * programs to import, snippets by the hundred and a stack of them, and what
 * the document holds as the page reads it. Set only where the harness asked
 * for hooks.
 */

import { aboutOf } from './whence.svelte';
import type { SnippetTree } from './tree/snippets.svelte';

export interface PageHookOptions {
  notebook: () => SnippetTree | null;
  takeIn: (paths: string[]) => Promise<string[]>;
  importNotes: (path: string) => void;
}

export function pageHooks(o: PageHookOptions) {
  return {
    addFiles: (paths: string[]) => o.takeIn(paths),
    importNotes: (path: string) => o.importNotes(path),
    // Snippets by the hundred at once, and a stack of them, for the scripts that hold a long stack to be opened and scrolled;
    // with words of their own, numbered as their names are, where words are given, in the folder given.
    makeSnippets: (count: number, name = 'Snippet', words = '', box?: string) => {
      const nb = o.notebook();
      if (!nb) return [];
      const first = Date.now();
      return nb.transact(() =>
        Array.from({ length: count }, (_, i) => {
          const id = nb.addTextSnippet({
            name: `${name} ${i + 1}`,
            made: new Date(first + i).toISOString(),
            about: aboutOf('written'),
            ...(box ? { box } : {}),
          });
          if (words) nb.addText(id, `${words} ${i + 1}`);
          return id;
        }),
      );
    },
    stack: (ids: string[], name = '') => {
      const id = o.notebook()?.stack(ids) ?? null;
      if (id && name) o.notebook()?.renameStack(id, name);
      return id;
    },
    // What the document holds, read as the page reads it, for the scripts that look at what old notes became.
    read: () => {
      const nb = o.notebook();
      if (!nb) return null;
      return {
        snippets: nb.list.map((s) => ({
          id: s.id,
          kind: s.kind,
          name: s.name,
          in: s.in,
          box: s.box,
          sources: s.sources,
          image: s.image,
          first: s.first,
          about: s.about,
          words: s.words,
          tags: s.tags,
          went: s.went,
          at: s.at,
        })),
        stacks: [...nb.stacks.values()].map((s) => ({
          id: s.id,
          name: s.name,
          box: s.box,
          in: s.in,
          snippets: s.snippets,
          stacks: s.stacks,
          went: s.went,
          at: s.at,
        })),
        toFiles: nb.toFiles,
        boxes: nb.boxes.map((b) => ({ id: b.id, name: b.name })),
        receiving: nb.receiving,
        links: nb.links.length,
        // The files the snippets hold, with the words read in them and what they were made from, and the sources.
        files: Object.fromEntries(
          [...nb.files].map(([hash, f]) => [hash, { text: f.text, madeFrom: f.madeFrom }]),
        ),
        sources: [...nb.sources.values()],
      };
    },
  };
}
