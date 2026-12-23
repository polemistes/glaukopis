<script lang="ts">
  /**
   * The editor of an image, drawn: its row of controls, and
   * the image showing the edit over a lighter copy, with the frame of the
   * crop, the line that splits a double page and the level lines of the
   * straightening over it. What it knows and does is `ImageEditing`'s; where
   * it stands is whoever shows it: a side of files, or beside the surface of
   * Snippets (the plan of the surface anew, part 5).
   */
  import type { Snippet } from 'svelte';
  import CropFrame from './CropFrame.svelte';
  import EditRow from './EditRow.svelte';
  import type { ImageEditing } from './image-editing.svelte';
  import ImageView from './ImageView.svelte';
  import SplitLine from '$lib/pictures/SplitLine.svelte';
  import StraightGuides from '$lib/pictures/StraightGuides.svelte';
  import type { ImageSource } from './viewers.svelte';

  interface Props {
    editor: ImageEditing;
    /** Where the image is read from. */
    source: ImageSource;
    name: string;
    zoom: number | null;
    onzoom: (zoom: number | null) => void;
    /** Whether Keep for all is offered, and what it is called. */
    keepsForAll?: boolean;
    keepAllLabel?: string;
    /** Drawn over the image besides, the size of the frame that shows. */
    children?: Snippet;
    /** The view of the image, for its zoom. */
    view?: ImageView;
  }

  let {
    editor,
    source,
    name,
    zoom,
    onzoom,
    keepsForAll = false,
    keepAllLabel = '',
    children,
    view = $bindable(),
  }: Props = $props();

  const editing = $derived(editor.editing);
</script>

{#if editing}
  <EditRow
    edit={editing.edit}
    facts={editing.facts}
    cropping={editing.cropping}
    keeping={editing.keeping}
    forSnippet={!!editing.snippet}
    {keepsForAll}
    {keepAllLabel}
    splitting={editing.split}
    finding={editing.finding}
    onfind={() => editor.findAngle()}
    ongrid={(on) => editing && (editing.adjusting = on)}
    onchange={(edit) => editor.change(edit)}
    oncropping={(on) => editor.setCropping(on)}
    onsplitting={(on) => editor.setSplitting(on)}
    onsplit={(split) => editor.changeSplit(split)}
    onkeep={() => void editor.keep()}
    onkeepall={() => void editor.keepForAll()}
    oncancel={() => void editor.cancel()}
  />
  <ImageView
    bind:this={view}
    {source}
    size={[editing.facts.width, editing.facts.height]}
    {name}
    {zoom}
    {onzoom}
    edit={editing.edit}
    previewUrl={editing.preview}
  >
    {#if editing.cropping || editing.edit.crop}
      <CropFrame
        crop={editing.edit.crop ?? { x: 0, y: 0, width: 1, height: 1 }}
        active={editing.cropping && !editing.keeping}
        onchange={(crop) => editor.changeCrop(crop)}
      />
    {/if}
    {#if editing.split}
      <SplitLine
        at={editing.split.at}
        cut={editing.split.cut}
        leftFirst={editing.split.leftFirst}
        active={!editing.keeping}
        onchange={(at) => editing.split && editor.changeSplit({ ...editing.split, at })}
      />
    {/if}
    {#if editing.adjusting}<StraightGuides />{/if}
    {@render children?.()}
  </ImageView>
{/if}
