/**
 * A map of the library, or of one collection: the collections as elements,
 * nested as they are, and under each the references it holds, every one an
 * element whose text is a citation of it. It is made as a branch under an
 * element of a project; a document made of it has the
 * bibliography follow from the citations.
 */

import type { Collection, Summary } from '$lib/api/library';
import { t } from '$lib/i18n';
import { writeBody, writeName } from '$lib/project/model/blocks';
import { paragraph } from '$lib/project/model/text';
import type { Project } from '$lib/project/model/project.svelte';
import type { SortKey } from '$lib/api/arrangement';
import { sortEntries } from '$lib/references/library.svelte';

/** An element of the map to be: a collection, or a reference. */
export interface Part {
  /** The place in the list of the part this stands under; 0 is the top of the branch. */
  under: number;
  title: string;
  /** The reference it stands for, where it is one. */
  reference?: string;
}

export interface Plan {
  name: string;
  parts: Part[];
  /** The ids of the references in it, each once. */
  cited: string[];
  collections: number;
  references: number;
}

/** "Nagy 1979 The Best of the Achaeans", as the list shows it. */
export function elementName(entry: Summary): string {
  return [entry.authors, entry.year, entry.title || t('library-untitled')]
    .filter(Boolean)
    .join(' ');
}

/**
 * Lays the map out. `root` is the collection the map is of, or null for the
 * whole library; the references that are in none of the collections shown
 * stand under the top.
 */
export function planMap(
  name: string,
  root: Collection | null,
  collections: Collection[],
  entries: Summary[],
  sort: { key: SortKey; descending: boolean } = { key: 'authors', descending: false },
): Plan {
  const byId = new Map(entries.map((e) => [e.id, e]));
  const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });
  const parts: Part[] = [{ under: 0, title: name }];
  const cited = new Set<string>();
  let shown = 0;

  const references = (ids: string[], under: number) => {
    const held = ids.flatMap((id) => {
      const e = byId.get(id);
      return e ? [e] : [];
    });
    for (const e of sortEntries(held, sort.key, sort.descending)) {
      parts.push({ under, title: elementName(e), reference: e.id });
      cited.add(e.id);
    }
  };
  const walk = (parent: string | null, under: number) => {
    const children = collections
      .filter((c) => (c.parent ?? null) === parent)
      .sort((a, b) => collator.compare(a.name, b.name));
    for (const c of children) {
      parts.push({ under, title: c.name });
      shown++;
      const at = parts.length - 1;
      references(c.entries, at);
      walk(c.id, at);
    }
  };

  if (root) {
    references(root.entries, 0);
    walk(root.id, 0);
  } else {
    // Those in no collection at all stand under the top.
    const inSome = new Set(collections.flatMap((c) => c.entries));
    references(
      entries.filter((e) => !inSome.has(e.id)).map((e) => e.id),
      0,
    );
    walk(null, 0);
  }
  return {
    name,
    parts,
    cited: [...cited],
    collections: shown,
    references: parts.filter((p) => p.reference).length,
  };
}

/** The map, named: the name is its top's, and the project's where one is made for it. */
export function withName(plan: Plan, name: string): Plan {
  const [top, ...rest] = plan.parts;
  return { ...plan, name, parts: [{ ...top, title: name }, ...rest] };
}

/**
 * Makes the map as a branch under an element of the project, in one step
 * that undo takes back as one. Returns the element at the top of the
 * branch, or nothing where the element to make it under is not there.
 */
export function makeLibraryMap(project: Project, under: string, plan: Plan): string | null {
  project.checkpoint();
  const made = project.buildBranch(under, plan.name, plan.parts, (i, title, body) => {
    const part = plan.parts[i];
    writeName(title, [{ kind: 'text', text: part.title, marks: {} }]);
    if (part.reference) {
      writeBody(body, [
        paragraph([{ kind: 'citation', items: [{ id: part.reference }], mode: 'normal' }]),
      ]);
    }
  });
  project.checkpoint();
  return made?.top ?? null;
}
