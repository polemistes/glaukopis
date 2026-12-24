<script lang="ts">
  /**
   * What a box is on its page, by itself and very small, as it stands in *Layers*, so that several of one
   * kind are told apart: its ground and its shape, a stroke for each line of its text, and an image as it is.
   * It is made of what the map of the page tells, and of the thumbnail of the image: nothing is set for it.
   */
  import type { MapBox, MapThing } from '$lib/api/pages';
  import { pictures } from '$lib/files/pictures.svelte';
  import type { Project } from '$lib/project/model/project.svelte';
  import { at as sharedAt, shared } from '$lib/project/model/spots';

  interface Props {
    project: Project;
    box: MapBox;
  }

  let { project, box }: Props = $props();

  /** How wide and high it is, in pixels, with some room at its edge. */
  const SIZE = 24;
  /** The least that a line is thick, in pixels: under that it is not seen. */
  const THIN = 0.7;

  /** What of the page is seen: a square with the box in the middle of it, also where that is turned. */
  const seen = $derived.by(() => {
    const turn = ((box.turn ?? 0) * Math.PI) / 180;
    const [cos, sin] = [Math.abs(Math.cos(turn)), Math.abs(Math.sin(turn))];
    const wide = box.width * cos + box.height * sin;
    const high = box.width * sin + box.height * cos;
    const size = Math.max(wide, high, 1);
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    return { x, y, size, view: `${x - size / 2} ${y - size / 2} ${size} ${size}` };
  });
  const thin = $derived((THIN * seen.size) / SIZE);

  const points = $derived(
    typeof box.shape === 'object'
      ? box.shape.points
          .map(([x, y]) => `${box.x + x * box.width},${box.y + y * box.height}`)
          .join(' ')
      : null,
  );

  /** So far apart two strokes are at the least, in pixels. */
  const APART = 1.8;
  /** The lines of all texts in it, in one path: of a long text so many as can be told from each other. And how thick they are. */
  const lines = $derived(box.things.flatMap((thing) => thing.lines ?? []));
  const high = $derived(lines[0]?.height ?? 0);
  const every = $derived(Math.max(1, Math.ceil((APART * seen.size) / SIZE / Math.max(high, 1))));
  const strokes = $derived(
    lines
      .filter((_, i) => i % every === 0)
      .map(({ x, y, height, width }) => `M${x} ${y + height * 0.55}h${width}`)
      .join(''),
  );
  const thick = $derived(Math.max(high * every * 0.4, thin));

  /** The image that stands somewhere, as its thumbnail, once that has come. */
  function imageOf({ place }: MapThing): string | null {
    const body = place.element ? project.fragment(place.element, 'body') : null;
    const node = body && sharedAt(shared, body, place.steps)?.node;
    if (!node || !('getAttribute' in node)) return null;
    const [file, extension] = [node.getAttribute('file'), node.getAttribute('extension')];
    return file && extension ? pictures.of(String(file), String(extension), true).url : null;
  }
</script>

{#snippet outline(paint: string, stroke: number)}
  {#if box.shape === 'round'}
    <ellipse
      cx={seen.x}
      cy={seen.y}
      rx={box.width / 2}
      ry={box.height / 2}
      class={paint}
      stroke-width={stroke}
    />
  {:else if points}
    <polygon {points} class={paint} stroke-width={stroke} />
  {:else}
    <rect
      x={box.x}
      y={box.y}
      width={box.width}
      height={Math.max(box.height, thin)}
      class={paint}
      stroke-width={stroke}
    />
  {/if}
{/snippet}

<svg
  class="small"
  viewBox={seen.view}
  width={SIZE}
  height={SIZE}
  aria-hidden="true"
  data-small-image
  style:--ground={box.ground}
  style:--border={box.border}
>
  <g transform={box.turn ? `rotate(${box.turn} ${seen.x} ${seen.y})` : undefined}>
    {#if box.ground}{@render outline('ground', 0)}{/if}
    {#each box.things as thing, i (i)}
      {#if thing.kind === 'picture'}
        {@const url = imageOf(thing)}
        {#if url}
          <image
            href={url}
            x={thing.x}
            y={thing.y}
            width={thing.width}
            height={thing.height}
            preserveAspectRatio="xMidYMid slice"
          />
        {:else}
          <rect class="tone" x={thing.x} y={thing.y} width={thing.width} height={thing.height} />
        {/if}
      {:else if thing.kind === 'formula'}
        <rect class="tone" x={thing.x} y={thing.y} width={thing.width} height={thing.height} />
      {:else if thing.kind === 'table'}
        {#each thing.cells ?? [] as cell, c (c)}
          <rect
            class="cell"
            x={cell.x}
            y={cell.y}
            width={cell.width}
            height={cell.height}
            stroke-width={thin}
          />
        {/each}
      {/if}
    {/each}
    <path class="lines" d={strokes} stroke-width={thick} />
    {#if box.border}{@render outline('border', thin * 1.5)}{/if}
    {#if !box.ground && !box.border && !box.things.length}{@render outline('bare', thin)}{/if}
  </g>
</svg>

<style>
  /* The page is white in every colour of the window, and what is printed on it dark. */
  .small {
    flex: none;
    box-sizing: content-box;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: #fff;
    pointer-events: none;
  }
  .ground {
    fill: var(--ground);
  }
  .border {
    fill: none;
    stroke: var(--border);
  }
  .bare {
    fill: none;
    stroke: rgba(63, 113, 116, 0.8);
    stroke-dasharray: 3 2;
    vector-effect: non-scaling-stroke;
  }
  .lines {
    fill: none;
    stroke: #6b7479;
  }
  .tone {
    fill: #c9d3d4;
  }
  .cell {
    fill: none;
    stroke: #9aa5a8;
  }
</style>
