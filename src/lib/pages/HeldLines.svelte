<script lang="ts">
  /**
   * The edges of a page that what is drawn or dragged holds on to (`snapping.ts`), as thin lines over
   * all of it.
   */
  import type { Edges } from './snapping';

  interface Props {
    /** Where they are on the page, in points. */
    lines: Edges;
    /** Where the page is, in pixels of what these stand in. */
    page: { left: number; top: number; width: number; height: number };
    /** So many pixels a point is shown as. */
    scale: number;
  }

  let { lines, page, scale }: Props = $props();
</script>

{#each lines.xs as x (x)}
  <div
    class="line"
    data-held-x
    style:left="{page.left + x * scale}px"
    style:top="{page.top}px"
    style:height="{page.height}px"
  ></div>
{/each}
{#each lines.ys as y (y)}
  <div
    class="line lying"
    data-held-y
    style:left="{page.left}px"
    style:top="{page.top + y * scale}px"
    style:width="{page.width}px"
  ></div>
{/each}

<style>
  /* The page is white in every colour of the window, as in `Marked.svelte`. */
  .line {
    position: absolute;
    box-sizing: border-box;
    width: 0;
    border-left: 1px dashed #c0504d;
    pointer-events: none;
  }
  .line.lying {
    height: 0;
    border-left: none;
    border-top: 1px dashed #c0504d;
  }
</style>
