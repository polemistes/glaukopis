<script lang="ts">
  /**
   * The editor of a line that a box prints itself, as unseen as that of a text (`Pen.svelte`): one line
   * of letters and fields, as the field in the panel has it (`../fields/fields-text.ts`). What is written
   * is said at once (`Writing.changed`), and undone as anything that is said of the pages.
   */
  import { baseKeymap } from 'prosemirror-commands';
  import { keymap } from 'prosemirror-keymap';
  import { EditorState } from 'prosemirror-state';
  import { EditorView } from 'prosemirror-view';
  import { onMount, untrack } from 'svelte';
  import { keysOfItsOwn } from '$lib/editor/base/keys';
  import { viewsByDom } from '$lib/editor/base/ui.svelte';
  import type { Project } from '$lib/project/model/project.svelte';
  import { showWords, wordsMoved, wordsRead } from '../fields/fields-text';
  import type { Writing } from './writing.svelte';

  interface Props {
    writing: Writing;
    project: Project;
    /** Which of the lines of the box it is. */
    line: number;
  }

  let { writing, project, line }: Props = $props();

  let el: HTMLDivElement;
  let view: EditorView | undefined;
  export const getView = () => view;

  const fields = $derived(writing.printed?.fields(line) ?? []);
  const words = $derived(writing.printed?.words(line));

  const done = (does: () => void) => () => {
    does();
    return true;
  };
  onMount(() => {
    const keys = keymap({
      'Mod-z': done(() => project.undo()),
      'Mod-y': done(() => project.redo()),
      'Shift-Mod-z': done(() => project.redo()),
      Escape: done(() => writing.leave()),
      // It is one line, which nothing comes after.
      Enter: done(() => {}),
      Tab: done(() => {}),
    });
    view = new EditorView(el, {
      state: EditorState.create({
        doc: wordsRead(words ?? '', fields),
        plugins: [keysOfItsOwn(), keys, keymap(baseKeymap)],
      }),
      dispatchTransaction(tr) {
        view!.updateState(view!.state.apply(tr));
        writing.changed(view!, [tr]);
      },
      attributes: { spellcheck: 'false' },
      ...wordsMoved(() => fields),
    });
    viewsByDom.set(view.dom, view);
    return () => view?.destroy();
  });

  // What was said elsewhere, in the panel or by undo, is what stands here too.
  $effect(() => {
    const now = words;
    untrack(() => {
      if (view && now !== undefined) showWords(view, now, fields);
    });
  });
</script>

<div bind:this={el}></div>
