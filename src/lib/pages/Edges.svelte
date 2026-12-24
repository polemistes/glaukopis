<script lang="ts">
  /**
   * The edges that what is taken of a page is dragged by (`dragging.ts`):
   * where the pointer is over one it says so, and while it is dragged a line
   * follows the pointer, and the panel says what it comes to. Let go of, it is
   * fixed at that; Escape leaves it as it was. A press that moves nothing is
   * a click on the page, as it is anywhere else on it.
   */
  import { onDestroy } from 'svelte';
  import type { Dial } from './adjusting';
  import type { Adjusting } from './adjusting.svelte';
  import { draggedTo, edgeAt, type Edge } from './dragging';

  interface Props {
    adjusting: Adjusting;
    /** So many pixels a point is shown as. */
    scale: number;
  }

  let { adjusting, scale }: Props = $props();

  /** How far the pointer is moved before it drags, in pixels: a hand that clicks is never quite still. */
  const STILL = 3;

  interface Held {
    edge: Edge;
    /** The dial as it was. */
    dial: Dial;
    /** Where the pointer took hold of it, in pixels. */
    from: number;
    moves: boolean;
    value: number;
  }
  let held = $state.raw<Held | null>(null);
  /** The click that comes of a drag when the button is let go of is none. */
  let dragged = false;

  const across = ({ side }: Edge) => side === 'left' || side === 'right';
  const along = (edge: Edge, event: PointerEvent) => (across(edge) ? event.clientX : event.clientY);

  function begin(event: PointerEvent, edge: Edge) {
    const found = adjusting.dialOf(edge.dial);
    if (event.button !== 0 || !found) return;
    // It is dragged from where it stands.
    const dial = { ...found, value: edge.was ?? found.value };
    dragged = false;
    held = { edge, dial, from: along(edge, event), moves: false, value: dial.value as number };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    window.addEventListener('keydown', onkeydown, true);
  }

  function move(event: PointerEvent) {
    if (!held) return;
    event.stopPropagation();
    const moved = along(held.edge, event) - held.from;
    if (!held.moves && Math.abs(moved) < STILL) return;
    const value = draggedTo(held.edge, held.dial, moved / scale);
    held = { ...held, moves: true, value };
    dragged = true;
    adjusting.drag(held.edge.dial, value);
  }

  function end(given: boolean) {
    const moved = held?.moves;
    held = null;
    window.removeEventListener('keydown', onkeydown, true);
    if (moved) adjusting.drop(given);
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    end(false);
  }

  function onclick(event: MouseEvent) {
    if (dragged) event.stopPropagation();
    dragged = false;
  }

  onDestroy(() => end(false));

  /** An edge as it is drawn, so many pixels wide, at a place along the page. */
  function style(edge: Edge, at: number, wide: number): string {
    const [start, long] = [edge.from * scale, (edge.to - edge.from) * scale];
    const side = at * scale - wide / 2;
    return across(edge)
      ? `left: ${side}px; top: ${start}px; width: ${wide}px; height: ${long}px;`
      : `left: ${start}px; top: ${side}px; width: ${long}px; height: ${wide}px;`;
  }
</script>

{#each adjusting.edges as edge (edge.side)}
  <!-- The same is done in the panel beside the pages, with its field and its buttons. -->
  <!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
  <div
    class="edge"
    class:across={across(edge)}
    data-edge={edge.side}
    style={style(edge, edge.at, 9)}
    onpointerdown={(event) => begin(event, edge)}
    onpointermove={move}
    onpointerup={() => end(true)}
    onpointercancel={() => end(false)}
    {onclick}
  ></div>
{/each}
{#if held?.moves}
  <div
    class="line"
    data-dragged
    style={style(held.edge, edgeAt(held.edge, held.dial.value as number, held.value), 2)}
  ></div>
{/if}

<style>
  .edge {
    position: absolute;
    cursor: ns-resize;
    touch-action: none;
  }
  .across {
    cursor: ew-resize;
  }
  /* The page is white in every colour of the window, as in `Marked.svelte`. */
  .edge::after {
    content: '';
    position: absolute;
    inset: 3px 0;
    background: #3f7174;
    opacity: 0;
  }
  .across::after {
    inset: 0 3px;
  }
  .edge:hover::after {
    opacity: 0.7;
  }
  .line {
    position: absolute;
    background: #3f7174;
    pointer-events: none;
  }
</style>
