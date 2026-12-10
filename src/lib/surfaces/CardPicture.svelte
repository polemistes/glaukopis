<script lang="ts">
  /**
   * The picture a card is, where the text of its element is one picture and
   * nothing else: shown whole, never cropped, as large as its card lets it
   * be. How large it is of itself it tells once it is shown
   * (`surface/shapes.svelte.ts`), so that its card is as high as the picture.
   */
  import Thumb from '$lib/files/Thumb.svelte';
  import type { Project } from '$lib/project/model/project.svelte';
  import { pictureShown } from '$lib/surface/shapes.svelte';

  interface Props {
    project: Project;
    id: string;
    alt?: string;
  }

  let { project, id, alt = '' }: Props = $props();

  let frame = $state<HTMLDivElement>();
  const picture = $derived.by(() => {
    void project.node(id);
    return project.pictureOf(id);
  });

  $effect(() => {
    if (!frame || !picture) return;
    const el = frame;
    const hash = picture.hash;
    const tell = () => {
      const img = el.querySelector('img');
      if (img?.naturalWidth && img.naturalHeight)
        pictureShown(hash, img.naturalWidth, img.naturalHeight);
    };
    tell();
    el.addEventListener('load', tell, true);
    return () => el.removeEventListener('load', tell, true);
  });
</script>

<div bind:this={frame} class="picture" data-card-picture>
  {#if picture}
    <Thumb hash={picture.hash} extension={picture.extension} {alt} fill />
  {/if}
</div>

<style>
  .picture {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    padding: 4px;
  }
</style>
