/**
 * The hooks the e2e scripts reach the phone's page by
 * (`window.__glaukopisPhone`), set only where the harness asked for hooks
 * (`shell/testing.ts`). Each acts through the model, as the page does, and
 * each is one step of undo. `back` is what Android's Back does, which a
 * computer has no key for; `asked` answers as if the Android part had said
 * what was asked of the page. `stack` makes a stack of snippets, which the
 * phone itself never makes, and `held` and `lies` say what lies in a stack and
 * in which stack a snippet lies, for the scripts to read what the page
 * changed. A snippet adds `picture` and `file` to the same object (one and the
 * same), which make an image snippet of a picture beside the snippet in view,
 * as Picture does, and refuse a file that is no picture (`SnippetView.svelte`).
 * `camera` puts a camera of the script's own in the camera screen.
 */

import type { Notebook } from '$lib/notebook/model/notebook.svelte';
import { theNotebook } from '$lib/notebook/open.svelte';
import { aboutOf } from '$lib/notebook/whence.svelte';
import { testHook } from '$lib/shell/testing';
import { answer, type Asked } from './asked';
import { cameras, forgetSystemCamera, openWebCamera, scriptCamera } from './camera';
import { places } from './places.svelte';

/** What a snippet is made with by the hook. */
export interface MadeSnippet {
  name?: string;
  words?: string;
  box?: string;
  tags?: string[];
  /** A page of the web it came from, as its source. */
  source?: { url: string; title: string };
}

/** The notebook, which a hook needs read. */
function read(): Notebook {
  const notebook = theNotebook.current;
  if (!notebook) throw new Error('the notebook is not read yet');
  return notebook;
}

/** A change to the notebook in one step of undo. */
function step<T>(notebook: Notebook, change: () => T): T {
  notebook.checkpoint();
  const done = change();
  notebook.checkpoint();
  return done;
}

/** The hooks, as they are set on `window`. */
export const phoneHooks = {
  /** Makes a box, and gives its id. */
  box(name: string): string {
    const notebook = read();
    return step(notebook, () => notebook.addBox(name));
  },
  /** Makes a text snippet, its words each line a paragraph, and gives its id; named by the time where no name is given, and with a page of the web as its source where one is given. */
  note(made: MadeSnippet): string {
    const notebook = read();
    return step(notebook, () => {
      const source = made.source
        ? notebook.addSource({ sort: 'web', ...made.source, read: new Date().toISOString() })
        : null;
      const id = notebook.addTextSnippet({
        name: made.name,
        box: made.box,
        tags: made.tags,
        sources: source ? [source] : [],
        about: aboutOf('written'),
      });
      if (made.words) notebook.addText(id, made.words);
      return id;
    });
  },
  /** Makes a stack of snippets, in the order given, named where a name is given, and gives its id. */
  stack(snippets: string[], name?: string): string {
    const notebook = read();
    const id = notebook.stack(snippets);
    if (!id) throw new Error('none of the snippets is there to make a stack of');
    if (name) notebook.renameStack(id, name);
    return id;
  },
  /** What lies directly in a stack, by id: its snippets and its stacks, in their order; none where it is not there. */
  held(stack: string): { snippets: string[]; stacks: string[] } | null {
    const held = read().stacks.get(stack);
    return held ? { snippets: [...held.snippets], stacks: [...held.stacks] } : null;
  },
  /** The stack a snippet lies in, by id; none where it lies loose or is not there. */
  lies(snippet: string): string | null {
    return read().snippet(snippet)?.in ?? null;
  },
  /** Deletes a snippet. */
  remove(snippet: string): void {
    const notebook = read();
    step(notebook, () => notebook.deleteSnippets([snippet]));
  },
  /**
   * Puts a camera of the script's own in the place of the web view's, whose
   * photographs are `longest` pixels on their longest side; the web view's
   * own again where none is given. Whether the camera was found too small
   * before is forgotten either way.
   */
  camera(longest?: number | null): void {
    forgetSystemCamera();
    cameras.open = longest ? scriptCamera(longest) : openWebCamera;
  },
  /** Android's Back. */
  back(): void {
    places.back();
  },
  /** Answers what the Android part would say was asked: the things shared into the inbox with their apps, and whether a new snippet is asked for. */
  asked(asked: Partial<Asked>): Promise<void> {
    return answer({ kept: asked.kept ?? {}, note: asked.note ?? false });
  },
};

/** Sets the hooks, where the harness asked for them. */
export function setPhoneHooks() {
  testHook('__glaukopisPhone', { ...phoneHooks });
}
