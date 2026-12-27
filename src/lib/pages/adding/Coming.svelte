<script lang="ts">
  /**
   * What is drawn on the pages while something is added (`drawing.svelte.ts`):
   * laid over all of them while a thing is chosen, so that the pointer draws
   * and nothing on a page is taken. It shows the box that is coming, the
   * edges that it holds on to as thin lines across its page, and its size
   * under it; nothing follows the pointer, which is a cross. It may be begun
   * beside a page and be drawn over it. A press beside the pages that is not, and
   * Escape, give it up. Enter puts it in the middle of what is seen of the page, of the usual size.
   */
  import { onMount } from 'svelte';
  import { testHook } from '$lib/shell/testing';
  import HeldLines from '../HeldLines.svelte';
  import type { Laid } from '../laid';
  import { drawnOn } from '../laid';
  import { pathOf } from '../shapes/runs';
  import { sizeWords } from './adding';
  import Freeform from './Freeform.svelte';
  import { NEAR, type Drawing } from './drawing.svelte';

  interface Props {
    drawing: Drawing;
    laid: Laid;
    /** The size of each page, in points. */
    sizes: readonly { width: number; height: number }[];
    /** The page in view, and the middle of what is seen of it, in points. */
    middle: () => { page: number; x: number; y: number };
  }

  let { drawing, laid, sizes, middle }: Props = $props();

  let layer = $state<HTMLDivElement>();
  /** The pointer that draws, while it is held, and where it was pressed. */
  let held: number | null = null;
  let from = { x: 0, y: 0 };
  /** Where it is, and what is held with it: with Shift what is drawn is as wide as it is high, and with Alt it takes hold of nothing. */
  let to = { x: 0, y: 0 };
  let keys = { even: false, free: false };
  /** Alt was held as it was begun. */
  let free = false;
  /** The page that is drawn on, once what is drawn has come over one. */
  let on: number | null = null;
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
    layer.setPointerCapture(event.pointerId);
    held = event.pointerId;
    from = to = pointOf(event);
    free = event.altKey;
    draw();
  }

  function onpointermove(event: PointerEvent) {
    if (held === null || held !== event.pointerId) return;
    to = pointOf(event);
    keys = { even: event.shiftKey, free: event.altKey };
    follow();
  }
  /** What is drawn goes to where the pointer is. */
  function follow() {
    draw();
    if (on) drawing.move(onPage(on, to), NEAR / scaleOf(on), keys);
  }

  /** Something is drawn as far as the pointer. Begun beside the pages it is on none until it goes over one. */
  function draw() {
    on = drawnOn(laid, from, to, NEAR);
    if (!on) drawing.underway = null;
    else if (drawing.underway?.page !== on) drawing.begin(on, onPage(on, from), laid.two, free);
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
    if (on) void drawing.end();
    else drawing.giveUp();
  }

  /** What is written in the panel meanwhile, and the buttons there, have the key themselves; the button that this was chosen by has it not. */
  function onenter(event: KeyboardEvent) {
    const target = event.target as Element | null;
    const isOther = 'input, textarea, select, button, a, [contenteditable="true"], [role^="menu"]';
    if (!drawing.added || drawing.added === 'freeform' || held !== null) return;
    if (target?.closest?.(isOther) && !target.closest('[data-pages-add]')) return;
    event.preventDefault();
    event.stopPropagation();
    const { page, ...at } = middle();
    void drawing.put(page, at);
  }

  function onpointercancel() {
    letGo();
    drawing.underway = null;
  }

  onMount(() => {
    // Escape gives it up, before the pages hear it and let go of what is taken.
    const onkeydown = (event: KeyboardEvent) => {
      if (event.key === 'Enter') return onenter(event);
      if (event.key !== 'Escape' || !(drawing.added || drawing.underway)) return;
      event.preventDefault();
      event.stopPropagation();
      // The button that is still held is let go of later, over a page: that is no click on it.
      swallow = held !== null;
      letGo();
      drawing.giveUp();
    };
    // Alt that is pressed or let go of while something is drawn holds at once, also where the pointer rests.
    const onalt = (event: KeyboardEvent) => {
      if (event.key !== 'Alt' || held === null) return;
      event.preventDefault();
      keys = { ...keys, free: event.type === 'keydown' };
      follow();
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
    window.addEventListener('keydown', onalt, true);
    window.addEventListener('keyup', onalt, true);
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
      window.removeEventListener('keydown', onalt, true);
      window.removeEventListener('keyup', onalt, true);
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
    const { rect, held: lines, ends } = now.drawn;
    const to = ({ x, y }: { x: number; y: number }) => ({
      x: left + x * scale,
      y: top + y * scale,
    });
    return {
      page: { left, top, width: laid.widths[i], height: laid.heights[i] },
      scale,
      lines,
      rect: {
        x: left + rect.x * scale,
        y: top + rect.y * scale,
        width: Math.max(1, rect.width * scale),
        height: Math.max(1, rect.height * scale),
      },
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
      <HeldLines lines={coming.lines} page={coming.page} scale={coming.scale} />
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
