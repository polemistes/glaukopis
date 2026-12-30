<script lang="ts">
  /**
   * The points of a shape that are changed on the page (`editing-points.svelte.ts`), over what is cut to it: the line it goes
   * along, which a point is put on where it is pressed; its points, square where a corner is and round where a curve goes
   * through; and the handles of those that are chosen. Of a straight line that is only taken there are its two ends.
   */
  import { t } from '$lib/i18n';
  import type { ShapeAt } from '$lib/api/pages';
  import { isSmooth, keyOf, nearest, pathOf, type PointOf } from './runs';
  import type { EditingPoints, Hold } from './editing-points.svelte';

  interface Props {
    editing: EditingPoints;
    /** So many pixels a point is shown as. */
    scale: number;
    /** Gives the pages the keys, which are for the points then. */
    onkeys: () => void;
  }

  let { editing, scale, onkeys }: Props = $props();

  /** How large a point and a handle are shown, in pixels, and from how far about it is taken hold of. */
  const POINT = 7;
  const HANDLE = 6;
  const GRIP = 14;

  const cut = $derived(editing.cut);
  const to = ({ x, y }: ShapeAt): ShapeAt => ({ x: x * scale, y: y * scale });
  const points = $derived(
    editing.runs.flatMap(({ points }, run) =>
      points.map((point, nth) => {
        const of: PointOf = { run, nth };
        return { of, key: keyOf(of), point, isChosen: editing.chosen.has(keyOf(of)) };
      }),
    ),
  );
  const handles = $derived(
    points.flatMap(({ of, key, point, isChosen }) =>
      (['in', 'out'] as const).flatMap((side) => {
        const at = isChosen && point[side];
        return at ? [{ of, side, key: `${key}:${side}`, from: to(point), at: to(at) }] : [];
      }),
    ),
  );
  /** What it is turned by, about its middle as that was before anything is dragged. */
  const turned = $derived.by(() => {
    if (!cut?.turn) return undefined;
    const middle = to({ x: cut.rect.x + cut.rect.width / 2, y: cut.rect.y + cut.rect.height / 2 });
    return `rotate(${cut.turn} ${middle.x} ${middle.y})`;
  });

  let group = $state<SVGGElement>();

  /** The line is pressed: a point is put where it is, and the outline stays. */
  function online(event: PointerEvent) {
    const matrix = group?.getScreenCTM?.();
    if (!matrix) return;
    onkeys();
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const near = nearest(editing.runs, { x: x / scale, y: y / scale });
    if (near) editing.put(event, near, near.t, scale);
  }
  function press(event: PointerEvent, hold: Hold) {
    onkeys();
    editing.press(event, hold, scale);
  }
  const quiet = (event: MouseEvent) => event.stopPropagation();
</script>

{#if cut}
  <!-- By the pointer alone: a shape is one of those that are offered in the panel too. -->
  <!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
  <svg
    class="points"
    class:editing={editing.on}
    aria-label={t('doing-points')}
    data-points
    onclick={quiet}
  >
    <g transform={turned} bind:this={group}>
      {#if editing.on || editing.dragging}
        <path class="line" d={pathOf(editing.runs, to)} />
      {/if}
      {#if editing.on}
        <path class="grip" d={pathOf(editing.runs, to)} onpointerdown={online} data-points-line />
      {/if}
      {#each handles as { key, from, at } (key)}
        <line class="line" x1={from.x} y1={from.y} x2={at.x} y2={at.y} />
      {/each}
      {#each points as { of, key, point, isChosen } (key)}
        {@const at = to(point)}
        {#if isSmooth(point)}
          <circle class="point" class:chosen={isChosen} cx={at.x} cy={at.y} r={POINT / 2} />
        {:else}
          <rect
            class="point"
            class:chosen={isChosen}
            x={at.x - POINT / 2}
            y={at.y - POINT / 2}
            width={POINT}
            height={POINT}
          />
        {/if}
        <circle
          class="grip"
          cx={at.x}
          cy={at.y}
          r={GRIP / 2}
          onpointerdown={(event) => press(event, { what: 'point', of })}
          ondblclick={(event) => {
            event.stopPropagation();
            editing.turnOver(of);
          }}
          data-point={key}
        />
      {/each}
      {#each handles as { key, of, side, at } (key)}
        <circle class="point" cx={at.x} cy={at.y} r={HANDLE / 2} />
        <circle
          class="grip"
          cx={at.x}
          cy={at.y}
          r={GRIP / 2}
          onpointerdown={(event) => press(event, { what: 'handle', of, side })}
          data-point-handle={key}
        />
      {/each}
    </g>
  </svg>
{/if}

<style>
  .points {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
    z-index: 1;
  }
  /* The page is white in every colour of the window, as in `Marked.svelte`. */
  .line {
    fill: none;
    stroke: #3f7174;
    stroke-width: 1px;
  }
  .point {
    fill: #fff;
    stroke: #3f7174;
    stroke-width: 1px;
  }
  .point.chosen {
    fill: #3f7174;
  }
  .grip {
    fill: transparent;
    pointer-events: all;
    cursor: move;
  }
  path.grip {
    fill: none;
    stroke: transparent;
    stroke-width: 10px;
    pointer-events: stroke;
    cursor: copy;
  }
</style>
