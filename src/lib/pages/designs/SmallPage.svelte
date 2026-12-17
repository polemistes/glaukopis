<script lang="ts">
  /**
   * A design of pages drawn small, as it is shown to be chosen (sketches 15
   * and 25): its boxes, with lines where they carry text, a tone where they
   * carry a picture, and a dashed frame where they wait to be told what they
   * contain. No text is set for it.
   */
  import type { BoxShown, DesignShown } from '$lib/api/pages';

  interface Props {
    design: DesignShown;
    /** How wide it is drawn, in pixels. */
    width?: number;
  }

  let { design, width = 92 }: Props = $props();

  const height = $derived((width * design.height) / Math.max(1, design.width));
  /** From one line to the next, and how thick a line is, in points of the page. */
  const step = $derived(Math.max(design.height / 64, 4));
  const thick = $derived(step * 0.42);

  const TEXT = new Set(['text', 'element', 'part', 'notes']);
  const PICTURE = new Set(['picture', 'figure', 'image']);

  /** Where the lines of a box of text stand, from its top down. */
  function lines(box: BoxShown): number[] {
    const out: number[] = [];
    for (let y = box.y + step * 0.6; y + thick <= box.y + box.height; y += step) out.push(y);
    return out;
  }
</script>

<svg
  class="small"
  viewBox="0 0 {design.width} {design.height}"
  width={Math.round(width)}
  height={Math.round(height)}
  aria-hidden="true"
>
  <rect class="sheet" width={design.width} height={design.height} style:fill={design.ground} />
  {#each design.boxes as box, i (i)}
    {#if box.ground}
      <rect x={box.x} y={box.y} width={box.width} height={box.height} style:fill={box.ground} />
    {/if}
    {#if PICTURE.has(box.carries)}
      <rect class="picture" x={box.x} y={box.y} width={box.width} height={box.height} />
    {:else if TEXT.has(box.carries)}
      {#each box.columns as [x, wide], c (c)}
        {#each lines(box) as y (y)}
          <rect class="line" {x} {y} width={wide} height={thick} />
        {/each}
      {/each}
    {:else if box.carries === 'name' || box.carries === 'number'}
      <rect
        class="line name"
        x={box.x}
        y={box.y}
        width={box.width * 0.6}
        height={Math.min(box.height, step * 1.2)}
      />
    {:else if box.carries === 'words'}
      <rect
        class="line"
        x={box.x}
        y={box.y + Math.max(0, box.height - thick) / 2}
        width={Math.min(box.width, step * 6)}
        height={thick}
      />
    {:else if !box.ground && !box.border}
      <rect
        class="waits"
        x={box.x}
        y={box.y}
        width={box.width}
        height={box.height}
        stroke-width={step * 0.18}
        stroke-dasharray="{step * 0.6} {step * 0.4}"
      />
    {/if}
    {#if box.border}
      <rect
        class="border"
        x={box.x}
        y={box.y}
        width={box.width}
        height={box.height}
        stroke-width={step * 0.15}
      />
    {/if}
  {/each}
</svg>

<style>
  .small {
    display: block;
    border: 1px solid var(--line);
    border-radius: 2px;
    background: #fff;
    box-shadow: var(--shadow-1);
  }
  .sheet {
    fill: #fff;
  }
  .line {
    fill: #b9bcc2;
  }
  .name {
    fill: #7d828a;
  }
  .picture {
    fill: #b8ccd2;
  }
  .waits,
  .border {
    fill: none;
    stroke: #9aa0a8;
  }
</style>
