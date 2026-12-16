<script lang="ts">
  /**
   * The borders of all boxes of one page, a thin line round each (`borders.ts`),
   * over what is on it. In the window alone; nothing of it is printed.
   */
  import type { PageMap } from '$lib/api/pages';
  import { bordersOf } from './borders';

  interface Props {
    map: PageMap;
    /** So many pixels a point is shown as. */
    scale: number;
  }

  let { map, scale }: Props = $props();

  const borders = $derived(bordersOf(map));
</script>

{#each borders as border, i (i)}
  <div
    class="border"
    class:empty={border.empty}
    data-border={border.name}
    data-border-empty={border.empty ? '' : undefined}
    style:left="{border.x * scale}px"
    style:top="{border.y * scale}px"
    style:width="{border.width * scale}px"
    style:height="{border.height * scale}px"
    style:transform={border.turn ? `rotate(${border.turn}deg)` : null}
    aria-hidden="true"
  ></div>
{/each}

<style>
  /* The page is white in every colour of the window, as in `Marked.svelte`. */
  .border {
    position: absolute;
    box-sizing: border-box;
    border: 1px solid rgba(63, 113, 116, 0.55);
    pointer-events: none;
  }
  /* One that shows nothing here is told apart from one that does. */
  .border.empty {
    border-style: dashed;
  }
</style>
