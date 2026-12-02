<script lang="ts">
  /**
   * The picture of a snippet edited beside the surface of Snippets, or beside
   * its list (the plan of the surface anew, part 5): the editor of images
   * (`viewer/ImageEditor.svelte`) where a snippet opened stands, so that the
   * window does not leave Snippets and the surface stays as it was. Editing
   * begins at once; *Keep* puts the edited picture in the place of the first,
   * or, split, makes it two in its place, the second beside the first on the
   * surface; *Keep for all* does so for every picture of the stack it lies
   * in. Kept or left, the snippet is chosen again (`ondone`).
   */
  import { onMount } from 'svelte';
  import { filePath } from '$lib/api/files';
  import { files } from '$lib/files/store.svelte';
  import {
    keepAllLabelOf,
    keepsForAllOf,
    putForAll,
    putKept,
    putSplit,
  } from '$lib/pictures/edit-image.svelte';
  import type { Project } from '$lib/project/model/project.svelte';
  import { testHook } from '$lib/shell/testing';
  import Spinner from '$lib/ui/Spinner.svelte';
  import ImageEditor from '$lib/viewer/ImageEditor.svelte';
  import { ImageEditing } from '$lib/viewer/image-editing.svelte';
  import type { ImageSource } from '$lib/viewer/viewers.svelte';

  interface Props {
    project: Project;
    /** The element whose picture is edited. */
    snippet: string;
    /** The file its picture is. */
    file: string;
    /** The editing is over: the snippet to be chosen again, the first of two where it was split. */
    ondone: (id: string) => void;
  }

  let { project, snippet, file, ondone }: Props = $props();

  // svelte-ignore state_referenced_locally
  let shown = $state(file);
  let source = $state<ImageSource | null>(null);
  let zoom = $state<number | null>(null);

  const editor = new ImageEditing(() => ({
    replaced: (hash) => (shown = hash),
    kept: async (made) => {
      await putKept(project, snippet, made);
      ondone(snippet);
    },
    keptSplit: async (halves) => {
      const made = await putSplit(project, snippet, halves);
      ondone(made?.[0] ?? snippet);
    },
    keptForAll: async (edit) => {
      const done = await putForAll(project, snippet, edit);
      if (done) ondone(snippet);
      return done;
    },
    left: () => ondone(snippet),
  }));

  // The path of the file shown, read anew where a smaller copy takes its place.
  $effect(() => {
    const hash = shown;
    void filePath(hash).then((path) => {
      if (shown === hash) source = { path };
    });
  });

  onMount(() => {
    void editor.begin(shown, snippet).then((began) => {
      if (!began) ondone(snippet);
    });
    testHook(
      '__glaukopisImageEditing',
      editor.hooks(async () => {}),
    );
    return () => {
      editor.end();
      testHook('__glaukopisImageEditing', undefined);
    };
  });

  function onkeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !editor.editing || editor.asking || event.defaultPrevented)
      return;
    if (document.querySelector('dialog[open]')) return;
    event.preventDefault();
    void editor.cancel();
  }
</script>

<svelte:window {onkeydown} />

<div class="picture-beside" data-picture-beside={snippet}>
  {#if editor.editing && source}
    <ImageEditor
      {editor}
      {source}
      name={files.get(shown)?.name ?? ''}
      {zoom}
      onzoom={(z) => (zoom = z)}
      keepsForAll={keepsForAllOf(project, snippet)}
      keepAllLabel={keepAllLabelOf(project, snippet)}
    />
  {:else}
    <div class="centre"><Spinner size={20} /></div>
  {/if}
</div>

<style>
  .picture-beside {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    height: 100%;
    background: var(--canvas);
  }
  .centre {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }
</style>
