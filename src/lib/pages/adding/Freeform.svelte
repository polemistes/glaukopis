<script lang="ts">
  /**
   * What is drawn point by point (`drawing-freeform.svelte.ts`), laid over the pages while it is: its points and the line through
   * them, with the line that would come next. Escape gives it up, and so does a press beside the pages.
   */
  import { onMount } from 'svelte';
  import type { ShapeRun } from '$lib/api/pages';
  import { placeAt, type Laid } from '../laid';
  import { pathOf } from '../shapes/runs';
  import type { At } from './adding';
  import type { Drawing } from './drawing.svelte';

  interface Props {
    drawing: Drawing;
    laid: Laid;
    /** The size of each page, in points. */
    sizes: readonly { width: number; height: number }[];
  }

  let { drawing, laid, sizes }: Props = $props();

  /** So near a point, in pixels, a press is on it; and so far the pointer is moved before it drags. */
  const ON = 8;
  const STILL = 3;
  /** How large a point is shown, in pixels. */
  const SIZE = 7;

  const freeform = $derived(drawing.freeform);
  let layer = $state<HTMLDivElement>();

  /** So many pixels a point of a page is shown as. */
  const scaleOf = (page: number) => laid.widths[page - 1] / sizes[page - 1].width;

  /** Where the pointer is, on the page that is drawn on, or that under it; `off` where it is on none. */
  function at(event: PointerEvent): At & { page: number; off: boolean } {
    const box = layer!.getBoundingClientRect();
    const [x, y] = [event.clientX - box.left, event.clientY - box.top];
    const page = freeform.page ?? placeAt(laid, x, y).page;
    const scale = scaleOf(page);
    const [left, top] = [x - laid.lefts[page - 1], y - laid.tops[page - 1]];
    const off = left < 0 || top < 0 || left > laid.widths[page - 1] || top > laid.heights[page - 1];
    return { page, x: left / scale, y: top / scale, off };
  }

  function onpointerdown(event: PointerEvent) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const { page, x, y, off } = at(event);
    if (off && freeform.page === null) return drawing.giveUp();
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    held = true;
    const run = freeform.press(page, { x, y }, ON / scaleOf(page), event.shiftKey);
    done = run && { page, run };
  }

  /** The button is held, and what the press ended: it is there when the button is let go of. */
  let held = false;
  let done: { page: number; run: ShapeRun } | null = null;

  /** The click that comes of letting go is no click on the page under it, where this is gone by then. */
  function swallow() {
    const stop = (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener('click', stop, { capture: true, once: true });
    const over = () => window.removeEventListener('click', stop, true);
    window.addEventListener('pointerdown', over, { capture: true, once: true });
  }

  function onpointerup() {
    held = false;
    freeform.up();
    if (!done) return;
    swallow();
    void drawing.drawn(done.page, done.run);
  }

  function onpointermove(event: PointerEvent) {
    if (freeform.page === null) return;
    const { page, x, y } = at(event);
    freeform.move({ x, y }, STILL / scaleOf(page), event.shiftKey);
  }

  function onkeydown(event: KeyboardEvent) {
    const { page } = freeform;
    // What is written in the panel meanwhile has its own keys.
    const isWritten = (event.target as Element | null)?.closest?.('input, textarea, select');
    if (isWritten && event.key !== 'Escape') return;
    if (event.key === 'Escape') {
      if (held) swallow();
      drawing.giveUp();
    } else if (page === null || !['Enter', 'Backspace'].includes(event.key)) return;
    else if (event.key === 'Backspace') freeform.back();
    else {
      const run = freeform.end();
      if (run) void drawing.drawn(page, run);
    }
    event.preventDefault();
    event.stopPropagation();
  }
  onMount(() => {
    // Before the pages hear them, which would let go of what is taken.
    window.addEventListener('keydown', onkeydown, true);
    return () => window.removeEventListener('keydown', onkeydown, true);
  });

  const shown = $derived.by(() => {
    const { page, points, over } = freeform;
    if (page === null || !sizes[page - 1]) return null;
    const scale = scaleOf(page);
    const to = ({ x, y }: At) => ({
      x: laid.lefts[page - 1] + x * scale,
      y: laid.tops[page - 1] + y * scale,
    });
    const last = points.at(-1);
    return {
      line: pathOf([{ open: true, points: [...points] }], to),
      next:
        last && over
          ? pathOf([{ open: true, points: [{ ...last, in: undefined }, over] }], to)
          : '',
      handles:
        last?.in && last.out ? pathOf([{ open: true, points: [last.in, last.out] }], to) : '',
      points: points.map(to),
    };
  });
</script>

<!-- Drawn by the pointer alone; what is drawn is changed in the panel too once it is there. -->
<!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
<div
  class="layer"
  bind:this={layer}
  data-adding="freeform"
  {onpointerdown}
  {onpointermove}
  {onpointerup}
  onpointercancel={() => freeform.up()}
  onclick={(event) => event.stopPropagation()}
>
  {#if shown}
    <svg aria-hidden="true">
      <path class="line" d={shown.line} />
      <path class="next" d={shown.next} />
      <path class="handles" d={shown.handles} />
      {#each shown.points as { x, y }, n (n)}
        <rect
          class:first={!n}
          x={x - SIZE / 2}
          y={y - SIZE / 2}
          width={SIZE}
          height={SIZE}
          data-freeform-point={n}
        />
      {/each}
    </svg>
  {/if}
</div>

<style>
  .layer {
    position: absolute;
    inset: 0;
    z-index: 2;
    cursor: crosshair;
    touch-action: none;
  }
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
  }
  /* The page is white in every colour of the window, as in `Marked.svelte`. */
  path {
    fill: none;
    stroke: #3f7174;
    stroke-width: 1.5px;
  }
  .next {
    stroke-width: 1px;
    stroke-dasharray: 4 3;
  }
  .handles {
    stroke-width: 1px;
  }
  rect {
    fill: #fff;
    stroke: #3f7174;
  }
  rect.first {
    fill: #3f7174;
  }
</style>
