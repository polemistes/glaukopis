<script lang="ts">
  /**
   * What is shown on the pages while a box is asked for that a text is to go on in
   * (`going-on.svelte.ts`): the box it goes on from, those that it can go on in, that under the pointer the
   * most, and the pages before, which are out of reach. A box that is drawn is shown as any that is
   * (`../adding/Coming.svelte`), which has the pointer meanwhile.
   */
  import type { Laid } from '../laid';
  import type { Point } from '../taking.svelte';
  import type { Rect } from '../drawn-boxes';
  import type { GoingOn } from './going-on.svelte';

  interface Props {
    goingOn: GoingOn;
    laid: Laid;
    /** So many pixels a point is shown as. */
    scale: number;
    /** The pages that are drawn, by their numbers. */
    drawnPages: readonly number[];
    /** Where a point of the window is on the pages; nothing beside them. */
    pointAt: (clientX: number, clientY: number) => Point | null;
  }

  let { goingOn, laid, scale, drawnPages, pointAt }: Props = $props();

  let pointer = $state.raw<Point | null>(null);
  const isUnder = (box: Rect & { page: number }) =>
    !!pointer &&
    pointer.page === box.page &&
    pointer.x >= box.x &&
    pointer.x <= box.x + box.width &&
    pointer.y >= box.y &&
    pointer.y <= box.y + box.height;
  /** The one in front of those under the pointer. */
  const over = $derived(goingOn.underway ? undefined : goingOn.open.findLast(isUnder));

  function placed(page: number, area: Rect) {
    const i = page - 1;
    return (
      `left: ${laid.lefts[i] + area.x * scale}px; top: ${laid.tops[i] + area.y * scale}px;` +
      ` width: ${area.width * scale}px; height: ${area.height * scale}px;`
    );
  }
</script>

<svelte:window
  onpointermove={(event) => {
    if (goingOn.from) pointer = pointAt(event.clientX, event.clientY);
  }}
/>

{#if goingOn.from}
  {@const { page: first } = goingOn.from}
  {#each drawnPages.filter((n) => n < first && laid.tops[n - 1] !== undefined) as n (n)}
    <div
      class="past"
      data-go-on-past={n}
      style="left: {laid.lefts[n - 1]}px; top: {laid.tops[n - 1]}px; width: {laid.widths[
        n - 1
      ]}px; height: {laid.heights[n - 1]}px;"
    ></div>
  {/each}
  {#each goingOn.open as box (`${box.page} ${box.name}`)}
    <div
      class="open"
      class:over={box === over}
      data-go-on-in={box.name}
      style={placed(box.page, box)}
    ></div>
  {/each}
{/if}

<style>
  /* The page is white in every colour of the window, and what is marked on it is seen against that. */
  .past,
  .open {
    position: absolute;
    z-index: 1;
    box-sizing: border-box;
    pointer-events: none;
  }
  .past {
    background: rgba(255, 255, 255, 0.65);
  }
  .open {
    --mark: #3f7174;
    border: 1px dashed var(--mark);
    background: color-mix(in srgb, var(--mark) 6%, transparent);
  }
  .open.over {
    border: 2px solid var(--mark);
    background: color-mix(in srgb, var(--mark) 16%, transparent);
  }
</style>
