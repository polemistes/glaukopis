<script lang="ts">
  /**
   * The boxes of a page of which nothing is seen on paper: a dashed frame each, so
   * that they are found again. One that waits for an image or an element has in it
   * what is to be dragged there, beside its sign where it is low, and is at least a
   * line high, as one that is as high as its text has no height yet. In the window
   * alone: nothing of it is printed. The frame takes no press of its own, which goes
   * to the page under it.
   */
  import FileText from '@lucide/svelte/icons/file-text';
  import Image from '@lucide/svelte/icons/image';
  import type { Waiting } from '$lib/api/pages';
  import { t } from '$lib/i18n';

  interface Props {
    waits: readonly Waiting[];
    /** So many pixels a point is shown as. */
    scale: number;
    /** What a box is for is not said in it: on a page laid by hand it is chosen there (`designs/Designing.svelte`). */
    bare?: boolean;
  }

  let { waits, scale, bare = false }: Props = $props();

  /** How high the frame is, in pixels, for the words to stand under the sign. */
  const UNDER = 48;
</script>

{#each waits as box (box.name)}
  {@const high = box.height * scale}
  <div
    class="waiting"
    class:low={box.waits && !bare && high < UNDER}
    class:bare={!box.waits}
    data-waits={box.waits}
    data-waiting={box.waits ? box.name : undefined}
    data-bare={box.waits ? undefined : box.name}
    style:left="{box.x * scale}px"
    style:top="{box.y * scale}px"
    style:width="{box.width * scale}px"
    style:height="{high}px"
    style:transform={box.turn ? `rotate(${box.turn}deg)` : null}
  >
    {#if box.waits && !bare}
      {#if box.waits === 'image'}<Image size={16} />{:else}<FileText size={16} />{/if}
      <span>{t(box.waits === 'image' ? 'pages-waits-image' : 'pages-waits-element')}</span>
    {/if}
  </div>
{/each}

<style>
  /* The page is white in every colour of the window, as in `Marked.svelte`. */
  .waiting {
    position: absolute;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 4px;
    overflow: hidden;
    border: 1px dashed rgba(63, 113, 116, 0.8);
    background: rgba(63, 113, 116, 0.06);
    color: rgb(47, 90, 93);
    font-size: 12px;
    line-height: 1.3;
    text-align: center;
    pointer-events: none;
  }
  .low {
    flex-direction: row;
    min-height: 20px;
    padding: 0 4px;
    white-space: nowrap;
  }
  .low > :global(svg) {
    flex: none;
  }
  .low span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .bare {
    border-color: rgba(63, 113, 116, 0.45);
    background: none;
  }
</style>
