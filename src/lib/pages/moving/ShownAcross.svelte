<script lang="ts">
  /**
   * A box dragged onto another page than its own, where it would stand there
   * (`across.ts`): drawn over the pages, since a page shows nothing past its
   * edges. With where it stands, said from that page's margins.
   */
  import type { Laid } from '../laid';
  import type { Shown } from './across';

  interface Props {
    shown: Shown;
    laid: Laid;
    /** So many pixels a point is shown as. */
    scale: number;
  }

  let { shown, laid, scale }: Props = $props();

  const i = $derived(shown.page - 1);
</script>

{#if laid.tops[i] !== undefined}
  <div
    class="ghost"
    data-dragged-to
    data-dragged-onto={shown.page}
    style:left="{laid.lefts[i] + shown.rect.x * scale}px"
    style:top="{laid.tops[i] + shown.rect.y * scale}px"
    style:width="{shown.rect.width * scale}px"
    style:height="{shown.rect.height * scale}px"
  >
    {#if shown.told}<span class="told" data-dragged-told>{shown.told}</span>{/if}
  </div>
{/if}

<style>
  /* As what is dragged on its own page is shown (`Dragged.svelte`). */
  .ghost {
    --mark: #3f7174;
    position: absolute;
    box-sizing: border-box;
    border: 1px dashed var(--mark);
    background: color-mix(in srgb, var(--mark) 10%, transparent);
    pointer-events: none;
  }
  .told {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    padding: 1px 6px;
    border-radius: 3px;
    background: var(--mark);
    color: #fff;
    font-size: 11px;
    white-space: nowrap;
  }
</style>
