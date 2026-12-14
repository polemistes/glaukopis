<script lang="ts">
  /**
   * What is taken of a page, dragged on it (the plan of the new typesetting,
   * step 19): a box by its sides and corners to another size and by its
   * inside to another place (`sizing.ts`); a picture, a table or a formula
   * out of its text to a place of its own (`placing.ts`); and the dashed line
   * that is how near text may come to a picture or a box, out and in
   * (`around.ts`). Each takes hold of the edges of what is there, shows what
   * it comes to while it is dragged, and is one step of undo when it is let
   * go of; Escape leaves it as it was. A press that moves nothing is a click
   * on the page, as it is anywhere else on it.
   */
  import { onDestroy } from 'svelte';
  import { t } from '$lib/i18n';
  import type { Dial } from '../adjusting';
  import type { Adjusting } from '../adjusting.svelte';
  import { draggedTo, edgeAt, type Edge } from '../dragging';
  import { drawBox, type Rect } from '../drawn-boxes';
  import { edgesOn } from '../snapping';
  import type { Taking } from '../taking.svelte';
  import { lengthTold, mmBoth } from '../told';
  import { isPictureBox, stepOf } from '../ways';
  import { awayEdges, awayLine, goingOfBox, goingOfPicture } from './around';
  import { areaWithCaption, bounds, placeableOf, placedSaid } from './placing';
  import { dragged, HANDLES, placeOf, sidesOf, type Handle } from './sizing';

  interface Props {
    adjusting: Adjusting;
    taking: Taking;
    /** So many pixels a point is shown as. */
    scale: number;
  }

  let { adjusting, taking, scale }: Props = $props();

  /** How far the pointer is moved before it drags, in pixels: a hand that clicks is never quite still. */
  const STILL = 3;
  /** How near an edge, in pixels, what is dragged takes hold of it. */
  const NEAR = 6;

  const now = $derived(adjusting.now);
  const look = $derived((now?.told?.look ?? {}) as Readonly<Record<string, unknown>>);
  const dialOf = (id: string): Dial | undefined =>
    adjusting.groups.flatMap((group) => group.dials).find((dial) => dial.id === id);

  /** The box that is taken, where it can be moved and made larger: not that of the running text, nor one of many beside their lines, nor one that is turned. */
  const box = $derived.by(() => {
    const there = now?.there;
    if (!now || stepOf(now.way) !== 'box' || !there?.box || there.area.turns?.length) return null;
    const { carries, byLine } = there.box;
    return carries === 'text' || carries === 'beside' || byLine ? null : there.box;
  });

  /** A picture, a table or a formula in the text that is taken, which can be dragged out of it. */
  const placeable = $derived.by(() => {
    const there = now?.there;
    if (!now || !there?.thing || !there.box || there.area.turns?.length) return null;
    const placed = placeableOf(adjusting.about.project, now.way, there);
    return placed && { placed, thing: there.thing, area: areaWithCaption(there.box, there.thing) };
  });

  /** The dashed line about what is taken that is how near text may come, with the dial it turns. */
  const away = $derived.by(() => {
    const there = now?.there;
    if (!now?.page || !now.map || !there?.box || !now.told) return null;
    if (box) {
      const going = goingOfBox(look, now.map, box.name);
      const dial = dialOf('boxAway');
      if (typeof look.away !== 'number' || !dial) return null;
      // Round a picture that has no ground of its own the text goes along the picture and what is said of it.
      const area =
        isPictureBox(box) && !look.ground && !look.border && box.things.length
          ? bounds(box.things)
          : box;
      const line = awayLine(area, look.away, going, look);
      return line && { line, going, dial, value: look.away };
    }
    const thing = now.way.thing;
    if (stepOf(now.way) !== 'thing' || thing?.kind !== 'picture' || isPictureBox(there.box))
      return null;
    const going = goingOfPicture(look);
    const dial = dialOf('away');
    if (going === 'none' || !dial || typeof look.away !== 'number' || !there.thing) return null;
    const line = awayLine(areaWithCaption(there.box, there.thing), look.away, going, look);
    return line && { line, going, dial, value: look.away };
  });

  // ---- held ----

  type Held =
    | { what: 'box'; handle: Handle; rect: Rect }
    | { what: 'placing'; rect: Rect }
    | { what: 'away'; edge: Edge; dial: Dial; value: number };
  let held = $state.raw<
    (Held & { from: { x: number; y: number }; moves: boolean; to: Rect | number }) | null
  >(null);
  /** What was let go of, shown until the pages have been made with it. */
  let left = $state.raw<{ to: Rect | number; of: unknown } | null>(null);
  /** The click that comes of a drag when the button is let go of is none. */
  let didDrag = false;

  function begin(event: PointerEvent, what: Held) {
    if (event.button !== 0) return;
    event.stopPropagation();
    didDrag = false;
    const to = what.what === 'away' ? what.value : what.rect;
    held = { ...what, from: { x: event.clientX, y: event.clientY }, moves: false, to };
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    window.addEventListener('keydown', onkeydown, true);
  }

  function move(event: PointerEvent) {
    if (!held || !now?.map || !now.page) return;
    event.stopPropagation();
    const [x, y] = [event.clientX - held.from.x, event.clientY - held.from.y];
    if (!held.moves && Math.hypot(x, y) < STILL) return;
    didDrag = true;
    const by = [x / scale, y / scale] as const;
    const within = NEAR / scale;
    let to: Rect | number;
    if (held.what === 'away') {
      const along = held.edge.side === 'left' || held.edge.side === 'right' ? by[0] : by[1];
      to = draggedTo(held.edge, held.dial, along);
    } else {
      const edges = edgesOn(now.map, now.page, held.what === 'box' ? box?.name : undefined);
      to = dragged(held.rect, held.what === 'box' ? held.handle : 'whole', by, edges, within);
    }
    held = { ...held, moves: true, to };
  }

  function end(given: boolean, event?: PointerEvent) {
    const was = held;
    held = null;
    window.removeEventListener('keydown', onkeydown, true);
    if (event && (event.currentTarget as Element).hasPointerCapture?.(event.pointerId))
      (event.currentTarget as Element).releasePointerCapture(event.pointerId);
    if (!was?.moves || !given || !now?.map || !now.page) return;
    left = { to: was.to, of: now.map };
    if (was.what === 'away') adjusting.fix(was.to as number, was.dial);
    else if (was.what === 'box') sized(was.to as Rect, was.handle !== 'whole');
    else placed(was.to as Rect);
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    end(false);
  }

  function onclick(event: MouseEvent) {
    if (didDrag) event.stopPropagation();
    didDrag = false;
  }

  onDestroy(() => end(false));

  /** The box that is taken is said to stand there, as large as that: from the sides it is said from. */
  function sized(rect: Rect, resized: boolean) {
    if (!now?.map || !now.page) return;
    const said = now.drawn?.said ?? look;
    adjusting.sayOfBox(placeOf(now.map, now.page, rect, said, resized));
  }

  /** What is taken is given a place of its own there, and the box that it then is, is taken. */
  function placed(rect: Rect) {
    const map = now?.map;
    if (!map || !now?.page || !placeable) return;
    const { project, at } = adjusting.about;
    // As wide as the thing itself, which what is said of it may not be.
    const { area, thing } = placeable;
    const own = { ...rect, x: thing.x + rect.x - area.x, width: thing.width };
    const said = placedSaid(map, now.page, own, placeable.placed, look.away);
    let name: string | null = null;
    adjusting.change(() => (name = drawBox(project, at, map, said, placeable.placed.home)));
    if (name) taking.take({ page: now.way.page, box: { name, nth: 0 } });
  }

  // ---- shown ----

  /** What a drag comes to now: while it is dragged, and after until the pages have it. */
  const shown = $derived.by(() => {
    if (held?.moves) return { what: held.what, to: held.to };
    if (left && left.of === now?.map) return { what: null, to: left.to };
    return null;
  });

  /** How a part of the page is placed, in pixels. */
  const placing = ({ x, y, width, height }: Rect) =>
    `left: ${x * scale}px; top: ${y * scale}px; width: ${width * scale}px; height: ${height * scale}px;`;

  /** What is told beside it while it is dragged: its size where it is made larger, else where it stands. */
  const told = $derived.by(() => {
    if (!held?.moves || !now?.map || !now.page) return '';
    if (held.what === 'away') return lengthTold(held.to as number, 'mm');
    const to = held.to as Rect;
    if (held.what === 'box' && held.handle !== 'whole') return mmBoth(to.width, to.height);
    const sides = sidesOf(now.map, now.page, to);
    const [atLeft] = now.map.left ? ['outer'] : ['inner'];
    return t('pages-moving-place', {
      across: lengthTold(sides[atLeft as 'inner'], 'mm'),
      down: lengthTold(sides.top, 'mm'),
    });
  });

  /** The side of a handle that is dragged, as a cursor says it. */
  const CURSORS: Record<Handle, string> = {
    whole: 'move',
    left: 'ew-resize',
    right: 'ew-resize',
    top: 'ns-resize',
    foot: 'ns-resize',
    'top-left': 'nwse-resize',
    'foot-right': 'nwse-resize',
    'top-right': 'nesw-resize',
    'foot-left': 'nesw-resize',
  };
  /** So many pixels wide a handle is to be taken hold of by. */
  const GRIP = 9;

  /** Where a handle of a box is, in pixels. */
  function handleAt(rect: Rect, handle: Handle): string {
    const [x, y, w, h] = [rect.x * scale, rect.y * scale, rect.width * scale, rect.height * scale];
    const half = GRIP / 2;
    const left = handle.endsWith('left')
      ? x - half
      : handle.endsWith('right')
        ? x + w - half
        : x + half;
    const top = handle.startsWith('top')
      ? y - half
      : handle.startsWith('foot')
        ? y + h - half
        : y + half;
    const wide = handle === 'top' || handle === 'foot' ? w - GRIP : GRIP;
    const high = handle === 'left' || handle === 'right' ? h - GRIP : GRIP;
    return `left: ${left}px; top: ${top}px; width: ${Math.max(0, wide)}px; height: ${Math.max(0, high)}px; cursor: ${CURSORS[handle]};`;
  }

  const awayEdgesNow = $derived(
    away && now?.page
      ? awayEdges(away.line, away.going, away.dial.id, Math.max(now.page.width, now.page.height))
      : [],
  );

  /** Where an edge of the dashed line is taken hold of, in pixels: along all of a side, and of what is round about the middle of it, where it is. */
  function gripAt(edge: Edge, round: boolean): string {
    const at =
      held?.what === 'away' && held.moves ? edgeAt(edge, away!.value, held.to as number) : edge.at;
    const long = edge.to - edge.from;
    const [from, length] = round ? [edge.from + long * 0.3, long * 0.4] : [edge.from, long];
    const across = edge.side === 'left' || edge.side === 'right';
    const side = at * scale - GRIP / 2;
    return across
      ? `left: ${side}px; top: ${from * scale}px; width: ${GRIP}px; height: ${length * scale}px;`
      : `left: ${from * scale}px; top: ${side}px; width: ${length * scale}px; height: ${GRIP}px;`;
  }

  /** The dashed line where it is now, or where it is dragged. */
  const awayShown = $derived.by(() => {
    if (!away) return null;
    const value = shown && typeof shown.to === 'number' ? shown.to : away.value;
    const grown = value - away.value;
    const { x, y, width, height } = away.line.rect;
    return {
      rect: { x: x - grown, y: y - grown, width: width + 2 * grown, height: height + 2 * grown },
      round: away.line.round,
    };
  });
</script>

{#if awayShown && away}
  {@const r = awayShown.rect}
  <svg
    class="away"
    style="left: 0; top: 0; width: {(r.x + r.width) * scale + 8}px; height: {(r.y + r.height) *
      scale +
      8}px;"
    aria-hidden="true"
  >
    {#each ['line'] as kind (kind)}
      {#if awayShown.round}
        <ellipse
          class={kind}
          cx={(r.x + r.width / 2) * scale}
          cy={(r.y + r.height / 2) * scale}
          rx={(r.width / 2) * scale}
          ry={(r.height / 2) * scale}
        />
      {:else if away.going === 'none'}
        {#each [r.y, r.y + r.height] as at (at)}
          <line
            class={kind}
            x1={r.x * scale}
            x2={(r.x + r.width) * scale}
            y1={at * scale}
            y2={at * scale}
          />
        {/each}
      {:else}
        <rect
          class={kind}
          x={r.x * scale}
          y={r.y * scale}
          width={r.width * scale}
          height={r.height * scale}
        />
      {/if}
    {/each}
  </svg>
  {#each awayEdgesNow as edge (edge.side)}
    <!-- The same is done in the bar, by Nearer and Farther. -->
    <!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
    <div
      class="away-grip"
      class:across={edge.side === 'left' || edge.side === 'right'}
      data-away-edge={edge.side}
      style={gripAt(edge, awayShown.round)}
      onpointerdown={(event) =>
        begin(event, { what: 'away', edge, dial: away.dial, value: away.value })}
      onpointermove={move}
      onpointerup={(event) => end(true, event)}
      onpointercancel={(event) => end(false, event)}
      {onclick}
    ></div>
  {/each}
{/if}

{#if box && now?.there}
  {@const rect = now.there.area}
  <!-- The same is done in the bar, by its sizes and where it holds. -->
  <!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
  <div
    class="inside"
    data-box-inside
    style={placing({
      x: rect.x + GRIP / 2 / scale,
      y: rect.y + GRIP / 2 / scale,
      width: Math.max(0, rect.width - GRIP / scale),
      height: Math.max(0, rect.height - GRIP / scale),
    })}
    onpointerdown={(event) => begin(event, { what: 'box', handle: 'whole', rect })}
    onpointermove={move}
    onpointerup={(event) => end(true, event)}
    onpointercancel={(event) => end(false, event)}
    {onclick}
  ></div>
  {#each HANDLES as handle (handle)}
    <!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
    <div
      class="handle"
      class:corner={handle.includes('-')}
      data-box-handle={handle}
      style={handleAt(rect, handle)}
      onpointerdown={(event) => begin(event, { what: 'box', handle, rect })}
      onpointermove={move}
      onpointerup={(event) => end(true, event)}
      onpointercancel={(event) => end(false, event)}
      {onclick}
    ></div>
  {/each}
{/if}

{#if placeable}
  {@const area = placeable.area}
  <!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
  <div
    class="inside"
    data-placing
    style={placing({
      x: area.x + GRIP / 2 / scale,
      y: area.y + GRIP / 2 / scale,
      width: Math.max(0, area.width - GRIP / scale),
      height: Math.max(0, area.height - GRIP / scale),
    })}
    onpointerdown={(event) => begin(event, { what: 'placing', rect: area })}
    onpointermove={move}
    onpointerup={(event) => end(true, event)}
    onpointercancel={(event) => end(false, event)}
    {onclick}
  ></div>
{/if}

{#if shown && typeof shown.to !== 'number'}
  <div class="ghost" data-dragged-to style={placing(shown.to)}>
    {#if told}<span class="told" data-dragged-told>{told}</span>{/if}
  </div>
{:else if held?.moves && awayShown}
  {@const r = awayShown.rect}
  <div class="ghost bare" style={placing(r)}>
    <span class="told" data-dragged-told>{told}</span>
  </div>
{/if}

<style>
  /* The page is white in every colour of the window, as in `Marked.svelte`. */
  div,
  svg {
    --mark: #3f7174;
    position: absolute;
    box-sizing: border-box;
  }
  .inside {
    cursor: move;
    touch-action: none;
  }
  .handle {
    touch-action: none;
  }
  .handle::after {
    content: '';
    position: absolute;
    inset: 3px 0;
    background: var(--mark);
    opacity: 0;
  }
  .handle:hover::after {
    opacity: 0.7;
  }
  .handle.corner::after {
    inset: 1px;
    border: 1px solid var(--mark);
    background: #fff;
    opacity: 1;
  }
  .away {
    overflow: visible;
    pointer-events: none;
  }
  .away .line {
    fill: none;
    stroke: var(--mark);
    stroke-width: 1;
    stroke-dasharray: 4 3;
  }
  /* Only its edges are taken hold of: what is within it is clicked as anything on the page. */
  .away-grip {
    cursor: ns-resize;
    touch-action: none;
  }
  .away-grip.across {
    cursor: ew-resize;
  }
  .away-grip:hover {
    background: color-mix(in srgb, var(--mark) 35%, transparent);
  }
  .ghost {
    border: 1px dashed var(--mark);
    background: color-mix(in srgb, var(--mark) 10%, transparent);
    pointer-events: none;
  }
  .ghost.bare {
    border: 0;
    background: none;
  }
  /* Under it: the bar stands over what is taken. */
  .told {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    padding: 1px 6px;
    border-radius: 3px;
    background: var(--mark);
    color: #fff;
    font-size: 11px;
    white-space: nowrap;
  }
</style>
