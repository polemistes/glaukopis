<script lang="ts">
  /**
   * The boxes of a page that wait for an image or an element (sketch 35): a
   * dashed frame each, with what is to be dragged into it. In the window
   * alone: nothing of it is printed, and no text goes round it. What is
   * dragged onto it, or chosen in its bar where it is pressed, fills it; the
   * frame takes no press of its own, which goes to the page under it.
   */
  import FileText from '@lucide/svelte/icons/file-text';
  import Image from '@lucide/svelte/icons/image';
  import type { Waiting } from '$lib/api/pages';
  import { t } from '$lib/i18n';

  interface Props {
    waits: readonly Waiting[];
    /** So many pixels a point is shown as. */
    scale: number;
  }

  let { waits, scale }: Props = $props();
</script>

{#each waits as box (box.name)}
  <div
    class="waiting"
    data-waits={box.waits}
    data-waiting={box.name}
    style:left="{box.x * scale}px"
    style:top="{box.y * scale}px"
    style:width="{box.width * scale}px"
    style:height="{box.height * scale}px"
    style:transform={box.turn ? `rotate(${box.turn}deg)` : null}
  >
    {#if box.waits === 'image'}<Image size={16} />{:else}<FileText size={16} />{/if}
    <span>{t(box.waits === 'image' ? 'pages-waits-image' : 'pages-waits-element')}</span>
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
</style>
