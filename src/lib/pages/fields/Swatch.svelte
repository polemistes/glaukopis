<script lang="ts">
  /**
   * A small square of a colour or a shading, or of an image as a ground, on squares of two shades so that what shows
   * through it is seen; crossed where there is none.
   */
  import { pictures } from '$lib/files/pictures.svelte';
  import { groundImageRead } from '$lib/project/model/changing/grounds';
  import { groundDrawn, type Colours } from './colours';

  interface Props {
    /** The colour as it is said, or nothing. */
    said: string | null;
    colours: Colours;
    size?: number;
  }

  let { said, colours, size = 14 }: Props = $props();

  const image = $derived(said === null ? null : groundImageRead(said));
  const url = $derived(image && pictures.of(image.file, image.extension, true).url);
  const ground = $derived(said === null ? null : groundDrawn(said, colours));
</script>

<span
  class="swatch"
  class:none={ground === null && !image}
  style:width="{size}px"
  style:height="{size}px"
  aria-hidden="true"
>
  {#if image}
    <span
      class="image"
      style:background-image={url && `url("${url}")`}
      style:background-size={image.fit === 'whole' ? 'contain' : 'cover'}
      style:opacity={image.opacity}
    ></span>
  {:else}
    <span style:background={ground}></span>
  {/if}
</span>

<style>
  .swatch {
    display: inline-block;
    flex: none;
    overflow: hidden;
    border-radius: 3px;
    background: repeating-conic-gradient(#c9c9c9 0 25%, #fff 0 50%) 0 0 / 8px 8px;
    /* A line about it that is seen on white and on black alike, over the colour. */
    box-shadow: inset 0 0 0 1px rgba(128, 128, 128, 0.55);
  }
  .swatch > span {
    display: block;
    height: 100%;
    border-radius: inherit;
    box-shadow: inset 0 0 0 1px rgba(128, 128, 128, 0.55);
  }
  .swatch > .image {
    background: center / cover no-repeat;
  }
  .none {
    background: linear-gradient(
      to top right,
      transparent calc(50% - 0.75px),
      var(--danger) calc(50% - 0.75px) calc(50% + 0.75px),
      transparent calc(50% + 0.75px)
    );
  }
</style>
