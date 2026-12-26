<script lang="ts">
  /**
   * The cursor and what is marked, drawn over the picture of a page where the
   * letters stand on it, turned as their line is. Both are seen on any ground: under what
   * marks lies a veil of white, and round the cursor a line of it, of which nothing is seen on a
   * white page. Only on the screen: the pages themselves have nothing of it.
   */
  import type { PageMap } from '$lib/api/pages';
  import type { Writing } from './writing.svelte';

  interface Props {
    writing: Writing;
    map: PageMap;
    size: { width: number; height: number };
    /** So many pixels a point is shown as. */
    scale: number;
  }

  let { writing, map, size, scale }: Props = $props();

  const stand = $derived(writing.stand?.page === map.number ? writing.stand : null);

  /** What of this page is marked. */
  const lit = $derived(writing.litOn(map));

  /** The turns of a line about its points, the innermost first, as SVG says them. */
  const turned = (turns: readonly { turn: number; x: number; y: number }[]) =>
    turns.map(({ turn, x, y }) => `rotate(${turn} ${x} ${y})`).join(' ') || undefined;

  /** The cursor is as wide on the screen, however large the page is shown. */
  const wide = $derived(1.6 / scale);
</script>

{#if lit.length || stand}
  <svg
    class="written"
    viewBox="0 0 {size.width} {size.height}"
    preserveAspectRatio="none"
    aria-hidden="true"
    data-marked={lit.length || undefined}
  >
    {#each lit as one, i (i)}
      {@const { x, y, width, height } = one}
      {@const transform = turned(one.turns)}
      <rect class="veil" {x} {y} {width} {height} {transform} />
      <rect class="lit" {x} {y} {width} {height} {transform} />
    {/each}
    {#if stand && !lit.length}
      {#key writing.moves}
        <rect
          class="cursor"
          data-cursor
          x={stand.x - wide / 2}
          y={stand.y}
          width={wide}
          height={stand.height}
          transform={turned([...stand.turns].reverse().map(([x, y, turn]) => ({ x, y, turn })))}
        />
      {/key}
    {/if}
  </svg>
{/if}

<style>
  .written {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
  }
  .veil {
    fill: rgb(255 255 255 / 0.35);
  }
  .lit {
    fill: var(--selection);
  }
  /* The page is white in every colour of the window. */
  .cursor {
    fill: #17201f;
    stroke: rgb(255 255 255 / 0.85);
    stroke-width: 2px;
    vector-effect: non-scaling-stroke;
    paint-order: stroke;
    animation: blink 1.06s step-end 530ms infinite;
  }
  @keyframes blink {
    0%,
    100% {
      opacity: 0;
    }
    50% {
      opacity: 1;
    }
  }
</style>
