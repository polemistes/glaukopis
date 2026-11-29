/**
 * Snippets and stacks going into a map as elements
 * (`docs/plans/snippets-and-stacks.md`, stage 4, *Into a map*): dropped
 * among elements, what is dragged is an element; dropped in a text, it is
 * text (`out.ts`).
 *
 * A snippet is read as an element with the snippet's name, and as its text
 * the snippet's text, or of an image snippet the figure of its picture; a
 * stack as an element with its name, its text the texts of its snippets one
 * after another, and an element under it for each stack in it, the same way
 * down. They are read into the form another project's elements are carried
 * in (`project/model/portable.ts`), so that what a map takes from Snippets
 * is what it takes from another map, and made there by `makePortable`.
 *
 * Text arrives as text, as it does in a text: nothing made a quotation,
 * nothing cited, no reference made. A picture becomes a file of the library
 * first, with where it came from. The elements are of no kind, and nothing
 * of what is known of a snippet (`about`) goes with them; the links among
 * what is dragged go as links between the elements. The snippets and stacks
 * stay, and say where they went.
 */

import { t } from '$lib/i18n';
import { keepReference } from '$lib/editor/references.svelte';
import { lookOf } from '$lib/project/model/changing/links';
import {
  makePortable,
  type Place,
  type Portable,
  type PortableElement,
} from '$lib/project/model/portable';
import type { Project } from '$lib/project/model/project.svelte';
import type { Block, Inline } from '$lib/project/model/text';
import { notifyError } from '$lib/ui/toast.svelte';
import type { SnippetTree } from './tree/snippets.svelte';
import { eachInline } from './model/pieces';
import type { Went } from './model/types';
import { theSnippets } from './tree/open.svelte';
import { blocksOfSnippet, idOf, picturesIntoLibrary, plainBlocks, withoutPictures } from './out';

/** Snippets and stacks read as elements, with which element each went into. */
export interface ReadAsElements {
  carried: Portable;
  /**
   * For each snippet and stack read, the id in `carried` of the element it
   * went into: its own, or of a snippet that lies in a stack, the stack's,
   * whose text it is part of.
   */
  into: Map<string, string>;
}

/**
 * The snippets and stacks dragged that stand at the top of what is
 * dragged, in their order: one that lies in a stack dragged with it goes
 * with the stack, and each goes once.
 */
export function topmostDragged(notebook: SnippetTree, ids: readonly string[]): string[] {
  const given = new Set(ids);
  const within = (id: string) => {
    let up = notebook.snippet(id)?.in ?? notebook.stacks.get(id)?.in ?? null;
    const seen = new Set<string>();
    while (up && !seen.has(up)) {
      if (given.has(up)) return true;
      seen.add(up);
      up = notebook.stacks.get(up)?.in ?? null;
    }
    return false;
  };
  const out: string[] = [];
  for (const id of ids)
    if (!out.includes(id) && (notebook.snippet(id) || notebook.stacks.has(id)) && !within(id))
      out.push(id);
  return out;
}

/** A name as the name of an element holds it. */
function nameOf(name: string): Inline[] {
  return name ? [{ kind: 'text', text: name, marks: {} }] : [];
}

/**
 * Reads snippets and stacks as elements, in the order given. The pictures
 * they show are first put among the library's files, with where they came
 * from; one that could not be is left out, and said.
 */
export async function readAsElements(
  notebook: SnippetTree,
  ids: readonly string[],
): Promise<ReadAsElements> {
  const tops = topmostDragged(notebook, ids);

  // The blocks of each snippet, read once; the pictures of all of them put in the library at once.
  const blocks = new Map<string, Block[]>();
  const seen = new Set<string>();
  const gather = (id: string) => {
    if (seen.has(id)) return;
    seen.add(id);
    const snippet = notebook.snippet(id);
    if (snippet) {
      blocks.set(id, blocksOfSnippet(snippet));
      return;
    }
    const stack = notebook.stacks.get(id);
    if (!stack) return;
    for (const s of stack.snippets) gather(s);
    for (const s of stack.stacks) gather(s);
  };
  for (const id of tops) gather(id);
  const failed = await picturesIntoLibrary(notebook, [...blocks.values()].flat());
  const textOf = (id: string) => plainBlocks(withoutPictures(blocks.get(id) ?? [], failed)).blocks;

  const into = new Map<string, string>();
  const read = (id: string, path: Set<string>): PortableElement | null => {
    const snippet = notebook.snippet(id);
    if (snippet) {
      into.set(id, id);
      return {
        id,
        name: nameOf(snippet.name || snippet.begins),
        text: textOf(id),
        facts: {},
        children: [],
      };
    }
    const stack = notebook.stacks.get(id);
    // A ring of stacks, which the rules of reading break, is not followed round.
    if (!stack || path.has(id)) return null;
    const down = new Set(path).add(id);
    into.set(id, id);
    const text: Block[] = [];
    for (const s of stack.snippets) {
      if (!notebook.snippet(s)) continue;
      into.set(s, id);
      text.push(...textOf(s));
    }
    return {
      id,
      name: nameOf(stack.name || t('notebook-stack')),
      text,
      facts: {},
      children: stack.stacks.flatMap((s) => read(s, down) ?? []),
    };
  };
  const elements = tops.flatMap((id) => read(id, new Set()) ?? []);

  const links: Portable['links'] = [];
  for (const l of notebook.links) {
    const from = into.get(l.from);
    const to = into.get(l.to);
    if (from && to && from !== to) links.push({ from, to, ...lookOf(l) });
  }

  return {
    carried: { elements, links, kinds: [], passageKinds: [], references: [] },
    into,
  };
}

/** The ids the elements carried were made with, by the ids they had: the topmost as made, those under them as they stand. */
function madeIds(project: Project, carried: Portable, made: string[]): Map<string, string> {
  const tree = project.tree();
  const out = new Map<string, string>();
  const walk = (list: PortableElement[], ids: readonly string[]) =>
    list.forEach((e, i) => {
      const id = ids[i];
      if (!id) return;
      out.set(e.id, id);
      walk(e.children, tree.children.get(id) ?? []);
    });
  walk(carried.elements, made);
  return out;
}

/** The works cited in the texts carried, each once. */
function citedIn(carried: Portable): Set<string> {
  const out = new Set<string>();
  const visit = (list: PortableElement[]) => {
    for (const e of list) {
      eachInline(e.text, (i) => {
        if (i.kind === 'citation') for (const item of i.items) out.add(item.id);
      });
      visit(e.children);
    }
  };
  visit(carried.elements);
  return out;
}

/**
 * Makes snippets and stacks elements of a project at a place, as elements
 * carried from another project are made there: one step of undo. Each
 * snippet and stack read says where it went. Returns the ids of the
 * topmost made.
 */
export async function snippetsIntoMap(
  project: Project,
  ids: readonly string[],
  place: Place,
): Promise<string[]> {
  try {
    const notebook = await theSnippets.open();
    const { carried, into } = await readAsElements(notebook, ids);
    if (!carried.elements.length || !project.node(place.under)) return [];
    project.checkpoint();
    const made = makePortable(project, carried, place);
    project.checkpoint();
    if (!made.length) return [];
    for (const id of citedIn(carried)) if (!project.refs.has(id)) void keepReference(project, id);

    const elements = madeIds(project, carried, made);
    const names = new Map<string, string>();
    const name = (list: PortableElement[]) => {
      for (const e of list) {
        names.set(e.id, e.name.map((i) => (i.kind === 'text' ? i.text : '')).join(''));
        name(e.children);
      }
    };
    name(carried.elements);
    const projectId = idOf(project);
    const told: [string, Omit<Went, 'when'>][] = [];
    for (const [id, element] of into) {
      const madeAs = elements.get(element);
      if (!madeAs) continue;
      told.push([
        id,
        {
          what: 'element',
          ...(projectId ? { project: projectId } : {}),
          ...(project.name ? { name: project.name } : {}),
          element: madeAs,
          ...(names.get(element) ? { called: names.get(element) } : {}),
        },
      ]);
    }
    notebook.wentAll(told);
    return made;
  } catch (error) {
    notifyError(t('notebook-pane-not-into-map'), error);
    return [];
  }
}
