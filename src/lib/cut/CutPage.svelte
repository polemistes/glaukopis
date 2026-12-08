<!--
  A window that marks a part of the screen (record 0164): the still picture
  of the screen as it was read, over its monitor one pixel to one, or the
  whole fitted where it cannot be laid on the monitors. A press and a drag
  mark a rectangle, its size said beside it in pixels; letting go makes the
  cut. Esc gives it up, and so does a press of the other button; where the
  picture is what the user chose in the desktop's own window, Enter takes it
  whole. Nothing else is in it.

  The page has no ground until the picture is drawn, and the window none
  either (`make_window` in `src-tauri/src/cut.rs`): whatever a desktop shows
  of the window before the first frame is then the screen itself, and not a
  dark sheet over each monitor. Once the picture is there the ground is
  black, which is seen only round a picture fitted into the window.

  The window that frames the part cut again (`glaukopis --cut-again`) shows
  that part as it was cut, one pixel to one over where it lies, with a frame
  drawn round it, for a moment: it takes no focus, and nothing is marked in it.
-->
<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { getCurrentWindow } from '@tauri-apps/api/window';
  import {
    cutGiveUp,
    cutMake,
    cutPixels,
    cutShown,
    cutView,
    type CutRect,
    type CutView,
  } from '$lib/api/cut';
  import { testHook } from '$lib/shell/testing';
  import { isMarked, lyingOf, pointOf, rectBetween, shownOf, sizeOf } from './marking';

  let canvas = $state<HTMLCanvasElement>();
  let view = $state<CutView | null>(null);
  let pixels: ImageData | null = null;
  let box = $state({ width: window.innerWidth, height: window.innerHeight });
  let ratio = $state(window.devicePixelRatio || 1);
  const lying = $derived(view ? lyingOf(view, box, ratio) : null);
  let from = $state<{ x: number; y: number } | null>(null);
  let to = $state<{ x: number; y: number } | null>(null);
  const marked = $derived(from && to ? rectBetween(from, to) : null);
  const shown = $derived(lying && marked && isMarked(marked) ? shownOf(lying, marked) : null);
  /** Whether the picture has been drawn: the page has its ground from then. */
  let drawn = $state(false);
  /** Once the cut is made or given up, nothing more is done here: the role ends. */
  let ended = false;

  /** Draws the picture where it lies: as it is over a monitor, made smaller where fitted. */
  function draw() {
    if (!canvas || !pixels || !lying) return;
    const width = Math.round(lying.width * ratio);
    const height = Math.round(lying.height * ratio);
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return;
    if (width === pixels.width && height === pixels.height) {
      context.putImageData(pixels, 0, 0);
      return;
    }
    const whole = new OffscreenCanvas(pixels.width, pixels.height);
    whole.getContext('2d')?.putImageData(pixels, 0, 0);
    context.imageSmoothingQuality = 'high';
    context.drawImage(whole, 0, 0, width, height);
  }

  $effect(() => {
    void lying;
    draw();
  });

  onMount(() => {
    const window_ = getCurrentWindow();
    const resized = () => {
      box = { width: window.innerWidth, height: window.innerHeight };
      ratio = window.devicePixelRatio || 1;
    };
    window.addEventListener('resize', resized);
    void (async () => {
      try {
        const [given, bytes] = await Promise.all([cutView(), cutPixels()]);
        pixels = new ImageData(bytes, given.width, given.height);
        view = given;
        resized();
        // Drawn before it is shown, so that the screen seems to have stopped:
        // once the canvas is there, and not at a frame, which a hidden window never has.
        await tick();
        draw();
        drawn = true;
        await tick();
        await window_.show();
        if (!given.frame) await window_.setFocus().catch(() => {});
        await cutShown();
      } catch (error) {
        console.error('The picture of the screen could not be shown', error);
        void cutGiveUp();
      }
    })();
    testHook('__glaukopisCut', {
      view: () => view,
      lying: () => lying,
      marked: () => marked,
    });
    return () => window.removeEventListener('resize', resized);
  });

  function make(rect: CutRect) {
    if (ended) return;
    ended = true;
    cutMake(rect).catch((error) => console.error('The part of the screen was not cut', error));
  }

  function giveUp() {
    if (ended) return;
    ended = true;
    void cutGiveUp();
  }

  function pressed(event: PointerEvent) {
    if (!view || !lying || ended || view.frame) return;
    if (event.button !== 0) {
      event.preventDefault();
      giveUp();
      return;
    }
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    from = pointOf(lying, view, event.clientX, event.clientY);
    to = from;
  }

  function moved(event: PointerEvent) {
    if (!from || !view || !lying) return;
    to = pointOf(lying, view, event.clientX, event.clientY);
  }

  function released(event: PointerEvent) {
    if (!from || !view || !lying || event.button !== 0) return;
    to = pointOf(lying, view, event.clientX, event.clientY);
    const rect = rectBetween(from, to);
    if (isMarked(rect)) make(rect);
    else from = to = null;
  }

  function key(event: KeyboardEvent) {
    if (view?.frame) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      giveUp();
    } else if (event.key === 'Enter' && view?.chosen) {
      event.preventDefault();
      make({ x: 0, y: 0, width: view.width, height: view.height });
    }
  }
</script>

<svelte:window onkeydown={key} />

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="cut"
  class:drawn
  class:frame={view?.frame}
  data-cut
  onpointerdown={pressed}
  onpointermove={moved}
  onpointerup={released}
  onpointerenter={() => {
    if (!view?.frame)
      void getCurrentWindow()
        .setFocus()
        .catch(() => {});
  }}
  oncontextmenu={(e) => e.preventDefault()}
>
  {#if lying}
    <canvas
      bind:this={canvas}
      style:left="{lying.left}px"
      style:top="{lying.top}px"
      style:width="{lying.width}px"
      style:height="{lying.height}px"
    ></canvas>
  {/if}
  {#if view?.frame}
    <div class="framing" data-cut-frame></div>
  {/if}
  {#if shown && marked}
    <div
      class="marked"
      data-cut-marked
      style:left="{shown.left}px"
      style:top="{shown.top}px"
      style:width="{shown.width}px"
      style:height="{shown.height}px"
    ></div>
    <div
      class="size"
      data-cut-size
      style:left="{shown.left}px"
      style:top="{shown.top + shown.height + 28 > box.height
        ? shown.top - 26
        : shown.top + shown.height + 6}px"
    >
      {sizeOf(marked)}
    </div>
  {/if}
</div>

<style>
  :global(html),
  :global(body) {
    margin: 0;
    overflow: hidden;
    background: transparent;
  }
  .cut {
    position: fixed;
    inset: 0;
    cursor: crosshair;
    user-select: none;
    touch-action: none;
  }
  .cut.drawn {
    background: #000;
  }
  canvas {
    position: absolute;
    image-rendering: pixelated;
  }
  .cut.frame {
    cursor: default;
    pointer-events: none;
  }
  .framing {
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    border: 2px solid #fff;
    box-shadow: inset 0 0 0 2px #1a73e8;
    pointer-events: none;
  }
  .marked {
    position: absolute;
    box-sizing: border-box;
    border: 1px solid #fff;
    outline: 1px solid #000;
    pointer-events: none;
  }
  .size {
    position: absolute;
    padding: 2px 6px;
    border-radius: 4px;
    background: rgb(0 0 0 / 75%);
    color: #fff;
    font:
      12px / 1.4 system-ui,
      sans-serif;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    pointer-events: none;
  }
</style>
