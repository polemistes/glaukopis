<script lang="ts">
  /**
   * What is seen over a page of its numbers, besides the numbers themselves, which are printed: the one that is pointed at, in grey
   * where it is not printed; and, with the signs of formatting, a thin line under each that was changed by hand. Only on the
   * screen: the pages have nothing of it.
   */
  import type { PageMap } from '$lib/api/pages';
  import { wordsOf } from '$lib/numberings/standing';
  import { lineOf, numbersOn, roomOf, type NumberOn } from './on-page';
  import type { NumbersOnPages } from './on-pages.svelte';

  interface Props {
    numbers: NumbersOnPages;
    map: PageMap;
    size: { width: number; height: number };
  }

  let { numbers, map, size }: Props = $props();

  const changed = $derived(
    numbers.showsChanged ? [...numbersOn(map)].filter(({ one }) => one.set) : [],
  );
  const pointed = $derived(numbers.pointed?.page === map.number ? numbers.pointed.on : null);

  /** What it stands in is turned about its middle, the box with all that is in it. */
  const turned = ({ box, thing }: NumberOn) =>
    [box, thing]
      .flatMap(({ turn, x, y, width, height }) =>
        turn ? [`rotate(${turn} ${x + width / 2} ${y + height / 2})`] : [],
      )
      .join(' ') || undefined;

  /** Where one that is not printed is written: against the text, on the line. A line that has no number has a sign there, as in the text. */
  function written(on: NumberOn) {
    const { one } = on;
    const line = lineOf(on);
    const isBefore = one.x + one.width / 2 < line.x + line.width / 2;
    return {
      x: isBefore ? one.x + one.width : one.x,
      y: 'base' in line ? (line.base as number) : one.y + one.height * 0.8,
      anchor: isBefore ? 'end' : 'start',
      size: one.height * 0.7,
      words: wordsOf(one) || '#',
    } as const;
  }
</script>

{#if pointed || changed.length}
  <svg
    viewBox="0 0 {size.width} {size.height}"
    preserveAspectRatio="none"
    aria-hidden="true"
    data-numbers={map.number}
  >
    {#if pointed}
      {@const { x, y, width, height } = roomOf(pointed)}
      <g transform={turned(pointed)}>
        <rect class="pointed" {x} {y} {width} {height} rx="1.5" data-number-pointed />
        {#if pointed.one.printed === null}
          {@const { x, y, anchor, size, words } = written(pointed)}
          <text {x} {y} font-size={size} text-anchor={anchor} data-number-unshown>{words}</text>
        {/if}
      </g>
    {/if}
    {#each changed as on, i (i)}
      {@const { x, y, width, height } = on.one}
      <line
        class="changed"
        x1={x}
        x2={x + Math.max(width, 3)}
        y1={y + height}
        y2={y + height}
        transform={turned(on)}
        data-number-set
      />
    {/each}
  </svg>
{/if}

<style>
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
  }
  /* The page is white in every colour of the window, as in `Marked.svelte`. */
  .pointed {
    fill: rgb(63 113 116 / 0.1);
  }
  text {
    fill: #8a8f8e;
    font-family: var(--font-text);
    font-variant-numeric: lining-nums tabular-nums;
  }
  .changed {
    stroke: #8a8f8e;
    stroke-width: 1px;
    vector-effect: non-scaling-stroke;
  }
</style>
