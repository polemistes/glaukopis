<script lang="ts">
  /**
   * What is drawn on the pages while something is added (`drawing.svelte.ts`):
   * laid over all of them while a thing is chosen, so that the pointer draws
   * and nothing on a page is taken. It shows the box that is coming, the
   * edges that it holds on to as thin lines across its page, and its size
   * under it; nothing follows the pointer, which is a cross. A press beside
   * the pages, and Escape, give it up.
   */
  import { onMount } from 'svelte';
  import { testHook } from '$lib/shell/testing';
  import type { Laid } from '../laid';
  import { placeAt } from '../laid';
  import { pathOf } from '../shapes/runs';
  import { sizeWords } from './adding';
  import Freeform from './Freeform.svelte';
  import { NEAR, type Drawing } from './drawing.svelte';

  interface Props {
    drawing: Drawing;
    laid: Laid;
    /** The size of each page, in points. */
    sizes: readonly { width: number; height: number }[];
  }

  let { drawing, laid, sizes }: Props = $props();

  let layer = $state<HTMLDivElement>();
  /** The pointer that draws, while it is held. */
  let held: number | null = null;
  /** The click that comes of letting go is no click on the page under it. */
  let swallow = false;

  /** A point of the window, in pixels of what is laid out. */
  function pointOf(event: PointerEvent) {
    const box = layer!.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }
  /** A point of what is laid out as a point of a page, in points; past its edges where it is past them. */
  function onPage(page: number, { x, y }: { x: number; y: number }) {
    const [i, size] = [page - 1, sizes[page - 1]];
    return {
      x: ((x - laid.lefts[i]) / laid.widths[i]) * size.width,
      y: ((y - laid.tops[i]) / laid.heights[i]) * size.height,
    };
  }
  /** Points as pixels: what is drawn is at the scale of the page it is drawn on. */
  const scaleOf = (page: number) => laid.widths[page - 1] / sizes[page - 1].width;

  function onpointerdown(event: PointerEvent) {
    if (event.button !== 0 || !layer) return;
    event.preventDefault();
    event.stopPropagation();
    const p = pointOf(event);
    const { page } = placeAt(laid, p.x, p.y);
    const i = page - 1;
    const there =
      p.x >= laid.lefts[i] &&
      p.x <= laid.lefts[i] + laid.widths[i] &&
      p.y >= laid.tops[i] &&
      p.y <= laid.tops[i] + laid.heights[i];
    if (!there || !sizes[i]) {
      drawing.giveUp();
      return;
    }
    layer.setPointerCapture(event.pointerId);
    held = event.pointerId;
    drawing.begin(page, onPage(page, p));
  }

  function onpointermove(event: PointerEvent) {
    const now = drawing.underway;
    if (!now || held !== event.pointerId) return;
    drawing.move(onPage(now.page, pointOf(event)), NEAR / scaleOf(now.page), event.shiftKey);
  }

  /** The pointer that drew is let go of, on every way out. */
  function letGo() {
    if (held !== null && layer?.hasPointerCapture(held)) layer.releasePointerCapture(held);
    held = null;
  }

  function onpointerup(event: PointerEvent) {
    if (held !== event.pointerId) return;
    letGo();
    swallow = true;
    setTimeout(() => (swallow = false), 0);
    void drawing.end();
  }

  function onpointercancel() {
    letGo();
    drawing.underway = null;
  }

  onMount(() => {
    // Escape gives it up, before the pages hear it and let go of what is taken.
    const onkeydown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !(drawing.added || drawing.underway)) return;
      event.preventDefault();
      event.stopPropagation();
      // The button that is still held is let go of later, over a page: that is no click on it.
      swallow = held !== null;
      letGo();
      drawing.giveUp();
    };
    // A press that comes first is the writer's own.
    const onpointerdown = () => (swallow = false);
    const onclick = (event: MouseEvent) => {
      if (!swallow) return;
      swallow = false;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener('keydown', onkeydown, true);
    window.addEventListener('click', onclick, true);
    window.addEventListener('pointerdown', onpointerdown, true);
    // The scripts choose a picture where the system's dialog cannot be pressed.
    testHook('__glaukopisAdding', {
      picture: (path: string) => drawing.pictureFrom(path),
      adding: () => drawing.added,
      size: (page: number) => sizes[page - 1],
    });
    return () => {
      window.removeEventListener('keydown', onkeydown, true);
      window.removeEventListener('click', onclick, true);
      window.removeEventListener('pointerdown', onpointerdown, true);
      testHook('__glaukopisAdding', undefined);
      letGo();
    };
  });

  const coming = $derived.by(() => {
    const now = drawing.underway;
    if (!now || !sizes[now.page - 1]) return null;
    const i = now.page - 1;
    const scale = scaleOf(now.page);
    const [left, top] = [laid.lefts[i], laid.tops[i]];
    const { rect, held: edges, ends } = now.drawn;
    const to = ({ x, y }: { x: number; y: number }) => ({
      x: left + x * scale,
      y: top + y * scale,
    });
    return {
      left,
      top,
      width: laid.widths[i],
      height: laid.heights[i],
      rect: {
        x: left + rect.x * scale,
        y: top + rect.y * scale,
        width: Math.max(1, rect.width * scale),
        height: Math.max(1, rect.height * scale),
      },
      xs: edges.xs.map((x) => left + x * scale),
      ys: edges.ys.map((y) => top + y * scale),
      line: ends ? pathOf([{ open: true, points: [...ends] }], to) : null,
      size: sizeWords(now.drawn),
    };
  });
</script>

{#if drawing.added === 'freeform'}
  <Freeform {drawing} {laid} {sizes} />
{:else if drawing.added || drawing.underway}
  <!-- Drawn by the pointer alone; Escape gives it up, and what is drawn is done in the panel too once it is there. -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="layer"
    bind:this={layer}
    data-adding={drawing.added}
    {onpointerdown}
    {onpointermove}
    {onpointerup}
    {onpointercancel}
    onlostpointercapture={() => (held = null)}
  >
    {#if coming}
      {#each coming.xs as x (x)}
        <div
          class="edge"
          style:left="{x}px"
          style:top="{coming.top}px"
          style:height="{coming.height}px"
          data-held-x
        ></div>
      {/each}
      {#each coming.ys as y (y)}
        <div
          class="edge lying"
          style:left="{coming.left}px"
          style:top="{y}px"
          style:width="{coming.width}px"
          data-held-y
        ></div>
      {/each}
      {#if coming.line}<svg class="line" aria-hidden="true"><path d={coming.line} /></svg>{/if}
      <div
        class="coming {drawing.added}"
        style:left="{coming.rect.x}px"
        style:top="{coming.rect.y}px"
        style:width="{coming.rect.width}px"
        style:height="{coming.rect.height}px"
        data-coming
      >
        <span class="size" data-coming-size>{coming.size}</span>
      </div>
    {/if}
  </div>
{/if}

<style>
  .layer {
    position: absolute;
    inset: 0;
    z-index: 2;
    cursor: crosshair;
    touch-action: none;
  }
  /* The page is white in every colour of the window, as in `Marked.svelte`. */
  .coming {
    position: absolute;
    box-sizing: border-box;
    border: 1px solid #3f7174;
    background: rgba(63, 113, 116, 0.08);
    pointer-events: none;
  }
  .coming.shape {
    background: rgba(0, 0, 0, 0.2);
  }
  .coming.image-frame,
  .coming.element-frame {
    border-style: dashed;
  }
  /* Of a line there is only where its size is told. */
  .coming.line {
    border: none;
    background: none;
  }
  svg.line {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
    fill: none;
    stroke: #3f7174;
    stroke-width: 1px;
  }
  .edge {
    position: absolute;
    width: 0;
    border-left: 1px dashed #c0504d;
    pointer-events: none;
  }
  .edge.lying {
    height: 0;
    border-left: none;
    border-top: 1px dashed #c0504d;
  }
  /* As where something would come to stand that is moved (`moving/Moved.svelte`). */
  .size {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    padding: 1px 6px;
    border-radius: 3px;
    background: #3f7174;
    color: #fff;
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
</style>
